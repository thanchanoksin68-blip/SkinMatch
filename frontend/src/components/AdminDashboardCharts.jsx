import React, { useMemo, useState } from 'react';
import { formatThaiShortDate } from './DateRangePicker';
import { getSkinTypeLabel } from '../constants/skinOptions';

const SKIN_PALETTE = ['#285245', '#4d7c6f', '#d97706', '#64748b', '#94a3b8'];

export const ActivityBarChart = React.memo(function ActivityBarChart({
  series,
  period,
  onSelectPreset
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const enriched = useMemo(
    () =>
      (series || []).map((d) => ({
        ...d,
        engagement:
          Number(d.newMembers || 0) + Number(d.reviews || 0) + Number(d.savedItems || 0)
      })),
    [series]
  );

  const totals = useMemo(
    () =>
      enriched.reduce(
        (acc, d) => ({
          logins: acc.logins + Number(d.logins || 0),
          engagement: acc.engagement + d.engagement
        }),
        { logins: 0, engagement: 0 }
      ),
    [enriched]
  );

  const hasAnyData = totals.logins > 0 || totals.engagement > 0;
  const rawMax = Math.max(
    1,
    ...enriched.map((d) => Math.max(Number(d.logins || 0), d.engagement))
  );
  const yMax = rawMax <= 4 ? 4 : Math.ceil(rawMax / 2) * 2;
  const yTicks = [yMax, Math.round(yMax / 2), 0];

  const labelStep = useMemo(() => {
    const n = enriched.length;
    if (n <= 10) return 1;
    if (n <= 20) return 3;
    if (n <= 40) return 5;
    return Math.ceil(n / 7);
  }, [enriched.length]);

  const hoveredItem = hoveredIdx !== null ? enriched[hoveredIdx] : null;
  const tooltipAlign =
    hoveredIdx === null
      ? 'center'
      : hoveredIdx < enriched.length * 0.22
      ? 'left'
      : hoveredIdx > enriched.length * 0.78
      ? 'right'
      : 'center';

  return (
    <div className="flex h-full flex-col justify-between rounded-[14px] border border-[#171717]/8 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[15px] font-medium text-[#141413] [text-wrap:balance]">
          สถิติการใช้งานรายวัน
        </h2>

        <div className="flex flex-wrap items-center gap-4 text-[12px] text-[#57554f]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[3px] bg-[#285245]" />
            <span>เข้าสู่ระบบ</span>
            <span className="font-mono font-medium tabular-nums text-[#141413]">
              {totals.logins}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[3px] bg-[#d97706]" />
            <span>สมาชิกใหม่ / กิจกรรม</span>
            <span className="font-mono font-medium tabular-nums text-[#141413]">
              {totals.engagement}
            </span>
          </span>
        </div>
      </div>

      {/* Bar Chart Plot */}
      <div className="relative mt-6 flex-1">
        {!hasAnyData ? (
          <div className="flex h-[228px] flex-col items-center justify-center rounded-[10px] border border-dashed border-[#171717]/12 bg-[#fafaf9] px-4 text-center">
            <p className="text-[14px] font-medium text-[#141413]">
              ยังไม่มีข้อมูลการใช้งานในช่วงเวลาที่เลือก
            </p>
            <p className="mt-1 text-[12px] text-[#737373]">
              ลองสลับช่วงเวลาเป็น 30 วัน หรือเลือกช่วงวันที่อื่นจากปฏิทิน
            </p>
            {period?.preset !== '30d' && (
              <button
                type="button"
                onClick={() => onSelectPreset('30d')}
                className="mt-3 h-8 rounded-[7px] border border-[#171717]/12 bg-white px-3 text-[12px] font-medium text-[#141413] transition-[background-color,transform] duration-150 hover:bg-[#f4f4f2] active:scale-[0.97]"
              >
                ดูช่วง 30 วันล่าสุด
              </button>
            )}
          </div>
        ) : (
          <div className="flex gap-3">
            {/* Y-Axis Ticks */}
            <div className="flex h-[212px] w-7 shrink-0 flex-col justify-between pb-1 text-right font-mono text-[11px] tabular-nums text-[#85858b]">
              {yTicks.map((t) => (
                <span key={t} className="leading-none">
                  {t}
                </span>
              ))}
            </div>

            {/* Gridlines + Bars */}
            <div className="relative flex-1">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 flex h-[212px] flex-col justify-between"
              >
                <div className="border-t border-dashed border-[#171717]/8" />
                <div className="border-t border-dashed border-[#171717]/8" />
                <div className="border-t border-[#171717]/12" />
              </div>

              <div
                className="relative flex h-[212px] items-end gap-[3px] sm:gap-1.5"
                onMouseLeave={() => setHoveredIdx(null)}
              >
                {enriched.map((item, idx) => {
                  const loginPct =
                    item.logins > 0 ? Math.max(4, (item.logins / yMax) * 100) : 0;
                  const engagePct =
                    item.engagement > 0 ? Math.max(4, (item.engagement / yMax) * 100) : 0;
                  const isHovered = hoveredIdx === idx;

                  return (
                    <div
                      key={item.date}
                      onMouseEnter={() => setHoveredIdx(idx)}
                      className={`relative flex h-full flex-1 cursor-pointer items-end justify-center gap-[2px] rounded-t-[6px] px-[1px] transition-colors duration-150 ${
                        isHovered ? 'bg-[#171717]/[0.04]' : ''
                      }`}
                    >
                      <div
                        style={{ height: `${loginPct}%` }}
                        className={`w-full max-w-[20px] rounded-t-[4px] transition-[height,background-color] duration-200 ease-unslop ${
                          isHovered ? 'bg-[#1f4036]' : 'bg-[#285245]'
                        }`}
                      />
                      <div
                        style={{ height: `${engagePct}%` }}
                        className={`w-full max-w-[20px] rounded-t-[4px] transition-[height,background-color] duration-200 ease-unslop ${
                          isHovered ? 'bg-[#b45309]' : 'bg-[#d97706]/85'
                        }`}
                      />

                      {isHovered && hoveredItem && (
                        <div
                          className={`pointer-events-none absolute -top-2 z-30 w-[196px] -translate-y-full rounded-[10px] border border-white/10 bg-[#141413] px-3 py-2.5 text-[11px] text-[#ededed] shadow-[0_14px_30px_-8px_rgba(0,0,0,0.38)] ${
                            tooltipAlign === 'left'
                              ? 'left-0'
                              : tooltipAlign === 'right'
                              ? 'right-0'
                              : 'left-1/2 -translate-x-1/2'
                          }`}
                        >
                          <p className="border-b border-white/10 pb-1.5 font-mono text-[11px] font-medium tabular-nums text-white">
                            {formatThaiShortDate(hoveredItem.date, true)}
                          </p>
                          <div className="mt-1.5 space-y-1 font-mono tabular-nums">
                            <div className="flex items-center justify-between">
                              <span className="text-[#a1a1a6]">เข้าสู่ระบบ</span>
                              <span className="font-medium text-white">
                                {hoveredItem.logins} ครั้ง
                              </span>
                            </div>
                            {hoveredItem.logins > 0 && (
                              <div className="flex items-center justify-between text-[10px] text-[#85858b]">
                                <span>LINE / ID / Admin</span>
                                <span>
                                  {hoveredItem.lineLogins} / {hoveredItem.localLogins} /{' '}
                                  {hoveredItem.adminLogins}
                                </span>
                              </div>
                            )}
                            <div className="flex items-center justify-between">
                              <span className="text-[#a1a1a6]">สมาชิกใหม่</span>
                              <span className="text-[#fbbf24]">
                                {hoveredItem.newMembers} คน
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-[#a1a1a6]">รีวิว / บันทึก</span>
                              <span className="text-[#fbbf24]">
                                {hoveredItem.reviews} / {hoveredItem.savedItems}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* X-Axis Labels */}
              <div className="mt-2.5 flex items-center justify-between font-mono text-[10px] tabular-nums text-[#85858b]">
                {enriched.map((item, idx) => {
                  const show =
                    idx === 0 ||
                    idx === enriched.length - 1 ||
                    (idx % labelStep === 0 &&
                      enriched.length - 1 - idx >= Math.ceil(labelStep / 2));
                  return (
                    <span
                      key={item.date}
                      className={`flex-1 truncate text-center ${show ? 'opacity-100' : 'opacity-0'}`}
                    >
                      {show ? formatThaiShortDate(item.date, false) : ''}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

export const DistributionDonutChart = React.memo(function DistributionDonutChart({
  stats,
  skinBreakdown
}) {
  const [mode, setMode] = useState('channels'); // 'channels' | 'skin'
  const [hoveredKey, setHoveredKey] = useState(null);

  const slices = useMemo(() => {
    if (mode === 'channels') {
      return [
        {
          key: 'line',
          label: 'LINE Login',
          value: Number(stats?.lineMembers || 0),
          color: '#16a34a'
        },
        {
          key: 'local',
          label: 'สมัครไอดี (Username)',
          value: Number(stats?.localMembers || 0),
          color: '#285245'
        }
      ];
    }

    return [...(skinBreakdown || [])]
      .sort((a, b) => Number(b.count) - Number(a.count))
      .map((item, idx) => ({
        key: item.skin_type,
        label: getSkinTypeLabel(item.skin_type),
        value: Number(item.count || 0),
        color: SKIN_PALETTE[idx % SKIN_PALETTE.length]
      }));
  }, [mode, stats, skinBreakdown]);

  const total = useMemo(
    () => slices.reduce((sum, s) => sum + s.value, 0),
    [slices]
  );

  const activeSlices = useMemo(() => slices.filter((s) => s.value > 0), [slices]);

  // SVG Donut geometry
  const size = 168;
  const center = size / 2;
  const radius = 60;
  const circumference = 2 * Math.PI * radius;

  const segments = useMemo(() => {
    if (total === 0) return [];
    const gap = activeSlices.length > 1 ? 4 : 0;
    let offset = 0;
    return activeSlices.map((slice) => {
      const fraction = slice.value / total;
      const pct = Math.round(fraction * 100);
      const length = Math.max(2, fraction * circumference - gap);
      const seg = {
        ...slice,
        pct,
        dashArray: `${length} ${circumference - length}`,
        dashOffset: -offset
      };
      offset += fraction * circumference;
      return seg;
    });
  }, [activeSlices, total, circumference]);

  const hoveredSlice = useMemo(
    () => segments.find((s) => s.key === hoveredKey) || null,
    [segments, hoveredKey]
  );

  return (
    <div className="flex h-full flex-col justify-between rounded-[14px] border border-[#171717]/8 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
      {/* Header + Mode Switcher */}
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[15px] font-medium text-[#141413]">
          {mode === 'channels' ? 'สัดส่วนสมาชิก' : 'สัดส่วนสภาพผิว'}
        </h2>

        <div
          role="group"
          aria-label="สลับมุมมองกราฟวงกลม"
          className="inline-flex items-center rounded-[7px] bg-[#f4f4f2] p-0.5"
        >
          {[
            { id: 'channels', label: 'ช่องทาง' },
            { id: 'skin', label: 'สภาพผิว' }
          ].map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                disabled={active}
                aria-pressed={active}
                onClick={() => {
                  if (active) return;
                  setMode(tab.id);
                  setHoveredKey(null);
                }}
                className={`h-7 w-[64px] shrink-0 rounded-[5px] text-[11px] font-medium transition-[background-color,color,box-shadow] duration-150 ${
                  active
                    ? 'bg-white text-[#141413] shadow-[0_1px_2px_rgba(0,0,0,0.08)] disabled:cursor-default'
                    : 'text-[#57554f] hover:bg-white/60 hover:text-[#141413]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Centered Interactive Donut */}
      <div className="my-4 flex items-center justify-center">
        <div
          className="relative flex items-center justify-center"
          style={{ width: size, height: size }}
          onMouseLeave={() => setHoveredKey(null)}
        >
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="-rotate-90"
            aria-label={mode === 'channels' ? 'กราฟวงกลมสัดส่วนช่องทางสมาชิก' : 'กราฟวงกลมสัดส่วนสภาพผิว'}
          >
            {/* Base track */}
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke="#f1f1ee"
              strokeWidth="18"
            />
            {segments.map((seg) => {
              const isHovered = hoveredKey === seg.key;
              const dimmed = hoveredKey !== null && !isHovered;
              return (
                <circle
                  key={seg.key}
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={isHovered ? 22 : 18}
                  strokeDasharray={seg.dashArray}
                  strokeDashoffset={seg.dashOffset}
                  strokeLinecap="butt"
                  onMouseEnter={() => setHoveredKey(seg.key)}
                  className="cursor-pointer transition-[stroke-width,opacity] duration-150 ease-unslop"
                  style={{ opacity: dimmed ? 0.38 : 1 }}
                />
              );
            })}
          </svg>

          {/* Center Readout */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
            {hoveredSlice ? (
              <>
                <span className="font-mono text-[24px] font-medium leading-none tabular-nums text-[#141413]">
                  {hoveredSlice.pct}%
                </span>
                <span className="mt-1 max-w-[92px] truncate text-[11px] font-medium text-[#57554f]">
                  {hoveredSlice.label}
                </span>
                <span className="font-mono text-[10px] tabular-nums text-[#85858b]">
                  {hoveredSlice.value} {mode === 'channels' ? 'บัญชี' : 'คน'}
                </span>
              </>
            ) : (
              <>
                <span className="font-mono text-[26px] font-medium leading-none tabular-nums text-[#141413]">
                  {total}
                </span>
                <span className="mt-1 text-[11px] text-[#737373]">
                  {mode === 'channels' ? 'สมาชิกทั้งหมด' : 'โปรไฟล์ผิว'}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Interactive Legend List */}
      <div className="space-y-1.5 border-t border-[#171717]/8 pt-3.5">
        {slices.length === 0 ? (
          <p className="py-2 text-center text-[12px] text-[#85858b]">ยังไม่มีข้อมูล</p>
        ) : (
          slices.map((slice) => {
            const pct = total > 0 ? Math.round((slice.value / total) * 100) : 0;
            const isHovered = hoveredKey === slice.key;
            return (
              <div
                key={slice.key}
                onMouseEnter={() => slice.value > 0 && setHoveredKey(slice.key)}
                onMouseLeave={() => setHoveredKey(null)}
                className={`flex cursor-pointer items-center justify-between rounded-[7px] px-2 py-1 text-[12px] transition-colors duration-150 ${
                  isHovered ? 'bg-[#f4f4f2]' : 'hover:bg-[#f7f7f5]'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: slice.color }}
                  />
                  <span className="truncate font-medium text-[#2c2a27]">{slice.label}</span>
                </span>
                <span className="shrink-0 font-mono text-[12px] tabular-nums text-[#57554f]">
                  {slice.value}{' '}
                  <span className="text-[#85858b]">({pct}%)</span>
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
});
