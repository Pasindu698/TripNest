import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function CustomizePackage() {
    const navigate = useNavigate();

    // You can change this API path if needed
    const API_BASE = useMemo(
        () => `${process.env.REACT_APP_API_URL || "http://localhost:4000/api"}`,
        []
    );

    // ----- Form state -----
    const [form, setForm] = useState({
        fullName: "",
        email: "",
        phone: "",
        country: "",
        travellers: 1,
        startDate: "",
        endDate: "",
        destinations: "",
        duration: "",
    });

    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [serverMsg, setServerMsg] = useState("");

    // ----- Helpers -----
    const todayStr = new Date().toISOString().slice(0, 10);

    const emailOk = (v) =>
        // simple, sensible email check
        /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim());

    const isPast = (dateStr) => {
        if (!dateStr) return false;
        const d = new Date(dateStr);
        const t = new Date(todayStr); // normalize to midnight local
        return d < t;
    };

    const setField = (name, value) => {
        setForm((f) => ({ ...f, [name]: value }));
        setErrors((e) => ({ ...e, [name]: "" })); // clear inline error as user edits
    };

    // Enforce only digits and max 15 for phone
    const onPhoneInput = (e) => {
        const digits = e.target.value.replace(/\D/g, "").slice(0, 15);
        setField("phone", digits);
    };

    // ----- Validation -----
    const validate = () => {
        const err = {};

        if (!form.fullName.trim()) err.fullName = "Full name is required.";

        if (!form.email.trim()) err.email = "Email is required.";
        else if (!emailOk(form.email)) err.email = "Enter a valid email address.";

        if (!form.phone.trim()) err.phone = "Phone number is required.";
        else if (form.phone.replace(/\D/g, "").length > 15)
        err.phone = "Phone number should not exceed 15 digits.";

        if (!form.country.trim()) err.country = "Country is required.";

        const trav = Number(form.travellers);
        if (!trav || trav < 1) err.travellers = "Enter at least 1 traveller.";

        if (!form.startDate) err.startDate = "Start date is required.";
        else if (isPast(form.startDate)) err.startDate = "Start date can't be in the past.";

        if (!form.endDate) err.endDate = "End date is required.";
        else if (isPast(form.endDate)) err.endDate = "End date can't be in the past.";

        if (form.startDate && form.endDate) {
        const s = new Date(form.startDate);
        const e = new Date(form.endDate);
        if (e < s) err.endDate = "End date must be on/after start date.";
        }

        const dur = Number(form.duration);
        if (!dur || dur < 1) err.duration = "Duration must be at least 1 day.";

        if (!form.destinations.trim())
        err.destinations = "Please enter at least one preferred destination.";

        setErrors(err);
        return Object.keys(err).length === 0;
    };

    // ----- Submit -----
    const onSubmit = async (e) => {
        e.preventDefault();
        setServerMsg("");

        if (!validate()) return;

        setSubmitting(true);
        try {
        const payload = {
            fullName: form.fullName.trim(),
            email: form.email.trim(),
            phone: form.phone.trim(),
            country: form.country.trim(),
            travellers: Number(form.travellers),
            preferredDates: {
            start: form.startDate,
            end: form.endDate,
            },
            destinations: form.destinations.trim(),
            durationDays: Number(form.duration),
        };

        const r = await fetch(`${API_BASE}/custom-packages`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(payload),
        });

        if (!r.ok) {
            const data = await r.json().catch(() => ({}));
            throw new Error(data?.error || "Failed to submit request");
        }

        setServerMsg("Request submitted! We’ll be in touch shortly.");
        // Optional: redirect after a beat
        setTimeout(() => navigate("/booking"), 1200);
        } catch (err) {
        setServerMsg(err.message || "Something went wrong. Please try again.");
        } finally {
        setSubmitting(false);
        }
    };

    // A tiny country list; replace with your own source if you have one.
    const countries = [
        "Sri Lanka",
        "India",
        "United States",
        "United Kingdom",
        "Australia",
        "Canada",
        "Japan",
        "Germany",
        "France",
        "Other",
    ];

    return (
        <div className="min-h-screen bg-[#F4F8FB]">
        {/* Hero */}
        <header className="relative">
            <div
            className="h-48 md:h-56 w-full bg-center bg-cover"
            style={{
                backgroundImage:
                'url("https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?q=80&w=1600&auto=format&fit=crop")',
            }}
            />
            <div className="absolute inset-0 bg-black/30" />
            <div className="absolute inset-0 flex items-center">
            <div className="max-w-6xl mx-auto w-full px-6 md:px-10 flex items-center justify-between">
                <h1 className="text-3xl md:text-4xl font-bold text-white drop-shadow">
                Customize Your Package
                </h1>
                <Link
                to="/booking"
                className="rounded-full bg-white/90 text-blue-700 px-4 py-2 text-sm font-semibold border border-white hover:bg-white"
                >
                Back to Home
                </Link>
            </div>
            </div>
        </header>

        {/* Form */}
        <main className="max-w-6xl mx-auto px-6 md:px-10 py-10">
            <div className="grid md:grid-cols-3 gap-6">
            <section className="md:col-span-2">
                <form
                onSubmit={onSubmit}
                className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6"
                >
                <div className="grid sm:grid-cols-2 gap-5">
                    {/* Full Name */}
                    <div>
                    <label className="block text-sm font-medium text-slate-700">
                        Full Name<span className="text-red-500"> *</span>
                    </label>
                    <input
                        type="text"
                        value={form.fullName}
                        onChange={(e) => {
                            const value = e.target.value.replace(/[^A-Za-z\s]/g, ''); // Only letters and spaces
                            setField("fullName", value);
                        }}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-blue-200"
                        placeholder="John Doe"
                    />
                    {errors.fullName && (
                        <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>
                    )}
                    </div>

                    {/* Email */}
                    <div>
                    <label className="block text-sm font-medium text-slate-700">
                        Email<span className="text-red-500"> *</span>
                    </label>
                    <input
                        type="email"
                        value={form.email}
                        onChange={(e) => setField("email", e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-blue-200"
                        placeholder="you@example.com"
                    />
                    {errors.email && (
                        <p className="mt-1 text-xs text-red-600">{errors.email}</p>
                    )}
                    </div>

                    {/* Phone */}
                    <div>
                    <label className="block text-sm font-medium text-slate-700">
                        Phone Number<span className="text-red-500"> *</span>
                    </label>
                    <input
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={form.phone}
                        onChange={onPhoneInput}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-blue-200"
                        placeholder="Digits only, max 15"
                    />
                    <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                        <span>{form.phone.length}/15</span>
                    </div>
                    {errors.phone && (
                        <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
                    )}
                    </div>

                    {/* Country */}
                    <div>
                    <label className="block text-sm font-medium text-slate-700">
                        Country<span className="text-red-500"> *</span>
                    </label>
                    <select
                        value={form.country}
                        onChange={(e) => setField("country", e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-blue-200"
                    >
                        <option value="">Select country</option>
                        {countries.map((c) => (
                        <option key={c} value={c}>
                            {c}
                        </option>
                        ))}
                    </select>
                    {errors.country && (
                        <p className="mt-1 text-xs text-red-600">{errors.country}</p>
                    )}
                    </div>

                    {/* Travellers */}
                    <div>
                    <label className="block text-sm font-medium text-slate-700">
                        Number of Travellers<span className="text-red-500"> *</span>
                    </label>
                    <input
                        type="number"
                        min={1}
                        value={form.travellers}
                        onChange={(e) =>
                        setField("travellers", Math.max(1, Number(e.target.value || 1)))
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-blue-200"
                    />
                    {errors.travellers && (
                        <p className="mt-1 text-xs text-red-600">{errors.travellers}</p>
                    )}
                    </div>

                    {/* Duration */}
                    <div>
                    <label className="block text-sm font-medium text-slate-700">
                        Duration of Stay (days)<span className="text-red-500"> *</span>
                    </label>
                    <input
                        type="number"
                        min={1}
                        value={form.duration}
                        onChange={(e) =>
                        setField("duration", e.target.value.replace(/[^\d]/g, ""))
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-blue-200"
                        placeholder="e.g., 7"
                    />
                    {errors.duration && (
                        <p className="mt-1 text-xs text-red-600">{errors.duration}</p>
                    )}
                    </div>

                    {/* Dates */}
                    <div>
                    <label className="block text-sm font-medium text-slate-700">
                        Preferred Travel Start Date<span className="text-red-500"> *</span>
                    </label>
                    <input
                        type="date"
                        min={todayStr}
                        value={form.startDate}
                        onChange={(e) => {
                        const v = e.target.value;
                        setField("startDate", v);
                        // If end date is before new start, clear it
                        if (form.endDate && new Date(form.endDate) < new Date(v)) {
                            setField("endDate", "");
                        }
                        }}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-blue-200"
                    />
                    {errors.startDate && (
                        <p className="mt-1 text-xs text-red-600">{errors.startDate}</p>
                    )}
                    </div>

                    <div>
                    <label className="block text-sm font-medium text-slate-700">
                        Preferred Travel End Date<span className="text-red-500"> *</span>
                    </label>
                    <input
                        type="date"
                        min={form.startDate || todayStr}
                        value={form.endDate}
                        onChange={(e) => setField("endDate", e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-blue-200"
                    />
                    {errors.endDate && (
                        <p className="mt-1 text-xs text-red-600">{errors.endDate}</p>
                    )}
                    </div>

                    {/* Destinations */}
                    <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-slate-700">
                        Preferred Destination(s)<span className="text-red-500"> *</span>
                    </label>
                    <textarea
                        rows={3}
                        value={form.destinations}
                        onChange={(e) => setField("destinations", e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-blue-200"
                        placeholder="e.g., Kandy, Ella, Galle"
                    />
                    {errors.destinations && (
                        <p className="mt-1 text-xs text-red-600">{errors.destinations}</p>
                    )}
                    </div>
                </div>

                {/* Submit */}
                <div className="mt-6 flex items-center gap-3">
                    <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                    >
                    {submitting ? "Submitting..." : "Submit Request"}
                    </button>
                    {serverMsg && (
                    <span className="text-sm text-slate-700">{serverMsg}</span>
                    )}
                </div>
                </form>
            </section>

            {/* Sidebar */}
            <aside className="md:col-span-1">
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5">
                <h3 className="text-base font-semibold text-slate-800">
                    Need help?
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                    Tell us where you want to go and when — we’ll tailor the perfect
                    plan for your group.
                </p>
                <ul className="mt-4 space-y-2 text-sm text-slate-600">
                    <li>• No past dates allowed.</li>
                    <li>• Phone: digits only, max 15.</li>
                    <li>• Duration and travellers must be positive.</li>
                </ul>
                </div>
            </aside>
            </div>
        </main>
        </div>
    );
}
