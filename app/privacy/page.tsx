import PageHero from "@/components/PageHero";
import { pageMetadata } from "@/lib/seo";
import { T } from "@/components/LanguageContext";

export const metadata = pageMetadata("Privacy Policy", "EXNABLE privacy notice for website visitors and project enquiries.", "/privacy");

export default function PrivacyPage() {
  return (
    <main>
      <PageHero eyebrow="LEGAL" title="Privacy Policy" description="A simple website privacy notice for EXNABLE." eyebrowTh="กฎหมาย" titleTh="นโยบายความเป็นส่วนตัว" descriptionTh="ประกาศความเป็นส่วนตัวสำหรับเว็บไซต์ EXNABLE" />
      <section className="section"><div className="shell prose">
        <T as="h2" en="Information we receive" th="ข้อมูลที่เราได้รับ" /><T as="p" en="We may receive information you submit through email or contact channels, such as your name, company, contact details and project information." th="เราอาจได้รับข้อมูลที่คุณส่งผ่านอีเมลหรือช่องทางติดต่อ เช่น ชื่อ บริษัท รายละเอียดการติดต่อ และข้อมูลโปรเจกต์" />
        <T as="h2" en="How we use information" th="เราใช้ข้อมูลอย่างไร" /><T as="p" en="We use submitted information to respond to enquiries, prepare proposals, communicate about projects and operate our business." th="เราใช้ข้อมูลเพื่อ ตอบข้อสอบถาม จัดทำข้อเสนอ สื่อสารเกี่ยวกับโปรเจกต์ และดำเนินธุรกิจ" />
        <T as="h2" en="Third-party services" th="บริการจากผู้ให้บริการภายนอก" /><T as="p" en="Hosting, analytics, email and other infrastructure providers may process limited technical data under their own terms." th="ผู้ให้บริการ Hosting, Analytics, อีเมล และโครงสร้างพื้นฐานอื่นอาจประมวลผลข้อมูลทางเทคนิคบางส่วนตามข้อกำหนดของตน" />
        <T as="h2" en="Optional analytics" th="การวิเคราะห์เว็บไซต์ (เลือกได้)" /><T as="p" en="When enabled, Google Analytics loads only after you allow analytics. It measures public page visits, contact link clicks and successful enquiry submissions. Form content is not included in these events. You can decline or change your choice using Cookie settings, without affecting your ability to contact us." th="เมื่อเปิดใช้งาน Google Analytics จะโหลดหลังจากคุณอนุญาตเท่านั้น เพื่อวัดการเข้าชมหน้าสาธารณะ การกดลิงก์ติดต่อ และการส่งคำสอบถามสำเร็จ โดยไม่ส่งเนื้อหาในแบบฟอร์มไปกับอีเวนต์เหล่านี้ คุณปฏิเสธหรือเปลี่ยนการตั้งค่าคุกกี้ได้โดยไม่กระทบการติดต่อเรา" />
        <T as="h2" en="Contact" th="ติดต่อ" /><T as="p" en="For privacy enquiries, contact contact@exnable.com." th="หากมีข้อสอบถามด้านความเป็นส่วนตัว ติดต่อ contact@exnable.com" />
      </div></section>
    </main>
  );
}
