import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { withEncryptedApi } from "@/lib/api-crypto";

async function handleGet() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ success: false, message: "Auth required" }, { status: 401 });

    const applications = await prisma.loanApplication.findMany({
      where: { userId: session.userId },
      orderBy: { appliedAt: "desc" },
    });

    const formatted = applications.map((l) => ({
      id: l.id,
      loanType: l.loanType,
      amount: Number(l.amount),
      tenure: l.tenure,
      interestRate: Number(l.interestRate),
      emiAmount: Number(l.emiAmount),
      status: l.status,
      referenceId: l.referenceId,
      appliedAt: l.appliedAt,
      approvedAt: l.approvedAt,
    }));

    const summary = {
      total: formatted.length,
      active: formatted.filter((l) => l.status === "DISBURSED" || l.status === "APPROVED").length,
      totalDisbursed: formatted.filter((l) => l.status === "DISBURSED").reduce((s, l) => s + l.amount, 0),
      totalEmi: formatted.filter((l) => l.status === "DISBURSED").reduce((s, l) => s + l.emiAmount, 0),
    };

    // Mock credit score
    const creditScore = { score: 742, rating: "Excellent", lastUpdated: "Aug 2026", provider: "CIBIL" };

    return NextResponse.json({ success: true, data: { applications: formatted, summary, creditScore } });
  } catch (error) {
    console.error("Loans API error:", error);
    return NextResponse.json({ success: false, message: "Failed to fetch loans" }, { status: 500 });
  }
}

export const GET = withEncryptedApi(handleGet);
