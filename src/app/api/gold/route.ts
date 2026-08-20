import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { withEncryptedApi } from "@/lib/api-crypto";

// Current mock live prices
const LIVE_PRICES = {
  GOLD: { price: 7250, change: 1.2 },
  SILVER: { price: 92, change: -0.5 },
  PLATINUM: { price: 3150, change: 0.8 },
};

async function handleGet() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
    }

    const holdings = await prisma.goldHolding.findMany({
      where: { userId: session.userId },
      orderBy: { purchasedAt: "desc" },
    });

    // Group holdings by metal type
    const summary: Record<string, { totalGrams: number; totalCost: number; currentValue: number; currentPrice: number; change: number }> = {};

    for (const h of holdings) {
      const type = h.metalType;
      if (!summary[type]) {
        const liveData = LIVE_PRICES[type as keyof typeof LIVE_PRICES] || { price: 0, change: 0 };
        summary[type] = { totalGrams: 0, totalCost: 0, currentValue: 0, currentPrice: liveData.price, change: liveData.change };
      }
      summary[type].totalGrams += Number(h.grams);
      summary[type].totalCost += Number(h.totalCost);
      summary[type].currentValue = summary[type].totalGrams * summary[type].currentPrice;
    }

    const formatted = holdings.map((h) => ({
      id: h.id,
      metalType: h.metalType,
      grams: Number(h.grams),
      buyPrice: Number(h.buyPrice),
      totalCost: Number(h.totalCost),
      currentPrice: LIVE_PRICES[h.metalType as keyof typeof LIVE_PRICES]?.price || 0,
      currentValue: Number(h.grams) * (LIVE_PRICES[h.metalType as keyof typeof LIVE_PRICES]?.price || 0),
      referenceId: h.referenceId,
      purchasedAt: h.purchasedAt,
    }));

    return NextResponse.json({
      success: true,
      data: { holdings: formatted, summary, livePrices: LIVE_PRICES },
    });
  } catch (error) {
    console.error("Gold API error:", error);
    return NextResponse.json({ success: false, message: "Failed to fetch holdings" }, { status: 500 });
  }
}

export const GET = withEncryptedApi(handleGet);
