import {
  Component,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { PdfToolInputType } from '../../../core/models/pdf-tool.model';

@Component({
  selector: 'app-upload-zone',
  templateUrl: './upload-zone.component.html',
  styleUrl: './upload-zone.component.css',
})
export class UploadZoneComponent {
  private readonly fileInput = viewChild.required<ElementRef<HTMLInputElement>>('fileInput');

  readonly inputType = input<PdfToolInputType>('pdf');
  readonly multiple = input(false);
  readonly title = input('Drop your PDF here');
  readonly subtitle = input('or click to browse files from your device');
  readonly buttonLabel = input('Select PDF file');

  readonly filesSelected = output<File[]>();
  readonly dragActive = signal(false);

  protected openFilePicker(): void {
    this.fileInput().nativeElement.click();
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragActive.set(true);
  }

  protected onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.dragActive.set(false);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragActive.set(false);

    const files = this.extractValidFiles(event.dataTransfer?.files);

    if (files.length > 0) {
      this.filesSelected.emit(files);
    }
  }

  protected onFileInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = this.extractValidFiles(input.files);
    input.value = '';

    if (files.length > 0) {
      this.filesSelected.emit(files);
    }
  }

  protected acceptAttribute(): string {
    return this.inputType() === 'docx'
      ? '.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      : 'application/pdf,.pdf';
  }

  private extractValidFiles(fileList: FileList | null | undefined): File[] {
    if (!fileList) {
      return [];
    }

    const files = Array.from(fileList).filter((file) => this.isValidFile(file));

    return this.multiple() ? files : files.slice(0, 1);
  }

  private isValidFile(file: File): boolean {
    if (this.inputType() === 'docx') {
      return (
        file.name.toLowerCase().endsWith('.docx') ||
        file.type ===
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      );
    }

    return file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  }
}
