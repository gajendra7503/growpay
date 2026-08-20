export function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function generateReferenceId(): string {
  const prefix = "GP";
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}${timestamp}${random}`;
}

export function generateUpiId(phone: string): string {
  return `${phone}@growpay`;
}

export function formatCurrency(amount: number | string): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(num);
}

export function getProfileCompletion(user: {
  name?: string | null;
  email?: string | null;
  pan?: string | null;
  phone?: string | null;
  nomineeName?: string | null;
  nomineePhone?: string | null;
  nomineeRelation?: string | null;
  upiPin?: string | null;
}): { percentage: number; missing: string[] } {
  const fields = [
    { key: "name", label: "Full Name" },
    { key: "email", label: "Email Address" },
    { key: "pan", label: "PAN Number" },
    { key: "phone", label: "Phone Number" },
    { key: "nomineeName", label: "Nominee Name" },
    { key: "nomineePhone", label: "Nominee Phone" },
    { key: "nomineeRelation", label: "Nominee Relation" },
    { key: "upiPin", label: "UPI PIN" },
  ];

  const missing: string[] = [];
  let filled = 0;

  for (const field of fields) {
    if (user[field.key as keyof typeof user]) {
      filled++;
    } else {
      missing.push(field.label);
    }
  }

  return {
    percentage: Math.round((filled / fields.length) * 100),
    missing,
  };
}

export function maskPhone(phone: string): string {
  if (phone.length < 4) return phone;
  return `****${phone.slice(-4)}`;
}

export function maskPan(pan: string): string {
  if (pan.length < 4) return pan;
  return `${pan.slice(0, 2)}****${pan.slice(-2)}`;
}
