import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { loginWithToken } = useAuth();

  useEffect(() => {
    const token = searchParams.get('token');
    if (token) {
      loginWithToken(token).then(() => {
        navigate('/quiz', { replace: true });
      });
    } else {
      navigate('/login?error=ไม่พบโทเคนการยืนยันตัวตน', { replace: true });
    }
  }, [searchParams, loginWithToken, navigate]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="rounded-2xl border border-[#D4E2DA] bg-white px-8 py-6 text-center shadow-xs">
        <p className="text-sm font-bold text-[#162621]">กำลังเชื่อมต่อข้อมูลสมาชิก LINE ของคุณ...</p>
        <p className="mt-1 text-xs text-[#587065]">กรุณารอสักครู่ ระบบกำลังพาท่านไปยังหน้าวิเคราะห์ผิว</p>
      </div>
    </div>
  );
}
