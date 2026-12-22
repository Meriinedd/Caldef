import { X, Swords, Heart, Shield, Zap, Dices, User, Sparkles } from 'lucide-react'
import Hero3DCanvas from '../game/Hero3DCanvas'
import { resolveAppearancePalette } from '../../data/characterOptions'

function MiniStatBar({ icon: Icon, label, value, colorClass, bgClass, maxVal = 250 }) {
  const pct = Math.min(100, Math.round(((Number(value) || 0) / maxVal) * 100))
  return (
    <div className="rounded-2xl border-2 border-[#f2e8df] bg-[#fffcf8] px-3 py-2">
      <div className="flex items-center justify-between text-xs font-bold">
        <span className="flex items-center gap-1.5 text-[#5c4b5f]">
          <span className={`flex h-6 w-6 items-center justify-center rounded-lg ${bgClass}`}>
            <Icon size={13} />
          </span>
          {label}
        </span>
        <span className="font-display text-sm tabular-nums text-[#3d3142]">
          {Number(value) || 0}
        </span>
      </div>
      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#f0e5d9]">
        <div
          className={`h-full rounded-full transition-all duration-500 ${colorClass}`}
          style={{ width: `${Math.max(5, pct)}%` }}
        />
      </div>
    </div>
  )
}

export default function PlayerInspectModal({
  player,
  isMe,
  canCommand,
  onClose,
  onStartAssign,
}) {
  if (!player) return null

  const power = Number(player.power) || 0
  const str = Number(player.str) || 0
  const nut = Number(player.nut) || 0
  const vit = Number(player.vit) || 0
  const strFactor = Math.min(1, Math.max(0, (str - 12) / 140))
  const fitFactor = Math.min(1, Math.max(0, (nut + vit - 27) / 180))
  const auraLevel = power >= 450 ? 3 : power >= 240 ? 2 : power >= 100 ? 1 : 0
  const rankName =
    power >= 600
      ? 'ตำนานฟิต 3D'
      : power >= 380
        ? 'ฮีโร่พลังเต็ม'
        : power >= 200
          ? 'อัศวินกล้ามแกร่ง'
          : power >= 90
            ? 'นักรบเฮลท์ตี้'
            : 'นักผจญภัยฝึกหัด'

  const previewHeroStats = {
    gender: player.gender === 'female' ? 'female' : 'male',
    appearance: player.appearance || null,
    muscleScale: Number((0.88 + strFactor * 0.42).toFixed(3)),
    waistScale: Number((1.12 - fitFactor * 0.24).toFixed(3)),
    auraLevel,
    str,
    rankName,
  }

  const palette = resolveAppearancePalette(player.appearance, player.gender)

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-t-[2rem] border-2 border-[#f0e3d6] bg-[#fffaf4] shadow-2xl sm:rounded-[2rem]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between gap-2 border-b-2 border-[#f2e8df] bg-white px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-2xl border-2 border-[#2ecc95] bg-[#eefcf5] shadow-xs">
              {player.photoURL ? (
                <img
                  src={player.photoURL}
                  alt={player.displayName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div
                  className="flex h-full w-full items-center justify-center"
                  style={{
                    background: `linear-gradient(150deg, ${palette.outfit.shirt}, ${palette.outfit.shirtDark})`,
                  }}
                >
                  <div
                    className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white/80"
                    style={{ backgroundColor: palette.skin }}
                  >
                    <User size={14} className="text-[#3d3142]" />
                  </div>
                </div>
              )}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="truncate text-base font-extrabold text-[#3d3142]">
                  {player.displayName} {isMe ? '(ฉัน)' : ''}
                </h2>
                <span className="shrink-0 rounded-full bg-[#3d3142] px-2 py-0.5 font-display text-[9px] font-bold text-white">
                  LV.{player.level || 1}
                </span>
              </div>
              {player.heroTitle && (
                <p className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-[#f5f0ff] px-2 py-0.5 text-[10px] font-bold text-[#6d4ac9]">
                  <Sparkles size={10} />
                  {player.heroTitle}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="btn-game btn-cream flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl"
            aria-label="ปิด"
          >
            <X size={17} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {/* Live 3D Model of this player */}
          <Hero3DCanvas stats={previewHeroStats} heightClass="h-[245px]" />

          {/* Big Power Pill */}
          <div className="flex items-center justify-between rounded-2xl border-2 border-[#f2c14e] bg-gradient-to-r from-[#fff6d6] to-[#ffe599] px-4 py-2.5 shadow-[0_3px_0_#e5b840]">
            <div>
              <p className="text-[10px] font-bold text-[#7a5200]">ค่าพลังรวม (POWER)</p>
              <p className="text-xs font-semibold text-[#6b4800]">{rankName}</p>
            </div>
            <div className="flex items-center gap-1 font-display text-2xl font-bold text-[#5e3d00]">
              <Zap size={20} className="fill-[#5e3d00]" />
              {power}
            </div>
          </div>

          {/* Detailed Stats */}
          <div className="space-y-2">
            <MiniStatBar
              icon={Swords}
              label="STR ความแข็งแรง"
              value={str}
              colorClass="bg-gradient-to-r from-[#ff9f7f] to-[#ff6b52]"
              bgClass="bg-[#ffece6] text-[#d94d34]"
            />
            <MiniStatBar
              icon={Heart}
              label="NUT โภชนาการ"
              value={nut}
              colorClass="bg-gradient-to-r from-[#5eead4] to-[#2ecc95]"
              bgClass="bg-[#e6fbf2] text-[#1f9f72]"
            />
            <MiniStatBar
              icon={Shield}
              label="VIT วินัย"
              value={vit}
              colorClass="bg-gradient-to-r from-[#93c5fd] to-[#55a6ff]"
              bgClass="bg-[#e8f3ff] text-[#2d7cd4]"
            />
          </div>

          {canCommand && !isMe && (
            <button
              type="button"
              onClick={() => {
                onClose()
                onStartAssign?.(player)
              }}
              className="btn-game btn-peach flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold"
            >
              <Dices size={17} />
              สุ่มมอบหมายภารกิจให้คนนี้
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
