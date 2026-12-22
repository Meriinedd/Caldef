import {
  Utensils,
  Dumbbell,
  Settings,
  Sparkles,
  Cloud,
  CloudOff,
  Map,
  ClipboardList,
  Shield,
} from 'lucide-react'

export default function Navbar({
  activeTab,
  setActiveTab,
  onOpenSettings,
  onOpenCloud,
  cloudUser,
  syncStatus,
  socialBadgeCount = 0,
}) {
  return (
    <>
      {/* Top compact header */}
      <header className="sticky top-0 z-20 border-b-2 border-[#f0e3d6] bg-[#fffaf4]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-2 px-3 py-2.5 sm:px-4">
          {/* Brand */}
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border-2 border-[#22b07e] bg-[#2ecc95] text-white shadow-[0_3px_0_#1f9f72]">
              <Sparkles size={17} />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-base leading-none font-bold tracking-tight text-[#3d3142]">
                Caldift
              </h1>
              <p className="mt-0.5 max-w-[96px] truncate text-[10px] font-semibold text-[#9a869e]">
                {cloudUser ? cloudUser.displayName || cloudUser.email : 'ผู้เยี่ยมชม'}
              </p>
            </div>
          </div>

          {/* Right actions */}
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenCloud}
              className={`btn-game relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-2xl border-2 ${
                cloudUser
                  ? 'border-[#22b07e] bg-[#e9fbf3] text-[#1f9f72] shadow-[0_2px_0_#b9ebd5]'
                  : 'border-[#ebd9c7] bg-white text-[#8a758e] shadow-[0_2px_0_#e2ccb7]'
              }`}
              aria-label="บัญชี Gmail และซิงค์ข้อมูล"
            >
              {cloudUser?.photoURL ? (
                <img
                  src={cloudUser.photoURL}
                  alt={cloudUser.displayName || 'Gmail'}
                  className="h-full w-full object-cover"
                />
              ) : cloudUser ? (
                <Cloud
                  size={15}
                  className={syncStatus === 'syncing' ? 'animate-pulse' : ''}
                />
              ) : (
                <CloudOff size={15} />
              )}
              {cloudUser && syncStatus === 'error' && (
                <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-rose-500" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className="btn-game flex h-9 w-9 items-center justify-center rounded-2xl border-2 border-[#e2d8f8] bg-[#f4f1ff] text-[#6e5e96] shadow-[0_2px_0_#ddd2f6]"
              aria-label="ตั้งค่าโปรไฟล์และ TDEE"
            >
              <Settings size={16} />
            </button>
          </div>
        </div>
      </header>

      {/* Bottom Mobile-First Navigation Bar (5 clean thumb buttons) */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-[#f0e3d6] bg-white/95 px-2 pt-2 backdrop-blur-md"
        style={{ paddingBottom: 'max(0.55rem, env(safe-area-inset-bottom))' }}
      >
        <div className="mx-auto grid max-w-lg grid-cols-5 gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('hero')}
            className={`btn-game flex flex-col items-center justify-center gap-0.5 rounded-2xl py-2 text-[10px] font-bold ${
              activeTab === 'hero'
                ? 'btn-mint'
                : 'border-2 border-transparent bg-[#eefcf5] text-[#4e8f75]'
            }`}
          >
            <Shield size={17} />
            <span>ฮีโร่</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('stages')}
            className={`btn-game flex flex-col items-center justify-center gap-0.5 rounded-2xl py-2 text-[10px] font-bold ${
              activeTab === 'stages'
                ? 'border-2 border-[#d99f1c] bg-[#ffd45c] text-[#5e3d00] shadow-[0_3px_0_#c78f14]'
                : 'border-2 border-transparent bg-[#fff9e8] text-[#9b7420]'
            }`}
          >
            <Map size={17} />
            <span>ด่าน</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('social')}
            className={`btn-game relative flex flex-col items-center justify-center gap-0.5 rounded-2xl py-2 text-[10px] font-bold ${
              activeTab === 'social'
                ? 'border-2 border-[#7d5cd9] bg-[#9b7ef5] text-white shadow-[0_3px_0_#6c4bc4]'
                : 'border-2 border-transparent bg-[#f5f0ff] text-[#6d4ac9]'
            }`}
          >
            <ClipboardList size={17} />
            <span>ภารกิจ</span>
            {socialBadgeCount > 0 && (
              <span className="absolute top-1 right-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#ff5c77] px-1 font-display text-[9px] text-white">
                {socialBadgeCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('food')}
            className={`btn-game flex flex-col items-center justify-center gap-0.5 rounded-2xl py-2 text-[10px] font-bold ${
              activeTab === 'food'
                ? 'btn-peach'
                : 'border-2 border-transparent bg-[#fff6ec] text-[#8d6d60]'
            }`}
          >
            <Utensils size={17} />
            <span>อาหาร</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('workout')}
            className={`btn-game flex flex-col items-center justify-center gap-0.5 rounded-2xl py-2 text-[10px] font-bold ${
              activeTab === 'workout'
                ? 'btn-sky'
                : 'border-2 border-transparent bg-[#f2f8ff] text-[#6d7c91]'
            }`}
          >
            <Dumbbell size={17} />
            <span>ฝึก</span>
          </button>
        </div>
      </nav>
    </>
  )
}
