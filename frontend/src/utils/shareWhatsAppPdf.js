/**
 * Reliable PDF download + WhatsApp opener that survives strict popup blockers
 * and iOS Safari's user-gesture timeout after async html2canvas rendering.
 */
export function triggerBlobDownload(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  // Keep blob URL alive longer for slower mobile download managers.
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export function canShareFiles(file) {
  try {
    return Boolean(
      file &&
        typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [file] })
    );
  } catch {
    return false;
  }
}

function isMobileBrowser() {
  if (typeof navigator === 'undefined') return false;
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
}

/**
 * Call synchronously inside a click handler before any `await`.
 * Pre-opening a tab preserves the user gesture on desktop browsers.
 */
export function prepareDesktopWhatsAppWindow() {
  if (isMobileBrowser()) {
    return null;
  }
  try {
    const win = window.open('about:blank', '_blank');
    if (win) {
      win.document.title = 'Opening WhatsApp...';
      win.document.body.innerHTML =
        '<p style="font-family:sans-serif;padding:24px;color:#334155;">Preparing PDF &amp; opening WhatsApp...</p>';
    }
    return win;
  } catch {
    return null;
  }
}

export function openInPreparedWindow(preparedWindow, url) {
  if (preparedWindow && !preparedWindow.closed) {
    try {
      preparedWindow.opener = null;
      preparedWindow.location.href = url;
      return true;
    } catch {
      // Fall through to normal open attempt
    }
  }
  const opened = window.open(url, '_blank', 'noopener,noreferrer');
  return Boolean(opened);
}

export function closePreparedWindow(preparedWindow) {
  if (preparedWindow && !preparedWindow.closed) {
    try {
      preparedWindow.close();
    } catch {
      // Ignore cross-origin close errors
    }
  }
}

/**
 * Orchestrates PDF generation + WhatsApp sharing/opening.
 * Returns { status, pdfFile, fileName, whatsappUrl, supportsFileShare }.
 * status: 'shared' | 'opened' | 'needs_tap' | 'cancelled'
 */
export async function sharePdfViaWhatsApp({
  buildPdfFile,
  whatsappUrl,
  title,
  text,
  preparedWindow,
}) {
  const pdfFile = await buildPdfFile();
  const fileName = pdfFile.name;
  const supportsFileShare = canShareFiles(pdfFile);

  if (supportsFileShare && isMobileBrowser()) {
    try {
      await navigator.share({ files: [pdfFile], title, text });
      closePreparedWindow(preparedWindow);
      return { status: 'shared', pdfFile, fileName, whatsappUrl, supportsFileShare };
    } catch (err) {
      if (err?.name === 'AbortError') {
        closePreparedWindow(preparedWindow);
        return { status: 'cancelled', pdfFile, fileName, whatsappUrl, supportsFileShare };
      }
      // iOS Safari throws NotAllowedError if html2canvas took longer than the gesture window.
      // Return `needs_tap` so the user gets an instant zero-await Share button + direct WhatsApp link.
      closePreparedWindow(preparedWindow);
      triggerBlobDownload(pdfFile, fileName);
      return { status: 'needs_tap', pdfFile, fileName, whatsappUrl, supportsFileShare };
    }
  }

  // Desktop: download PDF and navigate the pre-opened tab directly to WhatsApp.
  triggerBlobDownload(pdfFile, fileName);
  const opened = openInPreparedWindow(preparedWindow, whatsappUrl);
  return {
    status: opened ? 'opened' : 'needs_tap',
    pdfFile,
    fileName,
    whatsappUrl,
    supportsFileShare,
  };
}
