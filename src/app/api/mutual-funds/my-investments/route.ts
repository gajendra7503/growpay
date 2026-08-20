import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { withEncryptedApi } from "@/lib/api-crypto";

async function handleGet() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
    }

    const investments = await prisma.investment.findMany({
      where: { userId: session.userId, status: "ACTIVE" },
      include: {
        fund: {
          select: { name: true, category: true, fundHouse: true, nav: true, riskLevel: true },
        },
      },
      orderBy: { investedAt: "desc" },
    });

    let totalInvested = 0;
    let totalCurrentValue = 0;

    const formatted = investments.map((inv) => {
      const currentNav = Number(inv.fund.nav);
      const currentValue = Number(inv.units) * currentNav;
      const invested = Number(inv.amount);
      const returns = currentValue - invested;
      const returnPct = ((returns / invested) * 100);

      totalInvested += invested;
      totalCurrentValue += currentValue;

      return {
        id: inv.id,
        fundName: inv.fund.name,
        fundHouse: inv.fund.fundHouse,
        category: inv.fund.category,
        riskLevel: inv.fund.riskLevel,
        invested,
        currentValue: Math.round(currentValue * 100) / 100,
        returns: Math.round(returns * 100) / 100,
        returnPct: Math.round(returnPct * 100) / 100,
        units: Number(inv.units),
        navAtPurchase: Number(inv.navAtPurchase),
        currentNav,
        sipEnabled: inv.sipEnabled,
        investedAt: inv.investedAt,
        referenceId: inv.referenceId,
      };
    });

    const totalReturns = totalCurrentValue - totalInvested;
    const totalReturnPct = totalInvested > 0 ? ((totalReturns / totalInvested) * 100) : 0;

    return NextResponse.json({
      success: true,
      data: {
        investments: formatted,
        summary: {
          totalInvested: Math.round(totalInvested * 100) / 100,
          totalCurrentValue: Math.round(totalCurrentValue * 100) / 100,
          totalReturns: Math.round(totalReturns * 100) / 100,
          totalReturnPct: Math.round(totalReturnPct * 100) / 100,
          count: formatted.length,
        },
      },
    });
  } catch (error) {
    console.error("My investments error:", error);
    return NextResponse.json({ success: false, message: "Failed to fetch investments" }, { status: 500 });
  }
}

export const GET = withEncryptedApi(handleGet);
