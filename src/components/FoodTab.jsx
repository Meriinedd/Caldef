import { useMemo, useState } from 'react'
import {
  Plus,
  Pencil,
  Trash2,
  Coffee,
  Sun,
  Moon,
  Cookie,
} from 'lucide-react'
import { EMPTY_DAY_MEALS, MEAL_TYPES } from '../data/defaultState'
import { getTodayKey } from '../utils/date'
import { calculateTargets, round1, sumMacros } from '../utils/nutrition'
import { getFoodEmoji } from '../utils/foodVisuals'
import DateNavigator from './food/DateNavigator'
import DailySummaryCard from './food/DailySummaryCard'
import AiNutritionPanel from './food/AiNutritionPanel'
import FoodEntryModal from './food/FoodEntryModal'

const MEAL_THEMES = {
  breakfast: {
    icon: Coffee,
    border: 'border-[#f7e1a8]',
    shadow: 'shadow-[0_4px_0_#efd186]',
    headerBg: 'bg-[#fff9e8]',
    iconBg: 'bg-[#ffe49c] text-[#8f5d00]',
    accent: 'text-[#b87700]',
  },
  lunch: {
    icon: Sun,
    border: 'border-[#ffd2c2]',
    shadow: 'shadow-[0_4px_0_#f7bba5]',
    headerBg: 'bg-[#fff3ee]',
    iconBg: 'bg-[#ffbea7] text-[#9b341b]',
    accent: 'text-[#d85738]',
  },
  dinner: {
    icon: Moon,
    border: 'border-[#dbd0f7]',
    shadow: 'shadow-[0_4px_0_#cbbee9]',
    headerBg: 'bg-[#f6f2ff]',
    iconBg: 'bg-[#d9cbf7] text-[#55389e]',
    accent: 'text-[#6c4bc4]',
  },
  snack: {
    icon: Cookie,
    border: 'border-[#f9cad9]',
    shadow: 'shadow-[0_4px_0_#edb3c5]',
    headerBg: 'bg-[#fff1f6]',
    iconBg: 'bg-[#ffc3d6] text-[#9e2b54]',
    accent: 'text-[#cf4373]',
  },
}

export default function FoodTab({
  profile,
  dayFoodMap,
  selectedDate: controlledDate,
  onChangeDate,
  onAddFoodItem,
  onUpdateFoodItem,
  onDeleteFoodItem,
  onOpenSettings,
}) {
  const [localDate, setLocalDate] = useState(getTodayKey)
  const selectedDate = controlledDate || localDate
  const setSelectedDate = onChangeDate || setLocalDate
  const [modalOpen, setModalOpen] = useState(false)
  const [modalMealType, setModalMealType] = useState('breakfast')
  const [editingEntry, setEditingEntry] = useState(null)

  const targets = useMemo(() => calculateTargets(profile), [profile])

  const mealsForDay = useMemo(() => {
    const raw = dayFoodMap?.[selectedDate] || {}
    return {
      ...EMPTY_DAY_MEALS,
      ...raw,
    }
  }, [dayFoodMap, selectedDate])

  const dailyTotals = useMemo(() => {
    const allItems = MEAL_TYPES.flatMap((m) => mealsForDay[m.id] || [])
    return sumMacros(allItems)
  }, [mealsForDay])

  const remainingCalories = targets.calories - dailyTotals.calories
  const remainingProtein = targets.protein - dailyTotals.protein

  const openAddModal = (mealType) => {
    setEditingEntry(null)
    setModalMealType(mealType)
    setModalOpen(true)
  }

  const openEditModal = (mealType, item) => {
    setEditingEntry({ ...item, mealType })
    setModalMealType(mealType)
    setModalOpen(true)
  }

  const handleSaveEntry = (targetMealType, entry, originalMealType) => {
    if (entry.id && originalMealType) {
      onUpdateFoodItem(selectedDate, originalMealType, targetMealType, entry)
    } else {
      onAddFoodItem(selectedDate, targetMealType, entry)
    }
  }

  return (
    <div className="space-y-4">
      <DateNavigator
        selectedDate={selectedDate}
        onChangeDate={setSelectedDate}
      />

      <DailySummaryCard
        profile={profile}
        targets={targets}
        totals={dailyTotals}
        onOpenSettings={onOpenSettings}
      />

      <AiNutritionPanel
        remainingCalories={remainingCalories}
        remainingProtein={remainingProtein}
        onAddFoodItem={(mealType, entry) =>
          onAddFoodItem(selectedDate, mealType, entry)
        }
      />

      {/* Meal cards stacked vertically, roomy & thumb-friendly */}
      <section className="space-y-3.5">
        {MEAL_TYPES.map((meal) => {
          const theme = MEAL_THEMES[meal.id] || MEAL_THEMES.breakfast
          const Icon = theme.icon
          const items = mealsForDay[meal.id] || []
          const mealTotals = sumMacros(items)

          return (
            <div
              key={meal.id}
              className={`overflow-hidden rounded-[1.75rem] border-2 bg-white ${theme.border} ${theme.shadow}`}
            >
              {/* Meal Header */}
              <div className={`flex items-center justify-between gap-2 px-4 py-3.5 ${theme.headerBg}`}>
                <div className="flex min-w-0 items-center gap-3">
                  <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${theme.iconBg}`}>
                    <Icon size={20} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-[#3d3142]">
                      {meal.label}
                    </h3>
                    <p className="mt-0.5 truncate text-xs font-semibold text-[#7a687f]">
                      {items.length > 0 ? (
                        <>
                          <span className={`font-display ${theme.accent}`}>
                            {Math.round(mealTotals.calories)} kcal
                          </span>{' '}
                          • โปรตีน {round1(mealTotals.protein)}g
                        </>
                      ) : (
                        meal.timeHint
                      )}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openAddModal(meal.id)}
                  className="btn-game btn-mint flex shrink-0 items-center gap-1 rounded-2xl px-3.5 py-2 text-xs font-bold"
                >
                  <Plus size={15} strokeWidth={2.5} />
                  เพิ่ม
                </button>
              </div>

              {/* Meal Items */}
              {items.length > 0 ? (
                <ul className="divide-y-2 divide-[#f7f0e8] px-4">
                  {items.map((item) => {
                    const emoji = item.emoji || getFoodEmoji(item.name)
                    return (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-2.5 py-3"
                      >
                        {/* Food Thumbnail (uploaded photo OR cute emoji badge) */}
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-[#f2e8df] bg-[#fffaf4] text-xl shadow-xs">
                          {item.imageDataUrl ? (
                            <img
                              src={item.imageDataUrl}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span role="img" aria-label={item.name}>
                              {emoji}
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="text-sm font-bold text-[#3d3142]">
                              {item.name}
                            </p>
                            {(item.source === 'ai-mock' ||
                              item.source === 'ai-live' ||
                              item.source === 'ai-cache') && (
                              <span
                                className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                  item.source === 'ai-live'
                                    ? 'bg-[#e3faef] text-[#1c8a62]'
                                    : item.source === 'ai-cache'
                                      ? 'bg-[#eef6ff] text-[#2d7cd4]'
                                      : 'bg-[#fff2cc] text-[#9b6c00]'
                                }`}
                              >
                                {item.source === 'ai-live'
                                  ? 'Gemini'
                                  : item.source === 'ai-cache'
                                    ? 'แคช AI'
                                    : 'AI'}
                              </span>
                            )}
                          </div>

                          <p className="mt-0.5 text-[11px] font-semibold tabular-nums text-[#8a758e]">
                            <span className={`font-display text-xs font-bold ${theme.accent}`}>
                              {Math.round(item.calories)} kcal
                            </span>{' '}
                            • {item.serving}
                          </p>

                          {/* Complete Macros P / C / F */}
                          <div className="mt-1 flex flex-wrap gap-1 text-[10px] font-bold tabular-nums">
                            <span className="rounded-full bg-[#e6f2ff] px-2 py-0.5 text-[#2f7fd4]">
                              P {round1(item.protein)}g
                            </span>
                            <span className="rounded-full bg-[#fff4d4] px-2 py-0.5 text-[#b87700]">
                              C {round1(item.carbs)}g
                            </span>
                            <span className="rounded-full bg-[#ffe8ee] px-2 py-0.5 text-[#d93d68]">
                              F {round1(item.fat)}g
                            </span>
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
                          <button
                            type="button"
                            onClick={() => openEditModal(meal.id, item)}
                            className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#f7f2ec] text-[#7a687f] transition hover:bg-[#eee4d9]"
                            aria-label={`แก้ไข ${item.name}`}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteFoodItem(selectedDate, meal.id, item.id)}
                            className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#fff0f3] text-[#d9486f] transition hover:bg-[#ffe0e7]"
                            aria-label={`ลบ ${item.name}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <div className="px-4 py-3 text-center text-xs font-medium text-[#b09eb5]">
                  ยังไม่มีรายการ — กด “+ เพิ่ม” เพื่อรับ +15 XP
                </div>
              )}
            </div>
          )
        })}
      </section>

      <FoodEntryModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false)
          setEditingEntry(null)
        }}
        initialMealType={modalMealType}
        editingEntry={editingEntry}
        onSave={handleSaveEntry}
      />
    </div>
  )
}
