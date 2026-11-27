import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, ArrowUpRight, ArrowDown, ArrowUp } from 'lucide-react';
import { apiRequest } from '../services/api';
import { SKIN_TYPES, SKIN_CONCERNS, STEP_CATEGORIES } from '../constants/skinOptions';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import ProductBottleArt from '../components/ProductBottleArt';

export default function SkinQuizPage() {
  const { role, skinProfile, refreshUser } = useAuth();
  const navigate = useNavigate();
  const topFormRef = useRef(null);
  const resultsRef = useRef(null);

  const [allergenOptions, setAllergenOptions] = useState([]);
  const [skinType, setSkinType] = useState('oily');
  const [concerns, setConcerns] = useState(['acne', 'redness']);
  const [avoidIds, setAvoidIds] = useState([1, 2]);
  const [budgetTotal, setBudgetTotal] = useState(1500);

  const [result, setResult] = useState(null);
  const [analysisRunId, setAnalysisRunId] = useState(0);
  const [analyzing, setAnalyzing] = useState(false);
  const [stepFilter, setStepFilter] = useState('all');
  const [feedbackMsg, setFeedbackMsg] = useState('');

  useEffect(() => {
    apiRequest('/ingredients?allergensOnly=true')
      .then((data) => setAllergenOptions(data.ingredients || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (skinProfile) {
      setSkinType(skinProfile.skinType || 'oily');
      setConcerns(skinProfile.concerns || []);
      setAvoidIds(skinProfile.avoidIngredientIds || []);
      setBudgetTotal(skinProfile.budgetTotal || 1500);
    }
  }, [skinProfile]);

  const runAnalysis = async (customPayload = null, userTriggered = false) => {
    setAnalyzing(true);
    if (!userTriggered) setFeedbackMsg('');
    try {
      const payload = customPayload || {
        skinType,
        concerns,
        avoidIngredientIds: avoidIds,
        budgetTotal: Number(budgetTotal),
        budgetPerItem: Math.round(Number(budgetTotal) / 3)
      };

      const [data] = await Promise.all([
        apiRequest('/recommendations/analyze', {
          method: 'POST',
          body: JSON.stringify(payload)
        }),
        userTriggered ? new Promise((r) => setTimeout(r, 200)) : Promise.resolve()
      ]);

      setResult(data);
      setAnalysisRunId((n) => n + 1);

      if (userTriggered) {
        setFeedbackMsg(
          `คำนวณชุดสกินแคร์เรียบร้อยแล้ว · ผ่านเกณฑ์ปลอดภัย ${data.summary.safe_count} รายการ · เซ็ต 4 ขั้นตอนรวม ฿${data.routine.total_price.toLocaleString()}`
        );
        requestAnimationFrame(() => {
          setTimeout(() => {
            resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 40);
        });
      }
    } catch (err) {
      setFeedbackMsg(err.message);
    } finally {
      setAnalyzing(false);
    }
  };

  useEffect(() => {
    runAnalysis(
      {
        skinType: skinProfile?.skinType || 'oily',
        concerns: skinProfile?.concerns || ['acne', 'redness'],
        avoidIngredientIds: skinProfile?.avoidIngredientIds || [1, 2],
        budgetTotal: skinProfile?.budgetTotal || 1500,
        budgetPerItem: 500
      },
      false
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skinProfile]);

  const toggleConcern = (val) => {
    setConcerns((prev) => (prev.includes(val) ? prev.filter((c) => c !== val) : [...prev, val]));
  };

  const toggleAllergen = (id) => {
    setAvoidIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSaveProfile = async () => {
    if (role === 'guest') {
      navigate('/login');
      return;
    }
    try {
      await apiRequest('/member/profile', {
        method: 'PUT',
        body: JSON.stringify({
          skinType,
          concerns,
          avoidIngredientIds: avoidIds,
          budgetTotal: Number(budgetTotal),
          budgetPerItem: Math.round(Number(budgetTotal) / 3)
        })
      });
      await refreshUser();
      setFeedbackMsg('บันทึกโปรไฟล์สภาพผิวและรายการสารก่อภูมิแพ้เรียบร้อยแล้ว');
    } catch (err) {
      setFeedbackMsg(err.message);
    }
  };

  const handleSaveRoutine = async () => {
    if (role === 'guest') {
      navigate('/login');
      return;
    }
    if (!result?.routine?.items) return;
    try {
      const productIds = result.routine.items.map((x) => x.product.id);
      const res = await apiRequest('/member/save-routine', {
        method: 'POST',
        body: JSON.stringify({ productIds })
      });
      setFeedbackMsg(res.message);
    } catch (err) {
      setFeedbackMsg(err.message);
    }
  };

  const filteredRecommendations = (result?.recommendations || []).filter((p) =>
    stepFilter === 'all' ? true : p.step_category === stepFilter
  );

  return (
    <div className="mx-auto max-w-[1440px] px-6 py-10 lg:px-8">
      {/* Page Header */}
      <div
        ref={topFormRef}
        className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#1f1b16]/8 pb-6"
      >
        <div>
          <p className="font-mono text-[12px] text-[#7b7266]">ตัวกรองสูตรเฉพาะบุคคล</p>
          <h1 className="mt-1 text-[28px] font-medium leading-[1.2] text-[#1f1b16] sm:text-[34px]">
            วิเคราะห์สภาพผิว คัดกรองสารแพ้ และจัดเซ็ตตามงบประมาณ
          </h1>
          <p className="mt-2 text-[14px] text-[#5e554a]">
            ระบุสภาพผิว สารระคายเคืองที่ต้องหลีกเลี่ยง และงบประมาณรวมสำหรับชุดดูแลผิว 4 ขั้นตอน
          </p>
        </div>

        {role === 'guest' && (
          <Link
            to="/login"
            className="inline-flex h-9 items-center gap-2 rounded-[8px] border border-[#1f1b16]/8 bg-[#fdfbf7] px-4 text-[13px] text-[#1f1b16] transition-colors duration-150 hover:bg-[#efe9df]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#16a34a]" />
            <span>เข้าสู่ระบบ / สมัครสมาชิกเพื่อบันทึกโปรไฟล์</span>
          </Link>
        )}
      </div>

      {/* Quiz Input Panel (Outer radius 16px, padding 24px -> inner controls 8px) */}
      <div className="rounded-[16px] border border-[#1f1b16]/8 bg-[#fdfbf7] p-6">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left Column: Skin Type & Concerns */}
          <div className="lg:col-span-6">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-[12px] text-[#285245]">01</span>
              <h2 className="text-[15px] font-medium text-[#1f1b16]">สภาพผิวของคุณ</h2>
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {SKIN_TYPES.map((st) => {
                const active = skinType === st.value;
                return (
                  <button
                    type="button"
                    key={st.value}
                    onClick={() => setSkinType(st.value)}
                    className={`rounded-[8px] border p-3 text-left transition-colors duration-150 ease-unslop ${
                      active
                        ? 'border-[#285245] bg-[#efe9df]'
                        : 'border-[#1f1b16]/8 bg-[#f7f4ee]/60 hover:bg-[#efe9df]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[14px] font-medium text-[#1f1b16]">{st.label}</span>
                      {active && <Check size={16} strokeWidth={1.5} className="text-[#285245]" />}
                    </div>
                    <p className="mt-1 text-[12px] leading-4 text-[#5e554a]">{st.desc}</p>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex items-baseline gap-2">
              <span className="font-mono text-[12px] text-[#285245]">02</span>
              <h2 className="text-[15px] font-medium text-[#1f1b16]">
                ปัญหาผิวที่ต้องการดูแล (เลือกได้หลายข้อ)
              </h2>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {SKIN_CONCERNS.map((c) => {
                const active = concerns.includes(c.value);
                return (
                  <button
                    type="button"
                    key={c.value}
                    onClick={() => toggleConcern(c.value)}
                    className={`inline-flex h-9 items-center rounded-[8px] border px-3 text-[13px] transition-colors duration-150 ease-unslop ${
                      active
                        ? 'border-[#285245] bg-[#285245] font-medium text-[#fdfbf7]'
                        : 'border-[#1f1b16]/8 bg-[#f7f4ee]/60 text-[#5e554a] hover:text-[#1f1b16]'
                    }`}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Allergen Filter & Budget */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-[12px] text-[#285245]">03</span>
                <h2 className="text-[15px] font-medium text-[#1f1b16]">
                  สารก่อภูมิแพ้หรือส่วนผสมที่ต้องการคัดออก
                </h2>
              </div>
              <p className="mt-1 text-[13px] text-[#5e554a]">
                ผลิตภัณฑ์ที่มีสารที่เลือกจะถูกตัดออกจากชุดแนะนำทั้งหมด
              </p>

              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {allergenOptions.map((ing) => {
                  const selected = avoidIds.includes(ing.id);
                  return (
                    <button
                      type="button"
                      key={ing.id}
                      onClick={() => toggleAllergen(ing.id)}
                      className={`flex items-start justify-between gap-2 rounded-[8px] border p-3 text-left transition-colors duration-150 ease-unslop ${
                        selected
                          ? 'border-[#dc2626]/35 bg-[#dc2626]/6'
                          : 'border-[#1f1b16]/8 bg-[#f7f4ee]/60 hover:bg-[#efe9df]/60'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="block text-[13px] font-medium text-[#1f1b16]">
                          {ing.name_th}
                        </span>
                        <span className="block truncate font-mono text-[11px] text-[#7b7266]">
                          {ing.name_inci}
                        </span>
                      </div>
                      <span
                        className={`shrink-0 rounded-[4px] px-2 py-1 font-mono text-[11px] leading-none ${
                          selected
                            ? 'bg-[#dc2626] text-white'
                            : 'bg-[#efe9df] text-[#7b7266]'
                        }`}
                      >
                        {selected ? 'คัดออก' : 'อนุญาต'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 04: Budget Cap */}
            <div className="mt-6 rounded-[10px] border border-[#1f1b16]/8 bg-[#efe9df]/60 p-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-[12px] text-[#285245]">04</span>
                  <label className="text-[15px] font-medium text-[#1f1b16]">
                    งบประมาณรวมสำหรับเซ็ต 4 ขั้นตอน
                  </label>
                </div>
                <span className="font-mono text-[20px] font-medium tabular-nums text-[#1f1b16]">
                  ฿{Number(budgetTotal).toLocaleString()}
                </span>
              </div>

              <input
                type="range"
                min="900"
                max="3500"
                step="50"
                value={budgetTotal}
                onChange={(e) => setBudgetTotal(Number(e.target.value))}
                className="mt-4 h-1.5 w-full cursor-pointer accent-[#285245]"
              />

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: 'ประหยัด ฿1,100', val: 1100 },
                    { label: 'มาตรฐาน ฿1,500', val: 1500 },
                    { label: 'เวชสำอาง ฿2,400', val: 2400 }
                  ].map((preset) => (
                    <button
                      type="button"
                      key={preset.val}
                      onClick={() => setBudgetTotal(preset.val)}
                      className={`h-7 rounded-[6px] border px-2.5 font-mono text-[12px] tabular-nums transition-colors duration-150 ${
                        Number(budgetTotal) === preset.val
                          ? 'border-[#285245] bg-[#285245] text-[#fdfbf7]'
                          : 'border-[#1f1b16]/8 bg-[#fdfbf7] text-[#5e554a] hover:text-[#1f1b16]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <span className="font-mono text-[12px] tabular-nums text-[#7b7266]">
                  เฉลี่ยชิ้นละ ~฿{Math.round(budgetTotal / 4)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Row */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#1f1b16]/8 pt-5">
          <p className="font-mono text-[12px] tabular-nums text-[#7b7266]">
            คัดกรองสารก่อภูมิแพ้ {avoidIds.length} ชนิด · ปัญหาผิว {concerns.length} ด้าน
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleSaveProfile}
              className="inline-flex h-10 items-center rounded-[8px] border border-[#1f1b16]/8 bg-[#efe9df] px-4 text-[14px] text-[#1f1b16] transition-colors duration-150 hover:bg-[#e5ddd0]"
            >
              {role === 'guest' ? 'เข้าสู่ระบบเพื่อบันทึกโปรไฟล์ผิว' : 'บันทึกเป็นโปรไฟล์ผิวของฉัน'}
            </button>

            <button
              type="button"
              onClick={() => runAnalysis(null, true)}
              disabled={analyzing}
              className="inline-flex h-10 items-center gap-2 rounded-[8px] bg-[#285245] px-5 text-[14px] font-medium text-[#fdfbf7] transition-[background-color,transform] duration-150 ease-unslop hover:bg-[#1f4036] active:scale-[0.98] disabled:opacity-60"
            >
              <span>{analyzing ? 'กำลังคำนวณและจัดเซ็ต...' : 'คำนวณชุดสกินแคร์แนะนำ'}</span>
              <ArrowDown size={15} strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {feedbackMsg && (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-[8px] border border-[#285245]/20 bg-[#285245]/8 px-4 py-3 text-[13px] text-[#1f1b16]">
            <span>{feedbackMsg.replace(/!+/g, '')}</span>
            <button
              type="button"
              onClick={() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              className="shrink-0 font-medium text-[#285245] underline transition-colors duration-150 hover:text-[#1f4036]"
            >
              ดูชุดสกินแคร์ด้านล่าง ↓
            </button>
          </div>
        )}
      </div>

      {/* Results Section */}
      {result && (
        <div
          id="quiz-results"
          ref={resultsRef}
          key={analysisRunId}
          className="animate-enter mt-10 scroll-mt-24 space-y-10"
        >
          {/* 3 Compact Stat Cards (Numbers only + plain context, tabular-nums) */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-[12px] border border-[#1f1b16]/8 bg-[#fdfbf7] p-5">
              <p className="text-[13px] text-[#5e554a]">ผลิตภัณฑ์ที่ผ่านเกณฑ์ปลอดภัย</p>
              <p className="mt-2 font-mono text-[28px] font-medium leading-none tabular-nums text-[#1f1b16]">
                {result.summary.safe_count}{' '}
                <span className="text-[15px] text-[#7b7266]">/ {result.summary.total_catalog}</span>
              </p>
              <p className="mt-2 text-[12px] text-[#7b7266]">ไม่มีสารก่อภูมิแพ้ที่คุณเลือกหลีกเลี่ยง</p>
            </div>

            <div className="rounded-[12px] border border-[#1f1b16]/8 bg-[#fdfbf7] p-5">
              <p className="text-[13px] text-[#5e554a]">คัดออกเนื่องจากพบสารที่แพ้</p>
              <p className="mt-2 font-mono text-[28px] font-medium leading-none tabular-nums text-[#b91c1c]">
                {result.summary.filtered_allergen_count}
              </p>
              <p className="mt-2 text-[12px] text-[#7b7266]">ตัดออกจากชุดแนะนำโดยอัตโนมัติ</p>
            </div>

            <div className="rounded-[12px] border border-[#1f1b16]/8 bg-[#fdfbf7] p-5">
              <p className="text-[13px] text-[#5e554a]">ราคารวมเซ็ต 4 ขั้นตอนเทียบงบ</p>
              <p className="mt-2 font-mono text-[28px] font-medium leading-none tabular-nums text-[#285245]">
                ฿{result.routine.total_price.toLocaleString()}{' '}
                <span className="text-[15px] text-[#7b7266]">
                  / ฿{result.routine.budget_limit.toLocaleString()}
                </span>
              </p>
              <p className="mt-2 text-[12px] text-[#7b7266]">
                {result.routine.within_budget
                  ? `ต่ำกว่างบที่ตั้งไว้ ฿${result.routine.saved_amount.toLocaleString()}`
                  : 'ชุดประหยัดที่สุดที่ปลอดสารแพ้ครบ 4 ขั้นตอน'}
              </p>
            </div>
          </div>

          {/* 4-Step Recommended Routine Slip */}
          <div className="rounded-[16px] border border-[#1f1b16]/8 bg-[#fdfbf7] p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1f1b16]/8 pb-5">
              <div>
                <p className="font-mono text-[12px] tabular-nums text-[#285245]">
                  ความเหมาะสมเฉลี่ย {result.routine.avg_match_score}%
                </p>
                <h2 className="mt-1 text-[22px] font-medium text-[#1f1b16]">
                  ชุดดูแลผิวเช้า–เย็น 4 ขั้นตอนสำหรับคุณ
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => topFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                  className="inline-flex h-10 items-center gap-1.5 rounded-[8px] border border-[#1f1b16]/10 bg-[#f7f4ee] px-3.5 text-[13px] text-[#5e554a] transition-colors duration-150 hover:text-[#1f1b16]"
                >
                  <ArrowUp size={14} strokeWidth={1.5} />
                  <span>ปรับเงื่อนไขด้านบน</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveRoutine}
                  className="inline-flex h-10 items-center rounded-[8px] bg-[#285245] px-4 text-[14px] font-medium text-[#fdfbf7] transition-colors duration-150 hover:bg-[#1f4036]"
                >
                  {role === 'guest' ? 'เข้าสู่ระบบเพื่อบันทึก Routine นี้' : 'บันทึกชุด Routine นี้เข้าบัญชี'}
                </button>
              </div>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {result.routine.items.map((slot, idx) => (
                <Link
                  key={slot.step}
                  to={`/products/${slot.product.id}`}
                  className="group flex flex-col justify-between rounded-[10px] border border-[#1f1b16]/8 bg-[#f7f4ee]/60 p-4 transition-colors duration-150 hover:border-[#285245]/40 hover:bg-[#efe9df]/60"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[12px] tabular-nums text-[#7b7266]">
                        0{idx + 1}
                      </span>
                      <span className="font-mono text-[12px] font-medium tabular-nums text-[#285245]">
                        {slot.product.match_score}%
                      </span>
                    </div>
                    <p className="mt-1 text-[12px] text-[#5e554a]">{slot.step_label}</p>

                    <div className="mt-3 flex items-center gap-3">
                      <ProductBottleArt product={slot.product} compact />
                      <div className="min-w-0">
                        <p className="text-[12px] text-[#7b7266]">{slot.product.brand}</p>
                        <p className="line-clamp-2 text-[14px] font-medium leading-5 text-[#1f1b16] group-hover:text-[#285245]">
                          {slot.product.name}
                        </p>
                      </div>
                    </div>

                    {slot.product.matched_actives?.length > 0 && (
                      <p className="mt-3 text-[12px] leading-4 text-[#5e554a]">
                        สารสำคัญ: {slot.product.matched_actives.slice(0, 2).join(', ')}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#1f1b16]/8 pt-3">
                    <span className="font-mono text-[16px] font-medium tabular-nums text-[#1f1b16]">
                      ฿{slot.product.price.toLocaleString()}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[12px] text-[#5e554a] group-hover:text-[#285245]">
                      <span>ดูรายละเอียด</span>
                      <ArrowUpRight size={14} strokeWidth={1.5} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* All Safe Recommendations Ranked */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-[22px] font-medium text-[#1f1b16]">
                  ผลิตภัณฑ์ที่ปลอดภัยทั้งหมด เรียงตามความเหมาะสม
                </h2>
                <p className="mt-1 text-[13px] text-[#5e554a]">
                  แสดงเฉพาะรายการที่ไม่มีส่วนผสมตรงกับสารก่อภูมิแพ้ของคุณ
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  disabled={stepFilter === 'all'}
                  onClick={() => setStepFilter('all')}
                  className={`h-9 rounded-[8px] px-3 text-[13px] transition-colors duration-150 ${
                    stepFilter === 'all'
                      ? 'bg-[#285245] font-medium text-[#fdfbf7] disabled:cursor-default'
                      : 'border border-[#1f1b16]/8 bg-[#fdfbf7] text-[#5e554a] hover:border-[#1f1b16]/20 hover:bg-[#efe9df]/60 hover:text-[#1f1b16]'
                  }`}
                >
                  ทั้งหมด ({result.recommendations.length})
                </button>
                {STEP_CATEGORIES.map((sc) => (
                  <button
                    type="button"
                    key={sc.value}
                    disabled={stepFilter === sc.value}
                    onClick={() => setStepFilter(sc.value)}
                    className={`h-9 rounded-[8px] px-3 text-[13px] transition-colors duration-150 ${
                      stepFilter === sc.value
                        ? 'bg-[#285245] font-medium text-[#fdfbf7] disabled:cursor-default'
                        : 'border border-[#1f1b16]/8 bg-[#fdfbf7] text-[#5e554a] hover:border-[#1f1b16]/20 hover:bg-[#efe9df]/60 hover:text-[#1f1b16]'
                    }`}
                  >
                    {sc.code} {sc.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {filteredRecommendations.map((product) => (
                <ProductCard key={product.id} product={product} showMatch />
              ))}
            </div>
          </div>

          {/* Filtered Out Allergen Products */}
          {result.filtered_out?.length > 0 && (
            <div className="rounded-[12px] border border-[#1f1b16]/8 bg-[#fdfbf7] p-6">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#dc2626]" />
                <h3 className="text-[16px] font-medium text-[#1f1b16]">
                  รายการที่ถูกคัดออกอัตโนมัติ ({result.filtered_out.length} รายการ) เนื่องจากพบสารที่คุณหลีกเลี่ยง
                </h3>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {result.filtered_out.map((fp) => (
                  <div
                    key={fp.id}
                    className="flex items-center justify-between gap-3 rounded-[8px] border border-[#1f1b16]/8 bg-[#f7f4ee]/60 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-[#1f1b16]">
                        {fp.brand} · {fp.name}
                      </p>
                      <p className="mt-0.5 truncate text-[12px] text-[#b91c1c]">
                        พบ: {fp.matched_allergens.map((a) => a.name_th).join(', ')}
                      </p>
                    </div>
                    <Link
                      to={`/products/${fp.id}`}
                      className="shrink-0 font-mono text-[12px] text-[#5e554a] underline hover:text-[#1f1b16]"
                    >
                      ฉลาก INCI
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
