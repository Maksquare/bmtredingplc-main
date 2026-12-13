"use client";

import React, { useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type Variants,
} from "framer-motion";
import { ArrowUpRight } from "@phosphor-icons/react";

const BRAND = "AME PRIME";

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

        <div className="flex flex-col items-center gap-y-1.5 gap-x-3.5 px-5 sm:flex-row sm:px-4">
          {/* "Made by" label with a slow breathing beacon */}
          <motion.span
            variants={fadeUp}
            className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#7A867D]"
          >
            <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
              <span className="credit-pulse absolute inline-flex h-full w-full rounded-full bg-[#C8832A]/60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#C8832A]" />
            </span>
            Made by
          </motion.span>

          {/* Brand + descriptor */}
          <span className="flex items-center gap-2.5">
            <span className="relative inline-flex flex-col items-start">
              <span className="overflow-hidden py-0.5">
                <motion.span
                  variants={maskReveal}
                  className="relative block font-display text-sm font-extrabold tracking-tight text-[#0B241B] sm:text-[15px]"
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
                className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-gradient-to-r from-[#C8832A] via-[#EAA84F] to-transparent transition-transform duration-500 ease-out group-hover:scale-x-100"
              />
            </span>

            <motion.span
              variants={fadeUp}
              className="text-[11px] font-medium text-[#5A6961] sm:text-xs"
            >
              Media &amp; Communication
            </motion.span>
          </span>

          {/* Arrow badge — lifts and rotates on hover */}
          <motion.span
            variants={fadeUp}
            className="relative flex h-6 w-6 items-center justify-center rounded-full border border-[#D8CBB4] bg-white/70 text-[#9A5D12] transition-colors duration-300 group-hover:border-[#C8832A] group-hover:bg-[#C8832A] group-hover:text-white"
          >
            <ArrowUpRight
              weight="bold"
              aria-hidden="true"
              className="h-3 w-3 transition-transform duration-300 ease-out group-hover:rotate-45"
            />
          </motion.span>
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
