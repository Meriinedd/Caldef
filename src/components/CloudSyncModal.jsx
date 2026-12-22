import {
  X,
  Cloud,
  CloudOff,
  LogIn,
  LogOut,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'

export default function CloudSyncModal({
  isOpen,
  onClose,
  firebaseConfigured,
  user,
  syncStatus,
  lastSyncedAt,
  syncError,
  onSignInGoogle,
  onSignOut,
  onPushNow,
  onPullNow,
}) {
  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-t-[2rem] border-2 border-[#f0e3d6] bg-[#fffaf4] shadow-2xl sm:rounded-[2rem]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                user
                  ? 'bg-emerald-50 text-emerald-600'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {user ? <Cloud size={18} /> : <CloudOff size={18} />}
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                ซิงค์ข้อมูล Cloud (Firebase)
              </h2>
              <p className="text-xs text-slate-500">
                สำรองข้อมูลข้ามเครื่องด้วย Firestore + Auth
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label="ปิด"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4 p-5">
          {!firebaseConfigured ? (
            <div className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <div className="flex items-start gap-2">
                <AlertCircle size={18} className="mt-0.5 shrink-0 text-amber-600" />
                <div>
                  <p className="text-sm font-semibold text-amber-900">
                    ยังไม่ได้ตั้งค่า Firebase ในไฟล์ `.env`
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-amber-800">
                    ตอนนี้แอปทำงานด้วย <code className="font-semibold">localStorage</code>{' '}
                    ตามปกติ เมื่อต้องการซิงค์ข้ามเครื่อง ให้คัดลอก{' '}
                    <code className="font-semibold">.env.example</code> เป็น{' '}
                    <code className="font-semibold">.env</code> แล้วกรอกค่า{' '}
                    <code className="font-semibold">VITE_FIREBASE_*</code> จากนั้นรีสตาร์ต{' '}
                    <code className="font-semibold">npm run dev</code>
                  </p>
                </div>
              </div>
            </div>
          ) : user ? (
            <>
              <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'User'}
                    className="h-10 w-10 rounded-full object-cover ring-2 ring-white"
                  />
                ) : (
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">
                    {(user.displayName || user.email || 'U')[0].toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {user.displayName || 'บัญชี Google'}
                  </p>
                  <p className="truncate text-xs text-slate-600">{user.email}</p>
                </div>
                <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />
              </div>

              <div className="rounded-2xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
                <p>
                  สถานะ:{' '}
                  <span className="font-semibold text-slate-900">
                    {syncStatus === 'syncing'
                      ? 'กำลังซิงค์...'
                      : syncStatus === 'error'
                        ? 'ซิงค์ไม่สำเร็จ'
                        : 'ซิงค์อัตโนมัติทำงานอยู่'}
                  </span>
                </p>
                {lastSyncedAt && (
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    อัปเดตล่าสุด:{' '}
                    {new Date(lastSyncedAt).toLocaleTimeString('th-TH')}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onPullNow}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <RefreshCw size={14} />
                  ดึงจาก Cloud
                </button>
                <button
                  type="button"
                  onClick={onPushNow}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                >
                  <Cloud size={14} />
                  บันทึกลง Cloud
                </button>
              </div>

              <button
                type="button"
                onClick={onSignOut}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 py-2.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
              >
                <LogOut size={14} />
                ออกจากระบบ
              </button>
            </>
          ) : (
            <div className="space-y-3 text-center">
              <p className="text-xs leading-relaxed text-slate-600">
                เข้าสู่ระบบด้วยบัญชี Google เพื่อสำรองรายการอาหาร, เป้าหมาย TDEE
                และตารางออกกำลังกายไว้บน Firestore ของคุณ
              </p>
              <button
                type="button"
                onClick={onSignInGoogle}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                <LogIn size={16} />
                เข้าสู่ระบบด้วย Google
              </button>
            </div>
          )}

          {syncError && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {syncError}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
