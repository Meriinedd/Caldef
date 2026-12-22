import { useEffect, useMemo, useState } from 'react'
import {
  ClipboardList,
  Dices,
  Send,
  CheckCircle2,
  XCircle,
  Clock,
  Crown,
  Star,
  Globe,
  Users,
  ShieldCheck,
  User,
  RefreshCw,
  AlertTriangle,
  Eye,
} from 'lucide-react'
import {
  CHALLENGE_DURATION_MS,
  COMMAND_TIERS,
  MAX_NEGOTIATIONS_PER_DAY,
  formatRemainingTime,
  getAllowedTierForPower,
  getPenaltyPowerForDifficulty,
  rollSafeCommands,
} from '../data/commandQuests'
import { resolveAppearancePalette } from '../data/characterOptions'
import PlayerInspectModal from './social/PlayerInspectModal'

function DifficultyStars({ level }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={11}
          className={
            n <= level
              ? 'fill-[#ff8b6a] text-[#e56847]'
              : 'fill-[#efe5da] text-[#e2d4c5]'
          }
        />
      ))}
    </span>
  )
}

const STATUS_BADGE = {
  pending: { label: 'รอทำภารกิจ', className: 'bg-[#fff4d4] text-[#9b6c00]' },
  completed_claimed: { label: 'แจ้งเสร็จแล้ว • รอตรวจ', className: 'bg-[#e6f2ff] text-[#2d7cd4]' },
  verified: { label: 'ผ่านแล้ว! ได้รางวัล', className: 'bg-[#e3faef] text-[#1c8a62]' },
  rejected: { label: 'ยังไม่ผ่าน (ลองใหม่)', className: 'bg-[#ffe8ee] text-[#d93d68]' },
  expired: { label: 'หมดเวลา! เสียพลัง', className: 'bg-rose-100 text-rose-700' },
}

function getFrameStyle(power) {
  if (power >= 450) {
    return 'border-[#f2b705] bg-gradient-to-b from-[#fff9db] to-[#ffe699] shadow-[0_5px_0_#d99f1c]'
  }
  if (power >= 240) {
    return 'border-[#2ecc95] bg-gradient-to-b from-[#f0fdf7] to-[#d6f9e9] shadow-[0_5px_0_#20a375]'
  }
  if (power >= 120) {
    return 'border-[#60a5fa] bg-gradient-to-b from-[#f0f7ff] to-[#dceeff] shadow-[0_5px_0_#3b82f6]'
  }
  return 'border-[#e8d9ca] bg-gradient-to-b from-white to-[#fff5ea] shadow-[0_5px_0_#e2cfbd]'
}

function SquareAvatar({ player }) {
  const custom = resolveAppearancePalette(player.appearance, player.gender)
  return (
    <div className="relative mx-auto aspect-square w-20 overflow-hidden rounded-2xl border-3 border-white shadow-md">
      {player.photoURL ? (
        <img
          src={player.photoURL}
          alt={player.displayName}
          className="h-full w-full object-cover"
        />
      ) : (
        <div
          className="flex h-full w-full flex-col items-center justify-center"
          style={{
            background: `linear-gradient(155deg, ${custom.outfit.shirt} 0%, ${custom.outfit.shirtDark} 100%)`,
          }}
        >
          <div
            className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white/80"
            style={{ backgroundColor: custom.skin }}
          >
            <User size={20} className="text-[#3d3142]" />
          </div>
          <span
            className="mt-1 h-2 w-10 rounded-full"
            style={{ backgroundColor: custom.outfit.accent }}
          />
        </div>
      )}

      <span className="absolute right-1.5 bottom-1.5 flex items-center gap-1 rounded-full bg-white/95 px-1.5 py-0.5 text-[8px] font-extrabold text-[#16a34a] shadow-xs">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#22c55e]" />
        ON
      </span>
    </div>
  )
}

function CountdownPill({ challenge, nowMs }) {
  if (challenge.status !== 'pending' && challenge.status !== 'completed_claimed') {
    return null
  }
  const expiresAt =
    Number(challenge.expiresAtMs) ||
    (Number(challenge.createdAtMs) || nowMs) + CHALLENGE_DURATION_MS
  const leftMs = expiresAt - nowMs
  const urgent = leftMs <= 3 * 60 * 60 * 1000
  const penalty = challenge.penaltyPower ?? getPenaltyPowerForDifficulty(challenge.difficulty)

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-bold ${
        urgent
          ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
          : 'bg-[#fffaf2] text-[#7a687f] ring-1 ring-[#efe2d5]'
      }`}
    >
      <span className="inline-flex items-center gap-1 font-display tabular-nums">
        <Clock size={12} />
        {leftMs <= 0 ? 'กำลังหมดเวลา...' : `เหลือ ${formatRemainingTime(leftMs)}`}
      </span>
      <span className="inline-flex items-center gap-1 text-[10px] text-rose-600">
        <AlertTriangle size={11} />
        ไม่ทัน -{penalty} PWR
      </span>
    </div>
  )
}

export default function SocialTab({
  isOnlineMode,
  currentPlayer,
  players,
  challenges,
  negotiationsLeftToday = MAX_NEGOTIATIONS_PER_DAY,
  socialError,
  onSendChallenge,
  onClaimChallengeDone,
  onNegotiateChallenge,
  onVerifyChallenge,
  onRejectChallenge,
  onOpenCloud,
}) {
  const [view, setView] = useState('arena')
  const [targetPlayer, setTargetPlayer] = useState(null)
  const [inspectPlayer, setInspectPlayer] = useState(null)
  const [rolledQuests, setRolledQuests] = useState([])
  const [sendingId, setSendingId] = useState(null)
  const [negotiatingId, setNegotiatingId] = useState(null)
  const [feedback, setFeedback] = useState('')
  const [nowMs, setNowMs] = useState(Date.now)

  // Live 1-second clock for countdown timers
  useEffect(() => {
    const t = window.setInterval(() => setNowMs(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [])

  const onlinePlayers = useMemo(() => {
    return [...players]
      .filter((p) => p.online !== false)
      .sort((a, b) => (b.power || 0) - (a.power || 0))
  }, [players])

  const sentChallenges = useMemo(
    () => challenges.filter((c) => c.senderUid === currentPlayer.uid),
    [challenges, currentPlayer.uid],
  )

  const receivedChallenges = useMemo(
    () => challenges.filter((c) => c.targetUid === currentPlayer.uid),
    [challenges, currentPlayer.uid],
  )

  const waitingReviewCount = sentChallenges.filter(
    (c) => c.status === 'pending' || c.status === 'completed_claimed',
  ).length

  const pendingInboxCount = receivedChallenges.filter(
    (c) => c.status === 'pending',
  ).length

  const handleOpenRoller = (player) => {
    setFeedback('')
    setTargetPlayer(player)
    setRolledQuests(rollSafeCommands(player.power, 3))
  }

  const handleReroll = () => {
    if (!targetPlayer) return
    setRolledQuests(rollSafeCommands(targetPlayer.power, 3))
  }

  const handlePickQuest = async (quest) => {
    if (!targetPlayer) return
    setFeedback('')
    setSendingId(quest.id)
    try {
      await onSendChallenge(targetPlayer, quest)
      setFeedback(`มอบหมายภารกิจ "${quest.title}" ให้ ${targetPlayer.displayName} แล้ว! (มีเวลา 24 ชม.)`)
      setTargetPlayer(null)
      setRolledQuests([])
      setView('sent')
    } catch (err) {
      setFeedback(err.message || 'ส่งภารกิจไม่สำเร็จ')
    } finally {
      setSendingId(null)
    }
  }

  const handleNegotiateClick = async (challenge) => {
    setFeedback('')
    setNegotiatingId(challenge.id)
    try {
      const nextQuest = await onNegotiateChallenge(challenge)
      if (nextQuest) {
        setFeedback(`ต่อรองสำเร็จ! เปลี่ยนเป็น "${nextQuest.title}" แล้ว`)
      }
    } catch (err) {
      setFeedback(err.message || 'ต่อรองภารกิจไม่สำเร็จ')
    } finally {
      setNegotiatingId(null)
    }
  }

  const targetTierInfo = targetPlayer
    ? COMMAND_TIERS[getAllowedTierForPower(targetPlayer.power)]
    : null

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <section className="card-cute bg-gradient-to-r from-[#fff3dc] via-white to-[#f5f0ff] p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-[#7d5cd9] bg-[#9b7ef5] text-white shadow-[0_3px_0_#6c4bc4]">
              <ClipboardList size={22} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <h2 className="text-base font-extrabold text-[#3d3142]">
                  มอบหมายภารกิจ
                </h2>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    isOnlineMode
                      ? 'bg-[#e3faef] text-[#1c8a62]'
                      : 'bg-[#f4f0ff] text-[#6d4ac9]'
                  }`}
                >
                  {isOnlineMode ? <Globe size={10} /> : <Users size={10} />}
                  {isOnlineMode ? 'ออนไลน์เท่านั้น' : 'คู่หูในเครื่อง'}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] font-semibold text-[#7a687f]">
                แตะการ์ดเพื่อส่องฮีโร่ 3D • ภารกิจมีเวลา 24 ชม. ต่อรองได้ 3 ครั้ง/วัน
              </p>
            </div>
          </div>

          <div className="shrink-0 rounded-2xl bg-[#fff3c4] px-3 py-1.5 text-center ring-1 ring-[#f2c14e]">
            <p className="text-[9px] font-bold text-[#8a5d00]">พลังฉัน</p>
            <p className="font-display text-base leading-none font-bold text-[#5e3d00]">
              {currentPlayer.power}
            </p>
          </div>
        </div>

        {!isOnlineMode && (
          <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-white/90 px-3 py-2 text-[11px] font-semibold text-[#6e5e96] ring-1 ring-[#e2d8f8]">
            <span>โหมดคู่หูในเครื่อง — ต่อ Gmail เพื่อเห็นเฉพาะเพื่อนออนไลน์</span>
            <button
              type="button"
              onClick={onOpenCloud}
              className="shrink-0 rounded-xl bg-[#f4f0ff] px-2.5 py-1 text-[10px] font-bold text-[#6d4ac9]"
            >
              ต่อออนไลน์
            </button>
          </div>
        )}
      </section>

      {/* Sub Tabs */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => setView('arena')}
          className={`btn-game rounded-2xl py-2.5 text-xs font-bold ${
            view === 'arena' ? 'btn-peach' : 'btn-cream'
          }`}
        >
          ออนไลน์ ({onlinePlayers.length})
        </button>
        <button
          type="button"
          onClick={() => setView('sent')}
          className={`btn-game rounded-2xl py-2.5 text-xs font-bold ${
            view === 'sent' ? 'btn-sky' : 'btn-cream'
          }`}
        >
          รอฉันตรวจ {waitingReviewCount > 0 ? `(${waitingReviewCount})` : ''}
        </button>
        <button
          type="button"
          onClick={() => setView('received')}
          className={`btn-game rounded-2xl py-2.5 text-xs font-bold ${
            view === 'received' ? 'btn-mint' : 'btn-cream'
          }`}
        >
          ของฉัน {pendingInboxCount > 0 ? `(${pendingInboxCount})` : ''}
        </button>
      </div>

      {(socialError || feedback) && (
        <div
          className={`rounded-2xl px-3.5 py-2.5 text-xs font-bold ${
            socialError
              ? 'bg-rose-50 text-rose-600 ring-1 ring-rose-200'
              : 'bg-[#e3faef] text-[#1c8a62] ring-1 ring-[#b9ebd5]'
          }`}
        >
          {socialError || feedback}
        </div>
      )}

      {/* Random Command Roller */}
      {targetPlayer && (
        <section className="card-cute space-y-3 border-[#d9ccf7] bg-[#f8f5ff] p-4 shadow-[0_5px_0_#e2d8f8]">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#6d4ac9] ring-1 ring-[#e2d8f8]">
                <ShieldCheck size={11} />
                สุ่มเฉพาะภารกิจที่เหมาะกับพลัง • กำหนดเวลา 24 ชม.
              </p>
              <h3 className="mt-1 text-sm font-extrabold text-[#3d3142]">
                มอบหมายให้ {targetPlayer.displayName} (พลัง {targetPlayer.power})
              </h3>
              {targetTierInfo && (
                <p className="mt-0.5 text-[11px] font-semibold text-[#7a687f]">
                  ระดับสูงสุดที่สุ่มได้:{' '}
                  <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${targetTierInfo.badgeClass}`}>
                    {targetTierInfo.label}
                  </span>
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setTargetPlayer(null)
                setRolledQuests([])
              }}
              className="rounded-xl bg-white px-2.5 py-1 text-xs font-bold text-[#8a758e] ring-1 ring-[#e6d7c8]"
            >
              ปิด
            </button>
          </div>

          <div className="space-y-2.5">
            {rolledQuests.map((quest) => {
              const tier = COMMAND_TIERS[quest.tier] || COMMAND_TIERS.light
              const penalty = getPenaltyPowerForDifficulty(quest.difficulty)
              return (
                <div
                  key={quest.id}
                  className="rounded-2xl border-2 border-[#e8dff9] bg-white p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${tier.badgeClass}`}>
                      {tier.label} • {quest.category}
                    </span>
                    <DifficultyStars level={quest.difficulty} />
                  </div>
                  <p className="mt-1.5 text-sm font-extrabold text-[#3d3142]">
                    {quest.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#7a687f]">{quest.description}</p>
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5 text-[10px] font-bold">
                      <p className="text-[#1f9f72]">
                        ผ่าน +{quest.rewardXp} XP • ผู้สั่ง +{quest.commanderBonusXp}
                      </p>
                      <p className="text-rose-500">ไม่ทัน 24 ชม.: -{penalty} PWR</p>
                    </div>
                    <button
                      type="button"
                      disabled={sendingId === quest.id}
                      onClick={() => handlePickQuest(quest)}
                      className="btn-game btn-peach flex shrink-0 items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold disabled:opacity-60"
                    >
                      <Send size={12} />
                      ส่งภารกิจ
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          <button
            type="button"
            onClick={handleReroll}
            className="btn-game btn-cream flex w-full items-center justify-center gap-1.5 rounded-2xl py-2.5 text-xs font-bold"
          >
            <Dices size={15} />
            สุ่มใหม่อีก 3 ข้อ
          </button>
        </section>
      )}

      {/* Square Online Game Profile Cards */}
      {view === 'arena' && (
        <>
          <div className="grid grid-cols-2 gap-3">
            {onlinePlayers.map((player, idx) => {
              const isMe = player.uid === currentPlayer.uid
              const canCommand = !isMe && currentPlayer.power > player.power
              const isTied = !isMe && currentPlayer.power === player.power

              return (
                <div
                  key={player.uid}
                  className={`relative flex flex-col justify-between rounded-3xl border-2 p-3 text-center transition ${getFrameStyle(
                    player.power || 0,
                  )}`}
                >
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-0.5 rounded-full bg-white/90 px-2 py-0.5 font-display text-[10px] font-bold text-[#5c4b5f] shadow-xs">
                    {idx === 0 ? (
                      <Crown size={11} className="fill-[#ffc845] text-[#d99f1c]" />
                    ) : (
                      `#${idx + 1}`
                    )}
                  </div>

                  <div className="absolute top-2.5 right-2.5 rounded-full bg-[#3d3142] px-2 py-0.5 font-display text-[9px] font-bold text-white">
                    LV.{player.level || 1}
                  </div>

                  {/* Tap avatar/info to inspect full 3D character & stats! */}
                  <button
                    type="button"
                    onClick={() => setInspectPlayer(player)}
                    className="group w-full pt-5 text-center transition active:scale-[0.98]"
                    aria-label={`ดูโปรไฟล์ 3D ของ ${player.displayName}`}
                  >
                    <SquareAvatar player={player} />

                    <p className="mt-2 truncate text-sm font-extrabold text-[#3d3142]">
                      {player.displayName}
                    </p>
                    {player.heroTitle && (
                      <p className="mx-auto mt-0.5 max-w-full truncate rounded-full bg-white/80 px-2 py-0.5 text-[9px] font-bold text-[#6d4ac9]">
                        {player.heroTitle}
                      </p>
                    )}
                    <p className="mt-0.5 font-display text-xs font-bold text-[#1f9f72]">
                      PWR {player.power}
                    </p>

                    <div className="mt-1.5 flex justify-center gap-1 text-[9px] font-bold text-[#6e5c73]">
                      <span className="rounded-md bg-white/75 px-1.5 py-0.5">
                        S {player.str || 0}
                      </span>
                      <span className="rounded-md bg-white/75 px-1.5 py-0.5">
                        N {player.nut || 0}
                      </span>
                      <span className="rounded-md bg-white/75 px-1.5 py-0.5">
                        V {player.vit || 0}
                      </span>
                    </div>

                    <span className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-bold text-[#6d4ac9] opacity-85 group-hover:opacity-100">
                      <Eye size={11} />
                      ดูฮีโร่ 3D
                    </span>
                  </button>

                  <div className="mt-2.5">
                    {isMe ? (
                      <div className="rounded-xl bg-white/80 py-2 text-[11px] font-extrabold text-[#1f9f72]">
                        โปรไฟล์ฉัน
                      </div>
                    ) : canCommand ? (
                      <button
                        type="button"
                        onClick={() => handleOpenRoller(player)}
                        className="btn-game btn-peach flex w-full items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-bold"
                      >
                        <Dices size={13} />
                        สุ่มมอบภารกิจ
                      </button>
                    ) : (
                      <div className="rounded-xl bg-white/70 py-2 text-[10px] font-bold text-[#8a758e]">
                        {isTied ? 'พลังเท่ากัน' : 'พลังสูงกว่าฉัน'}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {onlinePlayers.length <= 1 && isOnlineMode && (
            <div className="card-soft p-5 text-center text-xs font-semibold text-[#8a758e]">
              ตอนนี้มีเฉพาะคุณที่ออนไลน์อยู่ — ชวนเพื่อนเปิดแอปและล็อกอิน Gmail เพื่อแสดงในลานนี้!
            </div>
          )}
        </>
      )}

      {/* Sent Challenges */}
      {view === 'sent' && (
        <div className="space-y-2.5">
          {sentChallenges.length === 0 ? (
            <div className="card-soft p-7 text-center text-xs font-semibold text-[#8a758e]">
              ยังไม่มีภารกิจที่คุณมอบหมายออกไป
            </div>
          ) : (
            sentChallenges.map((c) => {
              const badge = STATUS_BADGE[c.status] || STATUS_BADGE.pending
              const canJudge = c.status === 'pending' || c.status === 'completed_claimed'
              const penalty = c.penaltyPower ?? getPenaltyPowerForDifficulty(c.difficulty)
              return (
                <div key={c.id} className="card-soft space-y-2.5 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${badge.className}`}>
                      {badge.label}
                    </span>
                    <span className="text-[11px] font-bold text-[#8a758e]">
                      ถึง: {c.targetName}
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-extrabold text-[#3d3142]">{c.title}</p>
                      <DifficultyStars level={c.difficulty || 1} />
                    </div>
                    <p className="mt-0.5 text-xs text-[#7a687f]">{c.description}</p>
                  </div>

                  <CountdownPill challenge={c} nowMs={nowMs} />

                  {c.status === 'expired' && (
                    <p className="rounded-xl bg-rose-50 px-3 py-1.5 text-[11px] font-bold text-rose-600">
                      ผู้รับทำไม่ทันเวลา 24 ชม. — ถูกหักพลัง -{penalty} PWR แล้ว
                    </p>
                  )}

                  <p className="text-[11px] font-bold text-[#1f9f72]">
                    รางวัล: ผู้ทำ +{c.rewardXp} XP • คุณ +{c.commanderBonusXp} XP
                    {c.negotiatedCount > 0 ? ` • ต่อรองแล้ว ${c.negotiatedCount} ครั้ง` : ''}
                  </p>

                  {canJudge && (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onVerifyChallenge(c)}
                        className="btn-game btn-mint flex items-center justify-center gap-1 rounded-2xl py-2 text-xs font-bold"
                      >
                        <CheckCircle2 size={14} />
                        ตรวจผ่าน!
                      </button>
                      <button
                        type="button"
                        onClick={() => onRejectChallenge(c)}
                        className="btn-game btn-cream flex items-center justify-center gap-1 rounded-2xl py-2 text-xs font-bold text-rose-600"
                      >
                        <XCircle size={14} />
                        ยังไม่ผ่าน
                      </button>
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>
      )}

      {/* Received Challenges */}
      {view === 'received' && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between rounded-2xl border-2 border-[#efe2d5] bg-white px-3.5 py-2 text-xs font-bold text-[#5c4b5f]">
            <span>สิทธิ์ต่อรองเปลี่ยนภารกิจวันนี้</span>
            <span
              className={`rounded-full px-2.5 py-0.5 font-display ${
                negotiationsLeftToday > 0
                  ? 'bg-[#f5f0ff] text-[#6d4ac9]'
                  : 'bg-rose-50 text-rose-600'
              }`}
            >
              เหลือ {negotiationsLeftToday}/{MAX_NEGOTIATIONS_PER_DAY} ครั้ง
            </span>
          </div>

          {receivedChallenges.length === 0 ? (
            <div className="card-soft p-7 text-center text-xs font-semibold text-[#8a758e]">
              ยังไม่มีภารกิจที่ได้รับมอบหมาย
            </div>
          ) : (
            receivedChallenges.map((c) => {
              const badge = STATUS_BADGE[c.status] || STATUS_BADGE.pending
              const penalty = c.penaltyPower ?? getPenaltyPowerForDifficulty(c.difficulty)
              const canNegotiate = c.status === 'pending' && negotiationsLeftToday > 0

              return (
                <div key={c.id} className="card-soft space-y-2.5 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${badge.className}`}>
                      {badge.label}
                    </span>
                    <span className="text-[11px] font-bold text-[#8a758e]">
                      ผู้สั่ง: {c.senderName}
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-extrabold text-[#3d3142]">{c.title}</p>
                      <DifficultyStars level={c.difficulty || 1} />
                    </div>
                    <p className="mt-0.5 text-xs text-[#7a687f]">{c.description}</p>
                  </div>

                  <CountdownPill challenge={c} nowMs={nowMs} />

                  {c.status === 'expired' && (
                    <p className="rounded-xl bg-rose-50 px-3 py-1.5 text-[11px] font-bold text-rose-600">
                      คุณทำไม่ทันภายใน 24 ชม. — เสียค่าพลัง -{penalty} PWR
                    </p>
                  )}

                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                    <span className="text-[#1f9f72]">รางวัล +{c.rewardXp} XP</span>
                    {c.negotiatedCount > 0 && (
                      <span className="rounded-full bg-[#f5f0ff] px-2 py-0.5 text-[10px] text-[#6d4ac9]">
                        ต่อรองเปลี่ยนแล้ว {c.negotiatedCount} ครั้ง
                      </span>
                    )}
                  </div>

                  {c.status === 'pending' && (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        disabled={!canNegotiate || negotiatingId === c.id}
                        onClick={() => handleNegotiateClick(c)}
                        className="btn-game btn-cream flex items-center justify-center gap-1 rounded-2xl py-2.5 text-[11px] font-bold text-[#6d4ac9] disabled:opacity-50"
                      >
                        <RefreshCw
                          size={13}
                          className={negotiatingId === c.id ? 'animate-spin' : ''}
                        />
                        {negotiationsLeftToday > 0
                          ? `ต่อรอง (${negotiationsLeftToday})`
                          : 'ครบ 3/3 แล้ว'}
                      </button>

                      <button
                        type="button"
                        onClick={() => onClaimChallengeDone(c)}
                        className="btn-game btn-sky flex items-center justify-center gap-1 rounded-2xl py-2.5 text-[11px] font-bold"
                      >
                        <Clock size={13} />
                        ทำเสร็จ แจ้งตรวจ!
                      </button>
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>
      )}

      {/* Full 3D Character Inspect Modal */}
      <PlayerInspectModal
        player={inspectPlayer}
        isMe={inspectPlayer?.uid === currentPlayer.uid}
        canCommand={
          Boolean(inspectPlayer) &&
          inspectPlayer.uid !== currentPlayer.uid &&
          currentPlayer.power > (inspectPlayer.power || 0)
        }
        onClose={() => setInspectPlayer(null)}
        onStartAssign={(p) => handleOpenRoller(p)}
      />
    </div>
  )
}
