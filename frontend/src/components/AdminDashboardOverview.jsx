import React from 'react';
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Clock,
  Database,
  Layers,
  Minus,
  ShieldAlert,
  Sparkles,
  UserPlus
} from 'lucide-react';
import DateRangePicker, { getPresetRange } from './DateRangePicker';
import { ActivityBarChart, DistributionDonutChart } from './AdminDashboardCharts';
import { getStepMeta } from '../constants/skinOptions';

function DeltaBadge({ current, previous }) {
  const diff = Number(current || 0) - Number(previous || 0);
  if (diff === 0) {
    return (
      <span className="inline-flex items-center gap-1 rounded-[6px] bg-[#f4f4f2] px-2 py-0.5 font-mono text-[11px] tabular-nums text-[#57554f]">
        <Minus size={11} strokeWidth={2} />
        <span>เท่าเดิม</span>
      </span>
    );
  }
  const positive = diff > 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-[6px] px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums ${
        positive
          ? 'bg-[#16a34a]/10 text-[#15803d]'
          : 'bg-[#d97706]/10 text-[#b45309]'
      }`}
    >
      {positive ? (
        <ArrowUpRight size={12} strokeWidth={2} />
      ) : (
        <ArrowDownRight size={12} strokeWidth={2} />
      )}
      <span>{positive ? `+${diff}` : diff}</span>
    </span>
  );
}

function formatDateTimeTh(raw) {
  if (!raw) return '—';
  const dt = new Date(raw);
  if (Number.isNaN(dt.getTime())) return String(raw);
  return dt.toLocaleString('th-TH', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export default function AdminDashboardOverview({
  dashData,
  dashLoading,
  dateRange,
  onDateRangeChange,
  products,
  onNavigateTab,
  onSelectProductStep
}) {
  const stats = dashData.stats || {};
  const period = dashData.period || dateRange;
  const previous = stats.previous || {};

  const periodEngagement =
    Number(stats.periodReviews || 0) + Number(stats.periodSavedItems || 0);
  const prevEngagement =
    Number(previous.reviews || 0) + Number(previous.savedItems || 0);

  const maxAllergenCount = Math.max(
    1,
    ...(dashData.topAllergens || []).map((a) => Number(a.user_count || 0))
  );

  return (
    <div
      className={`space-y-5 transition-opacity duration-150 ${
        dashLoading ? 'opacity-80' : 'opacity-100'
      }`}
    >
      {/* Top Header + Date Range Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-[26px] font-medium leading-[1.2] text-[#141413] [text-wrap:balance]">
          Dashboard
        </h1>

        <div className="flex flex-wrap items-center">
          <DateRangePicker
            value={dateRange}
            onChange={onDateRangeChange}
            loading={dashLoading}
          />
        </div>
      </div>

      {/* Row 1: 4 Operator KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[14px] border border-[#171717]/8 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[13px] text-[#57554f]">
              <Activity size={14} strokeWidth={1.7} className="text-[#285245]" />
              <span>การเข้าสู่ระบบ</span>
            </span>
            <DeltaBadge current={stats.periodLogins} previous={previous.logins} />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <p className="font-mono text-[32px] font-medium leading-none tabular-nums text-[#141413]">
              {stats.periodLogins ?? 0}
            </p>
            <span className="text-[13px] text-[#737373]">ครั้ง</span>
          </div>
        </div>

        <div className="rounded-[14px] border border-[#171717]/8 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[13px] text-[#57554f]">
              <UserPlus size={14} strokeWidth={1.7} className="text-[#285245]" />
              <span>สมาชิกใหม่ในช่วงนี้</span>
            </span>
            <DeltaBadge current={stats.periodNewMembers} previous={previous.newMembers} />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <p className="font-mono text-[32px] font-medium leading-none tabular-nums text-[#141413]">
              {stats.periodNewMembers ?? 0}
            </p>
            <span className="text-[13px] text-[#737373]">คน</span>
          </div>
        </div>

        <div className="rounded-[14px] border border-[#171717]/8 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[13px] text-[#57554f]">
              <Sparkles size={14} strokeWidth={1.7} className="text-[#d97706]" />
              <span>รีวิวและบันทึก Routine</span>
            </span>
            <DeltaBadge current={periodEngagement} previous={prevEngagement} />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <p className="font-mono text-[32px] font-medium leading-none tabular-nums text-[#141413]">
              {periodEngagement}
            </p>
            <span className="text-[13px] text-[#737373]">รายการ</span>
          </div>
        </div>

        <div className="rounded-[14px] border border-[#171717]/8 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[13px] text-[#57554f]">
              <Database size={14} strokeWidth={1.7} className="text-[#57554f]" />
              <span>ฐานข้อมูลสินค้า & INCI</span>
            </span>
            <span className="rounded-[6px] bg-[#285245]/8 px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-[#285245]">
              {stats.totalIngredients ?? 0} สาร
            </span>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <p className="font-mono text-[32px] font-medium leading-none tabular-nums text-[#141413]">
              {stats.totalProducts ?? 0}
            </p>
            <span className="text-[13px] text-[#737373]">ผลิตภัณฑ์</span>
          </div>
        </div>
      </div>

      {/* Row 2: Separated Charts — Bar Chart (8 cols) + Donut Chart (4 cols) */}
      <div className="grid items-stretch gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ActivityBarChart
            series={dashData.dailySeries}
            period={period}
            onSelectPreset={(p) => onDateRangeChange(getPresetRange(p))}
          />
        </div>
        <div className="lg:col-span-4">
          <DistributionDonutChart
            stats={stats}
            skinBreakdown={dashData.skinBreakdown}
          />
        </div>
      </div>

      {/* Row 3: Balanced 3-Column Operational Panels (4 + 4 + 4 cols) */}
      <div className="grid items-stretch gap-5 lg:grid-cols-12">
        {/* Panel 3A: Recent Logins in Selected Period */}
        <div className="flex flex-col rounded-[14px] border border-[#171717]/8 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.02)] lg:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="inline-flex items-center gap-1.5 text-[15px] font-medium text-[#141413]">
              <Clock size={15} strokeWidth={1.7} className="text-[#285245]" />
              <span>เข้าสู่ระบบล่าสุด</span>
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('auth_accounts')}
              className="inline-flex items-center gap-1 text-[12px] font-medium text-[#285245] transition-colors duration-150 hover:text-[#1f4036]"
            >
              <span>ทั้งหมด</span>
              <ArrowRight size={13} strokeWidth={1.8} />
            </button>
          </div>

          <div className="mt-4 flex-1">
            {(dashData.recentLogins || []).length === 0 ? (
              <div className="flex h-full min-h-[168px] items-center justify-center rounded-[10px] bg-[#fafaf9] px-4 text-center text-[12px] text-[#85858b]">
                ไม่มีประวัติการเข้าสู่ระบบในช่วงวันที่เลือก
              </div>
            ) : (
              <div className="divide-y divide-[#171717]/6">
                {dashData.recentLogins.slice(0, 6).map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between gap-2 py-2.5 text-[12px]"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${
                          log.role === 'admin'
                            ? 'bg-[#171717]'
                            : log.auth_provider === 'line'
                            ? 'bg-[#16a34a]'
                            : 'bg-[#285245]'
                        }`}
                      />
                      <span className="truncate font-medium text-[#141413]">
                        {log.display_name}
                      </span>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#737373]">
                      {formatDateTimeTh(log.logged_in_at)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Panel 3B: Top Avoided Allergens */}
        <div className="flex flex-col rounded-[14px] border border-[#171717]/8 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.02)] lg:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="inline-flex items-center gap-1.5 text-[15px] font-medium text-[#141413]">
              <ShieldAlert size={15} strokeWidth={1.7} className="text-[#285245]" />
              <span>สารก่อภูมิแพ้เฝ้าระวัง</span>
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('ingredients')}
              className="inline-flex items-center gap-1 text-[12px] font-medium text-[#285245] transition-colors duration-150 hover:text-[#1f4036]"
            >
              <span>จัดการสาร</span>
              <ArrowRight size={13} strokeWidth={1.8} />
            </button>
          </div>

          <div className="mt-4 flex-1 space-y-3.5">
            {(dashData.topAllergens || []).slice(0, 5).map((alg, idx) => {
              const inProducts = products.filter((p) =>
                (p.ingredients || []).some((i) => Number(i.id) === Number(alg.id))
              ).length;
              const pct = Math.max(
                10,
                Math.round((Number(alg.user_count || 0) / maxAllergenCount) * 88)
              );
              return (
                <div key={alg.id}>
                  <div className="flex items-baseline justify-between gap-2 text-[12px]">
                    <span className="truncate font-medium text-[#141413]">
                      {alg.name_th}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#57554f]">
                      พบ {inProducts} · เลี่ยง {alg.user_count}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#f4f4f2]">
                    <div
                      style={{ width: `${pct}%` }}
                      className={`h-full rounded-full transition-[width] duration-300 ease-unslop ${
                        idx === 0 ? 'bg-[#285245]' : 'bg-[#a1a1aa]'
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Panel 3C: Category Average Price */}
        <div className="flex flex-col rounded-[14px] border border-[#171717]/8 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.02)] lg:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="inline-flex items-center gap-1.5 text-[15px] font-medium text-[#141413]">
              <Layers size={15} strokeWidth={1.7} className="text-[#285245]" />
              <span>ราคาเฉลี่ยตามหมวด</span>
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('products')}
              className="inline-flex items-center gap-1 text-[12px] font-medium text-[#285245] transition-colors duration-150 hover:text-[#1f4036]"
            >
              <span>สินค้า</span>
              <ArrowRight size={13} strokeWidth={1.8} />
            </button>
          </div>

          <div className="mt-4 flex-1">
            <table className="w-full text-left text-[12.5px]">
              <thead className="border-b border-[#171717]/8 text-[11px] text-[#85858b]">
                <tr>
                  <th className="pb-2 font-normal">หมวดหมู่</th>
                  <th className="pb-2 text-right font-normal">ชิ้น</th>
                  <th className="pb-2 text-right font-normal">เฉลี่ย</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#171717]/6">
                {(dashData.stepBreakdown || []).map((sb) => {
                  const meta = getStepMeta(sb.step_category);
                  return (
                    <tr
                      key={sb.step_category}
                      onClick={() => onSelectProductStep(sb.step_category)}
                      className="h-11 cursor-pointer transition-colors duration-150 hover:bg-[#f7f7f5]"
                    >
                      <td className="pr-2">
                        <span className="mr-1.5 font-mono text-[11px] text-[#85858b]">
                          {meta.code}
                        </span>
                        <span className="font-medium text-[#141413]">{meta.label}</span>
                      </td>
                      <td className="text-right font-mono tabular-nums text-[#57554f]">
                        {sb.count}
                      </td>
                      <td className="text-right font-mono font-medium tabular-nums text-[#141413]">
                        ฿{Number(sb.avg_price).toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
