export type PdfToolCategoryId =
  | 'organize'
  | 'optimize'
  | 'convert'
  | 'edit'
  | 'security';

export interface PdfToolCategory {
  id: PdfToolCategoryId;
  label: string;
  description: string;
}

export interface PdfTool {
  id: string;
  name: string;
  description: string;
  category: PdfToolCategoryId;
  icon: string;
  route: string;
  available: boolean;
  accentClass: string;
}

export interface PdfFileState {
  file: File;
  blobUrl: string;
  name: string;
  size: number;
}
