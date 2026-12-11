export interface ScannedFile {
  file: File;
  rawRelativePath: string;
  normalizedPath?: string;
  size: number;
}

export interface UploadManifestItem {
  path: string;
  size: number;
  contentType?: string;
}

export interface ClientInspectionResult {
  ok: boolean;
  error?: string;
  warning?: string;
  rootPrefix?: string;
  files: Array<{
    file: File;
    relativePath: string;
    size: number;
  }>;
  fileCount: number;
  totalBytes: number;
  hasIndexHtml: boolean;
}

export type UploadSessionStatus =
  | "idle"
  | "inspecting"
  | "initializing"
  | "uploading"
  | "finalizing"
  | "success"
  | "error";

export interface UploadProgress {
  status: UploadSessionStatus;
  percentage: number;
  uploadedBytes: number;
  totalBytes: number;
  uploadedFiles: number;
  totalFiles: number;
  currentFile?: string;
  message?: string;
  siteUrl?: string;
  projectId?: string;
  deploymentId?: string;
}

export interface UploadTeamOption {
  id: string;
  name: string;
}
