import type { Locale } from "../../index";

export const tooltipPage: Record<
  Locale,
  {
    title: string;
    description: string;
    category: string;
    sections: {
      usage: { title: string; description: string };
      classes: { title: string; classLabel: string; descriptionLabel: string };
      positions: { title: string; description: string };
      iconButtons: { title: string; description: string };
      richContent: { title: string; description: string };
      withArrow: { title: string; description: string };
    };
    classDescriptions: Record<string, string>;
  }
> = {
  en: {
    title: "Tooltip — Cubby UI",
    description:
      "A popup that displays information related to an element when the element receives keyboard focus or the mouse hovers over it.",
    category: "Overlay",
    sections: {
      usage: {
        title: "Usage",
        description:
          'Add <code class="cu-code">cu-tooltip</code> class and <code class="cu-code">data-cu-tooltip</code> attribute with your tooltip text. Pure CSS — no JavaScript required. The tooltip shows on mouse hover and when the trigger receives keyboard focus (<code class="cu-code">:focus-visible</code>), so wrap a focusable element such as a button or link; a mouse click does not keep it open after the pointer leaves.',
      },
      classes: {
        title: "CSS Classes",
        classLabel: "Class",
        descriptionLabel: "Description",
      },
      positions: {
        title: "Positions",
        description:
          'Control placement with direction classes: top (default), <code class="cu-code">cu-tooltip-bottom</code>, <code class="cu-code">cu-tooltip-left</code>, and <code class="cu-code">cu-tooltip-right</code>.',
      },
      iconButtons: {
        title: "On Icon Buttons",
        description:
          'Tooltips are essential for icon-only buttons to convey their purpose. The tooltip text is drawn by CSS and is not exposed to assistive technology, so give each button its own <code class="cu-code">aria-label</code> as well.',
      },
      richContent: {
        title: "Rich Content",
        description:
          'Tooltips can contain multiline text and formatted content for more detailed explanations. Build them from DOM elements with <code class="cu-code">role="tooltip"</code>, link them to the trigger with <code class="cu-code">aria-describedby</code>, and show them on hover and keyboard focus.',
      },
      withArrow: {
        title: "With Arrow",
        description: "Add a small arrow indicator pointing to the trigger element for clearer visual connection.",
      },
    },
    classDescriptions: {
      "cu-tooltip": 'Tooltip container, use <code class="cu-code">data-cu-tooltip</code> attribute to set text',
      "cu-tooltip-top": "Tooltip displayed on top (default)",
      "cu-tooltip-bottom": "Tooltip displayed on bottom",
      "cu-tooltip-left": "Tooltip displayed on left",
      "cu-tooltip-right": "Tooltip displayed on right",
    },
  },
  "zh-tw": {
    title: "Tooltip — Cubby UI",
    description: "當元素獲得鍵盤焦點或滑鼠懸停時，顯示與該元素相關資訊的彈出提示。",
    category: "浮層",
    sections: {
      usage: {
        title: "使用方式",
        description:
          '加上 <code class="cu-code">cu-tooltip</code> 類別和 <code class="cu-code">data-cu-tooltip</code> 屬性來設定提示文字。純 CSS——不需要 JavaScript。滑鼠移入或 trigger 取得鍵盤焦點（<code class="cu-code">:focus-visible</code>）時顯示，因此內層要放按鈕、連結等可聚焦元素；滑鼠點擊後指標移開，提示不會停留。',
      },
      classes: {
        title: "CSS 類別",
        classLabel: "類別",
        descriptionLabel: "說明",
      },
      positions: {
        title: "位置",
        description:
          '透過方向類別控制擺放位置：上方（預設）、<code class="cu-code">cu-tooltip-bottom</code>、<code class="cu-code">cu-tooltip-left</code>、以及 <code class="cu-code">cu-tooltip-right</code>。',
      },
      iconButtons: {
        title: "搭配圖示按鈕",
        description:
          'Tooltip 對於僅含圖示的按鈕至關重要，用來傳達按鈕的用途。提示文字由 CSS 繪製，輔助技術讀不到，每個按鈕仍要自帶 <code class="cu-code">aria-label</code>。',
      },
      richContent: {
        title: "豐富內容",
        description:
          'Tooltip 可包含多行文字和格式化內容，提供更詳細的說明。以帶 <code class="cu-code">role="tooltip"</code> 的 DOM 元素製作，用 <code class="cu-code">aria-describedby</code> 連結 trigger，並在滑鼠移入與鍵盤焦點時顯示。',
      },
      withArrow: {
        title: "帶箭頭",
        description: "加入小箭頭指向觸發元素，增強視覺連結。",
      },
    },
    classDescriptions: {
      "cu-tooltip": 'Tooltip 容器，使用 <code class="cu-code">data-cu-tooltip</code> 屬性設定文字',
      "cu-tooltip-top": "Tooltip 顯示在上方（預設）",
      "cu-tooltip-bottom": "Tooltip 顯示在下方",
      "cu-tooltip-left": "Tooltip 顯示在左側",
      "cu-tooltip-right": "Tooltip 顯示在右側",
    },
  },
};
