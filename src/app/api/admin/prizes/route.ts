import { db } from "@/db";
import { prizes } from "@/db/schema";
import { NextRequest, NextResponse } from "next/server";
import { asc } from "drizzle-orm";

export async function GET() {
  try {
    const allPrizes = await db.select().from(prizes).orderBy(asc(prizes.id));
    return NextResponse.json(allPrizes);
  } catch (error) {
    console.error("Failed to fetch prizes:", error);
    return NextResponse.json(
      { error: "Failed to fetch prizes" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, emoji, color, probability, active } = body;

    if (!name || probability === undefined) {
      return NextResponse.json(
        { error: "Name and probability are required" },
        { status: 400 }
      );
    }

    const newPrize = await db
      .insert(prizes)
      .values({
        name,
        description: description || "",
        emoji: emoji || "🎁",
        color: color || "#6366f1",
        probability: parseFloat(probability),
        active: active !== undefined ? active : true,
      })
      .returning();

    return NextResponse.json(newPrize[0], { status: 201 });
  } catch (error) {
    console.error("Failed to create prize:", error);
    return NextResponse.json(
      { error: "Failed to create prize" },
      { status: 500 }
    );
  }
}
