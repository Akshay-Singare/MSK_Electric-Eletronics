/**
 * Reliable PDF download + WhatsApp opener across desktop, Android Chrome, and iPhone Safari.
 *
 * Important browser constraint:
 * - `https://api.whatsapp.com/send?phone=91...&text=...` opens the EXACT customer chat,
 *   but cannot auto-attach a local PDF file.
 * - `navigator.share({ files })` attaches the PDF file, but does NOT target a specific number.
 *
 * So the reliable flow is:
 * 1) Download the PDF (and keep the File object ready for zero-await native file sharing).
 * 2) Pre-open a tab synchronously on desktop to open the exact customer chat without popup blockers.
 * 3) On phones, show a crisp one-tap banner with BOTH:
 *    - Direct `<a href="api.whatsapp.com/send?phone=...">` to the exact customer number
 *    - Fresh-gesture `Share PDF` button (zero `await`, so iOS Safari never throws NotAllowedError)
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
      // Fall through to standard window.open
    }
  }
  try {
    const opened = window.open(url, '_blank', 'noopener,noreferrer');
    return Boolean(opened);
  } catch {
    return false;
  }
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

export async function sharePdfViaWhatsApp({
  buildPdfFile,
  whatsappUrl,
  customerMobile,
  preparedWindow,
}) {
  const pdfFile = await buildPdfFile();
  const fileName = pdfFile.name;
  const supportsFileShare = canShareFiles(pdfFile);

  // Always download the PDF so it is saved locally on phone & desktop.
  triggerBlobDownload(pdfFile, fileName);

  // On desktop, navigate the pre-opened tab straight to the customer's WhatsApp chat.
  if (!isMobileBrowser()) {
    const opened = openInPreparedWindow(preparedWindow, whatsappUrl);
    return {
      status: opened ? 'opened' : 'needs_tap',
      pdfFile,
      fileName,
      whatsappUrl,
      customerMobile,
      supportsFileShare,
    };
  }

  // On phones, return `needs_tap` so the user gets an unmistakable zero-await choice:
  // 1) Open WhatsApp DIRECTLY to the exact customer number (`api.whatsapp.com/send?phone=91...`)
  // 2) Share PDF file directly via the phone's Share Sheet (no expired gesture!)
  closePreparedWindow(preparedWindow);
  return {
    status: 'needs_tap',
    pdfFile,
    fileName,
    whatsappUrl,
    customerMobile,
    supportsFileShare,
  };
}
