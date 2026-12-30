/**
 * Shares the actual PDF File directly via WhatsApp.
 *
 * - On mobile / touch devices (Android, iPhone, iPad, including "Desktop site" mode):
 *   1) When Web Share Level 2 (`navigator.canShare({ files })`) is available (HTTPS / localhost),
 *      calls `navigator.share({ files: [pdfFile] })` with NO `title`/`text` so WhatsApp never
 *      drops the PDF attachment in favor of a text message.
 *   2) If the browser expires the async gesture (`NotAllowedError` on iOS Safari / slow Android render),
 *      returns `needs_tap` WITHOUT downloading so the user gets a zero-await Share PDF button.
 *   3) If the mobile browser does NOT support file sharing (e.g. plain HTTP LAN URL or in-app WebView),
 *      returns `needs_tap` with a clear `reason` instead of calling a popup-blocked `window.open()`.
 * - On desktop mouse+keyboard browsers (where file sharing into WhatsApp Web is blocked):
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

function canShareFiles(file) {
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
  if (navigator.userAgentData?.mobile === true) return true;
  const ua = navigator.userAgent || '';
  if (/Android|iPhone|iPad|iPod|webOS|BlackBerry|IEMobile|Opera Mini/i.test(ua)) return true;
  // Detect iPadOS / iOS Safari reporting a desktop Macintosh user agent
  if (/Macintosh|MacIntel/i.test(navigator.platform || ua) && navigator.maxTouchPoints > 1) {
    return true;
  }
  // Detect Android Chrome / mobile browsers with "Desktop site" enabled
  if (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches &&
    navigator.maxTouchPoints > 0
  ) {
    return true;
  }
  return false;
}

function isSecureShareContext() {
  if (typeof window === 'undefined') return true;
  return Boolean(window.isSecureContext);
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

function openInPreparedWindow(preparedWindow, url) {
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

export async function invokeNativeFileShare({ pdfFile }) {
  // Always share ONLY `{ files: [pdfFile] }` — passing `title` or `text` causes
  // WhatsApp on Android/iOS to silently drop the PDF and send only the text message.
  await navigator.share({ files: [pdfFile] });
  return { mode: 'pdf_only' };
}

export async function sharePdfViaWhatsApp({
  buildPdfFile,
  whatsappUrl,
  customerMobile,
  preparedWindow,
}) {
  const pdfFile = await buildPdfFile();
  const fileName = pdfFile.name;
  const mobile = isMobileBrowser();
  const isSecure = isSecureShareContext();
  const supportsFileShare = canShareFiles(pdfFile);

  if (mobile) {
    closePreparedWindow(preparedWindow);

    if (supportsFileShare) {
      try {
        await invokeNativeFileShare({ pdfFile });
        return {
          status: 'shared',
          shareMode: 'pdf_only',
          pdfFile,
          fileName,
          whatsappUrl,
          customerMobile,
          supportsFileShare,
          isSecure,
          reason: null,
        };
      } catch (err) {
        if (err?.name === 'AbortError') {
          return {
            status: 'cancelled',
            pdfFile,
            fileName,
            whatsappUrl,
            customerMobile,
            supportsFileShare,
            isSecure,
            reason: null,
          };
        }
        // Gesture expired during async PDF rendering (e.g. iOS Safari / slow Android).
        // Do NOT download — return needs_tap for a zero-await Share button.
        return {
          status: 'needs_tap',
          pdfFile,
          fileName,
          whatsappUrl,
          customerMobile,
          supportsFileShare,
          isSecure,
          reason: 'gesture_expired',
        };
      }
    }

    // Mobile browser cannot share files here (e.g. plain HTTP LAN IP or in-app WebView).
    // Do NOT silently download or call popup-blocked window.open() — show direct buttons!
    return {
      status: 'needs_tap',
      pdfFile,
      fileName,
      whatsappUrl,
      customerMobile,
      supportsFileShare: false,
      isSecure,
      reason: isSecure ? 'unsupported' : 'insecure_context',
    };
  }

  // Desktop browser fallback: download PDF + open pre-opened WhatsApp chat tab
  triggerBlobDownload(pdfFile, fileName);
  const opened = openInPreparedWindow(preparedWindow, whatsappUrl);
  return {
    status: opened ? 'opened' : 'needs_tap',
    pdfFile,
    fileName,
    whatsappUrl,
    customerMobile,
    supportsFileShare,
    isSecure,
    reason: opened ? null : 'popup_blocked',
  };
}
