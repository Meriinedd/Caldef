import {
  Star,
  Trophy,
  Flame,
  Swords,
  Heart,
  Shield,
  MapPin,
  Crown,
  Shirt,
  ClipboardList,
} from 'lucide-react'
import Hero3DCanvas from './game/Hero3DCanvas'

function PowerStatRow({ icon: Icon, label, value, colorClass, bgClass, maxVal = 300 }) {
  const pct = Math.min(100, Math.round((value / maxVal) * 100))
  return (
    <div className="rounded-2xl border-2 border-[#f2e8df] bg-[#fffcf8] px-3 py-2.5">
      <div className="flex items-center justify-between text-xs font-bold">
        <span className="flex items-center gap-2 text-[#5c4b5f]">
          <span className={`flex h-7 w-7 items-center justify-center rounded-xl ${bgClass}`}>
            <Icon size={14} />
          </span>
          {label}
        </span>
        <span className="font-display text-sm tabular-nums text-[#3d3142]">{value}</span>
      </div>
      <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#f0e5d9]">
        <div
          className={`h-full rounded-full transition-all duration-500 ${colorClass}`}
          style={{ width: `${Math.max(5, pct)}%` }}
        />
      </div>
    </div>
  )
}

export default function HeroTab({
  profile,
  journey,
  heroStats,
  onGoToStages,
  onGoToSocial,
  onOpenCharacterCreator,
}) {
  return (
    <div className="space-y-4">
      <section className="card-cute space-y-4 p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1 rounded-full bg-[#fff3c4] px-2.5 py-0.5 text-[10px] font-bold text-[#8a5d00]">
              <Crown size={11} />
              <span>LV.{heroStats.level} • {heroStats.rankName}</span>
            </div>
            <h2 className="mt-1 text-lg font-extrabold text-[#3d3142]">
              ฮีโร่ของ {profile.name}
            </h2>
            <p className="text-[11px] font-semibold text-[#8a758e]">
              ยิ่งฝึกสม่ำเสมอและกินครบโปรตีน กล้ามและออร่าจะยิ่งโต!
            </p>
          </div>

          <div className="shrink-0 rounded-2xl border-2 border-[#f2c14e] bg-gradient-to-b from-[#ffe27a] to-[#ffc845] px-3.5 py-2 text-center shadow-[0_4px_0_#d99f1c]">
            <p className="text-[9px] leading-none font-bold text-[#7a5200]">POWER</p>
            <p className="font-display text-2xl leading-none font-bold tabular-nums text-[#5e3d00]">
              {heroStats.power}
            </p>
          </div>
        </div>

        <Hero3DCanvas stats={heroStats} />

        {/* Vertical Hero Power Bars */}
        <div className="space-y-2.5">
          <PowerStatRow
            icon={Swords}
            label="STR ความแข็งแรง (เวท + น้ำหนัก)"
            value={heroStats.str}
            colorClass="bg-gradient-to-r from-[#ff9f7f] to-[#ff6b52]"
            bgClass="bg-[#ffece6] text-[#d94d34]"
            maxVal={250}
          />
          <PowerStatRow
            icon={Heart}
            label="NUT โภชนาการ (มื้ออาหาร + โปรตีน)"
            value={heroStats.nut}
            colorClass="bg-gradient-to-r from-[#5eead4] to-[#2ecc95]"
            bgClass="bg-[#e6fbf2] text-[#1f9f72]"
            maxVal={250}
          />
          <PowerStatRow
            icon={Shield}
            label="VIT วินัย (Streak + ดาวสะสม)"
            value={heroStats.vit}
            colorClass="bg-gradient-to-r from-[#93c5fd] to-[#55a6ff]"
            bgClass="bg-[#e8f3ff] text-[#2d7cd4]"
            maxVal={250}
          />
        </div>

        {/* Summary Counters */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl border-2 border-[#f7e1a8] bg-[#fff9e8] p-2.5">
            <p className="text-[10px] font-bold text-[#a37d29]">ดาวสะสม</p>
            <p className="mt-0.5 flex items-center justify-center gap-1 font-display text-lg font-bold text-[#8a5d00]">
              <Star size={15} className="fill-[#ffc845] text-[#d99f1c]" />
              {journey.totalStars}
            </p>
          </div>
          <div className="rounded-2xl border-2 border-[#b9ebd5] bg-[#eefcf5] p-2.5">
            <p className="text-[10px] font-bold text-[#4e8f75]">คะแนนรวม</p>
            <p className="mt-0.5 flex items-center justify-center gap-1 font-display text-lg font-bold text-[#1f9f72]">
              <Trophy size={15} />
              {journey.totalScore}
            </p>
          </div>
          <div className="rounded-2xl border-2 border-[#ffd2c2] bg-[#fff2ec] p-2.5">
            <p className="text-[10px] font-bold text-[#b86752]">Streak</p>
            <p className="mt-0.5 flex items-center justify-center gap-1 font-display text-lg font-bold text-[#eb6f4d]">
              <Flame size={15} className="fill-[#ff8b6a] text-[#eb6f4d]" />
              {heroStats.streak}
            </p>
          </div>
        </div>

        {heroStats.bonusXp > 0 && (
          <div className="rounded-2xl bg-[#f5f0ff] px-3.5 py-2 text-center text-xs font-bold text-[#6c4bc4] ring-1 ring-[#e2d8f8]">
            โบนัสจากภารกิจที่ทำสำเร็จสะสม: +{heroStats.bonusXp} XP
          </div>
        )}

        {heroStats.powerPenalty > 0 && (
          <div className="rounded-2xl bg-rose-50 px-3.5 py-2 text-center text-xs font-bold text-rose-600 ring-1 ring-rose-200">
            เสียค่าพลังสะสมจากการพลาดภารกิจ: -{heroStats.powerPenalty} PWR
          </div>
        )}

        {/* Quick Navigation */}
        <div className="grid grid-cols-3 gap-2 pt-1">
          <button
            type="button"
            onClick={onOpenCharacterCreator}
            className="btn-game btn-cream flex items-center justify-center gap-1 rounded-2xl py-3 text-[11px] font-bold"
          >
            <Shirt size={14} />
            แต่งตัว
          </button>
          <button
            type="button"
            onClick={onGoToStages}
            className="btn-game btn-mint flex items-center justify-center gap-1 rounded-2xl py-3 text-[11px] font-bold"
          >
            <MapPin size={14} />
            แผนที่ด่าน
          </button>
          <button
            type="button"
            onClick={onGoToSocial}
            className="btn-game btn-peach flex items-center justify-center gap-1 rounded-2xl py-3 text-[11px] font-bold"
          >
            <ClipboardList size={14} />
            มอบหมาย
          </button>
        </div>
      </section>
    </div>
  )
}
