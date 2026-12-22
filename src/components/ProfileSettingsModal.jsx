import { useEffect, useState } from 'react'
import { X, Calculator, RotateCcw, Check } from 'lucide-react'
import { INITIAL_PROFILES } from '../data/defaultState'
import {
  ACTIVITY_LEVELS,
  GOAL_PRESETS,
  calculateTargets,
} from '../utils/nutrition'
import BmrTdeeTip from './food/BmrTdeeTip'

export default function ProfileSettingsModal({
  isOpen,
  onClose,
  profiles,
  activeProfileId,
  onSaveProfile,
}) {
  const [editingId, setEditingId] = useState(activeProfileId)
  const [draft, setDraft] = useState(() => ({ ...profiles[activeProfileId] }))

  useEffect(() => {
    if (isOpen) {
      setEditingId(activeProfileId)
      setDraft({ ...profiles[activeProfileId] })
    }
  }, [isOpen, activeProfileId, profiles])

  if (!isOpen) return null

  const targets = calculateTargets(draft)
  const currentBase = draft.calorieBase === 'tdee' ? 'tdee' : 'bmr'

  const updateField = (field, value) => {
    setDraft((prev) => ({ ...prev, [field]: value }))
  }

  const handleSelectGoalPreset = (preset) => {
    setDraft((prev) => ({
      ...prev,
      goalType: preset.id,
      calorieDelta: preset.delta,
      customCalories: '',
    }))
  }

  const handleReset = () => {
    setDraft({ ...INITIAL_PROFILES[editingId] })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSaveProfile(editingId, {
      ...draft,
      name: draft.name.trim() || (editingId === 'female' ? 'ผู้หญิง' : 'ผู้ชาย'),
      age: Math.max(12, Math.min(100, Number(draft.age) || 25)),
      weightKg: Math.max(30, Math.min(250, Number(draft.weightKg) || 60)),
      heightCm: Math.max(120, Math.min(230, Number(draft.heightCm) || 165)),
      calorieDelta: Number(draft.calorieDelta) || 0,
      proteinPerKg: Math.max(0.8, Math.min(3.5, Number(draft.proteinPerKg) || 1.6)),
      fatPercent: Math.max(15, Math.min(45, Number(draft.fatPercent) || 25)),
      customCalories:
        draft.customCalories !== '' && Number(draft.customCalories) > 0
          ? Math.round(Number(draft.customCalories))
          : '',
    })
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-[2rem] border-2 border-[#f0e3d6] bg-[#fffaf4] shadow-2xl sm:rounded-[2rem]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Calculator size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                ตั้งค่าโปรไฟล์ & เป้าหมาย TDEE
              </h2>
              <p className="text-xs text-slate-500">
                คำนวณตามสูตร Mifflin-St Jeor แยกแต่ละคน
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label="ปิดหน้าตั้งค่า"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {/* Live Result Summary */}
          <div className="rounded-2xl bg-slate-900 p-4 text-white">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs text-slate-300">
                  เป้าหมายแคลอรี่รายวัน (อิงจาก {currentBase.toUpperCase()})
                </p>
                <p className="mt-0.5 text-3xl font-bold tabular-nums text-emerald-400">
                  {targets.calories.toLocaleString()}{' '}
                  <span className="text-sm font-medium text-slate-300">kcal</span>
                </p>
              </div>
              <div className="text-right text-xs text-slate-300">
                <p className={currentBase === 'bmr' ? 'text-emerald-300' : ''}>
                  BMR <span className="font-semibold tabular-nums text-white">{targets.bmr.toLocaleString()}</span>
                </p>
                <p className={`mt-0.5 ${currentBase === 'tdee' ? 'text-emerald-300' : ''}`}>
                  TDEE <span className="font-semibold tabular-nums text-white">{targets.tdee.toLocaleString()}</span>
                </p>
              </div>
            </div>

            {targets.isBelowSafeFloor && (
              <p className="mt-2 rounded-lg bg-amber-500/20 px-2.5 py-1.5 text-[11px] text-amber-200">
                ปรับขึ้นเป็นขั้นต่ำที่แนะนำ ({targets.minSafeCalories} kcal/วัน) เพื่อความปลอดภัย
              </p>
            )}

            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-700/80 pt-3 text-center">
              <div className="rounded-xl bg-white/5 px-2 py-1.5">
                <p className="text-[11px] text-slate-300">โปรตีน</p>
                <p className="text-sm font-bold tabular-nums text-sky-300">{targets.protein}g</p>
              </div>
              <div className="rounded-xl bg-white/5 px-2 py-1.5">
                <p className="text-[11px] text-slate-300">คาร์บ</p>
                <p className="text-sm font-bold tabular-nums text-amber-300">{targets.carbs}g</p>
              </div>
              <div className="rounded-xl bg-white/5 px-2 py-1.5">
                <p className="text-[11px] text-slate-300">ไขมัน</p>
                <p className="text-sm font-bold tabular-nums text-rose-300">{targets.fat}g</p>
              </div>
            </div>
          </div>

          {/* Basic Info */}
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                ชื่อโปรไฟล์
              </label>
              <input
                type="text"
                value={draft.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder={editingId === 'female' ? 'ผู้หญิง' : 'ผู้ชาย'}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  อายุ (ปี)
                </label>
                <input
                  type="number"
                  min={12}
                  max={100}
                  value={draft.age}
                  onChange={(e) => updateField('age', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  น้ำหนัก (กก.)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min={30}
                  max={250}
                  value={draft.weightKg}
                  onChange={(e) => updateField('weightKg', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  ส่วนสูง (ซม.)
                </label>
                <input
                  type="number"
                  min={120}
                  max={230}
                  value={draft.heightCm}
                  onChange={(e) => updateField('heightCm', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>
            </div>
          </div>

          {/* Activity Level */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-600">
              ระดับกิจกรรมประจำวัน
            </label>
            <div className="space-y-1.5">
              {ACTIVITY_LEVELS.map((level) => {
                const active = draft.activity === level.id
                return (
                  <button
                    key={level.id}
                    type="button"
                    onClick={() => updateField('activity', level.id)}
                    className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left transition ${
                      active
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-semibold">{level.label}</p>
                      <p className="text-[11px] text-slate-500">{level.description}</p>
                    </div>
                    <span className="text-[11px] font-medium tabular-nums text-slate-400">
                      ×{level.factor}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Goal & Deficit */}
          <div className="space-y-2.5">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">
                ฐานคำนวณแคลอรี่เริ่มต้น
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    updateField('calorieBase', 'bmr')
                    updateField('customCalories', '')
                  }}
                  className={`rounded-xl border px-3 py-2 text-left transition ${
                    currentBase === 'bmr'
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <p className="text-xs font-bold">อิงจาก BMR (ค่าเริ่มต้น)</p>
                  <p className="text-[11px] tabular-nums text-slate-500">
                    ฐาน {targets.bmr.toLocaleString()} kcal/วัน
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateField('calorieBase', 'tdee')
                    updateField('customCalories', '')
                  }}
                  className={`rounded-xl border px-3 py-2 text-left transition ${
                    currentBase === 'tdee'
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <p className="text-xs font-bold">อิงจาก TDEE (รวมกิจกรรม)</p>
                  <p className="text-[11px] tabular-nums text-slate-500">
                    ฐาน {targets.tdee.toLocaleString()} kcal/วัน
                  </p>
                </button>
              </div>
              <div className="mt-2">
                <BmrTdeeTip bmr={targets.bmr} tdee={targets.tdee} compact />
              </div>
            </div>

            <label className="block pt-1 text-xs font-medium text-slate-600">
              ปรับเป้าหมายจากฐาน {currentBase.toUpperCase()} ({targets.baseValue.toLocaleString()} kcal)
            </label>
            <div className="grid grid-cols-2 gap-2">
              {GOAL_PRESETS.map((preset) => {
                const active =
                  Number(draft.calorieDelta) === preset.delta && !draft.customCalories
                const previewKcal = Math.max(
                  targets.minSafeCalories,
                  Math.round(targets.baseValue + preset.delta),
                )
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectGoalPreset(preset)}
                    className={`rounded-xl border px-3 py-2 text-left transition ${
                      active
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <p className="text-xs font-semibold">{preset.label}</p>
                    <p className="text-[11px] tabular-nums text-slate-500">
                      {preset.delta > 0 ? `+${preset.delta}` : preset.delta} → {previewKcal.toLocaleString()} kcal
                    </p>
                  </button>
                )
              })}
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-500">
                  ปรับส่วนต่างเอง (kcal/วัน)
                </label>
                <input
                  type="number"
                  step="50"
                  min={-1000}
                  max={1000}
                  value={draft.calorieDelta}
                  onChange={(e) => {
                    updateField('calorieDelta', e.target.value)
                    updateField('goalType', 'custom')
                  }}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-500">
                  หรือกำหนด kcal เองตรง ๆ
                </label>
                <input
                  type="number"
                  min={900}
                  max={6000}
                  placeholder={`อัตโนมัติ (${targets.computedCalories})`}
                  value={draft.customCalories}
                  onChange={(e) => updateField('customCalories', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>
            </div>
          </div>

          {/* Macro Tuning */}
          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700">โปรตีน/นน.ตัว</span>
                <span className="font-bold tabular-nums text-sky-600">
                  {Number(draft.proteinPerKg).toFixed(1)} g/kg
                </span>
              </div>
              <input
                type="range"
                min="1.0"
                max="2.5"
                step="0.1"
                value={draft.proteinPerKg}
                onChange={(e) => updateField('proteinPerKg', Number(e.target.value))}
                className="w-full accent-sky-600"
              />
            </div>
            <div>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700">สัดส่วนไขมัน</span>
                <span className="font-bold tabular-nums text-rose-600">
                  {draft.fatPercent}%
                </span>
              </div>
              <input
                type="range"
                min="15"
                max="40"
                step="1"
                value={draft.fatPercent}
                onChange={(e) => updateField('fatPercent', Number(e.target.value))}
                className="w-full accent-rose-500"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <RotateCcw size={14} />
              ค่าเริ่มต้น
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="btn-game btn-mint flex items-center gap-1.5 rounded-2xl px-5 py-2.5 text-sm font-bold"
              >
                <Check size={16} />
                บันทึก
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
