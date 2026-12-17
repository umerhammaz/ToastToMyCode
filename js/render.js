import { generateBarcode } from "./barcode.js";

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderReceipt(container, receipt) {
  const { bars, code } = generateBarcode(receipt.username);

  const itemsHtml = receipt.items
    .map(
      (item) => `
      <li class="rcpt-row">
        <span class="rcpt-label">${escapeHtml(item.label)}</span>
        <span class="rcpt-val">${item.hours}h</span>
      </li>`
    )
    .join("");

  const barsHtml = bars
    .map((w) => `<span class="rcpt-bar" style="width:${w}px"></span>`)
    .join("");

  container.innerHTML = `
    <header class="rcpt-head">
      <div class="rcpt-store">ToastToMyCode</div>
      <div class="rcpt-meta">@${escapeHtml(receipt.username)} · ${escapeHtml(receipt.printedAt)}</div>
    </header>

    <hr class="rcpt-rule rcpt-rule-double">

    <ul class="rcpt-items">${itemsHtml}</ul>

    <hr class="rcpt-rule">

    <div class="rcpt-summary">
      <div class="rcpt-row rcpt-row-total">
        <span class="rcpt-label">TOTAL TIME LOST</span>
        <span class="rcpt-val">${receipt.totalHours}h</span>
      </div>
      <div class="rcpt-row">
        <span class="rcpt-label">STARS EARNED</span>
        <span class="rcpt-val">${receipt.stars.toLocaleString()}</span>
      </div>
      <div class="rcpt-row rcpt-row-paid">
        <span class="rcpt-label">PAID WITH</span>
        <span class="rcpt-val">${escapeHtml(receipt.paidWith)}</span>
      </div>
    </div>

    <hr class="rcpt-rule">

    <p class="rcpt-toast">"${escapeHtml(receipt.toast)}"</p>

    <div class="rcpt-barcode" aria-hidden="true">${barsHtml}</div>
    <div class="rcpt-code">${code}</div>
    <div class="rcpt-powered">powered by zerocommit</div>
  `;

  // Restart feed animation on every fresh receipt.
  container.style.animation = "none";
  void container.offsetHeight;
  container.style.animation = "";
}
