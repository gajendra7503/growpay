import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { generateOtp } from "@/lib/utils";
import { MOBILE_REGEX } from "@/lib/validators";
import { withEncryptedApi } from "@/lib/api-crypto";

async function handlePost(request: NextRequest) {
  try {
    const { phone, purpose = "login" } = await request.json();

    if (!phone || !MOBILE_REGEX.test(phone)) {
      return NextResponse.json(
        { success: false, message: "Mobile must be 10 digits starting with 6, 7, 8, or 9" },
        { status: 400 }
      );
    }

    // Generate 6-digit OTP
    const code = generateOtp();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { phone },
    });

    // Invalidate previous unused OTPs for this phone
    await prisma.otp.updateMany({
      where: { phone, isUsed: false },
      data: { isUsed: true },
    });

    // Save OTP to database
    const otp = await prisma.otp.create({
      data: {
        phone,
        code,
        purpose,
        userId: existingUser?.id || null,
        expiresAt,
      },
    });

    return NextResponse.json({
      success: true,
      message: "OTP sent successfully",
      data: {
        otpId: otp.id,
        otp: code, // Returning OTP in response for mock purposes
        expiresAt: otp.expiresAt,
        isNewUser: !existingUser,
      },
    });
  } catch (error) {
    console.error("Send OTP error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to send OTP" },
      { status: 500 }
    );
  }
}

export const POST = withEncryptedApi(handlePost);
