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
    const riskLevel = searchParams.get("risk");

    const where: Record<string, unknown> = { isActive: true };
    if (category) where.category = category;
    if (riskLevel) where.riskLevel = riskLevel;

    const funds = await prisma.mutualFund.findMany({
      where,
      orderBy: { returnOneYear: "desc" },
    });

    const formatted = funds.map((f) => ({
      ...f,
      nav: Number(f.nav),
      returnOneYear: f.returnOneYear ? Number(f.returnOneYear) : null,
      returnThreeYear: f.returnThreeYear ? Number(f.returnThreeYear) : null,
      returnFiveYear: f.returnFiveYear ? Number(f.returnFiveYear) : null,
      minInvestment: Number(f.minInvestment),
    }));

    return NextResponse.json({ success: true, data: formatted });
  } catch (error) {
    console.error("Fetch mutual funds error:", error);
    return NextResponse.json({ success: false, message: "Failed to fetch funds" }, { status: 500 });
  }
}

export const GET = withEncryptedApi(handleGet);
