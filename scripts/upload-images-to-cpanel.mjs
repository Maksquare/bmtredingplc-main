import fs from "node:fs";
import path from "node:path";

function loadEnvMap(filePath) {
  const map = {};
  if (!fs.existsSync(filePath)) return map;
  for (const raw of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    let val = trimmed.slice(idx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    map[key] = val;
  }
  return map;
}

const rootDir = process.cwd();
const envVars = {
  ...loadEnvMap(path.join(rootDir, ".env")),
  ...loadEnvMap(path.join(rootDir, ".env.production")),
  ...process.env,
};

const bridgeUrl =
  envVars.CPANEL_REMOTE_UPLOAD_URL ||
  envVars.CPANEL_UPLOAD_ENDPOINT ||
  "https://bmtradingplc.com/bm-cpanel-bridge.php";
const bridgeSecret =
  envVars.CPANEL_REMOTE_API_SECRET ||
  envVars.CPANEL_UPLOAD_SECRET ||
  "";

if (!bridgeSecret || bridgeSecret.includes("replace-with")) {
  console.error(
    "[cpanel:upload-images] Missing CPANEL_REMOTE_API_SECRET in .env.production / .env / environment."
  );
  process.exit(1);
}

const WEBSITE_IMAGES = [
  { folder: "products", file: "public/assets/uploads/products/safarian-main.jpg", mime: "image/jpeg" },
  { folder: "products", file: "public/assets/uploads/products/safarian-detail.jpg", mime: "image/jpeg" },
  { folder: "products", file: "public/assets/uploads/products/safarian-tiered.jpg", mime: "image/jpeg" },
  { folder: "products", file: "public/assets/uploads/products/safarian-workshop.jpg", mime: "image/jpeg" },
  { folder: "products", file: "public/assets/uploads/products/plywood-16mm-stack.jpg", mime: "image/jpeg" },
  { folder: "products", file: "public/assets/uploads/products/plywood-18mm-special.jpg", mime: "image/jpeg" },
  { folder: "company", file: "public/assets/uploads/company/midroc.jpg", mime: "image/jpeg" },
  { folder: "company", file: "public/assets/uploads/company/mina-furniture.jpg", mime: "image/jpeg" },
  { folder: "company", file: "public/assets/uploads/company/warit-furniture.png", mime: "image/png" },
  { folder: "company", file: "public/assets/uploads/company/classic-furniture.jpg", mime: "image/jpeg" },
  { folder: "company", file: "public/assets/uploads/company/ame-prime-logo.png", mime: "image/png" },
  { folder: "company", file: "public/assets/uploads/company/logo.png", mime: "image/png" },
];

async function main() {
  console.log(`Checking cPanel bridge at ${bridgeUrl}...`);
  const healthRes = await fetch(`${bridgeUrl}?health=1`, {
    headers: {
      Authorization: `Bearer ${bridgeSecret}`,
      "X-BM-Bridge-Secret": bridgeSecret,
    },
  });

  if (!healthRes.ok) {
    const body = await healthRes.text();
    console.error(
      `Bridge health check failed (${healthRes.status}). Make sure cpanel-storage/bm-cpanel-bridge.php is uploaded to public_html/bm-cpanel-bridge.php on bmtradingplc.com with matching $BRIDGE_SECRET.\nResponse: ${body}`
    );
    process.exit(1);
  }

  const healthJson = await healthRes.json();
  console.log("Bridge OK:", healthJson);

  let okCount = 0;
  for (const item of WEBSITE_IMAGES) {
    const absPath = path.join(rootDir, item.file);
    if (!fs.existsSync(absPath)) {
      console.error(`Missing local image: ${item.file}`);
      continue;
    }

    const bytes = fs.readFileSync(absPath);
    const formData = new FormData();
    formData.append(
      "file",
      new Blob([bytes], { type: item.mime }),
      path.basename(absPath)
    );
    formData.append("folder", item.folder);
    formData.append("category", item.folder);
    formData.append("preserve_name", "1");

    const uploadRes = await fetch(bridgeUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${bridgeSecret}`,
        "X-BM-Bridge-Secret": bridgeSecret,
      },
      body: formData,
    });

    const payload = await uploadRes.json();
    if (!uploadRes.ok || !payload.success) {
      console.error(`FAIL ${item.file}:`, payload);
      process.exitCode = 1;
      continue;
    }

    const publicUrl = payload.publicUrl || payload.file_url;
    const verifyRes = await fetch(publicUrl, { method: "HEAD" });
    console.log(
      `OK ${item.folder}/${path.basename(absPath)} -> ${publicUrl} (HTTP ${verifyRes.status})`
    );
    okCount++;
  }

  console.log(`\nUploaded ${okCount}/${WEBSITE_IMAGES.length} website images to cPanel.`);
}

main().catch((err) => {
  console.error("[cpanel:upload-images] Fatal error:", err);
  process.exit(1);
});
