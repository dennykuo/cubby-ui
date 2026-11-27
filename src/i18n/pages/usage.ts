import type { Locale } from "../index";

export const usagePage: Record<
  Locale,
  {
    // Page meta
    title: string;

    // Hero
    heading: string;
    description: string;

    // Installation section
    installation: {
      heading: string;
    };

    // CDN
    cdn: {
      heading: string;
      recommended: string;
      description: string;
      step1Label: string;
      step2Label: string;
      step2Optional: string;
      step2Note: string;
      jsdelivrNote: string;
    };

    // NPM
    npm: {
      heading: string;
      description: string;
    };

    // Manual
    manual: {
      heading: string;
      description: string;
      requires: string;
      copyFiles: string;
      themeFile: string;
      componentsFile: string;
      jsFile: string;
    };

    // Class Naming
    classNaming: {
      heading: string;
      description: string;
    };

    // CSS-only
    cssOnly: {
      heading: string;
      description: string;
    };

    // Interactive
    interactive: {
      heading: string;
      description: string;
      tableComponent: string;
      tableDataAttr: string;
    };

    // Dark Mode
    darkMode: {
      heading: string;
      description: string;
    };

    // JavaScript API & dynamic content
    jsApi: {
      heading: string;
      description: string;
      events: string;
    };

    // Browser support
    browserSupport: {
      heading: string;
      description: string;
      rtl: string;
    };
  }
> = {
  en: {
    title: "Usage — Cubby UI",

    heading: "Usage",
    description: "How to add Cubby UI to your project.",

    installation: {
      heading: "Installation",
    },

    cdn: {
      heading: "CDN",
      recommended: "Recommended",
      description: "The quickest way to get started. No build tools required.",
      step1Label: 'Add CSS to <code class="cu-code">&lt;head&gt;</code>',
      step2Label: 'Add JS before <code class="cu-code">&lt;/body&gt;</code>',
      step2Optional: "Optional",
      step2Note: "Only needed for interactive components (Dialog, Dropdown, Tabs, Combobox, etc.).",
      jsdelivrNote: "Or use",
    },

    npm: {
      heading: "NPM",
      description:
        'For projects using a bundler like Vite, Webpack, or similar. Import everything, or only the CSS categories and interactive components you use (<code class="cu-code">cubby-ui/css/&lt;category&gt;</code> after <code class="cu-code">cubby-ui/css/base</code>, <code class="cu-code">cubby-ui/esm/components/&lt;name&gt;</code>).',
    },

    manual: {
      heading: "Manual (Tailwind CSS source)",
      description: "For advanced users who want to customize the theme or use Tailwind CSS utilities. Requires",
      requires: "Tailwind CSS v4",
      copyFiles:
        'The package ships the Tailwind sources under <code class="cu-code">dist/tailwind/</code>; import <code class="cu-code">cubby-ui/tailwind.css</code> after Tailwind and override any token with <code class="cu-code">@theme</code>:',
      themeFile: "Design tokens — colors, fonts, spacing, and theme variables",
      componentsFile: "Component CSS classes — the core of Cubby UI",
      jsFile: "Vanilla JS for interactive components",
    },

    classNaming: {
      heading: "Class naming convention",
      description: 'All classes use the <code class="cu-code">cu-</code> prefix with a consistent pattern:',
    },

    cssOnly: {
      heading: "CSS-only components",
      description: "Most components work with just CSS classes — no JavaScript needed.",
    },

    interactive: {
      heading: "Interactive components",
      description:
        'Some components require JavaScript for interactivity. Include <code class="cu-code">cubby-ui.js</code> and use <code class="cu-code">data-cu-*</code> attributes to initialize them automatically.',
      tableComponent: "Component",
      tableDataAttr: "Data attribute",
    },

    darkMode: {
      heading: "Dark mode",
      description:
        'Cubby UI includes built-in dark mode support. Add the <code class="cu-code">dark</code> class to your root element.',
    },

    jsApi: {
      heading: "JavaScript API & dynamic content",
      description:
        'Components initialize on <code class="cu-code">DOMContentLoaded</code>. For content added later (Livewire, HTMX, Turbo, fetch), call <code class="cu-code">CubbyUI.observe()</code> once — or add <code class="cu-code">data-cu-observe</code> to the script tag — and new components set themselves up while removed ones are cleaned up. <code class="cu-code">CubbyUI.get(el)</code> returns the component instance.',
      events:
        'Components dispatch bubbling <code class="cu-code">cu:&lt;component&gt;:&lt;event&gt;</code> events named after their <code class="cu-code">data-cu-&lt;component&gt;</code> attribute, e.g. <code class="cu-code">cu:dropdown:open</code> or <code class="cu-code">cu:multi-select:change</code>.',
    },

    browserSupport: {
      heading: "Browser support",
      description:
        'Baseline 2024: Chrome / Edge 120+, Firefox 121+, Safari 17.2+ (including iOS). Overlays use the Popover API and native <code class="cu-code">&lt;dialog&gt;</code>; the CSS relies on <code class="cu-code">:has()</code>, <code class="cu-code">@starting-style</code> and <code class="cu-code">color-mix()</code>.',
      rtl: 'Right-to-left: component CSS uses logical properties, so setting <code class="cu-code">dir="rtl"</code> on <code class="cu-code">&lt;html&gt;</code> (or a container) mirrors paddings, icons, close buttons and corner rounding. Classes named after a physical side (<code class="cu-code">cu-drawer-left</code>, Toast positions) keep their side. Use the RTL button above each preview to check a component.',
    },
  },

  "zh-tw": {
    title: "Usage — Cubby UI",

    heading: "使用方式",
    description: "如何將 Cubby UI 加入你的專案。",

    installation: {
      heading: "安裝",
    },

    cdn: {
      heading: "CDN",
      recommended: "推薦",
      description: "最快的入門方式。不需要建置工具。",
      step1Label: '將 CSS 加入 <code class="cu-code">&lt;head&gt;</code>',
      step2Label: '將 JS 加入 <code class="cu-code">&lt;/body&gt;</code> 前',
      step2Optional: "選用",
      step2Note: "僅互動元件（Dialog、Dropdown、Tabs、Combobox 等）需要。",
      jsdelivrNote: "或使用",
    },

    npm: {
      heading: "NPM",
      description:
        '適用於使用 Vite、Webpack 或類似打包工具的專案。可以全部引入，也可以只引入用到的 CSS 分類與互動元件（先 <code class="cu-code">cubby-ui/css/base</code> 再 <code class="cu-code">cubby-ui/css/&lt;分類&gt;</code>，JS 用 <code class="cu-code">cubby-ui/esm/components/&lt;元件&gt;</code>）。',
    },

    manual: {
      heading: "手動安裝（Tailwind CSS 原始碼）",
      description: "適合進階使用者，可自訂主題或使用 Tailwind CSS 工具類別。需要",
      requires: "Tailwind CSS v4",
      copyFiles:
        '套件在 <code class="cu-code">dist/tailwind/</code> 附上 Tailwind 原始碼，在 Tailwind 之後引入 <code class="cu-code">cubby-ui/tailwind.css</code>，再以 <code class="cu-code">@theme</code> 覆寫任何 token：',
      themeFile: "設計 token — 色彩、字型、間距與主題變數",
      componentsFile: "元件 CSS 類別 — Cubby UI 的核心",
      jsFile: "互動元件的原生 JS",
    },

    classNaming: {
      heading: "類別命名規則",
      description: '所有類別使用 <code class="cu-code">cu-</code> 前綴，搭配一致的命名模式：',
    },

    cssOnly: {
      heading: "純 CSS 元件",
      description: "大部分元件只需 CSS 類別，不需要 JavaScript。",
    },

    interactive: {
      heading: "互動元件",
      description:
        '部分元件需要 JavaScript 來實現互動功能。引入 <code class="cu-code">cubby-ui.js</code> 並使用 <code class="cu-code">data-cu-*</code> 屬性即可自動初始化。',
      tableComponent: "元件",
      tableDataAttr: "資料屬性",
    },

    darkMode: {
      heading: "深色模式",
      description: 'Cubby UI 內建深色模式支援。在根元素加上 <code class="cu-code">dark</code> 類別即可。',
    },

    jsApi: {
      heading: "JavaScript API 與動態內容",
      description:
        '元件在 <code class="cu-code">DOMContentLoaded</code> 時自動初始化。之後才加入的內容（Livewire、HTMX、Turbo、fetch）呼叫一次 <code class="cu-code">CubbyUI.observe()</code>，或在 script 標籤加上 <code class="cu-code">data-cu-observe</code>，新加入的元件會自動初始化、移除的元件自動清理。<code class="cu-code">CubbyUI.get(el)</code> 取得元件實例。',
      events:
        '元件派發可冒泡的 <code class="cu-code">cu:&lt;元件&gt;:&lt;事件&gt;</code> 事件，元件名稱與 <code class="cu-code">data-cu-&lt;元件&gt;</code> 相同，例如 <code class="cu-code">cu:dropdown:open</code>、<code class="cu-code">cu:multi-select:change</code>。',
    },

    browserSupport: {
      heading: "瀏覽器支援",
      description:
        'Baseline 2024：Chrome / Edge 120+、Firefox 121+、Safari 17.2+（含 iOS）。浮層使用 Popover API 與原生 <code class="cu-code">&lt;dialog&gt;</code>；CSS 依賴 <code class="cu-code">:has()</code>、<code class="cu-code">@starting-style</code> 與 <code class="cu-code">color-mix()</code>。',
      rtl: '由右至左（RTL）：元件 CSS 使用邏輯屬性，在 <code class="cu-code">&lt;html&gt;</code>（或容器）設定 <code class="cu-code">dir="rtl"</code> 即會鏡像內距、圖示、關閉按鈕與圓角；以實體方向命名的 class（<code class="cu-code">cu-drawer-left</code>、Toast 的位置）維持原本的一側。每個預覽上方的 RTL 按鈕可切換檢查。',
    },
  },
};
