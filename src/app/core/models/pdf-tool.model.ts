export type PdfToolCategoryId =
  | 'organize'
  | 'optimize'
  | 'convert'
  | 'edit'
  | 'security';

export type PdfToolInputType = 'pdf' | 'docx';

export type CompressionLevel = 'high' | 'medium' | 'low' | 'smallest';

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
  usesPageOrganizer?: boolean;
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
  originalSize?: number;
}

export interface OrganizePageState {
  id: string;
  sourceIndex: number;
  thumbnailUrl: string;
  rotation: 0 | 90 | 180 | 270;
}

export interface OrganizePageEdit {
  sourceIndex: number;
  rotation: 0 | 90 | 180 | 270;
}

export interface CompressionPreset {
  id: CompressionLevel;
  label: string;
  description: string;
  scale: number;
  quality: number;
}

export const COMPRESSION_PRESETS: CompressionPreset[] = [
  {
    id: 'high',
    label: 'High quality',
    description: 'Best for printing — minimal compression, near-original quality',
    scale: 2,
    quality: 0.88,
  },
  {
    id: 'medium',
    label: 'Medium (recommended)',
    description: 'Balanced size and quality — similar to Adobe “Reduce file size”',
    scale: 1.35,
    quality: 0.72,
  },
  {
    id: 'low',
    label: 'Low',
    description: 'Smaller files for web sharing — visible quality trade-off',
    scale: 1,
    quality: 0.55,
  },
  {
    id: 'smallest',
    label: 'Smallest',
    description: 'Maximum compression for email — lowest quality, smallest size',
    scale: 0.85,
    quality: 0.38,
  },
];
