"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

interface Prize {
  id: number;
  name: string;
  description: string;
  emoji: string;
  color: string;
  probability: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

interface SpinRecord {
  id: number;
  customerName: string;
  prizeId: number;
  prizeName: string;
  spunAt: string;
}

const EMOJI_OPTIONS = [
  "🎁", "🎫", "🎟️", "🛍️", "✂️", "🧃", "👜", "🎀",
  "💳", "☕", "🍕", "🧁", "🌟", "💎", "🏷️", "📦",
  "🎧", "📱", "🎮", "🧸", "👕", "🎂", "🔄", "🏆",
];

const COLOR_OPTIONS = [
  "#D6006E", "#FF1493", "#E91E8C", "#FF6B35",
  "#F5A623", "#FFD700", "#7ED321", "#22c55e",
  "#00B4D8", "#4A90D9", "#6366f1", "#9B59B6",
];

export default function AdminPage() {
  const [prizes, setPrizes] = useState<Prize[]>([]);
  const [history, setHistory] = useState<SpinRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"prizes" | "history">("prizes");
  const [showForm, setShowForm] = useState(false);
  const [editingPrize, setEditingPrize] = useState<Prize | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    emoji: "🎁",
    color: "#D6006E",
    probability: "10",
    active: true,
  });

  const fetchPrizes = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/prizes");
      const data = await res.json();
      setPrizes(data);
    } catch (err) {
      console.error("Failed to fetch prizes:", err);
    }
  }, []);

  const fetchHistory = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/history");
      const data = await res.json();
      setHistory(data);
    } catch (err) {
      console.error("Failed to fetch history:", err);
    }
  }, []);

  useEffect(() => {
    Promise.all([fetchPrizes(), fetchHistory()]).finally(() =>
      setLoading(false)
    );
  }, [fetchPrizes, fetchHistory]);

  const totalProbability = prizes
    .filter((p) => p.active)
    .reduce((sum, p) => sum + p.probability, 0);

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      emoji: "🎁",
      color: "#D6006E",
      probability: "10",
      active: true,
    });
    setEditingPrize(null);
    setShowForm(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingPrize) {
        await fetch(`/api/admin/prizes/${editingPrize.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
      } else {
        await fetch("/api/admin/prizes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
      }
      await fetchPrizes();
      resetForm();
    } catch (err) {
      console.error("Failed to save prize:", err);
    }
  };

  const handleEdit = (prize: Prize) => {
    setFormData({
      name: prize.name,
      description: prize.description || "",
      emoji: prize.emoji,
      color: prize.color,
      probability: String(prize.probability),
      active: prize.active,
    });
    setEditingPrize(prize);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this prize?")) return;
    try {
      await fetch(`/api/admin/prizes/${id}`, { method: "DELETE" });
      await fetchPrizes();
    } catch (err) {
      console.error("Failed to delete prize:", err);
    }
  };

  const handleToggleActive = async (prize: Prize) => {
    try {
      await fetch(`/api/admin/prizes/${prize.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !prize.active }),
      });
      await fetchPrizes();
    } catch (err) {
      console.error("Failed to toggle prize:", err);
    }
  };

  const handleSeed = async () => {
    try {
      await fetch("/api/admin/seed", { method: "POST" });
      await fetchPrizes();
    } catch (err) {
      console.error("Failed to seed:", err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F4F9] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-[#D6006E] border-t-transparent"></div>
          <p className="text-[#D6006E] font-semibold">Loading admin panel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F4F9]">
      {/* Header */}
      <header className="bg-white border-b-2 border-[#D6006E]/10 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#D6006E] to-[#FF1493] flex items-center justify-center text-white text-lg font-black shadow-md">
              A
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">
                AEON Roadshow Admin
              </h1>
              <p className="text-xs text-gray-400">Lucky Spin Prize Manager</p>
            </div>
          </div>
          <Link
            href="/"
            className="px-5 py-2.5 bg-gradient-to-r from-[#D6006E] to-[#FF1493] hover:from-[#B8005E] hover:to-[#D6006E] text-white rounded-xl transition-all text-sm font-semibold shadow-md hover:shadow-lg"
          >
            🎡 View Wheel
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-[#D6006E]/10 flex items-center justify-center text-lg">🎁</div>
              <span className="text-sm text-gray-500 font-medium">Total Prizes</span>
            </div>
            <div className="text-3xl font-extrabold text-gray-800">{prizes.length}</div>
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center text-lg">✅</div>
              <span className="text-sm text-gray-500 font-medium">Active</span>
            </div>
            <div className="text-3xl font-extrabold text-green-600">{prizes.filter((p) => p.active).length}</div>
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-[#FFD700]/10 flex items-center justify-center text-lg">⚖️</div>
              <span className="text-sm text-gray-500 font-medium">Total Weight</span>
            </div>
            <div className="text-3xl font-extrabold text-[#D6006E]">{totalProbability.toFixed(1)}</div>
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-lg">🎰</div>
              <span className="text-sm text-gray-500 font-medium">Total Spins</span>
            </div>
            <div className="text-3xl font-extrabold text-purple-600">{history.length}</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 bg-white rounded-xl p-1 shadow-sm border border-gray-100 w-fit">
          <button
            onClick={() => setActiveTab("prizes")}
            className={`px-6 py-2.5 rounded-lg font-semibold transition-all cursor-pointer text-sm ${
              activeTab === "prizes"
                ? "bg-gradient-to-r from-[#D6006E] to-[#FF1493] text-white shadow-md"
                : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
            }`}
          >
            🎁 Prizes
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`px-6 py-2.5 rounded-lg font-semibold transition-all cursor-pointer text-sm ${
              activeTab === "history"
                ? "bg-gradient-to-r from-[#D6006E] to-[#FF1493] text-white shadow-md"
                : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
            }`}
          >
            📜 History
          </button>
        </div>

        {/* Prizes Tab */}
        {activeTab === "prizes" && (
          <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-5">
              <h2 className="text-xl font-bold text-gray-800">Manage Prizes</h2>
              <div className="flex gap-2">
                {prizes.length === 0 && (
                  <button
                    onClick={handleSeed}
                    className="px-4 py-2.5 bg-gradient-to-r from-[#7ED321] to-[#22c55e] text-white rounded-xl text-sm font-semibold transition-all cursor-pointer shadow-sm hover:shadow-md"
                  >
                    🌱 Load Defaults
                  </button>
                )}
                <button
                  onClick={() => { resetForm(); setShowForm(true); }}
                  className="px-4 py-2.5 bg-gradient-to-r from-[#D6006E] to-[#FF1493] text-white rounded-xl text-sm font-semibold transition-all cursor-pointer shadow-sm hover:shadow-md"
                >
                  ➕ Add Prize
                </button>
              </div>
            </div>

            {/* Probability info */}
            <div className="bg-gradient-to-r from-[#D6006E]/5 to-[#FF1493]/5 border border-[#D6006E]/15 rounded-2xl p-4 mb-6">
              <p className="text-[#D6006E]/80 text-sm">
                <strong>💡 Probability:</strong> Each prize has a weight. Win chance ={" "}
                <code className="bg-[#D6006E]/10 px-1.5 py-0.5 rounded text-[#D6006E]">
                  weight ÷ total × 100%
                </code>
                . A prize with weight 10 out of total 100 = 10% chance.
              </p>
            </div>

            {/* Prize Form */}
            {showForm && (
              <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 mb-6">
                <h3 className="text-lg font-bold text-gray-800 mb-5 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#D6006E] to-[#FF1493] flex items-center justify-center text-white text-sm">
                    {editingPrize ? "✏️" : "➕"}
                  </span>
                  {editingPrize ? "Edit Prize" : "New Prize"}
                </h3>
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-600 mb-1.5">
                        Prize Name <span className="text-[#D6006E]">*</span>
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                        placeholder="e.g., AEON Voucher RM50"
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D6006E]/30 focus:border-[#D6006E] outline-none transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-600 mb-1.5">
                        Description
                      </label>
                      <input
                        type="text"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Optional short description"
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D6006E]/30 focus:border-[#D6006E] outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-600 mb-1.5">
                        Probability Weight <span className="text-[#D6006E]">*</span>
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="0.1"
                        value={formData.probability}
                        onChange={(e) => setFormData({ ...formData, probability: e.target.value })}
                        required
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D6006E]/30 focus:border-[#D6006E] outline-none transition-all"
                      />
                      {totalProbability > 0 && (
                        <p className="text-xs text-gray-400 mt-1.5">
                          ≈{" "}
                          {(
                            (parseFloat(formData.probability || "0") /
                              (totalProbability -
                                (editingPrize?.probability || 0) +
                                parseFloat(formData.probability || "0"))) *
                            100
                          ).toFixed(1)}
                          % chance of winning
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-600 mb-1.5">
                        Icon
                      </label>
                      <div className="flex flex-wrap gap-1.5 p-2.5 border border-gray-200 rounded-xl max-h-24 overflow-y-auto">
                        {EMOJI_OPTIONS.map((emoji) => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => setFormData({ ...formData, emoji })}
                            className={`w-8 h-8 rounded-lg cursor-pointer text-lg flex items-center justify-center transition-all ${
                              formData.emoji === emoji
                                ? "bg-[#D6006E]/10 ring-2 ring-[#D6006E] scale-110"
                                : "hover:bg-gray-100"
                            }`}
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-600 mb-1.5">
                        Slice Color
                      </label>
                      <div className="flex flex-wrap gap-2 p-2.5 border border-gray-200 rounded-xl">
                        {COLOR_OPTIONS.map((color) => (
                          <button
                            key={color}
                            type="button"
                            onClick={() => setFormData({ ...formData, color })}
                            className={`w-8 h-8 rounded-full cursor-pointer transition-all ${
                              formData.color === color
                                ? "ring-2 ring-offset-2 ring-[#D6006E] scale-110"
                                : "hover:scale-110"
                            }`}
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.active}
                        onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                        className="w-4 h-4 rounded border-gray-300 text-[#D6006E] focus:ring-[#D6006E] accent-[#D6006E]"
                      />
                      <span className="text-sm font-medium text-gray-600">
                        Active (visible on wheel)
                      </span>
                    </label>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-gradient-to-r from-[#D6006E] to-[#FF1493] text-white rounded-xl font-semibold transition-all cursor-pointer shadow-sm hover:shadow-md"
                    >
                      {editingPrize ? "💾 Save Changes" : "➕ Add Prize"}
                    </button>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl font-semibold transition-all cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Prizes Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              {prizes.length === 0 ? (
                <div className="text-center py-20">
                  <div className="text-6xl mb-4">🎁</div>
                  <p className="text-gray-400 text-lg font-medium">No prizes yet</p>
                  <p className="text-gray-300 text-sm mt-1">
                    Add your first prize or load defaults to get started
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gradient-to-r from-[#D6006E]/5 to-[#FF1493]/5 border-b border-[#D6006E]/10">
                        <th className="text-left px-5 py-3.5 text-xs font-bold text-[#D6006E] uppercase tracking-wider">
                          Prize
                        </th>
                        <th className="text-left px-5 py-3.5 text-xs font-bold text-[#D6006E] uppercase tracking-wider">
                          Color
                        </th>
                        <th className="text-left px-5 py-3.5 text-xs font-bold text-[#D6006E] uppercase tracking-wider">
                          Weight
                        </th>
                        <th className="text-left px-5 py-3.5 text-xs font-bold text-[#D6006E] uppercase tracking-wider">
                          Win Chance
                        </th>
                        <th className="text-left px-5 py-3.5 text-xs font-bold text-[#D6006E] uppercase tracking-wider">
                          Status
                        </th>
                        <th className="text-right px-5 py-3.5 text-xs font-bold text-[#D6006E] uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {prizes.map((prize) => (
                        <tr
                          key={prize.id}
                          className={`hover:bg-[#D6006E]/[0.02] transition-colors ${!prize.active ? "opacity-40" : ""}`}
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <span className="text-2xl">{prize.emoji}</span>
                              <div>
                                <div className="font-semibold text-gray-800">{prize.name}</div>
                                {prize.description && (
                                  <div className="text-xs text-gray-400 mt-0.5">{prize.description}</div>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              <div
                                className="w-7 h-7 rounded-lg shadow-sm"
                                style={{ backgroundColor: prize.color }}
                              />
                              <span className="text-xs text-gray-400 font-mono">{prize.color}</span>
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <span className="font-mono text-sm font-bold text-gray-700 bg-gray-50 px-2.5 py-1 rounded-lg">
                              {prize.probability}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-24 bg-gray-100 rounded-full h-2.5 overflow-hidden">
                                <div
                                  className="h-full rounded-full transition-all"
                                  style={{
                                    width: `${totalProbability > 0 ? (prize.probability / totalProbability) * 100 : 0}%`,
                                    backgroundColor: prize.color,
                                  }}
                                />
                              </div>
                              <span className="text-sm font-semibold text-gray-600 min-w-[45px]">
                                {totalProbability > 0
                                  ? ((prize.probability / totalProbability) * 100).toFixed(1)
                                  : 0}
                                %
                              </span>
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <button
                              onClick={() => handleToggleActive(prize)}
                              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                                prize.active
                                  ? "bg-green-50 text-green-600 hover:bg-green-100 ring-1 ring-green-200"
                                  : "bg-gray-50 text-gray-400 hover:bg-gray-100 ring-1 ring-gray-200"
                              }`}
                            >
                              {prize.active ? "● Active" : "○ Inactive"}
                            </button>
                          </td>
                          <td className="px-5 py-4 text-right">
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => handleEdit(prize)}
                                className="px-3.5 py-1.5 bg-[#D6006E]/5 hover:bg-[#D6006E]/10 text-[#D6006E] rounded-lg text-sm font-medium transition-all cursor-pointer"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDelete(prize.id)}
                                className="px-3.5 py-1.5 bg-red-50 hover:bg-red-100 text-red-500 rounded-lg text-sm font-medium transition-all cursor-pointer"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* History Tab */}
        {activeTab === "history" && (
          <div>
            <h2 className="text-xl font-bold text-gray-800 mb-5">
              Spin History
            </h2>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              {history.length === 0 ? (
                <div className="text-center py-20">
                  <div className="text-6xl mb-4">📜</div>
                  <p className="text-gray-400 text-lg font-medium">No spins recorded yet</p>
                  <p className="text-gray-300 text-sm mt-1">
                    Spin history will appear here after visitors use the wheel
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gradient-to-r from-[#D6006E]/5 to-[#FF1493]/5 border-b border-[#D6006E]/10">
                        <th className="text-left px-5 py-3.5 text-xs font-bold text-[#D6006E] uppercase tracking-wider">
                          #
                        </th>
                        <th className="text-left px-5 py-3.5 text-xs font-bold text-[#D6006E] uppercase tracking-wider">
                          Customer Name
                        </th>
                        <th className="text-left px-5 py-3.5 text-xs font-bold text-[#D6006E] uppercase tracking-wider">
                          Prize Won
                        </th>
                        <th className="text-left px-5 py-3.5 text-xs font-bold text-[#D6006E] uppercase tracking-wider">
                          Date &amp; Time
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {history.map((record, index) => (
                        <tr key={record.id} className="hover:bg-[#D6006E]/[0.02] transition-colors">
                          <td className="px-5 py-3.5 text-sm text-gray-400 font-mono">
                            {index + 1}
                          </td>
                          <td className="px-5 py-3.5">
                            <span className="font-semibold text-gray-800">👤 {record.customerName}</span>
                          </td>
                          <td className="px-5 py-3.5">
                            <span className="font-medium text-gray-600">{record.prizeName}</span>
                          </td>
                          <td className="px-5 py-3.5 text-sm text-gray-400">
                            {new Date(record.spunAt).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
