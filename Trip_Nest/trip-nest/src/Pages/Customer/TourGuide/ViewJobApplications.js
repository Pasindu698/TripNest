// GuideReport.js
import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import IMG1 from "../../../Assets/TripLOGO.png";

/**
 * GuideReport / GuideJobDetailPage
 * - Fetches a single GuideJob by :id
 * - Adds Edit & Delete actions (admin)
 * - Keeps your print-friendly "Report" button
 */
export default function GuideReport() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    const baseUrl = useMemo(
        () => `${process.env.REACT_APP_API_URL || "http://localhost:4000/api"}`,
        []
    );

    useEffect(() => {
        let isMounted = true;
        setLoading(true);
        fetch(`${baseUrl}/guide-jobs/${id}`, { credentials: "include" })
        .then(async (r) => {
            if (!r.ok) throw new Error((await r.json()).error || "Request failed");
            return r.json();
        })
        .then((json) => {
            if (!isMounted) return;
            setJob(json);
            setError("");
        })
        .catch((e) => isMounted && setError(e.message || "Failed to load"))
        .finally(() => isMounted && setLoading(false));
        return () => {
        isMounted = false;
        };
    }, [baseUrl, id]);

    const fmtDate = (d) => {
        if (!d) return "";
        const dt = new Date(d);
        if (isNaN(dt)) return "";
        return new Intl.DateTimeFormat("en-LK", {
        year: "numeric",
        month: "long",
        day: "2-digit",
        }).format(dt);
    };

    const fmtMoney = (n) => {
        if (n === null || n === undefined || n === "") return "";
        try {
        return new Intl.NumberFormat("en-LK", {
            style: "currency",
            currency: "LKR",
            maximumFractionDigits: 0,
        }).format(Number(n));
        } catch {
        return String(n);
        }
    };

    async function handleDelete() {
        if (!id) return;
        const ok = window.confirm("Delete this job? This cannot be undone.");
        if (!ok) return;
        setBusy(true);
        try {
        const r = await fetch(`${baseUrl}/guide-jobs/${id}`, {
            method: "DELETE",
            credentials: "include",
        });
        if (!r.ok) {
            let msg = "Delete failed";
            try {
            const j = await r.json();
            msg = j.error || msg;
            } catch {}
            throw new Error(msg);
        }
        // go back to admin or list
        navigate("/admin/guide-admin", { replace: true });
        } catch (e) {
        alert(e.message || "Delete failed");
        } finally {
        setBusy(false);
        }
    }

    if (loading) {
        return (
        <div className="min-h-screen bg-white text-gray-900 print:bg-white print:text-gray-900">
            <Header
            onDelete={handleDelete}
            deleting={busy}
            onPrint={() => window.print()}
            onBack={() => navigate(-1)}
            jobId={id}
            />
            <div className="mx-auto max-w-6xl px-6 md:px-10 py-20 print:max-w-[700pt] print:px-10">
            <div className="animate-pulse space-y-10">
                <div className="h-9 w-80 bg-gray-200 rounded" />
                <div className="h-9 w-72 bg-gray-200 rounded" />
                <div className="h-16 w-full max-w-3xl bg-gray-200 rounded" />
            </div>
            </div>
        </div>
        );
    }

    if (error) {
        return (
        <div className="min-h-screen bg-white text-gray-900 print:bg-white print:text-gray-900">
            <Header
            onDelete={handleDelete}
            deleting={busy}
            onPrint={() => window.print()}
            onBack={() => navigate(-1)}
            jobId={id}
            />
            <div className="mx-auto max-w-6xl px-6 md:px-10 py-20 print:max-w-[700pt] print:px-10">
            <p className="text-red-600 font-medium">{error}</p>
            <button onClick={() => navigate(-1)} className="text-blue-600 underline">
                Go back
            </button>
            </div>
        </div>
        );
    }

    if (!job) return null;

    return (
        <div className="min-h-screen bg-white text-gray-900 print:bg-white print:text-gray-900">
        <Header
            onDelete={handleDelete}
            deleting={busy}
            onPrint={() => window.print()}
            onBack={() => navigate(-1)}
            jobId={id}
        />

        <main className="px-6 md:px-10 print:px-0">
            <div className="mx-auto max-w-6xl pb-24 relative print:max-w-[700pt] print:px-10 print:pb-0">
            {/* Titles */}
            <section className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl print:grid-cols-2 print:gap-8 print:max-w-[700pt]">
                <div>
                <h6 className="font-bold tracking-tight print:text-base">Job Title</h6>
                <div className="text-xl md:text-4xl font-medium ml-5 print:text-2xl">
                    {job.title || "—"}
                </div>
                </div>

                <div>
                <h6 className="font-semibold tracking-tight print:text-base">Job Position</h6>
                <div className="text-xl md:text-4xl font-medium ml-5 print:text-2xl">
                    {job.position || "—"}
                </div>
                </div>
            </section>

            {/* Description */}
            <section className="mt-10">
                <div className="w-full max-w-4xl rounded-sm print:max-w-[700pt]">
                <h5 className="text-gray-800 font-semibold py-3 print:py-2 print:text-base">
                    Description
                </h5>
                </div>
                <p className="max-w-4xl md:text-4xl text-gray-800 ml-5 print:text-xl print:max-w-[700pt]">
                {job.description || "—"}
                </p>
            </section>

            {/* Two-column: contact & deadline */}
            <section className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl print:grid-cols-2 print:gap-8 print:max-w-[700pt]">
                <div>
                <div className="font-semibold uppercase tracking-wide text-gray-700 mb-2 print:text-sm">
                    Contact Number
                </div>
                <div className="text-lg font-semibold ml-5">{job.contact || "—"}</div>
                </div>
                <div>
                <div className="font-semibold uppercase tracking-wide text-gray-700 mb-2 print:text-sm">
                    Deadline
                </div>
                <div className="text-lg font-semibold ml-5">{fmtDate(job.deadline) || "—"}</div>
                </div>
            </section>

            {/* Salary & Duration */}
            <section className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl print:grid-cols-2 print:gap-8 print:max-w-[700pt]">
                <div>
                <div className="text-sm font-semibold text-gray-800 mb-2 print:text-sm">Salary</div>
                <div className="text-xl font-semibold print:text-2xl">
                    {fmtMoney(job.salary) || "—"}
                </div>
                </div>
                <div>
                <div className="text-sm font-semibold text-gray-800 mb-2 print:text-sm">
                    Contract Duration
                </div>
                <div className="text-lg font-semibold">{job.duration || "—"}</div>
                </div>
            </section>

            {/* Requirements */}
            <section className="mt-10 max-w-4xl print:max-w-[700pt]">
                <div className="text-sm font-semibold text-gray-800 mb-2 print:text-sm">Requirements</div>
                <div className="text-base leading-7 whitespace-pre-wrap print:text-base print:leading-7">
                {job.requirements || "—"}
                </div>
            </section>

            {/* Corner text */}
            <div className="fixed left-6 bottom-6 text-lg font-semibold tracking-wider print:static print:mt-20 print:text-base">
                {"0755552222"}
            </div>
            <div className="fixed right-6 bottom-6 text-right print:static print:mt-12">
                <div className="font-semibold">Trip Nest</div>
                <div className="font-semibold">New Kandy Road</div>
                <div className="font-semibold">Malabe</div>
            </div>
            </div>
        </main>
        </div>
    );
    }

    function Header({ onPrint, onBack, onDelete, deleting, jobId }) {
    return (
        <header className="relative flex items-center justify-between px-6 md:px-10 py-6 print:px-10">
        <div className="flex items-center gap-3">
            <img src={IMG1} alt="TripTrap Logo" className="h-12 print:h-12" />
        </div>

        <div className="flex items-center gap-3">

            {/* Print */}
            <button
            onClick={onPrint}
            className="rounded-full bg-black text-white px-5 py-2 text-sm font-medium hover:opacity-90 active:scale-95 transition print:hidden"
            >
            Report
            </button>

            {/* Close/back */}
            <button
            onClick={onBack}
            className="text-xl font-semibold print:hidden"
            aria-label="Close"
            title="Close"
            >
            ×
            </button>
        </div>
        </header>
    );
}
