"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import CountUp from "react-countup";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  CrownSimple,
  Factory,
  MapPin,
  UsersThree,
  Medal,
  ShieldCheck,
  CheckCircle,
  Camera,
  MagnifyingGlassPlus,
  SealCheck,
} from "@phosphor-icons/react";
import { Container } from "@/components/ui/Container";
import { PartnerLogoBadge } from "@/components/ui/PartnerLogoBadge";
import { partners } from "@/data/seed-data";
import { siteConfig } from "@/lib/siteConfig";
import { resolveWebsiteAsset } from "@/lib/media-url";

const DynamicProductLightbox = dynamic(
  () => import("@/components/products/ProductLightbox").then((m) => m.ProductLightbox),
  { ssr: false }
);

interface ProductPhotoSpec {
  gauge: string;
  plies: number;
  use: string;
  image: string;
  alt: string;
  special?: boolean;
}

const SAFARIAN_PHOTO_SPECS: ProductPhotoSpec[] = [
  {
    gauge: "03mm",
    plies: 3,
    use: "Cabinet backs & drawer bottoms",
    image: resolveWebsiteAsset("products/safarian-main.jpg"),
    alt: "Safarian 03mm to 12mm graduated panel sheets showing smooth calibrated top face veneer",
  },
  {
    gauge: "06mm",
    plies: 5,
    use: "Recessed panels & interior linings",
    image: resolveWebsiteAsset("products/safarian-detail.jpg"),
    alt: "Close-up of stacked 06mm Safarian boards showing tightly bonded multi-ply core",
  },
  {
    gauge: "08mm",
    plies: 5,
    use: "Doors, shelving & shopfit partitions",
    image: resolveWebsiteAsset("products/safarian-tiered.jpg"),
    alt: "Calibrated 08mm Safarian hardwood boards stacked in ascending thickness profile",
  },
  {
    gauge: "12mm",
    plies: 7,
    use: "Heavy boxes & structural frames",
    image: resolveWebsiteAsset("products/safarian-workshop.jpg"),
    alt: "Stacked 12mm Safarian furniture-grade structural boards ready for commercial joinery",
  },
];

const PLYWOOD_PHOTO_SPECS: ProductPhotoSpec[] = [
  {
    gauge: "16mm",
    plies: 9,
    use: "Wardrobes, heavy worktops & millwork",
    image: resolveWebsiteAsset("products/plywood-16mm-stack.jpg"),
    alt: "Wholesale warehouse pallet stack of 16mm structural commercial plywood sheets",
  },
  {
    gauge: "18mm",
    plies: 11,
    use: "Special Product flagship heavy architecture board",
    image: resolveWebsiteAsset("products/plywood-18mm-special.jpg"),
    alt: "18mm Special Product flagship 11-ply heavy structural plywood sheets in sunlit showroom",
    special: true,
  },
];

function ProductPhotoShowcase({
  variant,
  specs,
  selectedGauge,
  onSelectGauge,
  onOpenLightbox,
}: {
  variant: "safarian" | "plywood";
  specs: ProductPhotoSpec[];
  selectedGauge: string;
  onSelectGauge: (gauge: string) => void;
  onOpenLightbox: (slides: { src: string; alt: string; title: string }[], index: number) => void;
}) {
  const prefersReduced = useReducedMotion();
  const activeIndex = Math.max(
    0,
    specs.findIndex((s) => s.gauge === selectedGauge)
  );
  const activeSpec = specs[activeIndex] || specs[specs.length - 1];

  const lightboxSlides = specs.map((s) => ({
    src: s.image,
    alt: s.alt,
    title: `${variant === "safarian" ? "Safarian" : "Plywood"} ${s.gauge}${s.special ? " — Special Product" : ""} (${s.plies}-Ply Core)`,
  }));

  return (
    <div className="space-y-3">
      {/* Real Product Photo Stage */}
      <div className="relative h-[245px] sm:h-[268px] w-full rounded-2xl overflow-hidden bg-[#F4EFE6] border border-[#E5DEC9] group">
        <button
          type="button"
          onClick={() => onOpenLightbox(lightboxSlides, activeIndex)}
          aria-label={`Open full-size ${variant === "safarian" ? "Safarian" : "Plywood"} ${activeSpec.gauge} photograph`}
          className="relative w-full h-full block text-left cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8832A]"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeSpec.image + "-" + activeSpec.gauge}
              initial={prefersReduced ? false : { opacity: 0.35, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReduced ? undefined : { opacity: 0.35 }}
              transition={{ duration: prefersReduced ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
            >
              <Image
                src={activeSpec.image}
                alt={activeSpec.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 540px"
                className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
            </motion.div>
          </AnimatePresence>

          {/* Subtle top & bottom gradient scrims for crisp legibility */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/45 via-black/15 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/80 via-black/35 to-transparent"
          />

          {/* Top Bar: Factory Photo label & Zoom indicator */}
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/92 backdrop-blur-md border border-white/60 text-[11px] font-bold text-[#141715] shadow-xs">
              <Camera weight="duotone" className="w-3.5 h-3.5 text-[#9A5D12]" />
              <span>Actual Yard Sample</span>
            </span>

            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0B241B]/85 backdrop-blur-md text-[11px] font-bold text-white border border-white/15 shadow-xs group-hover:bg-[#9E6014] transition-colors">
              <MagnifyingGlassPlus weight="bold" className="w-3.5 h-3.5" />
              <span>Zoom</span>
            </span>
          </div>

          {/* Bottom Spec Overlay Strip */}
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold tabular-nums shrink-0 ${
                  activeSpec.special
                    ? "bg-[#9E6014] text-white"
                    : "bg-[#0B241B] text-white"
                }`}
              >
                {activeSpec.gauge}
              </span>
              <span className="text-[11px] sm:text-xs font-semibold text-white truncate drop-shadow-xs">
                {activeSpec.use}
              </span>
            </div>

            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-200 whitespace-nowrap shrink-0 drop-shadow-xs">
              {activeSpec.special && (
                <SealCheck weight="fill" className="w-3.5 h-3.5 text-amber-300" />
              )}
              <span>{activeSpec.plies}-Ply Core</span>
            </span>
          </div>
        </button>
      </div>

      {/* Tactile Gauge Switcher Bar */}
      <div
        className={`grid gap-2 ${
          specs.length === 4 ? "grid-cols-4" : "grid-cols-2"
        }`}
      >
        {specs.map((spec) => {
          const isSelected = spec.gauge === activeSpec.gauge;
          return (
            <button
              key={spec.gauge}
              type="button"
              onClick={() => onSelectGauge(spec.gauge)}
              className={`px-2.5 py-2 rounded-xl border text-center transition-all cursor-pointer ${
                isSelected
                  ? spec.special
                    ? "bg-[#9E6014] border-[#9E6014] text-white shadow-sm"
                    : "bg-[#0B241B] border-[#0B241B] text-white shadow-sm"
                  : "bg-[#FCFBF8] border-[#E5DEC9] text-[#141715] hover:border-[#C8832A] hover:bg-[#FBF4EB]"
              }`}
            >
              <div className="font-display text-xs sm:text-sm font-extrabold tabular-nums">
                {spec.gauge}
              </div>
              <div
                className={`text-[10px] font-semibold mt-0.5 inline-flex items-center justify-center gap-0.5 ${
                  isSelected
                    ? spec.special
                      ? "text-amber-100"
                      : "text-emerald-200"
                    : "text-[#5A6961]"
                }`}
              >
                {spec.special ? (
                  <>
                    <SealCheck weight="fill" className="w-3 h-3" />
                    <span>Special</span>
                  </>
                ) : (
                  <span>{spec.plies}-Ply</span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ProductCategories() {
  const [safarianGauge, setSafarianGauge] = useState("12mm");
  const [plywoodGauge, setPlywoodGauge] = useState("18mm");
  const [lightboxState, setLightboxState] = useState<{
    open: boolean;
    index: number;
    slides: { src: string; alt: string; title: string }[];
  }>({
    open: false,
    index: 0,
    slides: [],
  });

  const handleOpenLightbox = (
    slides: { src: string; alt: string; title: string }[],
    index: number
  ) => {
    setLightboxState({ open: true, index, slides });
  };

  return (
    <section className="relative py-16 sm:py-24 bg-[#FAF5EB] border-b border-[#E5DEC9]/80 overflow-hidden">
      {/* Subtle warm radial glow behind the 2x2 grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_65%_at_50%_50%,rgba(234,168,79,0.22),transparent_72%)]"
      />

      <Container size="wide" className="relative z-10">
        {/* Centered Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16 space-y-3">
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-[-0.03em] text-[#141715]">
            Focused Panel Engineering.
          </h2>
          <p className="text-sm sm:text-base text-[#3D4A43] leading-relaxed">
            Inspect real production board photographs across every Safarian and structural Plywood thickness produced in our Werabe facility.
          </p>
        </div>

        {/* 2x2 Architectural Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-6xl mx-auto">
          {/* Card 1: Safarian 4 Thicknesses Real Product Showcase */}
          <div className="rounded-[2rem] bg-white p-6 sm:p-8 border border-[#E5DEC9] shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#141715]">
                  Safarian Boards (03mm – 12mm)
                </h3>
                <p className="text-xs sm:text-sm text-[#3D4A43] mt-1">
                  Calibrated smooth-face board photography across all four production gauges.
                </p>
              </div>
              <Link
                href={`/products/safarian?thickness=${encodeURIComponent(safarianGauge)}`}
                className="w-9 h-9 rounded-full bg-[#F4EFE6] hover:bg-[#0B241B] text-[#141715] hover:text-white flex items-center justify-center shrink-0 transition-colors"
                aria-label={`View Safarian ${safarianGauge} specifications`}
              >
                <ArrowUpRight weight="bold" className="w-4 h-4" />
              </Link>
            </div>

            <ProductPhotoShowcase
              variant="safarian"
              specs={SAFARIAN_PHOTO_SPECS}
              selectedGauge={safarianGauge}
              onSelectGauge={setSafarianGauge}
              onOpenLightbox={handleOpenLightbox}
            />

            <div className="flex items-center justify-between gap-3 pt-1 border-t border-[#E5DEC9]/70 text-xs">
              <span className="text-[#5A6961] font-medium">
                1220 × 2440 mm • Multi-ply precision finish
              </span>
              <Link
                href={`/products/safarian?thickness=${encodeURIComponent(safarianGauge)}`}
                className="font-bold text-[#9A5D12] hover:text-[#0B241B] inline-flex items-center gap-1 transition-colors shrink-0"
              >
                <span>Inspect {safarianGauge} Spec</span>
                <ArrowUpRight weight="bold" className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Card 2: Plywood 16mm & 18mm Special Product Real Product Showcase */}
          <div className="special-product-card rounded-[2rem] bg-white p-6 sm:p-8 border border-[#C8832A]/45 transition-all duration-300 flex flex-col justify-between space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#9A5D12] bg-[#FBF4EB] px-2.5 py-1 rounded-full border border-[#C8832A]/30 mb-1.5">
                  <CrownSimple weight="duotone" className="w-3.5 h-3.5 text-[#C8832A]" />
                  <span>Flagship Special Product</span>
                  <span className="special-beacon" aria-hidden="true" />
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#141715]">
                  Plywood 16mm &amp; Special 18mm
                </h3>
                <p className="text-xs sm:text-sm text-[#3D4A43] mt-1">
                  Real heavy structural bundles showing 16mm &amp; 18mm cross-laminated plies.
                </p>
              </div>
              <Link
                href={`/products/plywood?thickness=${encodeURIComponent(plywoodGauge)}`}
                className="w-9 h-9 rounded-full bg-[#F4EFE6] hover:bg-[#9E6014] text-[#141715] hover:text-white flex items-center justify-center shrink-0 transition-colors"
                aria-label={`View Plywood ${plywoodGauge} Special Product`}
              >
                <ArrowUpRight weight="bold" className="w-4 h-4" />
              </Link>
            </div>

            <ProductPhotoShowcase
              variant="plywood"
              specs={PLYWOOD_PHOTO_SPECS}
              selectedGauge={plywoodGauge}
              onSelectGauge={setPlywoodGauge}
              onOpenLightbox={handleOpenLightbox}
            />

            <div className="flex items-center justify-between gap-3 pt-1 border-t border-[#E5DEC9]/70 text-xs">
              <span className="text-[#5A6961] font-medium">
                High-pressure hardwood bond • Structural load rated
              </span>
              <Link
                href={`/products/plywood?thickness=${encodeURIComponent(plywoodGauge)}`}
                className="font-bold text-[#9A5D12] hover:text-[#0B241B] inline-flex items-center gap-1 transition-colors shrink-0"
              >
                <span>Inspect {plywoodGauge} Spec</span>
                <ArrowUpRight weight="bold" className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Card 3: Factory & Commercial Office */}
          <div className="rounded-[2rem] bg-white p-6 sm:p-8 border border-[#E5DEC9] shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between space-y-6">
            <div>
              <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#141715]">
                Factory &amp; Commercial Office
              </h3>
              <p className="text-xs sm:text-sm text-[#3D4A43] mt-1">
                Direct supply from Werabe production to Addis Ababa order coordination.
              </p>
            </div>

            <div className="relative pt-2 pb-2 grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-stretch">
              <div className="rounded-2xl bg-[#0B241B] text-white p-5 shadow-md flex flex-col justify-between gap-4 border border-white/10">
                <div className="flex items-center justify-between">
                  <Factory weight="duotone" className="w-5 h-5 text-[#EAA84F]" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-white/75">
                    Manufacturing
                  </span>
                </div>
                <div>
                  <div className="font-display font-bold text-base text-white">
                    {siteConfig.contact.factory.full}
                  </div>
                  <div className="text-xs text-white/80 mt-1">
                    Primary board pressing &amp; bulk dispatch hub
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-[#8E540E] text-white p-5 shadow-md flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between">
                  <MapPin weight="duotone" className="w-5 h-5 text-amber-200" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-white/90">
                    Head Office
                  </span>
                </div>
                <div>
                  <div className="font-display font-bold text-base text-white">
                    Addis Ababa, Ayer Tena
                  </div>
                  <div className="text-xs text-white/95 mt-1">
                    Shamo Tower, 3rd Floor • {siteConfig.contact.phoneDisplay}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Card 4: Experience, 100% Quality & Verified Client Network */}
          <div className="rounded-[2rem] bg-white p-6 sm:p-8 border border-[#E5DEC9] shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#141715]">
                  Measured Track Record
                </h3>
                <p className="text-xs sm:text-sm text-[#3D4A43] mt-1">
                  Proven capacity and 100% quality inspection trusted across Ethiopia.
                </p>
              </div>
              <Link
                href="/about"
                className="w-9 h-9 rounded-full bg-[#F4EFE6] hover:bg-[#0B241B] text-[#141715] hover:text-white flex items-center justify-center shrink-0 transition-colors"
                aria-label="Learn more about bmtradingplc"
              >
                <ArrowUpRight weight="bold" className="w-4 h-4" />
              </Link>
            </div>

            <div className="rounded-2xl bg-[#FCFBF8] border border-[#E5DEC9]/80 p-4 sm:p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-white border border-[#E5DEC9]">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#5A6961]">
                    <Medal weight="duotone" className="w-4 h-4 text-[#C8832A] shrink-0" />
                    <span>Experience</span>
                  </div>
                  <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#141715] mt-1 tabular-nums">
                    <CountUp end={10} duration={1.8} enableScrollSpy scrollSpyOnce />
                    <span className="text-[#C8832A]">+</span>
                  </div>
                  <div className="text-[11px] font-semibold text-[#5A6961]">
                    Years Experience
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-white border border-[#E5DEC9]">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#5A6961]">
                    <UsersThree weight="duotone" className="w-4 h-4 text-[#0B241B] shrink-0" />
                    <span>Client Base</span>
                  </div>
                  <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#141715] mt-1 tabular-nums">
                    <CountUp end={200} duration={2.0} enableScrollSpy scrollSpyOnce />
                    <span className="text-[#C8832A]">+</span>
                  </div>
                  <div className="text-[11px] font-semibold text-[#5A6961]">
                    Trusted Clients
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#0B241B] text-white border border-[#0B241B]">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-200">
                    <ShieldCheck weight="duotone" className="w-4 h-4 text-[#EAA84F] shrink-0" />
                    <span>Quality</span>
                  </div>
                  <div className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1 tabular-nums">
                    <CountUp end={100} duration={1.9} enableScrollSpy scrollSpyOnce />
                    <span className="text-[#EAA84F]">%</span>
                  </div>
                  <div className="text-[11px] font-semibold text-white/80">
                    Sheet Inspection
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <div className="flex -space-x-2">
                  {partners.slice(0, 4).map((p) => (
                    <PartnerLogoBadge
                      key={p.id}
                      logoUrl={p.logo_url}
                      name={p.name}
                      initials={p.initials}
                      size="sm"
                      className="ring-2 ring-white"
                    />
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0B241B]">
                  <CheckCircle weight="duotone" className="w-4 h-4 text-[#C8832A]" />
                  Active Ethiopian Supply
                </span>
              </div>
            </div>
          </div>
        </div>
      </Container>

      {lightboxState.open && (
        <DynamicProductLightbox
          open={lightboxState.open}
          close={() => setLightboxState((prev) => ({ ...prev, open: false }))}
          index={lightboxState.index}
          onIndexChange={(idx) =>
            setLightboxState((prev) => ({ ...prev, index: idx }))
          }
          slides={lightboxState.slides}
        />
      )}
    </section>
  );
}
