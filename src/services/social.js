import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db, isFirebaseConfigured } from './firebase'
import {
  CHALLENGE_DURATION_MS,
  getPenaltyPowerForDifficulty,
} from '../data/commandQuests'

export const ONLINE_WINDOW_MS = 2 * 60 * 1000 // 2 นาที

export function isSocialOnlineAvailable(cloudUser) {
  return Boolean(isFirebaseConfigured && db && cloudUser?.uid)
}

export async function syncPublicPlayerProfile(cloudUser, profileData, online = true) {
  if (!isSocialOnlineAvailable(cloudUser)) return
  const ref = doc(db, 'players', cloudUser.uid)
  await setDoc(
    ref,
    {
      uid: cloudUser.uid,
      displayName: profileData.name || cloudUser.displayName || 'ผู้เล่น',
      email: cloudUser.email || '',
      photoURL: profileData.avatarDataUrl || cloudUser.photoURL || '',
      heroTitle: profileData.heroTitle || '',
      gender: profileData.gender || 'male',
      appearance: profileData.appearance || null,
      power: Number(profileData.power) || 0,
      str: Number(profileData.str) || 0,
      nut: Number(profileData.nut) || 0,
      vit: Number(profileData.vit) || 0,
      level: Number(profileData.level) || 1,
      online,
      lastSeenMs: Date.now(),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  )
}

export async function setPlayerOffline(cloudUser) {
  if (!isSocialOnlineAvailable(cloudUser)) return
  try {
    const ref = doc(db, 'players', cloudUser.uid)
    await setDoc(
      ref,
      {
        online: false,
        lastSeenMs: Date.now(),
      },
      { merge: true },
    )
  } catch {
    // ignore cleanup error on close
  }
}

export function subscribeOnlinePlayers(cloudUser, callback, onError) {
  if (!isSocialOnlineAvailable(cloudUser)) {
    callback([])
    return () => {}
  }

  const ref = query(collection(db, 'players'), where('online', '==', true))
  return onSnapshot(
    ref,
    (snap) => {
      const now = Date.now()
      const players = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .filter((p) => {
          if (p.online !== true) return false
          // แสดงตัวเองไว้ด้วยเพื่อให้เห็นกรอบโปรไฟล์ตัวเองในลานออนไลน์
          if (p.uid === cloudUser.uid) return true
          return now - (Number(p.lastSeenMs) || 0) <= ONLINE_WINDOW_MS
        })
      callback(players)
    },
    (err) => {
      if (onError) onError(err)
    },
  )
}

export function subscribeMyChallenges(cloudUser, callback, onError) {
  if (!isSocialOnlineAvailable(cloudUser)) {
    callback([])
    return () => {}
  }

  const sentQuery = query(
    collection(db, 'challenges'),
    where('senderUid', '==', cloudUser.uid),
  )
  const receivedQuery = query(
    collection(db, 'challenges'),
    where('targetUid', '==', cloudUser.uid),
  )

  let sentDocs = []
  let receivedDocs = []

  const emitMerged = () => {
    const map = new Map()
    for (const item of [...sentDocs, ...receivedDocs]) {
      map.set(item.id, item)
    }
    const sorted = Array.from(map.values()).sort(
      (a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0),
    )
    callback(sorted)
  }

  const unsubSent = onSnapshot(
    sentQuery,
    (snap) => {
      sentDocs = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
      emitMerged()
    },
    (err) => onError?.(err),
  )

  const unsubReceived = onSnapshot(
    receivedQuery,
    (snap) => {
      receivedDocs = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
      emitMerged()
    },
    (err) => onError?.(err),
  )

  return () => {
    unsubSent()
    unsubReceived()
  }
}

export async function createOnlineChallenge({ sender, target, quest }) {
  if (!db) throw new Error('ยังไม่ได้เชื่อมต่อ Firestore')
  if (sender.power <= target.power) {
    throw new Error('ต้องมีค่า POWER มากกว่าอีกฝ่ายจึงจะมอบหมายภารกิจได้')
  }

  const now = Date.now()
  const docData = {
    senderUid: sender.uid,
    senderName: sender.displayName,
    senderPower: sender.power,
    targetUid: target.uid,
    targetName: target.displayName,
    targetPower: target.power,
    questId: quest.id,
    title: quest.title,
    description: quest.description,
    tier: quest.tier,
    difficulty: quest.difficulty,
    rewardXp: quest.rewardXp,
    commanderBonusXp: quest.commanderBonusXp,
    penaltyPower: getPenaltyPowerForDifficulty(quest.difficulty),
    negotiatedCount: 0,
    status: 'pending',
    createdAtMs: now,
    expiresAtMs: now + CHALLENGE_DURATION_MS,
    penaltyApplied: false,
    createdAt: serverTimestamp(),
  }

  const res = await addDoc(collection(db, 'challenges'), docData)
  return { id: res.id, ...docData }
}

export async function updateOnlineChallengeStatus(challengeId, status, extra = {}) {
  if (!db) throw new Error('ยังไม่ได้เชื่อมต่อ Firestore')
  const ref = doc(db, 'challenges', challengeId)
  await updateDoc(ref, {
    status,
    ...extra,
    updatedAt: serverTimestamp(),
    ...(status === 'verified' ? { verifiedAtMs: Date.now() } : {}),
  })
}

export async function negotiateOnlineChallenge(challengeId, newQuest, nextNegotiatedCount) {
  if (!db) throw new Error('ยังไม่ได้เชื่อมต่อ Firestore')
  const ref = doc(db, 'challenges', challengeId)
  await updateDoc(ref, {
    questId: newQuest.id,
    title: newQuest.title,
    description: newQuest.description,
    tier: newQuest.tier,
    difficulty: newQuest.difficulty,
    rewardXp: newQuest.rewardXp,
    commanderBonusXp: newQuest.commanderBonusXp,
    penaltyPower: getPenaltyPowerForDifficulty(newQuest.difficulty),
    negotiatedCount: nextNegotiatedCount,
    updatedAt: serverTimestamp(),
  })
}
