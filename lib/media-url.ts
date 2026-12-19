/**
 * Canonical website image paths inside cPanel `assets/uploads/`
 * and environment-aware resolver for local disk vs remote cPanel hosting.
 */

export interface WebsiteAssetSpec {
  sourceRelPath: string;
  folder: "products" | "company" | "categories" | "documents";
  fileName: string;
  mimeType: string;
  label: string;
}

export const WEBSITE_IMAGE_ASSETS: WebsiteAssetSpec[] = [
  {
    sourceRelPath: "public/assets/uploads/products/safarian-main.jpg",
    folder: "products",
    fileName: "safarian-main.jpg",
    mimeType: "image/jpeg",
    label: "Safarian Main Product",
  },
  {
    sourceRelPath: "public/assets/uploads/products/safarian-detail.jpg",
    folder: "products",
    fileName: "safarian-detail.jpg",
    mimeType: "image/jpeg",
    label: "Safarian Multi-Ply Core Detail",
  },
  {
    sourceRelPath: "public/assets/uploads/products/safarian-tiered.jpg",
    folder: "products",
    fileName: "safarian-tiered.jpg",
    mimeType: "image/jpeg",
    label: "Safarian Graduated Gauges",
  },
  {
    sourceRelPath: "public/assets/uploads/products/safarian-workshop.jpg",
    folder: "products",
    fileName: "safarian-workshop.jpg",
    mimeType: "image/jpeg",
    label: "Safarian Workshop Stack",
  },
  {
    sourceRelPath: "public/assets/uploads/products/plywood-16mm-stack.jpg",
    folder: "products",
    fileName: "plywood-16mm-stack.jpg",
    mimeType: "image/jpeg",
    label: "16mm Structural Plywood Stack",
  },
  {
    sourceRelPath: "public/assets/uploads/products/plywood-18mm-special.jpg",
    folder: "products",
    fileName: "plywood-18mm-special.jpg",
    mimeType: "image/jpeg",
    label: "18mm Special Product Plywood",
  },
  {
    sourceRelPath: "public/assets/uploads/company/midroc.jpg",
    folder: "company",
    fileName: "midroc.jpg",
    mimeType: "image/jpeg",
    label: "MIDROC Investment Group Logo",
  },
  {
    sourceRelPath: "public/assets/uploads/company/mina-furniture.jpg",
    folder: "company",
    fileName: "mina-furniture.jpg",
    mimeType: "image/jpeg",
    label: "Mina Furniture Logo",
  },
  {
    sourceRelPath: "public/assets/uploads/company/warit-furniture.png",
    folder: "company",
    fileName: "warit-furniture.png",
    mimeType: "image/png",
    label: "Warit Furniture Logo",
  },
  {
    sourceRelPath: "public/assets/uploads/company/classic-furniture.jpg",
    folder: "company",
    fileName: "classic-furniture.jpg",
    mimeType: "image/jpeg",
    label: "Classic Furniture Logo",
  },
  {
    sourceRelPath: "public/assets/uploads/company/ame-prime-logo.png",
    folder: "company",
    fileName: "ame-prime-logo.png",
    mimeType: "image/png",
    label: "Credit Partner Emblem",
  },
  {
    sourceRelPath: "public/assets/uploads/company/logo.png",
    folder: "company",
    fileName: "logo.png",
    mimeType: "image/png",
    label: "bmtradingplc Brand Logo",
  },
];

const LEGACY_TO_ASSET: Record<string, string> = {
  "/images/products/safarian-main.jpg": "products/safarian-main.jpg",
  "/images/products/safarian-detail.jpg": "products/safarian-detail.jpg",
  "/images/products/safarian-tiered.jpg": "products/safarian-tiered.jpg",
  "/images/products/safarian-workshop.jpg": "products/safarian-workshop.jpg",
  "/images/products/plywood-16mm-stack.jpg": "products/plywood-16mm-stack.jpg",
  "/images/products/plywood-18mm-special.jpg": "products/plywood-18mm-special.jpg",
  "/images/partners/midroc.jpg": "company/midroc.jpg",
  "/images/partners/mina-furniture.jpg": "company/mina-furniture.jpg",
  "/images/partners/warit-furniture.png": "company/warit-furniture.png",
  "/images/partners/classic-furniture.jpg": "company/classic-furniture.jpg",
  "/images/ame-prime-logo.png": "company/ame-prime-logo.png",
  "/logo.png": "company/logo.png",
};

/**
 * Returns the configured public base URL for cPanel uploaded assets:
 * - `/assets/uploads` in local or direct cPanel Node.js mode
 * - `https://bmtradingplc.com/assets/uploads` when `CPANEL_STORAGE_MODE=remote_http` (e.g. Vercel -> cPanel)
 */
export function getCpanelAssetBaseUrl(): string {
  const configured =
    process.env.NEXT_PUBLIC_CPANEL_MEDIA_URL ||
    process.env.NEXT_PUBLIC_ASSETS_BASE_URL ||
    "/assets/uploads";

  return configured.replace(/\/+$/, "");
}

/**
 * Resolves any asset path (e.g. `products/safarian-main.jpg`,
 * `/assets/uploads/products/...`, legacy `/images/...`, or an existing `https://` URL)
 * to the active cPanel storage URL.
 */
export function resolveWebsiteAsset(pathOrUrl: string): string {
  if (!pathOrUrl) return "";

  if (/^https?:\/\//i.test(pathOrUrl) || pathOrUrl.startsWith("data:") || pathOrUrl.startsWith("blob:")) {
    return pathOrUrl;
  }

  const base = getCpanelAssetBaseUrl();
  const mappedLegacy = LEGACY_TO_ASSET[pathOrUrl];
  if (mappedLegacy) {
    return `${base}/${mappedLegacy}`;
  }

  if (pathOrUrl.startsWith("/assets/uploads/")) {
    const rel = pathOrUrl.slice("/assets/uploads/".length);
    return `${base}/${rel}`;
  }

  if (pathOrUrl.startsWith("/")) {
    return pathOrUrl;
  }

  return `${base}/${pathOrUrl.replace(/^\/+/, "")}`;
}
