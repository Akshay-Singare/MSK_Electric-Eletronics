/**
 * Shares the actual PDF File + Marathi message (with shop website link) directly via WhatsApp.
 *
 * - On Android / iPhone supporting Web Share Level 2 (`navigator.canShare({ files })`):
 *   Sends the real PDF file + message directly to the native share sheet (no unwanted download!).
 *   If iOS Safari expires the gesture during async PDF rendering, returns `needs_tap`
 *   so the user gets a zero-await button that shares the PDF + message cleanly on the next tap.
 * - On desktop browsers (where file sharing into WhatsApp Web is blocked by the browser):
 *   Downloads the PDF and navigates a pre-opened tab directly to the customer's WhatsApp chat.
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
  const ua = navigator.userAgent || '';
  if (/Android|iPhone|iPad|iPod/i.test(ua)) return true;
  // Detect iPadOS / iOS Safari reporting a desktop Macintosh user agent
  return Boolean(/Macintosh|MacIntel/i.test(navigator.platform || ua) && navigator.maxTouchPoints > 1);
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
      // Fall through
    }
  }
  try {
    return Boolean(window.open(url, '_blank', 'noopener,noreferrer'));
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
  title,
  text,
  preparedWindow,
}) {
  const pdfFile = await buildPdfFile();
  const fileName = pdfFile.name;
  const supportsFileShare = canShareFiles(pdfFile);

  // On mobile phones with native file sharing: send the actual PDF + message directly (NO download!)
  if (supportsFileShare && isMobileBrowser()) {
    try {
      await navigator.share({ files: [pdfFile], title, text });
      closePreparedWindow(preparedWindow);
      return {
        status: 'shared',
        pdfFile,
        fileName,
        whatsappUrl,
        customerMobile,
        supportsFileShare,
      };
    } catch (err) {
      closePreparedWindow(preparedWindow);
      if (err?.name === 'AbortError') {
        return {
          status: 'cancelled',
          pdfFile,
          fileName,
          whatsappUrl,
          customerMobile,
          supportsFileShare,
        };
      }
      // iOS Safari expired gesture after html2canvas: return needs_tap WITHOUT downloading.
      return {
        status: 'needs_tap',
        pdfFile,
        fileName,
        whatsappUrl,
        customerMobile,
        supportsFileShare,
      };
    }
  }

  // Fallback for desktop / browsers without file share support
  triggerBlobDownload(pdfFile, fileName);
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
