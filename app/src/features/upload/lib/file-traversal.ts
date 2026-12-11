import type { ScannedFile } from "../types";

/**
 * Normalizes slashes in a relative path.
 */
export function normalizeClientPath(raw: string): string {
  return raw
    .replace(/\\/g, "/")
    .replace(/^\/+/, "")
    .replace(/\/+$/, "")
    .replace(/\/{2,}/g, "/");
}

/**
 * Extracts scanned files from an HTML file input element.
 */
export function extractFilesFromInput(input: HTMLInputElement): ScannedFile[] {
  if (!input.files || input.files.length === 0) return [];

  const results: ScannedFile[] = [];
  for (let i = 0; i < input.files.length; i++) {
    const file = input.files[i];
    const path = file.webkitRelativePath || file.name;
    results.push({
      file,
      rawRelativePath: normalizeClientPath(path),
      size: file.size,
    });
  }

  return results;
}

/**
 * Recursively scans directory entries from a drop event.
 */
async function scanDirectoryEntry(
  entry: FileSystemDirectoryEntry,
  currentPath: string,
): Promise<ScannedFile[]> {
  const reader = entry.createReader();
  const entries: FileSystemEntry[] = [];

  // readEntries must be called repeatedly until it returns an empty array
  let batch: FileSystemEntry[] = [];
  do {
    batch = await new Promise<FileSystemEntry[]>((resolve, reject) => {
      reader.readEntries(resolve, reject);
    });
    entries.push(...batch);
  } while (batch.length > 0);

  const results: ScannedFile[] = [];

  for (const child of entries) {
    const childPath = currentPath ? `${currentPath}/${child.name}` : child.name;
    if (child.isFile) {
      const file = await new Promise<File>((resolve, reject) => {
        (child as FileSystemFileEntry).file(resolve, reject);
      });
      results.push({
        file,
        rawRelativePath: normalizeClientPath(childPath),
        size: file.size,
      });
    } else if (child.isDirectory) {
      const subFiles = await scanDirectoryEntry(
        child as FileSystemDirectoryEntry,
        childPath,
      );
      results.push(...subFiles);
    }
  }

  return results;
}

/**
 * Extracts scanned files from a drop event (supporting folders via webkitGetAsEntry).
 */
export async function extractFilesFromDrop(
  dataTransfer: DataTransfer,
): Promise<ScannedFile[]> {
  const items = dataTransfer.items;
  if (!items || items.length === 0) {
    // Fallback to files list
    const files = dataTransfer.files;
    const fallbackResults: ScannedFile[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      fallbackResults.push({
        file,
        rawRelativePath: normalizeClientPath(
          file.webkitRelativePath || file.name,
        ),
        size: file.size,
      });
    }
    return fallbackResults;
  }

  const results: ScannedFile[] = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (item.kind !== "file") continue;

    const entry = item.webkitGetAsEntry?.();
    if (!entry) {
      const file = item.getAsFile();
      if (file) {
        results.push({
          file,
          rawRelativePath: normalizeClientPath(file.name),
          size: file.size,
        });
      }
      continue;
    }

    if (entry.isFile) {
      const file = await new Promise<File>((resolve, reject) => {
        (entry as FileSystemFileEntry).file(resolve, reject);
      });
      results.push({
        file,
        rawRelativePath: normalizeClientPath(entry.name),
        size: file.size,
      });
    } else if (entry.isDirectory) {
      const folderFiles = await scanDirectoryEntry(
        entry as FileSystemDirectoryEntry,
        entry.name,
      );
      results.push(...folderFiles);
    }
  }

  return results;
}
