import { MediaAsset } from "@/types";

export const MAX_ADMIN_UPLOAD_BYTES = 25 * 1024 * 1024;
const IMAGE_EXTENSION_RE = /\.(jpe?g|png|webp|avif|svg|gif)$/i;

export async function uploadAssetToCpanel(
  file: File,
  folder: MediaAsset["folder"],
  options?: { imagesOnly?: boolean }
): Promise<MediaAsset> {
  if (!file) {
    throw new Error("Please select a file to upload.");
  }

  if (options?.imagesOnly) {
    const looksLikeImage =
      file.type.startsWith("image/") || IMAGE_EXTENSION_RE.test(file.name);
    if (!looksLikeImage) {
      throw new Error("Please select a valid image file (JPG, PNG, WEBP, AVIF, SVG).");
    }
  }

  if (file.size > MAX_ADMIN_UPLOAD_BYTES) {
    throw new Error("File size exceeds the 25MB upload limit.");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("folder", folder);

  const res = await fetch("/api/uploads", {
    method: "POST",
    body: formData,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.asset) {
    throw new Error(
      (typeof data?.error === "string" && data.error) ||
        "Upload to cPanel failed. Ensure you are signed in as admin and cPanel storage is reachable."
    );
  }

  return data.asset as MediaAsset;
}
