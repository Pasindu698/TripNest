// src/Pages/Admin/Transport/TransportAdminD.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

/* ---------- utils ---------- */
function formatTel(s) {
    const d = String(s || "").replace(/\D/g, "").slice(0, 10);
    if (d.length !== 10) return s || "—";
    return `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`;
    }

    // normalize any vehicle -> { id, label }
    function normalizeVehicles(arr = []) {
    return arr
        .map((v) => {
        const id =
            v.id || v._id || v.vehicleId || v.registrationNo || v.numberPlate;
        const label =
            v.label ||
            v.numberPlate ||
            v.registrationNo ||
            v.name ||
            v.title ||
            [v.manufacturer, v.vehicleModel || v.model, v.year]
            .filter(Boolean)
            .join(" ");
        if (!id || !label) return null;
        return { id: String(id), label: String(label) };
        })
        .filter(Boolean);
    }

    // driver.vehicles might contain either IDs or vehicle objects
    function extractVehicleIds(vs) {
    if (!Array.isArray(vs)) return [];
    return vs
        .map((v) =>
        typeof v === "string"
            ? v
            : v?.id || v?._id || v?.vehicleId || v?.registrationNo || v?.numberPlate
        )
        .filter(Boolean)
        .map(String);
    }

    export default function TransportAdminD() {
    const navigate = useNavigate();
    // const location = useLocation();

    const baseUrl = useMemo(
        () => process.env.REACT_APP_API_URL || "http://localhost:4000/api",
        []
    );

    // Drivers state
    const [drivers, setDrivers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState("");
    const [q, setQ] = useState("");

    // Vehicles state
    const [vehicles, setVehicles] = useState([]);
    const [vLoading, setVLoading] = useState(true);
    const [vErr, setVErr] = useState("");
    const [vq, setVq] = useState("");

    // WhatsApp state
    const [showWhatsApp, setShowWhatsApp] = useState(false);

    // Build a map of vehicleId -> nice label (e.g., number plate)
    const vehicleLabelMap = useMemo(() => {
        const norm = normalizeVehicles(vehicles);
        return Object.fromEntries(norm.map((v) => [v.id, v.label]));
    }, [vehicles]);

    // refetch both lists
    const refetchAll = async () => {
        try {
        setLoading(true);
        setVLoading(true);
        setErr("");
        setVErr("");

        const [dRes, vRes] = await Promise.all([
            fetch(`${baseUrl}/drivers`, { credentials: "include" }),
            fetch(`${baseUrl}/vehicles`, { credentials: "include" }),
        ]);

        const dData = await dRes.json();
        if (!dRes.ok) throw new Error(dData?.error || "Failed to load drivers");

        const vData = await vRes.json();
        if (!vRes.ok) throw new Error(vData?.error || "Failed to load vehicles");

        setDrivers(Array.isArray(dData) ? dData : dData.items || []);
        setVehicles(Array.isArray(vData) ? vData : vData.items || []);
        } catch (e) {
        console.error(e);
        // split errors between the two sections if you like; here we set both
        setErr(e.message || "Something went wrong");
        setVErr(e.message || "Something went wrong");
        setDrivers([]);
        setVehicles([]);
        } finally {
        setLoading(false);
        setVLoading(false);
        }
    };

    /* ---------- initial mount ---------- */
    useEffect(() => {
        refetchAll();
        // also refetch when the tab regains focus (user may have edited elsewhere)
        const onFocus = () => refetchAll();
        window.addEventListener("focus", onFocus);
        return () => window.removeEventListener("focus", onFocus);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [baseUrl]);

    /* ---------- refetch when coming back with state.refresh ---------- */
    // useEffect(() => {
    //     if (location.state?.refresh) {
    //     refetchAll();
    //     // clear the state so it doesn’t loop on further navs
    //     navigate(location.pathname, { replace: true, state: {} });
    //     }
    //     // eslint-disable-next-line react-hooks/exhaustive-deps
    // }, [location.state]);

    // /* ---------- Maps ---------- */
    // driverId -> name map for vehicle cards
    const driversMap = useMemo(
        () => Object.fromEntries((drivers || []).map((d) => [d._id, d.fullName || d._id])),
        [drivers]
    );

    /* ---------- Filters ---------- */
    const filteredDrivers = useMemo(() => {
        const term = q.trim().toLowerCase();
        if (!term) return drivers;

        return drivers.filter((d) => {
        const vehicleIds = extractVehicleIds(d.vehicles);
        const vehicleLabels = vehicleIds.map((id) => vehicleLabelMap[id] || id).join(" ");
        return (
            (d.fullName || "").toLowerCase().includes(term) ||
            (d.licenseNumber || "").toLowerCase().includes(term) ||
            (d.phone || "").toLowerCase().includes(term) ||
            vehicleLabels.toLowerCase().includes(term)
        );
        });
    }, [drivers, q, vehicleLabelMap]);

    const filteredVehicles = useMemo(() => {
        const term = vq.trim().toLowerCase();
        if (!term) return vehicles;
        return vehicles.filter((v) => {
        const driverName = driversMap[v.assignedDriverId] || "";
        return (
            (v.numberPlate || "").toLowerCase().includes(term) ||
            (v.vehicleType || "").toLowerCase().includes(term) ||
            (v.vehicleModel || "").toLowerCase().includes(term) ||
            (v.manufacturer || "").toLowerCase().includes(term) ||
            (v.currentCondition || "").toLowerCase().includes(term) ||
            driverName.toLowerCase().includes(term)
        );
        });
    }, [vehicles, vq, driversMap]);

    /* ---------- Cards (blue-accent style) ---------- */
    const DriverCard = ({ d }) => {
        const initials = (d.fullName || "")
        .split(" ")
        .map((p) => p[0])
        .filter(Boolean)
        .slice(0, 2)
        .join("")
        .toUpperCase();

        // turn driver.vehicles into labels
        const chips = extractVehicleIds(d.vehicles)
        .map((id) => vehicleLabelMap[id] || id)
        .slice(0, 4);

        return (
        <article className="group relative rounded-xl bg-white border border-slate-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition">
            <div className="absolute left-0 top-0 h-full w-1.5 rounded-l-xl bg-gradient-to-b from-blue-600 to-blue-400" />
            <div className="pl-5 pr-5 pt-5 pb-4">
            <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-blue-600 text-white grid place-items-center font-semibold">
                {initials || "DR"}
                </div>
                <div className="min-w-0">
                <h3 className="font-semibold text-slate-800 truncate">
                    {d.fullName || "—"}
                </h3>
                <div className="text-xs text-slate-500 truncate">
                    {d.licenseNumber || "—"} · {d.createdAt ? new Date(d.createdAt).toLocaleDateString() : "—"}
                </div>
                </div>
            </div>

            <dl className="mt-4 text-sm">
                <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Phone</dt>
                <dd className="font-medium text-slate-800">{formatTel(d.phone)}</dd>
                </div>
                <div className="mt-2 flex items-center justify-between gap-4">
                <dt className="text-slate-500">Vehicles</dt>
                <dd className="flex flex-wrap gap-1 justify-end">
                    {chips.length ? (
                    chips.map((label, i) => (
                        <span
                        key={i}
                        className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[12px] text-slate-700"
                        >
                        {label}
                        </span>
                    ))
                    ) : (
                    <span className="text-slate-700">—</span>
                    )}
                </dd>
                </div>
            </dl>

            <div className="mt-5 flex justify-end">
                <button
                type="button"
                onClick={() =>
                    navigate(`/admin/drivers-detail/${d._id}`)
                }
                className="inline-flex items-center justify-center rounded-full border border-blue-600 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-600 hover:text-white transition"
                >
                View
                </button>
            </div>
            </div>
        </article>
        );
    };

    const VehicleCard = ({ v }) => {
        const driverName = driversMap[v.assignedDriverId] || "—";
        return (
        <article className="group relative rounded-xl bg-white border border-slate-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition">
            <div className="absolute left-0 top-0 h-full w-1.5 rounded-l-xl bg-gradient-to-b from-blue-600 to-blue-400" />
            <div className="pl-5 pr-5 pt-5 pb-4">
            <div className="flex items-center justify-between gap-4">
                <h3 className="font-semibold text-slate-800 truncate">
                {v.numberPlate || "—"}
                </h3>
                <span className="text-xs text-slate-500">
                {v.createdAt ? new Date(v.createdAt).toLocaleDateString() : "—"}
                </span>
            </div>

            <dl className="mt-3 grid grid-cols-2 gap-y-2 text-sm">
                <dt className="text-slate-500">Type / Model</dt>
                <dd className="font-medium text-slate-800 truncate">
                {(v.vehicleType || "—") + " • " + (v.vehicleModel || "—")}
                </dd>

                <dt className="text-slate-500">Manufacturer</dt>
                <dd className="font-medium text-slate-800 truncate">
                {v.manufacturer || "—"}
                </dd>

                <dt className="text-slate-500">Seats</dt>
                <dd className="font-medium text-slate-800">
                {v.seatingCapacity ?? "—"}
                </dd>

                <dt className="text-slate-500">Condition</dt>
                <dd className="font-medium text-slate-800">
                {v.currentCondition || "—"}
                </dd>

                <dt className="text-slate-500">Driver</dt>
                <dd className="font-medium text-slate-800 truncate">
                {driverName}
                </dd>
            </dl>

            <div className="mt-5 flex justify-end">
                <button
                type="button"
                onClick={() => navigate(`/admin/vehicles-detail/${v._id}`)}
                className="inline-flex items-center justify-center rounded-full border border-blue-600 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-600 hover:text-white transition"
                >
                View
                </button>
            </div>
            </div>
        </article>
        );
    };

    /* ---------- UI ---------- */
    return (
        <div className="min-h-screen bg-[#F4F8FB] text-gray-900">
        {/* HERO HEADER */}
        <header className="relative">
            <div
            className="h-44 md:h-56 w-full bg-center bg-cover"
            style={{
                backgroundImage:
                'url("https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1600&auto=format&fit=crop")',
            }}
            />
            <div className="absolute inset-0 bg-black/30" />
            <div className="absolute inset-0 flex items-center">
            <div className="max-w-6xl mx-auto w-full px-6 md:px-10 flex items-center justify-between">
                <h1 className="text-3xl md:text-4xl font-bold text-white drop-shadow">
                Drivers & Vehicles
                </h1>

                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                {/* WhatsApp Button */}
                <button
                    onClick={() => setShowWhatsApp(true)}
                    className="rounded-full bg-green-500/90 text-white px-4 py-2 text-sm font-semibold border border-green-500 hover:bg-green-600 transition-colors flex items-center gap-2 shadow-lg"
                    title="Open WhatsApp Web"
                >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
                    </svg>
                    WhatsApp Web
                </button>
                <Link to="/admin/driver-form">
                    <button className="rounded-full bg-white/90 text-blue-700 px-4 py-2 text-sm font-semibold border border-white hover:bg-white">
                    Add Drivers
                    </button>
                </Link>
                <Link to="/admin/vehicle-form">
                    <button className="rounded-full bg-white/90 text-blue-700 px-4 py-2 text-sm font-semibold border border-white hover:bg-white">
                    Add Vehicles
                    </button>
                </Link>
                </div>
            </div>
            </div>
        </header>

        {/* BODY */}
        <div className="max-w-6xl mx-auto px-6 md:px-10 py-8">
            {/* Drivers Section */}
            <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-slate-800">Drivers</h2>
            <div className="flex items-center gap-2 rounded-full bg-white/90 border border-white/60 px-4 py-2 w-full sm:w-[260px]">
                <span className="inline-block text-gray-500">🔎</span>
                <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search drivers…"
                className="w-full bg-transparent focus:outline-none text-gray-800 placeholder:text-gray-500"
                />
            </div>
            </div>

            {err ? <div className="mb-4 text-red-600">Error: {err}</div> : null}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading
                ? Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="h-44 rounded-xl bg-white border border-slate-200 animate-pulse" />
                ))
                : filteredDrivers.map((d) => <DriverCard key={d._id} d={d} />)}
            </div>

            {!loading && !filteredDrivers.length ? (
            <div className="text-center text-slate-600 mt-10">No drivers found.</div>
            ) : null}

            {/* Divider */}
            <div className="border-t my-10" />

            {/* Vehicles Section */}
            <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-slate-800">Vehicles</h2>
            <div className="flex items-center gap-2 rounded-full bg-white/90 border border-white/60 px-4 py-2 w-full sm:w-[260px]">
                <span className="inline-block text-gray-500">🔎</span>
                <input
                value={vq}
                onChange={(e) => setVq(e.target.value)}
                placeholder="Search vehicles…"
                className="w-full bg-transparent focus:outline-none text-gray-800 placeholder:text-gray-500"
                />
            </div>
            </div>

            {vErr ? <div className="mb-4 text-red-600">Error: {vErr}</div> : null}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {vLoading
                ? Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="h-44 rounded-xl bg-white border border-slate-200 animate-pulse" />
                ))
                : filteredVehicles.map((v) => <VehicleCard key={v._id} v={v} />)}
            </div>

            {!vLoading && !filteredVehicles.length ? (
            <div className="text-center text-slate-600 mt-10">No vehicles found.</div>
            ) : null}
        </div>

        {/* WhatsApp Web Modal */}
        {showWhatsApp && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-lg shadow-2xl w-full max-w-5xl h-[90vh] flex flex-col overflow-hidden">
                    {/* WhatsApp Web Header */}
                    <div className="bg-green-600 text-white p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
                                </svg>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold">WhatsApp Web</h3>
                                <p className="text-sm text-green-100">TripNest Support</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                </svg>
                            </button>
                            <button
                                onClick={() => setShowWhatsApp(false)}
                                className="p-2 hover:bg-white/10 rounded-full transition-colors"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                    </div>

                    {/* WhatsApp Web Content */}
                    <div className="flex-1 flex bg-gray-100">
                        {/* Left Sidebar - Chat List */}
                        <div className="w-1/3 bg-white border-r border-gray-200 flex flex-col">
                            {/* Search Bar */}
                            <div className="p-3 bg-gray-50">
                                <div className="relative">
                                    <input
                                        type="text"
                                        placeholder="Search or start new chat"
                                        className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                    />
                                    <svg className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                    </svg>
                                </div>
                            </div>

                            {/* Chat List */}
                            <div className="flex-1 overflow-y-auto">
                                <div className="p-3 border-b border-gray-100 hover:bg-gray-50 cursor-pointer">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white font-semibold">
                                            TN
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-medium text-gray-900 truncate">TripNest Support</h4>
                                            <p className="text-sm text-gray-500 truncate">Welcome to TripNest! How can we help you?</p>
                                        </div>
                                        <div className="text-xs text-gray-400">2:30 PM</div>
                                    </div>
                                </div>
                                <div className="p-3 border-b border-gray-100 hover:bg-gray-50 cursor-pointer">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                                            DR
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-medium text-gray-900 truncate">Driver Support</h4>
                                            <p className="text-sm text-gray-500 truncate">Need help with driver registration?</p>
                                        </div>
                                        <div className="text-xs text-gray-400">1:15 PM</div>
                                    </div>
                                </div>
                                <div className="p-3 border-b border-gray-100 hover:bg-gray-50 cursor-pointer">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center text-white font-semibold">
                                            VH
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-medium text-gray-900 truncate">Vehicle Help</h4>
                                            <p className="text-sm text-gray-500 truncate">Vehicle registration assistance</p>
                                        </div>
                                        <div className="text-xs text-gray-400">12:45 PM</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Side - Chat Area */}
                        <div className="flex-1 flex flex-col">
                            {/* Chat Header */}
                            <div className="bg-white border-b border-gray-200 p-4 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-semibold">
                                        TN
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-900">TripNest Support</h3>
                                        <p className="text-sm text-gray-500">Online</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                                        <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                        </svg>
                                    </button>
                                    <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                                        <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                        </svg>
                                    </button>
                                    <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                                        <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                                        </svg>
                                    </button>
                                </div>
                            </div>

                            {/* Messages Area */}
                            <div className="flex-1 bg-gray-50 p-4 overflow-y-auto">
                                <div className="space-y-4">
                                    {/* Welcome Message */}
                                    <div className="flex justify-start">
                                        <div className="max-w-xs lg:max-w-md">
                                            <div className="bg-white rounded-lg shadow-sm p-3">
                                                <p className="text-sm text-gray-800">Hello! Welcome to TripNest Support. I'm here to help you with any questions about drivers, vehicles, or our platform. How can I assist you today?</p>
                                                <span className="text-xs text-gray-500 mt-1 block">2:30 PM</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* QR Code Section */}
                                    <div className="flex justify-center">
                                        <div className="bg-white rounded-lg shadow-sm p-6 text-center max-w-sm">
                                            <div className="w-48 h-48 bg-gray-100 rounded-lg mx-auto mb-4 flex items-center justify-center">
                                                <div className="text-center">
                                                    <div className="w-32 h-32 bg-gray-200 rounded-lg mx-auto mb-2 flex items-center justify-center">
                                                        <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                                                        </svg>
                                                    </div>
                                                    <p className="text-sm text-gray-600">QR Code</p>
                                                </div>
                                            </div>
                                            <h4 className="font-semibold text-gray-900 mb-2">Scan to connect your phone</h4>
                                            <p className="text-sm text-gray-600 mb-4">Use WhatsApp on your phone to scan this code and log in instantly</p>
                                            <div className="space-y-2">
                                                <button className="w-full bg-green-500 text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-green-600 transition-colors">
                                                    Connect Phone
                                                </button>
                                                <button className="w-full bg-gray-100 text-gray-700 py-2 px-4 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors">
                                                    Use WhatsApp Web
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Message Input */}
                            <div className="bg-white border-t border-gray-200 p-4">
                                <div className="flex items-center gap-3">
                                    <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                                        <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                                        </svg>
                                    </button>
                                    <div className="flex-1 relative">
                                        <input
                                            type="text"
                                            placeholder="Type a message"
                                            className="w-full py-3 pl-4 pr-12 bg-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition-colors"
                                        />
                                        <button className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 hover:bg-gray-200 rounded-full transition-colors">
                                            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h8m-5-7a3 3 0 110-6 3 3 0 010 6z" />
                                            </svg>
                                        </button>
                                    </div>
                                    <button className="p-3 bg-green-500 text-white rounded-full hover:bg-green-600 transition-colors">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )}
        </div>
    );
}
