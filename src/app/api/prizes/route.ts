import { db } from "@/db";
import { prizes } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const allPrizes = await db
      .select()
      .from(prizes)
      .where(eq(prizes.active, true))
      .orderBy(prizes.id);
    return NextResponse.json(allPrizes);
  } catch (error) {
    console.error("Failed to fetch prizes:", error);
    return NextResponse.json(
      { error: "Failed to fetch prizes" },
      { status: 500 }
    );
  }
}
