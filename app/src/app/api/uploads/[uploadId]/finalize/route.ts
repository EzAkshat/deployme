import { forwardUploadRequest } from "@/lib/server/upload-proxy";

type RouteContext = {
  params: Promise<{ uploadId: string }>;
};

export async function POST(request: Request, context: RouteContext) {
  const { uploadId } = await context.params;

  return forwardUploadRequest(
    `/uploads/${encodeURIComponent(uploadId)}/finalize`,
    request,
    {
      method: "POST",
      body: JSON.stringify({}),
      customHeaders: {
        "Content-Type": "application/json",
      },
    },
  );
}
