import { forwardUploadRequest } from "@/lib/server/upload-proxy";

type RouteContext = {
  params: Promise<{ uploadId: string }>;
};

export async function GET(request: Request, context: RouteContext) {
  const { uploadId } = await context.params;

  return forwardUploadRequest(
    `/uploads/${encodeURIComponent(uploadId)}`,
    request,
    {
      method: "GET",
    },
  );
}
