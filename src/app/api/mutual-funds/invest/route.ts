import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { generateReferenceId } from "@/lib/utils";
import { PIN_REGEX } from "@/lib/validators";
import { withEncryptedApi } from "@/lib/api-crypto";

async function handlePost(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
    }

    const { fundId, amount, sipEnabled, upiPin } = await request.json();

    if (!fundId || !amount || !upiPin) {
      return NextResponse.json({ success: false, message: "Fund, amount, and UPI PIN are required" }, { status: 400 });
    }

    if (!PIN_REGEX.test(upiPin)) {
      return NextResponse.json({ success: false, message: "UPI PIN must be 4-6 numeric digits" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { id: session.userId } });
    if (!user) return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });

    if (user.upiPin && user.upiPin !== upiPin) {
      return NextResponse.json({ success: false, message: "Invalid UPI PIN" }, { status: 401 });
    }

    const fund = await prisma.mutualFund.findUnique({ where: { id: fundId } });
    if (!fund) return NextResponse.json({ success: false, message: "Fund not found" }, { status: 404 });

    if (amount < Number(fund.minInvestment)) {
      return NextResponse.json({ success: false, message: `Minimum investment is ₹${fund.minInvestment}` }, { status: 400 });
    }

    if (Number(user.balance) < amount) {
      return NextResponse.json({ success: false, message: "Insufficient balance" }, { status: 400 });
    }

    const units = amount / Number(fund.nav);
    const referenceId = generateReferenceId();

    const [investment] = await prisma.$transaction([
      prisma.investment.create({
        data: {
          userId: user.id,
          fundId: fund.id,
          amount,
          units,
          navAtPurchase: fund.nav,
          currentValue: amount,
          sipEnabled: sipEnabled || false,
          referenceId,
        },
      }),
      prisma.transaction.create({
        data: {
          senderId: user.id,
          amount,
          type: "INVESTMENT",
          status: "SUCCESS",
          description: `Investment - ${fund.name}`,
          referenceId,
        },
      }),
      prisma.user.update({
        where: { id: user.id },
        data: { balance: { decrement: amount } },
      }),
    ]);

    return NextResponse.json({
      success: true,
      message: "Investment successful",
      data: {
        investmentId: investment.id,
        fundName: fund.name,
        amount: Number(investment.amount),
        units: Number(investment.units),
        nav: Number(fund.nav),
        referenceId,
      },
    });
  } catch (error) {
    console.error("Invest error:", error);
    return NextResponse.json({ success: false, message: "Investment failed" }, { status: 500 });
  }
}

export const POST = withEncryptedApi(handlePost);
