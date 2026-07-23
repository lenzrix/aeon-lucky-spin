import { db } from "@/db";
import { spinResults } from "@/db/schema";
import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const history = await db
      .select()
      .from(spinResults)
      .orderBy(desc(spinResults.spunAt))
      .limit(50);

    return NextResponse.json(history);
  } catch (error) {
    console.error("Failed to fetch history:", error);
    return NextResponse.json(
      { error: "Failed to fetch history" },
      { status: 500 }
    );
  }
}
