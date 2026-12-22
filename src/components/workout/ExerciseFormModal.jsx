import { useEffect, useState } from 'react'
import { X, Check } from 'lucide-react'
import { MUSCLE_GROUPS } from '../../data/workoutPlans'

const EMPTY_FORM = {
  name: '',
  muscle: 'อก',
  sets: 3,
  reps: '8-12',
  demoUrl: '',
}

export default function ExerciseFormModal({
  isOpen,
  onClose,
  workoutLabel,
  editingExercise,
  onSave,
}) {
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isOpen) return
    setError('')
    if (editingExercise) {
      setForm({
        name: editingExercise.name || '',
        muscle: editingExercise.muscle || 'อก',
        sets: editingExercise.sets || 3,
        reps: editingExercise.reps || '10-12',
        demoUrl: editingExercise.demoUrl || '',
      })
    } else {
      setForm(EMPTY_FORM)
    }
  }, [isOpen, editingExercise])

  if (!isOpen) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name.trim()) {
      setError('กรุณากรอกชื่อท่าออกกำลังกาย')
      return
    }
    const sets = Math.max(1, Math.min(10, Math.round(Number(form.sets) || 3)))
    const reps = form.reps.trim() || '10-12'

    onSave({
      id: editingExercise?.id,
      name: form.name.trim(),
      muscle: form.muscle.trim() || 'ทั้งตัว',
      sets,
      reps,
      demoUrl: form.demoUrl.trim(),
    })
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-t-[2rem] border-2 border-[#f0e3d6] bg-[#fffaf4] shadow-2xl sm:rounded-[2rem]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {editingExercise ? 'แก้ไขท่าออกกำลังกาย' : 'เพิ่มท่าออกกำลังกาย'}
            </h2>
            <p className="text-xs text-slate-500">{workoutLabel}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label="ปิด"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              ชื่อท่า *
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="เช่น Lat Pulldown, Dumbbell Press"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-600">
              กลุ่มกล้ามเนื้อ
            </label>
            <div className="flex flex-wrap gap-1.5">
              {MUSCLE_GROUPS.map((muscle) => {
                const active = form.muscle === muscle
                return (
                  <button
                    key={muscle}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, muscle }))}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                      active
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {muscle}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                จำนวนเซ็ต (1–10)
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={form.sets}
                onChange={(e) => setForm((prev) => ({ ...prev, sets: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm tabular-nums text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                จำนวนครั้ง / เวลา
              </label>
              <input
                type="text"
                value={form.reps}
                onChange={(e) => setForm((prev) => ({ ...prev, reps: e.target.value }))}
                placeholder="เช่น 8-12 หรือ 30 นาที"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              ลิงก์ GIF / วิดีโอสาธิต (ไม่บังคับ)
            </label>
            <input
              type="url"
              value={form.demoUrl}
              onChange={(e) => setForm((prev) => ({ ...prev, demoUrl: e.target.value }))}
              placeholder="https://... (.gif / .mp4 / YouTube)"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

          <div className="flex justify-end gap-2 pt-1">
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
              {editingExercise ? 'บันทึกการแก้ไข' : 'เพิ่มท่า'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
