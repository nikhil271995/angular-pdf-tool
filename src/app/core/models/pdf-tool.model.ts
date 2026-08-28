export type PdfToolCategoryId =
  | 'organize'
  | 'optimize'
  | 'convert'
  | 'edit'
  | 'security';

export type PdfToolInputType = 'pdf' | 'docx';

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
  inputType: PdfToolInputType;
  multipleFiles: boolean;
  supportsPreview: boolean;
}

export interface PdfFileState {
  file: File;
  blobUrl: string;
  name: string;
  size: number;
}

export type SplitMode = 'all' | 'range';

export interface ToolProcessResult {
  blob: Blob;
  fileName: string;
  previewable: boolean;
}
