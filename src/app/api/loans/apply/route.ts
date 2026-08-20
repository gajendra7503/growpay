import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { generateReferenceId } from "@/lib/utils";
import { withEncryptedApi } from "@/lib/api-crypto";

const RATES: Record<string, number> = { PERSONAL: 10.5, GOLD: 7.5, MUTUAL_FUND: 9.0 };

async function handlePost(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ success: false, message: "Auth required" }, { status: 401 });

    const { loanType, amount, tenure } = await request.json();

    if (!loanType || !amount || !tenure) {
      return NextResponse.json({ success: false, message: "Loan type, amount, and tenure are required" }, { status: 400 });
    }
    if (amount < 10000) {
      return NextResponse.json({ success: false, message: "Minimum loan amount is ₹10,000" }, { status: 400 });
    }

    const rate = RATES[loanType] || 10.5;
    const monthlyRate = rate / 12 / 100;
    const emiAmount = Math.round((amount * monthlyRate * Math.pow(1 + monthlyRate, tenure)) / (Math.pow(1 + monthlyRate, tenure) - 1));
    const referenceId = generateReferenceId();

    const application = await prisma.loanApplication.create({
      data: {
        userId: session.userId,
        loanType,
        amount,
        tenure,
        interestRate: rate,
        emiAmount,
        status: "PENDING",
        referenceId,
      },
    });

    return NextResponse.json({
      success: true, message: "Loan application submitted",
      data: {
        id: application.id, loanType, amount: Number(application.amount),
        tenure, interestRate: rate, emiAmount, status: "PENDING", referenceId,
      },
    });
  } catch (error) {
    console.error("Loan apply error:", error);
    return NextResponse.json({ success: false, message: "Application failed" }, { status: 500 });
  }
}

export const POST = withEncryptedApi(handlePost);
