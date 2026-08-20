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
      return NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 }
      );
    }

    const { billerId, amount, accountNumber, upiPin } = await request.json();

    if (!billerId || !amount || !accountNumber || !upiPin) {
      return NextResponse.json(
        { success: false, message: "Biller, amount, account number, and UPI PIN are required" },
        { status: 400 }
      );
    }

    if (!PIN_REGEX.test(upiPin)) {
      return NextResponse.json(
        { success: false, message: "UPI PIN must be 4-6 numeric digits only" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    // Mock UPI PIN verification
    if (user.upiPin && user.upiPin !== upiPin) {
      return NextResponse.json(
        { success: false, message: "Invalid UPI PIN" },
        { status: 401 }
      );
    }

    if (Number(user.balance) < amount) {
      return NextResponse.json(
        { success: false, message: "Insufficient balance" },
        { status: 400 }
      );
    }

    const biller = await prisma.biller.findUnique({
      where: { id: billerId },
    });

    if (!biller) {
      return NextResponse.json(
        { success: false, message: "Biller not found" },
        { status: 404 }
      );
    }

    const referenceId = generateReferenceId();

    const [billPayment] = await prisma.$transaction([
      prisma.billPayment.create({
        data: {
          userId: user.id,
          billerId: biller.id,
          amount,
          accountNumber,
          status: "SUCCESS",
          referenceId,
        },
      }),
      prisma.transaction.create({
        data: {
          senderId: user.id,
          amount,
          type: "BILL_PAYMENT",
          status: "SUCCESS",
          description: `Bill payment - ${biller.name}`,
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
      message: "Bill paid successfully",
      data: {
        paymentId: billPayment.id,
        referenceId: billPayment.referenceId,
        billerName: biller.name,
        amount: Number(billPayment.amount),
        status: billPayment.status,
        paidAt: billPayment.paidAt,
      },
    });
  } catch (error) {
    console.error("Pay bill error:", error);
    return NextResponse.json(
      { success: false, message: "Bill payment failed" },
      { status: 500 }
    );
  }
}

export const POST = withEncryptedApi(handlePost);
