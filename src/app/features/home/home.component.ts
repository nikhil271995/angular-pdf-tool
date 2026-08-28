import { Component, computed, signal } from '@angular/core';
import { ToolCardComponent } from '../../shared/components/tool-card/tool-card.component';
import {
  PDF_TOOL_CATEGORIES,
  PDF_TOOLS,
} from '../../shared/data/pdf-tools.registry';
import { PdfToolCategoryId } from '../../core/models/pdf-tool.model';

@Component({
  selector: 'app-home',
  imports: [ToolCardComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  protected readonly categories = PDF_TOOL_CATEGORIES;
  protected readonly tools = PDF_TOOLS;
  protected readonly searchQuery = signal('');

  protected readonly filteredCategories = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();

    if (!query) {
      return this.categories;
    }

    return this.categories.filter((category) =>
      this.getToolsForCategory(category.id).length > 0,
    );
  });

  protected updateSearch(value: string): void {
    this.searchQuery.set(value);
  }

  protected getToolsForCategory(categoryId: PdfToolCategoryId) {
    const query = this.searchQuery().trim().toLowerCase();

    return this.tools.filter((tool) => {
      if (tool.category !== categoryId) {
        return false;
      }

      if (!query) {
        return true;
      }

      return (
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query)
      );
    });
  }
}
