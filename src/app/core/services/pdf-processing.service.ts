import { Injectable } from '@angular/core';
import {
  CompressionLevel,
  COMPRESSION_PRESETS,
  OrganizePageEdit,
  SplitMode,
  ToolProcessResult,
} from '../models/pdf-tool.model';
import { replaceExtension } from '../utils/file-download.util';

@Injectable({ providedIn: 'root' })
export class PdfProcessingService {
  async mergePdfs(files: File[]): Promise<ToolProcessResult> {
    const { PDFDocument } = await import('pdf-lib');
    const merged = await PDFDocument.create();

    for (const file of files) {
      const source = await PDFDocument.load(await file.arrayBuffer());
      const pages = await merged.copyPages(source, source.getPageIndices());
      pages.forEach((page) => merged.addPage(page));
    }

    const bytes = await merged.save();

    return this.toPdfResult(bytes, 'merged.pdf');
  }

  async splitPdf(
    file: File,
    mode: SplitMode,
    rangeStart: number,
    rangeEnd: number,
  ): Promise<ToolProcessResult> {
    const [{ PDFDocument }, jsZipModule] = await Promise.all([import('pdf-lib'), import('jszip')]);
    const source = await PDFDocument.load(await file.arrayBuffer());
    const pageCount = source.getPageCount();
    const zip = new jsZipModule.default();

    if (mode === 'all') {
      for (let index = 0; index < pageCount; index += 1) {
        const splitDocument = await PDFDocument.create();
        const [page] = await splitDocument.copyPages(source, [index]);
        splitDocument.addPage(page);
        zip.file(`page-${index + 1}.pdf`, await splitDocument.save());
      }
    } else {
      const start = Math.max(1, Math.min(rangeStart, pageCount));
      const end = Math.max(start, Math.min(rangeEnd, pageCount));
      const splitDocument = await PDFDocument.create();
      const pageIndexes = Array.from({ length: end - start + 1 }, (_, offset) => start - 1 + offset);
      const pages = await splitDocument.copyPages(source, pageIndexes);
      pages.forEach((page) => splitDocument.addPage(page));
      zip.file(`pages-${start}-${end}.pdf`, await splitDocument.save());
    }

    const blob = await zip.generateAsync({ type: 'blob' });

    return {
      blob,
      fileName: replaceExtension(file.name, 'zip'),
      previewable: false,
    };
  }

  async rotatePdf(file: File, rotation: 90 | 180 | 270): Promise<ToolProcessResult> {
    const { PDFDocument, degrees } = await import('pdf-lib');
    const document = await PDFDocument.load(await file.arrayBuffer());

    for (const page of document.getPages()) {
      const currentRotation = page.getRotation().angle;
      page.setRotation(degrees(currentRotation + rotation));
    }

    return this.toPdfResult(await document.save(), replaceExtension(file.name, 'pdf'));
  }

  async organizePages(file: File, pages: OrganizePageEdit[]): Promise<ToolProcessResult> {
    if (pages.length === 0) {
      throw new Error('Keep at least one page in the document.');
    }

    const { PDFDocument, degrees } = await import('pdf-lib');
    const source = await PDFDocument.load(await file.arrayBuffer());
    const output = await PDFDocument.create();

    for (const pageEdit of pages) {
      const [page] = await output.copyPages(source, [pageEdit.sourceIndex]);

      if (pageEdit.rotation) {
        page.setRotation(degrees(pageEdit.rotation));
      }

      output.addPage(page);
    }

    return this.toPdfResult(await output.save(), replaceExtension(file.name, 'pdf'));
  }

  async compressPdf(file: File, level: CompressionLevel): Promise<ToolProcessResult> {
    const preset = COMPRESSION_PRESETS.find((item) => item.id === level) ?? COMPRESSION_PRESETS[1];
    const pdfjs = await import('pdfjs-dist');
    const { PDFDocument } = await import('pdf-lib');

    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      'pdfjs-dist/build/pdf.worker.min.mjs',
      import.meta.url,
    ).toString();

    const originalSize = file.size;
    const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
    const output = await PDFDocument.create();

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const viewport = page.getViewport({ scale: preset.scale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      const context = canvas.getContext('2d');

      if (!context) {
        throw new Error('Unable to render PDF page for compression.');
      }

      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvas, canvasContext: context, viewport }).promise;

      const jpegBytes = await this.canvasToJpeg(canvas, preset.quality);
      const embeddedImage = await output.embedJpg(jpegBytes);
      const pdfPage = output.addPage([canvas.width, canvas.height]);
      pdfPage.drawImage(embeddedImage, {
        x: 0,
        y: 0,
        width: canvas.width,
        height: canvas.height,
      });
    }

    const bytes = await output.save({ useObjectStreams: true });

    return {
      ...this.toPdfResult(bytes, replaceExtension(file.name, 'pdf')),
      originalSize,
    };
  }

  async protectPdf(file: File, password: string): Promise<ToolProcessResult> {
    const [pdfLibModule, pdfLibEncrypt] = await Promise.all([
      import('pdf-lib'),
      import('pdf-lib-encrypt'),
    ]);

    pdfLibEncrypt.configure(pdfLibModule);
    const document = await pdfLibModule.PDFDocument.load(await file.arrayBuffer());
    const plainBytes = await document.save({ useObjectStreams: false });
    const encryptedBytes = await pdfLibEncrypt.lock(plainBytes, password);

    return this.toPdfResult(encryptedBytes, replaceExtension(file.name, 'pdf'));
  }

  async pdfToWord(file: File): Promise<ToolProcessResult> {
    const [pdfjs, docx] = await Promise.all([import('pdfjs-dist'), import('docx')]);

    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      'pdfjs-dist/build/pdf.worker.min.mjs',
      import.meta.url,
    ).toString();

    const loadingTask = pdfjs.getDocument({ data: await file.arrayBuffer() });
    const pdf = await loadingTask.promise;
    const paragraphs: InstanceType<typeof docx.Paragraph>[] = [];

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item) => ('str' in item ? item.str : ''))
        .join(' ')
        .trim();

      paragraphs.push(
        new docx.Paragraph({
          children: [
            new docx.TextRun({ text: `Page ${pageNumber}`, bold: true }),
            new docx.TextRun({
              text: `\n${pageText || '(No extractable text on this page)'}`,
              break: 1,
            }),
          ],
        }),
      );
    }

    const document = new docx.Document({ sections: [{ children: paragraphs }] });
    const buffer = await docx.Packer.toBuffer(document);

    return {
      blob: new Blob([Uint8Array.from(buffer)], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      }),
      fileName: replaceExtension(file.name, 'docx'),
      previewable: false,
    };
  }

  async wordToPdf(file: File): Promise<ToolProcessResult> {
    const [mammoth, html2canvasModule, jsPdfModule] = await Promise.all([
      import('mammoth'),
      import('html2canvas'),
      import('jspdf'),
    ]);

    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.default.convertToHtml({ arrayBuffer });
    const html2canvas = html2canvasModule.default;
    const { jsPDF } = jsPdfModule;

    const container = document.createElement('div');
    container.innerHTML = result.value;
    container.style.position = 'fixed';
    container.style.left = '-10000px';
    container.style.top = '0';
    container.style.width = '794px';
    container.style.padding = '48px';
    container.style.background = '#ffffff';
    container.style.color = '#111827';
    container.style.fontFamily = 'Arial, sans-serif';
    container.style.lineHeight = '1.5';
    document.body.appendChild(container);

    try {
      const canvas = await html2canvas(container, {
        scale: 2,
        backgroundColor: '#ffffff',
      });

      const pdf = new jsPDF('p', 'pt', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const renderedHeight = (canvas.height * pageWidth) / canvas.width;
      let position = 0;
      let remainingHeight = renderedHeight;

      while (remainingHeight > 0) {
        pdf.addImage(
          canvas.toDataURL('image/png'),
          'PNG',
          0,
          position === 0 ? 0 : -position,
          pageWidth,
          renderedHeight,
        );
        remainingHeight -= pageHeight;
        position += pageHeight;

        if (remainingHeight > 0) {
          pdf.addPage();
        }
      }

      return {
        blob: pdf.output('blob'),
        fileName: replaceExtension(file.name, 'pdf'),
        previewable: true,
      };
    } finally {
      document.body.removeChild(container);
    }
  }

  private canvasToJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Uint8Array> {
    return new Promise((resolve, reject) => {
      canvas.toBlob(
        async (blob) => {
          if (!blob) {
            reject(new Error('Failed to compress page image.'));
            return;
          }

          resolve(new Uint8Array(await blob.arrayBuffer()));
        },
        'image/jpeg',
        quality,
      );
    });
  }

  private toPdfResult(bytes: Uint8Array, fileName: string): ToolProcessResult {
    return {
      blob: new Blob([Uint8Array.from(bytes)], { type: 'application/pdf' }),
      fileName,
      previewable: true,
    };
  }
}
