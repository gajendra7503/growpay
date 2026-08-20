import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { NAME_REGEX, PAN_REGEX, EMAIL_REGEX, MOBILE_REGEX } from "@/lib/validators";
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

    const { name, email, pan, nomineeName, nomineePhone, nomineeRelation } =
      await request.json();

    if (!name || !email || !pan) {
      return NextResponse.json(
        { success: false, message: "Name, email, and PAN are required" },
        { status: 400 }
      );
    }

    // Validate Name: only alphabets with single space between words
    if (!NAME_REGEX.test(name.trim())) {
      return NextResponse.json(
        { success: false, message: "Name must contain only alphabets with single space between words" },
        { status: 400 }
      );
    }

    // Validate Email
    if (!EMAIL_REGEX.test(email.trim())) {
      return NextResponse.json(
        { success: false, message: "Invalid email format" },
        { status: 400 }
      );
    }

    // Validate PAN format (ABCDE1234F)
    if (!PAN_REGEX.test(pan.trim().toUpperCase())) {
      return NextResponse.json(
        { success: false, message: "Invalid PAN format (must be like ABCDE1234F)" },
        { status: 400 }
      );
    }

    // Validate nominee fields if provided
    if (nomineeName && !NAME_REGEX.test(nomineeName.trim())) {
      return NextResponse.json(
        { success: false, message: "Nominee name must contain only alphabets with single space between words" },
        { status: 400 }
      );
    }

    if (nomineePhone && !MOBILE_REGEX.test(nomineePhone.trim())) {
      return NextResponse.json(
        { success: false, message: "Nominee phone must be 10 digits starting with 6, 7, 8, or 9" },
        { status: 400 }
      );
    }

    const user = await prisma.user.update({
      where: { id: session.userId },
      data: {
        name,
        email,
        pan: pan.toUpperCase(),
        nomineeName: nomineeName || null,
        nomineePhone: nomineePhone || null,
        nomineeRelation: nomineeRelation || null,
        isVerified: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully",
      data: {
        userId: user.id,
        name: user.name,
        email: user.email,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update profile" },
      { status: 500 }
    );
  }
}

export const POST = withEncryptedApi(handlePost);
