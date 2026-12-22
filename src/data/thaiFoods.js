export const THAI_FOOD_CATEGORIES = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'main', label: 'จานหลัก' },
  { id: 'protein', label: 'โปรตีนสูง' },
  { id: 'breakfast', label: 'อาหารเช้า' },
  { id: 'healthy', label: 'คลีน / สลัด' },
  { id: 'snack', label: 'ของว่าง' },
  { id: 'drink', label: 'เครื่องดื่ม' },
]

export const THAI_FOOD_DATABASE = [
  // จานหลักยอดนิยม
  { id: 'f01', name: 'ข้าวกะเพราอกไก่ไข่ดาวน้ำ', serving: '1 จาน', calories: 520, protein: 38, carbs: 56, fat: 15, category: 'main' },
  { id: 'f02', name: 'ข้าวกะเพราหมูสับไข่ดาว', serving: '1 จาน', calories: 630, protein: 26, carbs: 58, fat: 32, category: 'main' },
  { id: 'f03', name: 'ข้าวมันไก่ไม่เอาหนัง', serving: '1 จาน', calories: 480, protein: 30, carbs: 58, fat: 13, category: 'main' },
  { id: 'f04', name: 'ข้าวมันไก่ (ธรรมดา)', serving: '1 จาน', calories: 595, protein: 26, carbs: 62, fat: 26, category: 'main' },
  { id: 'f05', name: 'ข้าวขาหมู (ไม่หนัง ไข่น้ำ)', serving: '1 จาน', calories: 560, protein: 28, carbs: 64, fat: 20, category: 'main' },
  { id: 'f06', name: 'ข้าวผัดหมู', serving: '1 จาน', calories: 580, protein: 20, carbs: 70, fat: 24, category: 'main' },
  { id: 'f07', name: 'ข้าวผัดไก่', serving: '1 จาน', calories: 520, protein: 26, carbs: 68, fat: 16, category: 'main' },
  { id: 'f08', name: 'ข้าวหมูแดงหมูกรอบ', serving: '1 จาน', calories: 620, protein: 24, carbs: 68, fat: 28, category: 'main' },
  { id: 'f09', name: 'ก๋วยเตี๋ยวน้ำใสอกไก่ฉีก', serving: '1 ชาม', calories: 340, protein: 28, carbs: 42, fat: 6, category: 'main' },
  { id: 'f10', name: 'ก๋วยเตี๋ยวต้มยำหมู', serving: '1 ชาม', calories: 410, protein: 22, carbs: 48, fat: 14, category: 'main' },
  { id: 'f11', name: 'เส้นเล็กน้ำตกเนื้อ', serving: '1 ชาม', calories: 390, protein: 24, carbs: 46, fat: 12, category: 'main' },
  { id: 'f12', name: 'สุกี้น้ำอกไก่ (วุ้นเส้น)', serving: '1 ชาม', calories: 310, protein: 30, carbs: 32, fat: 7, category: 'main' },
  { id: 'f13', name: 'สุกี้แห้งทะเล', serving: '1 จาน', calories: 380, protein: 26, carbs: 40, fat: 12, category: 'main' },
  { id: 'f14', name: 'ผัดไทยกุ้งสด', serving: '1 จาน', calories: 545, protein: 22, carbs: 64, fat: 22, category: 'main' },
  { id: 'f15', name: 'ข้าวต้มปลา', serving: '1 ชาม', calories: 290, protein: 24, carbs: 38, fat: 4, category: 'main' },
  { id: 'f16', name: 'ข้าวราดแกงเขียวหวานไก่', serving: '1 จาน', calories: 540, protein: 24, carbs: 58, fat: 23, category: 'main' },
  { id: 'f17', name: 'ข้าวหมกไก่', serving: '1 จาน', calories: 540, protein: 27, carbs: 66, fat: 18, category: 'main' },
  { id: 'f18', name: 'ส้มตำไทย', serving: '1 จาน', calories: 120, protein: 4, carbs: 24, fat: 2, category: 'healthy' },
  { id: 'f19', name: 'ลาบอกไก่', serving: '1 จาน', calories: 195, protein: 30, carbs: 10, fat: 4, category: 'protein' },
  { id: 'f20', name: 'ยำวุ้นเส้นอกไก่/กุ้ง', serving: '1 จาน', calories: 230, protein: 24, carbs: 26, fat: 3, category: 'healthy' },

  // โปรตีนสูง & กับข้าว
  { id: 'f21', name: 'อกไก่ย่างพริกไทยดำ', serving: '150 กรัม', calories: 240, protein: 42, carbs: 2, fat: 6, category: 'protein' },
  { id: 'f22', name: 'ไข่ต้ม', serving: '2 ฟอง', calories: 145, protein: 12.6, carbs: 1.2, fat: 10, category: 'protein' },
  { id: 'f23', name: 'ไข่ขาวต้ม', serving: '4 ฟอง', calories: 68, protein: 14.4, carbs: 1, fat: 0.2, category: 'protein' },
  { id: 'f24', name: 'ปลาแซลมอนย่างเกลือ', serving: '120 กรัม', calories: 245, protein: 25, carbs: 0, fat: 16, category: 'protein' },
  { id: 'f25', name: 'ปลากะพงนึ่งมะนาว', serving: '1 จาน', calories: 210, protein: 32, carbs: 6, fat: 6, category: 'protein' },
  { id: 'f26', name: 'ทูน่าในน้ำแร่', serving: '1 กระป๋อง (130 กรัม)', calories: 140, protein: 30, carbs: 0, fat: 1.5, category: 'protein' },
  { id: 'f27', name: 'เต้าหู้ขาวแข็ง', serving: '150 กรัม', calories: 140, protein: 15, carbs: 4, fat: 7, category: 'protein' },
  { id: 'f28', name: 'หมูย่างสันใน', serving: '120 กรัม', calories: 215, protein: 31, carbs: 1, fat: 9, category: 'protein' },
  { id: 'f29', name: 'เวย์โปรตีน (ไอโซเลต)', serving: '1 สกู๊ป', calories: 120, protein: 25, carbs: 2, fat: 1, category: 'protein' },

  // อาหารเช้า
  { id: 'f30', name: 'โจ๊กหมูใส่ไข่ลวก', serving: '1 ชาม', calories: 285, protein: 18, carbs: 36, fat: 7, category: 'breakfast' },
  { id: 'f31', name: 'ข้าวต้มหมูสับ', serving: '1 ชาม', calories: 270, protein: 16, carbs: 36, fat: 6, category: 'breakfast' },
  { id: 'f32', name: 'ขนมปังโฮลวีต + ไข่คน 2 ฟอง', serving: '2 แผ่น', calories: 310, protein: 19, carbs: 30, fat: 12, category: 'breakfast' },
  { id: 'f33', name: 'โอ๊ตมีลใส่นมและกล้วย', serving: '1 ถ้วย', calories: 320, protein: 12, carbs: 54, fat: 6, category: 'breakfast' },
  { id: 'f34', name: 'ปาท่องโก๋', serving: '2 คู่', calories: 320, protein: 5, carbs: 34, fat: 18, category: 'breakfast' },
  { id: 'f35', name: 'หมูปิ้ง + ข้าวเหนียว 1 ห่อ', serving: '3 ไม้', calories: 470, protein: 20, carbs: 52, fat: 20, category: 'breakfast' },

  // คลีน & สลัด & ข้าว
  { id: 'f36', name: 'ข้าวสวยหอมมะลิ', serving: '1 ทัพพี (100 กรัม)', calories: 130, protein: 2.7, carbs: 28, fat: 0.3, category: 'healthy' },
  { id: 'f37', name: 'ข้าวไรซ์เบอร์รี่', serving: '1 ทัพพี (100 กรัม)', calories: 145, protein: 3.5, carbs: 30, fat: 1, category: 'healthy' },
  { id: 'f38', name: 'สลัดอกไก่ย่าง (น้ำสลัดงาใส)', serving: '1 จาน', calories: 290, protein: 30, carbs: 16, fat: 11, category: 'healthy' },
  { id: 'f39', name: 'อกไก่นุ่ม + ข้าวกล้อง + ผักลวก', serving: '1 กล่อง', calories: 390, protein: 36, carbs: 46, fat: 6, category: 'healthy' },
  { id: 'f40', name: 'แกงจืดเต้าหู้หมูสับตำลึง', serving: '1 ถ้วย', calories: 175, protein: 16, carbs: 8, fat: 9, category: 'healthy' },

  // ของว่าง
  { id: 'f41', name: 'กรีกโยเกิร์ตธรรมชาติ', serving: '1 ถ้วย (150 กรัม)', calories: 130, protein: 14, carbs: 6, fat: 5, category: 'snack' },
  { id: 'f42', name: 'กล้วยหอม', serving: '1 ลูกกลาง', calories: 105, protein: 1.3, carbs: 27, fat: 0.4, category: 'snack' },
  { id: 'f43', name: 'แอปเปิ้ล', serving: '1 ลูก', calories: 95, protein: 0.5, carbs: 25, fat: 0.3, category: 'snack' },
  { id: 'f44', name: 'อัลมอนด์อบธรรมชาติ', serving: '1 กำมือ (28 กรัม)', calories: 165, protein: 6, carbs: 6, fat: 14, category: 'snack' },
  { id: 'f45', name: 'มันหวานญี่ปุ่นนึ่ง', serving: '150 กรัม', calories: 135, protein: 2, carbs: 31, fat: 0.2, category: 'snack' },
  { id: 'f46', name: 'ถั่วแระญี่ปุ่น (เอดามาเมะ)', serving: '1 ถ้วยเล็ก', calories: 140, protein: 13, carbs: 11, fat: 6, category: 'snack' },

  // เครื่องดื่ม
  { id: 'f47', name: 'อเมริกาโน่เย็นไม่หวาน', serving: '1 แก้ว', calories: 15, protein: 0, carbs: 3, fat: 0, category: 'drink' },
  { id: 'f48', name: 'ลาเต้เย็นหวานน้อย', serving: '1 แก้ว', calories: 145, protein: 6, carbs: 18, fat: 5, category: 'drink' },
  { id: 'f49', name: 'นมโปรตีนสูง (ช็อกโกแลต)', serving: '1 ขวด (350 มล.)', calories: 220, protein: 28, carbs: 18, fat: 4, category: 'drink' },
  { id: 'f50', name: 'ชาไทยเย็น (หวานปกติ)', serving: '1 แก้ว', calories: 260, protein: 4, carbs: 42, fat: 9, category: 'drink' },
  { id: 'f51', name: 'นมถั่วเหลืองหวานน้อย', serving: '1 กล่อง (250 มล.)', calories: 120, protein: 8, carbs: 13, fat: 4, category: 'drink' },
]
