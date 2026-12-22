import { Sparkles, LogIn, UserRound, AlertCircle } from 'lucide-react'

export default function AuthGateScreen({
  firebaseConfigured,
  error,
  loading,
  onSignInGoogle,
  onContinueAsGuest,
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="card-cute w-full max-w-sm space-y-5 p-6 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl border-2 border-[#22b07e] bg-[#2ecc95] text-white shadow-[0_5px_0_#1f9f72]">
          <Sparkles size={32} />
        </div>

        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#3d3142]">
            Caldift
          </h1>
          <p className="mt-1 text-sm font-semibold text-[#7a687f]">
            เกมผจญภัยดูแลสุขภาพ & ปั้นหุ่น 3D
          </p>
        </div>

        <div className="space-y-2 rounded-2xl border-2 border-[#f2e8df] bg-[#fffaf4] p-3.5 text-left text-xs font-semibold text-[#5c4b5f]">
          <p>• ด่านที่ 1 = วันที่ 1 เดินหน้าสะสมดาวทุกวัน</p>
          <p>• ตัวละคร 3D โตขึ้นตามแรงและความสม่ำเสมอ</p>
          <p>• แยกข้อมูลตามบัญชี Gmail ของแต่ละคน</p>
        </div>

        {firebaseConfigured ? (
          <button
            type="button"
            disabled={loading}
            onClick={onSignInGoogle}
            className="btn-game btn-peach flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold disabled:opacity-60"
          >
            <LogIn size={18} />
            {loading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบด้วย Gmail (Google)'}
          </button>
        ) : (
          <div className="rounded-2xl border-2 border-[#f5dfa4] bg-[#fff9e8] p-3 text-left text-[11px] leading-relaxed text-[#7c5800]">
            <div className="flex items-start gap-2">
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              <p>
                ยังไม่ได้ตั้งค่า <code className="font-bold">VITE_FIREBASE_*</code> ในไฟล์{' '}
                <code className="font-bold">.env</code> — สามารถเข้าเล่นแบบ Local ก่อนได้
                และเมื่อใส่ค่า Firebase แล้วปุ่มล็อกอิน Gmail จะเปิดใช้งานจริงทันที
              </p>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onContinueAsGuest}
          className="btn-game btn-mint flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold"
        >
          <UserRound size={17} />
          เข้าเล่นแบบผู้เยี่ยมชม (บันทึกในเครื่อง)
        </button>

        {error && (
          <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">
            {error}
          </p>
        )}
      </div>
    </div>
  )
}
