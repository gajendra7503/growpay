import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { withEncryptedApi } from "@/lib/api-crypto";

async function handleGet(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");

    const where: Record<string, unknown> = { isActive: true };
    if (category) where.category = category;

    const plans = await prisma.insurancePlan.findMany({
      where,
      orderBy: { premiumYearly: "asc" },
    });

    const formatted = plans.map((p) => ({
      ...p,
      coverAmount: Number(p.coverAmount),
      premiumMonthly: Number(p.premiumMonthly),
      premiumYearly: Number(p.premiumYearly),
      features: p.features ? p.features.split("|") : [],
    }));

    return NextResponse.json({ success: true, data: formatted });
  } catch (error) {
    console.error("Fetch insurance plans error:", error);
    return NextResponse.json({ success: false, message: "Failed to fetch plans" }, { status: 500 });
  }
}

export const GET = withEncryptedApi(handleGet);
