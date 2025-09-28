// src/Pages/Admin/ToureGuide/GuideAdminD.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import IMG1 from "../../../Assets/tguide.jpg";

export default function GuideAdminD() {
    const [jobs, setJobs] = useState([]);
    const [apps, setApps] = useState([]);
    const [loadingJobs, setLoadingJobs] = useState(true);
    const [loadingApps, setLoadingApps] = useState(true);
    const [q, setQ] = useState("");

    const navigate = useNavigate();

    // Base API URL (e.g. http://localhost:4000/api)
    const baseUrl = useMemo(
        () => `${process.env.REACT_APP_API_URL || "http://localhost:4000/api"}`,
        []
    );
    // Origin for absolute image URLs (e.g. http://localhost:4000)
    const API_ORIGIN =
        process.env.REACT_APP_API_ORIGIN || new URL(baseUrl).origin;

    // ---------- helpers ----------
    function toAbsUrl(u) {
        if (!u) return "";
        if (/^https?:/i.test(u)) return u; // already absolute
        return `${API_ORIGIN}${u.startsWith("/") ? "" : "/"}${u}`;
    }
    function formatPhone(p) {
        const s = String(p || "").replace(/\D/g, "");
        if (s.length === 10) return s.replace(/^(\d{3})(\d{3})(\d{4})$/, "$1 $2 $3");
        if (s.length > 4) return `${s.slice(0, -4).replace(/\d/g, "•")}${s.slice(-4)}`;
        return s || "—";
    }
    function getInitials(name) {
        if (!name) return "?";
        const parts = String(name).trim().split(/\s+/).slice(0, 2);
        return parts.map((p) => p[0]?.toUpperCase() || "").join("") || "?";
    }

    // LOAD JOB POSTS
    useEffect(() => {
        let live = true;
        setLoadingJobs(true);
        fetch(`${baseUrl}/guide-jobs`, { credentials: "include" })
        .then(async (r) => {
            const data = await r.json();
            if (!r.ok) throw new Error(data?.error || "Failed to load jobs");
            return data;
        })
        .then((data) => {
            if (!live) return;
            const arr = Array.isArray(data)
            ? data
            : Array.isArray(data.items)
            ? data.items
            : [];
            setJobs(arr);
        })
        .catch((err) => {
            console.error(err);
            if (live) setJobs([]);
        })
        .finally(() => live && setLoadingJobs(false));
        return () => {
        live = false;
        };
    }, [baseUrl]);

    // LOAD GUIDE APPLICATIONS
    useEffect(() => {
        let live = true;
        setLoadingApps(true);
        const url = new URL(`${baseUrl}/guide-applications`);
        url.searchParams.set("page", "1");
        url.searchParams.set("limit", "50");

        fetch(url, { credentials: "include" })
        .then(async (r) => {
            const data = await r.json();
            if (!r.ok) throw new Error(data?.error || "Failed to load applications");
            return data;
        })
        .then((data) => {
            if (!live) return;
            const arr = Array.isArray(data)
            ? data
            : Array.isArray(data.items)
            ? data.items
            : [];
            const sorted = [...arr].sort(
            (a, b) =>
                new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
            );
            setApps(sorted);
        })
        .catch((err) => {
            console.error(err);
            if (live) setApps([]);
        })
        .finally(() => live && setLoadingApps(false));

        return () => {
        live = false;
        };
    }, [baseUrl]);

    // SEARCH
    const term = q.trim().toLowerCase();
    const filteredJobs = jobs.filter((j) => {
        if (!term) return true;
        return (
        (j.title || "").toLowerCase().includes(term) ||
        (j.position || "").toLowerCase().includes(term)
        );
    });
    const filteredApps = apps.filter((a) => {
        if (!term) return true;
        return (
        (a.fullName || "").toLowerCase().includes(term) ||
        (a.email || "").toLowerCase().includes(term) ||
        (a.phone || "").toLowerCase().includes(term) ||
        (Array.isArray(a.languages) ? a.languages.join(",") : a.languages || "")
            .toLowerCase()
            .includes(term)
        );
    });

    // JOB CARD (blue accent)
    const JobCard = ({ job }) => (
        <article className="group relative rounded-xl bg-white border border-slate-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition">
        <div className="absolute left-0 top-0 h-full w-1.5 rounded-l-xl bg-gradient-to-b from-blue-600 to-blue-400" />
        <div className="pl-5 pr-5 pt-5 pb-4">
            <div className="text-[12px] uppercase tracking-wide text-slate-500">Job Title</div>
            <h3 className="mt-0.5 text-lg font-semibold text-slate-800 line-clamp-1">
            {job.title || "—"}
            </h3>

            <div className="mt-3 text-[12px] uppercase tracking-wide text-slate-500">Position</div>
            <div className="font-medium text-slate-800 line-clamp-1">
            {job.position || "—"}
            </div>

            <div className="mt-5 flex justify-end">
            <button
                type="button"
                onClick={() => navigate(`/admin/guide-job/${job._id}`)}
                className="inline-flex items-center justify-center rounded-full border border-blue-600 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-600 hover:text-white transition"
            >
                View
            </button>
            </div>
        </div>
        </article>
    );

    // APPLICATION CARD (blue accent) — now with absolute image URL + fallback
    const AppCard = ({ app }) => {
        const photo = toAbsUrl(app.profilePhotoUrl || app.profilePhoto || "");
        const initials = getInitials(app.fullName);
        const [imgOk, setImgOk] = useState(Boolean(photo));

        return (
        <article className="group relative rounded-xl bg-white border border-slate-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition">
            <div className="absolute left-0 top-0 h-full w-1.5 rounded-l-xl bg-gradient-to-b from-blue-600 to-blue-400" />
            <div className="pl-5 pr-5 pt-5 pb-4 flex gap-4">
            {/* Avatar */}
            {imgOk ? (
                <img
                src={photo}
                alt={app.fullName || "Applicant"}
                className="h-16 w-16 rounded-md object-cover border self-start"
                onError={() => setImgOk(false)}
                />
            ) : (
                <div className="h-16 w-16 rounded-md bg-gray-200 grid place-items-center text-gray-700 font-semibold self-start">
                {initials}
                </div>
            )}

            <div className="flex-1 min-w-0">
                <div className="text-[12px] uppercase tracking-wide text-slate-500">Applicant</div>
                <h4 className="mt-0.5 text-base font-semibold text-slate-800 line-clamp-1">
                {app.fullName || "—"}
                </h4>

                <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                <div className="truncate text-slate-700">{app.email || "—"}</div>
                <div className="truncate text-slate-700">{formatPhone(app.phone) || "—"}</div>
                <div className="truncate text-slate-700">
                    {app.availabilityType === "part-time" ? "Part-time" : "Full-time"}
                </div>
                <div className="truncate text-slate-700">
                    {Array.isArray(app.languages) ? app.languages.join(", ") : app.languages || "—"}
                </div>
                </div>

                <div className="mt-5 flex justify-end">
                <button
                    type="button"
                    onClick={() => navigate(`/admin/guide-application/${app._id}`)}
                    className="inline-flex items-center justify-center rounded-full border border-blue-600 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-600 hover:text-white transition"
                >
                    View
                </button>
                </div>
            </div>
            </div>
        </article>
        );
    };

    return (
        <div className="min-h-screen bg-[#F4F8FB] text-gray-900">
        {/* HERO HEADER (image + overlay + controls) */}
        <header className="relative">
            <div
            className="h-44 md:h-56 w-full bg-center bg-cover"
            style={{ backgroundImage: `url(${IMG1})` }}
            />
            <div className="absolute inset-0 bg-black/30" />
            <div className="absolute inset-0 flex items-center">
            <div className="mx-auto max-w-6xl w-full px-6 md:px-10 flex items-center justify-between">
                {/* Controls inside header (top-right) */}
                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <Link to="/admin/tour-jobs-post-form">
                    <button className="rounded-full bg-white/90 text-blue-700 px-4 py-2 text-sm font-semibold border border-white hover:bg-white">
                    Add New Job Post
                    </button>
                </Link>
                <Link to="/admin/guide-applications">
                    <button className="rounded-full bg-white/90 text-blue-700 px-4 py-2 text-sm font-semibold border border-white hover:bg-white">
                    See Tour Guides List
                    </button>
                </Link>
                <Link to="/admin/guide-application">
                    <button className="rounded-full bg-white/90 text-blue-700 px-4 py-2 text-sm font-semibold border border-white hover:bg-white">
                    Add New Guide
                    </button>
                </Link>

                {/* Search */}
                <div className="flex ml-40 items-center gap-2 rounded-full bg-white/90 border border-white/60 px-4 py-2 w-full sm:w-[280px]">
                    <span className="inline-block text-gray-500">🔎</span>
                    <input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Search jobs & applications"
                    className="w-full bg-transparent focus:outline-none text-gray-800 placeholder:text-gray-500"
                    />
                </div>
                </div>
            </div>
            </div>
        </header>

        {/* BODY */}
        <div className="mx-auto max-w-6xl px-6 md:px-10 py-8">
            {/* Job posts */}
            <h3 className="mt-2 text-sm font-semibold tracking-wide text-slate-700">
            Available Tour Guide Job Posts
            </h3>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {loadingJobs
                ? Array.from({ length: 6 }).map((_, i) => (
                    <div key={`j-s-${i}`} className="h-44 rounded-xl bg-white border border-slate-200 animate-pulse" />
                ))
                : filteredJobs.length
                ? filteredJobs.map((job) => <JobCard key={job._id} job={job} />)
                : <p className="text-slate-600">No Job posts found.</p>}
            </div>

            {/* Applications */}
            <h3 className="mt-10 text-sm font-semibold tracking-wide text-slate-700">
            Tour Guide Job Applications
            </h3>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {loadingApps
                ? Array.from({ length: 6 }).map((_, i) => (
                    <div key={`a-s-${i}`} className="h-44 rounded-xl bg-white border border-slate-200 animate-pulse" />
                ))
                : filteredApps.slice(0, 6).length
                ? filteredApps.slice(0, 6).map((app) => <AppCard key={app._id} app={app} />)
                : <p className="text-slate-600">No job applications found.</p>}
            </div>
        </div>
        </div>
    );
}
