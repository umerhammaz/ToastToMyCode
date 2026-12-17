import { generateBarcode } from "./barcode.js";

const LOGO_URL = "https://earlybird.zerocommit.dev/zerocommit.svg";
const CARD_SIZE = 1080;

const COLORS = {
  onyx: "#121619",
  pine: "#2d4739",
  sea: "#09814a",
  sage: "#bcb382",
  fawn: "#e5c687",
};

function loadLogoImage() {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = LOGO_URL;
  });
}

function drawLogoFallback(ctx, x, y, size) {
  ctx.save();
  ctx.strokeStyle = COLORS.fawn;
  ctx.lineWidth = Math.max(2, size * 0.13);
  ctx.beginPath();
  ctx.ellipse(x + size / 2, y + size / 2, size * 0.3, size * 0.42, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawLogo(ctx, img, x, y, size) {
  if (img) {
    ctx.drawImage(img, x, y, size, size);
  } else {
    drawLogoFallback(ctx, x, y, size);
  }
}

function drawDashedLine(ctx, x1, x2, y, doubleLine = false) {
  ctx.save();
  ctx.strokeStyle = COLORS.pine;
  ctx.lineWidth = 2;
  ctx.setLineDash(doubleLine ? [] : [8, 7]);
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2, y);
  ctx.stroke();

  if (doubleLine) {
    ctx.beginPath();
    ctx.moveTo(x1, y + 5);
    ctx.lineTo(x2, y + 5);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTornBottom(ctx, x, y, width, toothW = 18, toothH = 12) {
  ctx.save();
  ctx.fillStyle = COLORS.fawn;
  ctx.beginPath();
  ctx.moveTo(x, y);
  for (let cx = x; cx < x + width; cx += toothW) {
    const mid = Math.min(cx + toothW / 2, x + width);
    const end = Math.min(cx + toothW, x + width);
    ctx.lineTo(mid, y + toothH);
    ctx.lineTo(end, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function fitText(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let clipped = text;
  while (clipped.length > 3 && ctx.measureText(`${clipped}…`).width > maxWidth) {
    clipped = clipped.slice(0, -1);
  }
  return `${clipped}…`;
}

export async function downloadReceiptPng(receipt) {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const logoImg = await loadLogoImage();
  const canvas = document.createElement("canvas");
  canvas.width = CARD_SIZE;
  canvas.height = CARD_SIZE;
  const ctx = canvas.getContext("2d");

  // Outer Onyx canvas.
  ctx.fillStyle = COLORS.onyx;
  ctx.fillRect(0, 0, CARD_SIZE, CARD_SIZE);

  // Top branding row.
  ctx.font = '700 38px "Fraunces", Georgia, serif';
  ctx.fillStyle = COLORS.fawn;
  ctx.textBaseline = "middle";
  const titleText = "ToastToMyCode";
  const titleW = ctx.measureText(titleText).width;
  const sepW = 28;
  const logoSize = 36;
  const topTotalW = titleW + sepW + logoSize + 18;
  const topStartX = (CARD_SIZE - topTotalW) / 2;
  const topY = 66;

  ctx.textAlign = "left";
  ctx.fillText(titleText, topStartX, topY);
  ctx.fillStyle = COLORS.sage;
  ctx.font = '400 34px "Chivo Mono", monospace';
  ctx.fillText("|", topStartX + titleW + 14, topY - 2);
  drawLogo(ctx, logoImg, topStartX + titleW + sepW + 16, topY - logoSize / 2, logoSize);

  // Center Pine Teal 1:1 stage card.
  const boxSize = 840;
  const boxX = (CARD_SIZE - boxSize) / 2;
  const boxY = 120;

  ctx.fillStyle = COLORS.pine;
  ctx.fillRect(boxX, boxY, boxSize, boxSize);
  ctx.strokeStyle = COLORS.sage;
  ctx.lineWidth = 4;
  ctx.strokeRect(boxX, boxY, boxSize, boxSize);

  // Printer slot at top of stage card.
  const slotW = 630;
  const slotH = 22;
  const slotX = (CARD_SIZE - slotW) / 2;
  const slotY = boxY + 28;
  ctx.fillStyle = COLORS.onyx;
  ctx.beginPath();
  ctx.roundRect(slotX, slotY, slotW, slotH, 11);
  ctx.fill();

  // Soft Fawn paper emerging from the slot.
  const paperW = 590;
  const paperX = (CARD_SIZE - paperW) / 2;
  const paperY = slotY + 14;
  const paperH = 742;

  ctx.fillStyle = COLORS.fawn;
  ctx.fillRect(paperX, paperY, paperW, paperH);
  ctx.strokeStyle = COLORS.onyx;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(paperX, paperY);
  ctx.lineTo(paperX, paperY + paperH);
  ctx.moveTo(paperX + paperW, paperY);
  ctx.lineTo(paperX + paperW, paperY + paperH);
  ctx.stroke();
  drawTornBottom(ctx, paperX, paperY + paperH, paperW);

  const padX = paperX + 42;
  const rightX = paperX + paperW - 42;
  let y = paperY + 48;

  // Receipt store title & user handle.
  ctx.textAlign = "center";
  ctx.fillStyle = COLORS.onyx;
  ctx.font = '700 32px "Fraunces", Georgia, serif';
  ctx.fillText("ToastToMyCode", CARD_SIZE / 2, y);

  y += 32;
  ctx.fillStyle = COLORS.pine;
  ctx.font = '400 18px "Chivo Mono", monospace';
  ctx.fillText(`@${receipt.username} · ${receipt.printedAt}`, CARD_SIZE / 2, y);

  y += 26;
  drawDashedLine(ctx, padX, rightX, y, true);

  // Itemized rows.
  y += 36;
  const rowGap = receipt.items.length >= 7 ? 38 : 44;
  for (const item of receipt.items) {
    ctx.font = '400 20px "Chivo Mono", monospace';
    ctx.fillStyle = COLORS.onyx;
    ctx.textAlign = "left";
    ctx.fillText(fitText(ctx, item.label, paperW - 165), padX, y);

    ctx.font = '700 20px "Chivo Mono", monospace';
    ctx.fillStyle = COLORS.pine;
    ctx.textAlign = "right";
    ctx.fillText(`${item.hours}h`, rightX, y);
    y += rowGap;
  }

  y += 4;
  drawDashedLine(ctx, padX, rightX, y);

  // Totals block.
  y += 34;
  ctx.font = '700 22px "Chivo Mono", monospace';
  ctx.fillStyle = COLORS.onyx;
  ctx.textAlign = "left";
  ctx.fillText("TOTAL TIME LOST", padX, y);
  ctx.textAlign = "right";
  ctx.fillText(`${receipt.totalHours}h`, rightX, y);

  y += 34;
  ctx.font = '400 20px "Chivo Mono", monospace';
  ctx.textAlign = "left";
  ctx.fillText("STARS EARNED", padX, y);
  ctx.fillStyle = COLORS.pine;
  ctx.font = '700 20px "Chivo Mono", monospace';
  ctx.textAlign = "right";
  ctx.fillText(receipt.stars.toLocaleString(), rightX, y);

  y += 34;
  ctx.fillStyle = COLORS.onyx;
  ctx.font = '400 20px "Chivo Mono", monospace';
  ctx.textAlign = "left";
  ctx.fillText("PAID WITH", padX, y);
  ctx.fillStyle = COLORS.sea;
  ctx.font = '700 20px "Chivo Mono", monospace';
  ctx.textAlign = "right";
  ctx.fillText(receipt.paidWith, rightX, y);

  y += 26;
  drawDashedLine(ctx, padX, rightX, y);

  // Closing quote.
  y += 34;
  ctx.textAlign = "center";
  ctx.fillStyle = COLORS.pine;
  ctx.font = '400 19px "Chivo Mono", monospace';
  ctx.fillText(fitText(ctx, `"${receipt.toast}"`, paperW - 84), CARD_SIZE / 2, y);

  // Barcode.
  const { bars, code } = generateBarcode(receipt.username);
  const barGap = 4;
  const scaledBars = bars.map((w) => w * 2.2);
  const barcodeW = scaledBars.reduce((sum, w) => sum + w, 0) + (bars.length - 1) * barGap;
  let bx = (CARD_SIZE - barcodeW) / 2;
  const by = paperY + paperH - 96;

  ctx.fillStyle = COLORS.onyx;
  for (const bw of scaledBars) {
    ctx.fillRect(bx, by, bw, 40);
    bx += bw + barGap;
  }

  ctx.fillStyle = COLORS.pine;
  ctx.font = '400 16px "Chivo Mono", monospace';
  ctx.fillText(code, CARD_SIZE / 2, by + 58);

  ctx.font = '400 15px "Chivo Mono", monospace';
  ctx.fillText("powered by zerocommit", CARD_SIZE / 2, by + 80);

  // Bottom outer branding.
  const bottomY = 1020;
  ctx.font = '400 21px "Chivo Mono", monospace';
  const leftTxt = "powered by";
  const rightTxt = "zerocommit";
  const lw = ctx.measureText(leftTxt).width;
  const rw = ctx.measureText(rightTxt).width;
  const smLogo = 22;
  const footW = lw + 12 + smLogo + 10 + rw;
  const fx = (CARD_SIZE - footW) / 2;

  ctx.textAlign = "left";
  ctx.fillStyle = COLORS.sage;
  ctx.fillText(leftTxt, fx, bottomY);
  drawLogo(ctx, logoImg, fx + lw + 12, bottomY - smLogo / 2, smLogo);
  ctx.fillStyle = COLORS.fawn;
  ctx.fillText(rightTxt, fx + lw + 12 + smLogo + 10, bottomY);

  // Trigger clean file download.
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) return;

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `toasttomycode-${receipt.username.toLowerCase()}.png`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
