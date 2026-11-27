import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { apiRequest } from '../services/api';
import ProductCard from '../components/ProductCard';
import SiteReviewsSection from '../components/SiteReviewsSection';
import { useScrollOffset, parallaxShift } from '../hooks/useParallax';
import { STEP_CATEGORIES } from '../constants/skinOptions';

const API_ORIGIN = 'http://localhost:4000';

const HERO_PROFILES = [
  {
    key: 'oily_acne',
    tab: 'ผิวมัน · เป็นสิวง่าย',
    headline: 'ผิวมัน · เป็นสิวง่าย · งบ ฿1,800',
    fit: 97,
    budget: 1800,
    avoid: 'Fragrance, Alcohol Denat.',
    items: [
      {
        id: 2,
        code: '01',
        step: 'คลีนเซอร์',
        brand: 'Simple',
        name: 'Refreshing Facial Wash Gel',
        price: 229,
        score: 96,
        img: `${API_ORIGIN}/uploads/products/product_02.jpeg`
      },
      {
        id: 7,
        code: '02',
        step: 'เซรั่ม',
        brand: 'MizuMi',
        name: 'B3 Acne Concentrate Serum',
        price: 390,
        score: 98,
        img: `${API_ORIGIN}/uploads/products/product_07.jpeg`
      },
      {
        id: 13,
        code: '03',
        step: 'มอยส์เจอไรเซอร์',
        brand: 'MizuMi',
        name: 'Cica Soothing Moisture Gel',
        price: 518,
        score: 96,
        img: `${API_ORIGIN}/uploads/products/product_13.jpeg`
      },
      {
        id: 19,
        code: '04',
        step: 'กันแดดเช้า',
        brand: 'MizuMi',
        name: 'UV Water Serum SPF50+ PA++++',
        price: 495,
        score: 97,
        img: `${API_ORIGIN}/uploads/products/product_19.jpeg`
      }
    ]
  },
  {
    key: 'sensitive_redness',
    tab: 'ผิวแพ้ง่าย · รอยแดง',
    headline: 'ผิวบอบบางแพ้ง่าย · งบ ฿1,900',
    fit: 98,
    budget: 1900,
    avoid: 'Fragrance, Alcohol Denat., SLS/SLES, Essential Oils',
    items: [
      {
        id: 4,
        code: '01',
        step: 'คลีนเซอร์',
        brand: 'Cetaphil',
        name: 'Gentle Skin Cleanser',
        price: 229,
        score: 98,
        img: `${API_ORIGIN}/uploads/products/product_04.jpeg`
      },
      {
        id: 8,
        code: '02',
        step: 'เซรั่ม',
        brand: 'SKIN1004',
        name: 'Madagascar Centella Ampoule',
        price: 450,
        score: 99,
        img: `${API_ORIGIN}/uploads/products/product_08.jpeg`
      },
      {
        id: 17,
        code: '03',
        step: 'มอยส์เจอไรเซอร์',
        brand: 'La Roche-Posay',
        name: 'Cicaplast Baume B5+',
        price: 499,
        score: 98,
        img: `${API_ORIGIN}/uploads/products/product_17.jpeg`
      },
      {
        id: 19,
        code: '04',
        step: 'กันแดดเช้า',
        brand: 'MizuMi',
        name: 'UV Water Serum SPF50+ PA++++',
        price: 495,
        score: 97,
        img: `${API_ORIGIN}/uploads/products/product_19.jpeg`
      }
    ]
  },
  {
    key: 'dry_barrier',
    tab: 'ผิวแห้ง · เกราะผิวอ่อนแอ',
    headline: 'ผิวแห้งขาดน้ำ · งบ ฿1,600',
    fit: 96,
    budget: 1600,
    avoid: 'Alcohol Denat., SLS/SLES, AHA/BHA',
    items: [
      {
        id: 1,
        code: '01',
        step: 'คลีนเซอร์',
        brand: 'CeraVe',
        name: 'Hydrating Cleanser',
        price: 220,
        score: 97,
        img: `${API_ORIGIN}/uploads/products/product_01.jpeg`
      },
      {
        id: 9,
        code: '02',
        step: 'เซรั่ม',
        brand: 'Hada Labo',
        name: 'Hydrating Lotion (Gokujyun)',
        price: 520,
        score: 95,
        img: `${API_ORIGIN}/uploads/products/product_09.jpeg`
      },
      {
        id: 16,
        code: '03',
        step: 'มอยส์เจอไรเซอร์',
        brand: 'CeraVe',
        name: 'Moisturising Lotion',
        price: 260,
        score: 97,
        img: `${API_ORIGIN}/uploads/products/product_16.jpeg`
      },
      {
        id: 21,
        code: '04',
        step: 'กันแดดเช้า',
        brand: 'SKIN1004',
        name: 'Hyalu-Cica Water-Fit Sun Serum',
        price: 450,
        score: 96,
        img: `${API_ORIGIN}/uploads/products/product_21.jpeg`
      }
    ]
  }
];

const GALLERY_PEDESTALS = [
  {
    id: 1,
    num: '01',
    step: 'ทำความสะอาดโดยไม่ทำลายชั้นไขมัน',
    brand: 'CeraVe',
    name: 'Hydrating Cleanser',
    active: 'Ceramide NP, AP, EOP + Hyaluronic Acid',
    volume: '88 ml',
    price: 220,
    factor: -0.07,
    offsetClass: 'lg:mt-0',
    img: `${API_ORIGIN}/uploads/products/product_01.jpeg`
  },
  {
    id: 8,
    num: '02',
    step: 'ลดรอยแดงและปลอบประโลมผิวระคายเคือง',
    brand: 'SKIN1004',
    name: 'Madagascar Centella Ampoule',
    active: 'Centella Asiatica Extract เข้มข้น',
    volume: '55 ml',
    price: 450,
    factor: 0.06,
    offsetClass: 'lg:mt-14',
    img: `${API_ORIGIN}/uploads/products/product_08.jpeg`
  },
  {
    id: 17,
    num: '03',
    step: 'ฟื้นบำรุงเกราะป้องกันผิวช่วงเช้าและก่อนนอน',
    brand: 'La Roche-Posay',
    name: 'Cicaplast Baume B5+',
    active: 'Panthenol 5% + Madecassoside',
    volume: '40 ml',
    price: 499,
    factor: -0.06,
    offsetClass: 'lg:mt-4',
    img: `${API_ORIGIN}/uploads/products/product_17.jpeg`
  },
  {
    id: 23,
    num: '04',
    step: 'ปกป้องรังสี UV สูตรน้ำคลีนบิวตี้ไม่แสบตา',
    brand: 'Her Hyness',
    name: 'Royal Hya Water Sunscreen SPF50+',
    active: 'Zinc Oxide + Niacinamide + Hyaluron',
    volume: '30 ml',
    price: 690,
    factor: 0.08,
    offsetClass: 'lg:mt-16',
    img: `${API_ORIGIN}/uploads/products/product_23.jpeg`
  }
];

const INCI_COMPARISON_ROWS = [
  {
    id: 2,
    verdict: 'safe',
    verdictLabel: 'ผ่านการคัดกรอง',
    brand: 'Simple',
    name: 'Kind To Skin Refreshing Facial Wash Gel',
    price: 229,
    img: `${API_ORIGIN}/uploads/products/product_02.jpeg`,
    excerpt: 'Aqua, Cocamidopropyl Betaine, Propylene Glycol, Panthenol, Tocopheryl Acetate, Pantolactone',
    reason: 'ไม่มีน้ำหอม ไม่มีแอลกอฮอล์ระเหยไว และไม่มีสารซัลเฟต SLS/SLES'
  },
  {
    id: 5,
    verdict: 'filtered',
    verdictLabel: 'คัดออกเมื่อเลี่ยง SLS และน้ำหอม',
    brand: 'La Roche-Posay',
    name: 'Effaclar Purifying Foaming Gel',
    price: 765,
    img: `${API_ORIGIN}/uploads/products/product_05.jpeg`,
    excerpt: 'Water, Sodium Laureth Sulfate, Peg-8, Coco-Betaine, Zinc Pca, Parfum / Fragrance',
    reason: 'พบ Sodium Laureth Sulfate และ Parfum บนฉลากจริง ระบบแยกออกให้ผู้แพ้ง่ายเห็นชัดเจน'
  },
  {
    id: 24,
    verdict: 'filtered',
    verdictLabel: 'คัดออกเมื่อเลี่ยงแอลกอฮอล์',
    brand: 'Eucerin',
    name: 'Sun Dry Touch Acne Oil Control Face SPF50+',
    price: 999,
    img: `${API_ORIGIN}/uploads/products/product_24.jpeg`,
    excerpt: 'Aqua, Polymethylsilsesquioxane, Alcohol Denat, Homosalate, Butyl Methoxydibenzoylmethane',
    reason: 'คุมมันได้ดีเยี่ยมสำหรับผิวมันทั่วไป แต่มี Alcohol Denat. ลำดับที่ 3 จึงถูกกรองออกหากผู้ใช้แพ้แอลกอฮอล์'
  }
];

export default function HomePage() {
  const [allProducts, setAllProducts] = useState([]);
  const [activeProfileIdx, setActiveProfileIdx] = useState(0);
  const [homeStepFilter, setHomeStepFilter] = useState('all');
  const scrollY = useScrollOffset();

  useEffect(() => {
    apiRequest('/products')
      .then((data) => {
        setAllProducts(data.products || []);
      })
      .catch(() => {});
  }, []);

  const activeProfile = HERO_PROFILES[activeProfileIdx];
  const totalSlipPrice = activeProfile.items.reduce((s, x) => s + x.price, 0);
  const savedSlipAmount = activeProfile.budget - totalSlipPrice;
  const budgetRatio = Math.min(100, Math.round((totalSlipPrice / activeProfile.budget) * 100));

  // Multi-plane GPU parallax shifts
  const heroSceneY = Math.min(scrollY * 0.28, 140);
  const heroSlipY = Math.max(scrollY * -0.08, -44);
  const heroNumeralY = Math.min(scrollY * 0.14, 72);

  const displayedCatalog = allProducts
    .filter((p) => (homeStepFilter === 'all' ? true : p.step_category === homeStepFilter))
    .slice(0, 8);

  return (
    <div className="overflow-x-hidden">
      {/* ==================== PLANE 1: EDITORIAL PARALLAX SCENE HERO ==================== */}
      <section className="relative flex min-h-[86vh] items-center overflow-hidden border-b border-[#1f1b16]/8 bg-[#f7f4ee]">
        {/* Deep Parallax Scene Layer */}
        <div
          aria-hidden="true"
          style={{ transform: `translate3d(0, ${heroSceneY}px, 0) scale(1.06)` }}
          className="pointer-events-none absolute inset-0 origin-top will-change-transform"
        >
          <img
            src="/hero-apothecary.jpg"
            alt=""
            fetchPriority="high"
            width="1600"
            height="900"
            className="h-full w-full object-cover object-right opacity-90"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, #f7f4ee 0%, rgba(247,244,238,0.96) 44%, rgba(247,244,238,0.42) 76%, rgba(247,244,238,0.68) 100%)'
            }}
          />
          <div
            className="absolute inset-x-0 bottom-0 h-36"
            style={{
              background: 'linear-gradient(180deg, rgba(247,244,238,0) 0%, #f7f4ee 100%)'
            }}
          />
        </div>

        {/* Subtle Midground Editorial Index Watermark */}
        <div
          aria-hidden="true"
          style={{
            transform: `translate3d(0, ${heroNumeralY}px, 0)`,
            fontFamily: "'Instrument Serif', Georgia, serif"
          }}
          className="pointer-events-none absolute left-6 top-8 hidden select-none text-[128px] leading-none text-[#1f1b16]/[0.04] lg:block"
        >
          01 — 04
        </div>

        <div className="relative mx-auto w-full max-w-[1440px] px-6 py-16 lg:px-8 lg:py-20">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Calm Space Typography */}
            <div className="animate-enter lg:col-span-7">
              <div className="flex items-center gap-3 font-mono text-[12px] text-[#7b7266]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#285245]" />
                <span>อ้างอิงฉลากส่วนผสม INCI จริงของสกินแคร์ในไทย 24 รายการ</span>
              </div>

              <h1 className="mt-5 max-w-[16ch] text-[38px] font-medium leading-[1.2] tracking-[-0.025em] text-[#1f1b16] sm:text-[54px] lg:text-[60px]">
                คัดกรองสารก่อภูมิแพ้ จัดเซ็ตสกินแคร์ตามงบ
              </h1>

              <p className="mt-6 max-w-[34rem] text-[18px] leading-[29px] text-[#5e554a]">
                หยุดเสี่ยงซื้อสกินแคร์ตามรีวิวแล้วแพ้ ระบบตรวจรายชื่อสารบนฉลากจริง
                ตัดตัวที่มีน้ำหอม แอลกอฮอล์ หรือสารระคายเคืองของคุณออก
                พร้อมคำนวณชุดดูแลผิวเช้า–เย็น 4 ขั้นตอนไม่ให้เกินงบ
              </p>

              {/* Strictly 1 Primary + 1 Secondary Action */}
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link
                  to="/quiz"
                  className="inline-flex h-12 items-center gap-2.5 rounded-[8px] bg-[#285245] px-6 text-[15px] font-medium text-[#fdfbf7] transition-[background-color,transform] duration-150 ease-unslop hover:bg-[#1f4036] active:scale-[0.98]"
                >
                  <span>เริ่มวิเคราะห์ผิวและงบประมาณ</span>
                  <ArrowRight size={16} strokeWidth={1.5} />
                </Link>

                <Link
                  to="/catalog"
                  className="inline-flex h-12 items-center rounded-[8px] border border-[#1f1b16]/10 bg-[#fdfbf7]/90 px-5 text-[15px] font-medium text-[#1f1b16] backdrop-blur-xs transition-colors duration-150 ease-unslop hover:bg-[#efe9df]"
                >
                  สำรวจแคตตาล็อก 24 รายการ
                </Link>
              </div>
            </div>

            {/* Right Interactive Moment: Live Formulation Slip with Counter-Parallax */}
            <div
              style={{ transform: `translate3d(0, ${heroSlipY}px, 0)` }}
              className="will-change-transform lg:col-span-5"
            >
              <div className="rounded-[16px] border border-[#1f1b16]/10 bg-[#fdfbf7]/95 p-6 shadow-[0_12px_36px_rgba(31,27,22,0.08)] backdrop-blur-md">
                {/* Interactive Skin Profile Switcher */}
                <div className="flex flex-wrap gap-1.5 border-b border-[#1f1b16]/8 pb-4">
                  {HERO_PROFILES.map((prof, idx) => (
                    <button
                      type="button"
                      key={prof.key}
                      onClick={() => setActiveProfileIdx(idx)}
                      className={`h-8 rounded-[6px] px-2.5 text-[12px] transition-colors duration-150 ease-unslop ${
                        activeProfileIdx === idx
                          ? 'bg-[#1f1b16] font-medium text-[#fdfbf7]'
                          : 'bg-[#efe9df]/70 text-[#5e554a] hover:text-[#1f1b16]'
                      }`}
                    >
                      {prof.tab}
                    </button>
                  ))}
                </div>

                <div className="mt-4 flex items-baseline justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] text-[#7b7266]">ใบสรุปสูตรเฉพาะบุคคล</p>
                    <h2 className="mt-0.5 text-[15px] font-medium text-[#1f1b16]">
                      {activeProfile.headline}
                    </h2>
                  </div>
                  <span className="font-mono text-[15px] font-medium tabular-nums text-[#285245]">
                    {activeProfile.fit}%
                  </span>
                </div>

                {/* Excluded Allergens */}
                <div className="mt-3 flex items-center gap-2 rounded-[8px] bg-[#efe9df]/75 px-3 py-2 text-[12px]">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#dc2626]" />
                  <span className="shrink-0 text-[#5e554a]">คัดออก:</span>
                  <span className="truncate font-mono text-[#1f1b16]">{activeProfile.avoid}</span>
                </div>

                {/* 4 Real Bottles */}
                <div className="mt-3 divide-y divide-[#1f1b16]/8">
                  {activeProfile.items.map((item) => (
                    <Link
                      key={item.id}
                      to={`/products/${item.id}`}
                      className="flex items-center justify-between gap-3 py-2.5 transition-colors duration-150 hover:bg-[#efe9df]/40"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="w-5 shrink-0 font-mono text-[12px] tabular-nums text-[#7b7266]">
                          {item.code}
                        </span>
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[6px] border border-[#1f1b16]/8 bg-white p-1">
                          <img
                            src={item.img}
                            alt={item.name}
                            className="h-full w-full object-contain"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] text-[#7b7266]">
                            {item.brand} · {item.step}
                          </p>
                          <p className="truncate text-[13px] font-medium text-[#1f1b16]">
                            {item.name}
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        <span className="block font-mono text-[13px] font-medium tabular-nums text-[#1f1b16]">
                          ฿{item.price.toLocaleString()}
                        </span>
                        <span className="font-mono text-[11px] tabular-nums text-[#285245]">
                          {item.score}%
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>

                {/* Budget Calculation Bar */}
                <div className="mt-3 rounded-[10px] bg-[#1f1b16] p-4 text-[#efe9de]">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[12px] text-[#aaa398]">ราคารวมครบ 4 ขั้นตอน</span>
                    <span className="font-mono text-[16px] font-medium tabular-nums text-[#efe9de]">
                      ฿{totalSlipPrice.toLocaleString()}{' '}
                      <span className="text-[12px] text-[#8a847a]">
                        / ฿{activeProfile.budget.toLocaleString()}
                      </span>
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#efe9de]/15">
                    <div
                      style={{ width: `${budgetRatio}%` }}
                      className="h-full rounded-full bg-[#4cc38a] transition-[transform,opacity] duration-300 ease-unslop"
                    />
                  </div>
                  <p className="mt-2 text-[12px] text-[#aaa398]">
                    ประหยัดงบได้ ฿{savedSlipAmount.toLocaleString()} และปลอดสารแพ้ทุกขั้นตอน
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== PLANE 2: WARM DARK APOTHECARY PARALLAX GALLERY ==================== */}
      <section className="relative overflow-hidden bg-[#161513] py-24 text-[#efe9de] lg:py-28">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-xl">
              <p className="font-mono text-[12px] text-[#8a847a]">
                โครงสร้างการดูแลผิว 4 ขั้นตอนหลัก
              </p>
              <h2 className="mt-2 text-[30px] font-medium leading-[1.26] tracking-[-0.02em] text-[#efe9de] sm:text-[40px]">
                ครบขั้นตอนที่ผิวต้องการ โดยไม่ต้องซื้อซ้ำซ้อน
              </h2>
            </div>
            <p className="max-w-md text-[14px] leading-6 text-[#aaa398]">
              ระบบคำนวณสัดส่วนงบประมาณระหว่างคลีนเซอร์ เซรั่ม มอยส์เจอไรเซอร์ และครีมกันแดด
              เพื่อให้ทุกบาทลงไปที่สารออกฤทธิ์ที่ตรงกับปัญหาผิวจริง
            </p>
          </div>

          {/* 4 Staggered Parallax Bottle Pedestals (Gallery Focus + Mouse Spotlight + 3D Tilt + Bottle Levitation) */}
          <div className="group/gallery mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {GALLERY_PEDESTALS.map((item) => {
              const yOffset = parallaxShift(scrollY, 820, item.factor, 44);

              const handlePedestalMove = (e) => {
                if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
                const el = e.currentTarget;
                const rect = el.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const rx = ((rect.height / 2 - y) / (rect.height / 2)) * 4;
                const ry = ((x - rect.width / 2) / (rect.width / 2)) * 4;
                el.style.setProperty('--mx', `${x}px`);
                el.style.setProperty('--my', `${y}px`);
                el.style.setProperty(
                  '--tilt',
                  `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-6px)`
                );
              };

              const handlePedestalLeave = (e) => {
                const el = e.currentTarget;
                el.style.setProperty('--tilt', 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)');
              };

              return (
                <div
                  key={item.id}
                  style={{ transform: `translate3d(0, ${yOffset}px, 0)` }}
                  className={`will-change-transform ${item.offsetClass}`}
                >
                  <Link
                    to={`/products/${item.id}`}
                    onMouseMove={handlePedestalMove}
                    onMouseLeave={handlePedestalLeave}
                    style={{ transform: 'var(--tilt, none)' }}
                    className="group relative flex h-full flex-col justify-between overflow-hidden rounded-[14px] border border-[#efe9de]/10 bg-[#1c1a18] p-5 transition-[transform,opacity,border-color,box-shadow] duration-300 ease-unslop hover:!opacity-100 hover:border-[#efe9de]/32 hover:shadow-[0_24px_48px_-16px_rgba(0,0,0,0.7)] group-hover/gallery:opacity-60"
                  >
                    {/* Cursor-tracking Studio Spotlight */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                      style={{
                        background:
                          'radial-gradient(320px circle at var(--mx, 50%) var(--my, 40%), rgba(239, 233, 222, 0.13), transparent 68%)'
                      }}
                    />

                    <div className="relative z-10">
                      <div className="flex items-baseline justify-between">
                        <span
                          style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
                          className="text-[34px] leading-none text-[#efe9de] transition-colors duration-200 group-hover:text-white"
                        >
                          {item.num}
                        </span>
                        <span className="font-mono text-[12px] tabular-nums text-[#8a847a]">
                          {item.volume}
                        </span>
                      </div>
                      <p className="mt-2 text-[13px] text-[#aaa398]">{item.step}</p>

                      {/* Studio White Pedestal with Levitating Bottle Zoom */}
                      <div className="relative mt-5 flex h-52 items-center justify-center overflow-hidden rounded-[8px] bg-white p-5">
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 ease-unslop group-hover:opacity-100"
                          style={{
                            background:
                              'radial-gradient(circle at 50% 65%, rgba(40, 82, 69, 0.11) 0%, rgba(239, 233, 223, 0.28) 48%, transparent 74%)'
                          }}
                        />
                        <img
                          src={item.img}
                          alt={`${item.brand} ${item.name}`}
                          className="relative z-10 h-full w-full object-contain will-change-transform transition-[transform,filter] duration-500 ease-unslop motion-safe:group-hover:-translate-y-1.5 motion-safe:group-hover:scale-[1.12] group-hover:drop-shadow-[0_16px_22px_rgba(22,21,19,0.22)]"
                        />
                      </div>

                      <div className="mt-4">
                        <p className="text-[12px] text-[#8a847a]">{item.brand}</p>
                        <h3 className="mt-0.5 text-[16px] font-medium text-[#efe9de] transition-colors duration-200 group-hover:text-white">
                          {item.name}
                        </h3>
                        <p className="mt-2 font-mono text-[11px] leading-4 text-[#aaa398]">
                          {item.active}
                        </p>
                      </div>
                    </div>

                    <div className="relative z-10 mt-5 flex items-center justify-between border-t border-[#efe9de]/8 pt-3">
                      <span className="font-mono text-[17px] font-medium tabular-nums text-[#efe9de]">
                        ฿{item.price.toLocaleString()}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[12px] text-[#aaa398] transition-colors duration-200 group-hover:text-white">
                        <span>ดูฉลากจริง</span>
                        <ArrowUpRight
                          size={14}
                          strokeWidth={1.6}
                          className="transition-transform duration-200 ease-unslop motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                        />
                      </span>
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== PLANE 3: STICKY SPLIT — REAL INCI LABEL VERIFICATION ==================== */}
      <section className="mx-auto max-w-[1440px] px-6 py-24 lg:px-8">
        <div className="grid items-start gap-12 lg:grid-cols-12">
          {/* Left Sticky Column */}
          <div className="lg:sticky lg:top-24 lg:col-span-5">
            <p className="font-mono text-[12px] text-[#7b7266]">ความโปร่งใสของข้อมูลส่วนผสม</p>
            <h2 className="mt-2 text-[30px] font-medium leading-[1.26] tracking-[-0.02em] text-[#1f1b16] sm:text-[38px]">
              ตรวจจากรายชื่อสารบนกล่องจริง ไม่ใช่คำโฆษณาหน้าขวด
            </h2>
            <p className="mt-4 text-[15px] leading-6 text-[#5e554a]">
              ผลิตภัณฑ์หลายชิ้นระบุว่าอ่อนโยนแต่ยังมีน้ำหอมหรือแอลกอฮอล์ในลำดับต้นๆ
              ระบบของเราดึงรายชื่อ INCI จริงมาเทียบกับรายการสารที่คุณแพ้โดยตรง
            </p>

            <div className="mt-8 divide-y divide-[#1f1b16]/8 border-t border-[#1f1b16]/8">
              {[
                {
                  num: '01',
                  title: 'คัดกรองสารระคายเคือง 8 กลุ่มหลัก',
                  desc: 'ครอบคลุม Fragrance, Alcohol Denat., Parabens, SLS/SLES, Essential Oils, ซิลิโคน และกรดผลัดเซลล์ผิว AHA/BHA'
                },
                {
                  num: '02',
                  title: 'แสดงเหตุผลการคัดออกอย่างชัดเจน',
                  desc: 'ทุกครั้งที่ระบบตัดสินค้าออก จะระบุชื่อสารก่อภูมิแพ้ที่ตรวจพบบนฉลากเพื่อให้คุณตัดสินใจได้อย่างมั่นใจ'
                },
                {
                  num: '03',
                  title: 'เชื่อมต่อไปยังร้านค้าทางการในไทย',
                  desc: 'ตรวจสอบราคาจำหน่ายจริงและขนาดบรรจุอ้างอิงจาก Watsons และ Konvy ได้ทันทีจากหน้ารายละเอียดสินค้า'
                }
              ].map((row) => (
                <div key={row.num} className="flex gap-4 py-5">
                  <span
                    style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
                    className="w-7 shrink-0 text-[28px] leading-none text-[#285245]"
                  >
                    {row.num}
                  </span>
                  <div>
                    <h3 className="text-[15px] font-medium text-[#1f1b16]">{row.title}</h3>
                    <p className="mt-1 text-[13px] leading-5 text-[#5e554a]">{row.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Parallax Label Inspection Stack */}
          <div
            style={{ transform: `translate3d(0, ${parallaxShift(scrollY, 1650, -0.05, 32)}px, 0)` }}
            className="space-y-4 will-change-transform lg:col-span-7"
          >
            {INCI_COMPARISON_ROWS.map((row) => (
              <Link
                key={row.id}
                to={`/products/${row.id}`}
                className="block rounded-[14px] border border-[#1f1b16]/8 bg-[#fdfbf7] p-6 transition-colors duration-150 hover:border-[#1f1b16]/20"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[13px] text-[#7b7266]">{row.brand}</span>
                  <span className="inline-flex items-center gap-2 rounded-[6px] bg-[#efe9df] px-2.5 py-1 text-[12px]">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        row.verdict === 'safe' ? 'bg-[#16a34a]' : 'bg-[#dc2626]'
                      }`}
                    />
                    <span
                      className={
                        row.verdict === 'safe' ? 'text-[#1f1b16]' : 'font-medium text-[#b91c1c]'
                      }
                    >
                      {row.verdictLabel}
                    </span>
                  </span>
                </div>

                <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-center">
                  <div className="flex h-28 w-24 shrink-0 items-center justify-center rounded-[8px] border border-[#1f1b16]/8 bg-white p-2">
                    <img src={row.img} alt={row.name} className="h-full w-full object-contain" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-[17px] font-medium text-[#1f1b16]">{row.name}</h3>
                      <span className="shrink-0 font-mono text-[16px] font-medium tabular-nums text-[#1f1b16]">
                        ฿{row.price.toLocaleString()}
                      </span>
                    </div>

                    <div className="mt-2 rounded-[8px] border border-[#1f1b16]/8 bg-[#f7f4ee] px-3 py-2 font-mono text-[11px] leading-5 text-[#5e554a]">
                      INCI: {row.excerpt}...
                    </div>

                    <p className="mt-2 text-[13px] text-[#5e554a]">{row.reason}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== PLANE 4: INTERACTIVE 24-PRODUCT CATALOG PREVIEW ==================== */}
      <section className="mx-auto max-w-[1440px] border-t border-[#1f1b16]/8 px-6 pt-20 pb-8 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[12px] text-[#7b7266]">แคตตาล็อกสกินแคร์จริงทั้ง 24 รายการ</p>
            <h2 className="mt-1 text-[28px] font-medium leading-[1.15] text-[#1f1b16] sm:text-[34px]">
              สำรวจผลิตภัณฑ์ตามขั้นตอนการดูแลผิว
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setHomeStepFilter('all')}
              className={`h-9 rounded-[8px] px-3.5 text-[13px] transition-colors duration-150 ${
                homeStepFilter === 'all'
                  ? 'bg-[#285245] font-medium text-[#fdfbf7]'
                  : 'border border-[#1f1b16]/8 bg-[#fdfbf7] text-[#5e554a] hover:text-[#1f1b16]'
              }`}
            >
              ทั้งหมด
            </button>
            {STEP_CATEGORIES.map((sc) => (
              <button
                type="button"
                key={sc.value}
                onClick={() => setHomeStepFilter(sc.value)}
                className={`h-9 rounded-[8px] px-3.5 text-[13px] transition-colors duration-150 ${
                  homeStepFilter === sc.value
                    ? 'bg-[#285245] font-medium text-[#fdfbf7]'
                    : 'border border-[#1f1b16]/8 bg-[#fdfbf7] text-[#5e554a] hover:text-[#1f1b16]'
                }`}
              >
                {sc.code} {sc.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {displayedCatalog.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <Link
            to="/catalog"
            className="inline-flex h-11 items-center gap-2 rounded-[8px] border border-[#1f1b16]/10 bg-[#fdfbf7] px-6 text-[14px] font-medium text-[#1f1b16] transition-colors duration-150 hover:bg-[#efe9df]"
          >
            <span>เปิดหน้าค้นหาและกรองสกินแคร์ทั้งหมด ({allProducts.length || 24} รายการ)</span>
            <ArrowRight size={16} strokeWidth={1.5} />
          </Link>
        </div>
      </section>

      {/* ==================== PLANE 5: WEBSITE REVIEWS (LOOPING WALL) ==================== */}
      <SiteReviewsSection />
    </div>
  );
}
