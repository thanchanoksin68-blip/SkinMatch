import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminLoginPage() {
  const { loginAdmin } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await loginAdmin(username.trim(), password);
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#141415] px-6 py-12 text-[#ededed]">
      <div className="mx-auto w-full max-w-[400px]">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 text-[13px] text-[#a1a1a6] transition-colors duration-150 hover:text-[#ededed]"
        >
          <ArrowLeft size={16} strokeWidth={1.5} />
          <span>กลับสู่หน้าเว็บไซต์หลัก</span>
        </Link>

        <div className="rounded-[16px] border border-[#ededed]/8 bg-[#19191b] p-8">
          <div className="flex items-center gap-2">
            <svg
              width="16"
              height="16"
              viewBox="0 0 18 18"
              fill="none"
              aria-hidden="true"
              className="text-[#ededed]"
            >
              <rect x="2" y="2" width="14" height="14" rx="4" stroke="currentColor" strokeWidth="1.6" />
              <circle cx="9" cy="9" r="3" fill="currentColor" />
            </svg>
            <span className="text-[14px] font-medium text-[#a1a1a6]">SkinMatch Admin</span>
          </div>

          <h1 className="mt-4 text-[22px] font-medium leading-[1.2] text-[#ededed]">
            เข้าสู่ระบบผู้ดูแลระบบ
          </h1>
          <p className="mt-1.5 text-[13px] leading-5 text-[#a1a1a6]">
            จัดการฐานข้อมูลผลิตภัณฑ์ รูปภาพขวดสกินแคร์ รายชื่อสาร INCI และตรวจสอบบัญชีสมาชิก
          </p>

          {error && (
            <div className="mt-4 rounded-[8px] border border-[#e5484d]/30 bg-[#e5484d]/10 px-3 py-2.5 text-[13px] text-[#e5484d]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-[13px] text-[#a1a1a6]">ชื่อผู้ใช้</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="mt-1.5 h-10 w-full rounded-[8px] border border-[#ededed]/8 bg-[#232325] px-3 text-[14px] text-[#ededed] placeholder-[#85858b] focus:border-[#ededed]/30 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[13px] text-[#a1a1a6]">รหัสผ่าน</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••"
                className="mt-1.5 h-10 w-full rounded-[8px] border border-[#ededed]/8 bg-[#232325] px-3 text-[14px] text-[#ededed] placeholder-[#85858b] focus:border-[#ededed]/30 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              style={{ boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12)' }}
              className="mt-2 flex h-10 w-full items-center justify-center rounded-[8px] bg-[#ededed] text-[14px] font-medium text-[#0f0f10] transition-[background-color,transform] duration-150 ease-unslop hover:bg-white active:scale-[0.98] disabled:opacity-60"
            >
              {submitting ? 'กำลังตรวจสอบสิทธิ์...' : 'เข้าสู่ระบบ'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
