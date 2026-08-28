import { Component, input, output, signal } from '@angular/core';
import { OrganizePageState } from '../../../core/models/pdf-tool.model';

@Component({
  selector: 'app-page-organizer',
  templateUrl: './page-organizer.component.html',
  styleUrl: './page-organizer.component.css',
})
export class PageOrganizerComponent {
  readonly pages = input.required<OrganizePageState[]>();
  readonly loading = input(false);

  readonly pagesChange = output<OrganizePageState[]>();

  protected readonly dragIndex = signal<number | null>(null);

  protected removePage(index: number): void {
    const nextPages = this.pages().filter((_, pageIndex) => pageIndex !== index);

    if (nextPages.length === 0) {
      return;
    }

    this.pagesChange.emit(nextPages);
  }

  protected rotatePage(index: number): void {
    const nextPages = this.pages().map((page, pageIndex) => {
      if (pageIndex !== index) {
        return page;
      }

      const rotation = ((page.rotation + 90) % 360) as 0 | 90 | 180 | 270;

      return { ...page, rotation };
    });

    this.pagesChange.emit(nextPages);
  }

  protected movePage(index: number, direction: -1 | 1): void {
    const targetIndex = index + direction;

    if (targetIndex < 0 || targetIndex >= this.pages().length) {
      return;
    }

    const nextPages = [...this.pages()];
    const [movedPage] = nextPages.splice(index, 1);
    nextPages.splice(targetIndex, 0, movedPage);
    this.pagesChange.emit(nextPages);
  }

  protected onDragStart(index: number, event: DragEvent): void {
    this.dragIndex.set(index);
    event.dataTransfer?.setData('text/plain', String(index));
    event.dataTransfer!.effectAllowed = 'move';
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.dataTransfer!.dropEffect = 'move';
  }

  protected onDrop(index: number, event: DragEvent): void {
    event.preventDefault();
    const fromIndex = this.dragIndex();

    if (fromIndex === null || fromIndex === index) {
      this.dragIndex.set(null);
      return;
    }

    const nextPages = [...this.pages()];
    const [movedPage] = nextPages.splice(fromIndex, 1);
    nextPages.splice(index, 0, movedPage);
    this.pagesChange.emit(nextPages);
    this.dragIndex.set(null);
  }

  protected onDragEnd(): void {
    this.dragIndex.set(null);
  }
}
