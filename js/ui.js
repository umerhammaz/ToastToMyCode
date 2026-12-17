import { LOADING_LINES } from "./copy.js";

const LOADING_STEP_MS = 850;

export function createUI(els) {
  let loadingTimer = null;

  function stopLoadingCycle() {
    if (loadingTimer) {
      clearInterval(loadingTimer);
      loadingTimer = null;
    }
  }

  function setVisibleView(active) {
    els.viewPrompt.hidden = active !== "prompt";
    els.viewLoading.hidden = active !== "loading";
    els.viewReceipt.hidden = active !== "receipt";
  }

  return {
    showPrompt({ focus = false } = {}) {
      stopLoadingCycle();
      setVisibleView("prompt");
      els.printBtn.disabled = false;
      if (focus) els.usernameInput.focus();
    },

    showLoading() {
      stopLoadingCycle();
      els.noticeBox.hidden = true;
      els.printBtn.disabled = true;
      setVisibleView("loading");

      let idx = 0;
      els.loadingText.textContent = LOADING_LINES[idx];
      loadingTimer = setInterval(() => {
        idx = (idx + 1) % LOADING_LINES.length;
        els.loadingText.textContent = LOADING_LINES[idx];
      }, LOADING_STEP_MS);
    },

    showReceipt() {
      stopLoadingCycle();
      els.printBtn.disabled = false;
      setVisibleView("receipt");
      els.receiptTray.scrollTop = 0;
    },

    showNotice(message, { showSample = false } = {}) {
      stopLoadingCycle();
      els.printBtn.disabled = false;
      setVisibleView("prompt");
      els.noticeText.textContent = message;
      els.fallbackSampleBtn.hidden = !showSample;
      els.noticeBox.hidden = false;
    },

    clearNotice() {
      els.noticeBox.hidden = true;
    },
  };
}
