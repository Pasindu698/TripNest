// src/Pages/Admin/OfferDetail.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";

export default function OfferDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const apiBase = useMemo(
        () => process.env.REACT_APP_API_URL || "http://localhost:4000/api",
        []
    );

    const [offer, setOffer] = useState(null);
    const [pkgs, setPkgs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState("");

    useEffect(() => {
        let live = true;
        (async () => {
        try {
            setLoading(true);
            setErr("");
            // 1) offer
            const ro = await fetch(`${apiBase}/offers/${id}`, { credentials: "include" });
            const o = await ro.json();
            if (!ro.ok) throw new Error(o?.error || "Failed to load offer");

            // 2) packages (fetch all → filter by promotion id)
            const rp = await fetch(`${apiBase}/packages`, { credentials: "include" });
            const p = await rp.json();
            const arr = Array.isArray(p) ? p : p.items || [];

            if (live) {
            setOffer(o);
            setPkgs(arr.filter((x) => String(x.promotion) === String(o._id)));
            }
        } catch (e) {
            if (live) {
            setErr(e.message || "Something went wrong");
            }
        } finally {
            if (live) setLoading(false);
        }
        })();
        return () => { live = false; };
    }, [apiBase, id]);

    const fmt = (d) =>
        d ? new Date(d).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : "—";
    const daysLeft = (start, end) => {
        if (!end) return null;
        const e = new Date(end);
        e.setHours(23, 59, 59, 999);
        const diff = e.getTime() - Date.now();
        const d = Math.ceil(diff / (1000 * 60 * 60 * 24));
        return diff <= 0 ? 0 : d;
    };

    if (loading) {
        return (
        <div className="min-h-screen bg-white">
            <div className="max-w-4xl mx-auto p-6">
            <div className="h-6 w-48 bg-gray-200 animate-pulse rounded mb-4" />
            <div className="h-32 bg-gray-200 animate-pulse rounded" />
            </div>
        </div>
        );
    }

    if (err || !offer) {
        return (
        <div className="min-h-screen bg-white">
            <div className="max-w-3xl mx-auto p-6">
            <div className={`mb-6 ${err ? "text-red-600" : "text-gray-700"}`}>{err || "Offer not found."}</div>
            <button
                onClick={() => navigate(-1)}
                className="rounded-full border px-4 py-2 text-sm hover:bg-gray-100"
            >
                ← Back
            </button>
            </div>
        </div>
        );
    }

    const left = daysLeft(offer.startDate, offer.endDate);
    const active =
        offer.startDate && offer.endDate && new Date(offer.startDate) <= new Date() && new Date() <= new Date(offer.endDate);

    return (
        <div className="min-h-screen bg-white">
        <div className="max-w-5xl mx-auto px-6 py-8">
            <div className="flex items-center justify-between">
            <h1 className="text-2xl md:text-3xl font-extrabold">{offer.name}</h1>
            <Link to="/admin/offers" className="rounded-full border px-4 py-2 text-sm hover:bg-gray-100">
                ← All offers
            </Link>
            </div>

            <div className="mt-4 rounded-2xl border p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                <div className="text-gray-700">{offer.description || "—"}</div>
                <div className="text-sm text-gray-600">
                    {fmt(offer.startDate)} → {fmt(offer.endDate)}
                </div>
                <div className="text-sm text-gray-700">{offer.discountPercent}% OFF</div>
                </div>
                <div className="text-right">
                <div
                    className={`inline-block rounded-full px-3 py-1 text-xs border ${
                    active ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-gray-50 text-gray-700 border-gray-200"
                    }`}
                >
                    {active ? "Active" : "Inactive"}
                </div>
                {left != null && (
                    <div className="text-xs text-gray-500 mt-1">
                    {left === 0 ? "Ended" : left === 1 ? "Ends today" : `Ends in ${left}d`}
                    </div>
                )}
                </div>
            </div>
            </div>

            <div className="mt-6">
            <h2 className="text-lg font-semibold">Packages using this offer</h2>
            {pkgs.length === 0 ? (
                <div className="mt-3 text-gray-600">No packages currently assigned.</div>
            ) : (
                <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {pkgs.map((p) => (
                    <li key={p._id} className="rounded-xl border p-4">
                    <div className="font-medium">{p.name}</div>
                    <div className="text-sm text-gray-600">
                        Base price: ${Number(p.price || 0).toFixed(2)} • Discount: {offer.discountPercent}%
                    </div>
                    <div className="mt-2">
                        <Link
                        to={`/admin/package-details/${p._id}`}
                        className="rounded-full border px-3 py-1 text-xs hover:bg-gray-100"
                        >
                        View package
                        </Link>
                    </div>
                    </li>
                ))}
                </ul>
            )}
            </div>
        </div>
        </div>
    );
}
