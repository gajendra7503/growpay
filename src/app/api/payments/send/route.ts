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

    const { receiverUpiId, amount, description, upiPin } = await request.json();

    if (!receiverUpiId || !amount || !upiPin) {
      return NextResponse.json(
        { success: false, message: "Receiver UPI ID, amount, and UPI PIN are required" },
        { status: 400 }
      );
    }

    if (!PIN_REGEX.test(upiPin)) {
      return NextResponse.json(
        { success: false, message: "UPI PIN must be 4-6 numeric digits only" },
        { status: 400 }
      );
    }

    if (amount <= 0 || amount > 100000) {
      return NextResponse.json(
        { success: false, message: "Amount must be between ₹1 and ₹1,00,000" },
        { status: 400 }
      );
    }

    const sender = await prisma.user.findUnique({
      where: { id: session.userId },
    });

    if (!sender) {
      return NextResponse.json(
        { success: false, message: "Sender not found" },
        { status: 404 }
      );
    }

    // Mock UPI PIN verification
    if (sender.upiPin && sender.upiPin !== upiPin) {
      return NextResponse.json(
        { success: false, message: "Invalid UPI PIN" },
        { status: 401 }
      );
    }

    if (Number(sender.balance) < amount) {
      return NextResponse.json(
        { success: false, message: "Insufficient balance" },
        { status: 400 }
      );
    }

    const receiver = await prisma.user.findUnique({
      where: { upiId: receiverUpiId },
    });

    if (!receiver) {
      return NextResponse.json(
        { success: false, message: "Receiver UPI ID not found" },
        { status: 404 }
      );
    }

    if (receiver.id === sender.id) {
      return NextResponse.json(
        { success: false, message: "Cannot send money to yourself" },
        { status: 400 }
      );
    }

    // Process transaction
    const referenceId = generateReferenceId();

    const [transaction] = await prisma.$transaction([
      prisma.transaction.create({
        data: {
          senderId: sender.id,
          receiverId: receiver.id,
          amount,
          type: "SEND",
          status: "SUCCESS",
          description: description || `Sent to ${receiver.name || receiver.phone}`,
          referenceId,
        },
      }),
      prisma.user.update({
        where: { id: sender.id },
        data: { balance: { decrement: amount } },
      }),
      prisma.user.update({
        where: { id: receiver.id },
        data: { balance: { increment: amount } },
      }),
    ]);

    return NextResponse.json({
      success: true,
      message: "Payment successful",
      data: {
        transactionId: transaction.id,
        referenceId: transaction.referenceId,
        amount: Number(transaction.amount),
        receiverName: receiver.name || receiver.phone,
        status: transaction.status,
        timestamp: transaction.createdAt,
      },
    });
  } catch (error) {
    console.error("Send payment error:", error);
    return NextResponse.json(
      { success: false, message: "Payment failed" },
      { status: 500 }
    );
  }
}

export const POST = withEncryptedApi(handlePost);
