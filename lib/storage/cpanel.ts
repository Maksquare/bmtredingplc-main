import fs from "fs";
import path from "path";
import { WEBSITE_IMAGE_ASSETS, WebsiteAssetSpec } from "@/lib/media-url";

export interface CpanelUploadResult {
  success: boolean;
  file_url: string;
  file_name: string;
  file_size_bytes: number;
  mime_type: string;
  folder: string;
  storage_type: "cpanel_disk" | "cpanel_http_bridge" | "local_fallback";
  error?: string;
}

export interface CpanelConfigSnapshot {
  storageMode: "local" | "remote_http";
  uploadDir: string;
  publicBaseUrl: string;
  remoteUploadUrl: string;
  remotePublicBaseUrl: string;
  hasRemoteSecret: boolean;
}

export function getCpanelConfig(): CpanelConfigSnapshot {
  const remoteUploadUrl =
    process.env.CPANEL_REMOTE_UPLOAD_URL ||
    process.env.CPANEL_UPLOAD_ENDPOINT ||
    "";
  const remoteSecret =
    process.env.CPANEL_REMOTE_API_SECRET ||
    process.env.CPANEL_UPLOAD_SECRET ||
    "";

  const storageMode: "local" | "remote_http" =
    process.env.CPANEL_STORAGE_MODE === "remote_http"
      ? "remote_http"
      : process.env.CPANEL_STORAGE_MODE === "local"
      ? "local"
      : remoteUploadUrl.startsWith("http")
      ? "remote_http"
      : "local";

  const uploadDir =
    process.env.CPANEL_UPLOAD_DIRECTORY ||
    process.env.UPLOAD_DIR ||
    path.join(/*turbopackIgnore: true*/ process.cwd(), "public", "assets", "uploads");

  const publicBaseUrl =
    process.env.CPANEL_PUBLIC_ASSET_BASE_URL ||
    process.env.NEXT_PUBLIC_CPANEL_MEDIA_URL ||
    process.env.NEXT_PUBLIC_ASSETS_BASE_URL ||
    "/assets/uploads";

  const remotePublicBaseUrl =
    process.env.CPANEL_REMOTE_PUBLIC_BASE_URL ||
    process.env.NEXT_PUBLIC_CPANEL_MEDIA_URL ||
    publicBaseUrl;

  return {
    storageMode,
    uploadDir,
    publicBaseUrl: publicBaseUrl.replace(/\/+$/, ""),
    remoteUploadUrl,
    remotePublicBaseUrl: remotePublicBaseUrl.replace(/\/+$/, ""),
    hasRemoteSecret: Boolean(remoteSecret && !remoteSecret.includes("replace-with")),
  };
}

/**
 * Uploads a File (from FormData) to cPanel via Remote HTTP Bridge or Direct Disk.
 */
export async function uploadFileToCpanel({
  file,
  folder = "products",
  preserveName = false,
}: {
  file: File;
  folder?: string;
  preserveName?: boolean;
}): Promise<CpanelUploadResult> {
  const arrayBuffer = await file.arrayBuffer();
  return uploadBufferToCpanel({
    buffer: Buffer.from(arrayBuffer),
    originalName: file.name || "asset",
    mimeType: file.type || "application/octet-stream",
    folder,
    preserveName,
  });
}

/**
 * Uploads raw file bytes to cPanel via Remote PHP Bridge (`CPANEL_STORAGE_MODE="remote_http"`)
 * or direct cPanel / local filesystem (`CPANEL_STORAGE_MODE="local"`).
 */
export async function uploadBufferToCpanel({
  buffer,
  originalName,
  mimeType,
  folder = "products",
  preserveName = false,
}: {
  buffer: Buffer;
  originalName: string;
  mimeType: string;
  folder?: string;
  preserveName?: boolean;
}): Promise<CpanelUploadResult> {
  const cfg = getCpanelConfig();
  const remoteSecret =
    process.env.CPANEL_REMOTE_API_SECRET ||
    process.env.CPANEL_UPLOAD_SECRET ||
    "";

  const ext = path.extname(originalName).toLowerCase();
  const baseName = path
    .basename(originalName, ext)
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "-")
    .slice(0, 48) || "asset";
  const sanitizedFileName = preserveName
    ? `${baseName}${ext}`
    : `${Date.now()}-${baseName}${ext}`;

  // =========================================================================
  // Strategy 1: Remote cPanel HTTP Bridge (CPANEL_STORAGE_MODE="remote_http")
  // =========================================================================
  if (cfg.storageMode === "remote_http") {
    if (!cfg.remoteUploadUrl.startsWith("http")) {
      return {
        success: false,
        file_url: "",
        file_name: originalName,
        file_size_bytes: buffer.length,
        mime_type: mimeType,
        folder,
        storage_type: "cpanel_http_bridge",
        error: "CPANEL_REMOTE_UPLOAD_URL is not configured for remote_http storage mode.",
      };
    }

    try {
      const formData = new FormData();
      formData.append(
        "file",
        new Blob([new Uint8Array(buffer)], { type: mimeType }),
        sanitizedFileName
      );
      formData.append("folder", folder);
      formData.append("category", folder);
      if (preserveName) {
        formData.append("preserve_name", "1");
      }

      const headers: Record<string, string> = {};
      if (remoteSecret) {
        headers["Authorization"] = `Bearer ${remoteSecret}`;
        headers["X-BM-Bridge-Secret"] = remoteSecret;
      }

      const res = await fetch(cfg.remoteUploadUrl, {
        method: "POST",
        headers,
        body: formData,
      });

      const rawText = await res.text();
      let data: Record<string, unknown> = {};
      try {
        data = JSON.parse(rawText);
      } catch {
        data = {};
      }

      const remoteUrl = (data.file_url || data.publicUrl) as string | undefined;
      if (res.ok && data.success && remoteUrl) {
        return {
          success: true,
          file_url: remoteUrl,
          file_name: originalName,
          file_size_bytes: buffer.length,
          mime_type: mimeType,
          folder,
          storage_type: "cpanel_http_bridge",
        };
      }

      const bridgeMsg =
        (data.error as string) ||
        `cPanel bridge returned HTTP ${res.status} (${rawText.slice(0, 140)})`;
      return {
        success: false,
        file_url: "",
        file_name: originalName,
        file_size_bytes: buffer.length,
        mime_type: mimeType,
        folder,
        storage_type: "cpanel_http_bridge",
        error: bridgeMsg,
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to reach cPanel bridge";
      return {
        success: false,
        file_url: "",
        file_name: originalName,
        file_size_bytes: buffer.length,
        mime_type: mimeType,
        folder,
        storage_type: "cpanel_http_bridge",
        error: `cPanel HTTP bridge connection failed: ${msg}`,
      };
    }
  }

  // =========================================================================
  // Strategy 2: Direct cPanel Disk / Local App Disk (CPANEL_STORAGE_MODE="local")
  // =========================================================================
  try {
    const resolvedUploadDir = path.resolve(/*turbopackIgnore: true*/ cfg.uploadDir);
    const targetDir = path.resolve(/*turbopackIgnore: true*/ resolvedUploadDir, folder);

    if (!fs.existsSync(/*turbopackIgnore: true*/ targetDir)) {
      fs.mkdirSync(/*turbopackIgnore: true*/ targetDir, { recursive: true });
    }

    const targetFilePath = path.resolve(/*turbopackIgnore: true*/ targetDir, sanitizedFileName);
    await fs.promises.writeFile(/*turbopackIgnore: true*/ targetFilePath, buffer);

    const cleanBase = cfg.publicBaseUrl || "/assets/uploads";
    const publicUrl = `${cleanBase}/${folder}/${sanitizedFileName}`;

    const isRunningOnCpanel =
      cfg.uploadDir.includes("/home/") ||
      (process.env.PWD || "").includes("/home/");

    return {
      success: true,
      file_url: publicUrl,
      file_name: originalName,
      file_size_bytes: buffer.length,
      mime_type: mimeType,
      folder,
      storage_type: isRunningOnCpanel ? "cpanel_disk" : "local_fallback",
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Disk write error";
    console.error("[cPanel Disk Upload Failed]", err);
    return {
      success: false,
      file_url: "",
      file_name: originalName,
      file_size_bytes: buffer.length,
      mime_type: mimeType,
      folder,
      storage_type: "local_fallback",
      error: message,
    };
  }
}

export async function testCpanelStorageHealth() {
  const cfg = getCpanelConfig();
  const remoteSecret =
    process.env.CPANEL_REMOTE_API_SECRET ||
    process.env.CPANEL_UPLOAD_SECRET ||
    "";

  if (cfg.storageMode === "remote_http" && cfg.remoteUploadUrl.startsWith("http")) {
    try {
      const headers: Record<string, string> = {};
      if (remoteSecret) {
        headers["Authorization"] = `Bearer ${remoteSecret}`;
        headers["X-BM-Bridge-Secret"] = remoteSecret;
      }
      const res = await fetch(`${cfg.remoteUploadUrl}?health=1`, { headers });
      const data = await res.json().catch(() => ({}));
      return {
        ok: res.ok && Boolean(data.ok),
        mode: cfg.storageMode,
        target: cfg.remoteUploadUrl,
        publicBaseUrl: data.publicBaseUrl || cfg.remotePublicBaseUrl,
        writable: Boolean(data.writable),
        details: data.error || (res.ok ? "Connected to cPanel PHP storage bridge" : `HTTP ${res.status}`),
      };
    } catch (err: unknown) {
      return {
        ok: false,
        mode: cfg.storageMode,
        target: cfg.remoteUploadUrl,
        publicBaseUrl: cfg.remotePublicBaseUrl,
        writable: false,
        details: err instanceof Error ? err.message : "Unable to reach cPanel bridge URL",
      };
    }
  }

  try {
    const resolvedDir = path.resolve(/*turbopackIgnore: true*/ cfg.uploadDir);
    if (!fs.existsSync(/*turbopackIgnore: true*/ resolvedDir)) {
      fs.mkdirSync(/*turbopackIgnore: true*/ resolvedDir, { recursive: true });
    }
    fs.accessSync(/*turbopackIgnore: true*/ resolvedDir, fs.constants.W_OK);
    return {
      ok: true,
      mode: cfg.storageMode,
      target: resolvedDir,
      publicBaseUrl: cfg.publicBaseUrl,
      writable: true,
      details: "Local / cPanel disk upload directory is writable",
    };
  } catch (err: unknown) {
    return {
      ok: false,
      mode: cfg.storageMode,
      target: cfg.uploadDir,
      publicBaseUrl: cfg.publicBaseUrl,
      writable: false,
      details: err instanceof Error ? err.message : "Upload directory is not writable",
    };
  }
}

/**
 * Uploads all core website images (`WEBSITE_IMAGE_ASSETS`) into the active cPanel storage target
 * (`CPANEL_REMOTE_UPLOAD_URL` or local `CPANEL_UPLOAD_DIRECTORY`) preserving clean filenames.
 */
export async function syncWebsiteImagesToCpanel() {
  const results: Array<{
    fileName: string;
    folder: WebsiteAssetSpec["folder"];
    success: boolean;
    fileUrl?: string;
    storageType?: string;
    error?: string;
  }> = [];

  for (const item of WEBSITE_IMAGE_ASSETS) {
    const candidatePaths = [
      path.resolve(/*turbopackIgnore: true*/ process.cwd(), item.sourceRelPath),
      path.resolve(
        /*turbopackIgnore: true*/ process.cwd(),
        "public",
        item.folder === "products"
          ? `images/products/${item.fileName}`
          : item.fileName === "logo.png"
          ? "logo.png"
          : item.fileName === "ame-prime-logo.png"
          ? "images/ame-prime-logo.png"
          : `images/partners/${item.fileName}`
      ),
    ];

    const sourcePath = candidatePaths.find((p) => fs.existsSync(/*turbopackIgnore: true*/ p));
    if (!sourcePath) {
      results.push({
        fileName: item.fileName,
        folder: item.folder,
        success: false,
        error: "Source image missing on app disk",
      });
      continue;
    }

    const buffer = await fs.promises.readFile(/*turbopackIgnore: true*/ sourcePath);
    const uploaded = await uploadBufferToCpanel({
      buffer,
      originalName: item.fileName,
      mimeType: item.mimeType,
      folder: item.folder,
      preserveName: true,
    });

    results.push({
      fileName: item.fileName,
      folder: item.folder,
      success: uploaded.success,
      fileUrl: uploaded.file_url || undefined,
      storageType: uploaded.storage_type,
      error: uploaded.error,
    });
  }

  return results;
}
