import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { getProfileCompletion } from "@/lib/utils";
import { NAME_REGEX, PAN_REGEX, EMAIL_REGEX, MOBILE_REGEX } from "@/lib/validators";
import { withEncryptedApi } from "@/lib/api-crypto";

async function handleGet() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        phone: true,
        name: true,
        email: true,
        pan: true,
        nomineeName: true,
        nomineePhone: true,
        nomineeRelation: true,
        upiId: true,
        balance: true,
        avatarUrl: true,
        isVerified: true,
        createdAt: true,
        faceData: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    const profileCompletion = getProfileCompletion(user);

    return NextResponse.json({
      success: true,
      data: {
        ...user,
        balance: Number(user.balance),
        hasFaceSetup: !!user.faceData,
        faceData: undefined,
        profileCompletion,
      },
    });
  } catch (error) {
    console.error("Get profile error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch profile" },
      { status: 500 }
    );
  }
}

export const GET = withEncryptedApi(handleGet);

async function handlePut(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 }
      );
    }

    const data = await request.json();
    const allowedFields = [
      "name", "email", "pan", "nomineeName", "nomineePhone",
      "nomineeRelation", "avatarUrl",
    ];

    const updateData: Record<string, string> = {};
    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        updateData[field] = data[field];
      }
    }

    if (data.faceDescriptor !== undefined) {
      if (!Array.isArray(data.faceDescriptor) || data.faceDescriptor.length !== 128 || data.faceDescriptor.some((value: unknown) => typeof value !== "number")) {
        return NextResponse.json(
          { success: false, message: "A valid face capture is required" },
          { status: 400 }
        );
      }
      updateData.faceData = JSON.stringify(data.faceDescriptor);
    }

    if (updateData.pan) {
      if (!PAN_REGEX.test(updateData.pan.toUpperCase())) {
        return NextResponse.json(
          { success: false, message: "Invalid PAN format (must be like ABCDE1234F)" },
          { status: 400 }
        );
      }
      updateData.pan = updateData.pan.toUpperCase();
    }

    if (updateData.name) {
      if (!NAME_REGEX.test(updateData.name.trim())) {
        return NextResponse.json(
          { success: false, message: "Name must contain only alphabets with single space between words" },
          { status: 400 }
        );
      }
      updateData.name = updateData.name.trim();
    }

    if (updateData.email) {
      if (!EMAIL_REGEX.test(updateData.email.trim())) {
        return NextResponse.json(
          { success: false, message: "Invalid email format" },
          { status: 400 }
        );
      }
      updateData.email = updateData.email.trim();
    }

    if (updateData.nomineeName) {
      if (!NAME_REGEX.test(updateData.nomineeName.trim())) {
        return NextResponse.json(
          { success: false, message: "Nominee name must contain only alphabets with single space between words" },
          { status: 400 }
        );
      }
      updateData.nomineeName = updateData.nomineeName.trim();
    }

    if (updateData.nomineePhone) {
      if (!MOBILE_REGEX.test(updateData.nomineePhone.trim())) {
        return NextResponse.json(
          { success: false, message: "Nominee phone must be 10 digits starting with 6, 7, 8, or 9" },
          { status: 400 }
        );
      }
    }

    const user = await prisma.user.update({
      where: { id: session.userId },
      data: updateData,
    });

    const profileCompletion = getProfileCompletion(user);

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully",
      data: {
        profileCompletion,
      },
    });
  } catch (error) {
    console.error("Update profile error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update profile" },
      { status: 500 }
    );
  }
}

export const PUT = withEncryptedApi(handlePut);
