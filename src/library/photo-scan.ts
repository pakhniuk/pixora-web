export type Photo = {
  id: number;
  name: string;
  bytes: number;
  preview: Blob;
};

export type PhotoGroup = {
  id: number;
  suggested: number;
  photos: Photo[];
};

export type ScanTally = { count: number; bytes: number };

export type ScanUpdate =
  | { type: 'progress'; phase: 'reading' | 'grouping' | 'previews'; current: number; total: number }
  | {
      type: 'complete';
      groups: PhotoGroup[];
      read: number;
      skipped: string[];
      dark: ScanTally;
      screenshots: ScanTally;
    }
  | { type: 'error' };
