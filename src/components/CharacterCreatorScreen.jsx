import { useMemo, useRef, useState } from 'react'
import {
  Sparkles,
  Check,
  ArrowRight,
  ArrowLeft,
  Dumbbell,
  Shirt,
  Camera,
  Trash2,
  User,
} from 'lucide-react'
import Hero3DCanvas from './game/Hero3DCanvas'
import { processAvatarFile } from '../utils/avatar'
import {
  HAIR_COLORS,
  HAIR_STYLES,
  SKIN_TONES,
  STARTER_OUTFITS,
  calculateInitialFitnessStats,
  getDefaultAppearance,
  resolveAppearancePalette,
} from '../data/characterOptions'

export default function CharacterCreatorScreen({
  profile,
  isEditing = false,
  cloudUser = null,
  firebaseConfigured = false,
  onCancel,
  onBackToLogin,
  onSignOut,
  onComplete,
}) {
  const fileInputRef = useRef(null)
  const [step, setStep] = useState(1) // 1 = แต่งตัวละคร, 2 = ข้อมูลส่วนตัว & วัดความแข็งแรง
  const [gender, setGender] = useState(profile?.gender || 'male')
  const [name, setName] = useState(profile?.name || '')
  const [avatarDataUrl, setAvatarDataUrl] = useState(profile?.avatarDataUrl || '')
  const [avatarError, setAvatarError] = useState('')
  const [appearance, setAppearance] = useState(() => ({
    ...getDefaultAppearance(profile?.gender || 'male'),
    ...(profile?.appearance || {}),
  }))

  const [age, setAge] = useState(profile?.age || 25)
  const [weightKg, setWeightKg] = useState(profile?.weightKg || 65)
  const [heightCm, setHeightCm] = useState(profile?.heightCm || 170)

  const [baseline, setBaseline] = useState(() => ({
    pushups: profile?.fitnessBaseline?.pushups ?? 10,
    squats: profile?.fitnessBaseline?.squats ?? 20,
    plankSec: profile?.fitnessBaseline?.plankSec ?? 30,
    weeklyDays: profile?.fitnessBaseline?.weeklyDays ?? 2,
  }))

  const fitnessResult = useMemo(
    () => calculateInitialFitnessStats(baseline),
    [baseline],
  )

  const previewStats = useMemo(() => {
    const strFactor = Math.min(1, fitnessResult.baseStr / 120)
    const fitFactor = Math.min(1, (fitnessResult.baseNut + fitnessResult.baseVit) / 150)
    return {
      gender,
      appearance,
      muscleScale: Number((0.88 + strFactor * 0.35).toFixed(2)),
      waistScale: Number((1.1 - fitFactor * 0.2).toFixed(2)),
      auraLevel: fitnessResult.totalBasePower >= 160 ? 2 : fitnessResult.totalBasePower >= 90 ? 1 : 0,
      str: fitnessResult.baseStr + 12,
      rankName: 'พรีวิวฮีโร่',
    }
  }, [gender, appearance, fitnessResult])

  const handleGenderChange = (nextGender) => {
    setGender(nextGender)
    setAppearance((prev) => ({
      ...getDefaultAppearance(nextGender),
      skinToneId: prev.skinToneId,
    }))
  }

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setAvatarError('')
    try {
      const processed = await processAvatarFile(file, 256, 0.82)
      setAvatarDataUrl(processed)
    } catch (err) {
      setAvatarError(err.message || 'อัปโหลดรูปไม่สำเร็จ')
    }
  }

  const handleFinish = (e) => {
    e.preventDefault()
    onComplete({
      name: name.trim().slice(0, 24) || (gender === 'female' ? 'ผู้หญิง' : 'ผู้ชาย'),
      gender,
      avatarDataUrl,
      age: Math.max(12, Math.min(100, Number(age) || 25)),
      weightKg: Math.max(30, Math.min(250, Number(weightKg) || 65)),
      heightCm: Math.max(120, Math.min(230, Number(heightCm) || 170)),
      appearance,
      fitnessBaseline: {
        pushups: Math.max(0, Number(baseline.pushups) || 0),
        squats: Math.max(0, Number(baseline.squats) || 0),
        plankSec: Math.max(0, Number(baseline.plankSec) || 0),
        weeklyDays: Math.max(0, Math.min(7, Number(baseline.weeklyDays) || 0)),
      },
      characterCreated: true,
    })
  }

  const avatarPalette = resolveAppearancePalette(appearance, gender)

  return (
    <div className="min-h-screen px-4 py-5">
      <div className="mx-auto max-w-lg space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1 rounded-full bg-[#fff3c4] px-2.5 py-0.5 text-[10px] font-bold text-[#8a5d00]">
              <Sparkles size={11} />
              <span>{isEditing ? 'ห้องแต่งตัวฮีโร่' : 'ขั้นตอนเริ่มต้นเกม'}</span>
            </div>
            <h1 className="mt-1 text-xl font-extrabold text-[#3d3142]">
              {step === 1 ? 'สร้างและแต่งตัวละคร 3D' : 'วัดความแข็งแรงเริ่มต้น'}
            </h1>
          </div>

          {isEditing && onCancel ? (
            <button
              type="button"
              onClick={onCancel}
              className="btn-game btn-cream rounded-2xl px-3.5 py-2 text-xs font-bold"
            >
              ยกเลิก
            </button>
          ) : cloudUser ? (
            <div className="flex flex-col items-end gap-1">
              <span className="max-w-[155px] truncate rounded-full bg-[#e3faef] px-2.5 py-0.5 text-[10px] font-bold text-[#1c8a62] ring-1 ring-[#b9ebd5]">
                {cloudUser.email || cloudUser.displayName || 'ล็อกอินแล้ว'}
              </span>
              {onSignOut && (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="text-[10px] font-bold text-[#8a758e] underline hover:text-rose-600"
                >
                  เปลี่ยนบัญชี / ออก
                </button>
              )}
            </div>
          ) : onBackToLogin ? (
            <button
              type="button"
              onClick={onBackToLogin}
              className="btn-game btn-cream rounded-2xl px-3 py-2 text-[11px] font-bold"
            >
              ล็อกอิน Gmail
            </button>
          ) : !firebaseConfigured ? (
            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold text-amber-800">
              โหมดในเครื่อง
            </span>
          ) : null}
        </div>

        {/* Step Indicator */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setStep(1)}
            className={`btn-game flex items-center justify-center gap-1.5 rounded-2xl py-2.5 text-xs font-bold ${
              step === 1 ? 'btn-mint' : 'btn-cream'
            }`}
          >
            <Shirt size={14} />
            1. แต่งตัวละคร
          </button>
          <button
            type="button"
            onClick={() => setStep(2)}
            className={`btn-game flex items-center justify-center gap-1.5 rounded-2xl py-2.5 text-xs font-bold ${
              step === 2 ? 'btn-peach' : 'btn-cream'
            }`}
          >
            <Dumbbell size={14} />
            2. วัดพลังร่างกาย
          </button>
        </div>

        {/* Live 3D Preview */}
        <div className="card-cute p-3">
          <Hero3DCanvas stats={previewStats} heightClass="h-[240px]" compact />
          <div className="mt-2.5 flex items-center justify-between px-1 text-xs font-bold">
            <span className="text-[#5c4b5f]">
              {name.trim() || 'ฮีโร่ของคุณ'}
            </span>
            <span className="rounded-full bg-[#fff3c4] px-2.5 py-0.5 font-display text-[#8a5d00]">
              POWER เริ่มต้น {fitnessResult.totalBasePower + 39}
            </span>
          </div>
        </div>

        {step === 1 ? (
          <section className="card-cute space-y-4 p-4">
            {/* Avatar Upload & Hero Name */}
            <div className="space-y-3">
              <div className="flex items-center gap-3.5 rounded-2xl border-2 border-[#f2e8df] bg-[#fffaf4] p-3">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-3 border-white shadow-md">
                  {avatarDataUrl ? (
                    <img
                      src={avatarDataUrl}
                      alt="รูปโปรไฟล์ฮีโร่"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div
                      className="flex h-full w-full items-center justify-center"
                      style={{
                        background: `linear-gradient(145deg, ${avatarPalette.outfit.shirt}, ${avatarPalette.outfit.shirtDark})`,
                      }}
                    >
                      <div
                        className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white/80"
                        style={{ backgroundColor: avatarPalette.skin }}
                      >
                        <User size={18} className="text-[#3d3142]" />
                      </div>
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-extrabold text-[#3d3142]">
                    รูปโปรไฟล์ / อวาตา
                  </p>
                  <p className="mt-0.5 text-[10px] font-medium text-[#8a758e]">
                    ใส่รูปตัวเองหรือรูปสุดโปรด (เปลี่ยนทีหลังได้)
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="btn-game btn-sky flex items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-bold"
                    >
                      <Camera size={13} />
                      อัปโหลดรูป
                    </button>
                    {avatarDataUrl && (
                      <button
                        type="button"
                        onClick={() => setAvatarDataUrl('')}
                        className="btn-game btn-cream flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-bold text-rose-600"
                      >
                        <Trash2 size={12} />
                        ลบ
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {avatarError && (
                <p className="rounded-xl bg-rose-50 px-3 py-1.5 text-[11px] font-bold text-rose-600">
                  {avatarError}
                </p>
              )}

              <div>
                <label className="mb-1 block text-xs font-bold text-[#5c4b5f]">
                  ชื่อฮีโร่ *
                </label>
                <input
                  type="text"
                  maxLength={24}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="ตั้งชื่อฮีโร่เท่ ๆ หรือชื่อเล่นของคุณ"
                  className="w-full rounded-2xl border-2 border-[#eadbcc] bg-[#fffcf8] px-4 py-2.5 text-sm font-bold text-[#3d3142] outline-none focus:border-[#2ecc95]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'male', label: 'สไตล์ผู้ชาย' },
                  { id: 'female', label: 'สไตล์ผู้หญิง' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleGenderChange(item.id)}
                    className={`btn-game rounded-2xl py-2.5 text-xs font-bold ${
                      gender === item.id
                        ? item.id === 'female'
                          ? 'border-2 border-[#de5780] bg-[#ff7aa2] text-white shadow-[0_3px_0_#c9456d]'
                          : 'btn-sky'
                        : 'btn-cream'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Starter Outfits */}
            <div>
              <label className="mb-2 block text-xs font-bold text-[#5c4b5f]">
                เลือกชุดเริ่มต้น
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {STARTER_OUTFITS.map((outfit) => {
                  const active = appearance.outfitId === outfit.id
                  return (
                    <button
                      key={outfit.id}
                      type="button"
                      onClick={() =>
                        setAppearance((prev) => ({ ...prev, outfitId: outfit.id }))
                      }
                      className={`flex items-center gap-2 rounded-2xl border-2 p-2.5 text-left transition ${
                        active
                          ? 'border-[#2ecc95] bg-[#eefcf5]'
                          : 'border-[#efe2d5] bg-white hover:bg-[#fffaf4]'
                      }`}
                    >
                      <span
                        className="h-7 w-7 shrink-0 rounded-xl border-2 border-white shadow-xs"
                        style={{
                          background: `linear-gradient(135deg, ${outfit.shirt} 60%, ${outfit.accent} 60%)`,
                        }}
                      />
                      <span className="truncate text-[11px] font-bold text-[#3d3142]">
                        {outfit.label}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Hair Style */}
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#5c4b5f]">
                ทรงผม
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {HAIR_STYLES.map((style) => (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() =>
                      setAppearance((prev) => ({ ...prev, hairStyleId: style.id }))
                    }
                    className={`rounded-xl py-2 text-[11px] font-bold transition ${
                      appearance.hairStyleId === style.id
                        ? 'bg-[#3d3142] text-white'
                        : 'bg-[#f6efe7] text-[#6d5c73]'
                    }`}
                  >
                    {style.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Skin Tone & Hair Color */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#5c4b5f]">
                  สีผิว
                </label>
                <div className="flex flex-wrap gap-2">
                  {SKIN_TONES.map((tone) => (
                    <button
                      key={tone.id}
                      type="button"
                      onClick={() =>
                        setAppearance((prev) => ({ ...prev, skinToneId: tone.id }))
                      }
                      className={`h-8 w-8 rounded-full border-2 transition ${
                        appearance.skinToneId === tone.id
                          ? 'scale-110 border-[#2ecc95] ring-2 ring-[#b9ebd5]'
                          : 'border-white shadow-xs'
                      }`}
                      style={{ backgroundColor: tone.hex }}
                      title={tone.label}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#5c4b5f]">
                  สีผม
                </label>
                <div className="flex flex-wrap gap-2">
                  {HAIR_COLORS.map((color) => (
                    <button
                      key={color.id}
                      type="button"
                      onClick={() =>
                        setAppearance((prev) => ({ ...prev, hairColorId: color.id }))
                      }
                      className={`h-8 w-8 rounded-full border-2 transition ${
                        appearance.hairColorId === color.id
                          ? 'scale-110 border-[#2ecc95] ring-2 ring-[#b9ebd5]'
                          : 'border-white shadow-xs'
                      }`}
                      style={{ backgroundColor: color.hex }}
                      title={color.label}
                    />
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setStep(2)}
              className="btn-game btn-peach flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold"
            >
              ถัดไป: วัดความแข็งแรงร่างกาย
              <ArrowRight size={17} />
            </button>
          </section>
        ) : (
          <form onSubmit={handleFinish} className="card-cute space-y-4 p-4">
            {/* Personal info */}
            <div>
              <h2 className="text-xs font-extrabold text-[#5c4b5f]">
                ข้อมูลส่วนตัว (ใช้คำนวณเป้าหมายแคลอรี่และ TDEE)
              </h2>
              <div className="mt-2 grid grid-cols-3 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#8a758e]">
                    อายุ (ปี)
                  </label>
                  <input
                    type="number"
                    min={12}
                    max={100}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full rounded-xl border-2 border-[#eadbcc] bg-[#fffcf8] px-3 py-2 text-center font-display text-sm font-bold outline-none focus:border-[#2ecc95]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#8a758e]">
                    น้ำหนัก (กก.)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min={30}
                    max={250}
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    className="w-full rounded-xl border-2 border-[#eadbcc] bg-[#fffcf8] px-3 py-2 text-center font-display text-sm font-bold outline-none focus:border-[#2ecc95]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#8a758e]">
                    ส่วนสูง (ซม.)
                  </label>
                  <input
                    type="number"
                    min={120}
                    max={230}
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    className="w-full rounded-xl border-2 border-[#eadbcc] bg-[#fffcf8] px-3 py-2 text-center font-display text-sm font-bold outline-none focus:border-[#2ecc95]"
                  />
                </div>
              </div>
            </div>

            {/* Fitness Baseline Test */}
            <div className="space-y-3 border-t-2 border-dashed border-[#efe2d5] pt-3">
              <h2 className="text-xs font-extrabold text-[#5c4b5f]">
                แบบทดสอบความแข็งแรงเบื้องต้น → แปลงเป็นค่าพลัง!
              </h2>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#7a687f]">
                    วิดพื้นไหว (ครั้ง/รอบ)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={baseline.pushups}
                    onChange={(e) =>
                      setBaseline((prev) => ({ ...prev, pushups: e.target.value }))
                    }
                    className="w-full rounded-xl border-2 border-[#eadbcc] bg-[#fffcf8] px-3 py-2 font-display text-sm font-bold outline-none focus:border-[#ff8b6a]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#7a687f]">
                    สควอทไหว (ครั้ง/รอบ)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={150}
                    value={baseline.squats}
                    onChange={(e) =>
                      setBaseline((prev) => ({ ...prev, squats: e.target.value }))
                    }
                    className="w-full rounded-xl border-2 border-[#eadbcc] bg-[#fffcf8] px-3 py-2 font-display text-sm font-bold outline-none focus:border-[#ff8b6a]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#7a687f]">
                    แพลงก์ได้ (วินาที)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={300}
                    value={baseline.plankSec}
                    onChange={(e) =>
                      setBaseline((prev) => ({ ...prev, plankSec: e.target.value }))
                    }
                    className="w-full rounded-xl border-2 border-[#eadbcc] bg-[#fffcf8] px-3 py-2 font-display text-sm font-bold outline-none focus:border-[#55a6ff]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#7a687f]">
                    ออกกำลังกาย (วัน/สัปดาห์)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={7}
                    value={baseline.weeklyDays}
                    onChange={(e) =>
                      setBaseline((prev) => ({ ...prev, weeklyDays: e.target.value }))
                    }
                    className="w-full rounded-xl border-2 border-[#eadbcc] bg-[#fffcf8] px-3 py-2 font-display text-sm font-bold outline-none focus:border-[#2ecc95]"
                  />
                </div>
              </div>
            </div>

            {/* Converted power preview */}
            <div className="grid grid-cols-3 gap-2 rounded-2xl bg-[#fff8e8] p-3 text-center ring-1 ring-[#f6dfa1]">
              <div>
                <p className="text-[10px] font-bold text-[#d94d34]">+STR</p>
                <p className="font-display text-lg font-bold text-[#3d3142]">
                  {fitnessResult.baseStr}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#1f9f72]">+NUT</p>
                <p className="font-display text-lg font-bold text-[#3d3142]">
                  {fitnessResult.baseNut}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#2d7cd4]">+VIT</p>
                <p className="font-display text-lg font-bold text-[#3d3142]">
                  {fitnessResult.baseVit}
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="btn-game btn-cream flex items-center justify-center gap-1 rounded-2xl px-4 py-3 text-xs font-bold"
              >
                <ArrowLeft size={15} />
                ย้อนกลับ
              </button>
              <button
                type="submit"
                className="btn-game btn-mint flex flex-1 items-center justify-center gap-1.5 rounded-2xl py-3 text-sm font-bold"
              >
                <Check size={17} strokeWidth={3} />
                {isEditing ? 'บันทึกตัวละคร' : 'เริ่มผจญภัยด่านที่ 1!'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
