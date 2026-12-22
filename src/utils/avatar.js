/**
 * ย่อและตัดรูปโปรไฟล์ให้เป็นสี่เหลี่ยมจัตุรัสขนาดเล็ก (256x256 JPEG Data URL)
 * เพื่อให้บันทึกใน localStorage และซิงค์ขึ้น Firestore ได้เร็วไม่เปลืองพื้นที่
 */
export function processAvatarFile(file, size = 256, quality = 0.82) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('ไม่พบไฟล์รูปภาพ'))
      return
    }
    if (!file.type.startsWith('image/')) {
      reject(new Error('กรุณาเลือกไฟล์รูปภาพ (JPG, PNG, WebP)'))
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      reject(new Error('ขนาดไฟล์รูปภาพต้องไม่เกิน 10 MB'))
      return
    }

    const reader = new FileReader()
    reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์รูปภาพได้'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('ไฟล์รูปภาพเสียหายหรือไม่รองรับ'))
      img.onload = () => {
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d')

        // Center crop square
        const minSide = Math.min(img.width, img.height)
        const sx = (img.width - minSide) / 2
        const sy = (img.height - minSide) / 2

        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })
}
