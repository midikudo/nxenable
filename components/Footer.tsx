"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import { useLanguage } from "./LanguageContext";

export default function Footer() {
  const { lang } = useLanguage();
  const th = lang === "th";
  const pathname=usePathname();
  if(pathname==="/admin"||pathname.startsWith("/admin/"))return null;
  return (
    <footer className="footer">
      <div className="shell footer-grid">
        <div>
          <Logo tone="light" />
          <p className="muted footer-tagline">Enable What&apos;s Next.</p>
        </div>
        <div>
          <strong>EXNABLE</strong>
          <p className="muted">{th ? "ดำเนินงานภายใต้แบรนด์ EXNABLE (บุคคลธรรมดา)" : "Independent software development"}</p>
          <p className="muted">contact@exnable.com</p>
          <p className="muted">exnable.com</p>
        </div>
        <div className="footer-links">
          <Link href="/privacy">{th ? "ความเป็นส่วนตัว" : "Privacy"}</Link>
          <Link href="/terms">{th ? "ข้อกำหนด" : "Terms"}</Link>
          <Link href="/contact">{th ? "ติดต่อ" : "Contact"}</Link>
        </div>
      </div>
      <div className="shell footer-bottom">
        <span>© {new Date().getFullYear()} EXNABLE</span>
        <span>{th ? "เทคโนโลยีเพื่อวันพรุ่งนี้ที่ดีกว่า" : "Technology for a brighter tomorrow."}</span>
      </div>
    </footer>
  );
}
