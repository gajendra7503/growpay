// ===== VALIDATION RULES =====

// Name: Only alphabets with single space between words (no leading/trailing spaces, no double spaces)
export const NAME_REGEX = /^[A-Za-z]+( [A-Za-z]+)*$/;

// PAN: 5 uppercase letters + 4 digits + 1 uppercase letter (e.g. ABCDE1234F)
export const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

// Mobile: Exactly 10 digits, must start with 6, 7, 8, or 9
export const MOBILE_REGEX = /^[6-9][0-9]{9}$/;

// OTP/PIN: Only numeric digits (4-6 digits)
export const OTP_REGEX = /^[0-9]{6}$/;
export const PIN_REGEX = /^[0-9]{4,6}$/;

// Email: Standard email regex
export const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// ===== VALIDATION FUNCTIONS =====

export function validateName(name: string): string | null {
  if (!name || name.trim().length === 0) return "Name is required";
  if (!NAME_REGEX.test(name.trim())) {
    return "Name must contain only alphabets with single space between words";
  }
  if (name.trim().length < 2) return "Name must be at least 2 characters";
  if (name.trim().length > 100) return "Name must be less than 100 characters";
  return null;
}

export function validatePan(pan: string): string | null {
  if (!pan || pan.trim().length === 0) return "PAN is required";
  if (!PAN_REGEX.test(pan.trim().toUpperCase())) {
    return "Invalid PAN format (must be like ABCDE1234F)";
  }
  return null;
}

export function validateMobile(phone: string): string | null {
  if (!phone || phone.trim().length === 0) return "Mobile number is required";
  if (!MOBILE_REGEX.test(phone.trim())) {
    return "Mobile must be 10 digits starting with 6, 7, 8, or 9";
  }
  return null;
}

export function validateOtp(otp: string): string | null {
  if (!otp || otp.trim().length === 0) return "OTP is required";
  if (!OTP_REGEX.test(otp.trim())) {
    return "OTP must be exactly 6 numeric digits";
  }
  return null;
}

export function validatePin(pin: string): string | null {
  if (!pin || pin.trim().length === 0) return "UPI PIN is required";
  if (!PIN_REGEX.test(pin.trim())) {
    return "UPI PIN must be 4-6 numeric digits only";
  }
  return null;
}

export function validateEmail(email: string): string | null {
  if (!email || email.trim().length === 0) return "Email is required";
  if (!EMAIL_REGEX.test(email.trim())) {
    return "Invalid email format";
  }
  return null;
}

// ===== INPUT FILTER FUNCTIONS (for onChange handlers) =====

// Allow only alphabets and single space (no consecutive spaces)
export function filterNameInput(value: string): string {
  return value
    .replace(/[^A-Za-z ]/g, "")    // Remove non-alpha & non-space
    .replace(/  +/g, " ")           // Collapse multiple spaces to single
    .replace(/^ /, "");             // No leading space
}

// Allow only digits, max 10, must start with 6-9
export function filterMobileInput(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 0) return "";
  // First digit must be 6-9
  if (!/^[6-9]/.test(digits)) return "";
  return digits.slice(0, 10);
}

// Allow only digits for OTP
export function filterOtpInput(value: string): string {
  return value.replace(/\D/g, "").slice(0, 6);
}

// Allow only digits for PIN
export function filterPinInput(value: string): string {
  return value.replace(/\D/g, "").slice(0, 6);
}

// Allow only uppercase alphanumeric for PAN
export function filterPanInput(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
}
