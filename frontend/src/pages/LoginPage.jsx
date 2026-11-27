import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { LINE_LOGIN_URL } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { loginUser, registerUser } = useAuth();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const oauthError = searchParams.get('error');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const loggedUser = await loginUser(username.trim(), password);
        if (loggedUser.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/my-routine');
        }
      } else {
        await registerUser({
          username: username.trim(),
          password,
          displayName: displayName.trim() || username.trim(),
          email: email.trim()
        });
        navigate('/quiz');
      }
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[460px] px-6 py-14">
      <div className="rounded-[16px] border border-[#1f1b16]/8 bg-[#fdfbf7] p-8">
        {/* Brand Header */}
        <div className="flex items-center gap-2">
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            aria-hidden="true"
            className="text-[#285245]"
          >
            <rect x="2" y="2" width="14" height="14" rx="4" stroke="currentColor" strokeWidth="1.6" />
            <circle cx="9" cy="9" r="3" fill="currentColor" />
          </svg>
          <span className="text-[15px] font-medium text-[#1f1b16]">SkinMatch</span>
        </div>

        <h1 className="mt-4 text-[24px] font-medium leading-[1.2] text-[#1f1b16]">
          {mode === 'login' ? 'เข้าสู่ระบบบัญชีของคุณ' : 'สมัครสมาชิกใหม่'}
        </h1>
        <p className="mt-1.5 text-[13px] leading-5 text-[#5e554a]">
          บันทึกโปรไฟล์สภาพผิว รายการสารก่อภูมิแพ้ และชุดสกินแคร์เช้า–เย็นได้ทั้งผ่านบัญชีผู้ใช้หรือ LINE
        </p>

        {/* Mode Switch Tabs */}
        <div className="mt-5 grid grid-cols-2 gap-1 rounded-[10px] bg-[#efe9df] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setFormError('');
            }}
            className={`h-9 rounded-[8px] text-[13px] transition-colors duration-150 ease-unslop ${
              mode === 'login'
                ? 'bg-[#fdfbf7] font-medium text-[#1f1b16] shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
                : 'text-[#5e554a] hover:text-[#1f1b16]'
            }`}
          >
            เข้าสู่ระบบ
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setFormError('');
            }}
            className={`h-9 rounded-[8px] text-[13px] transition-colors duration-150 ease-unslop ${
              mode === 'register'
                ? 'bg-[#fdfbf7] font-medium text-[#1f1b16] shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
                : 'text-[#5e554a] hover:text-[#1f1b16]'
            }`}
          >
            สมัครสมาชิกใหม่
          </button>
        </div>

        {(oauthError || formError) && (
          <div className="mt-4 rounded-[8px] border border-[#dc2626]/30 bg-[#dc2626]/6 px-3.5 py-2.5 text-[13px] text-[#b91c1c]">
            {formError || oauthError}
          </div>
        )}

        {/* Username & Password Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-[13px] text-[#5e554a]">ชื่อที่ใช้แสดงผล</label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="เช่น มิ้นท์ ผิวแพ้ง่าย"
                className="mt-1.5 h-10 w-full rounded-[8px] border border-[#1f1b16]/12 bg-[#f7f4ee] px-3 text-[14px] text-[#1f1b16] placeholder-[#7b7266] focus:border-[#285245] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-[13px] text-[#5e554a]">ชื่อผู้ใช้ (Username)</label>
            <input
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="กรอกชื่อผู้ใช้ภาษาอังกฤษหรือตัวเลข"
              className="mt-1.5 h-10 w-full rounded-[8px] border border-[#1f1b16]/12 bg-[#f7f4ee] px-3 text-[14px] text-[#1f1b16] placeholder-[#7b7266] focus:border-[#285245] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[13px] text-[#5e554a]">รหัสผ่าน (Password)</label>
            <input
              type="password"
              required
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'register' ? 'อย่างน้อย 4 ตัวอักษร' : 'กรอกรหัสผ่าน'}
              className="mt-1.5 h-10 w-full rounded-[8px] border border-[#1f1b16]/12 bg-[#f7f4ee] px-3 text-[14px] text-[#1f1b16] placeholder-[#7b7266] focus:border-[#285245] focus:outline-none"
            />
          </div>

          {mode === 'register' && (
            <div>
              <label className="block text-[13px] text-[#5e554a]">อีเมล (ไม่บังคับ)</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="mt-1.5 h-10 w-full rounded-[8px] border border-[#1f1b16]/12 bg-[#f7f4ee] px-3 text-[14px] text-[#1f1b16] placeholder-[#7b7266] focus:border-[#285245] focus:outline-none"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex h-11 w-full items-center justify-center rounded-[8px] bg-[#285245] px-5 text-[14px] font-medium text-[#fdfbf7] transition-[background-color,transform] duration-150 ease-unslop hover:bg-[#1f4036] active:scale-[0.98] disabled:opacity-60"
          >
            {submitting
              ? 'กำลังดำเนินการ...'
              : mode === 'login'
              ? 'เข้าสู่ระบบด้วยชื่อผู้ใช้'
              : 'สร้างบัญชีสมาชิกใหม่'}
          </button>
        </form>

        {/* Divider */}
        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#1f1b16]/8" />
          <span className="text-[12px] text-[#7b7266]">หรือเชื่อมต่อบัญชีด่วน</span>
          <div className="h-px flex-1 bg-[#1f1b16]/8" />
        </div>

        {/* Official LINE OAuth 2.0 Button */}
        <a
          href={LINE_LOGIN_URL}
          className="flex h-11 w-full items-center justify-center gap-2.5 rounded-[8px] bg-[#06C755] px-5 text-[14px] font-medium text-white transition-[background-color,transform] duration-150 ease-unslop hover:bg-[#05b34c] active:scale-[0.98]"
        >
          <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 12.458 24 10.314" />
          </svg>
          <span>เข้าสู่ระบบด้วย LINE</span>
        </a>

        <div className="mt-6 border-t border-[#1f1b16]/8 pt-4 text-center">
          <Link
            to="/quiz"
            className="inline-flex items-center gap-1.5 text-[13px] text-[#5e554a] transition-colors duration-150 hover:text-[#1f1b16]"
          >
            <span>ทดลองวิเคราะห์ผิวโดยไม่ใช้บัญชี</span>
            <ArrowRight size={15} strokeWidth={1.5} />
          </Link>
        </div>
      </div>
    </div>
  );
}
