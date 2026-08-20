import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { generateReferenceId } from "@/lib/utils";
import { PIN_REGEX } from "@/lib/validators";
import { withEncryptedApi } from "@/lib/api-crypto";

const LIVE_PRICES: Record<string, number> = { GOLD: 7250, SILVER: 92, PLATINUM: 3150 };

async function handlePost(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ success: false, message: "Auth required" }, { status: 401 });

    const { metalType, amount, upiPin } = await request.json();

    if (!metalType || !amount || !upiPin) {
      return NextResponse.json({ success: false, message: "Metal type, amount, and UPI PIN are required" }, { status: 400 });
    }
    if (!PIN_REGEX.test(upiPin)) {
      return NextResponse.json({ success: false, message: "UPI PIN must be 4-6 numeric digits" }, { status: 400 });
    }
    if (!LIVE_PRICES[metalType]) {
      return NextResponse.json({ success: false, message: "Invalid metal type" }, { status: 400 });
    }
    if (amount < 10) {
      return NextResponse.json({ success: false, message: "Minimum purchase is ₹10" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { id: session.userId } });
    if (!user) return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
    if (user.upiPin && user.upiPin !== upiPin) {
      return NextResponse.json({ success: false, message: "Invalid UPI PIN" }, { status: 401 });
    }
    if (Number(user.balance) < amount) {
      return NextResponse.json({ success: false, message: "Insufficient balance" }, { status: 400 });
    }

    const price = LIVE_PRICES[metalType];
    const grams = amount / price;
    const referenceId = generateReferenceId();

    const [holding] = await prisma.$transaction([
      prisma.goldHolding.create({
        data: { userId: user.id, metalType, grams, buyPrice: price, totalCost: amount, referenceId },
      }),
      prisma.transaction.create({
        data: { senderId: user.id, amount, type: "GOLD_PURCHASE", status: "SUCCESS", description: `${metalType} purchase - ${grams.toFixed(4)}g`, referenceId },
      }),
      prisma.user.update({ where: { id: user.id }, data: { balance: { decrement: amount } } }),
    ]);

    return NextResponse.json({
      success: true, message: "Purchase successful",
      data: { id: holding.id, metalType, grams: Number(holding.grams), amount, price, referenceId },
    });
  } catch (error) {
    console.error("Gold buy error:", error);
    return NextResponse.json({ success: false, message: "Purchase failed" }, { status: 500 });
  }
}

export const POST = withEncryptedApi(handlePost);
