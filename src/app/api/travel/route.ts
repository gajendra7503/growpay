import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { withEncryptedApi } from "@/lib/api-crypto";

async function handleGet() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ success: false, message: "Auth required" }, { status: 401 });

    const bookings = await prisma.travelBooking.findMany({
      where: { userId: session.userId },
      orderBy: { bookedAt: "desc" },
    });

    const formatted = bookings.map((b) => ({
      id: b.id,
      bookingType: b.bookingType,
      providerName: b.providerName,
      fromLocation: b.fromLocation,
      toLocation: b.toLocation,
      travelDate: b.travelDate,
      passengers: b.passengers,
      amount: Number(b.amount),
      status: b.status,
      referenceId: b.referenceId,
      bookedAt: b.bookedAt,
    }));

    return NextResponse.json({ success: true, data: formatted });
  } catch (error) {
    console.error("Travel API error:", error);
    return NextResponse.json({ success: false, message: "Failed to fetch bookings" }, { status: 500 });
  }
}

export const GET = withEncryptedApi(handleGet);
