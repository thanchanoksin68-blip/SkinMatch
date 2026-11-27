import React, { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  KeyRound,
  Package,
  FlaskConical,
  Users,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  ExternalLink,
  Globe,
  ArrowUpRight,
  Upload,
  Search
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  SKIN_TYPES,
  SKIN_CONCERNS,
  STEP_CATEGORIES,
  getSkinTypeLabel,
  getStepMeta
} from '../constants/skinOptions';
import AdminDashboardOverview from '../components/AdminDashboardOverview';
import { getPresetRange } from '../components/DateRangePicker';

function AuthChannelBadge({ provider, role }) {
  if (role === 'admin' || provider === 'admin') {
    return (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-[6px] border border-[#171717]/10 bg-[#f4f4f5] px-2.5 py-1 text-[12px] font-medium text-[#171717]">
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#171717]" />
        <span>ผู้ดูแลระบบ (Admin)</span>
      </span>
    );
  }
  if (provider === 'line') {
    return (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-[6px] border border-[#16a34a]/20 bg-[#16a34a]/8 px-2.5 py-1 text-[12px] font-medium text-[#15803d]">
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#16a34a]" />
        <span>LINE Login</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-[6px] border border-[#285245]/20 bg-[#285245]/8 px-2.5 py-1 text-[12px] font-medium text-[#285245]">
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#285245]" />
      <span>สมัครไอดี (Username)</span>
    </span>
  );
}

export default function AdminDashboardPage() {
  const { user, role, loading: authLoading, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [dateRange, setDateRange] = useState(() => getPresetRange('7d'));
  const [dashLoading, setDashLoading] = useState(false);
  const [dashData, setDashData] = useState(null);
  const [products, setProducts] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [loginLogs, setLoginLogs] = useState([]);
  const [reviewsList, setReviewsList] = useState([]);
  const [siteReviewsList, setSiteReviewsList] = useState([]);
  const [statusMsg, setStatusMsg] = useState('');
  const [uploadingImg, setUploadingImg] = useState(false);

  // Category & Search Filters inside Admin Tabs
  const [authChannelFilter, setAuthChannelFilter] = useState('all');
  const [productStepFilter, setProductStepFilter] = useState('all');
  const [productSearch, setProductSearch] = useState('');
  const [ingredientTypeFilter, setIngredientTypeFilter] = useState('all');

  // Product Form State
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [prodForm, setProdForm] = useState({
    name: '',
    brand: '',
    step_category: 'serum',
    usage_time: 'both',
    price: 390,
    volume_ml: 30,
    texture: '',
    image_url: '',
    suitable_skin_types: ['oily', 'sensitive'],
    target_concerns: ['acne'],
    description: '',
    full_inci: '',
    external_url: 'https://www.watsons.co.th',
    ingredient_ids: []
  });

  // Ingredient Form State
  const [showIngForm, setShowIngForm] = useState(false);
  const [editingIngId, setEditingIngId] = useState(null);
  const [ingForm, setIngForm] = useState({
    name_inci: '',
    name_th: '',
    category: 'active',
    is_common_allergen: false,
    irritation_level: 'low',
    benefits_desc: ''
  });

  const dashReqIdRef = useRef(0);

  const buildDashboardUrl = (rangeObj) => {
    const params = new URLSearchParams({ range: rangeObj.preset });
    if (rangeObj.from) params.set('from', rangeObj.from);
    if (rangeObj.to) params.set('to', rangeObj.to);
    return `/admin/dashboard?${params.toString()}`;
  };

  const fetchDashboardRange = async (rangeObj) => {
    const reqId = ++dashReqIdRef.current;
    setDashLoading(true);
    try {
      const d = await apiRequest(buildDashboardUrl(rangeObj));
      if (reqId === dashReqIdRef.current) {
        setDashData(d);
      }
    } catch (err) {
      if (reqId === dashReqIdRef.current) {
        setStatusMsg(err.message);
      }
    } finally {
      if (reqId === dashReqIdRef.current) {
        setDashLoading(false);
      }
    }
  };

  const handleDateRangeChange = (nextRange) => {
    if (
      nextRange.preset === dateRange.preset &&
      nextRange.from === dateRange.from &&
      nextRange.to === dateRange.to
    ) {
      return;
    }
    setDateRange(nextRange);
    fetchDashboardRange(nextRange);
  };

  const loadAllAdminData = async (rangeObj = dateRange) => {
    try {
      const [d, p, i, u, r, sr] = await Promise.all([
        apiRequest(buildDashboardUrl(rangeObj)),
        apiRequest('/admin/products'),
        apiRequest('/ingredients'),
        apiRequest('/admin/users'),
        apiRequest('/admin/reviews'),
        apiRequest('/admin/site-reviews')
      ]);
      setDashData(d);
      setProducts(p.products || []);
      setIngredients(i.ingredients || []);
      setUsersList(u.users || []);
      setLoginLogs(u.loginLogs || []);
      setReviewsList(r.reviews || []);
      setSiteReviewsList(sr.siteReviews || []);
    } catch (err) {
      setStatusMsg(err.message);
    }
  };

  useEffect(() => {
    if (role === 'admin') {
      loadAllAdminData(dateRange);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  if (authLoading) return null;
  if (role !== 'admin') return <Navigate to="/admin/login" replace />;

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const handleReconnectMySQL = async () => {
    setStatusMsg('กำลังตรวจสอบการเชื่อมต่อฐานข้อมูล MySQL พอร์ต 3307');
    try {
      const res = await apiRequest('/admin/reconnect-mysql', { method: 'POST' });
      setStatusMsg(res.message);
      await loadAllAdminData();
    } catch (err) {
      setStatusMsg(`สถานะพอร์ต 3307: ${err.message}`);
    }
  };

  const handleImageFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์รูปภาพได้'));
        reader.readAsDataURL(file);
      });

      const res = await apiRequest('/admin/upload-image', {
        method: 'POST',
        body: JSON.stringify({ filename: file.name, dataUrl })
      });
      setProdForm((prev) => ({ ...prev, image_url: res.imageUrl }));
      setStatusMsg(`อัปโหลดไฟล์รูปภาพ ${res.filename} เก็บใน Backend เรียบร้อยแล้ว`);
    } catch (err) {
      setStatusMsg(err.message);
    } finally {
      setUploadingImg(false);
    }
  };

  const openNewProduct = () => {
    setEditingProductId(null);
    setProdForm({
      name: '',
      brand: '',
      step_category: productStepFilter !== 'all' ? productStepFilter : 'serum',
      usage_time: 'both',
      price: 390,
      volume_ml: 30,
      texture: '',
      image_url: '',
      suitable_skin_types: ['oily', 'sensitive'],
      target_concerns: ['acne', 'redness'],
      description: '',
      full_inci: '',
      external_url: 'https://www.watsons.co.th',
      ingredient_ids: [9, 11]
    });
    setShowProductForm(true);
  };

  const openEditProduct = (p) => {
    setEditingProductId(p.id);
    setProdForm({
      name: p.name,
      brand: p.brand,
      step_category: p.step_category,
      usage_time: p.usage_time || 'both',
      price: p.price,
      volume_ml: p.volume_ml,
      texture: p.texture || '',
      image_url: p.image_url || '',
      suitable_skin_types: p.suitable_skin_types || [],
      target_concerns: p.target_concerns || [],
      description: p.description || '',
      full_inci: p.full_inci || '',
      external_url: p.external_url || '',
      ingredient_ids: (p.ingredients || []).map((x) => x.id)
    });
    setShowProductForm(true);
  };

  const submitProductForm = async (e) => {
    e.preventDefault();
    try {
      if (editingProductId) {
        await apiRequest(`/admin/products/${editingProductId}`, {
          method: 'PUT',
          body: JSON.stringify(prodForm)
        });
        setStatusMsg('อัปเดตข้อมูลผลิตภัณฑ์และซิงก์ลงฐานข้อมูลเรียบร้อยแล้ว');
      } else {
        await apiRequest('/admin/products', {
          method: 'POST',
          body: JSON.stringify(prodForm)
        });
        setStatusMsg('เพิ่มผลิตภัณฑ์สกินแคร์ใหม่และซิงก์ลงฐานข้อมูลเรียบร้อยแล้ว');
      }
      setShowProductForm(false);
      await loadAllAdminData();
    } catch (err) {
      setStatusMsg(err.message);
    }
  };

  const deleteProduct = async (prod) => {
    if (
      !window.confirm(
        `ยืนยันการลบ "${prod.brand} · ${prod.name}"?\nระบบจะลบข้อมูลที่ผูกกันในฐานข้อมูลแบบ Cascade (ความสัมพันธ์ส่วนผสม, Routine ของผู้ใช้ และรีวิวสินค้านี้) โดยอัตโนมัติ`
      )
    ) {
      return;
    }
    try {
      const res = await apiRequest(`/admin/products/${prod.id}`, { method: 'DELETE' });
      setStatusMsg(res.message);
      await loadAllAdminData();
    } catch (err) {
      setStatusMsg(err.message);
    }
  };

  const openNewIngredient = () => {
    setEditingIngId(null);
    setIngForm({
      name_inci: '',
      name_th: '',
      category: 'active',
      is_common_allergen: false,
      irritation_level: 'low',
      benefits_desc: ''
    });
    setShowIngForm(true);
  };

  const openEditIngredient = (ing) => {
    setEditingIngId(ing.id);
    setIngForm({
      name_inci: ing.name_inci,
      name_th: ing.name_th,
      category: ing.category || 'active',
      is_common_allergen: Boolean(ing.is_common_allergen),
      irritation_level: ing.irritation_level || 'low',
      benefits_desc: ing.benefits_desc || ''
    });
    setShowIngForm(true);
  };

  const submitIngForm = async (e) => {
    e.preventDefault();
    try {
      if (editingIngId) {
        await apiRequest(`/admin/ingredients/${editingIngId}`, {
          method: 'PUT',
          body: JSON.stringify(ingForm)
        });
        setStatusMsg('อัปเดตข้อมูลส่วนผสมเรียบร้อยแล้ว');
      } else {
        await apiRequest('/admin/ingredients', {
          method: 'POST',
          body: JSON.stringify(ingForm)
        });
        setStatusMsg('เพิ่มส่วนผสมใหม่เรียบร้อยแล้ว');
      }
      setShowIngForm(false);
      await loadAllAdminData();
    } catch (err) {
      setStatusMsg(err.message);
    }
  };

  const deleteIngredient = async (ing) => {
    if (
      !window.confirm(
        `ยืนยันการลบส่วนผสม "${ing.name_th}"?\nระบบจะลบความสัมพันธ์ในตารางสินค้าและรายการสารแพ้ของผู้ใช้แบบ Cascade โดยอัตโนมัติ`
      )
    ) {
      return;
    }
    try {
      const res = await apiRequest(`/admin/ingredients/${ing.id}`, { method: 'DELETE' });
      setStatusMsg(res.message);
      await loadAllAdminData();
    } catch (err) {
      setStatusMsg(err.message);
    }
  };

  const deleteUserAdmin = async (u) => {
    if (
      !window.confirm(
        `ยืนยันการลบบัญชี "${u.display_name}"?\nระบบฐานข้อมูลจะทำ Cascade Delete ลบโปรไฟล์ผิว รายการสารแพ้ ตาราง Routine รีวิว และประวัติล็อกอินของบัญชีนี้ออกพร้อมกันทั้งหมด`
      )
    ) {
      return;
    }
    try {
      const res = await apiRequest(`/admin/users/${u.id}`, { method: 'DELETE' });
      setStatusMsg(res.message);
      await loadAllAdminData();
    } catch (err) {
      setStatusMsg(err.message);
    }
  };

  const deleteReviewAdmin = async (id) => {
    try {
      const res = await apiRequest(`/admin/reviews/${id}`, { method: 'DELETE' });
      setStatusMsg(res.message);
      await loadAllAdminData();
    } catch (err) {
      setStatusMsg(err.message);
    }
  };

  const deleteSiteReviewAdmin = async (id) => {
    if (!window.confirm('ยืนยันลบรีวิวเว็บไซต์รายการนี้?')) return;
    try {
      const res = await apiRequest(`/admin/site-reviews/${id}`, { method: 'DELETE' });
      setStatusMsg(res.message);
      await loadAllAdminData();
    } catch (err) {
      setStatusMsg(err.message);
    }
  };

  const toggleArrayValue = (arr, val) =>
    arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val];

  const maxAllergenCount = Math.max(
    1,
    ...(dashData?.topAllergens || []).map((a) => Number(a.user_count || 0))
  );

  // Filtered lists
  const lineUsersCount = usersList.filter(
    (u) => u.role === 'member' && u.auth_provider === 'line'
  ).length;
  const localUsersCount = usersList.filter(
    (u) => u.role === 'member' && u.auth_provider === 'local'
  ).length;
  const adminUsersCount = usersList.filter((u) => u.role === 'admin').length;

  const filteredAuthUsers = usersList.filter((u) => {
    if (authChannelFilter === 'all') return true;
    if (authChannelFilter === 'admin') return u.role === 'admin';
    return u.role === 'member' && u.auth_provider === authChannelFilter;
  });

  const filteredProducts = products.filter((p) => {
    if (productStepFilter !== 'all' && p.step_category !== productStepFilter) return false;
    if (productSearch.trim()) {
      const q = productSearch.trim().toLowerCase();
      const hay = `${p.brand} ${p.name} ${p.full_inci || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const filteredIngredients = ingredients.filter((ing) => {
    if (ingredientTypeFilter === 'allergen') return Boolean(ing.is_common_allergen);
    if (ingredientTypeFilter === 'active') return !ing.is_common_allergen;
    return true;
  });

  return (
    <div className="flex min-h-screen bg-[#f6f6f5] text-[#171717]">
      {/* Fixed 240px Graphite Sidebar with 5 Categories */}
      <aside className="sticky top-0 flex h-screen w-[240px] shrink-0 flex-col justify-between border-r border-[#171717]/8 bg-[#111113] p-4 text-[#ededed]">
        <div>
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-[8px] px-2 py-2 transition-colors duration-150 hover:bg-[#19191b]"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 18 18"
              fill="none"
              aria-hidden="true"
              className="text-[#ededed]"
            >
              <rect
                x="2"
                y="2"
                width="14"
                height="14"
                rx="4"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <circle cx="9" cy="9" r="3" fill="currentColor" />
            </svg>
            <span className="text-[15px] font-medium text-[#ededed]">SkinMatch Admin</span>
          </Link>
          <p className="px-2 text-[12px] text-[#85858b]">{user?.displayName || 'admin'}</p>

          <p className="mt-6 mb-2 px-2 text-[12px] text-[#85858b]">หมวดหมู่การจัดการ</p>
          <nav className="space-y-1">
            {[
              { id: 'dashboard', label: 'ภาพรวมระบบ', icon: LayoutDashboard },
              {
                id: 'auth_accounts',
                label: 'บัญชีการเข้าสู่ระบบ',
                icon: KeyRound,
                count: usersList.length
              },
              {
                id: 'products',
                label: 'ผลิตภัณฑ์สกินแคร์',
                icon: Package,
                count: products.length
              },
              {
                id: 'ingredients',
                label: 'ส่วนผสมและสารแพ้',
                icon: FlaskConical,
                count: ingredients.length
              },
              { id: 'users', label: 'โปรไฟล์ผิวและรีวิว', icon: Users }
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  type="button"
                  key={item.id}
                  disabled={active}
                  onClick={() => {
                    if (!active) setActiveTab(item.id);
                  }}
                  style={
                    active ? { boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12)' } : undefined
                  }
                  className={`flex h-9 w-full items-center justify-between rounded-[8px] px-2.5 text-left text-[13px] transition-colors duration-150 ease-unslop ${
                    active
                      ? 'bg-[#232325] font-medium text-[#ededed] disabled:cursor-default'
                      : 'text-[#a1a1a6] hover:bg-[#19191b] hover:text-[#ededed]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span className="flex w-4 shrink-0 items-center justify-center text-[#85858b]">
                      <Icon size={16} strokeWidth={1.5} />
                    </span>
                    <span>{item.label}</span>
                  </span>
                  {item.count !== undefined && (
                    <span className="font-mono text-[11px] tabular-nums text-[#85858b]">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-[#ededed]/8 pt-3">
          <Link
            to="/"
            className="group flex h-10 items-center justify-between rounded-[9px] border border-[#ededed]/12 bg-[#1c1c1f] px-3 text-[13px] font-medium text-[#f3f3f4] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] transition-[background-color,border-color,color,transform] duration-150 ease-unslop hover:border-[#285245]/70 hover:bg-[#232625] active:scale-[0.98]"
          >
            <span className="flex items-center gap-2.5">
              <Globe size={15} strokeWidth={1.7} className="shrink-0 text-[#4ade80]" />
              <span>กลับหน้าหลัก</span>
            </span>
            <ArrowUpRight
              size={14}
              strokeWidth={1.75}
              className="shrink-0 text-[#85858b] transition-[transform,color] duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#ededed]"
            />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex h-10 w-full items-center gap-2.5 rounded-[9px] border border-[#e5484d]/24 bg-[#e5484d]/10 px-3 text-left text-[13px] font-medium text-[#f87171] transition-[background-color,border-color,color,transform] duration-150 ease-unslop hover:border-[#e5484d]/40 hover:bg-[#e5484d]/18 hover:text-[#fca5a5] active:scale-[0.98]"
          >
            <LogOut size={15} strokeWidth={1.7} className="shrink-0" />
            <span>ออกจากระบบ</span>
          </button>
        </div>
      </aside>

      {/* Main Content Canvas */}
      <main className="flex-1 px-6 py-8 lg:px-8">
        <div className="mx-auto max-w-[1360px]">
          {statusMsg && (
            <div className="mb-6 flex items-center justify-between rounded-[8px] border border-[#171717]/10 bg-white px-4 py-3 text-[13px] text-[#171717]">
              <span>{statusMsg}</span>
              <button
                type="button"
                onClick={() => setStatusMsg('')}
                className="ml-4 shrink-0 text-[12px] text-[#737373] underline hover:text-[#171717]"
              >
                ปิด
              </button>
            </div>
          )}

          {/* ==================== TAB 1: DASHBOARD ==================== */}
          {activeTab === 'dashboard' && dashData && (
            <AdminDashboardOverview
              dashData={dashData}
              dashLoading={dashLoading}
              dateRange={dateRange}
              onDateRangeChange={handleDateRangeChange}
              products={products}
              onNavigateTab={setActiveTab}
              onSelectProductStep={(stepCat) => {
                setProductStepFilter(stepCat);
                setActiveTab('products');
              }}
            />
          )}

          {/* ==================== TAB 2 (NEW CATEGORY): LOGIN ACCOUNTS & CHANNELS ==================== */}
          {activeTab === 'auth_accounts' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-[28px] font-medium leading-[1.2] text-[#171717]">
                  หมวดหมู่บัญชีการเข้าสู่ระบบ ({usersList.length})
                </h1>
                <p className="mt-1 text-[13px] text-[#525252]">
                  แยกแสดงผู้ใช้งานที่ล็อกอินด้วย LINE Login กับผู้ใช้งานที่สมัครไอดี Username/Password พร้อมรองรับ Cascade Delete เชื่อมตรงกับฐานข้อมูล
                </p>
              </div>

              {/* Channel Summary Cards */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-[12px] border border-[#171717]/8 bg-white p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] text-[#525252]">เข้าสู่ระบบด้วย LINE Login</span>
                    <AuthChannelBadge provider="line" role="member" />
                  </div>
                  <p className="mt-3 font-mono text-[28px] font-medium leading-none tabular-nums text-[#171717]">
                    {lineUsersCount}
                  </p>
                  <p className="mt-2 text-[12px] text-[#737373]">
                    ซิงก์ชื่อและ LINE User ID ผ่าน OAuth 2.0
                  </p>
                </div>

                <div className="rounded-[12px] border border-[#171717]/8 bg-white p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] text-[#525252]">สมัครไอดี (Username / Password)</span>
                    <AuthChannelBadge provider="local" role="member" />
                  </div>
                  <p className="mt-3 font-mono text-[28px] font-medium leading-none tabular-nums text-[#171717]">
                    {localUsersCount}
                  </p>
                  <p className="mt-2 text-[12px] text-[#737373]">
                    เข้ารหัสรหัสผ่านด้วย bcrypt ในตาราง users
                  </p>
                </div>

                <div className="rounded-[12px] border border-[#171717]/8 bg-white p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] text-[#525252]">ผู้ดูแลระบบหลังบ้าน</span>
                    <AuthChannelBadge provider="admin" role="admin" />
                  </div>
                  <p className="mt-3 font-mono text-[28px] font-medium leading-none tabular-nums text-[#171717]">
                    {adminUsersCount}
                  </p>
                  <p className="mt-2 text-[12px] text-[#737373]">
                    สิทธิ์จัดการข้อมูล CRUD และ Cascade Delete
                  </p>
                </div>
              </div>

              {/* Channel Filter Pills */}
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: 'all', label: `ทั้งหมด (${usersList.length})` },
                  { id: 'line', label: `LINE Login (${lineUsersCount})` },
                  { id: 'local', label: `สมัครไอดี Username (${localUsersCount})` },
                  { id: 'admin', label: `ผู้ดูแลระบบ (${adminUsersCount})` }
                ].map((f) => (
                  <button
                    type="button"
                    key={f.id}
                    onClick={() => setAuthChannelFilter(f.id)}
                    className={`h-9 rounded-[8px] px-3.5 text-[13px] transition-colors duration-150 ${
                      authChannelFilter === f.id
                        ? 'bg-[#171717] font-medium text-white'
                        : 'border border-[#171717]/10 bg-white text-[#525252] hover:text-[#171717]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Accounts Table */}
              <div className="overflow-hidden rounded-[12px] border border-[#171717]/8 bg-white">
                <table className="w-full text-left text-[13px]">
                  <thead className="border-b border-[#171717]/8 bg-[#f4f4f5] text-[12px] text-[#525252]">
                    <tr>
                      <th className="px-4 py-3 font-medium">รหัส</th>
                      <th className="px-4 py-3 font-medium">ชื่อที่แสดงผล</th>
                      <th className="px-4 py-3 font-medium">ช่องทางการเข้าสู่ระบบ</th>
                      <th className="px-4 py-3 font-medium">ไอดีอ้างอิง (Username / LINE UID)</th>
                      <th className="px-4 py-3 font-medium">เข้าสู่ระบบล่าสุด</th>
                      <th className="px-4 py-3 font-medium">ข้อมูลที่ผูกอยู่ (Cascade)</th>
                      <th className="px-4 py-3 text-right font-medium">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#171717]/8">
                    {filteredAuthUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-[#fafafa]">
                        <td className="px-4 py-3 font-mono text-[12px] tabular-nums text-[#737373]">
                          #{u.id}
                        </td>
                        <td className="px-4 py-3 font-medium text-[#171717]">{u.display_name}</td>
                        <td className="px-4 py-3">
                          <AuthChannelBadge provider={u.auth_provider} role={u.role} />
                        </td>
                        <td className="px-4 py-3 font-mono text-[12px] text-[#525252]">
                          {u.username ? `@${u.username}` : u.line_user_id || '—'}
                        </td>
                        <td className="px-4 py-3 font-mono text-[12px] tabular-nums text-[#525252]">
                          {u.last_login_at || '—'}{' '}
                          <span className="text-[#737373]">({u.login_count} ครั้ง)</span>
                        </td>
                        <td className="px-4 py-3 text-[12px] text-[#525252]">
                          {u.role === 'admin' ? (
                            <span className="text-[#737373]">บัญชีผู้ดูแลหลัก</span>
                          ) : (
                            <span className="font-mono text-[11px] tabular-nums">
                              โปรไฟล์:{u.skin_type ? '1' : '0'} · สารแพ้:{u.allergens.length} · Routine:{u.saved_count} · รีวิว:{u.review_count}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {u.role !== 'admin' ? (
                            <button
                              type="button"
                              onClick={() => deleteUserAdmin(u)}
                              title="ลบบัญชีและข้อมูลที่ผูกอยู่ทั้งหมด (Cascade Delete)"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[#737373] transition-colors hover:bg-[#dc2626]/8 hover:text-[#dc2626]"
                            >
                              <Trash2 size={15} strokeWidth={1.5} />
                            </button>
                          ) : (
                            <span className="font-mono text-[11px] text-[#a1a1aa]">ป้องกันการลบ</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Login Audit History Table */}
              <div className="rounded-[12px] border border-[#171717]/8 bg-white p-6">
                <h2 className="text-[16px] font-medium text-[#171717]">
                  ประวัติการเข้าสู่ระบบล่าสุด ({loginLogs.length})
                </h2>
                <p className="mt-0.5 text-[12px] text-[#737373]">
                  บันทึกทุกครั้งที่มีการเข้าสู่ระบบผ่าน LINE OAuth 2.0 หรือ Username/Password (ลบอัตโนมัติแบบ Cascade เมื่อลบบัญชีผู้ใช้)
                </p>

                <div className="mt-4 divide-y divide-[#171717]/8">
                  {loginLogs.slice(0, 12).map((lg) => (
                    <div
                      key={lg.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-[13px]"
                    >
                      <div className="flex items-center gap-3">
                        <AuthChannelBadge provider={lg.auth_provider} role={lg.role} />
                        <span className="font-medium text-[#171717]">{lg.display_name}</span>
                        <span className="font-mono text-[12px] text-[#737373]">{lg.identifier}</span>
                      </div>
                      <span className="font-mono text-[12px] tabular-nums text-[#525252]">
                        {lg.logged_in_at}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 3: PRODUCTS CRUD + CATEGORY FILTER ==================== */}
          {activeTab === 'products' && (
            <div>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-[28px] font-medium leading-[1.2] text-[#171717]">
                    จัดการผลิตภัณฑ์สกินแคร์ ({filteredProducts.length} / {products.length})
                  </h1>
                  <p className="mt-1 text-[13px] text-[#525252]">
                    กรองตามหมวดหมู่ อัปโหลดไฟล์รูปขวด แก้ไข Full INCI และลบข้อมูลแบบ Cascade Delete เชื่อมตรงกับฐานข้อมูล
                  </p>
                </div>

                <button
                  type="button"
                  onClick={openNewProduct}
                  className="inline-flex h-9 items-center gap-2 rounded-[8px] bg-[#285245] px-4 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-[#1f4036]"
                >
                  <Plus size={16} strokeWidth={1.5} />
                  <span>เพิ่มสกินแคร์ใหม่</span>
                </button>
              </div>

              {/* Category Filter Bar + Search */}
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setProductStepFilter('all')}
                    className={`h-9 rounded-[8px] px-3.5 text-[13px] transition-colors ${
                      productStepFilter === 'all'
                        ? 'bg-[#171717] font-medium text-white'
                        : 'border border-[#171717]/10 bg-white text-[#525252] hover:text-[#171717]'
                    }`}
                  >
                    ทุกหมวดหมู่ ({products.length})
                  </button>
                  {STEP_CATEGORIES.map((sc) => {
                    const count = products.filter((p) => p.step_category === sc.value).length;
                    return (
                      <button
                        type="button"
                        key={sc.value}
                        onClick={() => setProductStepFilter(sc.value)}
                        className={`h-9 rounded-[8px] px-3.5 text-[13px] transition-colors ${
                          productStepFilter === sc.value
                            ? 'bg-[#285245] font-medium text-white'
                            : 'border border-[#171717]/10 bg-white text-[#525252] hover:text-[#171717]'
                        }`}
                      >
                        {sc.code} {sc.label} ({count})
                      </button>
                    );
                  })}
                </div>

                <div className="relative min-w-[240px]">
                  <Search
                    size={15}
                    strokeWidth={1.5}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#737373]"
                  />
                  <input
                    type="text"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="ค้นหาแบรนด์ ชื่อสินค้า หรือ INCI..."
                    className="h-9 w-full rounded-[8px] border border-[#171717]/10 bg-white pr-3 pl-9 text-[13px] outline-none focus:border-[#285245]"
                  />
                </div>
              </div>

              {showProductForm && (
                <form
                  onSubmit={submitProductForm}
                  className="mb-6 rounded-[12px] border border-[#171717]/12 bg-white p-6"
                >
                  <h2 className="text-[16px] font-medium text-[#171717]">
                    {editingProductId ? 'แก้ไขข้อมูลผลิตภัณฑ์' : 'เพิ่มผลิตภัณฑ์สกินแคร์ใหม่'}
                  </h2>

                  <div className="mt-4 grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="text-[13px] text-[#525252]">แบรนด์</label>
                      <input
                        required
                        value={prodForm.brand}
                        onChange={(e) => setProdForm({ ...prodForm, brand: e.target.value })}
                        className="mt-1 h-10 w-full rounded-[8px] border border-[#171717]/12 bg-[#fafafa] px-3 text-[13px]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-[13px] text-[#525252]">ชื่อผลิตภัณฑ์</label>
                      <input
                        required
                        value={prodForm.name}
                        onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                        className="mt-1 h-10 w-full rounded-[8px] border border-[#171717]/12 bg-[#fafafa] px-3 text-[13px]"
                      />
                    </div>

                    <div>
                      <label className="text-[13px] text-[#525252]">หมวดหมู่ขั้นตอน</label>
                      <select
                        value={prodForm.step_category}
                        onChange={(e) => setProdForm({ ...prodForm, step_category: e.target.value })}
                        className="mt-1 h-10 w-full rounded-[8px] border border-[#171717]/12 bg-[#fafafa] px-3 text-[13px]"
                      >
                        {STEP_CATEGORIES.map((s) => (
                          <option key={s.value} value={s.value}>
                            {s.code} · {s.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[13px] text-[#525252]">ราคาจำหน่าย (บาท)</label>
                      <input
                        type="number"
                        required
                        value={prodForm.price}
                        onChange={(e) => setProdForm({ ...prodForm, price: Number(e.target.value) })}
                        className="mt-1 h-10 w-full rounded-[8px] border border-[#171717]/12 bg-[#fafafa] px-3 font-mono text-[13px]"
                      />
                    </div>

                    <div>
                      <label className="text-[13px] text-[#525252]">ปริมาณ (ml / g)</label>
                      <input
                        type="number"
                        value={prodForm.volume_ml}
                        onChange={(e) =>
                          setProdForm({ ...prodForm, volume_ml: Number(e.target.value) })
                        }
                        className="mt-1 h-10 w-full rounded-[8px] border border-[#171717]/12 bg-[#fafafa] px-3 font-mono text-[13px]"
                      />
                    </div>
                  </div>

                  {/* Product Image Upload */}
                  <div className="mt-4 rounded-[10px] border border-[#171717]/8 bg-[#fafafa] p-4">
                    <label className="block text-[13px] font-medium text-[#171717]">
                      รูปภาพขวดผลิตภัณฑ์ (อัปโหลดเก็บใน Backend หรือระบุลิงก์ URL)
                    </label>
                    <div className="mt-2 flex flex-wrap items-center gap-4">
                      {prodForm.image_url && (
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[8px] border border-[#171717]/8 bg-white p-1">
                          <img
                            src={prodForm.image_url}
                            alt="Preview"
                            className="h-full w-full object-contain"
                          />
                        </div>
                      )}

                      <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[8px] border border-[#171717]/12 bg-white px-4 text-[13px] font-medium text-[#171717] transition-colors duration-150 hover:bg-[#f4f4f5]">
                        <Upload size={15} strokeWidth={1.5} />
                        <span>{uploadingImg ? 'กำลังอัปโหลด...' : 'เลือกไฟล์รูปภาพจากเครื่อง'}</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/avif"
                          onChange={handleImageFileSelect}
                          className="hidden"
                        />
                      </label>

                      <input
                        type="text"
                        value={prodForm.image_url}
                        onChange={(e) => setProdForm({ ...prodForm, image_url: e.target.value })}
                        placeholder="http://localhost:4000/uploads/products/..."
                        className="h-10 min-w-[260px] flex-1 rounded-[8px] border border-[#171717]/12 bg-white px-3 font-mono text-[12px]"
                      />
                    </div>
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-[13px] text-[#525252]">เนื้อสัมผัส</label>
                      <input
                        value={prodForm.texture}
                        onChange={(e) => setProdForm({ ...prodForm, texture: e.target.value })}
                        placeholder="เช่น เจลใสไม่มีฟอง ซึมไว"
                        className="mt-1 h-10 w-full rounded-[8px] border border-[#171717]/12 bg-[#fafafa] px-3 text-[13px]"
                      />
                    </div>
                    <div>
                      <label className="text-[13px] text-[#525252]">ลิงก์ร้านค้าอ้างอิง (Watsons / Konvy)</label>
                      <input
                        value={prodForm.external_url}
                        onChange={(e) => setProdForm({ ...prodForm, external_url: e.target.value })}
                        className="mt-1 h-10 w-full rounded-[8px] border border-[#171717]/12 bg-[#fafafa] px-3 font-mono text-[12px]"
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="text-[13px] text-[#525252]">สภาพผิวที่เหมาะสม</label>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {SKIN_TYPES.map((st) => (
                        <button
                          type="button"
                          key={st.value}
                          onClick={() =>
                            setProdForm({
                              ...prodForm,
                              suitable_skin_types: toggleArrayValue(
                                prodForm.suitable_skin_types,
                                st.value
                              )
                            })
                          }
                          className={`h-8 rounded-[6px] border px-3 text-[12px] transition-colors duration-150 ${
                            prodForm.suitable_skin_types.includes(st.value)
                              ? 'border-[#285245] bg-[#285245] font-medium text-white hover:bg-[#1f4036]'
                              : 'border-[#171717]/12 bg-white text-[#525252] hover:border-[#171717]/25 hover:bg-[#f4f4f5] hover:text-[#171717]'
                          }`}
                        >
                          {st.short}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="text-[13px] text-[#525252]">ปัญหาผิวที่ดูแล</label>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {SKIN_CONCERNS.map((c) => (
                        <button
                          type="button"
                          key={c.value}
                          onClick={() =>
                            setProdForm({
                              ...prodForm,
                              target_concerns: toggleArrayValue(prodForm.target_concerns, c.value)
                            })
                          }
                          className={`h-8 rounded-[6px] border px-3 text-[12px] transition-colors duration-150 ${
                            prodForm.target_concerns.includes(c.value)
                              ? 'border-[#285245] bg-[#285245] font-medium text-white hover:bg-[#1f4036]'
                              : 'border-[#171717]/12 bg-white text-[#525252] hover:border-[#171717]/25 hover:bg-[#f4f4f5] hover:text-[#171717]'
                          }`}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="text-[13px] text-[#525252]">
                      ผูกสารสำคัญและสารก่อภูมิแพ้สำหรับการคำนวณคะแนน
                    </label>
                    <div className="mt-2 flex max-h-36 flex-wrap gap-1.5 overflow-y-auto rounded-[8px] border border-[#171717]/8 bg-[#fafafa] p-3">
                      {ingredients.map((ing) => (
                        <button
                          type="button"
                          key={ing.id}
                          onClick={() =>
                            setProdForm({
                              ...prodForm,
                              ingredient_ids: toggleArrayValue(prodForm.ingredient_ids, ing.id)
                            })
                          }
                          className={`rounded-[6px] border px-2.5 py-1 text-[12px] transition-colors duration-150 ${
                            prodForm.ingredient_ids.includes(ing.id)
                              ? ing.is_common_allergen
                                ? 'border-[#dc2626] bg-[#dc2626] text-white hover:bg-[#b91c1c]'
                                : 'border-[#285245] bg-[#285245] text-white hover:bg-[#1f4036]'
                              : 'border-[#171717]/10 bg-white text-[#525252] hover:border-[#171717]/25 hover:bg-[#f4f4f5] hover:text-[#171717]'
                          }`}
                        >
                          {ing.name_th}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-[13px] text-[#525252]">คำอธิบายผลิตภัณฑ์</label>
                      <textarea
                        rows={3}
                        value={prodForm.description}
                        onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                        className="mt-1 w-full rounded-[8px] border border-[#171717]/12 bg-[#fafafa] p-3 text-[13px]"
                      />
                    </div>
                    <div>
                      <label className="text-[13px] text-[#525252]">
                        รายชื่อส่วนผสมทั้งหมดตามฉลากจริง (Full INCI)
                      </label>
                      <textarea
                        rows={3}
                        value={prodForm.full_inci}
                        onChange={(e) => setProdForm({ ...prodForm, full_inci: e.target.value })}
                        placeholder="Aqua, Glycerin, Ceramide NP..."
                        className="mt-1 w-full rounded-[8px] border border-[#171717]/12 bg-[#fafafa] p-3 font-mono text-[12px]"
                      />
                    </div>
                  </div>

                  <div className="mt-5 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowProductForm(false)}
                      className="h-9 rounded-[8px] border border-[#171717]/12 px-4 text-[13px] text-[#525252] transition-colors duration-150 hover:bg-[#f4f4f5] hover:text-[#171717]"
                    >
                      ยกเลิก
                    </button>
                    <button
                      type="submit"
                      className="h-9 rounded-[8px] bg-[#285245] px-5 text-[13px] font-medium text-white transition-[background-color,transform] duration-150 hover:bg-[#1f4036] active:scale-[0.98]"
                    >
                      บันทึกผลิตภัณฑ์
                    </button>
                  </div>
                </form>
              )}

              {/* Products Table */}
              <div className="overflow-hidden rounded-[12px] border border-[#171717]/8 bg-white">
                <table className="w-full text-left text-[13px]">
                  <thead className="border-b border-[#171717]/8 bg-[#f4f4f5] text-[12px] text-[#525252]">
                    <tr>
                      <th className="px-4 py-3 font-medium">รหัส</th>
                      <th className="px-4 py-3 font-medium">ผลิตภัณฑ์</th>
                      <th className="px-4 py-3 font-medium">หมวดหมู่</th>
                      <th className="px-4 py-3 text-right font-medium">ปริมาณ</th>
                      <th className="px-4 py-3 text-right font-medium">ราคา</th>
                      <th className="px-4 py-3 font-medium">สารสำคัญ / สารแพ้</th>
                      <th className="px-4 py-3 text-right font-medium">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#171717]/8">
                    {filteredProducts.map((p) => {
                      const meta = getStepMeta(p.step_category);
                      return (
                        <tr key={p.id} className="hover:bg-[#fafafa]">
                          <td className="px-4 py-3 font-mono text-[12px] tabular-nums text-[#737373]">
                            {String(p.id).padStart(2, '0')}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              {p.image_url && (
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] border border-[#171717]/8 bg-white p-1">
                                  <img
                                    src={p.image_url}
                                    alt={p.name}
                                    className="h-full w-full object-contain"
                                  />
                                </div>
                              )}
                              <div>
                                <span className="block font-medium text-[#171717]">
                                  {p.brand} · {p.name}
                                </span>
                                <span className="block text-[12px] text-[#737373]">
                                  {(p.suitable_skin_types || []).map(getSkinTypeLabel).join(', ')}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-[12px] text-[#525252]">
                            <span className="mr-1.5 font-mono text-[#737373]">{meta.code}</span>
                            {meta.label}
                          </td>
                          <td className="px-4 py-3 text-right font-mono text-[12px] tabular-nums text-[#525252]">
                            {p.volume_ml} ml
                          </td>
                          <td className="px-4 py-3 text-right font-mono font-medium tabular-nums text-[#171717]">
                            ฿{Number(p.price).toLocaleString()}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-1">
                              {(p.ingredients || []).slice(0, 3).map((ing) => (
                                <span
                                  key={ing.id}
                                  className={`rounded-[4px] px-2 py-0.5 text-[11px] ${
                                    ing.is_common_allergen
                                      ? 'bg-[#dc2626]/8 text-[#dc2626]'
                                      : 'bg-[#f4f4f5] text-[#525252]'
                                  }`}
                                >
                                  {ing.name_th}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => openEditProduct(p)}
                              className="mr-1 inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[#525252] hover:bg-[#f4f4f5] hover:text-[#171717]"
                            >
                              <Pencil size={15} strokeWidth={1.5} />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteProduct(p)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[#737373] hover:bg-[#dc2626]/8 hover:text-[#dc2626]"
                            >
                              <Trash2 size={15} strokeWidth={1.5} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==================== TAB 4: INGREDIENTS CRUD + CATEGORY FILTER ==================== */}
          {activeTab === 'ingredients' && (
            <div>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-[28px] font-medium leading-[1.2] text-[#171717]">
                    ฐานข้อมูลส่วนผสมและสารก่อภูมิแพ้ ({filteredIngredients.length} / {ingredients.length})
                  </h1>
                  <p className="mt-1 text-[13px] text-[#525252]">
                    กำหนดสถานะสารก่อภูมิแพ้เฝ้าระวังและซิงก์ความสัมพันธ์แบบ Cascade Delete กับตารางสินค้าและผู้ใช้
                  </p>
                </div>

                <button
                  type="button"
                  onClick={openNewIngredient}
                  className="inline-flex h-9 items-center gap-2 rounded-[8px] bg-[#285245] px-4 text-[13px] font-medium text-white transition-[background-color,transform] duration-150 hover:bg-[#1f4036] active:scale-[0.98]"
                >
                  <Plus size={16} strokeWidth={1.5} />
                  <span>เพิ่มส่วนผสม INCI</span>
                </button>
              </div>

              <div className="mb-5 flex flex-wrap items-center gap-2">
                {[
                  { id: 'all', label: `ทั้งหมด (${ingredients.length})` },
                  {
                    id: 'allergen',
                    label: `สารก่อภูมิแพ้เฝ้าระวัง (${
                      ingredients.filter((x) => x.is_common_allergen).length
                    })`
                  },
                  {
                    id: 'active',
                    label: `สารออกฤทธิ์บำรุงผิว (${
                      ingredients.filter((x) => !x.is_common_allergen).length
                    })`
                  }
                ].map((f) => (
                  <button
                    type="button"
                    key={f.id}
                    onClick={() => setIngredientTypeFilter(f.id)}
                    className={`h-9 rounded-[8px] px-3.5 text-[13px] transition-colors ${
                      ingredientTypeFilter === f.id
                        ? 'bg-[#171717] font-medium text-white'
                        : 'border border-[#171717]/10 bg-white text-[#525252] hover:text-[#171717]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {showIngForm && (
                <form
                  onSubmit={submitIngForm}
                  className="mb-6 rounded-[12px] border border-[#171717]/12 bg-white p-6"
                >
                  <h2 className="text-[16px] font-medium text-[#171717]">
                    {editingIngId ? 'แก้ไขข้อมูลส่วนผสม' : 'เพิ่มส่วนผสมใหม่'}
                  </h2>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-[13px] text-[#525252]">ชื่อสากล (INCI name)</label>
                      <input
                        required
                        value={ingForm.name_inci}
                        onChange={(e) => setIngForm({ ...ingForm, name_inci: e.target.value })}
                        className="mt-1 h-10 w-full rounded-[8px] border border-[#171717]/12 bg-[#fafafa] px-3 font-mono text-[13px]"
                      />
                    </div>
                    <div>
                      <label className="text-[13px] text-[#525252]">ชื่อภาษาไทย</label>
                      <input
                        required
                        value={ingForm.name_th}
                        onChange={(e) => setIngForm({ ...ingForm, name_th: e.target.value })}
                        className="mt-1 h-10 w-full rounded-[8px] border border-[#171717]/12 bg-[#fafafa] px-3 text-[13px]"
                      />
                    </div>
                    <div>
                      <label className="text-[13px] text-[#525252]">โอกาสการระคายเคือง</label>
                      <select
                        value={ingForm.irritation_level}
                        onChange={(e) =>
                          setIngForm({ ...ingForm, irritation_level: e.target.value })
                        }
                        className="mt-1 h-10 w-full rounded-[8px] border border-[#171717]/12 bg-[#fafafa] px-3 text-[13px]"
                      >
                        <option value="low">ต่ำ (Low)</option>
                        <option value="medium">ปานกลาง (Medium)</option>
                        <option value="high">สูง (High)</option>
                      </select>
                    </div>
                    <div className="flex items-center pt-6">
                      <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-[#171717]">
                        <input
                          type="checkbox"
                          checked={ingForm.is_common_allergen}
                          onChange={(e) =>
                            setIngForm({ ...ingForm, is_common_allergen: e.target.checked })
                          }
                          className="accent-[#dc2626]"
                        />
                        <span>จัดเป็นสารก่อภูมิแพ้ในตัวกรองหน้าบ้าน</span>
                      </label>
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="text-[13px] text-[#525252]">คำอธิบายสรรพคุณหรือข้อควรระวัง</label>
                    <textarea
                      rows={2}
                      value={ingForm.benefits_desc}
                      onChange={(e) => setIngForm({ ...ingForm, benefits_desc: e.target.value })}
                      className="mt-1 w-full rounded-[8px] border border-[#171717]/12 bg-[#fafafa] p-3 text-[13px]"
                    />
                  </div>

                  <div className="mt-5 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowIngForm(false)}
                      className="h-9 rounded-[8px] border border-[#171717]/12 px-4 text-[13px] text-[#525252] transition-colors duration-150 hover:bg-[#f4f4f5] hover:text-[#171717]"
                    >
                      ยกเลิก
                    </button>
                    <button
                      type="submit"
                      className="h-9 rounded-[8px] bg-[#285245] px-5 text-[13px] font-medium text-white transition-[background-color,transform] duration-150 hover:bg-[#1f4036] active:scale-[0.98]"
                    >
                      บันทึกส่วนผสม
                    </button>
                  </div>
                </form>
              )}

              <div className="overflow-hidden rounded-[12px] border border-[#171717]/8 bg-white">
                <table className="w-full text-left text-[13px]">
                  <thead className="border-b border-[#171717]/8 bg-[#f4f4f5] text-[12px] text-[#525252]">
                    <tr>
                      <th className="px-4 py-3 font-medium">ชื่อภาษาไทยและ INCI</th>
                      <th className="px-4 py-3 font-medium">ประเภท</th>
                      <th className="px-4 py-3 font-medium">โอกาสระคายเคือง</th>
                      <th className="px-4 py-3 text-right font-medium">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#171717]/8">
                    {filteredIngredients.map((ing) => (
                      <tr key={ing.id} className="hover:bg-[#fafafa]">
                        <td className="px-4 py-3">
                          <span className="block font-medium text-[#171717]">{ing.name_th}</span>
                          <span className="font-mono text-[12px] text-[#737373]">{ing.name_inci}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1.5 text-[12px] text-[#525252]">
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                ing.is_common_allergen ? 'bg-[#dc2626]' : 'bg-[#16a34a]'
                              }`}
                            />
                            {ing.is_common_allergen ? 'สารก่อภูมิแพ้เฝ้าระวัง' : 'สารบำรุงผิว'}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono text-[12px] text-[#525252]">
                          {ing.irritation_level}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => openEditIngredient(ing)}
                            className="mr-1 inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[#525252] hover:bg-[#f4f4f5]"
                          >
                            <Pencil size={15} strokeWidth={1.5} />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteIngredient(ing)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[#737373] hover:bg-[#dc2626]/8 hover:text-[#dc2626]"
                          >
                            <Trash2 size={15} strokeWidth={1.5} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==================== TAB 5: SKIN PROFILES & REVIEWS ==================== */}
          {activeTab === 'users' && (
            <div className="space-y-8">
              <div>
                <h1 className="text-[28px] font-medium leading-[1.2] text-[#171717]">
                  โปรไฟล์สภาพผิวและรีวิวผลิตภัณฑ์
                </h1>
                <p className="mt-1 text-[13px] text-[#525252]">
                  ตรวจสอบข้อมูลสภาพผิว งบประมาณ สารที่สมาชิกหลีกเลี่ยง และดูแลความเรียบร้อยของรีวิว
                </p>
              </div>

              <div className="overflow-hidden rounded-[12px] border border-[#171717]/8 bg-white">
                <table className="w-full text-left text-[13px]">
                  <thead className="border-b border-[#171717]/8 bg-[#f4f4f5] text-[12px] text-[#525252]">
                    <tr>
                      <th className="px-4 py-3 font-medium">ชื่อผู้ใช้งาน</th>
                      <th className="px-4 py-3 font-medium">ช่องทางล็อกอิน</th>
                      <th className="px-4 py-3 font-medium">สภาพผิว</th>
                      <th className="px-4 py-3 text-right font-medium">งบตั้งต้น</th>
                      <th className="px-4 py-3 font-medium">สารที่ตั้งค่าเลี่ยง</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#171717]/8">
                    {usersList
                      .filter((u) => u.role === 'member')
                      .map((u) => (
                        <tr key={u.id}>
                          <td className="px-4 py-3 font-medium text-[#171717]">{u.display_name}</td>
                          <td className="px-4 py-3">
                            <AuthChannelBadge provider={u.auth_provider} role={u.role} />
                          </td>
                          <td className="px-4 py-3 text-[#525252]">
                            {u.skin_type ? getSkinTypeLabel(u.skin_type) : '—'}
                          </td>
                          <td className="px-4 py-3 text-right font-mono tabular-nums text-[#171717]">
                            {u.budget_total ? `฿${u.budget_total.toLocaleString()}` : '—'}
                          </td>
                          <td className="px-4 py-3 text-[12px] text-[#525252]">
                            {u.allergens?.length > 0 ? u.allergens.join(', ') : '—'}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>

              <div className="rounded-[12px] border border-[#171717]/8 bg-white p-6">
                <h2 className="text-[16px] font-medium text-[#171717]">
                  รีวิวเว็บไซต์บนหน้าแรก ({siteReviewsList.length})
                </h2>
                <div className="mt-4 divide-y divide-[#171717]/8">
                  {siteReviewsList.length === 0 ? (
                    <p className="py-4 text-[13px] text-[#737373]">ยังไม่มีรีวิวเว็บไซต์</p>
                  ) : (
                    siteReviewsList.map((sr) => (
                      <div key={sr.id} className="flex items-start justify-between gap-4 py-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-[13px]">
                            <span className="font-medium text-[#171717]">{sr.display_name}</span>
                            <AuthChannelBadge
                              provider={sr.line_user_id ? 'line' : sr.auth_provider || 'local'}
                              role="member"
                            />
                            {sr.highlight_tag && (
                              <span className="rounded-full bg-[#285245]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#285245]">
                                {sr.highlight_tag}
                              </span>
                            )}
                            {sr.skin_type_tag && (
                              <span className="text-[12px] text-[#737373]">· {sr.skin_type_tag}</span>
                            )}
                            <span className="font-mono text-[12px] tabular-nums text-[#525252]">
                              (★ {sr.rating}.0)
                            </span>
                          </div>
                          <p className="mt-1.5 text-[13px] text-[#525252]">{sr.comment}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteSiteReviewAdmin(sr.id)}
                          title="ลบรีวิวเว็บไซต์"
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] text-[#737373] transition-colors duration-150 hover:bg-[#dc2626]/8 hover:text-[#dc2626]"
                        >
                          <Trash2 size={15} strokeWidth={1.5} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="rounded-[12px] border border-[#171717]/8 bg-white p-6">
                <h2 className="text-[16px] font-medium text-[#171717]">
                  รีวิวผลิตภัณฑ์ล่าสุด ({reviewsList.length})
                </h2>
                <div className="mt-4 divide-y divide-[#171717]/8">
                  {reviewsList.map((rev) => (
                    <div key={rev.id} className="flex items-start justify-between gap-4 py-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-[13px]">
                          <span className="font-medium text-[#171717]">{rev.display_name}</span>
                          <AuthChannelBadge
                            provider={rev.line_user_id ? 'line' : rev.auth_provider || 'local'}
                            role="member"
                          />
                          <span className="text-[#737373]">
                            รีวิว {rev.product_brand} · {rev.product_name}
                          </span>
                          <span className="font-mono text-[12px] text-[#525252]">
                            (★ {rev.rating}.0)
                          </span>
                        </div>
                        <p className="mt-1.5 text-[13px] text-[#525252]">{rev.comment}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteReviewAdmin(rev.id)}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] text-[#737373] hover:bg-[#dc2626]/8 hover:text-[#dc2626]"
                      >
                        <Trash2 size={15} strokeWidth={1.5} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
