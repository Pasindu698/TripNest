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
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({});
    const [updating, setUpdating] = useState(false);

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

    const toDateInput = (d) => {
        if (!d) return "";
        const dt = new Date(d);
        if (isNaN(dt)) return "";
        return dt.toISOString().split('T')[0];
    };

    // Start editing
    function startEdit() {
        setEditForm({
            fullName: data.fullName || "",
            email: data.email || "",
            phone: data.phone || "",
            country: data.country || "",
            travellers: data.travellers || 1,
            startDate: toDateInput(data?.preferredDates?.start),
            endDate: toDateInput(data?.preferredDates?.end),
            durationDays: data.durationDays || 1,
            destinations: data.destinations || "",
        });
        setIsEditing(true);
    }

    // Cancel editing
    function cancelEdit() {
        setIsEditing(false);
        setEditForm({});
    }

    // Update handler
    async function handleUpdate() {
        try {
            setUpdating(true);
            const payload = {
                fullName: editForm.fullName,
                email: editForm.email,
                phone: editForm.phone,
                country: editForm.country,
                travellers: Number(editForm.travellers),
                preferredDates: {
                    start: editForm.startDate,
                    end: editForm.endDate,
                },
                durationDays: Number(editForm.durationDays),
                destinations: editForm.destinations,
            };

            const r = await fetch(`${API_BASE}/custom-packages/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(payload),
            });
            const d = await r.json();
            if (!r.ok) throw new Error(d?.error || "Update failed");
            
            setData(d);
            setIsEditing(false);
            alert("Updated successfully!");
        } catch (e) {
            alert(e.message || "Update failed");
        } finally {
            setUpdating(false);
        }
    }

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
            {!isEditing ? (
                <>
                <button
                    onClick={startEdit}
                    className="rounded-full border border-blue-600 text-blue-600 px-4 py-2 text-sm font-medium hover:bg-blue-600 hover:text-white"
                >
                    Edit
                </button>
                <button
                    onClick={handleDelete}
                    disabled={deleting}
                    className="rounded-full border border-red-600 text-red-600 px-4 py-2 text-sm font-medium hover:bg-red-600 hover:text-white disabled:opacity-60"
                    title="Delete this request"
                >
                    {deleting ? "Deleting…" : "Delete"}
                </button>
                </>
            ) : (
                <>
                <button
                    onClick={cancelEdit}
                    className="rounded-full border border-gray-300 px-4 py-2 text-sm hover:bg-gray-100"
                >
                    Cancel
                </button>
                <button
                    onClick={handleUpdate}
                    disabled={updating}
                    className="rounded-full bg-blue-600 text-white px-4 py-2 text-sm font-medium hover:bg-blue-700 disabled:opacity-60"
                >
                    {updating ? "Saving…" : "Save"}
                </button>
                </>
            )}
            </div>
        </div>

 {/*layouts*/}

        {err && <p className="mt-4 text-red-600">{err}</p>}

        {!data ? (
            <div className="mt-6 h-40 animate-pulse rounded-lg bg-gray-100" />
        ) : !isEditing ? (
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
        ) : (
            <div className="mt-6 space-y-4 rounded-xl border p-5">
            <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input type="text" value={editForm.fullName || ""} onChange={(e) => setEditForm({...editForm, fullName: e.target.value})} className="w-full rounded border px-3 py-2" />
            </div>
            <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input type="email" value={editForm.email || ""} onChange={(e) => setEditForm({...editForm, email: e.target.value})} className="w-full rounded border px-3 py-2" />
            </div>
            <div>
                <label className="block text-sm font-medium mb-1">Phone</label>
                <input type="text" value={editForm.phone || ""} onChange={(e) => setEditForm({...editForm, phone: e.target.value})} className="w-full rounded border px-3 py-2" />
            </div>
            <div>
                <label className="block text-sm font-medium mb-1">Country</label>
                <input type="text" value={editForm.country || ""} onChange={(e) => setEditForm({...editForm, country: e.target.value})} className="w-full rounded border px-3 py-2" />
            </div>
            <div>
                <label className="block text-sm font-medium mb-1">Travellers</label>
                <input type="number" min="1" value={editForm.travellers || 1} onChange={(e) => setEditForm({...editForm, travellers: e.target.value})} className="w-full rounded border px-3 py-2" />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium mb-1">Start Date</label>
                    <input type="date" value={editForm.startDate || ""} onChange={(e) => setEditForm({...editForm, startDate: e.target.value})} className="w-full rounded border px-3 py-2" />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">End Date</label>
                    <input type="date" value={editForm.endDate || ""} onChange={(e) => setEditForm({...editForm, endDate: e.target.value})} className="w-full rounded border px-3 py-2" />
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium mb-1">Duration (days)</label>
                <input type="number" min="1" value={editForm.durationDays || 1} onChange={(e) => setEditForm({...editForm, durationDays: e.target.value})} className="w-full rounded border px-3 py-2" />
            </div>
            <div>
                <label className="block text-sm font-medium mb-1">Destinations</label>
                <textarea rows="3" value={editForm.destinations || ""} onChange={(e) => setEditForm({...editForm, destinations: e.target.value})} className="w-full rounded border px-3 py-2" />
            </div>
            </div>
        )}
        </div>
    );
}
