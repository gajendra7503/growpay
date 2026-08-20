import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { createSession } from "@/lib/session";
import { MOBILE_REGEX } from "@/lib/validators";
import { withEncryptedApi } from "@/lib/api-crypto";

async function handlePost(request: NextRequest) {
  try {
    const { phone, faceDescriptor } = await request.json();

    if (!phone || !MOBILE_REGEX.test(phone)) {
      return NextResponse.json(
        { success: false, message: "Mobile must be 10 digits starting with 6, 7, 8, or 9" },
        { status: 400 }
      );
    }

    if (!Array.isArray(faceDescriptor) || faceDescriptor.length !== 128 || faceDescriptor.some((value) => typeof value !== "number")) {
      return NextResponse.json(
        { success: false, message: "A valid face capture is required" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({ where: { phone } });

    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    if (!user.faceData) {
      await prisma.user.update({
        where: { id: user.id },
        data: { faceData: JSON.stringify(faceDescriptor) },
      });

      await createSession({ userId: user.id, phone: user.phone });

      return NextResponse.json({
        success: true,
        message: "Face ID created and login successful",
        data: {
          userId: user.id,
          name: user.name,
          faceIdCreated: true,
        },
      });
    }

    let savedDescriptor: unknown;
    try {
      savedDescriptor = JSON.parse(user.faceData);
    } catch {
      savedDescriptor = null;
    }

    if (!Array.isArray(savedDescriptor) || savedDescriptor.length !== 128) {
      await prisma.user.update({
        where: { id: user.id },
        data: { faceData: JSON.stringify(faceDescriptor) },
      });

      await createSession({ userId: user.id, phone: user.phone });

      return NextResponse.json({
        success: true,
        message: "Face ID updated and login successful",
        data: {
          userId: user.id,
          name: user.name,
          faceIdCreated: true,
        },
      });
    }

    const distance = Math.sqrt(
      faceDescriptor.reduce(
        (sum: number, value: number, index: number) => sum + (value - Number(savedDescriptor[index])) ** 2,
        0
      )
    );
    const isMatch = distance < 0.55;

    if (!isMatch) {
      return NextResponse.json(
        { success: false, message: "Face recognition failed. Please try again or use OTP." },
        { status: 401 }
      );
    }

    await createSession({ userId: user.id, phone: user.phone });

    return NextResponse.json({
      success: true,
      message: "Face login successful",
      data: {
        userId: user.id,
        name: user.name,
      },
    });
  } catch (error) {
    console.error("Face login error:", error);
    return NextResponse.json(
      { success: false, message: "Face recognition failed" },
      { status: 500 }
    );
  }
}

export const POST = withEncryptedApi(handlePost);
