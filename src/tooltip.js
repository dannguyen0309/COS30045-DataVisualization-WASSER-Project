// GenAI-assisted. Stable tooltip per mark, with brief pointer delay, instant
// keyboard values, hover persistence and Escape dismissal; no pointermove jitter.
export function initChartTooltip() {
  const tip = document.createElement("div");
  tip.id = "chart-tooltip";
  tip.role = "tooltip";
  tip.hidden = true;
  tip.className = "chart-tooltip";
  document.body.append(tip);
  let owner, openTimer, closeTimer;
  function hide() {
    clearTimeout(openTimer);
    clearTimeout(closeTimer);
    owner?.removeAttribute("aria-describedby");
    owner = null;
    tip.classList.remove("is-visible");
    closeTimer = setTimeout(() => {
      tip.hidden = true;
    }, 140);
  }
  function show(mark, immediate = false) {
    if (document.querySelector("#inspector[open]")) return hide();
    if (owner === mark && !tip.hidden) return;
    clearTimeout(openTimer);
    clearTimeout(closeTimer);
    owner?.removeAttribute("aria-describedby");
    owner = mark;
    const open = () => {
      if (!mark.isConnected) return hide();
      tip.textContent = (mark.getAttribute("aria-label") || "").replace(
        /\. Activate.*$/,
        "",
      );
      tip.hidden = false;
      mark.setAttribute("aria-describedby", tip.id);
      const box = mark.getBoundingClientRect(),
        rect = tip.getBoundingClientRect();
      tip.style.left = `${Math.max(12, Math.min(innerWidth - rect.width - 12, box.left + box.width / 2 - rect.width / 2))}px`;
      tip.style.top = `${box.bottom + rect.height + 20 < innerHeight ? box.bottom + 12 : Math.max(12, box.top - rect.height - 12)}px`;
      tip.dataset.instant = String(immediate);
      requestAnimationFrame(() => tip.classList.add("is-visible"));
    };
    if (immediate) open();
    else openTimer = setTimeout(open, 100);
  }
  document.addEventListener("pointerover", (e) => {
    if (e.pointerType === "touch") return;
    const mark = e.target.closest?.(".chart [role=button]");
    if (mark) show(mark);
  });
  document.addEventListener("pointerout", (e) => {
    if (
      owner?.contains(e.target) &&
      !owner.contains(e.relatedTarget) &&
      !tip.contains(e.relatedTarget)
    ) {
      clearTimeout(closeTimer);
      closeTimer = setTimeout(hide, 100);
    }
  });
  document.addEventListener("focusin", (e) => {
    const mark = e.target.closest?.(".chart [role=button]");
    if (mark) show(mark, true);
  });
  document.addEventListener("focusout", (e) => {
    if (e.target === owner) hide();
  });
  document.addEventListener("pointerdown", hide);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") hide();
  });
  document.addEventListener("scroll", hide, { passive: true, capture: true });
  window.addEventListener("resize", hide, { passive: true });
  tip.addEventListener("pointerenter", () => clearTimeout(closeTimer));
  tip.addEventListener("pointerleave", hide);
  // Re-rendering or opening the inspector must not leave an old tooltip over it.
  return () => {
    hide();
    tip.hidden = true;
  };
}
