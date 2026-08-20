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

    const { planId, paymentMode, upiPin } = await request.json();

    if (!planId || !paymentMode || !upiPin) {
      return NextResponse.json({ success: false, message: "Plan, payment mode, and UPI PIN are required" }, { status: 400 });
    }

    if (!PIN_REGEX.test(upiPin)) {
      return NextResponse.json({ success: false, message: "UPI PIN must be 4-6 numeric digits" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { id: session.userId } });
    if (!user) return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });

    if (user.upiPin && user.upiPin !== upiPin) {
      return NextResponse.json({ success: false, message: "Invalid UPI PIN" }, { status: 401 });
    }

    const plan = await prisma.insurancePlan.findUnique({ where: { id: planId } });
    if (!plan) return NextResponse.json({ success: false, message: "Plan not found" }, { status: 404 });

    const premiumAmount = paymentMode === "MONTHLY" ? Number(plan.premiumMonthly) : Number(plan.premiumYearly);

    if (Number(user.balance) < premiumAmount) {
      return NextResponse.json({ success: false, message: "Insufficient balance" }, { status: 400 });
    }

    const referenceId = generateReferenceId();
    const policyNumber = `GP-${plan.category.substring(0, 3)}-${Date.now().toString(36).toUpperCase()}`;
    const startDate = new Date();
    const endDate = new Date();
    endDate.setFullYear(endDate.getFullYear() + plan.tenure);

    const [policy] = await prisma.$transaction([
      prisma.insurancePolicy.create({
        data: {
          userId: user.id,
          planId: plan.id,
          policyNumber,
          premiumPaid: premiumAmount,
          coverAmount: plan.coverAmount,
          startDate,
          endDate,
          status: "ACTIVE",
          paymentMode,
          referenceId,
        },
      }),
      prisma.transaction.create({
        data: {
          senderId: user.id,
          amount: premiumAmount,
          type: "INSURANCE",
          status: "SUCCESS",
          description: `Insurance - ${plan.name}`,
          referenceId,
        },
      }),
      prisma.user.update({
        where: { id: user.id },
        data: { balance: { decrement: premiumAmount } },
      }),
    ]);

    return NextResponse.json({
      success: true,
      message: "Policy purchased successfully",
      data: {
        policyId: policy.id,
        policyNumber: policy.policyNumber,
        planName: plan.name,
        coverAmount: Number(plan.coverAmount),
        premiumPaid: premiumAmount,
        startDate: policy.startDate,
        endDate: policy.endDate,
        referenceId,
      },
    });
  } catch (error) {
    console.error("Buy insurance error:", error);
    return NextResponse.json({ success: false, message: "Failed to purchase policy" }, { status: 500 });
  }
}

export const POST = withEncryptedApi(handlePost);
