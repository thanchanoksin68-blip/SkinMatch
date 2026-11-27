import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { apiRequest } from '../services/api';
import ProductCard from '../components/ProductCard';
import { SKIN_TYPES, STEP_CATEGORIES } from '../constants/skinOptions';
import { useAuth } from '../context/AuthContext';

export default function CatalogPage() {
  const { role } = useAuth();
  const [products, setProducts] = useState([]);
  const [personalized, setPersonalized] = useState(false);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [step, setStep] = useState('all');
  const [skinType, setSkinType] = useState('all');
  const [maxPrice, setMaxPrice] = useState('');
  const [safeOnly, setSafeOnly] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (step !== 'all') params.set('step', step);
      if (skinType !== 'all') params.set('skinType', skinType);
      if (maxPrice) params.set('maxPrice', maxPrice);
      if (search.trim()) params.set('search', search.trim());
      if (safeOnly) params.set('safeOnly', 'true');

      const data = await apiRequest(`/products?${params.toString()}`);
      setProducts(data.products || []);
      setPersonalized(Boolean(data.personalized));
    } catch (_err) {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, skinType, maxPrice, safeOnly, role]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  return (
    <div className="mx-auto max-w-[1440px] px-6 py-10 lg:px-8">
      <div className="mb-8">
        <p className="font-mono text-[12px] text-[#7b7266]">ฐานข้อมูลผลิตภัณฑ์ในไทย</p>
        <h1 className="mt-1 text-[28px] font-medium leading-[1.15] text-[#1f1b16] sm:text-[34px]">
          แคตตาล็อกสกินแคร์และตรวจสอบส่วนผสม INCI
        </h1>
        <p className="mt-2 text-[14px] text-[#5e554a]">
          ค้นหาจากชื่อแบรนด์ ชื่อผลิตภัณฑ์ หรือรายชื่อสารบนฉลากจริงทั้ง 24 รายการ
        </p>
      </div>

      {/* Filter Bar (Outer radius 12px, padding 16px -> inner controls radius 8px, uniform h-10 = 40px) */}
      <form
        onSubmit={handleSearchSubmit}
        className="mb-8 rounded-[12px] border border-[#1f1b16]/8 bg-[#fdfbf7] p-4"
      >
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search
              size={16}
              strokeWidth={1.5}
              className="pointer-events-none absolute left-3 top-3 text-[#7b7266]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาแบรนด์ ชื่อสินค้า หรือสาร INCI"
              className="h-10 w-full rounded-[8px] border border-[#1f1b16]/8 bg-[#f7f4ee] pl-9 pr-3 text-[13px] text-[#1f1b16] placeholder-[#7b7266] focus:border-[#285245] focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={step}
              onChange={(e) => setStep(e.target.value)}
              className="h-10 w-full rounded-[8px] border border-[#1f1b16]/8 bg-[#f7f4ee] px-3 text-[13px] text-[#1f1b16] focus:border-[#285245] focus:outline-none"
            >
              <option value="all">ทุกขั้นตอนการบำรุง</option>
              {STEP_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.code} · {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={skinType}
              onChange={(e) => setSkinType(e.target.value)}
              className="h-10 w-full rounded-[8px] border border-[#1f1b16]/8 bg-[#f7f4ee] px-3 text-[13px] text-[#1f1b16] focus:border-[#285245] focus:outline-none"
            >
              <option value="all">ทุกสภาพผิว</option>
              {SKIN_TYPES.map((st) => (
                <option key={st.value} value={st.value}>
                  {st.short}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="h-10 w-full rounded-[8px] border border-[#1f1b16]/8 bg-[#f7f4ee] px-3 text-[13px] text-[#1f1b16] focus:border-[#285245] focus:outline-none"
            >
              <option value="">ทุกระดับราคา</option>
              <option value="300">ไม่เกิน ฿300</option>
              <option value="500">ไม่เกิน ฿500</option>
              <option value="800">ไม่เกิน ฿800</option>
            </select>
          </div>

          <div className="md:col-span-1">
            <button
              type="submit"
              className="h-10 w-full rounded-[8px] bg-[#285245] text-[13px] font-medium text-[#fdfbf7] transition-colors duration-150 hover:bg-[#1f4036]"
            >
              ค้นหา
            </button>
          </div>
        </div>

        {personalized && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#1f1b16]/8 pt-3">
            <span className="inline-flex items-center gap-2 text-[12px] text-[#5e554a]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#16a34a]" />
              ซิงก์กับโปรไฟล์ผิวและรายการสารก่อภูมิแพ้ของคุณแล้ว
            </span>
            <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-[#1f1b16]">
              <input
                type="checkbox"
                checked={safeOnly}
                onChange={(e) => setSafeOnly(e.target.checked)}
                className="accent-[#285245]"
              />
              ซ่อนผลิตภัณฑ์ที่มีสารที่ฉันแพ้
            </label>
          </div>
        )}
      </form>

      {/* Results Grid */}
      {loading ? (
        <div className="py-16 text-center text-[14px] text-[#7b7266]">กำลังโหลดข้อมูลผลิตภัณฑ์</div>
      ) : products.length === 0 ? (
        <div className="rounded-[12px] border border-[#1f1b16]/8 bg-[#fdfbf7] p-12 text-center">
          <p className="text-[15px] font-medium text-[#1f1b16]">ไม่พบสกินแคร์ที่ตรงกับเงื่อนไข</p>
          <p className="mt-1 text-[13px] text-[#5e554a]">ลองปรับช่วงราคาหรือล้างคำค้นหา</p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
