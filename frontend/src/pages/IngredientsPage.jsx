import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { apiRequest } from '../services/api';

export default function IngredientsPage() {
  const [ingredients, setIngredients] = useState([]);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    apiRequest('/ingredients')
      .then((data) => setIngredients(data.ingredients || []))
      .catch(() => {});
  }, []);

  const filtered = ingredients.filter((ing) => {
    const matchText =
      ing.name_inci.toLowerCase().includes(search.toLowerCase()) ||
      ing.name_th.toLowerCase().includes(search.toLowerCase()) ||
      (ing.benefits_desc || '').toLowerCase().includes(search.toLowerCase());
    if (!matchText) return false;
    if (filterType === 'allergen') return ing.is_common_allergen;
    if (filterType === 'safe') return !ing.is_common_allergen;
    return true;
  });

  return (
    <div className="mx-auto max-w-[1440px] px-6 py-10 lg:px-8">
      <div className="mb-8">
        <p className="font-mono text-[12px] text-[#7b7266]">มาตรฐานสากล INCI</p>
        <h1 className="mt-1 text-[28px] font-medium leading-[1.15] text-[#1f1b16] sm:text-[34px]">
          พจนานุกรมส่วนผสมสกินแคร์และสารก่อภูมิแพ้
        </h1>
        <p className="mt-2 text-[14px] text-[#5e554a]">
          ตรวจสอบชื่อสากลบนฉลาก (INCI name) เพื่อแยกแยะสารออกฤทธิ์บำรุงผิวและสารที่มักกระตุ้นอาการระคายเคือง
        </p>
      </div>

      {/* Filter Bar */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#1f1b16]/8 bg-[#fdfbf7] p-4">
        <div className="relative min-w-[240px] flex-1">
          <Search
            size={16}
            strokeWidth={1.5}
            className="pointer-events-none absolute left-3 top-3 text-[#7b7266]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหาชื่อภาษาไทยหรือ INCI"
            className="h-10 w-full rounded-[8px] border border-[#1f1b16]/8 bg-[#f7f4ee] pl-9 pr-3 text-[13px] text-[#1f1b16] placeholder-[#7b7266] focus:border-[#285245] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: 'ทั้งหมด' },
            { id: 'allergen', label: 'สารเฝ้าระวังการแพ้' },
            { id: 'safe', label: 'สารบำรุงและเสริมชั้นผิว' }
          ].map((btn) => (
            <button
              type="button"
              key={btn.id}
              onClick={() => setFilterType(btn.id)}
              className={`h-10 rounded-[8px] px-4 text-[13px] transition-colors duration-150 ease-unslop ${
                filterType === btn.id
                  ? 'bg-[#285245] font-medium text-[#fdfbf7]'
                  : 'border border-[#1f1b16]/8 bg-[#f7f4ee] text-[#5e554a] hover:text-[#1f1b16]'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((ing, idx) => (
          <div
            key={ing.id}
            className="rounded-[12px] border border-[#1f1b16]/8 bg-[#fdfbf7] p-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="w-6 shrink-0 pt-0.5 font-mono text-[12px] tabular-nums text-[#7b7266]">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="text-[15px] font-medium text-[#1f1b16]">{ing.name_th}</h3>
                  <p className="mt-0.5 font-mono text-[12px] text-[#7b7266]">{ing.name_inci}</p>
                </div>
              </div>

              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-[6px] bg-[#efe9df] px-2.5 py-1 text-[12px] text-[#5e554a]">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    ing.is_common_allergen ? 'bg-[#dc2626]' : 'bg-[#16a34a]'
                  }`}
                />
                <span>{ing.is_common_allergen ? 'เฝ้าระวังการแพ้' : 'สารบำรุงผิว'}</span>
              </span>
            </div>
            <p className="mt-3 pl-9 text-[13px] leading-5 text-[#5e554a]">{ing.benefits_desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
