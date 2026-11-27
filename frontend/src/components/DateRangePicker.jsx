import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';

const THAI_MONTHS_FULL = [
  'มกราคม',
  'กุมภาพันธ์',
  'มีนาคม',
  'เมษายน',
  'พฤษภาคม',
  'มิถุนายน',
  'กรกฎาคม',
  'สิงหาคม',
  'กันยายน',
  'ตุลาคม',
  'พฤศจิกายน',
  'ธันวาคม'
];

const THAI_MONTHS_SHORT = [
  'ม.ค.',
  'ก.พ.',
  'มี.ค.',
  'เม.ย.',
  'พ.ค.',
  'มิ.ย.',
  'ก.ค.',
  'ส.ค.',
  'ก.ย.',
  'ต.ค.',
  'พ.ย.',
  'ธ.ค.'
];

const WEEKDAYS_TH = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];

export function formatIsoLocal(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseIsoLocal(iso) {
  const [y, m, d] = String(iso).split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function shiftIsoDays(iso, delta) {
  const dt = parseIsoLocal(iso);
  dt.setDate(dt.getDate() + delta);
  return formatIsoLocal(dt);
}

export function countDaysInclusive(fromIso, toIso) {
  if (!fromIso || !toIso) return 0;
  const a = parseIsoLocal(fromIso <= toIso ? fromIso : toIso);
  const b = parseIsoLocal(fromIso <= toIso ? toIso : fromIso);
  return Math.round((b.getTime() - a.getTime()) / (24 * 60 * 60 * 1000)) + 1;
}

export function formatThaiShortDate(iso, includeYear = true) {
  if (!iso) return '';
  const dt = parseIsoLocal(iso);
  const day = dt.getDate();
  const month = THAI_MONTHS_SHORT[dt.getMonth()];
  const year = dt.getFullYear();
  return includeYear ? `${day} ${month} ${year}` : `${day} ${month}`;
}

export function formatThaiDateRange(fromIso, toIso) {
  if (!fromIso || !toIso) return 'เลือกช่วงเวลา';
  if (fromIso === toIso) return formatThaiShortDate(fromIso, true);
  const a = parseIsoLocal(fromIso);
  const b = parseIsoLocal(toIso);
  if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) {
    return `${a.getDate()}–${b.getDate()} ${THAI_MONTHS_SHORT[b.getMonth()]} ${b.getFullYear()}`;
  }
  if (a.getFullYear() === b.getFullYear()) {
    return `${formatThaiShortDate(fromIso, false)} – ${formatThaiShortDate(toIso, true)}`;
  }
  return `${formatThaiShortDate(fromIso, true)} – ${formatThaiShortDate(toIso, true)}`;
}

export function getPresetRange(preset) {
  const today = formatIsoLocal(new Date());
  if (preset === '30d') {
    return { preset: '30d', from: shiftIsoDays(today, -29), to: today };
  }
  return { preset: '7d', from: shiftIsoDays(today, -6), to: today };
}

function buildMonthGrid(year, month) {
  const firstDay = new Date(year, month, 1);
  const startOffset = firstDay.getDay(); // 0 = Sun
  const startCell = new Date(year, month, 1 - startOffset);
  const cells = [];
  for (let i = 0; i < 42; i += 1) {
    const dt = new Date(startCell.getFullYear(), startCell.getMonth(), startCell.getDate() + i);
    cells.push({
      iso: formatIsoLocal(dt),
      day: dt.getDate(),
      inMonth: dt.getMonth() === month
    });
  }
  return cells;
}

export default function DateRangePicker({ value, onChange, loading = false }) {
  const todayIso = useMemo(() => formatIsoLocal(new Date()), []);
  const [open, setOpen] = useState(false);
  const [draftStart, setDraftStart] = useState(value.from);
  const [draftEnd, setDraftEnd] = useState(value.to);
  const [hoverIso, setHoverIso] = useState(null);
  const [viewCursor, setViewCursor] = useState(() => {
    const dt = parseIsoLocal(value.to || todayIso);
    return { year: dt.getFullYear(), month: dt.getMonth() };
  });

  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handlePointerDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const openPopover = () => {
    const nextOpen = !open;
    if (nextOpen) {
      setDraftStart(value.from);
      setDraftEnd(value.to);
      setHoverIso(null);
      const anchor = parseIsoLocal(value.to || todayIso);
      setViewCursor({ year: anchor.getFullYear(), month: anchor.getMonth() });
    }
    setOpen(nextOpen);
  };

  const handlePresetClick = (preset) => {
    setOpen(false);
    if (value.preset === preset) return;
    onChange(getPresetRange(preset));
  };

  const handleDayClick = (iso) => {
    if (!draftStart || (draftStart && draftEnd)) {
      setDraftStart(iso);
      setDraftEnd(null);
      return;
    }
    if (iso < draftStart) {
      setDraftEnd(draftStart);
      setDraftStart(iso);
    } else {
      setDraftEnd(iso);
    }
  };

  const handleApply = () => {
    if (!draftStart) return;
    const finalStart = draftEnd ? (draftStart <= draftEnd ? draftStart : draftEnd) : draftStart;
    const finalEnd = draftEnd ? (draftStart <= draftEnd ? draftEnd : draftStart) : draftStart;
    setOpen(false);
    if (value.preset === 'custom' && value.from === finalStart && value.to === finalEnd) return;
    onChange({ preset: 'custom', from: finalStart, to: finalEnd });
  };

  const shiftMonth = (delta) => {
    setViewCursor((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const jumpToToday = () => {
    const dt = parseIsoLocal(todayIso);
    setViewCursor({ year: dt.getFullYear(), month: dt.getMonth() });
    setDraftStart(todayIso);
    setDraftEnd(todayIso);
  };

  const cells = useMemo(
    () => buildMonthGrid(viewCursor.year, viewCursor.month),
    [viewCursor.year, viewCursor.month]
  );

  // Determine effective highlighted bounds while selecting
  const previewStart = useMemo(() => {
    if (!draftStart) return null;
    if (draftEnd) return draftStart <= draftEnd ? draftStart : draftEnd;
    if (hoverIso) return draftStart <= hoverIso ? draftStart : hoverIso;
    return draftStart;
  }, [draftStart, draftEnd, hoverIso]);

  const previewEnd = useMemo(() => {
    if (!draftStart) return null;
    if (draftEnd) return draftStart <= draftEnd ? draftEnd : draftStart;
    if (hoverIso) return draftStart <= hoverIso ? hoverIso : draftStart;
    return draftStart;
  }, [draftStart, draftEnd, hoverIso]);

  const draftDaysCount =
    draftStart && draftEnd ? countDaysInclusive(draftStart, draftEnd) : draftStart ? 1 : 0;

  return (
    <div ref={containerRef} className="relative inline-flex items-center">
      {/* Unified Time-Control Toolbar (Concentric radius: outer 10px, pad 4px -> inner 6px) */}
      <div className="inline-flex flex-wrap items-center gap-1.5 rounded-[10px] border border-[#171717]/10 bg-white p-1 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        {/* Quick Presets: 7 วัน / 30 วัน */}
        <div
          role="group"
          aria-label="เลือกช่วงเวลาด่วน"
          className="inline-flex items-center rounded-[7px] bg-[#f4f4f2] p-0.5"
        >
          {[
            { id: '7d', label: '7 วัน' },
            { id: '30d', label: '30 วัน' }
          ].map((item) => {
            const active = value.preset === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={active}
                aria-pressed={active}
                onClick={() => handlePresetClick(item.id)}
                className={`h-8 w-[68px] shrink-0 rounded-[5px] text-[13px] font-medium tabular-nums transition-[background-color,color,box-shadow,transform] duration-150 ease-unslop ${
                  active
                    ? 'bg-white text-[#141413] shadow-[0_1px_2px_rgba(0,0,0,0.08)] disabled:cursor-default'
                    : 'text-[#57554f] hover:bg-white/60 hover:text-[#141413] active:scale-[0.97]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <span className="h-5 w-px bg-[#171717]/10" aria-hidden="true" />

        {/* Dropdown Calendar Range Button (fixed width to prevent layout jitter) */}
        <button
          type="button"
          onClick={openPopover}
          aria-expanded={open}
          aria-haspopup="dialog"
          className={`inline-flex h-9 w-[232px] shrink-0 items-center justify-between gap-2 rounded-[6px] border px-3 text-[13px] transition-[background-color,border-color,color,transform] duration-150 ease-unslop active:scale-[0.98] sm:w-[244px] ${
            value.preset === 'custom' || open
              ? 'border-[#285245]/35 bg-[#285245]/8 font-medium text-[#1f4036] hover:bg-[#285245]/12'
              : 'border-transparent bg-transparent text-[#2c2a27] hover:bg-[#f4f4f2]'
          }`}
        >
          <span className="flex min-w-0 items-center gap-2">
            <span className="relative inline-flex shrink-0">
              <Calendar size={15} strokeWidth={1.7} className="text-[#285245]" />
              {loading && (
                <span
                  className="absolute -right-1 -top-1 h-2 w-2 animate-pulse rounded-full bg-[#285245] ring-2 ring-white"
                  aria-label="กำลังโหลด"
                />
              )}
            </span>
            <span className="truncate font-mono text-[12px] tabular-nums">
              {formatThaiDateRange(value.from, value.to)}
            </span>
          </span>
          <ChevronDown
            size={14}
            strokeWidth={1.75}
            className={`shrink-0 text-[#737373] transition-transform duration-150 ease-unslop ${
              open ? 'rotate-180' : ''
            }`}
          />
        </button>
      </div>

      {/* Dropdown Calendar Popover */}
      {open && (
        <div
          role="dialog"
          aria-label="ปฏิทินเลือกช่วงเวลา"
          className="animate-popover-in absolute left-0 top-[calc(100%+8px)] z-50 w-[332px] max-w-[calc(100vw-2rem)] rounded-[14px] border border-[#171717]/10 bg-white p-4 shadow-[0_18px_42px_-12px_rgba(17,17,19,0.18),0_2px_8px_rgba(17,17,19,0.06)] xl:left-auto xl:right-0"
        >
          {/* Selection Status Header */}
          <div className="mb-3 flex items-center justify-between gap-2 rounded-[8px] border border-[#171717]/8 bg-[#f7f7f5] px-3 py-2">
            <div className="min-w-0">
              <p className="text-[11px] text-[#737373]">
                {!draftStart
                  ? 'คลิกเลือกวันเริ่มต้น'
                  : !draftEnd
                  ? 'คลิกเลือกวันสิ้นสุด'
                  : `ช่วงที่เลือก (${draftDaysCount} วัน)`}
              </p>
              <p className="truncate font-mono text-[12px] font-medium tabular-nums text-[#141413]">
                {draftStart && draftEnd
                  ? formatThaiDateRange(draftStart, draftEnd)
                  : draftStart
                  ? `${formatThaiShortDate(draftStart, true)} → ...`
                  : 'ยังไม่ระบุวันที่'}
              </p>
            </div>
            <button
              type="button"
              onClick={jumpToToday}
              className="shrink-0 rounded-[6px] border border-[#171717]/10 bg-white px-2.5 py-1 text-[11px] font-medium text-[#2c2a27] transition-colors duration-150 hover:bg-[#f4f4f2]"
            >
              วันนี้
            </button>
          </div>

          {/* Month Navigation */}
          <div className="mb-2 flex items-center justify-between">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="เดือนก่อนหน้า"
              className="flex h-9 w-9 items-center justify-center rounded-[8px] text-[#525252] transition-[background-color,color,transform] duration-150 hover:bg-[#f4f4f2] hover:text-[#141413] active:scale-[0.95]"
            >
              <ChevronLeft size={17} strokeWidth={1.7} />
            </button>

            <span className="text-[14px] font-medium tabular-nums text-[#141413]">
              {THAI_MONTHS_FULL[viewCursor.month]} {viewCursor.year}
            </span>

            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="เดือนถัดไป"
              className="flex h-9 w-9 items-center justify-center rounded-[8px] text-[#525252] transition-[background-color,color,transform] duration-150 hover:bg-[#f4f4f2] hover:text-[#141413] active:scale-[0.95]"
            >
              <ChevronRight size={17} strokeWidth={1.7} />
            </button>
          </div>

          {/* Weekday Labels */}
          <div className="mb-1 grid grid-cols-7 text-center">
            {WEEKDAYS_TH.map((wd) => (
              <span key={wd} className="py-1 text-[11px] font-medium text-[#85858b]">
                {wd}
              </span>
            ))}
          </div>

          {/* 6x7 Calendar Days Grid */}
          <div
            className="grid grid-cols-7 gap-y-0.5"
            onMouseLeave={() => setHoverIso(null)}
          >
            {cells.map((cell) => {
              const isStart = previewStart && cell.iso === previewStart;
              const isEnd = previewEnd && cell.iso === previewEnd;
              const isEdge = isStart || isEnd;
              const isBetween =
                previewStart &&
                previewEnd &&
                cell.iso > previewStart &&
                cell.iso < previewEnd;
              const isToday = cell.iso === todayIso;
              const isFuture = cell.iso > todayIso;

              return (
                <div
                  key={cell.iso}
                  className={`relative flex items-center justify-center ${
                    isBetween
                      ? 'bg-[#285245]/10'
                      : isStart && previewEnd && previewStart !== previewEnd
                      ? 'rounded-l-[8px] bg-[#285245]/10'
                      : isEnd && previewStart && previewStart !== previewEnd
                      ? 'rounded-r-[8px] bg-[#285245]/10'
                      : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleDayClick(cell.iso)}
                    onMouseEnter={() => {
                      if (draftStart && !draftEnd) setHoverIso(cell.iso);
                    }}
                    className={`relative flex h-9 w-9 flex-col items-center justify-center rounded-[8px] font-mono text-[12px] tabular-nums transition-[background-color,color,transform] duration-150 ease-unslop active:scale-[0.94] ${
                      isEdge
                        ? 'bg-[#285245] font-medium text-white shadow-[0_1px_2px_rgba(40,82,69,0.3)]'
                        : isBetween
                        ? 'font-medium text-[#1f4036] hover:bg-[#285245]/18'
                        : !cell.inMonth
                        ? 'text-[#c4c2bc] hover:bg-[#f4f4f2] hover:text-[#737373]'
                        : isFuture
                        ? 'text-[#a1a1aa] hover:bg-[#f4f4f2] hover:text-[#525252]'
                        : 'text-[#1f1b16] hover:bg-[#f4f4f2]'
                    }`}
                  >
                    <span>{cell.day}</span>
                    {isToday && (
                      <span
                        className={`absolute bottom-1 h-1 w-1 rounded-full ${
                          isEdge ? 'bg-white/90' : 'bg-[#285245]'
                        }`}
                      />
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Quick Range Presets & Apply Actions */}
          <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#171717]/8 pt-3">
            <div className="flex items-center gap-1">
              {[
                { label: '7 วัน', days: 7 },
                { label: '14 วัน', days: 14 },
                { label: '30 วัน', days: 30 }
              ].map((quick) => (
                <button
                  key={quick.days}
                  type="button"
                  onClick={() => {
                    const from = shiftIsoDays(todayIso, -(quick.days - 1));
                    setDraftStart(from);
                    setDraftEnd(todayIso);
                    const anchor = parseIsoLocal(todayIso);
                    setViewCursor({ year: anchor.getFullYear(), month: anchor.getMonth() });
                  }}
                  className="h-7 rounded-[6px] px-2 text-[11px] font-medium text-[#57554f] transition-colors duration-150 hover:bg-[#f4f4f2] hover:text-[#141413]"
                >
                  {quick.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="h-8 rounded-[7px] px-2.5 text-[12px] text-[#57554f] transition-colors duration-150 hover:bg-[#f4f4f2] hover:text-[#141413]"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                disabled={!draftStart}
                onClick={handleApply}
                className="h-8 rounded-[7px] bg-[#285245] px-3 text-[12px] font-medium text-white transition-[background-color,transform] duration-150 hover:bg-[#1f4036] active:scale-[0.97] disabled:opacity-45"
              >
                ใช้ช่วงเวลานี้
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
