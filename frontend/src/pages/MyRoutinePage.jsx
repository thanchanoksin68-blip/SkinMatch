import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Trash2, ArrowRight } from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ProductBottleArt from '../components/ProductBottleArt';
import { getSkinTypeLabel, getConcernLabel, getStepMeta } from '../constants/skinOptions';

export default function MyRoutinePage() {
  const { user, role, skinProfile, loading: authLoading } = useAuth();
  const [savedItems, setSavedItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadSaved = async () => {
    setLoading(true);
    try {
      const data = await apiRequest('/member/saved');
      setSavedItems(data.items || []);
    } catch (_err) {
      setSavedItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (role === 'member' || role === 'admin') {
      loadSaved();
    }
  }, [role]);

  const removeSaved = async (savedId) => {
    try {
      await apiRequest(`/member/saved/${savedId}`, { method: 'DELETE' });
      setSavedItems((prev) => prev.filter((x) => x.saved_id !== savedId));
    } catch (_err) {}
  };

  if (authLoading) return null;
  if (role === 'guest') return <Navigate to="/login" replace />;

  const amItems = savedItems.filter((x) => x.list_type === 'routine_am');
  const pmItems = savedItems.filter((x) => x.list_type === 'routine_pm');
  const wishlistItems = savedItems.filter((x) => x.list_type === 'wishlist');

  const uniqueRoutineProducts = new Map();
  [...amItems, ...pmItems].forEach((x) => uniqueRoutineProducts.set(x.product.id, x.product.price));
  const totalRoutinePrice = [...uniqueRoutineProducts.values()].reduce((a, b) => a + b, 0);

  return (
    <div className="mx-auto max-w-[1440px] px-6 py-10 lg:px-8">
      {/* Member Profile Card */}
      <div className="rounded-[16px] border border-[#1f1b16]/8 bg-[#fdfbf7] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {user?.pictureUrl ? (
              <img
                src={user.pictureUrl}
                alt={user.displayName}
                className="h-14 w-14 rounded-[10px] object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-[10px] bg-[#efe9df] font-mono text-[14px] font-medium text-[#1f1b16]">
                LINE
              </div>
            )}

            <div>
              <p className="font-mono text-[12px] text-[#7b7266]">บัญชีสมาชิก LINE</p>
              <h1 className="mt-0.5 text-[24px] font-medium text-[#1f1b16]">{user?.displayName}</h1>
              {skinProfile ? (
                <p className="mt-1 text-[13px] text-[#5e554a]">
                  สภาพผิว {getSkinTypeLabel(skinProfile.skinType)} · งบตั้งต้น{' '}
                  <span className="font-mono tabular-nums text-[#1f1b16]">
                    ฿{skinProfile.budgetTotal?.toLocaleString()}
                  </span>{' '}
                  · {(skinProfile.concerns || []).map(getConcernLabel).join(', ')}
                </p>
              ) : (
                <p className="mt-1 text-[13px] text-[#7b7266]">ยังไม่ได้บันทึกโปรไฟล์สภาพผิว</p>
              )}
            </div>
          </div>

          <Link
            to="/quiz"
            className="inline-flex h-10 items-center gap-2 rounded-[8px] bg-[#285245] px-4 text-[13px] font-medium text-[#fdfbf7] transition-colors duration-150 hover:bg-[#1f4036]"
          >
            <span>ปรับปรุงโปรไฟล์ผิวและงบประมาณ</span>
            <ArrowRight size={16} strokeWidth={1.5} />
          </Link>
        </div>

        {skinProfile?.allergensDetail?.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#1f1b16]/8 pt-4">
            <span className="inline-flex items-center gap-2 text-[13px] text-[#5e554a]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#dc2626]" />
              สารก่อภูมิแพ้ที่คัดออกอัตโนมัติ:
            </span>
            {skinProfile.allergensDetail.map((a) => (
              <span
                key={a.id}
                className="rounded-[6px] bg-[#dc2626]/8 px-2.5 py-1 text-[12px] text-[#b91c1c]"
              >
                {a.name_th}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Routine Header */}
      <div className="mt-10 flex flex-wrap items-baseline justify-between gap-4">
        <h2 className="text-[22px] font-medium text-[#1f1b16]">ตารางดูแลผิวประจำวันของคุณ</h2>
        {totalRoutinePrice > 0 && (
          <span className="font-mono text-[14px] tabular-nums text-[#5e554a]">
            มูลค่ารวมในชุดดูแลผิว{' '}
            <span className="font-medium text-[#1f1b16]">
              ฿{totalRoutinePrice.toLocaleString()}
            </span>
          </span>
        )}
      </div>

      {loading ? (
        <div className="py-12 text-center text-[14px] text-[#7b7266]">กำลังโหลดรายการที่บันทึกไว้</div>
      ) : (
        <div className="mt-5 grid gap-6 lg:grid-cols-2">
          {/* Morning Routine */}
          <div className="rounded-[16px] border border-[#1f1b16]/8 bg-[#fdfbf7] p-6">
            <div className="flex items-baseline justify-between border-b border-[#1f1b16]/8 pb-4">
              <h3 className="text-[16px] font-medium text-[#1f1b16]">ขั้นตอนตอนเช้า (Morning)</h3>
              <span className="font-mono text-[12px] tabular-nums text-[#7b7266]">
                {amItems.length} รายการ
              </span>
            </div>

            {amItems.length === 0 ? (
              <p className="py-10 text-center text-[13px] text-[#7b7266]">
                ยังไม่มีสกินแคร์ในชุดตอนเช้า กดบันทึกได้จากหน้าวิเคราะห์ผิว
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {amItems.map((item) => {
                  const meta = getStepMeta(item.product.step_category);
                  return (
                    <div
                      key={item.saved_id}
                      className="flex items-center justify-between gap-3 rounded-[10px] border border-[#1f1b16]/8 bg-[#f7f4ee]/60 p-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <ProductBottleArt product={item.product} compact />
                        <div className="min-w-0">
                          <span className="font-mono text-[11px] text-[#7b7266]">
                            {meta.code} · {meta.label}
                          </span>
                          <Link
                            to={`/products/${item.product.id}`}
                            className="block truncate text-[14px] font-medium text-[#1f1b16] hover:text-[#285245]"
                          >
                            {item.product.brand} · {item.product.name}
                          </Link>
                          <span className="font-mono text-[13px] tabular-nums text-[#5e554a]">
                            ฿{item.product.price.toLocaleString()}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeSaved(item.saved_id)}
                        aria-label="ลบรายการ"
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] text-[#7b7266] transition-colors duration-150 hover:bg-[#dc2626]/8 hover:text-[#dc2626]"
                      >
                        <Trash2 size={16} strokeWidth={1.5} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Evening Routine */}
          <div className="rounded-[16px] border border-[#1f1b16]/8 bg-[#fdfbf7] p-6">
            <div className="flex items-baseline justify-between border-b border-[#1f1b16]/8 pb-4">
              <h3 className="text-[16px] font-medium text-[#1f1b16]">ขั้นตอนก่อนนอน (Evening)</h3>
              <span className="font-mono text-[12px] tabular-nums text-[#7b7266]">
                {pmItems.length} รายการ
              </span>
            </div>

            {pmItems.length === 0 ? (
              <p className="py-10 text-center text-[13px] text-[#7b7266]">
                ยังไม่มีสกินแคร์ในชุดก่อนนอน
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {pmItems.map((item) => {
                  const meta = getStepMeta(item.product.step_category);
                  return (
                    <div
                      key={item.saved_id}
                      className="flex items-center justify-between gap-3 rounded-[10px] border border-[#1f1b16]/8 bg-[#f7f4ee]/60 p-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <ProductBottleArt product={item.product} compact />
                        <div className="min-w-0">
                          <span className="font-mono text-[11px] text-[#7b7266]">
                            {meta.code} · {meta.label}
                          </span>
                          <Link
                            to={`/products/${item.product.id}`}
                            className="block truncate text-[14px] font-medium text-[#1f1b16] hover:text-[#285245]"
                          >
                            {item.product.brand} · {item.product.name}
                          </Link>
                          <span className="font-mono text-[13px] tabular-nums text-[#5e554a]">
                            ฿{item.product.price.toLocaleString()}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeSaved(item.saved_id)}
                        aria-label="ลบรายการ"
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] text-[#7b7266] transition-colors duration-150 hover:bg-[#dc2626]/8 hover:text-[#dc2626]"
                      >
                        <Trash2 size={16} strokeWidth={1.5} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Wishlist */}
      <div className="mt-8 rounded-[16px] border border-[#1f1b16]/8 bg-[#fdfbf7] p-6">
        <div className="flex items-baseline justify-between border-b border-[#1f1b16]/8 pb-4">
          <h3 className="text-[16px] font-medium text-[#1f1b16]">รายการที่สนใจ (Wishlist)</h3>
          <span className="font-mono text-[12px] tabular-nums text-[#7b7266]">
            {wishlistItems.length} รายการ
          </span>
        </div>

        {wishlistItems.length === 0 ? (
          <p className="py-8 text-center text-[13px] text-[#7b7266]">
            ยังไม่มีรายการที่บันทึกไว้ใน Wishlist
          </p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {wishlistItems.map((item) => (
              <div
                key={item.saved_id}
                className="flex items-center justify-between gap-3 rounded-[10px] border border-[#1f1b16]/8 bg-[#f7f4ee]/60 px-4 py-3"
              >
                <Link
                  to={`/products/${item.product.id}`}
                  className="truncate text-[13px] font-medium text-[#1f1b16] hover:text-[#285245]"
                >
                  {item.product.brand} · {item.product.name}{' '}
                  <span className="font-mono text-[#5e554a]">
                    (฿{item.product.price.toLocaleString()})
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => removeSaved(item.saved_id)}
                  className="text-[#7b7266] hover:text-[#dc2626]"
                >
                  <Trash2 size={15} strokeWidth={1.5} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
