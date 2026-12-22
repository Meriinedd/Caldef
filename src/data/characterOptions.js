export const STARTER_OUTFITS = [
  {
    id: 'sport_sky',
    label: 'สตรีทสปอร์ต',
    shirt: '#4ba3ff',
    shirtDark: '#2c7dd6',
    shorts: '#3d3142',
    accent: '#2ecc95',
    shoe: '#ffffff',
  },
  {
    id: 'peach_star',
    label: 'พีชป๊อป',
    shirt: '#ff7aa2',
    shirtDark: '#de5780',
    shorts: '#463750',
    accent: '#ffd166',
    shoe: '#fff8f0',
  },
  {
    id: 'mint_ninja',
    label: 'นินจามิ้นต์',
    shirt: '#2ecc95',
    shirtDark: '#1b996d',
    shorts: '#253238',
    accent: '#7ef9ff',
    shoe: '#e8fbf4',
  },
  {
    id: 'sunny_runner',
    label: 'ซันนี่รันเนอร์',
    shirt: '#ffb020',
    shirtDark: '#d98200',
    shorts: '#3c4057',
    accent: '#ff6b52',
    shoe: '#fffaf0',
  },
  {
    id: 'crimson_hero',
    label: 'ฮีโร่แดงเพลิง',
    shirt: '#f05a68',
    shirtDark: '#c43745',
    shorts: '#2d2433',
    accent: '#ffd166',
    shoe: '#f8fafc',
  },
]

export const SKIN_TONES = [
  { id: 'porcelain', label: 'ขาวชมพู', hex: '#ffe2cc' },
  { id: 'warm', label: 'เหลืองอ่อน', hex: '#ffd2b2' },
  { id: 'honey', label: 'น้ำผึ้ง', hex: '#f0b88f' },
  { id: 'tan', label: 'แทนเข้ม', hex: '#cc8f68' },
]

export const HAIR_COLORS = [
  { id: 'espresso', label: 'น้ำตาลเข้ม', hex: '#3b303f' },
  { id: 'cocoa', label: 'โกโก้', hex: '#644139' },
  { id: 'chestnut', label: 'คาราเมล', hex: '#9a6441' },
  { id: 'rose', label: 'ชมพูเข้ม', hex: '#7c3f58' },
  { id: 'silver', label: 'ซิลเวอร์', hex: '#8b95a5' },
]

export const HAIR_STYLES = [
  { id: 'spiky', label: 'ผมตั้งเท่' },
  { id: 'classic', label: 'ผมสั้นเรียบ' },
  { id: 'ponytail', label: 'หางม้า' },
  { id: 'bun', label: 'มวยผม' },
]

export function getDefaultAppearance(gender = 'male') {
  return gender === 'female'
    ? {
        outfitId: 'peach_star',
        skinToneId: 'porcelain',
        hairColorId: 'rose',
        hairStyleId: 'ponytail',
      }
    : {
        outfitId: 'sport_sky',
        skinToneId: 'warm',
        hairColorId: 'espresso',
        hairStyleId: 'spiky',
      }
}

export function resolveAppearancePalette(appearance, gender = 'male') {
  const def = getDefaultAppearance(gender)
  const merged = { ...def, ...(appearance || {}) }
  const outfit =
    STARTER_OUTFITS.find((o) => o.id === merged.outfitId) || STARTER_OUTFITS[0]
  const skin =
    SKIN_TONES.find((s) => s.id === merged.skinToneId) || SKIN_TONES[1]
  const hair =
    HAIR_COLORS.find((h) => h.id === merged.hairColorId) || HAIR_COLORS[0]

  return {
    outfit,
    skin: skin.hex,
    hair: hair.hex,
    hairStyle: merged.hairStyleId || def.hairStyleId,
  }
}

/**
 * แปลงผลทดสอบความแข็งแรงเบื้องต้นเป็นค่าพลังเริ่มต้นจริง
 */
export function calculateInitialFitnessStats(baseline = {}) {
  const pushups = Math.max(0, Math.min(100, Number(baseline.pushups) || 0))
  const squats = Math.max(0, Math.min(150, Number(baseline.squats) || 0))
  const plankSec = Math.max(0, Math.min(300, Number(baseline.plankSec) || 0))
  const weeklyDays = Math.max(0, Math.min(7, Number(baseline.weeklyDays) || 0))

  const baseStr = Math.min(120, Math.round(pushups * 1.4 + squats * 0.5))
  const baseVit = Math.min(100, Math.round(plankSec * 0.45 + weeklyDays * 6))
  const baseNut = Math.min(60, Math.round(weeklyDays * 5 + 8))

  return {
    baseStr,
    baseVit,
    baseNut,
    totalBasePower: baseStr + baseVit + baseNut,
  }
}
