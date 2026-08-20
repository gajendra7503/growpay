"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  validateName, validateEmail, validatePan, validateMobile,
  filterNameInput, filterMobileInput, filterPanInput,
} from "@/lib/validators";
import FieldError from "@/components/FieldError";

export default function SignupPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    name: "",
    email: "",
    pan: "",
    nomineeName: "",
    nomineePhone: "",
    nomineeRelation: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    // Clear field error on change
    setFieldErrors((prev) => ({ ...prev, [e.target.name]: "" }));
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    const nameErr = validateName(form.name);
    if (nameErr) errors.name = nameErr;

    const emailErr = validateEmail(form.email);
    if (emailErr) errors.email = emailErr;

    const panErr = validatePan(form.pan);
    if (panErr) errors.pan = panErr;

    // Nominee fields are optional, but if filled, validate them
    if (form.nomineeName) {
      const nomineeNameErr = validateName(form.nomineeName);
      if (nomineeNameErr) errors.nomineeName = nomineeNameErr;
    }

    if (form.nomineePhone) {
      const nomineePhoneErr = validateMobile(form.nomineePhone);
      if (nomineePhoneErr) errors.nomineePhone = nomineePhoneErr;
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!validateForm()) return;

    setLoading(true);

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (data.success) {
        router.push("/dashboard");
      } else {
        setError(data.message);
      }
    } catch {
      setError("Failed to save profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = () => {
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-in">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-white">Complete Your Profile</h1>
          <p className="text-gray-400 mt-2">Fill in your details to get started</p>
        </div>

        <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-6 space-y-4">
          {/* Required Fields */}
          <div>
            <label className="block text-sm text-gray-400 mb-1">Full Name *</label>
            <input
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={form.name}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, name: filterNameInput(e.target.value) }));
                setFieldErrors((prev) => ({ ...prev, name: "" }));
              }}
              onBlur={() => { if (form.name) { const err = validateName(form.name); if (err) setFieldErrors((p) => ({...p, name: err})); } }}
              className={fieldErrors.name ? "!border-red-500" : ""}
              required
            />
            {fieldErrors.name && <FieldError message={fieldErrors.name} />}
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Email *</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, email: e.target.value.trim() }));
                setFieldErrors((prev) => ({ ...prev, email: "" }));
              }}
              onBlur={() => { if (form.email) { const err = validateEmail(form.email); if (err) setFieldErrors((p) => ({...p, email: err})); } }}
              className={fieldErrors.email ? "!border-red-500" : ""}
              required
            />
            {fieldErrors.email && <FieldError message={fieldErrors.email} />}
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">PAN Number *</label>
            <input
              type="text"
              name="pan"
              placeholder="ABCDE1234F"
              value={form.pan}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, pan: filterPanInput(e.target.value) }));
                setFieldErrors((prev) => ({ ...prev, pan: "" }));
              }}
              onBlur={() => { if (form.pan) { const err = validatePan(form.pan); if (err) setFieldErrors((p) => ({...p, pan: err})); } }}
              className={fieldErrors.pan ? "!border-red-500" : ""}
              maxLength={10}
              required
            />
            {fieldErrors.pan && <FieldError message={fieldErrors.pan} />}
          </div>

          {/* Nominee Section - Optional */}
          <div className="border-t border-white/10 pt-4 mt-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-white">Nominee Details</h3>
              <span className="text-xs text-gray-500">(Optional - can add later)</span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Nominee Name</label>
                <input
                  type="text"
                  name="nomineeName"
                  placeholder="Nominee full name"
                  value={form.nomineeName}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, nomineeName: filterNameInput(e.target.value) }));
                    setFieldErrors((prev) => ({ ...prev, nomineeName: "" }));
                  }}
                  onBlur={() => { if (form.nomineeName) { const err = validateName(form.nomineeName); if (err) setFieldErrors((p) => ({...p, nomineeName: err})); } }}
                  className={fieldErrors.nomineeName ? "!border-red-500" : ""}
                />
                {fieldErrors.nomineeName && <FieldError message={fieldErrors.nomineeName} />}
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1">Nominee Phone</label>
                <input
                  type="tel"
                  name="nomineePhone"
                  placeholder="Nominee phone number"
                  value={form.nomineePhone}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, nomineePhone: filterMobileInput(e.target.value) }));
                    setFieldErrors((prev) => ({ ...prev, nomineePhone: "" }));
                  }}
                  onBlur={() => { if (form.nomineePhone) { const err = validateMobile(form.nomineePhone); if (err) setFieldErrors((p) => ({...p, nomineePhone: err})); } }}
                  className={fieldErrors.nomineePhone ? "!border-red-500" : ""}
                  maxLength={10}
                />
                {fieldErrors.nomineePhone && <FieldError message={fieldErrors.nomineePhone} />}
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1">Relationship</label>
                <select
                  name="nomineeRelation"
                  value={form.nomineeRelation}
                  onChange={handleChange}
                >
                  <option value="">Select relation</option>
                  <option value="spouse">Spouse</option>
                  <option value="father">Father</option>
                  <option value="mother">Mother</option>
                  <option value="son">Son</option>
                  <option value="daughter">Daughter</option>
                  <option value="brother">Brother</option>
                  <option value="sister">Sister</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
          </div>

          {error && <FieldError message={error} />}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full"
          >
            {loading ? "Saving..." : "Save & Continue"}
          </button>

          <button
            type="button"
            onClick={handleSkip}
            className="w-full text-gray-400 text-sm hover:text-white transition py-2"
          >
            Skip for now →
          </button>
        </form>
      </div>
    </div>
  );
}
