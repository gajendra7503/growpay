"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import FieldError from "@/components/FieldError";
import { validatePin, filterPinInput } from "@/lib/validators";
import { ArrowLeft, Plane, Bus, Train, Hotel, Search, Calendar, MapPin, Users, CheckCircle2 } from "lucide-react";

type Tab = "FLIGHT" | "BUS" | "TRAIN" | "HOTEL";

interface Booking {
  id: string; bookingType: string; providerName: string; fromLocation: string;
  toLocation: string | null; travelDate: string; passengers: number;
  amount: number; status: string; referenceId: string; bookedAt: string;
}

const tabConfig = [
  { key: "FLIGHT" as Tab, icon: Plane, label: "Flight" },
  { key: "BUS" as Tab, icon: Bus, label: "Bus" },
  { key: "TRAIN" as Tab, icon: Train, label: "Train" },
  { key: "HOTEL" as Tab, icon: Hotel, label: "Hotel" },
];

const mockResults: Record<Tab, { name: string; time: string; duration: string; price: number }[]> = {
  FLIGHT: [
    { name: "IndiGo 6E-201", time: "06:30 - 08:45", duration: "2h 15m", price: 4599 },
    { name: "Air India AI-505", time: "09:15 - 11:20", duration: "2h 05m", price: 5299 },
    { name: "SpiceJet SG-138", time: "14:00 - 16:30", duration: "2h 30m", price: 3899 },
    { name: "Vistara UK-825", time: "18:00 - 20:15", duration: "2h 15m", price: 6199 },
  ],
  BUS: [
    { name: "Volvo Multi-Axle Sleeper", time: "21:00 - 06:30", duration: "9h 30m", price: 1299 },
    { name: "AC Seater/Sleeper", time: "22:30 - 07:00", duration: "8h 30m", price: 899 },
    { name: "Non-AC Sleeper", time: "20:00 - 05:30", duration: "9h 30m", price: 599 },
  ],
  TRAIN: [
    { name: "Rajdhani Express", time: "16:00 - 08:30+1", duration: "16h 30m", price: 2450 },
    { name: "Shatabdi Express", time: "06:00 - 12:30", duration: "6h 30m", price: 1850 },
    { name: "Duronto Express", time: "23:00 - 14:30+1", duration: "15h 30m", price: 1950 },
  ],
  HOTEL: [
    { name: "Taj Palace", time: "5-Star Luxury", duration: "Near Airport", price: 8500 },
    { name: "OYO Townhouse", time: "3-Star Budget", duration: "City Center", price: 1299 },
    { name: "Radisson Blu", time: "4-Star Business", duration: "Business District", price: 5200 },
    { name: "Lemon Tree Premier", time: "4-Star", duration: "Metro Connected", price: 3800 },
  ],
};

export default function TravelPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("FLIGHT");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [date, setDate] = useState("");
  const [passengers, setPassengers] = useState("1");
  const [searched, setSearched] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(true);

  // Booking flow
  const [selectedResult, setSelectedResult] = useState<{ name: string; price: number } | null>(null);
  const [upiPin, setUpiPin] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookError, setBookError] = useState("");
  const [bookSuccess, setBookSuccess] = useState<{ providerName: string; amount: number; referenceId: string } | null>(null);

  useEffect(() => {
    const fetchBookings = async () => {
      const res = await fetch("/api/travel");
      if (!res.ok) { router.push("/login"); return; }
      const data = await res.json();
      if (data.success) setBookings(data.data);
      setLoadingBookings(false);
    };
    fetchBookings();
  }, [router]);

  const handleBook = async () => {
    const errors: Record<string, string> = {};
    const pinErr = validatePin(upiPin);
    if (pinErr) errors.pin = pinErr;
    if (Object.keys(errors).length > 0) { setFieldErrors(errors); return; }

    setFieldErrors({}); setBookingLoading(true); setBookError("");
    try {
      const res = await fetch("/api/travel/book", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingType: tab, providerName: selectedResult!.name,
          fromLocation: from || "Delhi", toLocation: tab === "HOTEL" ? null : (to || "Mumbai"),
          travelDate: date || new Date().toISOString(),
          passengers: parseInt(passengers), amount: selectedResult!.price, upiPin,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setBookSuccess({ providerName: data.data.providerName, amount: data.data.amount, referenceId: data.data.referenceId });
      } else { setBookError(data.message); }
    } catch { setBookError("Booking failed"); }
    finally { setBookingLoading(false); }
  };

  if (bookSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="glass-card rounded-2xl p-8 text-center max-w-sm w-full animate-fade-in">
          <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 flex items-center justify-center mb-4">
            <CheckCircle2 size={32} className="text-emerald-400" />
          </div>
          <h2 className="text-xl font-bold text-white">Booking Confirmed!</h2>
          <p className="text-gray-400 mt-2">{bookSuccess.providerName}</p>
          <p className="text-white font-semibold">₹{bookSuccess.amount.toLocaleString("en-IN")}</p>
          <p className="text-gray-500 text-xs mt-1">Ref: {bookSuccess.referenceId}</p>
          <button onClick={() => { setBookSuccess(null); setSelectedResult(null); setUpiPin(""); setSearched(false); router.push("/travel"); }} className="btn-primary w-full mt-6">Done</button>
        </div>
      </div>
    );
  }

  // Booking confirmation step
  if (selectedResult) {
    return (
      <div className="min-h-screen pb-20">
        <div className="p-4">
          <div className="flex items-center gap-3 mb-6">
            <button onClick={() => { setSelectedResult(null); setBookError(""); }} className="text-white hover:text-orange-400"><ArrowLeft size={20} /></button>
            <h1 className="text-xl font-bold text-white">Confirm Booking</h1>
          </div>
          <div className="glass-card rounded-2xl p-6 space-y-4 animate-fade-in">
            <div className="bg-white/5 rounded-xl p-4 space-y-2">
              <div className="flex justify-between"><span className="text-gray-400 text-xs">Type</span><span className="text-white text-sm">{tab}</span></div>
              <div className="flex justify-between"><span className="text-gray-400 text-xs">Provider</span><span className="text-white text-sm">{selectedResult.name}</span></div>
              <div className="flex justify-between"><span className="text-gray-400 text-xs">From</span><span className="text-white text-sm">{from || "Delhi"}</span></div>
              {tab !== "HOTEL" && <div className="flex justify-between"><span className="text-gray-400 text-xs">To</span><span className="text-white text-sm">{to || "Mumbai"}</span></div>}
              <div className="flex justify-between"><span className="text-gray-400 text-xs">Date</span><span className="text-white text-sm">{date || "Today"}</span></div>
              <div className="flex justify-between"><span className="text-gray-400 text-xs">Passengers</span><span className="text-white text-sm">{passengers}</span></div>
              <div className="flex justify-between border-t border-white/10 pt-2 mt-2">
                <span className="text-gray-400 text-sm font-medium">Total</span>
                <span className="text-orange-400 text-lg font-bold">₹{selectedResult.price.toLocaleString("en-IN")}</span>
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">UPI PIN to pay</label>
              <input type="password" placeholder="Enter UPI PIN" value={upiPin}
                onChange={(e) => { setUpiPin(filterPinInput(e.target.value)); setFieldErrors((p) => ({...p, pin: ""})); }}
                onBlur={() => { if (upiPin) { const err = validatePin(upiPin); if (err) setFieldErrors((p) => ({...p, pin: err})); } }}
                maxLength={6} className={fieldErrors.pin ? "!border-red-500" : ""} />
              {fieldErrors.pin && <FieldError message={fieldErrors.pin} />}
            </div>

            {bookError && <FieldError message={bookError} />}

            <button onClick={handleBook} disabled={bookingLoading} className="btn-primary w-full">
              {bookingLoading ? "Booking..." : `Pay ₹${selectedResult.price.toLocaleString("en-IN")} & Book`}
            </button>
          </div>
        </div>
        <BottomNav active="home" />
      </div>
    );
  }

  const bookingTypeIcons: Record<string, typeof Plane> = { FLIGHT: Plane, BUS: Bus, TRAIN: Train, HOTEL: Hotel };

  return (
    <div className="min-h-screen pb-20">
      <div className="p-4">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => router.back()} className="text-white hover:text-orange-400"><ArrowLeft size={20} /></button>
          <h1 className="text-xl font-bold text-white">Travel & Transit</h1>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-4 gap-2 mb-5">
          {tabConfig.map((t) => {
            const Icon = t.icon;
            return (
              <button key={t.key} onClick={() => { setTab(t.key); setSearched(false); }}
                className={`glass-card rounded-xl p-3 flex flex-col items-center gap-1.5 transition ${tab === t.key ? "!border-orange-500/50" : ""}`}>
                <Icon size={20} className={tab === t.key ? "text-orange-400" : "text-gray-400"} strokeWidth={1.8} />
                <span className={`text-xs ${tab === t.key ? "text-orange-400" : "text-gray-400"}`}>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Search Form */}
        <div className="glass-card rounded-2xl p-5 space-y-4 mb-5">
          <div>
            <label className="text-xs text-gray-400 flex items-center gap-1 mb-1"><MapPin size={10} /> {tab === "HOTEL" ? "City" : "From"}</label>
            <input type="text" placeholder={tab === "HOTEL" ? "Enter city" : "Enter departure city"} value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          {tab !== "HOTEL" && (
            <div>
              <label className="text-xs text-gray-400 flex items-center gap-1 mb-1"><MapPin size={10} /> To</label>
              <input type="text" placeholder="Enter destination" value={to} onChange={(e) => setTo(e.target.value)} />
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 flex items-center gap-1 mb-1"><Calendar size={10} /> {tab === "HOTEL" ? "Check-in" : "Date"}</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div>
              <label className="text-xs text-gray-400 flex items-center gap-1 mb-1"><Users size={10} /> {tab === "HOTEL" ? "Rooms" : "Passengers"}</label>
              <select value={passengers} onChange={(e) => setPassengers(e.target.value)}>
                <option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option>
              </select>
            </div>
          </div>
          <button onClick={() => setSearched(true)} className="btn-primary w-full flex items-center justify-center gap-2">
            <Search size={16} /> Search {tabConfig.find((t) => t.key === tab)?.label}s
          </button>
        </div>

        {/* Search Results */}
        {searched && (
          <div className="space-y-3 animate-fade-in mb-6">
            <h3 className="text-white font-semibold">Available Options</h3>
            {mockResults[tab].map((item, idx) => (
              <div key={idx} className="glass-card rounded-xl p-4 flex items-center justify-between hover:border-orange-500/20 transition">
                <div className="flex-1">
                  <p className="text-white text-sm font-medium">{item.name}</p>
                  <p className="text-gray-400 text-xs mt-0.5">{item.time}</p>
                  <p className="text-gray-500 text-xs">{item.duration}</p>
                </div>
                <div className="text-right">
                  <p className="text-white font-bold text-sm">₹{item.price.toLocaleString("en-IN")}</p>
                  <p className="text-gray-500 text-[10px]">{tab === "HOTEL" ? "/night" : "/person"}</p>
                  <button onClick={() => setSelectedResult({ name: item.name, price: item.price })}
                    className="mt-1 px-3 py-1 rounded-full text-[10px] font-medium text-white" style={{ background: "var(--gradient-btn)" }}>
                    Book
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* My Bookings */}
        <h3 className="text-white font-semibold mb-3">My Bookings</h3>
        {loadingBookings ? (
          <div className="text-center py-4 text-gray-400 text-sm">Loading...</div>
        ) : bookings.length === 0 ? (
          <div className="glass-card rounded-xl p-6 text-center"><p className="text-gray-400 text-sm">No bookings yet</p></div>
        ) : (
          <div className="space-y-2">
            {bookings.map((b) => {
              const Icon = bookingTypeIcons[b.bookingType] || Plane;
              return (
                <div key={b.id} className="glass-card rounded-xl p-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Icon size={16} className="text-orange-400" />
                    <div>
                      <p className="text-white text-xs font-medium">{b.providerName}</p>
                      <p className="text-gray-500 text-[10px]">{b.fromLocation}{b.toLocation ? ` → ${b.toLocation}` : ""} · {new Date(b.travelDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-white text-xs font-medium">₹{b.amount.toLocaleString("en-IN")}</p>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded-full ${b.status === "CONFIRMED" ? "bg-emerald-500/20 text-emerald-400" : b.status === "COMPLETED" ? "bg-blue-500/20 text-blue-400" : "bg-red-500/20 text-red-400"}`}>
                      {b.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <BottomNav active="home" />
    </div>
  );
}
