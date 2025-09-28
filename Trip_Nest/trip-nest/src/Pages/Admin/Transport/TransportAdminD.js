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
                {/* <button
                    onClick={refetchAll}
                    className="rounded-full bg-white/90 text-blue-700 px-4 py-2 text-sm font-semibold border border-white hover:bg-white"
                    title="Refresh"
                >
                    Refresh
                </button> */}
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
        </div>
    );
}
