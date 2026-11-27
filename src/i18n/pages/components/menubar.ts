import type { Locale } from "../../index";

export const menubarPage: Record<
  Locale,
  {
    title: string;
    description: string;
    category: string;
    sections: {
      usage: { title: string; description: string };
      classes: { title: string; classLabel: string; descriptionLabel: string };
      withLabels: { title: string; description: string };
      withIcons: { title: string; description: string };
      withShortcuts: { title: string; description: string };
      withCheckboxRadio: { title: string; description: string };
    };
    classDescriptions: Record<string, string>;
  }
> = {
  en: {
    title: "Menubar — Cubby UI",
    description:
      "A visually persistent menu common in desktop applications that provides quick access to a consistent set of commands.",
    category: "Navigation",
    sections: {
      usage: {
        title: "Usage",
        description:
          'Use <code class="cu-code">cu-menubar</code> as the wrapper with <code class="cu-code">data-cu-menubar</code>. Each menu uses <code class="cu-code">cu-menubar-menu</code>, <code class="cu-code">cu-menubar-trigger</code>, and <code class="cu-code">cu-menubar-content</code>. Click a trigger to open; hover to switch between menus while one is open. Keyboard (WAI-ARIA menubar): only one trigger is in the Tab order; <kbd>←</kbd> / <kbd>→</kbd> move between menus (switching the open one), <kbd>↓</kbd> / Enter / Space open a menu with focus on its first item, and inside a menu <kbd>←</kbd> / <kbd>→</kbd> open the adjacent menu. Escape closes and returns focus to the trigger. Roles (<code class="cu-code">menubar</code>, <code class="cu-code">menuitem</code>, <code class="cu-code">menu</code>) are added by JS — give the bar an <code class="cu-code">aria-label</code>.',
      },
      classes: {
        title: "CSS Classes",
        classLabel: "Class",
        descriptionLabel: "Description",
      },
      withLabels: {
        title: "With Labels & Disabled Items",
        description:
          'Use <code class="cu-code">cu-menubar-label</code> for section titles, <code class="cu-code">cu-menubar-item-inset</code> for indented items, and <code class="cu-code">cu-menubar-item-disabled</code> for disabled state.',
      },
      withIcons: {
        title: "With Icons",
        description: "Add inline SVG icons before menu item text for visual hierarchy.",
      },
      withShortcuts: {
        title: "With Shortcuts",
        description: "Display keyboard shortcut hints alongside menu items for power users.",
      },
      withCheckboxRadio: {
        title: "With Checkbox & Radio",
        description: "Include checkable and radio-selectable items in menu dropdowns for toggle-style preferences.",
      },
    },
    classDescriptions: {
      "cu-menubar": "Menubar container with border and rounded corners",
      "cu-menubar-menu": "Positioning container for a single menu",
      "cu-menubar-trigger": "Menu trigger button",
      "cu-menubar-content": "Dropdown menu panel, absolutely positioned overlay",
      "cu-menubar-item": "Menu item",
      "cu-menubar-item-disabled": "Disabled menu item",
      "cu-menubar-item-inset": "Indented menu item",
      "cu-menubar-label": "Menu group label",
      "cu-menubar-separator": "Separator between menu items",
      "cu-menubar-shortcut": "Keyboard shortcut hint, right-aligned",
    },
  },
  "zh-tw": {
    title: "Menubar — Cubby UI",
    description: "桌面應用程式中常見的持久性選單，提供快速存取一組固定指令。",
    category: "導航",
    sections: {
      usage: {
        title: "使用方式",
        description:
          '使用 <code class="cu-code">cu-menubar</code> 作為外層容器，搭配 <code class="cu-code">data-cu-menubar</code>。每個選單使用 <code class="cu-code">cu-menubar-menu</code>、<code class="cu-code">cu-menubar-trigger</code> 和 <code class="cu-code">cu-menubar-content</code>。點擊觸發器開啟選單；當選單已開啟時，滑過可切換不同選單。鍵盤（WAI-ARIA Menubar）：只有一個 trigger 在 Tab 順序中；<kbd>←</kbd> / <kbd>→</kbd> 在選單間移動（開啟中時一併切換），<kbd>↓</kbd> / Enter / Space 開啟選單並聚焦第一個項目，選單內 <kbd>←</kbd> / <kbd>→</kbd> 開啟相鄰選單，Escape 關閉並把焦點還給 trigger。<code class="cu-code">menubar</code>、<code class="cu-code">menuitem</code>、<code class="cu-code">menu</code> 等 role 由 JS 加上，請為選單列加上 <code class="cu-code">aria-label</code>。',
      },
      classes: {
        title: "CSS 類別",
        classLabel: "類別",
        descriptionLabel: "說明",
      },
      withLabels: {
        title: "帶標籤與停用項目",
        description:
          '使用 <code class="cu-code">cu-menubar-label</code> 作為區段標題，<code class="cu-code">cu-menubar-item-inset</code> 用於縮排項目，<code class="cu-code">cu-menubar-item-disabled</code> 用於停用狀態。',
      },
      withIcons: {
        title: "帶圖示",
        description: "在選單項目文字前加入 SVG 圖示，增強視覺層次。",
      },
      withShortcuts: {
        title: "搭配快捷鍵",
        description: "在選單項目旁顯示鍵盤快捷鍵提示，方便進階使用者操作。",
      },
      withCheckboxRadio: {
        title: "搭配核取和單選",
        description: "在選單下拉中加入可勾選和單選項目，用於切換式偏好設定。",
      },
    },
    classDescriptions: {
      "cu-menubar": "選單列容器，帶邊框與圓角",
      "cu-menubar-menu": "單一選單的定位容器",
      "cu-menubar-trigger": "選單觸發按鈕",
      "cu-menubar-content": "下拉選單面板，絕對定位浮層",
      "cu-menubar-item": "選單項目",
      "cu-menubar-item-disabled": "停用的選單項目",
      "cu-menubar-item-inset": "縮排的選單項目",
      "cu-menubar-label": "選單群組標籤",
      "cu-menubar-separator": "選單項目之間的分隔線",
      "cu-menubar-shortcut": "鍵盤快捷鍵提示，靠右對齊",
    },
  },
};
