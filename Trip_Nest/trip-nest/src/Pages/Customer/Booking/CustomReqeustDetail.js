// src/pages/CustomRequestDetails.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

export default function CustomRequestDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const API_BASE = useMemo(
        () => process.env.REACT_APP_API_URL || "http://localhost:4000/api",
        []
    );

    const [data, setData] = useState(null);
    const [err, setErr] = useState("");
    const [deleting, setDeleting] = useState(false);

    //Fetch request details

    useEffect(() => {
        let live = true;
        (async () => {
        try {
            const r = await fetch(`${API_BASE}/custom-packages/${id}`, { credentials: "include" });
            const d = await r.json();
            if (!r.ok) throw new Error(d?.error || "Failed to load");
            if (live) setData(d);
        } catch (e) {
            if (live) setErr(e.message || "Failed to load");
        }
        })();
        return () => { live = false; };
    }, [API_BASE, id]);

    const fmt = (d) =>
        d ? new Date(d).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : "—";

//delete

    async function handleDelete() {
        const yes = window.confirm("Delete this request permanently?");
        if (!yes) return;
        const typed = window.prompt('Type "DELETE" to confirm:');
        if (typed !== "DELETE") return;

        try {
        setDeleting(true);
        const r = await fetch(`${API_BASE}/custom-packages/${id}`, {
            method: "DELETE",
            credentials: "include",
        });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d?.error || "Failed to delete");
        // Go back to list and ask it to refresh
        navigate("/custom-request-view", { replace: true, state: { refresh: true } });
        } catch (e) {
        alert(e.message || "Delete failed");
        } finally {
        setDeleting(false);
        }
    }

    return (
        <div className="max-w-3xl mx-auto p-6">
        <div className="flex items-center justify-between">
            <h1 className="text-2xl font-semibold">Request Details</h1>
            <div className="flex gap-2">
            <Link to="/custom-request" className="rounded-full border border-gray-300 px-4 py-2 text-sm hover:bg-gray-100">
                Back to list
            </Link>
            <button
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-full border border-red-600 text-red-600 px-4 py-2 text-sm font-medium hover:bg-red-600 hover:text-white disabled:opacity-60"
                title="Delete this request"
            >
                {deleting ? "Deleting…" : "Delete"}
            </button>
            </div>
        </div>

 {/*layouts*/}

        {err && <p className="mt-4 text-red-600">{err}</p>}

        {!data ? (
            <div className="mt-6 h-40 animate-pulse rounded-lg bg-gray-100" />
        ) : (
            <div className="mt-6 space-y-3 rounded-xl border p-5">
            <div><span className="font-medium">Name:</span> {data.fullName}</div>
            <div><span className="font-medium">Email:</span> {data.email}</div>
            <div><span className="font-medium">Phone:</span> {data.phone}</div>
            <div><span className="font-medium">Country:</span> {data.country}</div>
            <div><span className="font-medium">Travellers:</span> {data.travellers}</div>
            <div>
                <span className="font-medium">Dates:</span>{" "}
                {fmt(data?.preferredDates?.start)} – {fmt(data?.preferredDates?.end)}
            </div>
            <div><span className="font-medium">Duration:</span> {data.durationDays} days</div>
            <div><span className="font-medium">Destinations:</span> {data.destinations}</div>
            <div><span className="font-medium">Status:</span> {data.status}</div>
            </div>
        )}
        </div>
    );
}
