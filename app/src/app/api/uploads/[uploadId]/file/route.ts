import { NextResponse } from "next/server";
import { forwardUploadRequest } from "@/lib/server/upload-proxy";

const UPLOAD_ID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/;
const MAX_FILE_BYTES = 25 * 1024 * 1024;

type RouteContext = {
  params: Promise<{ uploadId: string }>;
};

export async function POST(request: Request, context: RouteContext) {
  const { uploadId } = await context.params;
  if (!UPLOAD_ID_PATTERN.test(uploadId)) {
    return NextResponse.json(
      { error: { message: "Invalid upload ID." } },
      { status: 400 },
    );
  }

  const filePath = (
    request.headers.get("x-upload-path") ??
    request.headers.get("x-file-path") ??
    ""
  ).trim();
  if (!filePath) {
    return NextResponse.json(
      { error: { message: "Missing X-Upload-Path header." } },
      { status: 400 },
    );
  }

  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredLength = Number(contentLengthHeader);
    if (Number.isFinite(declaredLength) && declaredLength > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: { message: "File exceeds the 25 MB maximum size limit." } },
        { status: 413 },
      );
    }
  }

  const contentType =
    request.headers.get("content-type") || "application/octet-stream";

  const arrayBuffer = await request.arrayBuffer();
  if (arrayBuffer.byteLength > MAX_FILE_BYTES) {
    return NextResponse.json(
      { error: { message: "File exceeds the 25 MB maximum size limit." } },
      { status: 413 },
    );
  }

  return forwardUploadRequest(
    `/uploads/${encodeURIComponent(uploadId)}/file`,
    request,
    {
      method: "POST",
      body: arrayBuffer,
      customHeaders: {
        "x-upload-path": filePath,
        "Content-Type": contentType,
      },
    },
  );
}
