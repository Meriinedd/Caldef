import { useEffect, useMemo, useRef, useState } from 'react'
import {
  X,
  Search,
  Plus,
  Check,
  Sparkles,
  Loader2,
  Camera,
  Trash2,
  Database,
} from 'lucide-react'
import { MEAL_TYPES } from '../../data/defaultState'
import { THAI_FOOD_CATEGORIES, THAI_FOOD_DATABASE } from '../../data/thaiFoods'
import { round1 } from '../../utils/nutrition'
import { getFoodEmoji } from '../../utils/foodVisuals'
import { processAvatarFile } from '../../utils/avatar'
import { listCachedFoods, syncRemoteCachedFoods } from '../../services/foodCache'
import { analyzeFoodWithAI } from '../../services/aiNutrition'

const EMPTY_FORM = {
  name: '',
  serving: '1 ที่',
  calories: '',
  protein: '',
  carbs: '',
  fat: '',
  imageDataUrl: '',
}

export default function FoodEntryModal({
  isOpen,
  onClose,
  initialMealType = 'breakfast',
  editingEntry = null,
  onSave,
}) {
  const photoInputRef = useRef(null)
  const [tab, setTab] = useState('database')
  const [mealType, setMealType] = useState(initialMealType)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [multiplier, setMultiplier] = useState(1)
  const [form, setForm] = useState(EMPTY_FORM)
  const [cachedFoods, setCachedFoods] = useState([])
  const [researching, setResearching] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isOpen) return
    setError('')
    setMealType(editingEntry?.mealType || initialMealType)
    setMultiplier(1)
    setCachedFoods(listCachedFoods())
    syncRemoteCachedFoods().then((list) => setCachedFoods(list))

    if (editingEntry) {
      setTab('manual')
      setForm({
        name: editingEntry.name || '',
        serving: editingEntry.serving || '1 ที่',
        calories: String(editingEntry.calories ?? ''),
        protein: String(editingEntry.protein ?? ''),
        carbs: String(editingEntry.carbs ?? ''),
        fat: String(editingEntry.fat ?? ''),
        imageDataUrl: editingEntry.imageDataUrl || '',
      })
    } else {
      setTab('database')
      setSearch('')
      setCategory('all')
      setForm(EMPTY_FORM)
    }
  }, [isOpen, initialMealType, editingEntry])

  const allFoods = useMemo(() => {
    const seen = new Set()
    const merged = []
    for (const item of cachedFoods) {
      if (!item?.name) continue
      const key = item.name.trim().toLowerCase()
      if (seen.has(key)) continue
      seen.add(key)
      merged.push({ ...item, isCached: true })
    }
    for (const item of THAI_FOOD_DATABASE) {
      const key = item.name.trim().toLowerCase()
      if (seen.has(key)) continue
      seen.add(key)
      merged.push({ ...item, isCached: false })
    }
    return merged
  }, [cachedFoods])

  const filteredFoods = useMemo(() => {
    const q = search.trim().toLowerCase()
    return allFoods.filter((food) => {
      const matchCategory =
        category === 'all' ||
        (category === 'cached' ? food.isCached : food.category === category)
      const matchQuery = !q || food.name.toLowerCase().includes(q)
      return matchCategory && matchQuery
    })
  }, [allFoods, search, category])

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
      emoji: food.emoji || getFoodEmoji(food.name, food.category),
      source: food.isCached ? 'ai-cache' : 'database',
    })
    onClose()
  }

  const handleResearchNewFood = async () => {
    const q = search.trim()
    if (!q) return
    setError('')
    setResearching(true)
    try {
      const result = await analyzeFoodWithAI(q)
      setCachedFoods(listCachedFoods())
      onSave(mealType, {
        id: undefined,
        name: result.name,
        serving: result.serving,
        calories: Math.round(result.calories),
        protein: round1(result.protein),
        carbs: round1(result.carbs),
        fat: round1(result.fat),
        emoji: result.emoji || getFoodEmoji(result.name),
        source: result.fromCache
          ? 'ai-cache'
          : result.isMock === false
            ? 'ai-live'
            : 'ai-mock',
      })
      onClose()
    } catch (err) {
      setError(err.message || 'ไม่สามารถให้ AI วิเคราะห์ได้')
    } finally {
      setResearching(false)
    }
  }

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setError('')
    try {
      const dataUrl = await processAvatarFile(file, 320, 0.78)
      setForm((prev) => ({ ...prev, imageDataUrl: dataUrl }))
    } catch (err) {
      setError(err.message || 'อัปโหลดรูปอาหารไม่สำเร็จ')
    }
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
        emoji: editingEntry?.emoji || getFoodEmoji(form.name),
        imageDataUrl: form.imageDataUrl || '',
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
        <div className="flex items-center justify-between border-b border-slate-100 bg-white px-5 py-3.5">
          <h2 className="text-base font-extrabold text-[#3d3142]">
            {editingEntry ? 'แก้ไขรายการอาหาร' : 'เพิ่มรายการอาหาร'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="btn-game btn-cream flex h-9 w-9 items-center justify-center rounded-2xl"
            aria-label="ปิด"
          >
            <X size={17} />
          </button>
        </div>

        {/* Meal Type Selector */}
        <div className="flex gap-1.5 border-b border-[#f0e3d6] bg-[#fff8f0] px-4 py-2">
          {MEAL_TYPES.map((meal) => (
            <button
              key={meal.id}
              type="button"
              onClick={() => setMealType(meal.id)}
              className={`flex-1 rounded-xl py-1.5 text-xs font-bold transition ${
                mealType === meal.id
                  ? 'bg-[#3d3142] text-white shadow-xs'
                  : 'bg-white text-[#7a687f] ring-1 ring-[#e8dcd0]'
              }`}
            >
              {meal.shortLabel}
            </button>
          ))}
        </div>

        {/* Mode Switcher */}
        {!editingEntry && (
          <div className="flex border-b border-[#f0e3d6] bg-white px-5">
            <button
              type="button"
              onClick={() => {
                setTab('database')
                setError('')
              }}
              className={`flex-1 border-b-2 py-2.5 text-xs font-bold transition ${
                tab === 'database'
                  ? 'border-[#2ecc95] text-[#1f9f72]'
                  : 'border-transparent text-[#8a758e]'
              }`}
            >
              คลังอาหาร ({allFoods.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('manual')
                setError('')
              }}
              className={`flex-1 border-b-2 py-2.5 text-xs font-bold transition ${
                tab === 'manual'
                  ? 'border-[#2ecc95] text-[#1f9f72]'
                  : 'border-transparent text-[#8a758e]'
              }`}
            >
              กรอกเอง / แนบรูป
            </button>
          </div>
        )}

        {/* Body */}
        {tab === 'database' && !editingEntry ? (
          <div className="flex min-h-0 flex-1 flex-col bg-white">
            <div className="space-y-2.5 border-b border-[#f2e8df] p-4">
              <div className="relative">
                <Search
                  size={16}
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#9a869e]"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="ค้นหา หรือพิมพ์ชื่อเมนูใหม่ให้ AI รีเสิร์ช..."
                  className="w-full rounded-2xl border-2 border-[#eadbcc] bg-[#fffcf8] py-2.5 pr-3 pl-10 text-base text-[#3d3142] outline-none focus:border-[#2ecc95] sm:text-sm"
                />
              </div>

              <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
                {cachedFoods.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCategory('cached')}
                    className={`inline-flex shrink-0 items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-bold transition ${
                      category === 'cached'
                        ? 'bg-[#55a6ff] text-white'
                        : 'bg-[#eef6ff] text-[#2d7cd4]'
                    }`}
                  >
                    <Database size={11} />
                    AI แคช ({cachedFoods.length})
                  </button>
                )}
                {THAI_FOOD_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`shrink-0 rounded-xl px-2.5 py-1 text-xs font-bold transition ${
                      category === cat.id
                        ? 'bg-[#2ecc95] text-white'
                        : 'bg-[#f6efe7] text-[#6d5c73]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#8a758e]">จำนวนเสิร์ฟ:</span>
                <div className="flex items-center gap-1">
                  {[0.5, 1, 1.5, 2].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setMultiplier(val)}
                      className={`rounded-xl px-2.5 py-1 font-display text-xs font-bold tabular-nums transition ${
                        Number(multiplier) === val
                          ? 'bg-[#eefcf5] text-[#1f9f72] ring-1 ring-[#2ecc95]'
                          : 'bg-[#f6efe7] text-[#7a687f]'
                      }`}
                    >
                      {val}×
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {error && (
              <p className="mx-4 mt-2 rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600">
                {error}
              </p>
            )}

            <div className="flex-1 divide-y divide-[#f5ede4] overflow-y-auto px-4 py-1">
              {search.trim() && (
                <button
                  type="button"
                  disabled={researching}
                  onClick={handleResearchNewFood}
                  className="my-2 flex w-full items-center justify-between gap-2 rounded-2xl border-2 border-[#d9ccf7] bg-[#f5f0ff] px-3.5 py-2.5 text-left transition hover:bg-[#ece3ff] disabled:opacity-60"
                >
                  <div className="min-w-0">
                    <p className="flex items-center gap-1 text-xs font-extrabold text-[#6d4ac9]">
                      <Sparkles size={13} />
                      ให้ AI รีเสิร์ช &ldquo;{search.trim()}&rdquo;
                    </p>
                    <p className="text-[10px] font-medium text-[#7e6d88]">
                      วิเคราะห์ครบ P/C/F แล้วบันทึกเข้าคลังอัตโนมัติ (ครั้งหน้าไม่ต้องถามซ้ำ)
                    </p>
                  </div>
                  {researching ? (
                    <Loader2 size={16} className="shrink-0 animate-spin text-[#6d4ac9]" />
                  ) : (
                    <Plus size={16} className="shrink-0 text-[#6d4ac9]" />
                  )}
                </button>
              )}

              {filteredFoods.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-sm font-semibold text-[#8a758e]">
                    ยังไม่พบเมนูนี้ในคลัง
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setForm((prev) => ({ ...prev, name: search }))
                      setTab('manual')
                    }}
                    className="mt-2 text-xs font-bold text-[#1f9f72] hover:underline"
                  >
                    + กรอกข้อมูลเอง
                  </button>
                </div>
              ) : (
                filteredFoods.map((food) => {
                  const mult = Math.max(0.25, Number(multiplier) || 1)
                  const emoji = food.emoji || getFoodEmoji(food.name, food.category)
                  return (
                    <button
                      key={food.id}
                      type="button"
                      onClick={() => handleQuickAdd(food)}
                      className="flex w-full items-center justify-between gap-2.5 py-3 text-left transition hover:bg-[#fffaf4]"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#f2e8df] bg-[#fffaf4] text-lg">
                        {emoji}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate text-sm font-bold text-[#3d3142]">
                            {food.name}
                          </p>
                          {food.isCached && (
                            <span className="shrink-0 rounded-full bg-[#eef6ff] px-1.5 py-0.5 text-[9px] font-bold text-[#2d7cd4]">
                              AI แคช
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-[10px] font-semibold text-[#8a758e]">
                          {mult === 1 ? food.serving : `${mult} × ${food.serving}`}
                        </p>
                        <div className="mt-1 flex flex-wrap gap-1 text-[10px] font-bold tabular-nums">
                          <span className="rounded-full bg-[#e6f2ff] px-1.5 py-0.2 text-[#2f7fd4]">
                            P {round1(food.protein * mult)}g
                          </span>
                          <span className="rounded-full bg-[#fff4d4] px-1.5 py-0.2 text-[#b87700]">
                            C {round1(food.carbs * mult)}g
                          </span>
                          <span className="rounded-full bg-[#ffe8ee] px-1.5 py-0.2 text-[#d93d68]">
                            F {round1(food.fat * mult)}g
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <span className="font-display text-xs font-bold tabular-nums text-[#1f9f72]">
                          {Math.round(food.calories * mult)}
                        </span>
                        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#e9fbf3] text-[#1f9f72]">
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
          <form onSubmit={handleSubmitManual} className="space-y-3.5 overflow-y-auto bg-white p-5">
            {/* Optional Food Photo */}
            <div className="flex items-center gap-3 rounded-2xl border-2 border-[#f2e8df] bg-[#fffaf4] p-3">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-white bg-white text-2xl shadow-xs">
                {form.imageDataUrl ? (
                  <img
                    src={form.imageDataUrl}
                    alt="อาหาร"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span>{getFoodEmoji(form.name)}</span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-[#3d3142]">รูปภาพเมนู (ไม่บังคับ)</p>
                <p className="text-[10px] text-[#8a758e]">
                  ถ้าไม่แนบรูป ระบบจะใช้อิโมจิน่ารัก ๆ ให้อัตโนมัติ
                </p>
                <div className="mt-1.5 flex gap-1.5">
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    className="btn-game btn-sky flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-bold"
                  >
                    <Camera size={12} />
                    {form.imageDataUrl ? 'เปลี่ยนรูป' : 'อัปโหลดรูป'}
                  </button>
                  {form.imageDataUrl && (
                    <button
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, imageDataUrl: '' }))}
                      className="btn-game btn-cream flex items-center gap-1 rounded-xl px-2 py-1 text-[11px] font-bold text-rose-600"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#5c4b5f]">
                ชื่ออาหาร *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="เช่น ข้าวกะเพราอกไก่"
                className="w-full rounded-2xl border-2 border-[#eadbcc] px-3.5 py-2.5 text-base text-[#3d3142] outline-none focus:border-[#2ecc95] sm:text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#5c4b5f]">
                  ปริมาณ / หน่วย
                </label>
                <input
                  type="text"
                  value={form.serving}
                  onChange={(e) => setForm((prev) => ({ ...prev, serving: e.target.value }))}
                  placeholder="เช่น 1 จาน"
                  className="w-full rounded-2xl border-2 border-[#eadbcc] px-3.5 py-2.5 text-base text-[#3d3142] outline-none focus:border-[#2ecc95] sm:text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#5c4b5f]">
                  แคลอรี่ (kcal) *
                </label>
                <input
                  type="number"
                  min={0}
                  step="1"
                  value={form.calories}
                  onChange={(e) => setForm((prev) => ({ ...prev, calories: e.target.value }))}
                  placeholder="0"
                  className="w-full rounded-2xl border-2 border-[#eadbcc] px-3.5 py-2.5 font-display text-base tabular-nums text-[#3d3142] outline-none focus:border-[#2ecc95] sm:text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#2f7fd4]">
                  โปรตีน (g)
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  value={form.protein}
                  onChange={(e) => setForm((prev) => ({ ...prev, protein: e.target.value }))}
                  placeholder="0"
                  className="w-full rounded-2xl border-2 border-[#eadbcc] px-3 py-2 font-display text-base tabular-nums text-[#3d3142] outline-none focus:border-[#55a6ff] sm:text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#b87700]">
                  คาร์บ (g)
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  value={form.carbs}
                  onChange={(e) => setForm((prev) => ({ ...prev, carbs: e.target.value }))}
                  placeholder="0"
                  className="w-full rounded-2xl border-2 border-[#eadbcc] px-3 py-2 font-display text-base tabular-nums text-[#3d3142] outline-none focus:border-[#f59e0b] sm:text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#d93d68]">
                  ไขมัน (g)
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  value={form.fat}
                  onChange={(e) => setForm((prev) => ({ ...prev, fat: e.target.value }))}
                  placeholder="0"
                  className="w-full rounded-2xl border-2 border-[#eadbcc] px-3 py-2 font-display text-base tabular-nums text-[#3d3142] outline-none focus:border-[#fb7185] sm:text-sm"
                />
              </div>
            </div>

            {error && <p className="text-xs font-bold text-rose-600">{error}</p>}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="btn-game btn-cream rounded-2xl px-4 py-2.5 text-sm font-bold"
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
