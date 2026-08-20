import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { generateReferenceId } from "@/lib/utils";
import { PIN_REGEX } from "@/lib/validators";
import { withEncryptedApi } from "@/lib/api-crypto";

async function handlePost(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ success: false, message: "Auth required" }, { status: 401 });

    const { bookingType, providerName, fromLocation, toLocation, travelDate, passengers, amount, upiPin } = await request.json();

    if (!bookingType || !providerName || !fromLocation || !travelDate || !amount || !upiPin) {
      return NextResponse.json({ success: false, message: "All booking details are required" }, { status: 400 });
    }
    if (!PIN_REGEX.test(upiPin)) {
      return NextResponse.json({ success: false, message: "UPI PIN must be 4-6 numeric digits" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { id: session.userId } });
    if (!user) return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
    if (user.upiPin && user.upiPin !== upiPin) {
      return NextResponse.json({ success: false, message: "Invalid UPI PIN" }, { status: 401 });
    }
    if (Number(user.balance) < amount) {
      return NextResponse.json({ success: false, message: "Insufficient balance" }, { status: 400 });
    }

    const referenceId = generateReferenceId();

    const [booking] = await prisma.$transaction([
      prisma.travelBooking.create({
        data: {
          userId: user.id, bookingType, providerName, fromLocation,
          toLocation: toLocation || null,
          travelDate: new Date(travelDate), passengers: passengers || 1,
          amount, status: "CONFIRMED", referenceId,
        },
      }),
      prisma.transaction.create({
        data: { senderId: user.id, amount, type: "TRAVEL", status: "SUCCESS", description: `${bookingType} - ${providerName}`, referenceId },
      }),
      prisma.user.update({ where: { id: user.id }, data: { balance: { decrement: amount } } }),
    ]);

    return NextResponse.json({
      success: true, message: "Booking confirmed!",
      data: { id: booking.id, bookingType, providerName, amount, status: "CONFIRMED", referenceId },
    });
  } catch (error) {
    console.error("Travel book error:", error);
    return NextResponse.json({ success: false, message: "Booking failed" }, { status: 500 });
  }
}

export const POST = withEncryptedApi(handlePost);
