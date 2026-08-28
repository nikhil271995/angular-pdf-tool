import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  inject,
  input,
  PLATFORM_ID,
} from '@angular/core';
import { NgxExtendedPdfViewerModule } from 'ngx-extended-pdf-viewer';

@Component({
  selector: 'app-pdf-preview',
  imports: [NgxExtendedPdfViewerModule],
  templateUrl: './pdf-preview.component.html',
  host: { class: 'block min-h-[32rem] lg:min-h-[calc(100vh-12rem)]' },
})
export class PdfPreviewComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  readonly src = input.required<string>();
  readonly fileName = input<string>('document.pdf');

  protected readonly isBrowser = isPlatformBrowser(this.platformId);

  protected onPagesLoaded(): void {
    this.changeDetectorRef.markForCheck();
  }
}
