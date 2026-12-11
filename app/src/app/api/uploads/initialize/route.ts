import { forwardUploadRequest } from "@/lib/server/upload-proxy";

export async function POST(request: Request) {
  const bodyText = await request.text();
  return forwardUploadRequest("/uploads/initialize", request, {
    method: "POST",
    body: bodyText,
    customHeaders: {
      "Content-Type": "application/json",
    },
  });
}
