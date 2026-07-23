import SpinWheel from "@/components/SpinWheel";
import Link from "next/link";
import Image from "next/image";

export default function Home() {
  return (
    <div className="min-h-screen relative overflow-hidden bg-[#0D0015]">
      {/* Background image */}
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: "url(/images/roadshow-bg.jpg)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          opacity: 0.5,
        }}
      />

      {/* Gradient overlays */}
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-[#0D0015]/80 via-transparent to-[#0D0015]/90" />

      {/* Floating particles */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="sparkle-particle" style={{ top: "10%", left: "10%", animationDelay: "0s" }} />
        <div className="sparkle-particle" style={{ top: "20%", left: "80%", animationDelay: "1s" }} />
        <div className="sparkle-particle" style={{ top: "60%", left: "15%", animationDelay: "2s" }} />
        <div className="sparkle-particle" style={{ top: "70%", left: "85%", animationDelay: "0.5s" }} />
        <div className="sparkle-particle" style={{ top: "40%", left: "5%", animationDelay: "1.5s" }} />
        <div className="sparkle-particle" style={{ top: "30%", left: "90%", animationDelay: "2.5s" }} />
        <div className="sparkle-particle" style={{ top: "80%", left: "50%", animationDelay: "0.8s" }} />
        <div className="sparkle-particle" style={{ top: "15%", left: "45%", animationDelay: "1.8s" }} />
      </div>

      {/* Header */}
      <header className="relative z-10">
        <nav className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Image
              src="/images/aeon-logo.png"
              alt="AEON"
              width={100}
              height={40}
              className="h-10 w-auto brightness-0 invert"
            />
          </div>
          <Link
            href="/admin"
            className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white/70 hover:text-white rounded-lg backdrop-blur-sm transition-all text-sm font-medium border border-white/10"
          >
            ⚙️ Admin
          </Link>
        </nav>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 pt-4 pb-12 relative z-10">
        {/* Event Title Banner */}
        <div className="text-center mb-8">
          <div className="inline-block mb-3">
            <span className="bg-gradient-to-r from-[#FFD700] to-[#FFA500] text-[#0D0015] text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-widest">
              ✨ AEON Roadshow Special ✨
            </span>
          </div>
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#FFD700] via-[#FF69B4] to-[#FFD700] mb-4 leading-tight title-shimmer">
            Lucky Spin
          </h1>
          <p className="text-xl md:text-2xl text-white/60 font-light">
            Spin the wheel for a chance to win <span className="text-[#FFD700] font-semibold">amazing prizes!</span>
          </p>
        </div>

        {/* Wheel */}
        <SpinWheel />

        {/* How It Works */}
        <div className="mt-16 mb-8">
          <h2 className="text-center text-2xl font-bold text-white/90 mb-8">
            How It Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="group bg-white/5 hover:bg-white/10 backdrop-blur-md rounded-2xl p-6 text-center border border-white/10 hover:border-[#D6006E]/40 transition-all duration-300 hover:-translate-y-1">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[#D6006E]/20 to-[#FF69B4]/20 flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                1️⃣
              </div>
              <h3 className="text-lg font-bold text-white mb-2">
                Tap &quot;Spin Now&quot;
              </h3>
              <p className="text-white/50 text-sm leading-relaxed">
                Press the button to start the wheel spinning. It&apos;s completely free!
              </p>
            </div>
            <div className="group bg-white/5 hover:bg-white/10 backdrop-blur-md rounded-2xl p-6 text-center border border-white/10 hover:border-[#FFD700]/40 transition-all duration-300 hover:-translate-y-1">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[#FFD700]/20 to-[#FFA500]/20 flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                2️⃣
              </div>
              <h3 className="text-lg font-bold text-white mb-2">
                Watch It Spin
              </h3>
              <p className="text-white/50 text-sm leading-relaxed">
                The wheel spins and lands on your prize. Every spin is a winner!
              </p>
            </div>
            <div className="group bg-white/5 hover:bg-white/10 backdrop-blur-md rounded-2xl p-6 text-center border border-white/10 hover:border-[#7ED321]/40 transition-all duration-300 hover:-translate-y-1">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[#7ED321]/20 to-[#4A90D9]/20 flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                3️⃣
              </div>
              <h3 className="text-lg font-bold text-white mb-2">
                Claim Your Prize
              </h3>
              <p className="text-white/50 text-sm leading-relaxed">
                Show the result screen to our staff at the roadshow booth.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="text-center pt-8 border-t border-white/10">
          <p className="text-white/30 text-sm">
            © {new Date().getFullYear()} AEON Retail Roadshow. Terms & conditions apply.
          </p>
        </footer>
      </main>
    </div>
  );
}
