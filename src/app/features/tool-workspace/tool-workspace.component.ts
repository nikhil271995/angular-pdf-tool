import { Component, computed, inject, OnDestroy } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { PdfFileService } from '../../core/services/pdf-file.service';
import { getToolById } from '../../shared/data/pdf-tools.registry';
import { UploadZoneComponent } from '../../shared/components/upload-zone/upload-zone.component';
import { PdfPreviewComponent } from '../../shared/components/pdf-preview/pdf-preview.component';

@Component({
  selector: 'app-tool-workspace',
  imports: [RouterLink, UploadZoneComponent, PdfPreviewComponent],
  templateUrl: './tool-workspace.component.html',
  styleUrl: './tool-workspace.component.css',
})
export class ToolWorkspaceComponent implements OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly pdfFileService = inject(PdfFileService);

  private readonly toolId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('toolId') ?? '')),
    { initialValue: '' },
  );

  protected readonly tool = computed(() => getToolById(this.toolId()));
  protected readonly uploadedFile = this.pdfFileService.file;

  ngOnDestroy(): void {
    this.pdfFileService.clear();
  }

  protected onFileSelected(file: File): void {
    this.pdfFileService.setFile(file);
  }

  protected clearFile(): void {
    this.pdfFileService.clear();
  }

  protected formatFileSize(bytes: number): string {
    if (bytes < 1024) {
      return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
}
