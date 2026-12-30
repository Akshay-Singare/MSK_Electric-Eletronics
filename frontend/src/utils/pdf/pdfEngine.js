import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = Math.floor((A4_WIDTH_PX * 297) / 210);
const PAGE_SAFE_MARGIN_PX = 28;
const JPEG_QUALITY = 0.92;

export function sanitizePdfFilePart(value) {
  return String(value || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function computeSafePageBreaks(rootElement) {
  const rootRect = rootElement.getBoundingClientRect();
  const totalHeight = rootElement.scrollHeight;
  const blocks = Array.from(rootElement.querySelectorAll('[data-pdf-block="true"]'))
    .map((el) => {
      const r = el.getBoundingClientRect();
      return { top: r.top - rootRect.top, bottom: r.bottom - rootRect.top };
    })
    .filter((b) => b.bottom > b.top);

  const slices = [];
  let pageStart = 0;

  while (pageStart < totalHeight - 2) {
    const idealEnd = pageStart + A4_HEIGHT_PX - PAGE_SAFE_MARGIN_PX;
    if (idealEnd >= totalHeight) {
      slices.push({ start: pageStart, end: totalHeight });
      break;
    }

    let breakAt = idealEnd;
    for (const block of blocks) {
      if (block.top > pageStart + 40 && block.top < idealEnd && block.bottom > idealEnd) {
        breakAt = Math.min(breakAt, block.top - 4);
      }
    }
    if (breakAt <= pageStart + 40) breakAt = idealEnd;

    slices.push({ start: pageStart, end: breakAt });
    pageStart = breakAt;
  }

  return slices;
}

/**
 * Shared HTML -> compressed JPEG-in-A4 PDF rendering engine.
 * Keeps Marathi Devanagari shaping crisp and prevents slicing rows across pages.
 */
export async function generatePdfBlobFromHtml(html) {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const host = document.createElement('div');
  host.style.position = 'fixed';
  host.style.left = '-10000px';
  host.style.top = '0';
  host.style.zIndex = '-1';
  host.style.background = '#ffffff';
  host.innerHTML = html;
  document.body.appendChild(host);

  try {
    const element = host.firstElementChild;
    const images = Array.from(element.querySelectorAll('img'));
    await Promise.all(
      images.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise((resolve) => {
              img.addEventListener('load', resolve, { once: true });
              img.addEventListener('error', resolve, { once: true });
            })
      )
    );

    const slices = computeSafePageBreaks(element);
    const fullCanvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
    });

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    const pageWidthMm = pdf.internal.pageSize.getWidth();
    const pageHeightMm = pdf.internal.pageSize.getHeight();
    const cssToCanvasScale = fullCanvas.width / element.scrollWidth;

    slices.forEach((slice, index) => {
      if (index > 0) pdf.addPage();
      const sy = Math.max(0, Math.floor(slice.start * cssToCanvasScale));
      const sh = Math.min(
        fullCanvas.height - sy,
        Math.ceil((slice.end - slice.start) * cssToCanvasScale)
      );
      if (sh <= 0) return;

      const pageCanvas = document.createElement('canvas');
      pageCanvas.width = fullCanvas.width;
      pageCanvas.height = sh;
      const ctx = pageCanvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
      ctx.drawImage(fullCanvas, 0, sy, fullCanvas.width, sh, 0, 0, fullCanvas.width, sh);

      const imgData = pageCanvas.toDataURL('image/jpeg', JPEG_QUALITY);
      const renderedHeightMm = Math.min(
        pageHeightMm,
        (pageCanvas.height * pageWidthMm) / pageCanvas.width
      );
      pdf.addImage(imgData, 'JPEG', 0, 0, pageWidthMm, renderedHeightMm, undefined, 'FAST');
    });

    return pdf.output('blob');
  } finally {
    document.body.removeChild(host);
  }
}

export async function downloadPdfFromHtml(html, fileName) {
  const blob = await generatePdfBlobFromHtml(html);
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
  return { blob, fileName };
}

export async function createPdfFileFromHtml(html, fileName) {
  const blob = await generatePdfBlobFromHtml(html);
  return new File([blob], fileName, { type: 'application/pdf' });
}
