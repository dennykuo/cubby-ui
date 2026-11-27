/**
 * 元件核心：元件以 defineComponent() 定義、register() 登記，由核心統一負責初始化、追蹤、
 * document 級事件派發、destroy() / refresh() 與 DOM 變動時的自動初始化（observe()）。
 *
 * 新增互動元件只需在 src/scripts/components/ 新增模組並 `export default defineComponent({...})`，
 * 再於 src/scripts/components/index.js 的清單加一行；不需要修改核心或維護任何追蹤清單。
 *
 * @typedef {{ suspend?: () => void, resume?: () => void, update?: () => void, [key: string]: any }} ComponentInstance
 *   setup() 回傳的實例；公開方法（open / close 等）可由 CubbyUI.get(el) 取得。
 *   - suspend：實例停止追蹤時呼叫（destroy()、元素被移除）：停掉計時器、window 監聽器等
 *   - resume：destroy() 後再 init() 重新追蹤時呼叫：恢復 suspend() 停掉的東西
 *   - update：已初始化的元素再次 init() / refresh() 時呼叫（例如重新同步動態加入的項目）
 *
 * @typedef {object} ComponentContext setup() 的第二個參數
 * @property {(type: string, handler: (event: any) => void) => void} on
 *   登記 document 級監聽（click、keydown、contextmenu、scroll…）。只在實例被追蹤時派發，
 *   destroy() 後自動停止、init() 後恢復，不需要自行移除
 * @property {(type: string, detail?: any) => boolean} emit
 *   在根元素派發可冒泡的 `cu:<元件名稱>:<type>` 事件（另派發 legacyEvents 登記的舊名稱），回傳是否未被取消
 *
 * @typedef {object} ComponentDefinition
 * @property {string} name 元件名稱（kebab-case），即 `data-cu-<name>` 與事件 `cu:<name>:*` 的名稱
 * @property {string} [selector] 根元素選擇器；省略時沒有實例（只有 listeners）
 * @property {(el: any, ctx: ComponentContext) => ComponentInstance | void} [setup] 每個根元素只呼叫一次
 * @property {Record<string, (event: any) => void>} [listeners] 不屬於任何實例的 document 級監聽（例如 delegated click、⌘K）
 * @property {() => void} [onInit] 每次對整份文件 init() 時呼叫一次（不論頁面上有沒有符合 selector 的元素）
 * @property {string[]} [events] 派發的事件類型（文件與公開 API 快照用）
 * @property {Record<string, string>} [legacyEvents] 改名過的事件：新類型 → 舊的完整事件名稱（過渡期同時派發）
 */

/** @type {ComponentDefinition[]} */
const definitions = [];
/** @type {Map<string, InstanceRecord[]>} */
const live = new Map();
/** @type {Map<string, (event: Event) => void>} */
const dispatchers = new Map();
let listening = false;
/** @type {MutationObserver | null} */
let observer = null;

/**
 * @typedef {object} InstanceRecord
 * @property {Element} el
 * @property {ComponentDefinition} def
 * @property {ComponentInstance} api
 * @property {Record<string, Array<(event: any) => void>>} handlers
 */

/**
 * 定義元件（只是回傳定義本身，提供型別提示）。
 * @template {ComponentDefinition} T
 * @param {T} def
 * @returns {T}
 */
export function defineComponent(def) {
  return def;
}

/**
 * 在元素上派發 `cu:<name>:<type>`（可冒泡、可取消）；legacy 為過渡期要同時派發的舊事件名稱。
 * @param {Element} el
 * @param {string} name
 * @param {string} type
 * @param {any} [detail]
 * @param {string} [legacy]
 */
export function emit(el, name, type, detail, legacy) {
  const init = { bubbles: true, cancelable: true, detail: detail };
  const ok = el.dispatchEvent(new CustomEvent("cu:" + name + ":" + type, init));
  if (legacy) el.dispatchEvent(new CustomEvent(legacy, { bubbles: true, detail: detail }));
  return ok;
}

/**
 * 登記元件定義；同名定義只登記一次。核心已在監聽時，新定義的 listeners 立即生效。
 * @param {...ComponentDefinition} defs
 */
export function register(...defs) {
  defs.forEach(function (def) {
    if (!def || typeof def.name !== "string") throw new TypeError("CubbyUI.register(): 元件定義需要 name");
    if (definitions.some((d) => d.name === def.name)) return;
    definitions.push(def);
    live.set(def.name, []);
    if (listening && def.listeners) Object.keys(def.listeners).forEach(ensureDispatcher);
  });
}

/** @returns {readonly ComponentDefinition[]} 已登記的元件定義（依登記順序） */
export function getDefinitions() {
  return definitions.slice();
}

function ensureDispatcher(/** @type {string} */ type) {
  if (dispatchers.has(type)) return;
  const dispatcher = function (/** @type {Event} */ event) {
    definitions.forEach(function (def) {
      const global = def.listeners && def.listeners[type];
      if (global) global(event);
      // 先複製：handler 內可能關閉 / 移除實例
      live
        .get(def.name)
        .slice()
        .forEach(function (record) {
          const list = record.handlers[type];
          if (list) list.forEach((h) => h(event));
        });
    });
  };
  dispatchers.set(type, dispatcher);
  document.addEventListener(type, dispatcher);
}

function startListening() {
  if (listening) return;
  listening = true;
  // 實例以 ctx.on() 登記的類型在登記時建立 dispatcher；這裡補上各定義的 listeners 與之前已用過的類型
  definitions.forEach(function (def) {
    if (def.listeners) Object.keys(def.listeners).forEach(ensureDispatcher);
  });
  live.forEach(function (records) {
    records.forEach(function (r) {
      Object.keys(r.handlers).forEach(ensureDispatcher);
    });
  });
}

function stopListening() {
  dispatchers.forEach(function (dispatcher, type) {
    document.removeEventListener(type, dispatcher);
  });
  dispatchers.clear();
  listening = false;
}

/**
 * @param {InstanceRecord} record
 * @returns {ComponentContext}
 */
function createContext(record) {
  const def = record.def;
  return {
    on: function (type, handler) {
      (record.handlers[type] || (record.handlers[type] = [])).push(handler);
      if (listening) ensureDispatcher(type);
    },
    emit: function (type, detail) {
      return emit(record.el, def.name, type, detail, def.legacyEvents && def.legacyEvents[type]);
    },
  };
}

/**
 * 初始化 root（預設整份文件）內所有已登記元件；已初始化的元素不會重複綁定。
 * @param {ParentNode} [root]
 */
export function init(root) {
  if (typeof document === "undefined") return;
  startListening();
  const scope = root || document;
  definitions.forEach(function (def) {
    if (scope === document && def.onInit) def.onInit();
    if (!def.selector || !def.setup) return;
    /** @type {Element[]} */
    const els = [];
    if (
      scope !== document &&
      /** @type {Element} */ (scope).matches &&
      /** @type {Element} */ (scope).matches(def.selector)
    )
      els.push(/** @type {Element} */ (scope));
    scope.querySelectorAll(def.selector).forEach((el) => els.push(el));
    const list = live.get(def.name);
    els.forEach(function (el) {
      const existing = el._cuInstances && el._cuInstances[def.name];
      if (existing) {
        if (list.indexOf(existing) === -1) {
          list.push(existing);
          if (existing.api.resume) existing.api.resume();
        }
        if (existing.api.update) existing.api.update();
        return;
      }
      /** @type {InstanceRecord} */
      const record = { el: el, def: def, api: {}, handlers: {} };
      if (!el._cuInstances) el._cuInstances = {};
      // 先登記再 setup：setup 內若觸發 init()（例如巢狀元件）不會重入
      el._cuInstances[def.name] = record;
      list.push(record);
      record.api = def.setup(el, createContext(record)) || {};
    });
  });
}

/** 停止追蹤已不在文件中的元素（並呼叫其 suspend()） */
function prune() {
  live.forEach(function (records, name) {
    live.set(
      name,
      records.filter(function (r) {
        if (r.el.isConnected) return true;
        if (r.api.suspend) r.api.suspend();
        return false;
      }),
    );
  });
}

/**
 * 停止所有追蹤與 document 級監聽（SPA 路由切換前使用）；init() 會重新登記同一批元素。
 * 元素自身的事件監聽器保留，因此再次 init() 不會重複綁定。
 */
export function destroy() {
  unobserve();
  live.forEach(function (records, name) {
    records.forEach(function (r) {
      if (r.api.suspend) r.api.suspend();
    });
    live.set(name, []);
  });
  stopListening();
}

/** 清理已移除元素的追蹤，並重新執行 init()（動態更新內容後使用） */
export function refresh() {
  prune();
  init();
}

/**
 * 監看 DOM 變動：新增的元素自動初始化、移除的元素自動停止追蹤（Livewire、HTMX、Turbo 等動態替換內容時使用）。
 * @param {Node} [root] 預設 document.body
 */
export function observe(root) {
  if (typeof MutationObserver === "undefined" || typeof document === "undefined") return;
  unobserve();
  observer = new MutationObserver(function (mutations) {
    let removed = false;
    /** @type {Set<Element>} */
    const added = new Set();
    mutations.forEach(function (m) {
      if (m.removedNodes.length) removed = true;
      m.addedNodes.forEach(function (n) {
        if (n.nodeType === 1) added.add(/** @type {Element} */ (n));
      });
    });
    if (removed) prune();
    added.forEach(function (el) {
      if (el.isConnected) init(el);
    });
  });
  observer.observe(root || document.body, { childList: true, subtree: true });
}

/** 停止 observe() */
export function unobserve() {
  if (observer) observer.disconnect();
  observer = null;
}

/**
 * 取得元素上的元件實例（setup() 回傳的物件）。
 * @param {Element} el
 * @param {string} [name] 元件名稱；省略時回傳第一個
 * @returns {ComponentInstance | null}
 */
export function get(el, name) {
  const map = el && el._cuInstances;
  if (!map) return null;
  if (name) return map[name] ? map[name].api : null;
  const first = Object.keys(map)[0];
  return first ? map[first].api : null;
}
