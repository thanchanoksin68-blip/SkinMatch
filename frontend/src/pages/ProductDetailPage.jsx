import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Trash2 } from 'lucide-react';
import { apiRequest, LINE_LOGIN_URL } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ProductBottleArt from '../components/ProductBottleArt';
import { getStepMeta, getSkinTypeLabel, getConcernLabel } from '../constants/skinOptions';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, role, skinProfile } = useAuth();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState('');

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadDetail = async () => {
    setLoading(true);
    try {
      const data = await apiRequest(`/products/${id}`);
      setProduct(data.product);
      setReviews(data.reviews || []);
    } catch (_err) {
      setProduct(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, role]);

  const handleSaveList = async (listType) => {
    if (role === 'guest') {
      navigate('/login');
      return;
    }
    try {
      const res = await apiRequest('/member/saved', {
        method: 'POST',
        body: JSON.stringify({ productId: Number(id), listType })
      });
      setActionMsg(res.message);
    } catch (err) {
      setActionMsg(err.message);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmittingReview(true);
    try {
      const skinTag = skinProfile?.skinType
        ? `${getSkinTypeLabel(skinProfile.skinType)}`
        : 'สมาชิก LINE';
      await apiRequest('/member/reviews', {
        method: 'POST',
        body: JSON.stringify({
          productId: Number(id),
          rating,
          skinTypeTag: skinTag,
          comment
        })
      });
      setComment('');
      await loadDetail();
      setActionMsg('บันทึกรีวิวของคุณเรียบร้อยแล้ว');
    } catch (err) {
      setActionMsg(err.message);
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await apiRequest(`/member/reviews/${reviewId}`, { method: 'DELETE' });
      await loadDetail();
    } catch (_err) {}
  };

  if (loading) {
    return <div className="py-20 text-center text-[14px] text-[#7b7266]">กำลังโหลดข้อมูลผลิตภัณฑ์</div>;
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-16 text-center">
        <p className="text-[16px] font-medium text-[#1f1b16]">ไม่พบข้อมูลผลิตภัณฑ์สกินแคร์นี้</p>
        <Link
          to="/catalog"
          className="mt-3 inline-block text-[13px] text-[#285245] underline transition-colors duration-150 hover:text-[#1f4036]"
        >
          กลับไปหน้าแคตตาล็อก
        </Link>
      </div>
    );
  }

  const stepMeta = getStepMeta(product.step_category);
  const hasAlert = product.is_allergen_safe === false;
  const fullInciTokens = product.full_inci
    ? product.full_inci.split(/,\s*/).filter(Boolean)
    : [];

  return (
    <div className="mx-auto max-w-[1160px] px-6 py-10 lg:px-8">
      <Link
        to="/catalog"
        className="mb-6 inline-flex items-center gap-2 text-[13px] text-[#5e554a] transition-colors duration-150 hover:text-[#1f1b16]"
      >
        <ArrowLeft size={16} strokeWidth={1.5} />
        <span>กลับไปแคตตาล็อกสกินแคร์</span>
      </Link>

      {/* Main Product Card */}
      <div className="rounded-[16px] border border-[#1f1b16]/8 bg-[#fdfbf7] p-6 sm:p-8">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <ProductBottleArt product={product} large />
            <div className="mt-4 flex flex-wrap gap-2">
              {(product.suitable_skin_types || []).map((st) => (
                <span
                  key={st}
                  className="rounded-[6px] bg-[#efe9df] px-2.5 py-1 text-[12px] text-[#5e554a]"
                >
                  เหมาะกับ{getSkinTypeLabel(st)}
                </span>
              ))}
            </div>
          </div>

          <div className="md:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[12px] text-[#7b7266]">
                {stepMeta.code} · {stepMeta.label}
              </span>
              {product.match_score && (
                <span className="font-mono text-[13px] font-medium tabular-nums text-[#285245]">
                  ความเหมาะสมกับผิวคุณ {product.match_score}%
                </span>
              )}
            </div>

            <p className="mt-3 text-[13px] text-[#7b7266]">{product.brand}</p>
            <h1 className="mt-1 text-[26px] font-medium leading-[1.15] text-[#1f1b16] sm:text-[32px]">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="font-mono text-[28px] font-medium leading-none tabular-nums text-[#1f1b16]">
                ฿{Number(product.price).toLocaleString()}
              </span>
              <span className="font-mono text-[13px] tabular-nums text-[#7b7266]">
                {product.volume_ml} ml
              </span>
              {product.texture && (
                <span className="text-[13px] text-[#5e554a]">· {product.texture}</span>
              )}
            </div>

            {/* Allergen Screening Status */}
            <div
              className={`mt-5 flex items-start gap-2.5 rounded-[8px] border p-4 text-[13px] ${
                hasAlert
                  ? 'border-[#dc2626]/30 bg-[#dc2626]/6 text-[#b91c1c]'
                  : 'border-[#1f1b16]/8 bg-[#efe9df]/60 text-[#1f1b16]'
              }`}
            >
              <span
                className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                  hasAlert ? 'bg-[#dc2626]' : 'bg-[#16a34a]'
                }`}
              />
              <div>
                {hasAlert ? (
                  <>
                    <span className="block font-medium">พบส่วนผสมที่คุณตั้งค่าหลีกเลี่ยงไว้</span>
                    <span className="mt-0.5 block text-[12px]">
                      {product.matched_allergens?.map((a) => `${a.name_th} (${a.name_inci})`).join(', ')}
                    </span>
                  </>
                ) : (
                  <span>ไม่พบส่วนผสมที่ตรงกับรายการสารก่อภูมิแพ้ของคุณ</span>
                )}
              </div>
            </div>

            <p className="mt-5 text-[14px] leading-6 text-[#5e554a]">{product.description}</p>

            <div className="mt-4 text-[13px]">
              <span className="font-medium text-[#1f1b16]">ดูแลปัญหาผิว: </span>
              <span className="text-[#5e554a]">
                {(product.target_concerns || []).map(getConcernLabel).join(' · ')}
              </span>
            </div>

            {/* Actions */}
            <div className="mt-6 flex flex-wrap gap-2 border-t border-[#1f1b16]/8 pt-5">
              <button
                type="button"
                onClick={() => handleSaveList('routine_am')}
                className="inline-flex h-10 items-center rounded-[8px] bg-[#285245] px-4 text-[13px] font-medium text-[#fdfbf7] transition-colors duration-150 hover:bg-[#1f4036]"
              >
                เพิ่มเข้า Routine เช้า
              </button>
              <button
                type="button"
                onClick={() => handleSaveList('routine_pm')}
                className="inline-flex h-10 items-center rounded-[8px] border border-[#1f1b16]/8 bg-[#efe9df] px-4 text-[13px] font-medium text-[#1f1b16] transition-colors duration-150 hover:bg-[#e5ddd0]"
              >
                เพิ่มเข้า Routine เย็น
              </button>
              <button
                type="button"
                onClick={() => handleSaveList('wishlist')}
                className="inline-flex h-10 items-center rounded-[8px] border border-[#1f1b16]/8 bg-[#fdfbf7] px-4 text-[13px] text-[#5e554a] transition-colors duration-150 hover:text-[#1f1b16]"
              >
                บันทึก Wishlist
              </button>
              {product.external_url && (
                <a
                  href={product.external_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 items-center gap-1.5 rounded-[8px] border border-[#1f1b16]/8 bg-[#fdfbf7] px-4 text-[13px] text-[#1f1b16] transition-colors duration-150 hover:bg-[#efe9df]"
                >
                  <span>เช็กราคาร้านค้าจริง</span>
                  <ExternalLink size={15} strokeWidth={1.5} />
                </a>
              )}
            </div>

            {actionMsg && (
              <p className="mt-3 rounded-[8px] bg-[#efe9df] px-3 py-2 text-[13px] text-[#1f1b16]">
                {actionMsg.replace(/!+/g, '')}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Key Active & Irritant Analysis */}
      <div className="mt-8 rounded-[16px] border border-[#1f1b16]/8 bg-[#fdfbf7] p-6">
        <h2 className="text-[18px] font-medium text-[#1f1b16]">
          สารออกฤทธิ์หลักและสารเฝ้าระวังในสูตรนี้
        </h2>
        <div className="mt-4 divide-y divide-[#1f1b16]/8">
          {(product.ingredients || []).map((ing) => (
            <div key={ing.id} className="flex flex-wrap items-start justify-between gap-4 py-4">
              <div className="max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      ing.is_common_allergen ? 'bg-[#dc2626]' : 'bg-[#16a34a]'
                    }`}
                  />
                  <span className="text-[14px] font-medium text-[#1f1b16]">{ing.name_th}</span>
                  <span className="font-mono text-[12px] text-[#7b7266]">{ing.name_inci}</span>
                </div>
                <p className="mt-1 pl-3.5 text-[13px] text-[#5e554a]">{ing.benefits_desc}</p>
              </div>

              <span
                className={`rounded-[6px] px-2.5 py-1 text-[12px] ${
                  ing.irritation_level === 'high'
                    ? 'bg-[#dc2626]/8 text-[#b91c1c]'
                    : ing.irritation_level === 'medium'
                    ? 'bg-[#efe9df] text-[#5e554a]'
                    : 'bg-[#efe9df]/60 text-[#7b7266]'
                }`}
              >
                โอกาสระคายเคือง:{' '}
                {ing.irritation_level === 'high'
                  ? 'สูง'
                  : ing.irritation_level === 'medium'
                  ? 'ปานกลาง'
                  : 'ต่ำ'}
              </span>
            </div>
          ))}
        </div>

        {/* Authentic Full INCI Label */}
        {fullInciTokens.length > 0 && (
          <div className="mt-6 border-t border-[#1f1b16]/8 pt-5">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-[14px] font-medium text-[#1f1b16]">
                รายชื่อส่วนผสมทั้งหมดตามฉลากจริง (Full INCI declaration)
              </h3>
              <span className="font-mono text-[12px] tabular-nums text-[#7b7266]">
                {fullInciTokens.length} รายการ
              </span>
            </div>
            <p className="mt-2 font-mono text-[12px] leading-6 text-[#5e554a]">
              {product.full_inci}
            </p>
          </div>
        )}
      </div>

      {/* Member Reviews */}
      <div className="mt-8 rounded-[16px] border border-[#1f1b16]/8 bg-[#fdfbf7] p-6">
        <h2 className="text-[18px] font-medium text-[#1f1b16]">
          รีวิวจากผู้ใช้งานจริง ({reviews.length})
        </h2>

        {role === 'guest' ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#1f1b16]/8 bg-[#f7f4ee] p-4">
            <p className="text-[13px] text-[#5e554a]">
              เข้าสู่ระบบสมาชิกด้วย LINE เพื่อเขียนรีวิวผลลัพธ์การใช้งานตามสภาพผิวของคุณ
            </p>
            <a
              href={LINE_LOGIN_URL}
              className="inline-flex h-9 items-center rounded-[8px] bg-[#285245] px-4 text-[13px] font-medium text-[#fdfbf7] transition-[background-color,transform] duration-150 hover:bg-[#1f4036] active:scale-[0.98]"
            >
              เข้าสู่ระบบด้วย LINE
            </a>
          </div>
        ) : (
          <form
            onSubmit={handleReviewSubmit}
            className="mt-4 rounded-[10px] border border-[#1f1b16]/8 bg-[#f7f4ee] p-4"
          >
            <div className="flex items-center gap-3">
              <label className="text-[13px] font-medium text-[#1f1b16]">คะแนนความพึงพอใจ</label>
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="h-8 rounded-[6px] border border-[#1f1b16]/8 bg-[#fdfbf7] px-2.5 font-mono text-[13px]"
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {r}.0
                  </option>
                ))}
              </select>
            </div>
            <textarea
              rows={2}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="เขียนประสบการณ์หลังใช้งานจริง เช่น เนื้อสัมผัสหรืออาการระคายเคือง"
              className="mt-3 w-full rounded-[8px] border border-[#1f1b16]/8 bg-[#fdfbf7] p-3 text-[13px] focus:border-[#285245] focus:outline-none"
            />
            <button
              type="submit"
              disabled={submittingReview}
              className="mt-3 inline-flex h-9 items-center rounded-[8px] bg-[#285245] px-4 text-[13px] font-medium text-[#fdfbf7] hover:bg-[#1f4036]"
            >
              บันทึกรีวิว
            </button>
          </form>
        )}

        <div className="mt-5 space-y-3">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="rounded-[10px] border border-[#1f1b16]/8 bg-[#f7f4ee]/50 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-medium text-[#1f1b16]">{rev.display_name}</span>
                  {rev.skin_type_tag && (
                    <span className="rounded-[4px] bg-[#efe9df] px-2 py-0.5 text-[11px] text-[#5e554a]">
                      {rev.skin_type_tag}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[12px] tabular-nums text-[#5e554a]">
                    ★ {rev.rating}.0
                  </span>
                  {(role === 'admin' || (user && Number(user.id) === Number(rev.user_id))) && (
                    <button
                      type="button"
                      onClick={() => handleDeleteReview(rev.id)}
                      className="text-[#7b7266] transition-colors duration-150 hover:text-[#dc2626]"
                      title="ลบรีวิว"
                    >
                      <Trash2 size={15} strokeWidth={1.5} />
                    </button>
                  )}
                </div>
              </div>
              <p className="mt-2 text-[13px] leading-5 text-[#5e554a]">{rev.comment}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
