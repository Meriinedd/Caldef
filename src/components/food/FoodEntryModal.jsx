import { useEffect, useMemo, useState } from 'react'
import { X, Search, Plus, Check } from 'lucide-react'
import { MEAL_TYPES } from '../../data/defaultState'
import { THAI_FOOD_CATEGORIES, THAI_FOOD_DATABASE } from '../../data/thaiFoods'
import { round1 } from '../../utils/nutrition'

const EMPTY_FORM = {
  name: '',
  serving: '1 ที่',
  calories: '',
  protein: '',
  carbs: '',
  fat: '',
}

export default function FoodEntryModal({
  isOpen,
  onClose,
  initialMealType = 'breakfast',
  editingEntry = null,
  onSave,
}) {
  const [tab, setTab] = useState('database') // 'database' | 'manual'
  const [mealType, setMealType] = useState(initialMealType)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [multiplier, setMultiplier] = useState(1)
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isOpen) return
    setError('')
    setMealType(editingEntry?.mealType || initialMealType)
    setMultiplier(1)

    if (editingEntry) {
      setTab('manual')
      setForm({
        name: editingEntry.name || '',
        serving: editingEntry.serving || '1 ที่',
        calories: String(editingEntry.calories ?? ''),
        protein: String(editingEntry.protein ?? ''),
        carbs: String(editingEntry.carbs ?? ''),
        fat: String(editingEntry.fat ?? ''),
      })
    } else {
      setTab('database')
      setSearch('')
      setCategory('all')
      setForm(EMPTY_FORM)
    }
  }, [isOpen, initialMealType, editingEntry])

  const filteredFoods = useMemo(() => {
    const q = search.trim().toLowerCase()
    return THAI_FOOD_DATABASE.filter((food) => {
      const matchCategory = category === 'all' || food.category === category
      const matchQuery = !q || food.name.toLowerCase().includes(q)
      return matchCategory && matchQuery
    })
  }, [search, category])

  if (!isOpen) return null

  const handleQuickAdd = (food) => {
    const mult = Math.max(0.25, Number(multiplier) || 1)
    onSave(mealType, {
      id: undefined,
      name: mult === 1 ? food.name : `${food.name} (×${mult})`,
      serving: mult === 1 ? food.serving : `${mult} × ${food.serving}`,
      calories: Math.round(food.calories * mult),
      protein: round1(food.protein * mult),
      carbs: round1(food.carbs * mult),
      fat: round1(food.fat * mult),
      source: 'database',
    })
    onClose()
  }

  const handleSubmitManual = (e) => {
    e.preventDefault()
    if (!form.name.trim()) {
      setError('กรุณากรอกชื่ออาหาร')
      return
    }
    const calories = Number(form.calories)
    if (!Number.isFinite(calories) || calories < 0) {
      setError('กรุณากรอกแคลอรี่ให้ถูกต้อง')
      return
    }

    onSave(
      mealType,
      {
        id: editingEntry?.id,
        name: form.name.trim(),
        serving: form.serving.trim() || '1 ที่',
        calories: Math.round(calories),
        protein: round1(Math.max(0, Number(form.protein) || 0)),
        carbs: round1(Math.max(0, Number(form.carbs) || 0)),
        fat: round1(Math.max(0, Number(form.fat) || 0)),
        source: editingEntry?.source || 'manual',
      },
      editingEntry?.mealType,
    )
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-t-[2rem] border-2 border-[#f0e3d6] bg-[#fffaf4] shadow-2xl sm:rounded-[2rem]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-base font-bold text-slate-900">
            {editingEntry ? 'แก้ไขรายการอาหาร' : 'เพิ่มรายการอาหาร'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label="ปิด"
          >
            <X size={18} />
          </button>
        </div>

        {/* Meal Type Selector */}
        <div className="flex gap-1.5 border-b border-slate-100 bg-slate-50/70 px-5 py-2.5">
          {MEAL_TYPES.map((meal) => (
            <button
              key={meal.id}
              type="button"
              onClick={() => setMealType(meal.id)}
              className={`flex-1 rounded-xl py-1.5 text-xs font-semibold transition ${
                mealType === meal.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
              }`}
            >
              {meal.shortLabel}
            </button>
          ))}
        </div>

        {/* Mode Switcher */}
        {!editingEntry && (
          <div className="flex border-b border-slate-100 px-5">
            <button
              type="button"
              onClick={() => {
                setTab('database')
                setError('')
              }}
              className={`flex-1 border-b-2 py-2.5 text-xs font-semibold transition ${
                tab === 'database'
                  ? 'border-emerald-600 text-emerald-700'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              ค้นหาอาหารไทย ({THAI_FOOD_DATABASE.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('manual')
                setError('')
              }}
              className={`flex-1 border-b-2 py-2.5 text-xs font-semibold transition ${
                tab === 'manual'
                  ? 'border-emerald-600 text-emerald-700'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              กรอกเอง
            </button>
          </div>
        )}

        {/* Body */}
        {tab === 'database' && !editingEntry ? (
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="space-y-2.5 border-b border-slate-100 p-4">
              <div className="relative">
                <Search
                  size={15}
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="ค้นหาเมนู เช่น กะเพรา, อกไก่, ไข่ต้ม..."
                  className="w-full rounded-xl border border-slate-200 py-2.5 pr-3 pl-9 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {THAI_FOOD_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                      category === cat.id
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">จำนวนเสิร์ฟที่ต้องการเพิ่ม:</span>
                <div className="flex items-center gap-1">
                  {[0.5, 1, 1.5, 2].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setMultiplier(val)}
                      className={`rounded-lg px-2.5 py-1 font-semibold tabular-nums transition ${
                        Number(multiplier) === val
                          ? 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {val}×
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex-1 divide-y divide-slate-100 overflow-y-auto px-4 py-1">
              {filteredFoods.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-sm text-slate-500">ไม่พบเมนูที่ค้นหา</p>
                  <button
                    type="button"
                    onClick={() => {
                      setForm((prev) => ({ ...prev, name: search }))
                      setTab('manual')
                    }}
                    className="mt-2 text-xs font-semibold text-emerald-600 hover:underline"
                  >
                    + กรอกเมนู &ldquo;{search}&rdquo; เอง
                  </button>
                </div>
              ) : (
                filteredFoods.map((food) => {
                  const mult = Math.max(0.25, Number(multiplier) || 1)
                  return (
                    <button
                      key={food.id}
                      type="button"
                      onClick={() => handleQuickAdd(food)}
                      className="flex w-full items-center justify-between gap-3 py-3 text-left transition hover:bg-emerald-50/50"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900">
                          {food.name}
                        </p>
                        <p className="mt-0.5 text-[11px] tabular-nums text-slate-500">
                          {mult === 1 ? food.serving : `${mult} × ${food.serving}`} • P{' '}
                          {round1(food.protein * mult)}g • C {round1(food.carbs * mult)}g • F{' '}
                          {round1(food.fat * mult)}g
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="text-xs font-bold tabular-nums text-emerald-700">
                          {Math.round(food.calories * mult)} kcal
                        </span>
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                          <Plus size={15} />
                        </span>
                      </div>
                    </button>
                  )
                })
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmitManual} className="space-y-3.5 overflow-y-auto p-5">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                ชื่ออาหาร *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="เช่น ข้าวกะเพราอกไก่"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  ปริมาณ / หน่วย
                </label>
                <input
                  type="text"
                  value={form.serving}
                  onChange={(e) => setForm((prev) => ({ ...prev, serving: e.target.value }))}
                  placeholder="เช่น 1 จาน, 150 กรัม"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  แคลอรี่ (kcal) *
                </label>
                <input
                  type="number"
                  min={0}
                  step="1"
                  value={form.calories}
                  onChange={(e) => setForm((prev) => ({ ...prev, calories: e.target.value }))}
                  placeholder="0"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm tabular-nums text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-sky-700">
                  โปรตีน (g)
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  value={form.protein}
                  onChange={(e) => setForm((prev) => ({ ...prev, protein: e.target.value }))}
                  placeholder="0"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums text-slate-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-amber-700">
                  คาร์บ (g)
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  value={form.carbs}
                  onChange={(e) => setForm((prev) => ({ ...prev, carbs: e.target.value }))}
                  placeholder="0"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums text-slate-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-rose-700">
                  ไขมัน (g)
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  value={form.fat}
                  onChange={(e) => setForm((prev) => ({ ...prev, fat: e.target.value }))}
                  placeholder="0"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums text-slate-900 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
                />
              </div>
            </div>

            {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

            <div className="flex justify-end gap-2 pt-2">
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
                {editingEntry ? 'บันทึกการแก้ไข' : 'เพิ่มรายการ'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
