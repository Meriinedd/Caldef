import { useState } from 'react'
import {
  Flame,
  Star,
  ChevronDown,
  ChevronUp,
  Check,
  Trophy,
  User,
  Pencil,
  Zap,
} from 'lucide-react'
import { getHeroTitleById } from '../data/heroTitles'
import { resolveAppearancePalette } from '../data/characterOptions'

export default function GameStatusBanner({
  stats,
  profile,
  heroStats,
  fallbackPhotoUrl,
  onOpenHeroProfile,
}) {
  const [expanded, setExpanded] = useState(false)

  const palette = resolveAppearancePalette(profile?.appearance, profile?.gender)
  const avatarSrc = profile?.avatarDataUrl || fallbackPhotoUrl || ''
  const titleObj = getHeroTitleById(profile?.heroTitleId)
  const displayTitle = profile?.customTitle?.trim() || titleObj.label
  const titleColorClass = profile?.customTitle?.trim()
    ? 'bg-[#f5f0ff] text-[#6d4ac9] border-[#dacbf9]'
    : titleObj.colorClass

  return (
    <section className="card-cute overflow-hidden bg-gradient-to-r from-[#fff3dc] via-[#ffffff] to-[#e9fbf3] p-3">
      {/* Online-Game Player Identity Bar (Tap to edit name, avatar & title!) */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenHeroProfile}
          className="group flex min-w-0 flex-1 items-center gap-3 rounded-2xl p-1 text-left transition hover:bg-white/70 active:scale-[0.99]"
          aria-label="แก้ไขชื่อ รูปโปรไฟล์ และฉายาฮีโร่"
        >
          {/* Square Game Avatar with LV badge */}
          <div className="relative shrink-0">
            <div className="h-14 w-14 overflow-hidden rounded-2xl border-3 border-white shadow-[0_3px_0_#d9c8b8] ring-2 ring-[#2ecc95]">
              {avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt={profile?.name || 'Hero'}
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
                    className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white/80"
                    style={{ backgroundColor: palette.skin }}
                  >
                    <User size={16} className="text-[#3d3142]" />
                  </div>
                </div>
              )}
            </div>

            <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded-full border-2 border-white bg-[#ffc845] px-1.5 py-0.2 font-display text-[9px] font-bold text-[#5e3d00] shadow-xs">
              LV.{heroStats?.level ?? stats.level}
            </span>
          </div>

          {/* Name, Title, XP Bar */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <p className="truncate text-sm font-extrabold text-[#3d3142]">
                {profile?.name || 'ฮีโร่'}
              </p>
              <Pencil
                size={11}
                className="shrink-0 text-[#9a869e] transition group-hover:text-[#1f9f72]"
              />
            </div>

            <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
              <span
                className={`inline-block max-w-full truncate rounded-full border px-2 py-0.2 text-[10px] font-bold ${titleColorClass}`}
              >
                {displayTitle}
              </span>
            </div>

            <div className="mt-1.5 flex items-center gap-2">
              <div className="h-2.5 flex-1 overflow-hidden rounded-full border border-[#e9decb] bg-[#f7efe6]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#34d399] to-[#22c55e] transition-all duration-500"
                  style={{ width: `${Math.max(5, stats.xpProgressPct)}%` }}
                />
              </div>
              <span className="shrink-0 font-display text-[10px] font-semibold tabular-nums text-[#7a687f]">
                {stats.xpIntoLevel}/{stats.xpForNextLevel}
              </span>
            </div>
          </div>
        </button>

        {/* Right Power & Streak Pill */}
        <div className="flex shrink-0 flex-col items-end gap-1">
          <div className="flex items-center gap-1 rounded-xl border-2 border-[#f2c14e] bg-gradient-to-b from-[#ffe27a] to-[#ffc845] px-2.5 py-1 text-[#5e3d00] shadow-[0_2px_0_#d99f1c]">
            <Zap size={12} className="fill-[#5e3d00]" />
            <span className="font-display text-sm leading-none font-bold tabular-nums">
              {heroStats?.power ?? 0}
            </span>
          </div>

          <span className="flex items-center gap-0.5 rounded-full bg-[#fff0e6] px-2 py-0.5 text-[10px] font-bold text-[#eb6f4d] ring-1 ring-[#ffd2c2]">
            <Flame size={10} className="fill-[#ff8b6a] text-[#eb6f4d]" />
            {stats.streak} วัน
          </span>
        </div>
      </div>

      {/* Bottom slim Daily Quests Toggle */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="mt-2.5 flex w-full items-center justify-between rounded-xl bg-white/75 px-3 py-1.5 text-[11px] font-semibold text-[#6e5c73] ring-1 ring-[#efe2d5] transition hover:bg-white"
      >
        <span className="flex items-center gap-1.5">
          <Trophy size={12} className="text-[#f59e0b]" />
          ภารกิจประจำวัน ({stats.completedQuestCount}/{stats.quests.length})
        </span>
        <span className="flex items-center gap-0.5 font-bold text-[#1f9f72]">
          {expanded ? 'ซ่อน' : 'ดูภารกิจ'}
          {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        </span>
      </button>

      {expanded && (
        <div className="mt-2.5 space-y-2 border-t-2 border-dashed border-[#efe2d5] pt-2.5">
          {stats.quests.map((quest) => (
            <div
              key={quest.id}
              className={`flex items-center justify-between gap-2 rounded-2xl border-2 px-3 py-2 ${
                quest.done
                  ? 'border-[#b9ebd5] bg-[#eefcf5]'
                  : 'border-[#f1e5d8] bg-[#fffaf4]'
              }`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <div
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                    quest.done
                      ? 'bg-[#2ecc95] text-white'
                      : 'border-2 border-[#dfc9b4] bg-white'
                  }`}
                >
                  {quest.done && <Check size={14} strokeWidth={3} />}
                </div>
                <span
                  className={`truncate text-xs font-semibold ${
                    quest.done ? 'text-[#1c8a62] line-through' : 'text-[#4c3e52]'
                  }`}
                >
                  {quest.label}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <span className="text-[11px] font-bold tabular-nums text-[#7a687f]">
                  {quest.progress}
                </span>
                <span className="flex items-center gap-0.5 rounded-full bg-[#fff0c2] px-2 py-0.5 text-[10px] font-bold text-[#996b00]">
                  <Star size={10} className="fill-[#f59e0b] text-[#d97706]" />+
                  {quest.xp}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
