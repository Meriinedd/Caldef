import { useEffect, useRef, useState } from 'react'
import {
  Sparkles,
  Wand2,
  Plus,
  Loader2,
  UtensilsCrossed,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Camera,
  Trash2,
  Database,
} from 'lucide-react'
import { MEAL_TYPES } from '../../data/defaultState'
import { processAvatarFile } from '../../utils/avatar'
import { getFoodEmoji } from '../../utils/foodVisuals'
import {
  analyzeFoodWithAI,
  checkAiBackendHealth,
  suggestMealsForRemaining,
} from '../../services/aiNutrition'

export default function AiNutritionPanel({
  remainingCalories,
  remainingProtein,
  onAddFoodItem,
}) {
  const photoInputRef = useRef(null)
  const [isOpen, setIsOpen] = useState(false)
  const [mode, setMode] = useState('analyze') // 'analyze' | 'suggest'
  const [mealType, setMealType] = useState('dinner')
  const [query, setQuery] = useState('')
  const [attachedPhoto, setAttachedPhoto] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [analysisResult, setAnalysisResult] = useState(null)
  const [suggestionResult, setSuggestionResult] = useState(null)
  const [aiStatus, setAiStatus] = useState({ online: false, aiConfigured: false })

  useEffect(() => {
    let active = true
    checkAiBackendHealth().then((status) => {
      if (active) setAiStatus(status)
    })
    return () => {
      active = false
    }
  }, [])

  const isLive = aiStatus.online && aiStatus.aiConfigured

  const runAnalyze = async (forceRefresh = false) => {
    setError('')
    if (!forceRefresh) setAnalysisResult(null)
    if (!query.trim()) {
      setError('พิมพ์ชื่อเมนู เช่น "แรปลาบอกไก่ โจนส์สลัด" หรือ "ข้าว 2 ทัพพี + อกไก่"')
      return
    }
    setLoading(true)
    try {
      const result = await analyzeFoodWithAI(query, { forceRefresh })
      setAnalysisResult(result)
      if (!result.isMock && !result.fromCache) {
        setAiStatus({ online: true, aiConfigured: true, model: result.model })
      }
    } catch (err) {
      setError(err.message || 'วิเคราะห์ไม่สำเร็จ กรุณาลองใหม่')
    } finally {
      setLoading(false)
    }
  }

  const handleAnalyze = (e) => {
    e.preventDefault()
    runAnalyze(false)
  }

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const dataUrl = await processAvatarFile(file, 320, 0.78)
      setAttachedPhoto(dataUrl)
    } catch (err) {
      setError(err.message || 'แนบรูปไม่สำเร็จ')
    }
  }

  const handleSuggest = async () => {
    setError('')
    setLoading(true)
    try {
      const result = await suggestMealsForRemaining({
        remainingCalories,
        remainingProtein,
        mealType,
      })
      setSuggestionResult(result)
      if (!result.isMock) {
        setAiStatus({ online: true, aiConfigured: true, model: result.model })
      }
    } catch (err) {
      setError(err.message || 'ไม่สามารถแนะนำเมนูได้')
    } finally {
      setLoading(false)
    }
  }

  const addEntry = (item, imageDataUrl = '') => {
    onAddFoodItem(mealType, {
      name: item.name,
      serving: item.serving,
      calories: item.calories,
      protein: item.protein,
      carbs: item.carbs,
      fat: item.fat,
      emoji: item.emoji || getFoodEmoji(item.name),
      imageDataUrl: imageDataUrl || item.imageDataUrl || '',
      source: item.fromCache
        ? 'ai-cache'
        : item.isMock === false
          ? 'ai-live'
          : 'ai-mock',
    })
  }

  return (
    <section className="overflow-hidden rounded-[1.75rem] border-2 border-[#d9ccf7] bg-gradient-to-br from-[#f5f0ff] via-white to-[#eefcf5] shadow-[0_4px_0_#e2d8f8]">
      {/* Collapsible Toggle Header */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border-2 border-[#8c6ee8] bg-[#a288f5] text-white shadow-[0_3px_0_#7d5cd9]">
            <Sparkles size={18} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <h2 className="text-sm font-bold text-[#3d3142]">
                ผู้ช่วย AI ช่วยนับแคล
              </h2>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  isLive
                    ? 'bg-[#e3faef] text-[#1c8a62]'
                    : 'bg-[#fff2cc] text-[#9b6c00]'
                }`}
              >
                {isLive ? 'Gemini Live' : 'โหมดจำลอง'}
              </span>
            </div>
            <p className="text-[11px] font-medium text-[#7e6d88]">
              แตะเพื่อพิมพ์เมนูให้ AI คำนวณ หรือช่วยคิดมื้อถัดไป
            </p>
          </div>
        </div>

        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#7d5cd9] ring-1 ring-[#e2d8f8]">
          {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </button>

      {isOpen && (
        <div className="space-y-3 border-t-2 border-dashed border-[#e8dff9] px-4 pt-3 pb-4">
          {/* Mode Toggle */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setMode('analyze')
                setError('')
              }}
              className={`btn-game rounded-2xl py-2 text-xs font-bold ${
                mode === 'analyze'
                  ? 'border-2 border-[#7d5cd9] bg-[#9b7ef5] text-white shadow-[0_3px_0_#6c4bc4]'
                  : 'border-2 border-[#e8dff9] bg-white text-[#6e5e96]'
              }`}
            >
              วิเคราะห์ข้อความ
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('suggest')
                setError('')
              }}
              className={`btn-game rounded-2xl py-2 text-xs font-bold ${
                mode === 'suggest'
                  ? 'border-2 border-[#7d5cd9] bg-[#9b7ef5] text-white shadow-[0_3px_0_#6c4bc4]'
                  : 'border-2 border-[#e8dff9] bg-white text-[#6e5e96]'
              }`}
            >
              ช่วยคิดเมนู
            </button>
          </div>

          {/* Meal Selector */}
          <div className="grid grid-cols-4 gap-1.5">
            {MEAL_TYPES.map((meal) => (
              <button
                key={meal.id}
                type="button"
                onClick={() => setMealType(meal.id)}
                className={`rounded-xl py-1.5 text-[11px] font-bold transition ${
                  mealType === meal.id
                    ? 'bg-[#3d3142] text-white'
                    : 'bg-white text-[#7a687f] ring-1 ring-[#e8dff9]'
                }`}
              >
                {meal.shortLabel}
              </button>
            ))}
          </div>

          {mode === 'analyze' ? (
            <form onSubmit={handleAnalyze} className="space-y-2.5">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='พิมพ์ เช่น "ข้าว 2 ทัพพี + อกไก่ + ไข่ต้ม 2 ฟอง"'
                className="w-full rounded-2xl border-2 border-[#e6dcf8] bg-white px-4 py-3 text-sm text-[#3d3142] outline-none placeholder:text-[#a898b0] focus:border-[#9b7ef5]"
              />
              <button
                type="submit"
                disabled={loading}
                className="btn-game btn-mint flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Wand2 size={16} />
                )}
                ให้ AI วิเคราะห์สารอาหาร
              </button>

              {analysisResult && (
                <div className="space-y-3 rounded-2xl border-2 border-[#c7f0dc] bg-white p-3.5">
                  <div className="flex items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-[#e9decb] bg-[#fffaf4] text-2xl">
                      {attachedPhoto ? (
                        <img
                          src={attachedPhoto}
                          alt={analysisResult.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span>{analysisResult.emoji || getFoodEmoji(analysisResult.name)}</span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-sm font-bold text-[#3d3142]">
                          {analysisResult.name}
                        </p>
                        {analysisResult.fromCache && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-[#eef6ff] px-2 py-0.5 text-[10px] font-bold text-[#2d7cd4]">
                            <Database size={10} />
                            จากฐานข้อมูลแคช
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#8a758e]">
                        ปริมาณ: {analysisResult.serving}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 text-xs font-bold tabular-nums">
                    <span className="rounded-full bg-[#e9fbf3] px-2.5 py-1 text-[#1c8a62]">
                      {analysisResult.calories} kcal
                    </span>
                    <span className="rounded-full bg-[#e6f2ff] px-2.5 py-1 text-[#2f7fd4]">
                      P {analysisResult.protein}g
                    </span>
                    <span className="rounded-full bg-[#fff4d4] px-2.5 py-1 text-[#c77d00]">
                      C {analysisResult.carbs}g
                    </span>
                    <span className="rounded-full bg-[#ffe8ee] px-2.5 py-1 text-[#d93d68]">
                      F {analysisResult.fat}g
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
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
                      className="btn-game btn-cream flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-bold"
                    >
                      <Camera size={12} />
                      {attachedPhoto ? 'เปลี่ยนรูปอาหาร' : 'แนบรูปอาหาร'}
                    </button>
                    {attachedPhoto && (
                      <button
                        type="button"
                        onClick={() => setAttachedPhoto('')}
                        className="btn-game btn-cream flex items-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-bold text-rose-600"
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                    {analysisResult.fromCache && (
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => runAnalyze(true)}
                        className="btn-game btn-cream flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-bold text-[#6d4ac9]"
                      >
                        <RefreshCw size={11} className={loading ? 'animate-spin' : ''} />
                        รีเสิร์ชใหม่ด้วย AI
                      </button>
                    )}
                  </div>

                  <p className="text-[11px] text-[#8a758e]">{analysisResult.note}</p>

                  <button
                    type="button"
                    onClick={() => {
                      addEntry(analysisResult, attachedPhoto)
                      setAnalysisResult(null)
                      setAttachedPhoto('')
                      setQuery('')
                    }}
                    className="btn-game btn-peach flex w-full items-center justify-center gap-1.5 rounded-2xl py-2.5 text-sm font-bold"
                  >
                    <Plus size={16} />
                    เพิ่มเข้ามื้อที่เลือก (+15 XP)
                  </button>
                </div>
              )}
            </form>
          ) : (
            <div className="space-y-2.5">
              <div className="rounded-2xl bg-white p-3 text-center text-xs font-semibold text-[#5c4b5f] ring-1 ring-[#e8dff9]">
                โควต้าเหลือ{' '}
                <span className="font-display text-sm font-bold text-[#1f9f72]">
                  {Math.max(0, Math.round(remainingCalories))} kcal
                </span>{' '}
                • โปรตีนอีก{' '}
                <span className="font-display text-sm font-bold text-[#2f7fd4]">
                  {Math.max(0, Math.round(remainingProtein))}g
                </span>
              </div>

              <button
                type="button"
                onClick={handleSuggest}
                disabled={loading}
                className="btn-game btn-mint flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <UtensilsCrossed size={16} />
                )}
                ขอไอเดียเมนูเหมาะกับเป้า
              </button>

              {suggestionResult && (
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold text-[#6e5e96]">
                    {suggestionResult.summary}
                  </p>
                  {suggestionResult.suggestions.map((food) => (
                    <div
                      key={food.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[#efe6fa] bg-white p-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#3d3142]">
                          {food.name}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#7a687f]">
                          {food.reason}
                        </p>
                        <p className="mt-1 font-display text-xs font-semibold tabular-nums text-[#1f9f72]">
                          {food.calories} kcal • P {food.protein}g
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => addEntry({ ...food, isMock: suggestionResult.isMock })}
                        className="btn-game btn-mint flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl"
                        aria-label={`เพิ่ม ${food.name}`}
                      >
                        <Plus size={18} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {error && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">
              {error}
            </p>
          )}
        </div>
      )}
    </section>
  )
}
