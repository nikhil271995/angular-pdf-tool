import { Injectable, signal } from '@angular/core';
import { PdfFileState } from '../models/pdf-tool.model';

@Injectable({ providedIn: 'root' })
export class PdfFileService {
  private readonly filesState = signal<PdfFileState[]>([]);

  readonly files = this.filesState.asReadonly();

  setFiles(files: File[]): void {
    this.clear();
    this.filesState.set(files.map((file) => this.createFileState(file)));
  }

  addFiles(files: File[]): void {
    const next = files.map((file) => this.createFileState(file));
    this.filesState.update((current) => [...current, ...next]);
  }

  removeFile(index: number): void {
    this.filesState.update((current) => {
      const target = current[index];

      if (target?.blobUrl) {
        URL.revokeObjectURL(target.blobUrl);
      }

      return current.filter((_, fileIndex) => fileIndex !== index);
    });
  }

  clear(): void {
    for (const file of this.filesState()) {
      if (file.blobUrl) {
        URL.revokeObjectURL(file.blobUrl);
      }
    }

    this.filesState.set([]);
  }

  private createFileState(file: File): PdfFileState {
    return {
      file,
      blobUrl: URL.createObjectURL(file),
      name: file.name,
      size: file.size,
    };
  }
}
