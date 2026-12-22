import {
  collection,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore'
import { db, isFirebaseConfigured } from './firebase'
import { getFoodEmoji } from '../utils/foodVisuals'

const FOOD_CACHE_STORAGE_KEY = 'caldef_food_cache_v1'

export function normalizeFoodKey(rawName = '') {
  return String(rawName)
    .trim()
    .toLowerCase()
    .replace(/[\s+/,]+/g, '_')
    .replace(/[^\p{L}\p{N}_-]/gu, '')
    .slice(0, 80)
}

function readLocalCacheMap() {
  try {
    const raw = window.localStorage.getItem(FOOD_CACHE_STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function writeLocalCacheMap(map) {
  try {
    window.localStorage.setItem(FOOD_CACHE_STORAGE_KEY, JSON.stringify(map))
  } catch {
    // ignore quota error
  }
}

export function listCachedFoods() {
  const map = readLocalCacheMap()
  return Object.values(map).sort((a, b) => (b.cachedAtMs || 0) - (a.cachedAtMs || 0))
}

export async function lookupCachedFood(query) {
  const key = normalizeFoodKey(query)
  if (!key) return null

  // 1) Local cache hit (เร็วสุด ไม่มีค่า API)
  const localMap = readLocalCacheMap()
  if (localMap[key]) {
    return localMap[key]
  }

  // 2) Shared Firestore food database hit (กรณีคนอื่นเคยให้ AI รีเสิร์ชไว้แล้ว!)
  if (isFirebaseConfigured && db) {
    try {
      const ref = doc(db, 'foods', key)
      const snap = await getDoc(ref)
      if (snap.exists()) {
        const data = snap.data()
        const entry = {
          id: `cache_${key}`,
          key,
          name: data.name || query.trim(),
          serving: data.serving || '1 ที่',
          calories: Number(data.calories) || 0,
          protein: Number(data.protein) || 0,
          carbs: Number(data.carbs) || 0,
          fat: Number(data.fat) || 0,
          category: data.category || 'main',
          emoji: data.emoji || getFoodEmoji(data.name || query),
          provider: data.provider || 'ai-cache',
          note: data.note || 'ดึงจากฐานข้อมูลอาหารที่เคยวิเคราะห์แล้ว',
          cachedAtMs: Number(data.cachedAtMs) || Date.now(),
        }
        // เก็บลงเครื่องด้วยครั้งหน้าจะได้เร็วทันที
        localMap[key] = entry
        writeLocalCacheMap(localMap)
        return entry
      }
    } catch (err) {
      console.warn('ไม่สามารถอ่านฐานข้อมูลอาหารกลางจาก Firestore ได้:', err)
    }
  }

  return null
}

export async function saveCachedFood(query, foodData) {
  const key = normalizeFoodKey(foodData?.name || query)
  const queryKey = normalizeFoodKey(query)
  if (!key) return null

  const entry = {
    id: `cache_${key}`,
    key,
    name: String(foodData.name || query).trim(),
    serving: String(foodData.serving || '1 ที่').trim(),
    calories: Math.round(Number(foodData.calories) || 0),
    protein: Math.round((Number(foodData.protein) || 0) * 10) / 10,
    carbs: Math.round((Number(foodData.carbs) || 0) * 10) / 10,
    fat: Math.round((Number(foodData.fat) || 0) * 10) / 10,
    category: foodData.category || 'main',
    emoji: foodData.emoji || getFoodEmoji(foodData.name || query),
    provider: foodData.provider || 'mock',
    note: foodData.note || '',
    cachedAtMs: Date.now(),
  }

  const localMap = readLocalCacheMap()
  localMap[key] = entry
  if (queryKey && queryKey !== key) {
    localMap[queryKey] = entry
  }
  writeLocalCacheMap(localMap)

  // เก็บเฉพาะผลลัพธ์จาก AI จริง (Gemini) ขึ้นฐานข้อมูลกลาง Firestore เพื่อไม่ให้ข้อมูลจำลองปนเปื้อนฐานข้อมูลร่วม
  if (isFirebaseConfigured && db && foodData.isMock === false) {
    try {
      await setDoc(
        doc(db, 'foods', key),
        {
          ...entry,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      )
      if (queryKey && queryKey !== key) {
        await setDoc(
          doc(db, 'foods', queryKey),
          {
            ...entry,
            aliasFor: key,
            updatedAt: serverTimestamp(),
          },
          { merge: true },
        )
      }
    } catch (err) {
      console.warn('ไม่สามารถบันทึกอาหารลง Firestore ได้:', err)
    }
  }

  return entry
}

export async function syncRemoteCachedFoods() {
  if (!isFirebaseConfigured || !db) return listCachedFoods()
  try {
    const snap = await getDocs(collection(db, 'foods'))
    const localMap = readLocalCacheMap()
    let changed = false
    snap.forEach((docSnap) => {
      const data = docSnap.data()
      if (!data?.name) return
      const key = docSnap.id
      if (!localMap[key]) {
        localMap[key] = {
          id: `cache_${key}`,
          key,
          name: data.name,
          serving: data.serving || '1 ที่',
          calories: Number(data.calories) || 0,
          protein: Number(data.protein) || 0,
          carbs: Number(data.carbs) || 0,
          fat: Number(data.fat) || 0,
          category: data.category || 'main',
          emoji: data.emoji || getFoodEmoji(data.name),
          provider: data.provider || 'gemini',
          note: data.note || '',
          cachedAtMs: Number(data.cachedAtMs) || Date.now(),
        }
        changed = true
      }
    })
    if (changed) writeLocalCacheMap(localMap)
  } catch {
    // ignore if rules not published yet
  }
  return listCachedFoods()
}
