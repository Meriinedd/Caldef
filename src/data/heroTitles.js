export const HERO_TITLES = [
  {
    id: 'rookie_spark',
    label: 'มือใหม่ไฟแรง',
    colorClass: 'bg-[#eefcf5] text-[#1f9f72] border-[#b9ebd5]',
    requirement: 'ปลดล็อกเริ่มต้น',
    isUnlocked: () => true,
  },
  {
    id: 'health_explorer',
    label: 'นักผจญภัยสายเฮลท์ตี้',
    colorClass: 'bg-[#eef6ff] text-[#2d7cd4] border-[#bddcff]',
    requirement: 'ปลดล็อกเริ่มต้น',
    isUnlocked: () => true,
  },
  {
    id: 'water_courier',
    label: 'ผู้พิทักษ์น้ำเปล่า',
    colorClass: 'bg-[#e8fbff] text-[#0e7490] border-[#a5f3fc]',
    requirement: 'ปลดล็อกเริ่มต้น',
    isUnlocked: () => true,
  },
  {
    id: 'protein_hunter',
    label: 'นักล่าโปรตีน',
    colorClass: 'bg-[#fff4d4] text-[#b87700] border-[#f6dfa1]',
    requirement: 'จดอาหารรวม 3 รายการ',
    isUnlocked: (stats) => (stats.totalFoodItems || 0) >= 3,
  },
  {
    id: 'iron_challenger',
    label: 'ผู้ท้าทายลูกเหล็ก',
    colorClass: 'bg-[#ffece6] text-[#d94d34] border-[#ffc6b5]',
    requirement: 'ติ๊กเซ็ตออกกำลังกายครบ 3 เซ็ต',
    isUnlocked: (stats) => (stats.totalDoneSets || 0) >= 3,
  },
  {
    id: 'streak_keeper',
    label: 'เจ้าแห่งวินัย',
    colorClass: 'bg-[#f5f0ff] text-[#6d4ac9] border-[#dacbf9]',
    requirement: 'เล่นต่อเนื่อง Streak ≥ 3 วัน',
    isUnlocked: (stats) => (stats.streak || 0) >= 3,
  },
  {
    id: 'power_150',
    label: 'อัศวินพลังแกร่ง',
    colorClass: 'bg-[#fff1e6] text-[#c2410c] border-[#fdba74]',
    requirement: 'ค่า POWER ≥ 150',
    isUnlocked: (stats) => (stats.power || 0) >= 150,
  },
  {
    id: 'power_300',
    label: 'ฮีโร่เหนือขีดจำกัด',
    colorClass: 'bg-[#fff7cc] text-[#8a5d00] border-[#f2c14e]',
    requirement: 'ค่า POWER ≥ 300',
    isUnlocked: (stats) => (stats.power || 0) >= 300,
  },
]

export function getHeroTitleById(titleId) {
  return HERO_TITLES.find((t) => t.id === titleId) || HERO_TITLES[0]
}
