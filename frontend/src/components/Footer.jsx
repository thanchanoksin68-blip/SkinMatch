import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-[#1f1b16]/8 bg-[#fdfbf7]">
      <div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-8">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-2">
              <svg
                width="16"
                height="16"
                viewBox="0 0 18 18"
                fill="none"
                aria-hidden="true"
                className="text-[#285245]"
              >
                <rect x="2" y="2" width="14" height="14" rx="4" stroke="currentColor" strokeWidth="1.6" />
                <circle cx="9" cy="9" r="3" fill="currentColor" />
              </svg>
              <span className="text-[16px] font-medium text-[#1f1b16]">SkinMatch</span>
            </div>
            <p className="mt-3 max-w-md text-[13px] leading-5 text-[#5e554a]">
              เครื่องมือคัดกรองสารก่อภูมิแพ้จากรายชื่อส่วนผสมสากลบนฉลากจริง (INCI)
              และจัดเซ็ตสกินแคร์ 4 ขั้นตอนตามสภาพผิวและงบประมาณที่กำหนดเอง
            </p>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-[13px] font-medium text-[#1f1b16]">การใช้งานหลัก</h4>
            <ul className="mt-3 space-y-2 text-[13px] text-[#5e554a]">
              <li>
                <Link to="/quiz" className="transition-colors duration-150 hover:text-[#1f1b16]">
                  วิเคราะห์สภาพผิวและจัดเซ็ตตามงบ
                </Link>
              </li>
              <li>
                <Link to="/catalog" className="transition-colors duration-150 hover:text-[#1f1b16]">
                  สำรวจแคตตาล็อกสกินแคร์ 24 รายการ
                </Link>
              </li>
              <li>
                <Link
                  to="/ingredients"
                  className="transition-colors duration-150 hover:text-[#1f1b16]"
                >
                  พจนานุกรมส่วนผสม INCI และสารแพ้
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition-colors duration-150 hover:text-[#1f1b16]">
                  เข้าสู่ระบบสมาชิกด้วย LINE
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h4 className="text-[13px] font-medium text-[#1f1b16]">หมายเหตุด้านข้อมูลส่วนผสม</h4>
            <p className="mt-3 text-[13px] leading-5 text-[#5e554a]">
              อ้างอิงรายชื่อส่วนผสมตามมาตรฐานสากล (International Nomenclature of Cosmetic Ingredients)
              เพื่อช่วยคัดกรองสารระคายเคืองเบื้องต้น หากมีอาการแพ้รุนแรงควรปรึกษาแพทย์ผิวหนัง
            </p>
            <p className="mt-4 font-mono text-[12px] text-[#7b7266]">
              © {new Date().getFullYear()} SkinMatch Thailand
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
