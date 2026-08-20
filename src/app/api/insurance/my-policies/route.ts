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

    const policies = await prisma.insurancePolicy.findMany({
      where: { userId: session.userId },
      include: {
        plan: {
          select: { name: true, category: true, provider: true, features: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const formatted = policies.map((p) => ({
      id: p.id,
      policyNumber: p.policyNumber,
      planName: p.plan.name,
      category: p.plan.category,
      provider: p.plan.provider,
      coverAmount: Number(p.coverAmount),
      premiumPaid: Number(p.premiumPaid),
      paymentMode: p.paymentMode,
      startDate: p.startDate,
      endDate: p.endDate,
      status: p.status,
      features: p.plan.features ? p.plan.features.split("|") : [],
      referenceId: p.referenceId,
      createdAt: p.createdAt,
    }));

    const summary = {
      totalPolicies: formatted.length,
      activePolicies: formatted.filter((p) => p.status === "ACTIVE").length,
      totalCover: formatted.filter((p) => p.status === "ACTIVE").reduce((sum, p) => sum + p.coverAmount, 0),
      totalPremiumPaid: formatted.reduce((sum, p) => sum + p.premiumPaid, 0),
    };

    return NextResponse.json({
      success: true,
      data: { policies: formatted, summary },
    });
  } catch (error) {
    console.error("My policies error:", error);
    return NextResponse.json({ success: false, message: "Failed to fetch policies" }, { status: 500 });
  }
}

export const GET = withEncryptedApi(handleGet);
