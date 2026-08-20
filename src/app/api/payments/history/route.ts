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
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const type = searchParams.get("type"); // SEND, RECEIVE, BILL_PAYMENT

    const where: Record<string, unknown> = {
      OR: [
        { senderId: session.userId },
        { receiverId: session.userId },
      ],
    };

    if (type) {
      where.type = type;
    }

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        include: {
          sender: { select: { name: true, phone: true, upiId: true } },
          receiver: { select: { name: true, phone: true, upiId: true } },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.transaction.count({ where }),
    ]);

    const formattedTransactions = transactions.map((tx) => ({
      id: tx.id,
      amount: Number(tx.amount),
      type: tx.senderId === session.userId ? tx.type : "RECEIVE",
      status: tx.status,
      description: tx.description,
      referenceId: tx.referenceId,
      counterparty: tx.senderId === session.userId
        ? tx.receiver?.name || tx.receiver?.phone || "Bill Payment"
        : tx.sender?.name || tx.sender?.phone || "Unknown",
      isDebit: tx.senderId === session.userId,
      createdAt: tx.createdAt,
    }));

    return NextResponse.json({
      success: true,
      data: {
        transactions: formattedTransactions,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Transaction history error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch transaction history" },
      { status: 500 }
    );
  }
}

export const GET = withEncryptedApi(handleGet);
