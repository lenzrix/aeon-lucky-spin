"use client";

import { useState, useRef, useEffect, useCallback } from "react";

interface Prize {
  id: number;
  name: string;
  emoji: string;
  color: string;
  probability: number;
  active: boolean;
}

interface SpinResult {
  prize: Prize;
  prizeIndex: number;
  totalPrizes: number;
}

export default function SpinWheel() {
  const [prizes, setPrizes] = useState<Prize[]>([]);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<Prize | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [loading, setLoading] = useState(true);
  const [customerName, setCustomerName] = useState("");
  const [nameError, setNameError] = useState(false);
  const [confettiPieces, setConfettiPieces] = useState<
    { id: number; x: number; y: number; color: string; delay: number; size: number; rotation: number }[]
  >([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const fetchPrizes = useCallback(async () => {
    try {
      const res = await fetch("/api/prizes");
      const data = await res.json();
      setPrizes(data);

      if (data.length === 0) {
        await fetch("/api/admin/seed", { method: "POST" });
        const res2 = await fetch("/api/prizes");
        const data2 = await res2.json();
        setPrizes(data2);
      }
    } catch (err) {
      console.error("Failed to load prizes:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPrizes();
  }, [fetchPrizes]);

  const drawWheel = useCallback(
    (ctx: CanvasRenderingContext2D, size: number) => {
      if (prizes.length === 0) return;
      const center = size / 2;
      const outerPadding = 30;
      const radius = center - outerPadding;
      const sliceAngle = (2 * Math.PI) / prizes.length;

      ctx.clearRect(0, 0, size, size);

      // === Outer decorative ring with bulbs ===
      // Gold outer ring
      ctx.beginPath();
      ctx.arc(center, center, radius + 22, 0, 2 * Math.PI);
      const outerRingGrad = ctx.createRadialGradient(center, center, radius + 10, center, center, radius + 24);
      outerRingGrad.addColorStop(0, "#D4A843");
      outerRingGrad.addColorStop(0.5, "#F5D77A");
      outerRingGrad.addColorStop(1, "#B8912A");
      ctx.fillStyle = outerRingGrad;
      ctx.fill();

      // Inner dark ring
      ctx.beginPath();
      ctx.arc(center, center, radius + 10, 0, 2 * Math.PI);
      ctx.fillStyle = "#1a1025";
      ctx.fill();

      // Light bulbs around the wheel
      const bulbCount = 28;
      for (let i = 0; i < bulbCount; i++) {
        const angle = (i * Math.PI * 2) / bulbCount;
        const bulbX = center + (radius + 16) * Math.cos(angle);
        const bulbY = center + (radius + 16) * Math.sin(angle);

        // Glow
        ctx.save();
        ctx.beginPath();
        ctx.arc(bulbX, bulbY, 6, 0, 2 * Math.PI);
        ctx.shadowColor = i % 2 === 0 ? "#FFD700" : "#FF69B4";
        ctx.shadowBlur = 10;
        ctx.fillStyle = i % 2 === 0 ? "#FFD700" : "#FF69B4";
        ctx.fill();
        ctx.restore();

        // Bright center
        ctx.beginPath();
        ctx.arc(bulbX, bulbY, 3, 0, 2 * Math.PI);
        ctx.fillStyle = "#FFFFFF";
        ctx.fill();
      }

      // === Wheel slices ===
      prizes.forEach((prize, i) => {
        const startAngle = i * sliceAngle;
        const endAngle = startAngle + sliceAngle;

        // Slice
        ctx.beginPath();
        ctx.moveTo(center, center);
        ctx.arc(center, center, radius, startAngle, endAngle);
        ctx.closePath();

        // Rich gradient
        const midAngle = startAngle + sliceAngle / 2;
        const gx = center + radius * 0.5 * Math.cos(midAngle);
        const gy = center + radius * 0.5 * Math.sin(midAngle);
        const gradient = ctx.createRadialGradient(center, center, radius * 0.1, gx, gy, radius);
        gradient.addColorStop(0, lightenColor(prize.color, 60));
        gradient.addColorStop(0.4, lightenColor(prize.color, 20));
        gradient.addColorStop(1, prize.color);
        ctx.fillStyle = gradient;
        ctx.fill();

        // Shiny inner highlight
        ctx.beginPath();
        ctx.moveTo(center, center);
        ctx.arc(center, center, radius * 0.85, startAngle + sliceAngle * 0.1, endAngle - sliceAngle * 0.1);
        ctx.closePath();
        ctx.fillStyle = "rgba(255,255,255,0.07)";
        ctx.fill();

        // Divider lines
        ctx.beginPath();
        ctx.moveTo(center, center);
        ctx.lineTo(
          center + radius * Math.cos(startAngle),
          center + radius * Math.sin(startAngle)
        );
        ctx.strokeStyle = "rgba(255,255,255,0.5)";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Text content
        ctx.save();
        ctx.translate(center, center);
        ctx.rotate(startAngle + sliceAngle / 2);

        // Emoji
        const emojiSize = Math.max(20, Math.min(30, radius / 5.5));
        ctx.font = `${emojiSize}px serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(prize.emoji, radius * 0.72, 0);

        // Prize name with shadow
        const fontSize = Math.max(10, Math.min(13, radius / 11));
        ctx.font = `bold ${fontSize}px 'Arial', sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        // Text shadow
        ctx.fillStyle = "rgba(0,0,0,0.4)";
        const text = prize.name.length > 14 ? prize.name.slice(0, 13) + "…" : prize.name;
        ctx.fillText(text, radius * 0.44 + 1, 1);

        // White text
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText(text, radius * 0.44, 0);

        ctx.restore();
      });

      // === Inner ring / border ===
      ctx.beginPath();
      ctx.arc(center, center, radius, 0, 2 * Math.PI);
      ctx.strokeStyle = "rgba(212,168,67,0.6)";
      ctx.lineWidth = 3;
      ctx.stroke();

      // === Center hub ===
      // Outer gold ring
      ctx.beginPath();
      ctx.arc(center, center, radius * 0.17, 0, 2 * Math.PI);
      const hubOuterGrad = ctx.createRadialGradient(center, center, radius * 0.1, center, center, radius * 0.17);
      hubOuterGrad.addColorStop(0, "#F5D77A");
      hubOuterGrad.addColorStop(1, "#B8912A");
      ctx.fillStyle = hubOuterGrad;
      ctx.fill();

      // Inner hub
      ctx.beginPath();
      ctx.arc(center, center, radius * 0.13, 0, 2 * Math.PI);
      const hubGrad = ctx.createRadialGradient(center - 3, center - 3, 0, center, center, radius * 0.13);
      hubGrad.addColorStop(0, "#FFFFFF");
      hubGrad.addColorStop(0.3, "#F8F0FC");
      hubGrad.addColorStop(1, "#D6006E");
      ctx.fillStyle = hubGrad;
      ctx.fill();

      // Hub shine
      ctx.beginPath();
      ctx.arc(center - radius * 0.03, center - radius * 0.03, radius * 0.06, 0, 2 * Math.PI);
      ctx.fillStyle = "rgba(255,255,255,0.4)";
      ctx.fill();
    },
    [prizes]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prizes.length === 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const displaySize = Math.min(460, window.innerWidth - 40);
    canvas.width = displaySize * dpr;
    canvas.height = displaySize * dpr;
    canvas.style.width = `${displaySize}px`;
    canvas.style.height = `${displaySize}px`;
    ctx.scale(dpr, dpr);
    drawWheel(ctx, displaySize);
  }, [prizes, drawWheel]);

  const triggerConfetti = () => {
    const colors = ["#D6006E", "#FFD700", "#FF69B4", "#00B4D8", "#7ED321", "#F5A623", "#FFFFFF", "#E91E8C"];
    const pieces = Array.from({ length: 60 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: -10 - Math.random() * 20,
      color: colors[Math.floor(Math.random() * colors.length)],
      delay: Math.random() * 0.8,
      size: 6 + Math.random() * 10,
      rotation: Math.random() * 360,
    }));
    setConfettiPieces(pieces);
    setTimeout(() => setConfettiPieces([]), 4000);
  };

  const handleSpin = async () => {
    if (spinning || prizes.length === 0) return;

    // Validate customer name
    if (!customerName.trim()) {
      setNameError(true);
      nameInputRef.current?.focus();
      return;
    }

    setNameError(false);
    setSpinning(true);
    setResult(null);
    setShowModal(false);
    setConfettiPieces([]);

    try {
      const res = await fetch("/api/spin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerName: customerName.trim() }),
      });
      const data: SpinResult = await res.json();

      const sliceAngle = 360 / prizes.length;
      const targetSliceCenter = data.prizeIndex * sliceAngle + sliceAngle / 2;
      const targetAngle = 360 - targetSliceCenter;

      const halfSlice = sliceAngle / 2;
      const offsetMagnitude = halfSlice * (0.55 + Math.random() * 0.35);
      const offsetDirection = Math.random() < 0.5 ? 1 : -1;
      const nearMissOffset = offsetDirection * offsetMagnitude;

      const fullRotations = 6 + Math.floor(Math.random() * 4);
      const finalRotation =
        rotation + fullRotations * 360 + targetAngle + nearMissOffset - (rotation % 360);

      setRotation(finalRotation);

      setTimeout(() => {
        setResult(data.prize);
        setShowModal(true);
        setSpinning(false);
        triggerConfetti();
      }, 5500);
    } catch (err) {
      console.error("Spin failed:", err);
      setSpinning(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-[#D6006E] border-t-transparent"></div>
          <p className="text-[#D6006E] font-semibold animate-pulse">Loading prizes...</p>
        </div>
      </div>
    );
  }

  if (prizes.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-xl text-white/70">No prizes configured yet.</p>
        <p className="text-white/50 mt-2">Visit the admin panel to add prizes.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-8">
      {/* Confetti */}
      {confettiPieces.length > 0 && (
        <div className="fixed inset-0 pointer-events-none z-[60] overflow-hidden">
          {confettiPieces.map((piece) => (
            <div
              key={piece.id}
              className="absolute confetti-fall"
              style={{
                left: `${piece.x}%`,
                top: `${piece.y}%`,
                width: piece.size,
                height: piece.size * 0.6,
                backgroundColor: piece.color,
                animationDelay: `${piece.delay}s`,
                transform: `rotate(${piece.rotation}deg)`,
                borderRadius: Math.random() > 0.5 ? "50%" : "2px",
              }}
            />
          ))}
        </div>
      )}

      {/* Wheel Container */}
      <div className="relative wheel-glow">
        {/* Pointer / Arrow — premium gold pointer */}
        <div className="absolute right-[-18px] top-1/2 -translate-y-1/2 z-20">
          <svg width="40" height="48" viewBox="0 0 40 48">
            <defs>
              <linearGradient id="pointerGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#D6006E" />
                <stop offset="50%" stopColor="#FF1493" />
                <stop offset="100%" stopColor="#D6006E" />
              </linearGradient>
              <filter id="pointerShadow">
                <feDropShadow dx="-2" dy="0" stdDeviation="3" floodColor="#D6006E" floodOpacity="0.6" />
              </filter>
            </defs>
            <polygon
              points="0,24 38,8 38,40"
              fill="url(#pointerGrad)"
              filter="url(#pointerShadow)"
              stroke="#FFD700"
              strokeWidth="2"
            />
            <circle cx="38" cy="24" r="5" fill="#FFD700" />
            <circle cx="38" cy="24" r="2.5" fill="#FFF" />
          </svg>
        </div>

        {/* Spinning wheel */}
        <div
          className="transition-transform"
          style={{
            transform: `rotate(${rotation}deg)`,
            transitionDuration: spinning ? "5.5s" : "0s",
            transitionTimingFunction: "cubic-bezier(0.15, 0.60, 0.08, 1.00)",
          }}
        >
          <canvas ref={canvasRef} />
        </div>
      </div>

      {/* Name Input + Spin Button */}
      <div className="flex flex-col items-center gap-4 w-full max-w-sm">
        {/* Customer Name Input */}
        <div className="w-full">
          <div className={`relative rounded-2xl overflow-hidden transition-all ${nameError ? "ring-2 ring-red-400 shake-animation" : "ring-1 ring-white/20 focus-within:ring-2 focus-within:ring-[#FFD700]/60"}`}>
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-xl pointer-events-none">👤</div>
            <input
              ref={nameInputRef}
              type="text"
              value={customerName}
              onChange={(e) => {
                setCustomerName(e.target.value);
                if (e.target.value.trim()) setNameError(false);
              }}
              placeholder="Enter your name to spin"
              disabled={spinning}
              className="w-full pl-12 pr-4 py-4 bg-white/10 backdrop-blur-sm text-white placeholder-white/40 text-lg font-medium outline-none disabled:opacity-50"
            />
          </div>
          {nameError && (
            <p className="text-red-400 text-sm mt-2 text-center font-medium animate-bounce-in">
              ⚠️ Please enter your name before spinning!
            </p>
          )}
        </div>

        {/* Spin Button */}
        <button
          onClick={handleSpin}
          disabled={spinning}
          className={`
            group relative w-full px-12 py-4 rounded-full text-xl font-extrabold text-white
            tracking-wide transition-all duration-300 cursor-pointer overflow-hidden
            ${
              spinning
                ? "bg-gray-500/50 cursor-not-allowed scale-95 border-2 border-gray-400/30"
                : "bg-gradient-to-r from-[#D6006E] via-[#FF1493] to-[#D6006E] hover:scale-105 hover:shadow-[0_0_40px_rgba(214,0,110,0.5)] active:scale-95 border-2 border-[#FFD700]/50 shadow-[0_0_20px_rgba(214,0,110,0.3)]"
            }
          `}
        >
          {!spinning && (
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
          )}
          <span className="relative">
            {spinning ? (
              <span className="flex items-center justify-center gap-3">
                <span className="animate-spin text-2xl">✨</span>
                <span>Spinning...</span>
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <span className="text-2xl pulse-glow">🎯</span>
                SPIN NOW!
              </span>
            )}
          </span>
        </button>
      </div>

      {/* Result Modal */}
      {showModal && result && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="relative bg-gradient-to-b from-white to-pink-50 rounded-3xl p-10 max-w-md w-full text-center shadow-[0_0_80px_rgba(214,0,110,0.3)] animate-bounce-in border border-[#D6006E]/20">
            {/* Decorative top badge */}
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#D6006E] to-[#FF1493] text-white px-6 py-2 rounded-full text-sm font-bold shadow-lg border-2 border-[#FFD700]">
              🏆 WINNER! 🏆
            </div>

            <div className="mt-4 text-8xl mb-5 animate-bounce">{result.emoji}</div>
            <h2 className="text-3xl font-extrabold text-gray-800 mb-2">
              Congratulations!
            </h2>
            <p className="text-[#D6006E] font-bold text-xl mb-3">{customerName}</p>
            <p className="text-lg text-gray-500 mb-1">You have won</p>
            <div
              className="text-3xl font-extrabold mb-8 py-3 px-6 rounded-2xl inline-block"
              style={{
                color: result.color,
                backgroundColor: result.color + "15",
                border: `2px solid ${result.color}30`,
              }}
            >
              {result.name}
            </div>
            <br />
            <button
              onClick={() => { setShowModal(false); setCustomerName(""); }}
              className="px-10 py-3.5 bg-gradient-to-r from-[#D6006E] to-[#FF1493] text-white rounded-full font-bold text-lg hover:shadow-[0_0_30px_rgba(214,0,110,0.4)] hover:scale-105 transition-all cursor-pointer border-2 border-[#FFD700]/40"
            >
              Claim Prize 🎉
            </button>
            <p className="text-xs text-gray-400 mt-4">
              Please show this screen to our staff to collect your prize.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function lightenColor(hex: string, percent: number): string {
  const num = parseInt(hex.replace("#", ""), 16);
  const r = Math.min(255, ((num >> 16) & 0xff) + percent);
  const g = Math.min(255, ((num >> 8) & 0xff) + percent);
  const b = Math.min(255, (num & 0xff) + percent);
  return `rgb(${r}, ${g}, ${b})`;
}
