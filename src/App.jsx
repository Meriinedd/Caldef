import { useEffect, useMemo, useRef, useState } from 'react'
import Navbar from './components/Navbar'
import HeroTab from './components/HeroTab'
import StageTab from './components/StageTab'
import SocialTab from './components/SocialTab'
import FoodTab from './components/FoodTab'
import WorkoutTab from './components/WorkoutTab'
import GameStatusBanner from './components/GameStatusBanner'
import ProfileSettingsModal from './components/ProfileSettingsModal'
import CloudSyncModal from './components/CloudSyncModal'
import AuthGateScreen from './components/AuthGateScreen'
import CharacterCreatorScreen from './components/CharacterCreatorScreen'
import HeroProfileModal from './components/HeroProfileModal'
import { getHeroTitleById } from './data/heroTitles'
import { EMPTY_DAY_MEALS } from './data/defaultState'
import { cloneWorkoutPlansForProfile } from './data/workoutPlans'
import { getTodayKey } from './utils/date'
import { calculateGameStats } from './utils/gamification'
import { buildStageJourney, calculateHeroStats } from './utils/gameWorld'
import { loadAppState, normalizeAppState, saveAppState } from './services/storage'
import {
  isFirebaseConfigured,
  loadRemoteState,
  saveRemoteState,
  signInWithGoogle,
  signOutFirebase,
  subscribeAuthState,
} from './services/firebase'
import {
  createOnlineChallenge,
  isSocialOnlineAvailable,
  negotiateOnlineChallenge,
  setPlayerOffline,
  subscribeMyChallenges,
  subscribeOnlinePlayers,
  syncPublicPlayerProfile,
  updateOnlineChallengeStatus,
} from './services/social'
import {
  CHALLENGE_DURATION_MS,
  MAX_NEGOTIATIONS_PER_DAY,
  getPenaltyPowerForDifficulty,
  rollNegotiatedCommand,
} from './data/commandQuests'

const GUEST_SESSION_KEY = 'caldef_guest_session_v2'

function generateEntryId(prefix = 'id') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

export default function App() {
  const [activeTab, setActiveTab] = useState('hero')
  const [selectedDate, setSelectedDate] = useState(getTodayKey)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [cloudOpen, setCloudOpen] = useState(false)
  const [editingCharacter, setEditingCharacter] = useState(false)
  const [heroProfileOpen, setHeroProfileOpen] = useState(false)
  const [guestMode, setGuestMode] = useState(() => {
    try {
      // ล้างค่าเก่าที่เคยค้างใน localStorage เพื่อให้เปิดเว็บใหม่แล้วเจอหน้าล็อกอิน Gmail ก่อนเสมอ
      window.localStorage.removeItem('caldift_guest_mode_v1')
      return window.sessionStorage.getItem(GUEST_SESSION_KEY) === '1'
    } catch {
      return false
    }
  })
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured)
  const [authLoading, setAuthLoading] = useState(false)

  // Firebase Auth & Sync state
  const [cloudUser, setCloudUser] = useState(null)
  const [activeUid, setActiveUid] = useState(null)
  const [appState, setAppState] = useState(() => loadAppState(null))
  const [syncStatus, setSyncStatus] = useState('idle')
  const [lastSyncedAt, setLastSyncedAt] = useState(null)
  const [syncError, setSyncError] = useState('')
  const skipNextRemoteSaveRef = useRef(false)
  const remoteLoadedUidRef = useRef(null)

  // Online Social / Challenges state
  const [onlinePlayers, setOnlinePlayers] = useState([])
  const [onlineChallenges, setOnlineChallenges] = useState([])
  const [socialError, setSocialError] = useState('')

  const isOnlineMode = isSocialOnlineAvailable(cloudUser)

  // Save per-user state to localStorage
  useEffect(() => {
    saveAppState(appState, activeUid)
  }, [appState, activeUid])

  // Firebase Auth listener
  useEffect(() => {
    const unsubscribe = subscribeAuthState(async (user) => {
      setCloudUser(user)
      setSyncError('')
      setAuthReady(true)

      if (!user) {
        remoteLoadedUidRef.current = null
        setActiveUid(null)
        setAppState(loadAppState(null))
        setSyncStatus('idle')
        return
      }

      if (remoteLoadedUidRef.current === user.uid) return
      remoteLoadedUidRef.current = user.uid

      setActiveUid(user.uid)
      skipNextRemoteSaveRef.current = true
      setAppState(loadAppState(user.uid))
      setGuestMode(true)

      try {
        setSyncStatus('syncing')
        const remote = await loadRemoteState(user.uid)
        if (remote) {
          skipNextRemoteSaveRef.current = true
          setAppState(normalizeAppState(remote))
        }
        setLastSyncedAt(Date.now())
        setSyncStatus('idle')
      } catch (err) {
        console.warn('โหลดข้อมูลจาก Firestore ไม่สำเร็จ:', err)
        setSyncStatus('error')
        setSyncError('โหลดข้อมูลจาก Cloud ไม่สำเร็จ กรุณาตรวจสอบ Firestore Rules')
      }
    })

    return () => unsubscribe()
  }, [])

  // Auto-sync app state to Firestore
  useEffect(() => {
    if (!cloudUser) return
    if (skipNextRemoteSaveRef.current) {
      skipNextRemoteSaveRef.current = false
      return
    }

    const timer = window.setTimeout(async () => {
      try {
        setSyncStatus('syncing')
        await saveRemoteState(cloudUser.uid, appState)
        setLastSyncedAt(Date.now())
        setSyncStatus('idle')
        setSyncError('')
      } catch (err) {
        console.warn('บันทึกขึ้น Firestore ไม่สำเร็จ:', err)
        setSyncStatus('error')
        setSyncError('ซิงค์ขึ้น Cloud ไม่สำเร็จ กำลังเก็บไว้ในเครื่องชั่วคราว')
      }
    }, 800)

    return () => window.clearTimeout(timer)
  }, [appState, cloudUser])

  const activeProfileId = appState.activeProfileId
  const activeProfile = appState.profiles[activeProfileId]
  const activeFoodLogs = appState.foodLogs[activeProfileId] || {}
  const activeWorkoutLogs = appState.workoutLogs[activeProfileId] || {}
  const activeSchedule = appState.workoutSchedules[activeProfileId] || {}

  const gameStats = useMemo(
    () => calculateGameStats(activeProfile, activeFoodLogs, activeWorkoutLogs),
    [activeProfile, activeFoodLogs, activeWorkoutLogs],
  )

  const journey = useMemo(
    () =>
      buildStageJourney({
        profile: activeProfile,
        foodLogs: activeFoodLogs,
        workoutLogs: activeWorkoutLogs,
        schedule: activeSchedule,
        startDate: appState.gameMeta?.startDate,
      }),
    [activeProfile, activeFoodLogs, activeWorkoutLogs, activeSchedule, appState.gameMeta?.startDate],
  )

  const heroStats = useMemo(
    () =>
      calculateHeroStats(
        activeProfile,
        activeFoodLogs,
        activeWorkoutLogs,
        journey,
        appState.bonusXp?.[activeProfileId] || 0,
        appState.powerPenalty?.[activeProfileId] || 0,
      ),
    [
      activeProfile,
      activeFoodLogs,
      activeWorkoutLogs,
      journey,
      appState.bonusXp,
      appState.powerPenalty,
      activeProfileId,
    ],
  )

  // Local duo stats (ชาย ↔ หญิง ในเครื่องเดียวกัน)
  const localDuoPlayers = useMemo(() => {
    return ['male', 'female'].map((pid) => {
      const prof = appState.profiles[pid]
      const fLogs = appState.foodLogs[pid] || {}
      const wLogs = appState.workoutLogs[pid] || {}
      const sch = appState.workoutSchedules[pid] || {}
      const j = buildStageJourney({
        profile: prof,
        foodLogs: fLogs,
        workoutLogs: wLogs,
        schedule: sch,
        startDate: appState.gameMeta?.startDate,
      })
      const h = calculateHeroStats(
        prof,
        fLogs,
        wLogs,
        j,
        appState.bonusXp?.[pid] || 0,
        appState.powerPenalty?.[pid] || 0,
      )
      return {
        uid: `local_${pid}`,
        profileId: pid,
        displayName: prof.name || (pid === 'female' ? 'ผู้หญิง' : 'ผู้ชาย'),
        photoURL: prof.avatarDataUrl || '',
        heroTitle: prof.customTitle?.trim() || getHeroTitleById(prof.heroTitleId).label,
        appearance: prof.appearance || null,
        online: true,
        power: h.power,
        str: h.str,
        nut: h.nut,
        vit: h.vit,
        level: h.level,
        gender: prof.gender,
      }
    })
  }, [appState])

  // Subscribe online players & challenges when Gmail Firebase is active
  useEffect(() => {
    if (!isOnlineMode) {
      setOnlinePlayers([])
      setOnlineChallenges([])
      return
    }
    const unsubPlayers = subscribeOnlinePlayers(
      cloudUser,
      setOnlinePlayers,
      (err) => setSocialError(err.message || 'โหลดรายชื่อผู้เล่นออนไลน์ไม่สำเร็จ'),
    )
    const unsubChallenges = subscribeMyChallenges(
      cloudUser,
      setOnlineChallenges,
      (err) => setSocialError(err.message || 'โหลดภารกิจออนไลน์ไม่สำเร็จ'),
    )
    return () => {
      unsubPlayers()
      unsubChallenges()
    }
  }, [isOnlineMode, cloudUser])

  // Push public player power card + heartbeat online presence every 45s
  useEffect(() => {
    if (!isOnlineMode) return

    const pushPresence = () => {
      const heroTitle =
        activeProfile.customTitle?.trim() ||
        getHeroTitleById(activeProfile.heroTitleId).label
      syncPublicPlayerProfile(
        cloudUser,
        {
          name: activeProfile.name,
          avatarDataUrl: activeProfile.avatarDataUrl || '',
          heroTitle,
          gender: activeProfile.gender,
          appearance: activeProfile.appearance,
          power: heroStats.power,
          str: heroStats.str,
          nut: heroStats.nut,
          vit: heroStats.vit,
          level: heroStats.level,
        },
        true,
      ).catch((err) => {
        console.warn('อัปเดตสถานะออนไลน์ไม่สำเร็จ:', err)
      })
    }

    const timer = window.setTimeout(pushPresence, 700)
    const heartbeat = window.setInterval(pushPresence, 45000)

    const handleBeforeUnload = () => {
      setPlayerOffline(cloudUser)
    }
    window.addEventListener('beforeunload', handleBeforeUnload)

    return () => {
      window.clearTimeout(timer)
      window.clearInterval(heartbeat)
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [
    isOnlineMode,
    cloudUser,
    activeProfile.name,
    activeProfile.avatarDataUrl,
    activeProfile.heroTitleId,
    activeProfile.customTitle,
    activeProfile.gender,
    activeProfile.appearance,
    heroStats.power,
    heroStats.str,
    heroStats.nut,
    heroStats.vit,
    heroStats.level,
  ])

  const currentPlayer = isOnlineMode
    ? {
        uid: cloudUser.uid,
        displayName: activeProfile.name || cloudUser.displayName,
        power: heroStats.power,
        level: heroStats.level,
      }
    : localDuoPlayers.find((p) => p.profileId === activeProfileId) || localDuoPlayers[0]

  const displayedPlayers = isOnlineMode ? onlinePlayers : localDuoPlayers
  const displayedChallenges = isOnlineMode
    ? onlineChallenges
    : appState.localChallenges || []

  const socialBadgeCount = useMemo(() => {
    return displayedChallenges.filter(
      (c) =>
        (c.targetUid === currentPlayer.uid && c.status === 'pending') ||
        (c.senderUid === currentPlayer.uid && c.status === 'completed_claimed'),
    ).length
  }, [displayedChallenges, currentPlayer.uid])

  const todayKey = getTodayKey()
  const negotiationsUsedToday = Number(appState.negotiateUsage?.[activeProfileId]?.[todayKey]) || 0
  const negotiationsLeftToday = Math.max(0, MAX_NEGOTIATIONS_PER_DAY - negotiationsUsedToday)

  // ===== Automatic Challenge Expiry Check (24h limit + power penalty) =====
  useEffect(() => {
    const checkExpired = () => {
      const now = Date.now()

      if (isOnlineMode) {
        const overdueMine = onlineChallenges.filter((c) => {
          if (c.status !== 'pending' || c.penaltyApplied) return false
          if (c.targetUid !== cloudUser?.uid) return false
          const expiresAt =
            Number(c.expiresAtMs) ||
            (Number(c.createdAtMs) || now) + CHALLENGE_DURATION_MS
          return now >= expiresAt
        })

        overdueMine.forEach((c) => {
          const penalty = c.penaltyPower ?? getPenaltyPowerForDifficulty(c.difficulty)
          updateOnlineChallengeStatus(c.id, 'expired', { penaltyApplied: true }).catch(() => {})
          setAppState((prev) => ({
            ...prev,
            powerPenalty: {
              ...(prev.powerPenalty || { male: 0, female: 0 }),
              [prev.activeProfileId]:
                (Number(prev.powerPenalty?.[prev.activeProfileId]) || 0) + penalty,
            },
          }))
        })
        return
      }

      // Local duo expiry
      setAppState((prev) => {
        const list = prev.localChallenges || []
        let changed = false
        const nextPenalty = { ...(prev.powerPenalty || { male: 0, female: 0 }) }

        const nextList = list.map((c) => {
          if (c.status !== 'pending') return c
          const expiresAt =
            Number(c.expiresAtMs) ||
            (Number(c.createdAtMs) || now) + CHALLENGE_DURATION_MS
          if (now < expiresAt) return c
          changed = true
          const penalty = c.penaltyPower ?? getPenaltyPowerForDifficulty(c.difficulty)
          const targetPid = c.targetUid === 'local_female' ? 'female' : 'male'
          nextPenalty[targetPid] = (Number(nextPenalty[targetPid]) || 0) + penalty
          return { ...c, status: 'expired', penaltyApplied: true }
        })

        if (!changed) return prev
        return {
          ...prev,
          localChallenges: nextList,
          powerPenalty: nextPenalty,
        }
      })
    }

    checkExpired()
    const interval = window.setInterval(checkExpired, 20000)
    return () => window.clearInterval(interval)
  }, [isOnlineMode, onlineChallenges, cloudUser?.uid])

  // ===== Social Challenge Handlers =====
  const awardLocalBonusXp = (profileId, amount) => {
    if (!profileId || !amount) return
    setAppState((prev) => ({
      ...prev,
      bonusXp: {
        ...(prev.bonusXp || { male: 0, female: 0 }),
        [profileId]: (Number(prev.bonusXp?.[profileId]) || 0) + amount,
      },
    }))
  }

  const handleNegotiateChallenge = async (challenge) => {
    setSocialError('')
    const today = getTodayKey()
    const used = Number(appState.negotiateUsage?.[activeProfileId]?.[today]) || 0
    if (used >= MAX_NEGOTIATIONS_PER_DAY) {
      throw new Error(`วันนี้คุณใช้สิทธิ์ต่อรองครบ ${MAX_NEGOTIATIONS_PER_DAY}/${MAX_NEGOTIATIONS_PER_DAY} ครั้งแล้ว`)
    }

    const nextQuest = rollNegotiatedCommand({
      targetPower: challenge.targetPower ?? currentPlayer.power,
      currentQuestId: challenge.questId,
      currentDifficulty: challenge.difficulty || 1,
    })
    if (!nextQuest) {
      throw new Error('ไม่มีภารกิจอื่นในระดับความยากใกล้เคียงกันให้สลับ')
    }

    const nextNegCount = (Number(challenge.negotiatedCount) || 0) + 1

    if (isOnlineMode) {
      await negotiateOnlineChallenge(challenge.id, nextQuest, nextNegCount)
    }

    setAppState((prev) => {
      const pid = prev.activeProfileId
      const prevUsage = prev.negotiateUsage?.[pid] || {}
      return {
        ...prev,
        negotiateUsage: {
          ...(prev.negotiateUsage || { male: {}, female: {} }),
          [pid]: {
            ...prevUsage,
            [today]: (Number(prevUsage[today]) || 0) + 1,
          },
        },
        ...(isOnlineMode
          ? {}
          : {
              localChallenges: (prev.localChallenges || []).map((c) =>
                c.id === challenge.id
                  ? {
                      ...c,
                      questId: nextQuest.id,
                      title: nextQuest.title,
                      description: nextQuest.description,
                      tier: nextQuest.tier,
                      difficulty: nextQuest.difficulty,
                      rewardXp: nextQuest.rewardXp,
                      commanderBonusXp: nextQuest.commanderBonusXp,
                      penaltyPower: getPenaltyPowerForDifficulty(nextQuest.difficulty),
                      negotiatedCount: nextNegCount,
                    }
                  : c,
              ),
            }),
      }
    })

    return nextQuest
  }

  const handleSendChallenge = async (target, quest) => {
    setSocialError('')
    if (currentPlayer.power <= target.power) {
      throw new Error('ต้องมีค่า POWER มากกว่าอีกฝ่ายจึงจะออกคำสั่งได้')
    }

    if (isOnlineMode) {
      await createOnlineChallenge({
        sender: currentPlayer,
        target,
        quest,
      })
      return
    }

    const now = Date.now()
    const newChallenge = {
      id: generateEntryId('ch'),
      senderUid: currentPlayer.uid,
      senderName: currentPlayer.displayName,
      senderPower: currentPlayer.power,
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
    }

    setAppState((prev) => ({
      ...prev,
      localChallenges: [newChallenge, ...(prev.localChallenges || [])],
    }))
  }

  const handleClaimChallengeDone = async (challenge) => {
    setSocialError('')
    if (isOnlineMode) {
      await updateOnlineChallengeStatus(challenge.id, 'completed_claimed')
      return
    }
    setAppState((prev) => ({
      ...prev,
      localChallenges: (prev.localChallenges || []).map((c) =>
        c.id === challenge.id ? { ...c, status: 'completed_claimed' } : c,
      ),
    }))
  }

  const handleVerifyChallenge = async (challenge) => {
    setSocialError('')
    if (isOnlineMode) {
      await updateOnlineChallengeStatus(challenge.id, 'verified')
      // ให้โบนัสผู้สั่งในเครื่องทันที
      awardLocalBonusXp(activeProfileId, challenge.commanderBonusXp)
      return
    }

    const targetPid = challenge.targetUid === 'local_female' ? 'female' : 'male'
    const senderPid = challenge.senderUid === 'local_female' ? 'female' : 'male'

    setAppState((prev) => ({
      ...prev,
      bonusXp: {
        ...(prev.bonusXp || { male: 0, female: 0 }),
        [targetPid]: (Number(prev.bonusXp?.[targetPid]) || 0) + (challenge.rewardXp || 0),
        [senderPid]:
          (Number(prev.bonusXp?.[senderPid]) || 0) + (challenge.commanderBonusXp || 0),
      },
      localChallenges: (prev.localChallenges || []).map((c) =>
        c.id === challenge.id ? { ...c, status: 'verified' } : c,
      ),
    }))
  }

  const handleRejectChallenge = async (challenge) => {
    setSocialError('')
    if (isOnlineMode) {
      await updateOnlineChallengeStatus(challenge.id, 'rejected')
      return
    }
    setAppState((prev) => ({
      ...prev,
      localChallenges: (prev.localChallenges || []).map((c) =>
        c.id === challenge.id ? { ...c, status: 'rejected' } : c,
      ),
    }))
  }

  // ===== Auth Handlers =====
  const handleSignInGoogle = async () => {
    setSyncError('')
    setAuthLoading(true)
    try {
      await signInWithGoogle()
    } catch (err) {
      setSyncError(err.message || 'เข้าสู่ระบบด้วย Gmail ไม่สำเร็จ')
    } finally {
      setAuthLoading(false)
    }
  }

  const handleContinueAsGuest = () => {
    try {
      window.sessionStorage.setItem(GUEST_SESSION_KEY, '1')
    } catch {
      // ignore
    }
    setGuestMode(true)
  }

  const handleBackToLogin = () => {
    try {
      window.sessionStorage.removeItem(GUEST_SESSION_KEY)
    } catch {
      // ignore
    }
    setGuestMode(false)
    setEditingCharacter(false)
  }

  const handleSignOut = async () => {
    setSyncError('')
    try {
      if (cloudUser) {
        await setPlayerOffline(cloudUser)
      }
      await signOutFirebase()
      try {
        window.sessionStorage.removeItem(GUEST_SESSION_KEY)
      } catch {
        // ignore
      }
      setGuestMode(false)
      setCloudOpen(false)
    } catch (err) {
      setSyncError(err.message || 'ออกจากระบบไม่สำเร็จ')
    }
  }

  const handlePushNow = async () => {
    if (!cloudUser) return
    setSyncError('')
    try {
      setSyncStatus('syncing')
      await saveRemoteState(cloudUser.uid, appState)
      setLastSyncedAt(Date.now())
      setSyncStatus('idle')
    } catch (err) {
      setSyncStatus('error')
      setSyncError(err.message || 'บันทึกลง Cloud ไม่สำเร็จ')
    }
  }

  const handlePullNow = async () => {
    if (!cloudUser) return
    setSyncError('')
    try {
      setSyncStatus('syncing')
      const remote = await loadRemoteState(cloudUser.uid)
      if (remote) {
        skipNextRemoteSaveRef.current = true
        setAppState(normalizeAppState(remote))
      }
      setLastSyncedAt(Date.now())
      setSyncStatus('idle')
    } catch (err) {
      setSyncStatus('error')
      setSyncError(err.message || 'ดึงข้อมูลจาก Cloud ไม่สำเร็จ')
    }
  }

  // ===== Profile / Food / Workout Handlers =====
  const handleChangeProfile = (profileId) => {
    setAppState((prev) => ({
      ...prev,
      activeProfileId: profileId,
    }))
  }

  const handleSaveProfile = (profileId, updatedProfile) => {
    setAppState((prev) => ({
      ...prev,
      profiles: {
        ...prev.profiles,
        [profileId]: {
          ...prev.profiles[profileId],
          ...updatedProfile,
        },
      },
    }))
  }

  const handleAddFoodItem = (dateKey, mealType, entry) => {
    const newItem = {
      ...entry,
      id: generateEntryId('food'),
      createdAt: new Date().toISOString(),
    }

    setAppState((prev) => {
      const pid = prev.activeProfileId
      const profileLogs = prev.foodLogs[pid] || {}
      const dayLog = { ...EMPTY_DAY_MEALS, ...(profileLogs[dateKey] || {}) }
      const updatedMeal = [...(dayLog[mealType] || []), newItem]

      return {
        ...prev,
        foodLogs: {
          ...prev.foodLogs,
          [pid]: {
            ...profileLogs,
            [dateKey]: {
              ...dayLog,
              [mealType]: updatedMeal,
            },
          },
        },
      }
    })
  }

  const handleUpdateFoodItem = (dateKey, oldMealType, newMealType, updatedEntry) => {
    setAppState((prev) => {
      const pid = prev.activeProfileId
      const profileLogs = prev.foodLogs[pid] || {}
      const dayLog = { ...EMPTY_DAY_MEALS, ...(profileLogs[dateKey] || {}) }

      if (oldMealType === newMealType) {
        dayLog[newMealType] = (dayLog[newMealType] || []).map((item) =>
          item.id === updatedEntry.id ? { ...item, ...updatedEntry } : item,
        )
      } else {
        const existing = (dayLog[oldMealType] || []).find(
          (item) => item.id === updatedEntry.id,
        )
        dayLog[oldMealType] = (dayLog[oldMealType] || []).filter(
          (item) => item.id !== updatedEntry.id,
        )
        dayLog[newMealType] = [
          ...(dayLog[newMealType] || []),
          { ...(existing || {}), ...updatedEntry },
        ]
      }

      return {
        ...prev,
        foodLogs: {
          ...prev.foodLogs,
          [pid]: {
            ...profileLogs,
            [dateKey]: dayLog,
          },
        },
      }
    })
  }

  const handleDeleteFoodItem = (dateKey, mealType, itemId) => {
    setAppState((prev) => {
      const pid = prev.activeProfileId
      const profileLogs = prev.foodLogs[pid] || {}
      const dayLog = { ...EMPTY_DAY_MEALS, ...(profileLogs[dateKey] || {}) }

      dayLog[mealType] = (dayLog[mealType] || []).filter((item) => item.id !== itemId)

      return {
        ...prev,
        foodLogs: {
          ...prev.foodLogs,
          [pid]: {
            ...profileLogs,
            [dateKey]: dayLog,
          },
        },
      }
    })
  }

  const handleUpdateScheduleDay = (dayIndex, workoutType) => {
    setAppState((prev) => {
      const pid = prev.activeProfileId
      return {
        ...prev,
        workoutSchedules: {
          ...prev.workoutSchedules,
          [pid]: {
            ...(prev.workoutSchedules[pid] || {}),
            [dayIndex]: workoutType,
          },
        },
      }
    })
  }

  const handleSaveExercise = (workoutType, exercise) => {
    setAppState((prev) => {
      const pid = prev.activeProfileId
      const currentPlans =
        prev.workoutPlans[pid] || cloneWorkoutPlansForProfile(pid)
      const targetPlan = currentPlans[workoutType]
      if (!targetPlan) return prev

      const nextExercises = exercise.id
        ? targetPlan.exercises.map((ex) =>
            ex.id === exercise.id ? { ...ex, ...exercise } : ex,
          )
        : [
            ...targetPlan.exercises,
            { ...exercise, id: generateEntryId('ex') },
          ]

      return {
        ...prev,
        workoutPlans: {
          ...prev.workoutPlans,
          [pid]: {
            ...currentPlans,
            [workoutType]: {
              ...targetPlan,
              exercises: nextExercises,
            },
          },
        },
      }
    })
  }

  const handleDeleteExercise = (workoutType, exerciseId) => {
    setAppState((prev) => {
      const pid = prev.activeProfileId
      const currentPlans =
        prev.workoutPlans[pid] || cloneWorkoutPlansForProfile(pid)
      const targetPlan = currentPlans[workoutType]
      if (!targetPlan) return prev

      return {
        ...prev,
        workoutPlans: {
          ...prev.workoutPlans,
          [pid]: {
            ...currentPlans,
            [workoutType]: {
              ...targetPlan,
              exercises: targetPlan.exercises.filter((ex) => ex.id !== exerciseId),
            },
          },
        },
      }
    })
  }

  const handleToggleWorkoutSet = (dateKey, workoutType, exerciseId, setNum) => {
    setAppState((prev) => {
      const pid = prev.activeProfileId
      const profileLogs = prev.workoutLogs[pid] || {}
      const dayLog = profileLogs[dateKey] || {}
      const typeLog = dayLog[workoutType] || {}
      const exLog = typeLog[exerciseId] || {}
      const currentSet = exLog[setNum] || { done: false, weight: '' }

      return {
        ...prev,
        workoutLogs: {
          ...prev.workoutLogs,
          [pid]: {
            ...profileLogs,
            [dateKey]: {
              ...dayLog,
              [workoutType]: {
                ...typeLog,
                [exerciseId]: {
                  ...exLog,
                  [setNum]: {
                    ...currentSet,
                    done: !currentSet.done,
                  },
                },
              },
            },
          },
        },
      }
    })
  }

  const handleUpdateSetWeight = (dateKey, workoutType, exerciseId, setNum, weight) => {
    setAppState((prev) => {
      const pid = prev.activeProfileId
      const profileLogs = prev.workoutLogs[pid] || {}
      const dayLog = profileLogs[dateKey] || {}
      const typeLog = dayLog[workoutType] || {}
      const exLog = typeLog[exerciseId] || {}
      const currentSet = exLog[setNum] || { done: false, weight: '' }

      return {
        ...prev,
        workoutLogs: {
          ...prev.workoutLogs,
          [pid]: {
            ...profileLogs,
            [dateKey]: {
              ...dayLog,
              [workoutType]: {
                ...typeLog,
                [exerciseId]: {
                  ...exLog,
                  [setNum]: {
                    ...currentSet,
                    weight,
                  },
                },
              },
            },
          },
        },
      }
    })
  }

  const handleResetWorkoutDay = (dateKey, workoutType) => {
    setAppState((prev) => {
      const pid = prev.activeProfileId
      const profileLogs = prev.workoutLogs[pid] || {}
      const dayLog = { ...(profileLogs[dateKey] || {}) }
      delete dayLog[workoutType]

      return {
        ...prev,
        workoutLogs: {
          ...prev.workoutLogs,
          [pid]: {
            ...profileLogs,
            [dateKey]: dayLog,
          },
        },
      }
    })
  }

  const handleCompleteCharacter = (characterData) => {
    setAppState((prev) => {
      const pid = prev.activeProfileId
      return {
        ...prev,
        profiles: {
          ...prev.profiles,
          [pid]: {
            ...prev.profiles[pid],
            ...characterData,
            characterCreated: true,
          },
        },
      }
    })
    setEditingCharacter(false)
    setActiveTab('hero')
  }

  // Wait briefly for Firebase Auth session check to avoid flashing wrong screen
  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="card-cute px-8 py-6 text-center">
          <p className="font-display text-xl font-bold text-[#2ecc95]">Caldef</p>
          <p className="mt-1 text-xs font-semibold text-[#8a758e]">
            กำลังตรวจสอบบัญชีผู้ใช้...
          </p>
        </div>
      </div>
    )
  }

  // Show Gmail Login / Guest gate before entering
  if (!cloudUser && !guestMode) {
    return (
      <AuthGateScreen
        firebaseConfigured={isFirebaseConfigured}
        loading={authLoading}
        error={syncError}
        onSignInGoogle={handleSignInGoogle}
        onContinueAsGuest={handleContinueAsGuest}
      />
    )
  }

  // Show 3D Character Creator on first launch (or when editing outfit)
  if (!activeProfile.characterCreated || editingCharacter) {
    return (
      <CharacterCreatorScreen
        profile={activeProfile}
        isEditing={Boolean(activeProfile.characterCreated && editingCharacter)}
        cloudUser={cloudUser}
        firebaseConfigured={isFirebaseConfigured}
        onCancel={() => setEditingCharacter(false)}
        onBackToLogin={
          !cloudUser && isFirebaseConfigured ? handleBackToLogin : undefined
        }
        onSignOut={cloudUser ? handleSignOut : undefined}
        onComplete={handleCompleteCharacter}
      />
    )
  }

  return (
    <div className="min-h-screen text-[#3d3142]">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenCloud={() => setCloudOpen(true)}
        cloudUser={cloudUser}
        syncStatus={syncStatus}
        socialBadgeCount={socialBadgeCount}
      />

      <main className="mx-auto max-w-lg space-y-4 px-4 pt-4 pb-28">
        <GameStatusBanner
          stats={gameStats}
          profile={activeProfile}
          heroStats={heroStats}
          fallbackPhotoUrl={cloudUser?.photoURL || ''}
          onOpenHeroProfile={() => setHeroProfileOpen(true)}
        />

        {activeTab === 'hero' ? (
          <HeroTab
            profile={activeProfile}
            journey={journey}
            heroStats={heroStats}
            onOpenCharacterCreator={() => setEditingCharacter(true)}
            onGoToStages={() => setActiveTab('stages')}
            onGoToSocial={() => setActiveTab('social')}
          />
        ) : activeTab === 'stages' ? (
          <StageTab
            journey={journey}
            onJumpToFoodDate={(dateKey) => {
              setSelectedDate(dateKey)
              setActiveTab('food')
            }}
            onJumpToWorkoutDate={(dateKey) => {
              setSelectedDate(dateKey)
              setActiveTab('workout')
            }}
          />
        ) : activeTab === 'social' ? (
          <SocialTab
            isOnlineMode={isOnlineMode}
            currentPlayer={currentPlayer}
            players={displayedPlayers}
            challenges={displayedChallenges}
            negotiationsLeftToday={negotiationsLeftToday}
            socialError={socialError}
            onSendChallenge={handleSendChallenge}
            onClaimChallengeDone={handleClaimChallengeDone}
            onNegotiateChallenge={handleNegotiateChallenge}
            onVerifyChallenge={handleVerifyChallenge}
            onRejectChallenge={handleRejectChallenge}
            onOpenCloud={() => setCloudOpen(true)}
          />
        ) : activeTab === 'food' ? (
          <FoodTab
            profile={activeProfile}
            dayFoodMap={activeFoodLogs}
            selectedDate={selectedDate}
            onChangeDate={setSelectedDate}
            onAddFoodItem={handleAddFoodItem}
            onUpdateFoodItem={handleUpdateFoodItem}
            onDeleteFoodItem={handleDeleteFoodItem}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        ) : (
          <WorkoutTab
            profile={activeProfile}
            schedule={activeSchedule}
            plans={appState.workoutPlans[activeProfileId] || {}}
            workoutLogs={activeWorkoutLogs}
            selectedDate={selectedDate}
            onChangeDate={setSelectedDate}
            onUpdateScheduleDay={handleUpdateScheduleDay}
            onSaveExercise={handleSaveExercise}
            onDeleteExercise={handleDeleteExercise}
            onToggleSet={handleToggleWorkoutSet}
            onUpdateSetWeight={handleUpdateSetWeight}
            onResetWorkoutDay={handleResetWorkoutDay}
          />
        )}
      </main>

      <ProfileSettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        profiles={appState.profiles}
        activeProfileId={activeProfileId}
        onSaveProfile={handleSaveProfile}
      />

      <CloudSyncModal
        isOpen={cloudOpen}
        onClose={() => setCloudOpen(false)}
        firebaseConfigured={isFirebaseConfigured}
        user={cloudUser}
        syncStatus={syncStatus}
        lastSyncedAt={lastSyncedAt}
        syncError={syncError}
        onSignInGoogle={handleSignInGoogle}
        onSignOut={handleSignOut}
        onPushNow={handlePushNow}
        onPullNow={handlePullNow}
      />

      <HeroProfileModal
        isOpen={heroProfileOpen}
        onClose={() => setHeroProfileOpen(false)}
        profile={activeProfile}
        heroStats={heroStats}
        fallbackPhotoUrl={cloudUser?.photoURL || ''}
        onSave={(updates) => handleSaveProfile(activeProfileId, updates)}
        onOpenCharacterCreator={() => setEditingCharacter(true)}
      />
    </div>
  )
}
