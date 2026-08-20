"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import ThemeToggle from "@/components/ThemeToggle";
import FieldError from "@/components/FieldError";
import FaceCapture from "@/components/FaceCapture";
import { ScanFace, LogOut, ArrowLeft, ChevronRight, QrCode, Landmark, CreditCard, Fingerprint, Globe, Settings, HelpCircle, Info, Gift, Shield } from "lucide-react";
import {
  validateName, validateEmail, validatePan, validateMobile,
  filterNameInput, filterMobileInput, filterPanInput,
} from "@/lib/validators";

interface UserProfile {
  id: string;
  name: string | null;
  phone: string;
  email: string | null;
  pan: string | null;
  nomineeName: string | null;
  nomineePhone: string | null;
  nomineeRelation: string | null;
  upiId: string | null;
  balance: number;
  isVerified: boolean;
  hasFaceSetup: boolean;
  profileCompletion: { percentage: number; missing: string[] };
}

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [settingUpFace, setSettingUpFace] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    name: "", email: "", pan: "",
    nomineeName: "", nomineePhone: "", nomineeRelation: "",
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch("/api/profile");
        if (!res.ok) { router.push("/login"); return; }
        const data = await res.json();
        if (data.success) {
          setUser(data.data);
          setForm({
            name: data.data.name || "", email: data.data.email || "",
            pan: data.data.pan || "", nomineeName: data.data.nomineeName || "",
            nomineePhone: data.data.nomineePhone || "", nomineeRelation: data.data.nomineeRelation || "",
          });
        }
      } catch { router.push("/login"); }
      finally { setLoading(false); }
    };
    fetchProfile();
  }, [router]);

  const handleSave = async () => {
    const errors: Record<string, string> = {};
    if (form.name) { const e = validateName(form.name); if (e) errors.name = e; }
    if (form.email) { const e = validateEmail(form.email); if (e) errors.email = e; }
    if (form.pan) { const e = validatePan(form.pan); if (e) errors.pan = e; }
    if (form.nomineeName) { const e = validateName(form.nomineeName); if (e) errors.nomineeName = e; }
    if (form.nomineePhone) { const e = validateMobile(form.nomineePhone); if (e) errors.nomineePhone = e; }
    if (Object.keys(errors).length > 0) { setFieldErrors(errors); return; }
    setFieldErrors({});
    setSaving(true); setError(""); setSuccessMsg("");
    try {
      const res = await fetch("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await res.json();
      if (data.success) {
        setSuccessMsg("Profile updated!"); setEditing(false);
        const r = await fetch("/api/profile"); const d = await r.json();
        if (d.success) setUser(d.data);
      } else { setError(data.message); }
    } catch { setError("Failed to update"); }
    finally { setSaving(false); }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  const handleSetupFace = async (faceDescriptor: number[]) => {
    try {
      const res = await fetch("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ faceDescriptor }) });
      const data = await res.json();
      if (data.success) {
        setSuccessMsg("Face recognition enabled!");
        setSettingUpFace(false);
        if (user) setUser({ ...user, hasFaceSetup: true });
      } else {
        setError(data.message);
      }
    } catch { setError("Failed to set up face recognition"); }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-pulse text-orange-400">Loading...</div></div>;
  if (!user) return null;

  return (
    <div className="min-h-screen pb-20">
      <div className="p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button onClick={() => router.back()} className="text-white hover:text-orange-400"><ArrowLeft size={20} /></button>
          <ThemeToggle />
        </div>

        {/* User Card */}
        <div className="glass-card rounded-2xl p-5 mb-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold text-white" style={{ background: "var(--gradient-btn)" }}>
              {user.name ? user.name.charAt(0).toUpperCase() : "G"}
            </div>
            <div className="flex-1">
              <p className="text-white font-semibold">{user.name || "User"}</p>
              <p className="text-gray-400 text-xs">+91 {user.phone}</p>
            </div>
            <button onClick={() => setEditing(true)} className="text-orange-400 text-xs font-medium">Manage</button>
          </div>
        </div>

        {/* QR Code Section */}
        <div className="glass-card rounded-2xl p-5 mb-5 text-center">
          <p className="text-gray-400 text-xs mb-3">MY QR</p>
          <div className="w-48 h-48 mx-auto rounded-2xl bg-white p-3 flex items-center justify-center relative">
            <QrCode size={120} className="text-gray-800" strokeWidth={1} />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: "var(--gradient-btn)" }}>
                <span className="text-white text-xs font-bold">G</span>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-center gap-2 mt-3">
            <Landmark size={12} className="text-gray-400" />
            <p className="text-gray-300 text-xs">{user.upiId}</p>
          </div>
        </div>

        {/* Profile Completion */}
        <div className="glass-card rounded-2xl p-4 mb-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Profile Completion</span>
            <span className={`font-bold text-sm ${user.profileCompletion.percentage === 100 ? "text-orange-400" : "text-yellow-400"}`}>
              {user.profileCompletion.percentage}%
            </span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div className="h-2 rounded-full transition-all"
              style={{ width: `${user.profileCompletion.percentage}%`, background: user.profileCompletion.percentage === 100 ? "var(--gradient-btn)" : "#F59E0B" }} />
          </div>
          {user.profileCompletion.percentage < 100 && (
            <p className="text-gray-500 text-xs mt-2">Missing: {user.profileCompletion.missing.join(", ")}</p>
          )}
        </div>

        {successMsg && (
          <div className="bg-emerald-900/30 border border-emerald-600/30 rounded-xl p-3 mb-4">
            <p className="text-emerald-400 text-sm">{successMsg}</p>
          </div>
        )}

        {/* Edit Form or Settings */}
        {editing ? (
          <div className="glass-card rounded-2xl p-5 space-y-4 animate-fade-in mb-5">
            <div className="flex items-center justify-between">
              <h3 className="text-white font-semibold">Edit Profile</h3>
              <button onClick={() => setEditing(false)} className="text-gray-400 text-xs">Cancel</button>
            </div>
            <EditField label="Full Name" value={form.name} error={fieldErrors.name}
              onChange={(v) => { setForm({...form, name: filterNameInput(v)}); setFieldErrors((p) => ({...p, name: ""})); }}
              onBlur={() => { if (form.name) { const e = validateName(form.name); if (e) setFieldErrors((p) => ({...p, name: e})); } }} />
            <EditField label="Email" value={form.email} error={fieldErrors.email}
              onChange={(v) => { setForm({...form, email: v.trim()}); setFieldErrors((p) => ({...p, email: ""})); }}
              onBlur={() => { if (form.email) { const e = validateEmail(form.email); if (e) setFieldErrors((p) => ({...p, email: e})); } }} />
            <EditField label="PAN Number" value={form.pan} error={fieldErrors.pan}
              onChange={(v) => { setForm({...form, pan: filterPanInput(v)}); setFieldErrors((p) => ({...p, pan: ""})); }}
              onBlur={() => { if (form.pan) { const e = validatePan(form.pan); if (e) setFieldErrors((p) => ({...p, pan: e})); } }} />
            <EditField label="Nominee Name" value={form.nomineeName} error={fieldErrors.nomineeName}
              onChange={(v) => { setForm({...form, nomineeName: filterNameInput(v)}); setFieldErrors((p) => ({...p, nomineeName: ""})); }}
              onBlur={() => { if (form.nomineeName) { const e = validateName(form.nomineeName); if (e) setFieldErrors((p) => ({...p, nomineeName: e})); } }} />
            <EditField label="Nominee Phone" value={form.nomineePhone} error={fieldErrors.nomineePhone}
              onChange={(v) => { setForm({...form, nomineePhone: filterMobileInput(v)}); setFieldErrors((p) => ({...p, nomineePhone: ""})); }}
              onBlur={() => { if (form.nomineePhone) { const e = validateMobile(form.nomineePhone); if (e) setFieldErrors((p) => ({...p, nomineePhone: e})); } }} />
            <div>
              <label className="text-xs text-gray-500">Nominee Relation</label>
              <select value={form.nomineeRelation} onChange={(e) => setForm({...form, nomineeRelation: e.target.value})} className="mt-1">
                <option value="">Select</option>
                <option value="spouse">Spouse</option><option value="father">Father</option>
                <option value="mother">Mother</option><option value="son">Son</option>
                <option value="daughter">Daughter</option><option value="brother">Brother</option>
                <option value="sister">Sister</option><option value="other">Other</option>
              </select>
            </div>
            {error && <FieldError message={error} />}
            <button onClick={handleSave} disabled={saving} className="btn-primary w-full">{saving ? "Saving..." : "Save Changes"}</button>
          </div>
        ) : (
          <>
            {/* Payment Settings */}
            <div className="glass-card rounded-2xl overflow-hidden mb-5">
              <p className="text-gray-400 text-xs px-5 pt-4 pb-2">Payment Settings</p>
              <SettingItem icon={Landmark} label="Bank Accounts" sub="Set UPI PIN, Add accounts & more" />
              <SettingItem icon={Fingerprint} label="Pay with Fingerprint" sub="Up to ₹5,000 without UPI PIN" />
              <SettingItem icon={Globe} label="International" sub="Scan & Pay at Global Merchants" />
              <SettingItem icon={Settings} label="UPI Settings" sub="Manage UPI IDs and UPI Number" />
            </div>

            {/* Preferences */}
            <div className="glass-card rounded-2xl overflow-hidden mb-5">
              <p className="text-gray-400 text-xs px-5 pt-4 pb-2">Preferences & Security</p>
              {settingUpFace && (
                <div className="border-b border-white/5 px-5 py-4">
                  <FaceCapture onCapture={handleSetupFace} buttonLabel="Save Face ID" />
                  <button onClick={() => setSettingUpFace(false)} className="mt-3 w-full text-sm text-gray-400 hover:text-white">Cancel</button>
                </div>
              )}
              <SettingItem icon={ScanFace} label="Face Recognition"
                sub={user.hasFaceSetup ? "Enabled" : "Not set up"}
                action={!user.hasFaceSetup ? <button onClick={() => { setError(""); setSettingUpFace(true); }} className="text-orange-400 text-xs">Set Up</button> : undefined} />
              <SettingItem icon={Shield} label="Privacy & Security" sub="Languages, notifications, permissions" />
            </div>

            {/* Other */}
            <div className="glass-card rounded-2xl overflow-hidden mb-5">
              <SettingItem icon={Gift} label="Refer and earn ₹200" onClick={() => alert("Share your referral code: GROWPAY200\nYour friend gets ₹100, you get ₹200!")} />
              <SettingItem icon={HelpCircle} label="Help & Support" onClick={() => alert("Contact us: support@growpay.in\nCall: 1800-123-4567")} />
              <SettingItem icon={Info} label="About GrowPay" onClick={() => alert("GrowPay v1.0.0\nA UPI payment app for bills, investments, insurance, and more.")} />
            </div>

            {/* Payment Methods */}
            <div className="glass-card rounded-2xl overflow-hidden mb-5">
              <p className="text-gray-400 text-xs px-5 pt-4 pb-2">Payment Methods</p>
              <button onClick={() => alert("Bank Account: SBI ****6789\nUPI: " + (user.upiId || "Not set"))} className="w-full flex items-center gap-3 px-5 py-3 border-b border-white/5 text-left hover:bg-white/3 transition">
                <Landmark size={18} className="text-violet-400" />
                <div className="flex-1">
                  <p className="text-white text-sm">Bank Accounts</p>
                  <p className="text-gray-500 text-xs">Set UPI PIN, Add Accounts & more</p>
                </div>
                <ChevronRight size={16} className="text-gray-500" />
              </button>
              <button onClick={() => alert("No cards saved yet.\nAdd a credit or debit card to pay faster!")} className="w-full flex items-center gap-3 px-5 py-3 text-left hover:bg-white/3 transition">
                <CreditCard size={18} className="text-orange-400" />
                <div className="flex-1">
                  <p className="text-white text-sm">Credit & Debit Cards</p>
                  <p className="text-gray-500 text-xs">Manage saved cards</p>
                </div>
                <ChevronRight size={16} className="text-gray-500" />
              </button>
            </div>

            {/* Logout */}
            <button onClick={handleLogout}
              className="w-full px-5 py-4 rounded-2xl glass-card flex items-center gap-3 text-red-400 hover:bg-red-500/5 transition">
              <LogOut size={18} />
              <span className="font-medium">Log out</span>
            </button>
          </>
        )}
      </div>
      <BottomNav active="profile" />
    </div>
  );
}

function SettingItem({ icon: Icon, label, sub, action, onClick }: { icon: typeof Settings; label: string; sub?: string; action?: React.ReactNode; onClick?: () => void }) {
  return (
    <button onClick={onClick || (() => alert(`${label} - Coming soon!`))} className="w-full flex items-center gap-3 px-5 py-3.5 border-b border-white/5 last:border-b-0 text-left hover:bg-white/3 transition">
      <Icon size={18} className="text-violet-400 shrink-0" />
      <div className="flex-1">
        <p className="text-white text-sm">{label}</p>
        {sub && <p className="text-gray-500 text-xs">{sub}</p>}
      </div>
      {action || <ChevronRight size={16} className="text-gray-500" />}
    </button>
  );
}

function EditField({ label, value, error, onChange, onBlur }: {
  label: string; value: string; error?: string; onChange: (v: string) => void; onBlur?: () => void;
}) {
  return (
    <div>
      <label className="text-xs text-gray-500">{label}</label>
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)} onBlur={onBlur}
        className={`mt-1 ${error ? "!border-red-500" : ""}`} />
      {error && <FieldError message={error} />}
    </div>
  );
}
