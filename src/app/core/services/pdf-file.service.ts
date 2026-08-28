import { Injectable, signal } from '@angular/core';
import { PdfFileState } from '../models/pdf-tool.model';

@Injectable({ providedIn: 'root' })
export class PdfFileService {
  private readonly fileState = signal<PdfFileState | null>(null);

  readonly file = this.fileState.asReadonly();

  setFile(file: File): void {
    this.clear();

    this.fileState.set({
      file,
      blobUrl: URL.createObjectURL(file),
      name: file.name,
      size: file.size,
    });
  }

  clear(): void {
    const current = this.fileState();

    if (current?.blobUrl) {
      URL.revokeObjectURL(current.blobUrl);
    }

    this.fileState.set(null);
  }
}
