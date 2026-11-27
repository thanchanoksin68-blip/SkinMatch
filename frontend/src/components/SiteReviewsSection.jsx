import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquarePlus, Pause, Pencil, Play, Star, Trash2, X } from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getSkinTypeLabel } from '../constants/skinOptions';

const HIGHLIGHT_OPTIONS = [
  'คัดกรองสารแพ้แม่น',
  'จัดเซ็ตตรงงบ',
  'อ่านฉลาก INCI ง่าย',
  'ใช้งานลื่นและเข้าใจง่าย'
];

const SKIN_FILTER_OPTIONS = [
  'ทั้งหมด',
  'ผิวแพ้ง่าย',
  'ผิวมัน',
  'ผิวผสม',
  'ผิวแห้ง',
  'ผิวธรรมดา'
];

function formatReviewDateTh(raw) {
  if (!raw) return '';
  const dt = new Date(raw);
  if (Number.isNaN(dt.getTime())) return '';
  return dt.toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

function StarRow({ rating, size = 14 }) {
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`${rating} จาก 5 ดาว`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={size}
          strokeWidth={1.6}
          className={
            n <= rating
              ? 'fill-[#d97706] text-[#d97706]'
              : 'fill-transparent text-[#d6cfc4]'
          }
        />
      ))}
    </div>
  );
}

function ReviewCard({ review, isMine }) {
  const initial = (review.display_name || 'U').trim().charAt(0).toUpperCase();

  return (
    <article
      className={`rounded-[14px] border bg-[#fdfbf7] p-5 transition-[border-color,box-shadow,transform] duration-200 ease-unslop hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-12px_rgba(31,27,22,0.12)] ${
        isMine
          ? 'border-[#285245]/35 hover:border-[#285245]/60'
          : 'border-[#1f1b16]/8 hover:border-[#1f1b16]/22'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <StarRow rating={review.rating} size={13} />
        {review.highlight_tag && (
          <span className="rounded-full bg-[#285245]/8 px-2.5 py-0.5 text-[11px] font-medium text-[#285245]">
            {review.highlight_tag}
          </span>
        )}
      </div>

      <p className="mt-3.5 text-[13.5px] leading-[1.65] text-[#2c2721] [text-wrap:pretty]">
        “{review.comment}”
      </p>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#1f1b16]/8 pt-3.5">
        <div className="flex min-w-0 items-center gap-2.5">
          {review.picture_url ? (
            <img
              src={review.picture_url}
              alt={review.display_name}
              className="h-8 w-8 shrink-0 rounded-full object-cover ring-1 ring-[#1f1b16]/10"
            />
          ) : (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#efe9df] font-mono text-[12px] font-medium text-[#285245]">
              {initial}
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-[13px] font-medium text-[#1f1b16]">
                {review.display_name}
              </span>
              {isMine && (
                <span className="shrink-0 rounded bg-[#285245] px-1.5 py-0.5 text-[10px] font-medium text-white">
                  ของคุณ
                </span>
              )}
            </div>
            {review.skin_type_tag && (
              <span className="block text-[11px] text-[#7b7266]">{review.skin_type_tag}</span>
            )}
          </div>
        </div>

        <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#7b7266]">
          {formatReviewDateTh(review.updated_at || review.created_at)}
        </span>
      </div>
    </article>
  );
}

export default function SiteReviewsSection() {
  const { user, role, skinProfile } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({
    averageRating: 0,
    totalCount: 0,
    ratingBreakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
  });
  const [myReview, setMyReview] = useState(null);
  const [loading, setLoading] = useState(true);

  const [skinFilter, setSkinFilter] = useState('ทั้งหมด');
  const [isPaused, setIsPaused] = useState(false);

  // Inline Write/Edit Form State
  const [formOpen, setFormOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [highlightTag, setHighlightTag] = useState(HIGHLIGHT_OPTIONS[0]);
  const [skinTypeTag, setSkinTypeTag] = useState('ผิวแพ้ง่าย');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadSiteReviews = async () => {
    try {
      const data = await apiRequest('/site-reviews');
      setReviews(data.reviews || []);
      setSummary(
        data.summary || {
          averageRating: 0,
          totalCount: 0,
          ratingBreakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
        }
      );
      setMyReview(data.myReview || null);
    } catch (_err) {
      setReviews([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSiteReviews();
  }, [role, user?.id]);

  const openForm = () => {
    setFeedback({ type: '', text: '' });
    if (myReview) {
      setRating(Number(myReview.rating) || 5);
      setHighlightTag(myReview.highlight_tag || HIGHLIGHT_OPTIONS[0]);
      setSkinTypeTag(myReview.skin_type_tag || 'ผิวแพ้ง่าย');
      setComment(myReview.comment || '');
    } else {
      setRating(5);
      setHighlightTag(HIGHLIGHT_OPTIONS[0]);
      setSkinTypeTag(
        skinProfile?.skin_type ? getSkinTypeLabel(skinProfile.skin_type) : 'ผิวแพ้ง่าย'
      );
      setComment('');
    }
    setFormOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (comment.trim().length < 4) {
      setFeedback({ type: 'error', text: 'กรุณากรอกข้อความรีวิวอย่างน้อย 4 ตัวอักษร' });
      return;
    }
    setSubmitting(true);
    setFeedback({ type: '', text: '' });
    try {
      const res = await apiRequest('/member/site-review', {
        method: 'PUT',
        body: JSON.stringify({
          rating,
          highlightTag,
          skinTypeTag,
          comment: comment.trim()
        })
      });
      setFeedback({ type: 'ok', text: res.message });
      setFormOpen(false);
      await loadSiteReviews();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteMine = async () => {
    if (!window.confirm('ยืนยันลบรีวิวเว็บไซต์ของคุณ?')) return;
    setSubmitting(true);
    try {
      const res = await apiRequest('/member/site-review', { method: 'DELETE' });
      setFeedback({ type: 'ok', text: res.message });
      setFormOpen(false);
      await loadSiteReviews();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const filteredReviews = useMemo(() => {
    if (skinFilter === 'ทั้งหมด') return reviews;
    return reviews.filter((r) => r.skin_type_tag === skinFilter);
  }, [reviews, skinFilter]);

  // Split into 3 balanced columns for infinite downward vertical loop
  const columns = useMemo(() => {
    const cols = [[], [], []];
    filteredReviews.forEach((rev, idx) => {
      cols[idx % 3].push(rev);
    });
    return cols;
  }, [filteredReviews]);

  const shouldLoop = filteredReviews.length >= 4;
  const colDurations = ['34s', '42s', '37s'];

  return (
    <section className="mx-auto max-w-[1440px] border-t border-[#1f1b16]/8 px-6 pt-20 pb-8 lg:px-8">
      {/* Editorial Trust Summary Card */}
      <div className="rounded-[16px] border border-[#1f1b16]/8 bg-[#fdfbf7] p-6 sm:p-8">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          {/* Left: Heading + Big Average Score */}
          <div className="lg:col-span-5">
            <p className="font-mono text-[12px] text-[#7b7266]">เสียงจากผู้ใช้งานจริง</p>
            <h2 className="mt-1.5 text-[28px] font-medium leading-[1.18] tracking-[-0.015em] text-[#1f1b16] [text-wrap:balance] sm:text-[34px]">
              ผู้ใช้งานพูดถึง SkinMatch อย่างไร
            </h2>

            <div className="mt-5 flex items-end gap-4">
              <span
                style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
                className="text-[54px] leading-none tabular-nums text-[#1f1b16]"
              >
                {summary.totalCount > 0 ? summary.averageRating.toFixed(1) : '—'}
              </span>
              <div className="pb-1">
                <StarRow rating={Math.round(summary.averageRating)} size={16} />
                <p className="mt-1 font-mono text-[12px] tabular-nums text-[#5e554a]">
                  จาก {summary.totalCount} รีวิวผู้ใช้จริง
                </p>
              </div>
            </div>
          </div>

          {/* Center: 5 -> 1 Star Distribution */}
          <div className="space-y-2 lg:col-span-4">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = Number(summary.ratingBreakdown?.[star] || 0);
              const pct =
                summary.totalCount > 0 ? Math.round((count / summary.totalCount) * 100) : 0;
              return (
                <div key={star} className="flex items-center gap-2.5 text-[12px]">
                  <span className="w-8 shrink-0 font-mono tabular-nums text-[#5e554a]">
                    {star} ★
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#efe9df]">
                    <div
                      style={{ width: `${pct}%` }}
                      className="h-full rounded-full bg-[#285245] transition-[width] duration-300 ease-unslop"
                    />
                  </div>
                  <span className="w-8 shrink-0 text-right font-mono tabular-nums text-[#7b7266]">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Right: Write / Edit Review CTA */}
          <div className="flex flex-col items-start gap-2.5 lg:col-span-3 lg:items-end">
            {role === 'guest' ? (
              <>
                <Link
                  to="/login"
                  className="inline-flex h-11 items-center gap-2 rounded-[9px] bg-[#285245] px-5 text-[14px] font-medium text-[#fdfbf7] transition-[background-color,transform] duration-150 ease-unslop hover:bg-[#1f4036] active:scale-[0.98]"
                >
                  <MessageSquarePlus size={16} strokeWidth={1.7} />
                  <span>เข้าสู่ระบบเพื่อเขียนรีวิว</span>
                </Link>
                <p className="text-[12px] text-[#7b7266] lg:text-right">
                  สมาชิกสามารถให้คะแนนและแบ่งปันประสบการณ์ใช้งานเว็บได้
                </p>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => (formOpen ? setFormOpen(false) : openForm())}
                  className="inline-flex h-11 items-center gap-2 rounded-[9px] bg-[#285245] px-5 text-[14px] font-medium text-[#fdfbf7] transition-[background-color,transform] duration-150 ease-unslop hover:bg-[#1f4036] active:scale-[0.98]"
                >
                  {formOpen ? (
                    <>
                      <X size={16} strokeWidth={1.7} />
                      <span>ปิดฟอร์มรีวิว</span>
                    </>
                  ) : myReview ? (
                    <>
                      <Pencil size={15} strokeWidth={1.7} />
                      <span>แก้ไขรีวิวของฉัน</span>
                    </>
                  ) : (
                    <>
                      <MessageSquarePlus size={16} strokeWidth={1.7} />
                      <span>เขียนรีวิวเว็บไซต์</span>
                    </>
                  )}
                </button>
                <p className="text-[12px] text-[#7b7266] lg:text-right">
                  {myReview
                    ? `คุณให้คะแนนไว้ ${myReview.rating}.0 ดาว · แก้ไขได้ตลอดเวลา`
                    : '1 บัญชีเขียนและอัปเดตรีวิวเว็บของตัวเองได้ 1 รายการ'}
                </p>
              </>
            )}
          </div>
        </div>

        {/* Feedback Banner */}
        {feedback.text && (
          <div
            className={`mt-5 flex items-center justify-between rounded-[9px] border px-4 py-2.5 text-[13px] ${
              feedback.type === 'error'
                ? 'border-[#dc2626]/25 bg-[#dc2626]/6 text-[#b91c1c]'
                : 'border-[#285245]/25 bg-[#285245]/8 text-[#1f4036]'
            }`}
          >
            <span>{feedback.text}</span>
            <button
              type="button"
              onClick={() => setFeedback({ type: '', text: '' })}
              className="ml-4 text-[12px] underline transition-opacity hover:opacity-75"
            >
              ปิด
            </button>
          </div>
        )}

        {/* Collapsible Inline Write / Edit Review Form */}
        {formOpen && role !== 'guest' && (
          <form
            onSubmit={handleSubmit}
            className="animate-enter mt-6 rounded-[12px] border border-[#1f1b16]/10 bg-[#f7f4ee] p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-[15px] font-medium text-[#1f1b16]">
                {myReview ? 'แก้ไขรีวิวเว็บไซต์ของคุณ' : 'แบ่งปันประสบการณ์ใช้งาน SkinMatch'}
              </h3>

              {/* Interactive 5-Star Picker */}
              <div className="flex items-center gap-2">
                <span className="text-[12px] text-[#5e554a]">คะแนนความพึงพอใจ</span>
                <div
                  className="inline-flex items-center gap-1"
                  onMouseLeave={() => setHoverRating(0)}
                >
                  {[1, 2, 3, 4, 5].map((n) => {
                    const active = n <= (hoverRating || rating);
                    return (
                      <button
                        key={n}
                        type="button"
                        aria-label={`ให้คะแนน ${n} ดาว`}
                        onMouseEnter={() => setHoverRating(n)}
                        onClick={() => setRating(n)}
                        className="flex h-8 w-8 items-center justify-center rounded-[6px] transition-[background-color,transform] duration-150 hover:bg-[#efe9df] active:scale-[0.92]"
                      >
                        <Star
                          size={18}
                          strokeWidth={1.6}
                          className={
                            active
                              ? 'fill-[#d97706] text-[#d97706]'
                              : 'fill-transparent text-[#b8afa2]'
                          }
                        />
                      </button>
                    );
                  })}
                </div>
                <span className="font-mono text-[13px] font-medium tabular-nums text-[#1f1b16]">
                  {rating}.0
                </span>
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {/* Highlight Tag */}
              <div>
                <label className="block text-[12px] font-medium text-[#5e554a]">
                  จุดที่ประทับใจที่สุด
                </label>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {HIGHLIGHT_OPTIONS.map((tag) => {
                    const active = highlightTag === tag;
                    return (
                      <button
                        key={tag}
                        type="button"
                        disabled={active}
                        onClick={() => setHighlightTag(tag)}
                        className={`h-8 rounded-[7px] border px-3 text-[12px] transition-colors duration-150 ${
                          active
                            ? 'border-[#285245] bg-[#285245] font-medium text-white disabled:cursor-default'
                            : 'border-[#1f1b16]/10 bg-[#fdfbf7] text-[#5e554a] hover:border-[#1f1b16]/25 hover:text-[#1f1b16]'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Skin Type */}
              <div>
                <label className="block text-[12px] font-medium text-[#5e554a]">สภาพผิวของคุณ</label>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {SKIN_FILTER_OPTIONS.slice(1).map((st) => {
                    const active = skinTypeTag === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        disabled={active}
                        onClick={() => setSkinTypeTag(st)}
                        className={`h-8 rounded-[7px] border px-3 text-[12px] transition-colors duration-150 ${
                          active
                            ? 'border-[#1f1b16] bg-[#1f1b16] font-medium text-white disabled:cursor-default'
                            : 'border-[#1f1b16]/10 bg-[#fdfbf7] text-[#5e554a] hover:border-[#1f1b16]/25 hover:text-[#1f1b16]'
                        }`}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between">
                <label className="text-[12px] font-medium text-[#5e554a]">ข้อความรีวิว</label>
                <span className="font-mono text-[11px] tabular-nums text-[#7b7266]">
                  {comment.length} / 600
                </span>
              </div>
              <textarea
                rows={3}
                maxLength={600}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="เล่าประสบการณ์การใช้งานเว็บ SkinMatch เช่น ความแม่นยำในการคัดกรองสารแพ้ หรือการจัดเซ็ตตามงบ..."
                className="mt-1.5 w-full rounded-[9px] border border-[#1f1b16]/12 bg-[#fdfbf7] p-3 text-[13.5px] text-[#1f1b16] placeholder-[#7b7266] focus:border-[#285245] focus:outline-none"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                {myReview && (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleDeleteMine}
                    className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-[#dc2626]/25 bg-[#dc2626]/6 px-3 text-[12.5px] font-medium text-[#b91c1c] transition-colors duration-150 hover:bg-[#dc2626]/12"
                  >
                    <Trash2 size={14} strokeWidth={1.6} />
                    <span>ลบรีวิวของฉัน</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="h-9 rounded-[8px] border border-[#1f1b16]/12 bg-[#fdfbf7] px-4 text-[13px] text-[#5e554a] transition-colors duration-150 hover:bg-[#efe9df] hover:text-[#1f1b16]"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-9 rounded-[8px] bg-[#285245] px-5 text-[13px] font-medium text-white transition-[background-color,transform] duration-150 hover:bg-[#1f4036] active:scale-[0.98] disabled:opacity-60"
                >
                  {submitting
                    ? 'กำลังบันทึก...'
                    : myReview
                    ? 'อัปเดตรีวิว'
                    : 'โพสต์รีวิวเว็บไซต์'}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>

      {/* Filter Bar & Loop Playback Controls */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {SKIN_FILTER_OPTIONS.map((opt) => {
            const active = skinFilter === opt;
            const count =
              opt === 'ทั้งหมด'
                ? reviews.length
                : reviews.filter((r) => r.skin_type_tag === opt).length;
            return (
              <button
                key={opt}
                type="button"
                disabled={active}
                onClick={() => setSkinFilter(opt)}
                className={`h-9 rounded-[8px] px-3.5 text-[13px] tabular-nums transition-colors duration-150 ${
                  active
                    ? 'bg-[#285245] font-medium text-[#fdfbf7] disabled:cursor-default'
                    : 'border border-[#1f1b16]/8 bg-[#fdfbf7] text-[#5e554a] hover:border-[#1f1b16]/20 hover:bg-[#efe9df]/60 hover:text-[#1f1b16]'
                }`}
              >
                {opt} ({count})
              </button>
            );
          })}
        </div>

        {shouldLoop && (
          <div className="flex items-center gap-3">
            <span className="hidden text-[12px] text-[#7b7266] sm:inline">
              ชี้การ์ดเพื่อหยุดอ่าน
            </span>
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              className="inline-flex h-8 items-center gap-1.5 rounded-[8px] border border-[#1f1b16]/10 bg-[#fdfbf7] px-3 text-[12px] font-medium text-[#5e554a] transition-colors duration-150 hover:bg-[#efe9df] hover:text-[#1f1b16]"
            >
              {isPaused ? (
                <>
                  <Play size={13} strokeWidth={1.8} />
                  <span>เล่นต่อ</span>
                </>
              ) : (
                <>
                  <Pause size={13} strokeWidth={1.8} />
                  <span>หยุดเลื่อน</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Reviews Wall: 3-Column Infinite Downward Loop OR Static Grid for small filtered sets */}
      <div className="mt-6">
        {loading ? (
          <div className="py-16 text-center text-[14px] text-[#7b7266]">กำลังโหลดรีวิวผู้ใช้งาน...</div>
        ) : filteredReviews.length === 0 ? (
          <div className="rounded-[14px] border border-dashed border-[#1f1b16]/12 bg-[#fdfbf7] py-14 text-center">
            <p className="text-[15px] font-medium text-[#1f1b16]">
              ยังไม่มีรีวิวสำหรับกลุ่ม{skinFilter}
            </p>
            <button
              type="button"
              onClick={() => setSkinFilter('ทั้งหมด')}
              className="mt-3 h-9 rounded-[8px] border border-[#1f1b16]/12 bg-[#f7f4ee] px-4 text-[13px] font-medium text-[#1f1b16] transition-colors hover:bg-[#efe9df]"
            >
              ดูรีวิวทั้งหมด
            </button>
          </div>
        ) : !shouldLoop ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredReviews.map((rev) => (
              <ReviewCard
                key={rev.id}
                review={rev}
                isMine={Boolean(user && Number(user.id) === Number(rev.user_id))}
              />
            ))}
          </div>
        ) : (
          <>
            {/* Desktop / Tablet: 3-Column Infinite Downward Vertical Loop */}
            <div
              data-paused={isPaused ? 'true' : 'false'}
              className="review-wall review-marquee-mask hidden h-[520px] grid-cols-2 gap-4 overflow-hidden md:grid lg:grid-cols-3"
            >
              {columns.map((colItems, colIdx) => {
                if (colItems.length === 0) return null;
                return (
                  <div
                    key={colIdx}
                    className={`overflow-hidden ${colIdx === 2 ? 'hidden lg:block' : ''}`}
                  >
                    <div
                      className="animate-review-slide-down flex flex-col"
                      style={{ animationDuration: colDurations[colIdx] }}
                    >
                      {/* Half A */}
                      <div className="flex flex-col gap-4 pb-4">
                        {colItems.map((rev) => (
                          <ReviewCard
                            key={`a-${rev.id}`}
                            review={rev}
                            isMine={Boolean(user && Number(user.id) === Number(rev.user_id))}
                          />
                        ))}
                      </div>
                      {/* Half B (identical clone for seamless infinite loop N -> 1) */}
                      <div aria-hidden="true" className="flex flex-col gap-4 pb-4">
                        {colItems.map((rev) => (
                          <ReviewCard
                            key={`b-${rev.id}`}
                            review={rev}
                            isMine={Boolean(user && Number(user.id) === Number(rev.user_id))}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Mobile: Single-Column Infinite Downward Vertical Loop */}
            <div
              data-paused={isPaused ? 'true' : 'false'}
              className="review-wall review-marquee-mask h-[480px] overflow-hidden md:hidden"
            >
              <div
                className="animate-review-slide-down flex flex-col"
                style={{ animationDuration: `${Math.max(24, filteredReviews.length * 4)}s` }}
              >
                <div className="flex flex-col gap-4 pb-4">
                  {filteredReviews.map((rev) => (
                    <ReviewCard
                      key={`ma-${rev.id}`}
                      review={rev}
                      isMine={Boolean(user && Number(user.id) === Number(rev.user_id))}
                    />
                  ))}
                </div>
                <div aria-hidden="true" className="flex flex-col gap-4 pb-4">
                  {filteredReviews.map((rev) => (
                    <ReviewCard
                      key={`mb-${rev.id}`}
                      review={rev}
                      isMine={Boolean(user && Number(user.id) === Number(rev.user_id))}
                    />
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
