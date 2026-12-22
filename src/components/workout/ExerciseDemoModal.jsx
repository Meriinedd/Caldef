import { X, ExternalLink, CheckCircle2, Play } from 'lucide-react'
import { getExerciseDemo } from '../../data/exerciseDemos'

function AnimatedExerciseFigure({ motion }) {
  // Cute vector character doing smooth looping exercise motions (zero external image failures!)
  if (motion === 'plank') {
    return (
      <svg viewBox="0 0 220 120" className="h-44 w-full">
        <rect x="0" y="96" width="220" height="8" rx="4" fill="#ead9c8" />
        <g className="demo-plank">
          {/* Body line */}
          <line x1="65" y1="74" x2="152" y2="68" stroke="#4ba3ff" strokeWidth="14" strokeLinecap="round" />
          {/* Legs */}
          <line x1="152" y1="68" x2="188" y2="91" stroke="#3d3142" strokeWidth="9" strokeLinecap="round" />
          {/* Forearm */}
          <line x1="72" y1="76" x2="72" y2="92" stroke="#ffd2b2" strokeWidth="8" strokeLinecap="round" />
          <line x1="72" y1="92" x2="54" y2="92" stroke="#ffd2b2" strokeWidth="7" strokeLinecap="round" />
          {/* Head */}
          <circle cx="52" cy="60" r="14" fill="#ffd2b2" stroke="#3d3142" strokeWidth="2.5" />
          <circle cx="48" cy="58" r="2" fill="#3d3142" />
        </g>
        <text x="110" y="22" textAnchor="middle" className="fill-[#7a687f] text-[11px] font-bold">
          เกร็งหน้าท้องให้ลำตัวเป็นเส้นตรง
        </text>
      </svg>
    )
  }

  if (motion === 'bridge') {
    return (
      <svg viewBox="0 0 220 120" className="h-44 w-full">
        <rect x="0" y="96" width="220" height="8" rx="4" fill="#ead9c8" />
        <g className="demo-bridge">
          <circle cx="50" cy="83" r="13" fill="#ffd2b2" stroke="#3d3142" strokeWidth="2.5" />
          <line x1="64" y1="88" x2="122" y2="60" stroke="#ff7aa2" strokeWidth="14" strokeLinecap="round" />
          <line x1="122" y1="60" x2="160" y2="92" stroke="#3d3142" strokeWidth="10" strokeLinecap="round" />
          <line x1="158" y1="92" x2="176" y2="92" stroke="#2ecc95" strokeWidth="7" strokeLinecap="round" />
        </g>
        <text x="110" y="22" textAnchor="middle" className="fill-[#7a687f] text-[11px] font-bold">
          ดันสะโพกขึ้นแล้วบีบก้นค้าง 1-2 วิ
        </text>
      </svg>
    )
  }

  const animClass =
    motion === 'press'
      ? 'demo-press'
      : motion === 'overhead'
        ? 'demo-overhead'
        : motion === 'row'
          ? 'demo-row'
          : motion === 'hinge'
            ? 'demo-hinge'
            : motion === 'curl'
              ? 'demo-curl'
              : motion === 'cardio'
                ? 'demo-cardio'
                : motion === 'lunge'
                  ? 'demo-lunge'
                  : 'demo-squat'

  return (
    <svg viewBox="0 0 220 130" className="h-44 w-full">
      <rect x="16" y="108" width="188" height="8" rx="4" fill="#ead9c8" />
      <g className={animClass}>
        {/* Legs */}
        <line x1="100" y1="74" x2="90" y2="104" stroke="#3d3142" strokeWidth="10" strokeLinecap="round" />
        <line x1="120" y1="74" x2="130" y2="104" stroke="#3d3142" strokeWidth="10" strokeLinecap="round" />
        {/* Shoes */}
        <rect x="78" y="100" width="18" height="8" rx="4" fill="#2ecc95" />
        <rect x="124" y="100" width="18" height="8" rx="4" fill="#2ecc95" />
        {/* Torso */}
        <rect x="92" y="42" width="36" height="36" rx="14" fill="#4ba3ff" stroke="#2c7dd6" strokeWidth="2.5" />
        {/* Head */}
        <circle cx="110" cy="24" r="15" fill="#ffd2b2" stroke="#3d3142" strokeWidth="2.5" />
        <path d="M97 19 Q110 7 123 19" fill="none" stroke="#2ecc95" strokeWidth="4" strokeLinecap="round" />
        <circle cx="105" cy="24" r="2" fill="#3d3142" />
        <circle cx="115" cy="24" r="2" fill="#3d3142" />
        {/* Arms + Mini Dumbbells */}
        <g className="demo-arms">
          <line x1="90" y1="50" x2="66" y2="54" stroke="#ffd2b2" strokeWidth="8" strokeLinecap="round" />
          <circle cx="62" cy="54" r="6" fill="#3d3142" />
          <line x1="130" y1="50" x2="154" y2="54" stroke="#ffd2b2" strokeWidth="8" strokeLinecap="round" />
          <circle cx="158" cy="54" r="6" fill="#3d3142" />
        </g>
      </g>
    </svg>
  )
}

export default function ExerciseDemoModal({ exercise, onClose }) {
  if (!exercise) return null
  const demo = getExerciseDemo(exercise.name)
  const hasCustomUrl = Boolean(exercise.demoUrl && exercise.demoUrl.trim())
  const isImageGif =
    hasCustomUrl && /\.(gif|webp|png|jpg|jpeg)(\?|$)/i.test(exercise.demoUrl.trim())
  const isVideoFile =
    hasCustomUrl && /\.(mp4|webm|ogg)(\?|$)/i.test(exercise.demoUrl.trim())

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-[2rem] border-2 border-[#f0e3d6] bg-[#fffaf4] p-5 shadow-2xl sm:rounded-[2rem]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#eef6ff] px-2.5 py-0.5 text-[10px] font-bold text-[#2f7fd4]">
              <Play size={10} className="fill-current" />
              ตัวอย่างการเคลื่อนไหว
            </span>
            <h2 className="mt-1 text-lg font-extrabold text-[#3d3142]">
              {exercise.name}
            </h2>
            <p className="text-xs font-semibold text-[#8a758e]">
              {exercise.muscle ? `${exercise.muscle} • ` : ''}
              {exercise.sets} เซ็ต × {exercise.reps} ครั้ง
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-game btn-cream flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl"
            aria-label="ปิด"
          >
            <X size={17} />
          </button>
        </div>

        {/* Demo Stage */}
        <div className="mt-4 overflow-hidden rounded-3xl border-2 border-[#efe2d5] bg-white p-3">
          {isImageGif ? (
            <img
              src={exercise.demoUrl.trim()}
              alt={exercise.name}
              className="mx-auto max-h-56 rounded-2xl object-contain"
            />
          ) : isVideoFile ? (
            <video
              src={exercise.demoUrl.trim()}
              controls
              autoPlay
              loop
              muted
              playsInline
              className="mx-auto max-h-56 w-full rounded-2xl"
            />
          ) : (
            <AnimatedExerciseFigure motion={demo.motion} />
          )}
        </div>

        {/* Tips */}
        <div className="mt-4 space-y-2">
          <h3 className="text-xs font-extrabold text-[#5c4b5f]">
            เทคนิคฟอร์มที่ถูกต้อง
          </h3>
          {demo.tips.map((tip, i) => (
            <div
              key={i}
              className="flex items-start gap-2 rounded-2xl border border-[#f2e8df] bg-white px-3 py-2 text-xs font-medium text-[#4c3e52]"
            >
              <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-[#2ecc95]" />
              <span>{tip}</span>
            </div>
          ))}
        </div>

        {/* Video Links */}
        <div className="mt-4 space-y-2">
          <a
            href={hasCustomUrl && !isImageGif && !isVideoFile ? exercise.demoUrl.trim() : demo.youtubeUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-game btn-peach flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold"
          >
            <ExternalLink size={16} />
            {hasCustomUrl && !isImageGif && !isVideoFile
              ? 'เปิดลิงก์วิดีโอสาธิตที่แนบไว้'
              : 'เปิดดูวิดีโอสาธิตจริงบน YouTube'}
          </a>
        </div>
      </div>
    </div>
  )
}
