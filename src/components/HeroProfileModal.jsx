import { useEffect, useRef, useState } from 'react'
import {
  X,
  Camera,
  Trash2,
  Check,
  Lock,
  Sparkles,
  Shirt,
  User,
} from 'lucide-react'
import { HERO_TITLES } from '../data/heroTitles'
import { resolveAppearancePalette } from '../data/characterOptions'
import { processAvatarFile } from '../utils/avatar'

export default function HeroProfileModal({
  isOpen,
  onClose,
  profile,
  heroStats,
  fallbackPhotoUrl,
  onSave,
  onOpenCharacterCreator,
}) {
  const fileInputRef = useRef(null)
  const [name, setName] = useState('')
  const [titleId, setTitleId] = useState('rookie_spark')
  const [customTitle, setCustomTitle] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isOpen) return
    setError('')
    setName(profile?.name || '')
    setTitleId(profile?.heroTitleId || 'rookie_spark')
    setCustomTitle(profile?.customTitle || '')
    setAvatarUrl(profile?.avatarDataUrl || '')
  }, [isOpen, profile])

  if (!isOpen) return null

  const palette = resolveAppearancePalette(profile?.appearance, profile?.gender)
  const displayAvatar = avatarUrl || fallbackPhotoUrl || ''

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setError('')
    try {
      const dataUrl = await processAvatarFile(file, 256, 0.82)
      setAvatarUrl(dataUrl)
    } catch (err) {
      setError(err.message || 'อัปโหลดรูปไม่สำเร็จ')
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const cleanName = name.trim()
    if (!cleanName) {
      setError('กรุณากรอกชื่อฮีโร่')
      return
    }

    onSave({
      name: cleanName.slice(0, 24),
      heroTitleId: titleId,
      customTitle: customTitle.trim().slice(0, 24),
      avatarDataUrl: avatarUrl,
    })
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-t-[2rem] border-2 border-[#f0e3d6] bg-[#fffaf4] shadow-2xl sm:rounded-[2rem]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-[#f2e8df] bg-white px-5 py-3.5">
          <div>
            <h2 className="text-base font-extrabold text-[#3d3142]">
              ข้อมูลโปรไฟล์ฮีโร่
            </h2>
            <p className="text-[11px] font-semibold text-[#8a758e]">
              เปลี่ยนรูปอวาตา ชื่อ และฉายาได้ตลอดเวลา
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-game btn-cream flex h-9 w-9 items-center justify-center rounded-2xl"
            aria-label="ปิด"
          >
            <X size={17} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto p-5">
          {/* Avatar Upload & Power Summary */}
          <div className="flex items-center gap-4 rounded-3xl border-2 border-[#efe2d5] bg-white p-3.5">
            <div className="relative shrink-0">
              <div className="h-20 w-20 overflow-hidden rounded-2xl border-3 border-[#2ecc95] bg-[#eefcf5] shadow-sm">
                {displayAvatar ? (
                  <img
                    src={displayAvatar}
                    alt={name || 'Avatar'}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div
                    className="flex h-full w-full flex-col items-center justify-center"
                    style={{
                      background: `linear-gradient(145deg, ${palette.outfit.shirt}, ${palette.outfit.shirtDark})`,
                    }}
                  >
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white/80"
                      style={{ backgroundColor: palette.skin }}
                    >
                      <User size={20} className="text-[#3d3142]" />
                    </div>
                  </div>
                )}
              </div>
              <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded-full border-2 border-white bg-[#ffc845] px-2 py-0.5 font-display text-[10px] font-bold text-[#5e3d00]">
                LV.{heroStats.level}
              </span>
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#fff3c4] px-2.5 py-0.5 font-display text-xs font-bold text-[#8a5d00]">
                  PWR {heroStats.power}
                </span>
                <span className="text-[11px] font-semibold text-[#8a758e]">
                  {heroStats.rankName}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-game btn-sky flex items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-bold"
                >
                  <Camera size={13} />
                  เปลี่ยนรูป
                </button>
                {avatarUrl && (
                  <button
                    type="button"
                    onClick={() => setAvatarUrl('')}
                    className="btn-game btn-cream flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-bold text-rose-600"
                  >
                    <Trash2 size={13} />
                    ลบรูป
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Hero Name */}
          <div>
            <label className="mb-1 block text-xs font-bold text-[#5c4b5f]">
              ชื่อฮีโร่ (สูงสุด 24 ตัวอักษร)
            </label>
            <input
              type="text"
              maxLength={24}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="กรอกชื่อฮีโร่ของคุณ"
              className="w-full rounded-2xl border-2 border-[#eadbcc] bg-white px-4 py-2.5 text-sm font-bold text-[#3d3142] outline-none focus:border-[#2ecc95]"
            />
          </div>

          {/* Custom Title Input */}
          <div>
            <label className="mb-1 flex items-center gap-1 text-xs font-bold text-[#5c4b5f]">
              <Sparkles size={13} className="text-[#f59e0b]" />
              ฉายาที่ตั้งเอง (ไม่บังคับ — ถ้าว่างจะใช้ฉายาที่เลือกด้านล่าง)
            </label>
            <input
              type="text"
              maxLength={24}
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="เช่น ราชาอกไก่, สายวิ่งตอนเช้า..."
              className="w-full rounded-2xl border-2 border-[#eadbcc] bg-white px-4 py-2.5 text-sm font-semibold text-[#3d3142] outline-none focus:border-[#9b7ef5]"
            />
          </div>

          {/* Unlockable Titles */}
          <div>
            <label className="mb-2 block text-xs font-bold text-[#5c4b5f]">
              เลือกฉายาเกม (ปลดล็อกตามการเล่นจริง)
            </label>
            <div className="grid grid-cols-2 gap-2">
              {HERO_TITLES.map((item) => {
                const unlocked = item.isUnlocked(heroStats)
                const selected = !customTitle.trim() && titleId === item.id

                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => {
                      setTitleId(item.id)
                      setCustomTitle('')
                    }}
                    className={`relative rounded-2xl border-2 px-3 py-2 text-left transition ${
                      !unlocked
                        ? 'cursor-not-allowed border-[#eee5dc] bg-[#f7f2ec] opacity-60'
                        : selected
                          ? 'border-[#2ecc95] bg-[#eefcf5] ring-2 ring-[#b9ebd5]'
                          : 'border-[#efe2d5] bg-white hover:bg-[#fffaf4]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`inline-block truncate rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                          unlocked
                            ? item.colorClass
                            : 'border-[#e0d5c8] bg-white text-[#9c8c9e]'
                        }`}
                      >
                        {item.label}
                      </span>
                      {unlocked ? (
                        selected && <Check size={14} className="shrink-0 text-[#1f9f72]" />
                      ) : (
                        <Lock size={12} className="shrink-0 text-[#9c8c9e]" />
                      )}
                    </div>
                    <p className="mt-1 text-[10px] font-medium text-[#8a758e]">
                      {unlocked ? 'ปลดล็อกแล้ว' : item.requirement}
                    </p>
                  </button>
                )
              })}
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600">
              {error}
            </p>
          )}

          {/* Actions */}
          <div className="space-y-2 pt-1">
            <button
              type="submit"
              className="btn-game btn-mint flex w-full items-center justify-center gap-1.5 rounded-2xl py-3 text-sm font-bold"
            >
              <Check size={17} strokeWidth={3} />
              บันทึกโปรไฟล์ฮีโร่
            </button>

            <button
              type="button"
              onClick={() => {
                onClose()
                onOpenCharacterCreator?.()
              }}
              className="btn-game btn-cream flex w-full items-center justify-center gap-1.5 rounded-2xl py-2.5 text-xs font-bold"
            >
              <Shirt size={14} />
              ไปเปลี่ยนชุด / ทรงผมตัวละคร 3D
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
