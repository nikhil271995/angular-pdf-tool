import { Component, computed, inject, OnDestroy, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { PdfFileService } from '../../core/services/pdf-file.service';
import { PdfProcessingService } from '../../core/services/pdf-processing.service';
import { PdfPageService } from '../../core/services/pdf-page.service';
import { getToolById } from '../../shared/data/pdf-tools.registry';
import { UploadZoneComponent } from '../../shared/components/upload-zone/upload-zone.component';
import { PdfPreviewComponent } from '../../shared/components/pdf-preview/pdf-preview.component';
import { PageOrganizerComponent } from '../../shared/components/page-organizer/page-organizer.component';
import {
  COMPRESSION_PRESETS,
  CompressionLevel,
  OrganizePageState,
  SplitMode,
  ToolProcessResult,
} from '../../core/models/pdf-tool.model';
import { downloadBlob, formatFileSize } from '../../core/utils/file-download.util';

@Component({
  selector: 'app-tool-workspace',
  imports: [
    RouterLink,
    FormsModule,
    UploadZoneComponent,
    PdfPreviewComponent,
    PageOrganizerComponent,
  ],
  templateUrl: './tool-workspace.component.html',
  styleUrl: './tool-workspace.component.css',
})
export class ToolWorkspaceComponent implements OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly pdfFileService = inject(PdfFileService);
  private readonly pdfProcessingService = inject(PdfProcessingService);
  private readonly pdfPageService = inject(PdfPageService);

  private readonly toolId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('toolId') ?? '')),
    { initialValue: '' },
  );

  protected readonly compressionPresets = COMPRESSION_PRESETS;
  protected readonly tool = computed(() => getToolById(this.toolId()));
  protected readonly uploadedFiles = this.pdfFileService.files;
  protected readonly splitMode = signal<SplitMode>('all');
  protected readonly rangeStart = signal(1);
  protected readonly rangeEnd = signal(1);
  protected readonly rotation = signal<90 | 180 | 270>(90);
  protected readonly compressionLevel = signal<CompressionLevel>('medium');
  protected readonly password = signal('');
  protected readonly confirmPassword = signal('');
  protected readonly processing = signal(false);
  protected readonly loadingPages = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly result = signal<ToolProcessResult | null>(null);
  protected readonly resultPreviewUrl = signal<string | null>(null);
  protected readonly organizePages = signal<OrganizePageState[]>([]);

  protected readonly previewSource = computed(() => {
    const processed = this.result();
    const previewUrl = this.resultPreviewUrl();

    if (processed?.previewable && previewUrl) {
      return previewUrl;
    }

    const files = this.uploadedFiles();
    const currentTool = this.tool();

    if (currentTool?.supportsPreview && files[0]?.blobUrl) {
      return files[0].blobUrl;
    }

    return null;
  });

  protected readonly compressionSummary = computed(() => {
    const processed = this.result();

    if (!processed?.originalSize) {
      return null;
    }

    const savedBytes = processed.originalSize - processed.blob.size;
    const savedPercent = Math.round((savedBytes / processed.originalSize) * 100);

    return {
      originalSize: processed.originalSize,
      newSize: processed.blob.size,
      savedBytes,
      savedPercent: Math.max(savedPercent, 0),
    };
  });

  ngOnDestroy(): void {
    this.clearResultPreview();
    this.pdfFileService.clear();
  }

  protected onFilesSelected(files: File[]): void {
    const currentTool = this.tool();

    if (!currentTool) {
      return;
    }

    this.errorMessage.set(null);
    this.clearResult();
    this.organizePages.set([]);

    if (currentTool.multipleFiles) {
      this.pdfFileService.addFiles(files);
      return;
    }

    this.pdfFileService.setFiles(files.slice(0, 1));

    if (currentTool.usesPageOrganizer) {
      void this.loadOrganizerPages(files[0]);
    }
  }

  protected onOrganizePagesChange(pages: OrganizePageState[]): void {
    this.organizePages.set(pages);
    this.clearResult();
  }

  protected removeFile(index: number): void {
    this.errorMessage.set(null);
    this.clearResult();
    this.organizePages.set([]);
    this.pdfFileService.removeFile(index);
  }

  protected clearFiles(): void {
    this.errorMessage.set(null);
    this.clearResult();
    this.organizePages.set([]);
    this.pdfFileService.clear();
  }

  protected async processTool(): Promise<void> {
    const currentTool = this.tool();
    const files = this.uploadedFiles();

    if (!currentTool || files.length === 0 || this.processing()) {
      return;
    }

    this.errorMessage.set(null);
    this.processing.set(true);

    try {
      let processed: ToolProcessResult;

      switch (currentTool.id) {
        case 'organize-pdf': {
          const pages = this.organizePages();

          if (pages.length === 0) {
            throw new Error('Load page thumbnails before applying changes.');
          }

          processed = await this.pdfProcessingService.organizePages(
            files[0].file,
            pages.map((page) => ({
              sourceIndex: page.sourceIndex,
              rotation: page.rotation,
            })),
          );
          break;
        }
        case 'merge-pdf':
          if (files.length < 2) {
            throw new Error('Select at least two PDF files to merge.');
          }
          processed = await this.pdfProcessingService.mergePdfs(files.map((file) => file.file));
          break;
        case 'split-pdf':
          processed = await this.pdfProcessingService.splitPdf(
            files[0].file,
            this.splitMode(),
            this.rangeStart(),
            this.rangeEnd(),
          );
          break;
        case 'rotate-pdf':
          processed = await this.pdfProcessingService.rotatePdf(files[0].file, this.rotation());
          break;
        case 'compress-pdf':
          processed = await this.pdfProcessingService.compressPdf(
            files[0].file,
            this.compressionLevel(),
          );
          break;
        case 'protect-pdf':
          if (!this.password()) {
            throw new Error('Enter a password to protect the PDF.');
          }
          if (this.password() !== this.confirmPassword()) {
            throw new Error('Passwords do not match.');
          }
          processed = await this.pdfProcessingService.protectPdf(files[0].file, this.password());
          break;
        case 'pdf-to-word':
          processed = await this.pdfProcessingService.pdfToWord(files[0].file);
          break;
        case 'word-to-pdf':
          processed = await this.pdfProcessingService.wordToPdf(files[0].file);
          break;
        default:
          return;
      }

      this.setResult(processed);
    } catch (error) {
      this.errorMessage.set(error instanceof Error ? error.message : 'Unable to process the file.');
    } finally {
      this.processing.set(false);
    }
  }

  protected downloadResult(): void {
    const processed = this.result();

    if (!processed) {
      return;
    }

    downloadBlob(processed.blob, processed.fileName);
  }

  protected formatFileSize(bytes: number): string {
    return formatFileSize(bytes);
  }

  protected uploadTitle(): string {
    const currentTool = this.tool();

    if (!currentTool) {
      return 'Drop your file here';
    }

    if (currentTool.inputType === 'docx') {
      return 'Drop your Word document here';
    }

    return currentTool.multipleFiles ? 'Drop your PDF files here' : 'Drop your PDF here';
  }

  protected uploadButtonLabel(): string {
    const currentTool = this.tool();

    if (!currentTool) {
      return 'Select file';
    }

    if (currentTool.inputType === 'docx') {
      return 'Select Word file';
    }

    return currentTool.multipleFiles ? 'Select PDF files' : 'Select PDF file';
  }

  protected showProcessPanel(): boolean {
    const currentTool = this.tool();
    return !!currentTool && currentTool.id !== 'view-pdf';
  }

  protected processButtonLabel(): string {
    const currentTool = this.tool();

    if (!currentTool) {
      return 'Process';
    }

    if (currentTool.id === 'organize-pdf') {
      return 'Apply page changes';
    }

    return currentTool.name;
  }

  private async loadOrganizerPages(file: File): Promise<void> {
    this.loadingPages.set(true);
    this.errorMessage.set(null);

    try {
      this.organizePages.set(await this.pdfPageService.loadPageThumbnails(file));
    } catch {
      this.errorMessage.set('Unable to load page thumbnails for this PDF.');
    } finally {
      this.loadingPages.set(false);
    }
  }

  private setResult(processed: ToolProcessResult): void {
    this.clearResultPreview();
    this.result.set(processed);

    if (processed.previewable) {
      this.resultPreviewUrl.set(URL.createObjectURL(processed.blob));
    }
  }

  private clearResult(): void {
    this.clearResultPreview();
    this.result.set(null);
  }

  private clearResultPreview(): void {
    const previewUrl = this.resultPreviewUrl();

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    this.resultPreviewUrl.set(null);
  }
}
