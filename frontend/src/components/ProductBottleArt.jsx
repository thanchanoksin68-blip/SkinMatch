import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { getStepMeta } from '../constants/skinOptions';

/**
 * Renders real studio skincare bottle photography stored on Backend (/uploads/products/...)
 * with smooth studio zoom/levitation hover, optional Quick-Peek INCI reveal,
 * and clean fallback vessel silhouette if an image URL is unreachable.
 */
export default function ProductBottleArt({
  product,
  compact = false,
  large = false,
  showQuickPeek = false,
  hasAllergenAlert = false
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const stepMeta = getStepMeta(product?.step_category || 'serum');

  const sizeClass = compact
    ? 'h-20 w-16 shrink-0 rounded-[6px] p-1'
    : large
    ? 'h-72 w-full rounded-[10px] p-6'
    : 'h-48 w-full rounded-[8px] p-4';

  const imgHoverClass = compact
    ? 'transition-transform duration-300 ease-unslop motion-safe:group-hover:scale-[1.08]'
    : large
    ? 'transition-[transform,filter] duration-500 ease-unslop motion-safe:group-hover/bottle:scale-[1.08] motion-safe:group-hover/bottle:-translate-y-1 group-hover/bottle:drop-shadow-[0_18px_24px_rgba(31,27,22,0.16)]'
    : 'transition-[transform,filter] duration-500 ease-unslop motion-safe:group-hover:scale-[1.1] motion-safe:group-hover:-translate-y-1.5 group-hover:drop-shadow-[0_14px_18px_rgba(31,27,22,0.16)]';

  const normalizedImageUrl = product?.image_url
    ? String(product.image_url).replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/uploads\/)/i, '$3')
    : '';

  if (normalizedImageUrl && !imgFailed) {
    return (
      <div
        className={`group/bottle relative flex items-center justify-center overflow-hidden border border-[#1f1b16]/8 bg-white transition-[border-color] duration-300 ease-unslop group-hover:border-[#1f1b16]/16 ${sizeClass}`}
      >
        {/* Subtle studio pedestal glow on hover */}
        {!compact && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 ease-unslop group-hover:opacity-100 group-hover/bottle:opacity-100"
            style={{
              background:
                'radial-gradient(circle at 50% 62%, rgba(40, 82, 69, 0.09) 0%, rgba(239, 233, 223, 0.25) 45%, transparent 72%)'
            }}
          />
        )}

        <img
          src={normalizedImageUrl}
          alt={`${product.brand} ${product.name}`}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className={`relative z-10 h-full w-full object-contain will-change-transform ${imgHoverClass}`}
        />

        {!compact && product?.volume_ml && (
          <span
            className={`pointer-events-none absolute bottom-2 right-2.5 z-10 font-mono text-[11px] tabular-nums text-[#7b7266] transition-opacity duration-200 ${
              showQuickPeek ? 'group-hover:opacity-0' : ''
            }`}
          >
            {product.volume_ml} ml
          </span>
        )}

        {/* Quick-Peek INCI Pill (slides up gently on card hover) */}
        {showQuickPeek && !compact && !large && (
          <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 z-20 flex justify-center">
            <span
              className={`inline-flex translate-y-2 items-center gap-1 rounded-full px-3 py-1 text-[11px] font-medium opacity-0 shadow-[0_6px_16px_rgba(0,0,0,0.14)] backdrop-blur-md transition-[transform,opacity] duration-300 ease-unslop motion-safe:group-hover:translate-y-0 group-hover:opacity-100 ${
                hasAllergenAlert
                  ? 'bg-[#b91c1c]/90 text-white'
                  : 'bg-[#1f1b16]/85 text-[#fdfbf7]'
              }`}
            >
              <span>{hasAllergenAlert ? 'พบสารที่เลี่ยง · ดูฉลาก' : 'ส่องฉลาก Full INCI'}</span>
              <ArrowUpRight size={12} strokeWidth={1.8} />
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden border border-[#1f1b16]/8 bg-[#efe9df]/60 ${sizeClass}`}
    >
      <svg
        viewBox="0 0 80 112"
        className={`transition-transform duration-300 ease-unslop motion-safe:group-hover:scale-[1.07] ${
          compact ? 'h-14 w-10' : 'h-32 w-24'
        }`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="31" y="10" width="18" height="12" rx="3" fill="#5e554a" />
        <rect
          x="20"
          y="22"
          width="40"
          height="78"
          rx="8"
          fill="#fdfbf7"
          stroke="#1f1b16"
          strokeOpacity="0.18"
          strokeWidth="1.5"
        />
        <rect x="26" y="40" width="28" height="36" rx="3" fill="#efe9df" />
      </svg>
      {!compact && (
        <span className="mt-2 font-mono text-[11px] text-[#7b7266]">{stepMeta.code}</span>
      )}
    </div>
  );
}
