const EMOJI_RULES = [
  { keywords: ['กล้วย'], emoji: '🍌' },
  { keywords: ['แอปเปิ้ล', 'แอปเปิล'], emoji: '🍎' },
  { keywords: ['ส้ม', 'มะนาว'], emoji: '🍊' },
  { keywords: ['แตงโม'], emoji: '🍉' },
  { keywords: ['มะม่วง'], emoji: '🥭' },
  { keywords: ['สตรอว์เบอร์รี', 'สตรอเบอรี่', 'เบอร์รี'], emoji: '🍓' },
  { keywords: ['อะโวคาโด'], emoji: '🥑' },
  { keywords: ['มันหวาน', 'มันเทศ'], emoji: '🍠' },
  { keywords: ['แรป', 'แร็ป', 'wrap', 'ตอร์ติญ่า', 'เบอร์ริโต'], emoji: '🌯' },
  { keywords: ['แซนวิช', 'แซนด์วิช', 'ขนมปัง'], emoji: '🥪' },
  { keywords: ['โจนสลัด', 'โจนส์สลัด', 'สลัด', 'โอ้กะจู๋', 'ผัก'], emoji: '🥗' },
  { keywords: ['ส้มตำ', 'ยำ'], emoji: '🥗' },
  { keywords: ['ลาบ', 'กะเพรา', 'ข้าวผัด', 'ข้าวมันไก่', 'ข้าวหมก', 'ข้าวขาหมู', 'ข้าวหมูแดง', 'ข้าวราด', 'ข้าวต้ม', 'โจ๊ก', 'ข้าวสวย', 'ข้าวกล้อง', 'ไรซ์เบอร์รี่'], emoji: '🍚' },
  { keywords: ['ก๋วยเตี๋ยว', 'บะหมี่', 'เส้น', 'ผัดไทย', 'ราเมง', 'พาสต้า', 'สปาเก็ตตี้'], emoji: '🍜' },
  { keywords: ['สุกี้', 'แกงจืด', 'ต้มยำ', 'ซุป'], emoji: '🍲' },
  { keywords: ['ไข่'], emoji: '🥚' },
  { keywords: ['อกไก่', 'ไก่ย่าง', 'ไก่ทอด', 'ไก่'], emoji: '🍗' },
  { keywords: ['หมู', 'เนื้อ', 'สเต็ก', 'เบคอน'], emoji: '🥩' },
  { keywords: ['แซลมอน', 'ปลา', 'ทูน่า'], emoji: '🐟' },
  { keywords: ['กุ้ง', 'ทะเล', 'หมึก'], emoji: '🍤' },
  { keywords: ['เต้าหู้', 'ถั่ว', 'อัลมอนด์'], emoji: '🥜' },
  { keywords: ['เวย์', 'whey', 'นม', 'โยเกิร์ต'], emoji: '🥛' },
  { keywords: ['กาแฟ', 'อเมริกาโน่', 'ลาเต้', 'เอสเปรสโซ'], emoji: '☕' },
  { keywords: ['ชาไทย', 'ชานม', 'ชาเขียว', 'มัทฉะ', 'ชา'], emoji: '🧋' },
  { keywords: ['น้ำเปล่า', 'น้ำแร่'], emoji: '💧' },
  { keywords: ['พิซซ่า'], emoji: '🍕' },
  { keywords: ['เบอร์เกอร์'], emoji: '🍔' },
  { keywords: ['ปาท่องโก๋', 'โดนัท', 'เค้ก', 'ขนม'], emoji: '🥐' },
]

export function getFoodEmoji(name = '', category = '') {
  const lower = String(name).toLowerCase()
  const match = EMOJI_RULES.find((r) => r.keywords.some((kw) => lower.includes(kw)))
  if (match) return match.emoji
  if (category === 'drink') return '🥤'
  if (category === 'snack') return '🍪'
  if (category === 'healthy') return '🥗'
  if (category === 'protein') return '🍗'
  if (category === 'breakfast') return '🍳'
  return '🍽️'
}
