import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/require-admin";
import {
  getCpanelConfig,
  syncWebsiteImagesToCpanel,
  testCpanelStorageHealth,
} from "@/lib/storage/cpanel";
import { insertSupabaseMediaAsset } from "@/lib/supabase/db";
import { WEBSITE_IMAGE_ASSETS } from "@/lib/media-url";

export async function GET() {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const config = getCpanelConfig();
  const health = await testCpanelStorageHealth();

  return NextResponse.json({
    health,
    config: {
      storageMode: config.storageMode,
      publicBaseUrl: config.publicBaseUrl,
      remoteUploadUrl: config.remoteUploadUrl,
      remotePublicBaseUrl: config.remotePublicBaseUrl,
      hasRemoteSecret: config.hasRemoteSecret,
    },
    websiteAssetCount: WEBSITE_IMAGE_ASSETS.length,
  });
}

export async function POST() {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const results = await syncWebsiteImagesToCpanel();
  const succeeded = results.filter((r) => r.success);

  // Best-effort sync to media_assets table if Supabase is configured
  for (const item of succeeded) {
    if (!item.fileUrl) continue;
    const spec = WEBSITE_IMAGE_ASSETS.find(
      (a) => a.fileName === item.fileName && a.folder === item.folder
    );
    try {
      await insertSupabaseMediaAsset({
        file_name: item.fileName,
        file_url: item.fileUrl,
        mime_type: spec?.mimeType || "image/jpeg",
        folder: item.folder,
      });
    } catch {
      // ignore optional DB sync warning
    }
  }

  const failed = results.filter((r) => !r.success);
  return NextResponse.json(
    {
      success: failed.length === 0,
      uploadedCount: succeeded.length,
      totalCount: results.length,
      results,
      error:
        failed.length > 0
          ? `${failed.length} image(s) failed: ${failed[0].error || "Check cPanel configuration"}`
          : undefined,
    },
    { status: failed.length === results.length ? 500 : 200 }
  );
}
