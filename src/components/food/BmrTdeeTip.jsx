import { useState } from 'react'
import { Lightbulb, ChevronDown, ChevronUp } from 'lucide-react'

export default function BmrTdeeTip({ bmr, tdee, compact = false }) {
  const [open, setOpen] = useState(false)

  return (
    <div
      className={`overflow-hidden rounded-2xl border-2 border-[#f6dfa1] bg-[#fffaf0] ${
        compact ? 'text-[11px]' : 'text-xs'
      }`}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left font-bold text-[#8a5d00] transition hover:bg-[#fff4d4]/70"
      >
        <span className="flex items-center gap-1.5">
          <Lightbulb size={14} className="shrink-0 text-[#d99f1c]" />
          ทริคสุขภาพ: BMR ต่างจาก TDEE ยังไง?
        </span>
        <span className="flex shrink-0 items-center gap-0.5 text-[11px]">
          {open ? 'ซ่อน' : 'อ่านเพิ่ม'}
          {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </span>
      </button>

      {open && (
        <div className="space-y-2 border-t-2 border-dashed border-[#f2dfb0] px-3 py-2.5 leading-relaxed text-[#5e4620]">
          <div className="rounded-xl bg-white/85 p-2.5">
            <p className="font-bold text-[#1f9f72]">
              • BMR{bmr ? ` (${Number(bmr).toLocaleString()} kcal)` : ''} — พลังงานตอนพัก
            </p>
            <p className="mt-0.5 text-[11px]">
              คือแคลอรี่ขั้นต่ำที่ร่างกายใช้แค่เพื่อดำรงชีวิต (หายใจ, หัวใจเต้น, รักษาอุณหภูมิ)
              แม้นอนเฉย ๆ ทั้งวันไม่ขยับเลย
            </p>
          </div>

          <div className="rounded-xl bg-white/85 p-2.5">
            <p className="font-bold text-[#2f7fd4]">
              • TDEE{tdee ? ` (${Number(tdee).toLocaleString()} kcal)` : ''} — พลังงานที่ใช้จริงทั้งวัน
            </p>
            <p className="mt-0.5 text-[11px]">
              คือ <strong>BMR × กิจกรรมประจำวัน</strong> รวมเดิน ทำงาน และออกกำลังกาย
              ปกติการลดไขมันอย่างยั่งยืนมักกินต่ำกว่า <strong>TDEE ประมาณ 300–500 kcal</strong>{' '}
              เพื่อไม่ให้หิวโหย เสียกล้ามเนื้อ หรือโยโย่
            </p>
          </div>

          <p className="rounded-xl bg-[#fff0e6] px-2.5 py-2 text-[11px] font-semibold text-[#9b3d22]">
            💡 คำแนะนำ: ถ้าอิงจาก <strong>BMR</strong> เพื่อคุมเข้มก็ได้เช่นกัน
            แต่ไม่ควรกินต่ำกว่า <strong>1,200 kcal (หญิง)</strong> หรือ{' '}
            <strong>1,400 kcal (ชาย)</strong> ต่อเนื่องเป็นเวลานานนะครับ!
          </p>
        </div>
      )}
    </div>
  )
}
