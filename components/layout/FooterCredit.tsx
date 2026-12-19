"use client";

import React, { useId, useRef } from "react";
import Image from "next/image";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type Variants,
} from "framer-motion";
import { ArrowUpRight, PhoneCall, Sparkle } from "@phosphor-icons/react";
import { resolveWebsiteAsset } from "@/lib/media-url";

const BRAND = "AME PRIME";
const SITE_URL = "https://ameprime.pro.et";
const PHONE_DISPLAY = "0954 944 389";
const PHONE_HREF = "tel:+251954944389";

const CROWN_PATH =
  "M5.5 21.5 L3.5 9.5 L11 14.5 L16 5.5 L21 14.5 L28.5 9.5 L26.5 21.5 Z";

const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.085, delayChildren: 0.05 },
  },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 14, filter: "blur(6px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: "circOut" },
  },
};

const maskReveal: Variants = {
  hidden: { y: "120%", opacity: 0 },
  visible: {
    y: "0%",
    opacity: 1,
    transition: { duration: 0.85, ease: "circOut" },
  },
};

export function FooterCredit() {
  const reduceMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);

  // Stable, unique gradient/clip ids for the crown artwork.
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const goldId = `ame-crown-gold-${rawId}`;
  const bandId = `ame-crown-band-${rawId}`;
  const sheenId = `ame-crown-sheen-${rawId}`;
  const clipId = `ame-crown-clip-${rawId}`;

  // Pointer-tracked spotlight that follows the cursor across the credit.
  const glowX = useMotionValue(0);
  const glowY = useMotionValue(0);
  const springX = useSpring(glowX, { stiffness: 220, damping: 26, mass: 0.5 });
  const springY = useSpring(glowY, { stiffness: 220, damping: 26, mass: 0.5 });
  const spotlight = useMotionTemplate`radial-gradient(150px circle at ${springX}px ${springY}px, rgba(200, 131, 42, 0.18), transparent 72%)`;

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduceMotion) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    glowX.set(event.clientX - rect.left);
    glowY.set(event.clientY - rect.top);
  };

  return (
    <motion.div
      ref={cardRef}
      initial={reduceMotion ? "visible" : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      variants={containerVariants}
      onPointerMove={handlePointerMove}
      className="group relative flex justify-center"
    >
      <div className="relative inline-flex items-center">
        {/* Cursor-following spotlight */}
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-8 rounded-full opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{ background: spotlight }}
        />

        {/* Left rule */}
        <motion.span
          aria-hidden="true"
          variants={fadeUp}
          className="hidden sm:block h-px w-9 lg:w-14 bg-gradient-to-r from-transparent to-[#CDBA98]"
        />

        <div className="flex flex-col items-center gap-y-2 gap-x-3 px-5 sm:flex-row sm:px-4">
          {/* "Made by" label with a slow breathing beacon */}
          <motion.span
            variants={fadeUp}
            className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#7A867D]"
          >
            <span
              aria-hidden="true"
              className="relative flex h-6 w-6 shrink-0 items-center justify-center"
            >
              {/* Pulsing halo + warm glow */}
              <span className="credit-halo absolute inset-1 rounded-full border border-[#C8832A]/35" />
              <span className="credit-crown-glow absolute inset-0 rounded-full" />

              <svg
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="credit-crown relative h-5 w-5"
              >
                <defs>
                  <linearGradient
                    id={goldId}
                    x1="16"
                    y1="5.5"
                    x2="16"
                    y2="26"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop stopColor="#F8DC86" />
                    <stop offset="0.42" stopColor="#E2A63E" />
                    <stop offset="0.66" stopColor="#F3C763" />
                    <stop offset="1" stopColor="#A5641A" />
                  </linearGradient>
                  <linearGradient
                    id={bandId}
                    x1="16"
                    y1="20.8"
                    x2="16"
                    y2="26"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop stopColor="#E0A63F" />
                    <stop offset="1" stopColor="#8A5514" />
                  </linearGradient>
                  <linearGradient id={sheenId} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                    <stop offset="50%" stopColor="#FFF7E0" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                  </linearGradient>
                  <clipPath id={clipId}>
                    <path d={CROWN_PATH} />
                    <rect x="4.8" y="20.8" width="22.4" height="5.2" rx="1.6" />
                  </clipPath>
                </defs>

                {/* Crown body */}
                <path
                  d={CROWN_PATH}
                  fill={`url(#${goldId})`}
                  stroke="#8A5514"
                  strokeWidth="0.55"
                  strokeLinejoin="round"
                />

                {/* Base band */}
                <rect
                  x="4.8"
                  y="20.8"
                  width="22.4"
                  height="5.2"
                  rx="1.6"
                  fill={`url(#${bandId})`}
                  stroke="#7A4A12"
                  strokeWidth="0.55"
                />

                {/* Metallic rim light */}
                <path
                  d="M3.5 9.5 L11 14.5 L16 5.5 L21 14.5 L28.5 9.5"
                  stroke="#FFF0C4"
                  strokeWidth="0.55"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.8"
                />

                {/* Jewels */}
                <circle
                  cx="16"
                  cy="5.5"
                  r="1.9"
                  fill="#0B3B2E"
                  stroke="#F4D27A"
                  strokeWidth="0.45"
                  className="credit-gem-pulse"
                />
                <circle cx="15.4" cy="4.9" r="0.5" fill="#8FE8C2" opacity="0.9" />
                <circle
                  cx="3.5"
                  cy="9.5"
                  r="1.5"
                  fill="#0B3B2E"
                  stroke="#F4D27A"
                  strokeWidth="0.4"
                />
                <circle
                  cx="28.5"
                  cy="9.5"
                  r="1.5"
                  fill="#0B3B2E"
                  stroke="#F4D27A"
                  strokeWidth="0.4"
                />
                <circle
                  cx="10.3"
                  cy="23.4"
                  r="1.05"
                  fill="#0B3B2E"
                  stroke="#F4D27A"
                  strokeWidth="0.35"
                />
                <circle
                  cx="16"
                  cy="23.4"
                  r="1.3"
                  fill="#0B3B2E"
                  stroke="#F4D27A"
                  strokeWidth="0.4"
                />
                <circle
                  cx="21.7"
                  cy="23.4"
                  r="1.05"
                  fill="#0B3B2E"
                  stroke="#F4D27A"
                  strokeWidth="0.35"
                />

                {/* Travelling gold shine */}
                <g clipPath={`url(#${clipId})`}>
                  <rect
                    className="credit-crown-sheen"
                    x="-10"
                    y="0"
                    width="9"
                    height="32"
                    fill={`url(#${sheenId})`}
                  />
                </g>
              </svg>

              {/* Micro glint */}
              <span className="credit-glint absolute -right-0.5 -top-0.5">
                <Sparkle weight="fill" className="h-2 w-2 text-[#D99A38]" />
              </span>
            </span>
            Made by
          </motion.span>

          {/* Brand link: logo + wordmark + descriptor + arrow */}
          <motion.a
            variants={fadeUp}
            href={SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${BRAND} Media & Communication — visit ${SITE_URL.replace("https://", "")}`}
            className="group/link inline-flex items-center gap-2 rounded-lg outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-[#C8832A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6EDDE] sm:gap-2.5"
          >
            <span className="relative flex h-7 w-6 shrink-0 items-center justify-center">
              <Image
                src={resolveWebsiteAsset("company/ame-prime-logo.png")}
                alt=""
                width={207}
                height={255}
                className="h-6 w-auto transition-transform duration-300 ease-out group-hover/link:-rotate-6 group-hover/link:scale-110 sm:h-7"
              />
            </span>

            <span className="relative inline-flex flex-col items-start">
              <span className="overflow-hidden py-0.5">
                <motion.span
                  variants={maskReveal}
                  className="relative block font-display text-sm font-extrabold tracking-tight text-[#0B241B] transition-colors duration-300 group-hover/link:text-[#9A5D12] sm:text-[15px]"
                >
                  {BRAND}
                  <span
                    aria-hidden="true"
                    className="credit-sheen pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/80 to-transparent"
                  />
                </motion.span>
              </span>

              {/* Hairline underline that grows on hover */}
              <span
                aria-hidden="true"
                className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-gradient-to-r from-[#C8832A] via-[#EAA84F] to-transparent transition-transform duration-500 ease-out group-hover/link:scale-x-100"
              />
            </span>

            <span className="text-[11px] font-medium text-[#5A6961] transition-colors duration-300 group-hover/link:text-[#3D4A43] sm:text-xs">
              Media &amp; Communication
            </span>

            {/* Arrow badge — fills and rotates on hover */}
            <span
              aria-hidden="true"
              className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#D8CBB4] bg-white/70 text-[#9A5D12] transition-colors duration-300 group-hover/link:border-[#C8832A] group-hover/link:bg-[#C8832A] group-hover/link:text-white"
            >
              <ArrowUpRight
                weight="bold"
                className="h-3 w-3 transition-transform duration-300 ease-out group-hover/link:rotate-45"
              />
            </span>
          </motion.a>

          {/* Divider dot */}
          <motion.span
            aria-hidden="true"
            variants={fadeUp}
            className="hidden h-1 w-1 rounded-full bg-[#C9B48C] sm:block"
          />

          {/* Phone link */}
          <motion.a
            variants={fadeUp}
            href={PHONE_HREF}
            aria-label={`Call AME PRIME on ${PHONE_DISPLAY}`}
            className="group/phone inline-flex items-center gap-1.5 rounded-lg text-[11px] font-semibold tabular-nums text-[#5A6961] outline-none transition-colors duration-300 hover:text-[#9A5D12] focus-visible:ring-2 focus-visible:ring-[#C8832A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6EDDE] sm:text-xs"
          >
            <PhoneCall
              weight="duotone"
              aria-hidden="true"
              className="h-3.5 w-3.5 text-[#C8832A] transition-transform duration-300 ease-out group-hover/phone:-rotate-12"
            />
            <span>{PHONE_DISPLAY}</span>
          </motion.a>
        </div>

        {/* Right rule */}
        <motion.span
          aria-hidden="true"
          variants={fadeUp}
          className="hidden sm:block h-px w-9 lg:w-14 bg-gradient-to-l from-transparent to-[#CDBA98]"
        />
      </div>
    </motion.div>
  );
}
