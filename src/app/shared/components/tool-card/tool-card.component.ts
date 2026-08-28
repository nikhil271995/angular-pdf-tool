import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PdfTool } from '../../../core/models/pdf-tool.model';

@Component({
  selector: 'app-tool-card',
  imports: [RouterLink],
  templateUrl: './tool-card.component.html',
  styleUrl: './tool-card.component.css',
})
export class ToolCardComponent {
  readonly tool = input.required<PdfTool>();

  protected iconPath(icon: string): string {
    const icons: Record<string, string> = {
      grid: 'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
      layers:
        'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5',
      scissors: 'M6 6l12 12M6 18L18 6M8 6a2 2 0 100-4 2 2 0 000 4zm8 16a2 2 0 100-4 2 2 0 000 4z',
      minimize: 'M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7',
      'file-text':
        'M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z M14 2v6h6 M16 13H8 M16 17H8 M10 9H8',
      'file-plus':
        'M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z M14 2v6h6 M12 18v-6 M9 15h6',
      eye: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z M12 15a3 3 0 100-6 3 3 0 000 6z',
      rotate:
        'M23 4v6h-6 M20.49 15a9 9 0 11-2.12-9.36L23 10',
      lock: 'M19 11H5a2 2 0 00-2 2v7a2 2 0 002 2h14a2 2 0 002-2v-7a2 2 0 00-2-2z M7 11V7a5 5 0 0110 0v4',
    };

    return icons[icon] ?? icons['file-text'];
  }
}
