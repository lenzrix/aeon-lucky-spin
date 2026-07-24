import { db } from "@/db";
import { prizes, spinResults } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const customerName = body.customerName?.trim();

    if (!customerName) {
      return NextResponse.json(
        { error: "Customer name is required" },
        { status: 400 }
      );
    }

    const activePrizes = await db
      .select()
      .from(prizes)
      .where(eq(prizes.active, true))
      .orderBy(prizes.id);

    if (activePrizes.length === 0) {
      return NextResponse.json(
        { error: "No prizes available" },
        { status: 400 }
      );
    }

    // Weighted random selection
    const totalWeight = activePrizes.reduce((sum, p) => sum + p.probability, 0);
    let random = Math.random() * totalWeight;

    let selectedPrize = activePrizes[0];
    for (const prize of activePrizes) {
      random -= prize.probability;
      if (random <= 0) {
        selectedPrize = prize;
        break;
      }
    }

    // Find the index in the active prizes array
    const prizeIndex = activePrizes.findIndex((p) => p.id === selectedPrize.id);

    // Record the spin result with customer name
    await db.insert(spinResults).values({
      customerName,
      prizeId: selectedPrize.id,
      prizeName: selectedPrize.name,
    });

    return NextResponse.json({
      prize: selectedPrize,
      prizeIndex,
      totalPrizes: activePrizes.length,
    });
  } catch (error) {
    console.error("Failed to spin:", error);
    return NextResponse.json({ error: "Failed to spin" }, { status: 500 });
  }
}
