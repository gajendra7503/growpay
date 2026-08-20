import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { withEncryptedApi } from "@/lib/api-crypto";

async function handleGet(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");

    const where: Record<string, unknown> = { isActive: true };
    if (category) {
      where.category = category;
    }

    const billers = await prisma.biller.findMany({
      where,
      orderBy: { name: "asc" },
    });

    return NextResponse.json({
      success: true,
      data: billers,
    });
  } catch (error) {
    console.error("Fetch billers error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch billers" },
      { status: 500 }
    );
  }
}

export const GET = withEncryptedApi(handleGet);
