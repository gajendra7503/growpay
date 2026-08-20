import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { createSession } from "@/lib/session";
import { generateUpiId } from "@/lib/utils";
import { MOBILE_REGEX, OTP_REGEX } from "@/lib/validators";
import { withEncryptedApi } from "@/lib/api-crypto";

async function handlePost(request: NextRequest) {
  try {
    const { phone, code, purpose = "login" } = await request.json();

    if (!phone || !MOBILE_REGEX.test(phone)) {
      return NextResponse.json(
        { success: false, message: "Mobile must be 10 digits starting with 6, 7, 8, or 9" },
        { status: 400 }
      );
    }

    if (!code || !OTP_REGEX.test(code)) {
      return NextResponse.json(
        { success: false, message: "OTP must be exactly 6 numeric digits" },
        { status: 400 }
      );
    }

    // Find the latest valid OTP
    const otp = await prisma.otp.findFirst({
      where: {
        phone,
        code,
        purpose,
        isUsed: false,
        expiresAt: { gte: new Date() },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!otp) {
      return NextResponse.json(
        { success: false, message: "Invalid or expired OTP" },
        { status: 400 }
      );
    }

    // Mark OTP as used
    await prisma.otp.update({
      where: { id: otp.id },
      data: { isUsed: true },
    });

    // Find or create user
    let user = await prisma.user.findUnique({ where: { phone } });
    let isNewUser = false;

    if (!user) {
      isNewUser = true;
      user = await prisma.user.create({
        data: {
          phone,
          upiId: generateUpiId(phone),
          balance: 10000.00,
        },
      });
    }

    // Create session
    await createSession({ userId: user.id, phone: user.phone });

    return NextResponse.json({
      success: true,
      message: isNewUser ? "Account created successfully" : "Login successful",
      data: {
        userId: user.id,
        isNewUser,
        isProfileComplete: !!(user.name && user.email && user.pan && user.nomineeName),
      },
    });
  } catch (error) {
    console.error("Verify OTP error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to verify OTP" },
      { status: 500 }
    );
  }
}

export const POST = withEncryptedApi(handlePost);
