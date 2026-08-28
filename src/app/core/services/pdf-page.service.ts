import { Injectable } from '@angular/core';
import { OrganizePageState } from '../models/pdf-tool.model';

@Injectable({ providedIn: 'root' })
export class PdfPageService {
  async loadPageThumbnails(file: File): Promise<OrganizePageState[]> {
    const pdfjs = await import('pdfjs-dist');

    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      'pdfjs-dist/build/pdf.worker.min.mjs',
      import.meta.url,
    ).toString();

    const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
    const pages: OrganizePageState[] = [];

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const viewport = page.getViewport({ scale: 0.35 });
      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;

      const context = canvas.getContext('2d');

      if (!context) {
        continue;
      }

      await page.render({ canvas, canvasContext: context, viewport }).promise;

      pages.push({
        id: `page-${pageNumber - 1}-${crypto.randomUUID()}`,
        sourceIndex: pageNumber - 1,
        thumbnailUrl: canvas.toDataURL('image/jpeg', 0.75),
        rotation: 0,
      });
    }

    return pages;
  }
}
