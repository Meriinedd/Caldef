import { Flame, SlidersHorizontal, Heart, Zap, Droplet } from 'lucide-react'
import { round1 } from '../../utils/nutrition'
import BmrTdeeTip from './BmrTdeeTip'

function MacroRow({
  icon: Icon,
  label,
  value,
  target,
  barClass,
  iconBgClass,
  textClass,
}) {
  const safeTarget = Math.max(1, target)
  const percent = Math.min(100, Math.round((value / safeTarget) * 100))
  const remaining = round1(target - value)
  const isOver = value > target

  return (
    <div className="rounded-2xl border-2 border-[#f4eae0] bg-[#fffcf8] px-3.5 py-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className={`flex h-7 w-7 items-center justify-center rounded-xl ${iconBgClass}`}>
            <Icon size={14} />
          </div>
          <span className="text-sm font-bold text-[#3d3142]">{label}</span>
        </div>

        <div className="text-right">
          <span className={`font-display text-sm font-bold tabular-nums ${isOver ? 'text-rose-500' : textClass}`}>
            {round1(value)}
          </span>
          <span className="font-display text-xs font-medium tabular-nums text-[#96829b]">
            {' '}
            / {target}g
          </span>
          <span className="ml-2 rounded-full bg-[#f5eee6] px-2 py-0.5 text-[10px] font-bold tabular-nums text-[#6d5c73]">
            {isOver ? `เกิน ${Math.abs(remaining)}g` : `เหลือ ${remaining}g`}
          </span>
        </div>
      </div>

      <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#f1e7dc]">
        <div
          className={`h-full rounded-full transition-all duration-500 ${isOver ? 'bg-rose-400' : barClass}`}
          style={{ width: `${Math.max(value > 0 ? 4 : 0, percent)}%` }}
        />
      </div>
    </div>
  )
}

export default function DailySummaryCard({
  profile,
  targets,
  totals,
  onOpenSettings,
}) {
  const eaten = Math.round(totals.calories)
  const goal = Math.max(1, targets.calories)
  const remaining = goal - eaten
  const isOver = remaining < 0
  const percent = Math.min(100, Math.round((eaten / goal) * 100))

  return (
    <section className="card-cute p-5">
      {/* Top Big Energy Counter */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#fff1e8] px-3 py-1 text-[11px] font-bold text-[#e56847]">
            <Flame size={13} className="fill-[#ff8b6a] text-[#e56847]" />
            <span>พลังแคลอรี่วันนี้ • {profile.name}</span>
          </div>

          <div className="mt-2 flex items-baseline gap-2">
            <span
              className={`font-display text-4xl leading-none font-bold tabular-nums ${
                isOver ? 'text-rose-500' : 'text-[#20a375]'
              }`}
            >
              {isOver
                ? `เกิน ${Math.abs(remaining).toLocaleString()}`
                : remaining.toLocaleString()}
            </span>
            <span className="text-sm font-bold text-[#8a758e]">
              {isOver ? 'kcal' : 'kcal เหลือ'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenSettings}
          className="btn-game btn-cream flex shrink-0 items-center gap-1.5 rounded-2xl px-3 py-2 text-xs font-bold"
        >
          <SlidersHorizontal size={14} />
          ปรับเป้า
        </button>
      </div>

      {/* Main HP-like Calorie Bar */}
      <div className="mt-4">
        <div className="h-4 w-full overflow-hidden rounded-full border-2 border-[#efe2d5] bg-[#f8f0e7] p-0.5">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isOver
                ? 'bg-gradient-to-r from-rose-400 to-rose-500'
                : percent >= 90
                  ? 'bg-gradient-to-r from-[#fbbf24] to-[#f97316]'
                  : 'bg-gradient-to-r from-[#34d399] to-[#2ecc95]'
            }`}
            style={{ width: `${Math.max(eaten > 0 ? 4 : 0, percent)}%` }}
          />
        </div>

        <div className="mt-2.5 flex items-center justify-between text-xs font-bold text-[#6e5c73]">
          <span>
            กินแล้ว{' '}
            <span className="font-display text-sm text-[#3d3142] tabular-nums">
              {eaten.toLocaleString()}
            </span>{' '}
            kcal
          </span>
          <span className="rounded-full bg-[#eefcf5] px-2.5 py-0.5 font-display text-[11px] text-[#1f9f72]">
            {percent}% ของเป้า
          </span>
          <span>
            เป้า{' '}
            <span className="font-display text-sm text-[#3d3142] tabular-nums">
              {targets.calories.toLocaleString()}
            </span>
          </span>
        </div>
      </div>

      {/* Vertical full-width Macro Rows — super clear on phones! */}
      <div className="mt-4 space-y-2.5">
        <MacroRow
          icon={Heart}
          label="โปรตีน"
          value={totals.protein}
          target={targets.protein}
          barClass="bg-gradient-to-r from-[#60a5fa] to-[#3b82f6]"
          iconBgClass="bg-[#e6f2ff] text-[#2f7fd4]"
          textClass="text-[#2f7fd4]"
        />
        <MacroRow
          icon={Zap}
          label="คาร์บ"
          value={totals.carbs}
          target={targets.carbs}
          barClass="bg-gradient-to-r from-[#fcd34d] to-[#f59e0b]"
          iconBgClass="bg-[#fff4d4] text-[#c77d00]"
          textClass="text-[#c77d00]"
        />
        <MacroRow
          icon={Droplet}
          label="ไขมัน"
          value={totals.fat}
          target={targets.fat}
          barClass="bg-gradient-to-r from-[#fb7185] to-[#f43f5e]"
          iconBgClass="bg-[#ffe8ee] text-[#d93d68]"
          textClass="text-[#d93d68]"
        />
      </div>
      {/* Expandable BMR vs TDEE health tip */}
      <div className="mt-3.5">
        <BmrTdeeTip bmr={targets.bmr} tdee={targets.tdee} compact />
      </div>
    </section>
  )
}
