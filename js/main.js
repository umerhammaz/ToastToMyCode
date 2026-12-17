import {
  ICON_ALERT,
  ICON_CHECK,
  ICON_DOWNLOAD,
  ICON_GITHUB,
  ICON_RECEIPT,
  ICON_RETRY,
} from "./icons.js";
import { ERR_CODE, cleanUsername, fetchGitHubBundle } from "./github.js";
import { NOTICE_COPY } from "./copy.js";
import { buildNotFoundReceipt, buildReceipt } from "./receipt-data.js";
import { OFFLINE_SAMPLE, QUICK_USERS } from "./samples.js";
import { renderReceipt } from "./render.js";
import { createUI } from "./ui.js";
import { downloadReceiptPng } from "./export.js";

const SAVED_RESET_MS = 1600;

const els = {
  viewPrompt: document.getElementById("viewPrompt"),
  viewLoading: document.getElementById("viewLoading"),
  viewReceipt: document.getElementById("viewReceipt"),
  lookupForm: document.getElementById("lookupForm"),
  usernameInput: document.getElementById("usernameInput"),
  printBtn: document.getElementById("printBtn"),
  noticeBox: document.getElementById("noticeBox"),
  noticeText: document.getElementById("noticeText"),
  fallbackSampleBtn: document.getElementById("fallbackSampleBtn"),
  sampleChips: document.getElementById("sampleChips"),
  loadingText: document.getElementById("loadingText"),
  receiptTray: document.getElementById("receiptTray"),
  receiptPaper: document.getElementById("receiptPaper"),
  downloadBtn: document.getElementById("downloadBtn"),
  downloadIcon: document.getElementById("downloadIcon"),
  downloadLabel: document.getElementById("downloadLabel"),
  resetBtn: document.getElementById("resetBtn"),
};

const ui = createUI(els);
let activeReceipt = null;
let savedTimer = null;

function mountIcons() {
  document.getElementById("inputIcon").innerHTML = ICON_GITHUB;
  document.getElementById("printIcon").innerHTML = ICON_RECEIPT;
  document.getElementById("noticeIcon").innerHTML = ICON_ALERT;
  els.downloadIcon.innerHTML = ICON_DOWNLOAD;
  document.getElementById("resetIcon").innerHTML = ICON_RETRY;
}

function mountSampleChips() {
  for (const name of QUICK_USERS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip";
    btn.textContent = `@${name}`;
    btn.addEventListener("click", () => {
      els.usernameInput.value = name;
      runLookup(name);
    });
    els.sampleChips.appendChild(btn);
  }
}

function openReceipt(receipt) {
  activeReceipt = receipt;
  renderReceipt(els.receiptPaper, receipt);
  ui.showReceipt();
}

async function runLookup(rawName) {
  const cleaned = cleanUsername(rawName);
  if (!cleaned) {
    ui.showNotice(NOTICE_COPY.INVALID);
    return;
  }

  ui.showLoading();

  try {
    const { profile, repos, events } = await fetchGitHubBundle(cleaned);
    openReceipt(buildReceipt(profile, repos, events));
  } catch (err) {
    if (err.code === ERR_CODE.NOT_FOUND) {
      openReceipt(buildNotFoundReceipt(cleaned));
      return;
    }
    if (err.code === ERR_CODE.RATE_LIMIT) {
      ui.showNotice(NOTICE_COPY.RATE_LIMIT, { showSample: true });
      return;
    }
    if (err.code === ERR_CODE.INVALID) {
      ui.showNotice(NOTICE_COPY.INVALID);
      return;
    }
    ui.showNotice(NOTICE_COPY.NETWORK, { showSample: true });
  }
}

els.lookupForm.addEventListener("submit", (event) => {
  event.preventDefault();
  runLookup(els.usernameInput.value);
});

els.usernameInput.addEventListener("input", () => {
  ui.clearNotice();
});

els.fallbackSampleBtn.addEventListener("click", () => {
  openReceipt(OFFLINE_SAMPLE);
});

els.resetBtn.addEventListener("click", () => {
  els.usernameInput.select();
  ui.showPrompt({ focus: true });
});

els.downloadBtn.addEventListener("click", async () => {
  if (!activeReceipt) return;
  els.downloadBtn.disabled = true;

  try {
    await downloadReceiptPng(activeReceipt);
    els.downloadIcon.innerHTML = ICON_CHECK;
    els.downloadLabel.textContent = "Saved PNG";
    clearTimeout(savedTimer);
    savedTimer = setTimeout(() => {
      els.downloadIcon.innerHTML = ICON_DOWNLOAD;
      els.downloadLabel.textContent = "Download PNG";
    }, SAVED_RESET_MS);
  } finally {
    els.downloadBtn.disabled = false;
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !els.viewReceipt.hidden) {
    ui.showPrompt({ focus: true });
  }
});

mountIcons();
mountSampleChips();
