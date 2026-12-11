import type { ClientInspectionResult, ScannedFile } from "../types";

export const MAX_TOTAL_BYTES = 100 * 1024 * 1024; // 100 MB
export const MAX_FILE_BYTES = 25 * 1024 * 1024; // 25 MB
export const MAX_FILES = 1_000;
export const MAX_DIRECTORY_DEPTH = 16;
export const MAX_PATH_LENGTH = 1_024;

const ALLOWED_EXTENSIONS = new Set([
  "html",
  "htm",
  "css",
  "js",
  "mjs",
  "cjs",
  "json",
  "svg",
  "png",
  "jpg",
  "jpeg",
  "gif",
  "webp",
  "avif",
  "ico",
  "bmp",
  "tiff",
  "woff",
  "woff2",
  "ttf",
  "otf",
  "eot",
  "mp4",
  "webm",
  "ogv",
  "mp3",
  "wav",
  "ogg",
  "aac",
  "flac",
  "pdf",
  "txt",
  "md",
  "xml",
  "map",
  "webmanifest",
  "wasm",
]);

const BLOCKED_EXTENSIONS = new Set([
  "exe",
  "dll",
  "so",
  "dylib",
  "sh",
  "bash",
  "bat",
  "cmd",
  "bin",
  "com",
  "ps1",
  "vbs",
  "cgi",
  "pl",
  "py",
  "rb",
  "php",
  "phtml",
  "jsp",
  "asp",
  "aspx",
  "jar",
  "war",
  "ear",
  "env",
  "key",
  "pem",
  "pfx",
  "p12",
  "crt",
  "cer",
  "der",
]);

const SOURCE_CODE_EXTENSIONS = new Set([
  "ts",
  "tsx",
  "jsx",
  "vue",
  "svelte",
  "scss",
  "sass",
  "less",
  "styl",
]);

function isIgnoredNoise(path: string): boolean {
  const segments = path.toLowerCase().split("/");
  const baseName = segments.at(-1) || "";

  if (
    segments.includes(".git") ||
    segments.includes(".github") ||
    segments.includes("node_modules")
  ) {
    return true;
  }

  if (
    baseName === ".ds_store" ||
    baseName === "thumbs.db" ||
    baseName === "desktop.ini"
  ) {
    return true;
  }

  return false;
}

function isSensitive(path: string): boolean {
  const segments = path.toLowerCase().split("/");
  const baseName = segments.at(-1) || "";

  if (baseName === ".env" || baseName.startsWith(".env.")) {
    return true;
  }

  if (
    baseName.includes("id_rsa") ||
    baseName.includes("id_ecdsa") ||
    baseName.includes("id_ed25519") ||
    baseName.includes("id_dsa")
  ) {
    return true;
  }

  return false;
}

export function inspectClientFiles(
  scannedFiles: ScannedFile[],
): ClientInspectionResult {
  if (scannedFiles.length === 0) {
    return {
      ok: false,
      error: "No files selected.",
      files: [],
      fileCount: 0,
      totalBytes: 0,
      hasIndexHtml: false,
    };
  }

  // Filter out noise files (e.g. .DS_Store, .git)
  const meaningfulFiles = scannedFiles.filter(
    (f) => !isIgnoredNoise(f.rawRelativePath),
  );

  if (meaningfulFiles.length === 0) {
    return {
      ok: false,
      error: "All selected files were ignored noise or VCS files.",
      files: [],
      fileCount: 0,
      totalBytes: 0,
      hasIndexHtml: false,
    };
  }

  if (meaningfulFiles.length > MAX_FILES) {
    return {
      ok: false,
      error: `Too many files (${meaningfulFiles.length.toLocaleString()}). Maximum allowed is ${MAX_FILES.toLocaleString()} files.`,
      files: [],
      fileCount: meaningfulFiles.length,
      totalBytes: meaningfulFiles.reduce((acc, f) => acc + f.size, 0),
      hasIndexHtml: false,
    };
  }

  let totalBytes = 0;
  const sourceCodeFiles: string[] = [];
  let hasPackageJson = false;
  let hasTsConfig = false;

  for (const item of meaningfulFiles) {
    totalBytes += item.size;

    if (item.size > MAX_FILE_BYTES) {
      return {
        ok: false,
        error: `File "${item.rawRelativePath}" (${(item.size / (1024 * 1024)).toFixed(1)} MB) exceeds the single-file limit of 25 MB.`,
        files: [],
        fileCount: meaningfulFiles.length,
        totalBytes,
        hasIndexHtml: false,
      };
    }

    if (item.rawRelativePath.length > MAX_PATH_LENGTH) {
      return {
        ok: false,
        error: `File path "${item.rawRelativePath}" exceeds maximum length of ${MAX_PATH_LENGTH} characters.`,
        files: [],
        fileCount: meaningfulFiles.length,
        totalBytes,
        hasIndexHtml: false,
      };
    }

    const segments = item.rawRelativePath.split("/");
    if (segments.length > MAX_DIRECTORY_DEPTH) {
      return {
        ok: false,
        error: `Directory nesting for "${item.rawRelativePath}" exceeds maximum depth of ${MAX_DIRECTORY_DEPTH} levels.`,
        files: [],
        fileCount: meaningfulFiles.length,
        totalBytes,
        hasIndexHtml: false,
      };
    }

    if (isSensitive(item.rawRelativePath)) {
      return {
        ok: false,
        error: `Sensitive credentials or environment file detected: "${item.rawRelativePath}". Please remove this file before uploading.`,
        files: [],
        fileCount: meaningfulFiles.length,
        totalBytes,
        hasIndexHtml: false,
      };
    }

    const base = segments.at(-1)?.toLowerCase() || "";
    const ext = base.includes(".") ? base.split(".").pop() || "" : "";

    if (base === "package.json") hasPackageJson = true;
    if (base === "tsconfig.json") hasTsConfig = true;
    if (SOURCE_CODE_EXTENSIONS.has(ext)) {
      sourceCodeFiles.push(base);
    }

    if (BLOCKED_EXTENSIONS.has(ext)) {
      return {
        ok: false,
        error: `Executable or server script file type ".${ext}" is not permitted: "${item.rawRelativePath}".`,
        files: [],
        fileCount: meaningfulFiles.length,
        totalBytes,
        hasIndexHtml: false,
      };
    }

    if (!ext || !ALLOWED_EXTENSIONS.has(ext)) {
      return {
        ok: false,
        error: `Unsupported file type ".${ext || "none"}" in "${item.rawRelativePath}". DeployMe hosts static assets (HTML, CSS, JS, images, fonts, media).`,
        files: [],
        fileCount: meaningfulFiles.length,
        totalBytes,
        hasIndexHtml: false,
      };
    }
  }

  if (totalBytes > MAX_TOTAL_BYTES) {
    return {
      ok: false,
      error: `Total upload size (${(totalBytes / (1024 * 1024)).toFixed(1)} MB) exceeds the limit of 100 MB.`,
      files: [],
      fileCount: meaningfulFiles.length,
      totalBytes,
      hasIndexHtml: false,
    };
  }

  // Detect root and enclosing wrappers
  // Check if index.html is directly at the root
  const hasRootIndex = meaningfulFiles.some(
    (f) => f.rawRelativePath.toLowerCase() === "index.html",
  );

  let rootPrefix = "";
  if (!hasRootIndex) {
    // Look for candidates: files ending with /index.html
    const indexFiles = meaningfulFiles.filter(
      (f) =>
        f.rawRelativePath.toLowerCase().endsWith("/index.html") ||
        f.rawRelativePath.toLowerCase() === "index.html",
    );

    if (indexFiles.length === 0) {
      return {
        ok: false,
        error:
          "Root index.html is required. Please ensure your upload contains an index.html file.",
        files: [],
        fileCount: meaningfulFiles.length,
        totalBytes,
        hasIndexHtml: false,
      };
    }

    // Determine wrapper prefix from the first index.html
    const firstIndex = indexFiles[0].rawRelativePath;
    const prefix = firstIndex.slice(
      0,
      firstIndex.toLowerCase().lastIndexOf("index.html"),
    );

    // Verify all files share this prefix or if this prefix encapsulates the site
    const allMatchPrefix = meaningfulFiles.every((f) =>
      f.rawRelativePath.startsWith(prefix),
    );

    if (allMatchPrefix) {
      rootPrefix = prefix;
    } else {
      // If there are multiple different index.html files at different depths
      return {
        ok: false,
        error:
          "Ambiguous website root: found index.html in a subdirectory, but not all uploaded files belong to that directory. Please select and upload only the website folder (e.g. dist/ or public/).",
        files: [],
        fileCount: meaningfulFiles.length,
        totalBytes,
        hasIndexHtml: false,
      };
    }
  }

  // Build final normalized list
  const normalizedFiles = meaningfulFiles.map((f) => {
    let relative = f.rawRelativePath;
    if (rootPrefix && relative.startsWith(rootPrefix)) {
      relative = relative.slice(rootPrefix.length);
    }
    return {
      file: f.file,
      relativePath: relative,
      size: f.size,
    };
  });

  // Source code warning
  let warning: string | undefined;
  if (hasPackageJson || hasTsConfig || sourceCodeFiles.length > 0) {
    const examples = [
      hasPackageJson ? "package.json" : null,
      hasTsConfig ? "tsconfig.json" : null,
      ...sourceCodeFiles.slice(0, 3),
    ]
      .filter(Boolean)
      .join(", ");
    warning = `Unbuilt source code detected (${examples}). DeployMe only hosts pre-built static websites. If you are using React/Vite, run "npm run build" locally and upload the contents of your "dist/" or "build/" folder.`;
  }

  return {
    ok: true,
    warning,
    rootPrefix: rootPrefix ? rootPrefix.replace(/\/$/, "") : undefined,
    files: normalizedFiles,
    fileCount: normalizedFiles.length,
    totalBytes,
    hasIndexHtml: true,
  };
}
