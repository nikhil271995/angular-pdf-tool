import { PdfTool, PdfToolCategory, PdfToolCategoryId } from '../../core/models/pdf-tool.model';

export const PDF_TOOL_CATEGORIES: PdfToolCategory[] = [
  {
    id: 'organize',
    label: 'Organize PDF',
    description: 'Merge, split, rotate, and reorder pages',
  },
  {
    id: 'optimize',
    label: 'Optimize PDF',
    description: 'Compress and reduce file size',
  },
  {
    id: 'convert',
    label: 'Convert PDF',
    description: 'Transform PDFs to and from other formats',
  },
  {
    id: 'edit',
    label: 'Edit PDF',
    description: 'Annotate, fill forms, and preview documents',
  },
  {
    id: 'security',
    label: 'PDF Security',
    description: 'Protect, unlock, and sign PDFs',
  },
];

export const PDF_TOOLS: PdfTool[] = [
  {
    id: 'merge-pdf',
    name: 'Merge PDF',
    description: 'Combine multiple PDFs into one document',
    category: 'organize',
    icon: 'layers',
    route: '/tool/merge-pdf',
    available: true,
    accentClass: 'tool-accent-red',
    inputType: 'pdf',
    multipleFiles: true,
    supportsPreview: true,
  },
  {
    id: 'split-pdf',
    name: 'Split PDF',
    description: 'Separate one PDF into individual pages',
    category: 'organize',
    icon: 'scissors',
    route: '/tool/split-pdf',
    available: true,
    accentClass: 'tool-accent-orange',
    inputType: 'pdf',
    multipleFiles: false,
    supportsPreview: false,
  },
  {
    id: 'compress-pdf',
    name: 'Compress PDF',
    description: 'Reduce PDF file size while keeping quality',
    category: 'optimize',
    icon: 'minimize',
    route: '/tool/compress-pdf',
    available: true,
    accentClass: 'tool-accent-green',
    inputType: 'pdf',
    multipleFiles: false,
    supportsPreview: true,
  },
  {
    id: 'pdf-to-word',
    name: 'PDF to Word',
    description: 'Convert PDF files to editable Word documents',
    category: 'convert',
    icon: 'file-text',
    route: '/tool/pdf-to-word',
    available: true,
    accentClass: 'tool-accent-blue',
    inputType: 'pdf',
    multipleFiles: false,
    supportsPreview: false,
  },
  {
    id: 'word-to-pdf',
    name: 'Word to PDF',
    description: 'Convert Word documents to PDF format',
    category: 'convert',
    icon: 'file-plus',
    route: '/tool/word-to-pdf',
    available: true,
    accentClass: 'tool-accent-blue',
    inputType: 'docx',
    multipleFiles: false,
    supportsPreview: true,
  },
  {
    id: 'view-pdf',
    name: 'View PDF',
    description: 'Upload and preview PDF documents in your browser',
    category: 'edit',
    icon: 'eye',
    route: '/tool/view-pdf',
    available: true,
    accentClass: 'tool-accent-purple',
    inputType: 'pdf',
    multipleFiles: false,
    supportsPreview: true,
  },
  {
    id: 'rotate-pdf',
    name: 'Rotate PDF',
    description: 'Rotate PDF pages permanently',
    category: 'organize',
    icon: 'rotate',
    route: '/tool/rotate-pdf',
    available: true,
    accentClass: 'tool-accent-red',
    inputType: 'pdf',
    multipleFiles: false,
    supportsPreview: true,
  },
  {
    id: 'protect-pdf',
    name: 'Protect PDF',
    description: 'Add a password to secure your PDF',
    category: 'security',
    icon: 'lock',
    route: '/tool/protect-pdf',
    available: true,
    accentClass: 'tool-accent-teal',
    inputType: 'pdf',
    multipleFiles: false,
    supportsPreview: true,
  },
];

export function getToolById(id: string): PdfTool | undefined {
  return PDF_TOOLS.find((tool) => tool.id === id);
}

export function getToolsByCategory(categoryId: PdfToolCategoryId): PdfTool[] {
  return PDF_TOOLS.filter((tool) => tool.category === categoryId);
}
