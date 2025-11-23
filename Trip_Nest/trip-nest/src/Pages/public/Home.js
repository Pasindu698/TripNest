// src/Pages/public/Home.js
import { useEffect, useRef, useState, useMemo } from "react";
import IMG2 from "../../Assets/nt.jpg";
import IMG3 from "../../Assets/gallefort.jpg";
import IMG4 from "../../Assets/1t.jpg";
import IMG5 from "../../Assets/to.jpg";

// small hook: reveals once when element enters viewport
function useReveal(options) {
    const ref = useRef(null);
    const [show, setShow] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const io = new IntersectionObserver(
        ([entry]) => {
            if (entry.isIntersecting) {
            setShow(true);
            io.unobserve(el);
            }
        },
        { threshold: 0.12, rootMargin: "0px 0px -10% 0px", ...options }
        );
        io.observe(el);
        return () => io.disconnect();
    }, [options]);
    return [ref, show];
    }

export default function Home() {
    const [packages, setPackages] = useState([]);
    const [feedbacks, setFeedbacks] = useState([]);
    const [loadingPackages, setLoadingPackages] = useState(true);
    const [loadingFeedbacks, setLoadingFeedbacks] = useState(true);
    const [error, setError] = useState("");

    const API_BASE = useMemo(
        () => `${process.env.REACT_APP_API_URL || "http://localhost:4000/api"}`,
        []
    );

    useEffect(() => {
        // Fetch packages
        const fetchPackages = async () => {
            try {
                const response = await fetch(`${API_BASE}/packages`, {
                    credentials: "include"
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data?.error || "Failed to load packages");
                setPackages(Array.isArray(data) ? data : data.items || []);
            } catch (err) {
                console.error("Error fetching packages:", err);
                setError("Failed to load packages");
            } finally {
                setLoadingPackages(false);
            }
        };

        // Fetch feedbacks
        const fetchFeedbacks = async () => {
            try {
                const response = await fetch(`${API_BASE}/feedbacks?limit=6&sort=top`, {
                    credentials: "include"
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data?.error || "Failed to load feedbacks");
                setFeedbacks(data.items || []);
            } catch (err) {
                console.error("Error fetching feedbacks:", err);
            } finally {
                setLoadingFeedbacks(false);
            }
        };

        fetchPackages();
        fetchFeedbacks();
    }, [API_BASE]);

    return (
        <div className="bg-slate-50 text-slate-900">
        {/* ===== HERO (no clipping of pill bar) ===== */}
        <section className="px-4 sm:px-6 lg:px-8 pt-6 pb-8">
            <div className="relative rounded-3xl overflow-hidden ring-1 ring-slate-200/70 bg-slate-900">
            {/* hero image */}
            <img src={IMG2} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-tr from-slate-900/60 via-slate-900/20 to-transparent" />

            {/* FIX: pill bar sits INSIDE (top-4), not negative top => no cut line */}

            {/* hero content */}
            <div className="relative z-0 grid gap-8 md:grid-cols-[1.1fr_0.9fr] items-start px-6 sm:px-10 lg:px-12 py-12 md:py-16">
                <HeroCopy />
                <Reveal>
                <SearchCard />
                </Reveal>
            </div>
            </div>
        </section>

        {/* ===== PROMO ===== */}
        <section className="px-4 sm:px-6 lg:px-8 py-10">
            <div className="grid gap-8 md:grid-cols-2">
            <Reveal>
                <div className="rounded-3xl bg-white ring-1 ring-slate-200 p-8 transition-transform duration-500 hover:-translate-y-1 hover:shadow-xl">
                <div className="grid sm:grid-cols-[1fr_auto] gap-6 items-start">
                    <div>
                    <p className="text-3xl font-semibold leading-tight">
                        Limited Time Offer<br />Book Now and Save Big!
                    </p>
                    <p className="mt-3 text-slate-600 text-sm">
                        Big Promo Alert! Are you ready for adventure at an unbeatable price?
                    </p>
                    </div>
                
                    <button className="rounded-full bg-blue-600 text-white px-5 py-2.5 font-medium hover:bg-slate-800"
                    onClick={() => window.location.href = '/public-booking'}>
                    Book Now
                    </button>
                
                </div>
                </div>
            </Reveal>

            <div className="grid grid-cols-2 gap-4">
                {[
                [IMG3, "Galle Fort Tour"],
                [IMG2, "Ramadan Promo"],
                [IMG4 , "Train Discount 40%"],
                [IMG5, "Concert Night"],
                ].map(([img, title]) => (
                <Reveal key={title}>
                    <PromoTile img={img} title={title} />
                </Reveal>
                ))}
            </div>
            </div>
        </section>

        {/* ===== RECOMMENDED PACKAGES ===== */}
        <section className="px-4 sm:px-6 lg:px-8 pb-14">
            <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-slate-500">Recommended Packages</span>
            <a href="/public-booking" className="text-sm text-slate-700 hover:text-slate-900">See all →</a>
            </div>

            {loadingPackages ? (
                <div className="flex justify-center items-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
            ) : error ? (
                <div className="text-center py-8 text-red-600">{error}</div>
            ) : (
                <div className="no-scrollbar overflow-x-auto">
                <div className="flex gap-5 min-w-max">
                    {packages.slice(0, 5).map((pkg) => (
                    <Reveal key={pkg._id}>
                        <PackageCard package={pkg} />
                    </Reveal>
                    ))}
                </div>
                </div>
            )}
        </section>

        {/* ===== CUSTOMER FEEDBACKS ===== */}
        <section className="px-4 sm:px-6 lg:px-8 pb-14">
            <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold text-slate-900">What Our Customers Say</h2>
            <a href="/feedback" className="text-sm text-slate-700 hover:text-slate-900">View all feedbacks →</a>
            </div>

            {loadingFeedbacks ? (
                <div className="flex justify-center items-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {feedbacks.map((feedback) => (
                    <Reveal key={feedback._id}>
                        <FeedbackCard feedback={feedback} />
                    </Reveal>
                    ))}
                </div>
            )}
        </section>
        </div>
    );
}

    /* ---------- Pieces ---------- */

    function HeroCopy() {
    return (
        <div className="text-white max-w-xl">
        <p className="text-3xl sm:text-4xl font-semibold leading-tight">
            Where You Get Trapped in the Beauty of the World and Unforgettable Happiness!
        </p>
        <div className="mt-6 flex items-center gap-4">
            <button className="rounded-full bg-white text-slate-900 px-5 py-2.5 font-medium transition-all hover:bg-white/90 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0"
            onClick={() => window.location.href = '/booking'}>
            Booking Now
            </button>
            <p className="max-w-sm text-sm text-white/80">
            At TripTrap, every journey is an opportunity for discovery.
            </p>
        </div>
        </div>
    );
    }


    function SearchCard() {
    // Example usage of values and setValues to avoid unused variable errors
    return null;
    }

    function PromoTile({ img, title }) {
    return (
        <div className="group relative overflow-hidden rounded-2xl ring-1 ring-slate-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
        <img src={img} alt="" className="h-40 w-full object-cover transition-transform duration-300 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 via-transparent to-transparent" />
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
            <p className="text-white font-medium drop-shadow">{title}</p>
            <span className="inline-grid place-items-center h-7 w-7 rounded-full bg-white/90 text-slate-900 text-sm group-hover:bg-white transition-colors">↗</span>
        </div>
        </div>
    );
    }

    function PackageCard({ package: pkg }) {
        const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:4000/api";
        const fileBase = API_BASE.replace(/\/api\/?$/, "");
        
        // Get the first image or use a default
        const imageUrl = pkg.imageUrls && pkg.imageUrls.length > 0 
            ? `${fileBase}${pkg.imageUrls[0]}` 
            : IMG2;
        
        // Format price
        const formattedPrice = pkg.price ? `LKR${pkg.price.toFixed(2)}` : "Contact for price";
        
        // Format dates
        const startDate = pkg.startDate ? new Date(pkg.startDate).toLocaleDateString() : "TBD";
        const endDate = pkg.endDate ? new Date(pkg.endDate).toLocaleDateString() : "TBD";
        
        return (
            <article className="w-64 shrink-0 rounded-3xl bg-white ring-1 ring-slate-200 overflow-hidden shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl cursor-pointer"
                     onClick={() => window.location.href = `/public-booking`}>
                <div className="relative h-40">
                    <img src={imageUrl} alt={pkg.name} className="absolute inset-0 h-full w-full object-cover" />
                    <div className="absolute right-3 top-3 rounded-full bg-white/85 px-2 py-0.5 text-xs text-slate-700 ring-1 ring-slate-200">
                        {formattedPrice}
                    </div>
                    {pkg.promotion && (
                        <div className="absolute left-3 top-3 rounded-full bg-red-500 text-white px-2 py-0.5 text-xs font-medium">
                            {pkg.promotion.discountPercent}% OFF
                        </div>
                    )}
                </div>
                <div className="p-4">
                    <h3 className="font-medium text-slate-900 truncate">{pkg.name}</h3>
                    <p className="text-sm text-slate-600 mt-1">
                        {startDate} - {endDate}
                    </p>
                    {pkg.guide && (
                        <p className="text-xs text-slate-500 mt-1">Guide: {pkg.guide}</p>
                    )}
                    {pkg.maxTourist && (
                        <p className="text-xs text-slate-500">Max: {pkg.maxTourist} people</p>
                    )}
                </div>
            </article>
        );
    }

    function FeedbackCard({ feedback }) {
        // Format date
        const formattedDate = feedback.createdAt ? new Date(feedback.createdAt).toLocaleDateString() : "";
        
        // Generate star rating
        const renderStars = (rating) => {
            return Array.from({ length: 5 }, (_, i) => (
                <span key={i} className={i < rating ? "text-yellow-400" : "text-gray-300"}>
                    ★
                </span>
            ));
        };

        return (
            <div className="bg-white rounded-2xl ring-1 ring-slate-200 p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                            <span className="text-blue-600 font-medium text-sm">
                                {feedback.userName ? feedback.userName.charAt(0).toUpperCase() : 'U'}
                            </span>
                        </div>
                        <div>
                            <p className="font-medium text-slate-900 text-sm">
                                {feedback.userName || 'Anonymous'}
                            </p>
                            <p className="text-xs text-slate-500">{formattedDate}</p>
                        </div>
                    </div>
                    <div className="flex text-sm">
                        {renderStars(feedback.rating)}
                    </div>
                </div>
                
                {feedback.title && (
                    <h4 className="font-medium text-slate-900 mb-2">{feedback.title}</h4>
                )}
                
                {feedback.body && (
                    <p className="text-slate-600 text-sm leading-relaxed line-clamp-3">
                        {feedback.body}
                    </p>
                )}
                
                {feedback.category && feedback.category !== 'general' && (
                    <div className="mt-3">
                        <span className="inline-block bg-slate-100 text-slate-600 text-xs px-2 py-1 rounded-full">
                            {feedback.category.replace('_', ' ')}
                        </span>
                    </div>
                )}
            </div>
        );
    }

    // function Input({ value, onChange, type = "text", placeholder }) {
    // return (
    //     <input
    //     type={type}
    //     value={value}
    //     placeholder={placeholder}
    //     onChange={(e) => onChange?.(e.target.value)}
    //     className="w-full rounded-xl border border-slate-300/70 px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-slate-900/20"
    //     />
    // );
    // }

    // function Select({ value, onChange, options = [] }) {
    // return (
    //     <select
    //     value={value}
    //     onChange={(e) => onChange?.(e.target.value)}
    //     className="w-full rounded-xl border border-slate-300/70 px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-slate-900/20"
    //     >
    //     {options.map((o) => (
    //         <option key={o} value={o}>
    //         {o}
    //         </option>
    //     ))}
    //     </select>
    // );
    // }

    /* Wrap children with reveal-on-scroll (down -> up) */
    function Reveal({ children }) {
    const [ref, show] = useReveal();
    return (
        <div
        ref={ref}
        className={`transform transition duration-700 ease-out will-change-transform
            ${show ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
        >
        {children}
        </div>
    );
}
