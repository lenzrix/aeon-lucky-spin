import { db } from "@/db";
import { prizes } from "@/db/schema";
import { NextResponse } from "next/server";

const defaultPrizes = [
  { name: "AEON Voucher RM50", emoji: "🎫", color: "#D6006E", probability: 3 },
  { name: "AEON Voucher RM20", emoji: "🎟️", color: "#FF6B35", probability: 8 },
  { name: "Shopping Bag", emoji: "🛍️", color: "#F5A623", probability: 15 },
  { name: "20% Off Coupon", emoji: "✂️", color: "#7ED321", probability: 18 },
  { name: "Free Beverage", emoji: "🧃", color: "#4A90D9", probability: 12 },
  { name: "Try Again", emoji: "🔄", color: "#9B59B6", probability: 25 },
  { name: "AEON Tote Bag", emoji: "👜", color: "#E91E8C", probability: 10 },
  { name: "Mystery Gift", emoji: "🎁", color: "#00B4D8", probability: 9 },
];

export async function POST() {
  try {
    const existing = await db.select().from(prizes);
    if (existing.length > 0) {
      return NextResponse.json(
        { message: "Prizes already exist", count: existing.length },
        { status: 200 }
      );
    }

    const inserted = await db.insert(prizes).values(defaultPrizes).returning();
    return NextResponse.json(
      { message: "Seeded successfully", prizes: inserted },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to seed:", error);
    return NextResponse.json({ error: "Failed to seed" }, { status: 500 });
  }
}
