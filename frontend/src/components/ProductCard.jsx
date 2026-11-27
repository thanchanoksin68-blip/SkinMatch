import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import ProductBottleArt from './ProductBottleArt';
import { getStepMeta, getSkinTypeLabel } from '../constants/skinOptions';

export default function ProductCard({ product, showMatch = false }) {
  const stepMeta = getStepMeta(product.step_category);
  const hasAllergenAlert = product.is_allergen_safe === false;

  return (
    <article
      className={`group flex flex-col justify-between rounded-[12px] border bg-[#fdfbf7] p-5 transition-[transform,border-color,box-shadow] duration-300 ease-unslop motion-safe:hover:-translate-y-1 hover:shadow-[0_16px_34px_-14px_rgba(31,27,22,0.14),0_2px_6px_rgba(31,27,22,0.04)] ${
        hasAllergenAlert
          ? 'border-[#dc2626]/25 hover:border-[#dc2626]/50'
          : 'border-[#1f1b16]/8 hover:border-[#285245]/30'
      }`}
    >
      <div>
        {/* Signature Row: Mono Step Index + Tabular Score/Rating */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[12px] tabular-nums text-[#7b7266]">
              {stepMeta.code}
            </span>
            <span className="text-[12px] text-[#5e554a]">{stepMeta.label}</span>
          </div>

          {(showMatch || product.match_score !== null) && product.match_score ? (
            <span
              className={`font-mono text-[12px] font-medium tabular-nums ${
                hasAllergenAlert ? 'text-[#dc2626]' : 'text-[#285245]'
              }`}
            >
              {product.match_score}%
            </span>
          ) : (
            <span className="font-mono text-[12px] tabular-nums text-[#7b7266]">
              ★ {Number(product.avg_rating || 4.8).toFixed(1)}
            </span>
          )}
        </div>

        {/* Real Studio Bottle Photo (nested radius: 12 - 4 = 8px) */}
        <Link to={`/products/${product.id}`} className="block">
          <ProductBottleArt
            product={product}
            showQuickPeek
            hasAllergenAlert={hasAllergenAlert}
          />
        </Link>

        {/* Signature INCI Safety Status Dot */}
        <div className="mt-3 flex items-start gap-2">
          <span
            className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
              hasAllergenAlert ? 'bg-[#dc2626]' : 'bg-[#16a34a]'
            }`}
          />
          <p
            className={`text-[12px] leading-4 ${
              hasAllergenAlert ? 'text-[#b91c1c]' : 'text-[#5e554a]'
            }`}
          >
            {hasAllergenAlert
              ? `มีสารที่คุณเลี่ยง: ${product.matched_allergens?.map((a) => a.name_th).join(', ')}`
              : 'ปลอดสารก่อภูมิแพ้ตามโปรไฟล์'}
          </p>
        </div>

        {/* Brand & Product Name (Sentence case, weights 400-500) */}
        <div className="mt-3">
          <p className="text-[12px] text-[#7b7266]">{product.brand}</p>
          <Link
            to={`/products/${product.id}`}
            className="mt-1 line-clamp-1 block text-[15px] font-medium leading-5 text-[#1f1b16] transition-colors duration-150 group-hover:text-[#285245]"
          >
            {product.name}
          </Link>
          <p className="mt-1 line-clamp-2 text-[13px] leading-5 text-[#5e554a]">
            {product.texture || product.description}
          </p>
        </div>

        {/* Key INCI Tags */}
        <div className="mt-3 flex flex-wrap gap-1">
          {(product.ingredients || []).slice(0, 3).map((ing) => (
            <span
              key={ing.id}
              className={`rounded-[6px] px-2 py-1 text-[11px] leading-none ${
                ing.is_common_allergen
                  ? 'bg-[#dc2626]/8 text-[#b91c1c]'
                  : 'bg-[#efe9df] text-[#5e554a]'
              }`}
            >
              {ing.name_th}
            </span>
          ))}
        </div>
      </div>

      {/* Footer Price & Detail Link */}
      <div className="mt-4 flex items-end justify-between border-t border-[#1f1b16]/8 pt-3">
        <div>
          <span className="block text-[12px] text-[#7b7266]">
            {(product.suitable_skin_types || []).slice(0, 2).map(getSkinTypeLabel).join(' · ')}
          </span>
          <span className="mt-0.5 block font-mono text-[18px] font-medium tabular-nums text-[#1f1b16]">
            ฿{Number(product.price).toLocaleString()}
          </span>
        </div>

        <Link
          to={`/products/${product.id}`}
          className="inline-flex h-8 items-center gap-1 rounded-[8px] border border-[#1f1b16]/8 bg-[#efe9df]/60 px-3 text-[13px] text-[#1f1b16] transition-[background-color,border-color,color] duration-200 ease-unslop group-hover:border-[#285245] group-hover:bg-[#285245] group-hover:text-[#fdfbf7]"
        >
          <span>ฉลาก INCI</span>
          <ArrowUpRight
            size={16}
            strokeWidth={1.5}
            className="transition-transform duration-200 ease-unslop motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
          />
        </Link>
      </div>
    </article>
  );
}
