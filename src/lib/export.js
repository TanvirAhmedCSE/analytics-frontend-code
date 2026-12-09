import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function filenameFromResponse(res) {
  const header = res.headers.get('Content-Disposition');
  const match = header ? /filename="?([^";]+)"?/i.exec(header) : null;
  return match ? match[1] : null;
}

// Captures a DOM element (KPI cards + chart) and writes it into an A4 PDF, splitting across pages if needed
export async function exportElementToPdf(el, { title, subtitle, filename }) {
  const canvas = await html2canvas(el, { scale: 2, backgroundColor: '#ffffff', useCORS: true });
  const pdf = new jsPDF({ orientation: 'p', unit: 'pt', format: 'a4' });

  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const margin = 36;

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(16);
  pdf.text(title, margin, margin + 8);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(9);
  pdf.setTextColor(110);
  let y = margin + 24;
  if (subtitle) {
    const lines = pdf.splitTextToSize(subtitle, pageW - margin * 2);
    pdf.text(lines, margin, y);
    y += lines.length * 11;
  }
  pdf.text(`Generated ${new Date().toLocaleString()}`, margin, y);
  y += 18;

  const imgW = pageW - margin * 2;
  const ratio = canvas.width / imgW; // canvas pixels per PDF point
  let offsetPx = 0;
  let availablePt = pageH - y - margin;

  while (offsetPx < canvas.height) {
    const slicePx = Math.min(canvas.height - offsetPx, Math.floor(availablePt * ratio));
    const slice = document.createElement('canvas');
    slice.width = canvas.width;
    slice.height = slicePx;
    const ctx = slice.getContext('2d');
    if (!ctx) throw new Error('Could not create the PDF image');
    ctx.drawImage(canvas, 0, offsetPx, canvas.width, slicePx, 0, 0, canvas.width, slicePx);
    pdf.addImage(slice.toDataURL('image/png'), 'PNG', margin, y, imgW, slicePx / ratio);
    offsetPx += slicePx;
    if (offsetPx < canvas.height) {
      pdf.addPage();
      y = margin;
      availablePt = pageH - margin * 2;
    }
  }

  pdf.save(filename);
}
