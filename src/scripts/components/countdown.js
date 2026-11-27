import { defineComponent } from "../core/component.js";

// Countdown
/**
 * Countdown — timer counting down to a target date.
 *
 * HTML structure:
 *   <div data-cu-countdown data-cu-countdown-target="2026-12-31T00:00:00">
 *     <div class="cu-countdown-segment"><span class="cu-countdown-value" data-cu-countdown-days>00</span><span class="cu-countdown-label">Days</span></div>
 *     <span class="cu-countdown-separator">:</span>
 *     <div class="cu-countdown-segment"><span class="cu-countdown-value" data-cu-countdown-hours>00</span><span class="cu-countdown-label">Hours</span></div>
 *     ...
 *   </div>
 */
export default defineComponent({
  name: "countdown",
  selector: "[data-cu-countdown]",
  events: ["complete"],
  setup(el, ctx) {
    const target = el.getAttribute("data-cu-countdown-target");
    if (!target) return;
    const targetDate = new Date(target).getTime();

    const daysEl = el.querySelector("[data-cu-countdown-days]");
    const hoursEl = el.querySelector("[data-cu-countdown-hours]");
    const minutesEl = el.querySelector("[data-cu-countdown-minutes]");
    const secondsEl = el.querySelector("[data-cu-countdown-seconds]");

    function pad(n) {
      return n < 10 ? "0" + n : "" + n;
    }

    function update() {
      const now = Date.now();
      const diff = Math.max(0, targetDate - now);
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);

      if (daysEl) daysEl.textContent = pad(d);
      if (hoursEl) hoursEl.textContent = pad(h);
      if (minutesEl) minutesEl.textContent = pad(m);
      if (secondsEl) secondsEl.textContent = pad(s);

      if (diff === 0) {
        entry.done = true;
        el.classList.add("cu-countdown-complete");
        ctx.emit("complete");
        return;
      }
      entry.timer = setTimeout(update, 1000);
    }

    // destroy() / 元素移除時 suspend() 停掉計時器；之後再 init() 時由 resume() 重新開始（已完成的不再觸發 complete 事件）
    const entry = { timer: 0, done: false };
    entry.timer = setTimeout(update, 0);
    return {
      suspend: () => clearTimeout(entry.timer),
      resume: function () {
        if (!entry.done) entry.timer = setTimeout(update, 0);
      },
    };
  },
});
