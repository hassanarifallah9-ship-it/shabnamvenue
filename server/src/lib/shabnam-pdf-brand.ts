import PDFDocument from 'pdfkit';

export type ShabnamPdfDoc = InstanceType<typeof PDFDocument>;

export const SHABNAM_PDF_PAGE_WIDTH = 595.28;
export const SHABNAM_PDF_PAGE_HEIGHT = 841.89;
export const SHABNAM_PDF_MARGIN = 48;
export const SHABNAM_PDF_CONTENT_WIDTH = SHABNAM_PDF_PAGE_WIDTH - SHABNAM_PDF_MARGIN * 2;

export const SHABNAM_PDF_CREAM = '#F4EFE8';
export const SHABNAM_PDF_BROWN = '#7A6248';
export const SHABNAM_PDF_BROWN_DARK = '#4A3F35';
export const SHABNAM_PDF_LINE = '#D5C9BC';
export const SHABNAM_PDF_BODY = '#3D3630';

export function shabnamPdfPaintPage(doc: ShabnamPdfDoc) {
  doc.save();
  doc.rect(0, 0, SHABNAM_PDF_PAGE_WIDTH, SHABNAM_PDF_PAGE_HEIGHT).fill(SHABNAM_PDF_CREAM);
  doc.strokeColor('#C9BBA9').lineWidth(0.8);
  doc
    .moveTo(0, 72)
    .bezierCurveTo(
      SHABNAM_PDF_PAGE_WIDTH * 0.25,
      118,
      SHABNAM_PDF_PAGE_WIDTH * 0.72,
      28,
      SHABNAM_PDF_PAGE_WIDTH,
      64
    )
    .stroke();
  doc
    .moveTo(0, SHABNAM_PDF_PAGE_HEIGHT - 56)
    .bezierCurveTo(
      SHABNAM_PDF_PAGE_WIDTH * 0.3,
      SHABNAM_PDF_PAGE_HEIGHT - 12,
      SHABNAM_PDF_PAGE_WIDTH * 0.68,
      SHABNAM_PDF_PAGE_HEIGHT - 108,
      SHABNAM_PDF_PAGE_WIDTH,
      SHABNAM_PDF_PAGE_HEIGHT - 48
    )
    .stroke();
  doc.restore();
}

export function shabnamPdfDrawStar(doc: ShabnamPdfDoc, cx: number, cy: number, r: number) {
  doc.save();
  doc.fillColor(SHABNAM_PDF_BROWN).opacity(0.45);
  const points: Array<[number, number]> = [];
  for (let i = 0; i < 8; i++) {
    const angle = (Math.PI / 4) * i - Math.PI / 2;
    const dist = i % 2 === 0 ? r : r * 0.42;
    points.push([cx + Math.cos(angle) * dist, cy + Math.sin(angle) * dist]);
  }
  doc.moveTo(points[0]![0], points[0]![1]);
  for (let i = 1; i < points.length; i++) {
    doc.lineTo(points[i]![0], points[i]![1]);
  }
  doc.closePath().fill();
  doc.restore();
}

export type ShabnamPdfDetailRow = { item: string; description: string; total?: string };

export function shabnamPdfDetailTable(
  doc: ShabnamPdfDoc,
  startY: number,
  rows: ShabnamPdfDetailRow[]
): number {
  const colItem = SHABNAM_PDF_MARGIN;
  const colDesc = SHABNAM_PDF_MARGIN + 128;
  const colTotalX = SHABNAM_PDF_MARGIN + SHABNAM_PDF_CONTENT_WIDTH - 72;
  const totalW = 72;
  let y = startY;

  doc.save();
  doc.fillColor(SHABNAM_PDF_BROWN_DARK).font('Helvetica-Bold').fontSize(9);
  doc.text('Item', colItem, y, { width: 118 });
  doc.text('Description', colDesc, y, { width: colTotalX - colDesc - 8 });
  doc.text('Amount', colTotalX, y, { width: totalW, align: 'right' });
  y += 14;
  doc
    .strokeColor(SHABNAM_PDF_LINE)
    .lineWidth(0.6)
    .moveTo(SHABNAM_PDF_MARGIN, y)
    .lineTo(SHABNAM_PDF_MARGIN + SHABNAM_PDF_CONTENT_WIDTH, y)
    .stroke();
  y += 12;

  rows.forEach((row) => {
    const rowTop = y;
    doc.fillColor(SHABNAM_PDF_BODY).font('Helvetica-Bold').fontSize(8.5);
    doc.text(row.item, colItem, rowTop, { width: 118 });
    doc.font('Helvetica').fillColor(SHABNAM_PDF_BODY);
    doc.text(row.description, colDesc, rowTop, { width: colTotalX - colDesc - 8 });
    if (row.total) {
      doc
        .font('Helvetica-Bold')
        .text(row.total, colTotalX, rowTop, { width: totalW, align: 'right' });
    }
    y = rowTop + 13;
    doc
      .strokeColor(SHABNAM_PDF_LINE)
      .lineWidth(0.5)
      .moveTo(SHABNAM_PDF_MARGIN, y)
      .lineTo(SHABNAM_PDF_MARGIN + SHABNAM_PDF_CONTENT_WIDTH, y)
      .stroke();
    y += 5;
  });
  doc.restore();
  return y;
}

export function shabnamPdfFooter(doc: ShabnamPdfDoc, footerBlockY: number) {
  doc
    .strokeColor(SHABNAM_PDF_LINE)
    .lineWidth(0.6)
    .moveTo(SHABNAM_PDF_MARGIN, footerBlockY)
    .lineTo(SHABNAM_PDF_MARGIN + 168, footerBlockY)
    .stroke();
  doc
    .fillColor(SHABNAM_PDF_BROWN)
    .font('Helvetica')
    .fontSize(8)
    .text('Authorised signature', SHABNAM_PDF_MARGIN, footerBlockY + 6, { width: 168 });

  doc
    .fillColor(SHABNAM_PDF_BODY)
    .font('Helvetica-Bold')
    .fontSize(8.5)
    .text('Payment details', SHABNAM_PDF_MARGIN, footerBlockY + 28, { width: 260 });
  doc
    .font('Helvetica')
    .fontSize(8)
    .text(
      'Offline only: BACS transfer, cash at venue, or card at venue.',
      SHABNAM_PDF_MARGIN,
      footerBlockY + 42,
      { width: 260 }
    )
    .text('10 Knowsley St, Cheetham Hill, Manchester M8 8GF, UK', SHABNAM_PDF_MARGIN, footerBlockY + 54, {
      width: 260,
    })
    .text('bookings@shabnamvenue.com · +44 7424 444327', SHABNAM_PDF_MARGIN, footerBlockY + 66, {
      width: 260,
    });

  const footerY = SHABNAM_PDF_PAGE_HEIGHT - 36;
  doc
    .fillColor(SHABNAM_PDF_BROWN)
    .font('Helvetica')
    .fontSize(8)
    .text('shabnamvenue.com', SHABNAM_PDF_MARGIN, footerY, { width: 200 })
    .text('Alcohol is prohibited on venue premises.', SHABNAM_PDF_MARGIN + SHABNAM_PDF_CONTENT_WIDTH - 220, footerY, {
      width: 220,
      align: 'right',
    });
}