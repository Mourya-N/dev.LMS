import React, { useState, useEffect, useRef } from "react";
import YourActiveCourses from "./YourActiveCourses";
import ExploreOurCourses from "./ExploreOurCourses";
import PageHeader from "../common-components/PageHeader";
import { BookOpen, Search, SlidersHorizontal, X, ChevronDown, Check } from "lucide-react";

/* ─── Filter Config ──────────────────────────────────────────────────────── */
const SORT_OPTIONS = [
  { value: "newest",     label: "Newest First" },
  { value: "oldest",     label: "Oldest First" },
  { value: "az",         label: "A → Z" },
  { value: "za",         label: "Z → A" },
  { value: "price_asc",  label: "Price: Low → High" },
  { value: "price_desc", label: "Price: High → Low" },
  { value: "rating",     label: "Highest Rated" },
  { value: "popular",    label: "Most Popular" },
];

const PRICE_OPTIONS = [
  { value: "all",       label: "All" },
  { value: "free",      label: "Free" },
  { value: "paid",      label: "Paid" },
  { value: "under500",  label: "Under ₹500" },
  { value: "under2000", label: "Under ₹2,000" },
  { value: "under5000", label: "Under ₹5,000" },
];

const LEVEL_OPTIONS = ["Beginner", "Intermediate", "Advanced", "Expert", "All Levels"];

const DURATION_OPTIONS = [
  { value: "any",    label: "Any Duration" },
  { value: "1",     label: "1 Month" },
  { value: "1_3",   label: "1 – 3 Months" },
  { value: "3_6",   label: "3 – 6 Months" },
  { value: "6_12",  label: "6 – 12 Months" },
  { value: "12",    label: "12+ Months" },
];

const RATING_OPTIONS = [
  { value: 0,   label: "Any Rating" },
  { value: 4.5, label: "4.5 & up ⭐" },
  { value: 4.0, label: "4.0 & up ⭐" },
  { value: 3.5, label: "3.5 & up ⭐" },
  { value: 3.0, label: "3.0 & up ⭐" },
];

/* ─── Small helpers ──────────────────────────────────────────────────────── */
function FilterSection({ title, children }) {
  return (
    <div className="border-b border-slate-100 pb-4 mb-4 last:border-0 last:mb-0 last:pb-0">
      <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400 mb-3">{title}</p>
      {children}
    </div>
  );
}

function ActiveChip({ label, onRemove }) {
  return (
    <span className="inline-flex items-center gap-1 pl-2.5 pr-1.5 py-0.5 bg-primary/10 text-primary border border-primary/15 rounded-full text-xs font-semibold">
      {label}
      <button onClick={onRemove} className="hover:bg-primary/20 rounded-full p-0.5 transition cursor-pointer">
        <X className="w-2.5 h-2.5" />
      </button>
    </span>
  );
}

/* ─── Main Component ─────────────────────────────────────────────────────── */
export default function StudentCourses() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [activeCategories, setActiveCategories]   = useState([]);
  const [exploreCategories, setExploreCategories] = useState([]);

  /* Search & filter state */
  const [searchQuery,    setSearchQuery]    = useState("");
  const [filterOpen,     setFilterOpen]     = useState(false);
  const [sortBy,         setSortBy]         = useState("newest");
  const [priceFilter,    setPriceFilter]    = useState("all");
  const [levelFilter,    setLevelFilter]    = useState([]);
  const [durationFilter, setDurationFilter] = useState("any");
  const [minRating,      setMinRating]      = useState(0);
  const [skillSearch,    setSkillSearch]    = useState("");
  const [hasSubtitles,   setHasSubtitles]   = useState(false);
  const [hasCertificate, setHasCertificate] = useState(false);

  const filterPanelRef = useRef(null);
  const filterBtnRef   = useRef(null);

  /* Close panel on outside click */
  useEffect(() => {
    function onOutside(e) {
      if (
        filterOpen &&
        filterPanelRef.current && !filterPanelRef.current.contains(e.target) &&
        filterBtnRef.current   && !filterBtnRef.current.contains(e.target)
      ) setFilterOpen(false);
    }
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, [filterOpen]);

  /* Unique category pills */
  const uniqueCategories = Array.from(
    new Set([...activeCategories, ...exploreCategories]
      .map(c => (c || "").trim())
      .filter(Boolean))
  ).sort();
  const categories = ["All", ...uniqueCategories];

  /* Active filter badge count */
  const activeFilterCount = [
    sortBy !== "newest",
    priceFilter !== "all",
    levelFilter.length > 0,
    durationFilter !== "any",
    minRating > 0,
    skillSearch.trim() !== "",
    hasSubtitles,
    hasCertificate,
  ].filter(Boolean).length;

  const clearAllFilters = () => {
    setSortBy("newest"); setPriceFilter("all"); setLevelFilter([]);
    setDurationFilter("any"); setMinRating(0); setSkillSearch("");
    setHasSubtitles(false); setHasCertificate(false);
    setSearchQuery(""); setSelectedCategory("All");
  };

  const toggleLevel = lvl =>
    setLevelFilter(prev => prev.includes(lvl) ? prev.filter(l => l !== lvl) : [...prev, lvl]);

  /* Filters object passed to child components */
  const filters = {
    searchQuery:    searchQuery.toLowerCase().trim(),
    sortBy,
    priceFilter,
    levelFilter,
    durationFilter,
    minRating:      Number(minRating),
    skillSearch:    skillSearch.toLowerCase().trim(),
    hasSubtitles,
    hasCertificate,
  };

  return (
    <div className="min-h-screen bg-slate-50/60">
      <div className="mx-auto max-w-7xl space-y-5 p-6">

        <PageHeader
          title="Courses"
          subtitle="Manage your learning journey and explore new topics"
          icon={BookOpen}
        />

        {/* ── Category pills + Search + Filter — same row ─────────────────── */}
        <div className="flex items-center gap-3">
          {/* Category pills (scrollable, takes available space) */}
          <div className="flex-1 overflow-x-auto no-scrollbar">
            <div className="flex gap-2 whitespace-nowrap">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`cursor-pointer px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 border shrink-0 ${
                    selectedCategory === cat
                      ? "bg-primary text-white border-primary shadow-sm"
                      : "bg-white hover:bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Search input — fixed width */}
          <div className="relative shrink-0 w-56">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search courses…"
              className="w-full pl-8 pr-8 py-2 rounded-full border border-slate-200 bg-white text-xs text-slate-800 placeholder:text-slate-400 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all shadow-sm"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Filter button + dropdown */}
          <div className="relative shrink-0">
            <button
              ref={filterBtnRef}
              onClick={() => setFilterOpen(v => !v)}
              className={`relative flex items-center gap-1.5 px-4 py-2 rounded-full border text-xs font-semibold transition-all shadow-sm cursor-pointer ${
                filterOpen || activeFilterCount > 0
                  ? "bg-primary text-white border-primary"
                  : "bg-white text-slate-700 border-slate-200 hover:border-primary/40 hover:text-primary"
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filters
              {activeFilterCount > 0 && (
                <span className="flex items-center justify-center w-4 h-4 rounded-full bg-white text-primary text-[9px] font-bold">
                  {activeFilterCount}
                </span>
              )}
              <ChevronDown className={`w-3 h-3 transition-transform ${filterOpen ? "rotate-180" : ""}`} />
            </button>

            {/* ── Dropdown filter panel ─────────────────────────────────── */}
            {filterOpen && (
              <div
                ref={filterPanelRef}
                className="absolute right-0 top-[calc(100%+8px)] w-80 bg-white rounded-3xl border border-slate-200 shadow-2xl z-50 p-5 overflow-y-auto max-h-[80vh]"
                style={{ animation: "fadeSlideDown .15s ease" }}
              >
                {/* Header */}
                <div className="flex items-center justify-between mb-5">
                  <span className="text-sm font-bold text-slate-800">Filter Courses</span>
                  <div className="flex items-center gap-2">
                    {activeFilterCount > 0 && (
                      <button onClick={clearAllFilters} className="text-xs font-semibold text-rose-500 hover:text-rose-600 transition cursor-pointer">
                        Clear All
                      </button>
                    )}
                    <button onClick={() => setFilterOpen(false)} className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-slate-100 transition cursor-pointer">
                      <X className="w-3.5 h-3.5 text-slate-500" />
                    </button>
                  </div>
                </div>

                {/* Sort By */}
                <FilterSection title="Sort By">
                  <div className="grid grid-cols-2 gap-1.5">
                    {SORT_OPTIONS.map(opt => (
                      <button
                        key={opt.value}
                        onClick={() => setSortBy(opt.value)}
                        className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer text-left ${
                          sortBy === opt.value
                            ? "bg-primary/10 text-primary border-primary/25 font-semibold"
                            : "bg-slate-50 text-slate-600 border-transparent hover:border-slate-200"
                        }`}
                      >
                        {sortBy === opt.value && <Check className="w-3 h-3 shrink-0" />}
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </FilterSection>

                {/* Price */}
                <FilterSection title="Price">
                  <div className="flex flex-wrap gap-1.5">
                    {PRICE_OPTIONS.map(opt => (
                      <button
                        key={opt.value}
                        onClick={() => setPriceFilter(opt.value)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                          priceFilter === opt.value
                            ? "bg-primary text-white border-primary"
                            : "bg-slate-50 text-slate-600 border-slate-200 hover:border-primary/30"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </FilterSection>

                {/* Difficulty Level — multi-select */}
                <FilterSection title="Difficulty Level">
                  <div className="flex flex-wrap gap-1.5">
                    {LEVEL_OPTIONS.map(lvl => (
                      <button
                        key={lvl}
                        onClick={() => toggleLevel(lvl)}
                        className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                          levelFilter.includes(lvl)
                            ? "bg-primary text-white border-primary"
                            : "bg-slate-50 text-slate-600 border-slate-200 hover:border-primary/30"
                        }`}
                      >
                        {levelFilter.includes(lvl) && <Check className="w-3 h-3" />}
                        {lvl}
                      </button>
                    ))}
                  </div>
                </FilterSection>

                {/* Duration */}
                <FilterSection title="Duration">
                  <div className="flex flex-col gap-1">
                    {DURATION_OPTIONS.map(opt => (
                      <button
                        key={opt.value}
                        onClick={() => setDurationFilter(opt.value)}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer text-left ${
                          durationFilter === opt.value
                            ? "bg-primary/10 text-primary border-primary/25"
                            : "bg-slate-50 text-slate-600 border-transparent hover:border-slate-200"
                        }`}
                      >
                        <span className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center shrink-0 ${durationFilter === opt.value ? "border-primary bg-primary" : "border-slate-300"}`}>
                          {durationFilter === opt.value && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </span>
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </FilterSection>

                {/* Minimum Rating */}
                <FilterSection title="Minimum Rating">
                  <div className="flex flex-col gap-1">
                    {RATING_OPTIONS.map(opt => (
                      <button
                        key={opt.value}
                        onClick={() => setMinRating(opt.value)}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer text-left ${
                          minRating === opt.value
                            ? "bg-primary/10 text-primary border-primary/25"
                            : "bg-slate-50 text-slate-600 border-transparent hover:border-slate-200"
                        }`}
                      >
                        <span className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center shrink-0 ${minRating === opt.value ? "border-primary bg-primary" : "border-slate-300"}`}>
                          {minRating === opt.value && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </span>
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </FilterSection>

                {/* Skill / Tag */}
                <FilterSection title="Search by Skill / Tag">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                    <input
                      type="text"
                      value={skillSearch}
                      onChange={e => setSkillSearch(e.target.value)}
                      placeholder="e.g. React, Python, ML…"
                      className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 placeholder:text-slate-400 outline-none focus:border-primary/40 transition-all"
                    />
                  </div>
                </FilterSection>

                {/* Features */}
                <FilterSection title="Features">
                  {[
                    { key: "sub",  label: "Has Subtitles / Captions", value: hasSubtitles,   set: setHasSubtitles },
                    { key: "cert", label: "Certificate of Completion",  value: hasCertificate, set: setHasCertificate },
                  ].map(({ key, label, value, set }) => (
                    <label key={key} className="flex items-center gap-2.5 py-1.5 cursor-pointer group" onClick={() => set(v => !v)}>
                      <span className={`w-4 h-4 rounded flex items-center justify-center border-2 transition-all shrink-0 ${value ? "bg-primary border-primary" : "border-slate-300 group-hover:border-primary/50"}`}>
                        {value && <Check className="w-2.5 h-2.5 text-white" />}
                      </span>
                      <span className="text-xs font-medium text-slate-700 select-none">{label}</span>
                    </label>
                  ))}
                </FilterSection>

                {/* Apply */}
                <button
                  onClick={() => setFilterOpen(false)}
                  className="w-full mt-1 py-2.5 rounded-2xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-all active:scale-95 cursor-pointer"
                >
                  Apply{activeFilterCount > 0 ? ` Filters (${activeFilterCount})` : ""}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ── Active filter chips ──────────────────────────────────────────── */}
        {(activeFilterCount > 0 || searchQuery) && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Active:</span>
            {searchQuery && <ActiveChip label={`"${searchQuery}"`} onRemove={() => setSearchQuery("")} />}
            {sortBy !== "newest" && <ActiveChip label={SORT_OPTIONS.find(o => o.value === sortBy)?.label} onRemove={() => setSortBy("newest")} />}
            {priceFilter !== "all" && <ActiveChip label={PRICE_OPTIONS.find(o => o.value === priceFilter)?.label} onRemove={() => setPriceFilter("all")} />}
            {levelFilter.map(l => <ActiveChip key={l} label={l} onRemove={() => toggleLevel(l)} />)}
            {durationFilter !== "any" && <ActiveChip label={DURATION_OPTIONS.find(o => o.value === durationFilter)?.label} onRemove={() => setDurationFilter("any")} />}
            {minRating > 0 && <ActiveChip label={`${minRating}+ ⭐`} onRemove={() => setMinRating(0)} />}
            {skillSearch.trim() && <ActiveChip label={`Skill: "${skillSearch}"`} onRemove={() => setSkillSearch("")} />}
            {hasSubtitles   && <ActiveChip label="Has Subtitles"  onRemove={() => setHasSubtitles(false)} />}
            {hasCertificate && <ActiveChip label="Certificate"     onRemove={() => setHasCertificate(false)} />}
            <button onClick={clearAllFilters} className="text-xs text-rose-500 hover:text-rose-600 font-semibold ml-1 cursor-pointer transition-colors">
              Clear all
            </button>
          </div>
        )}

        <YourActiveCourses
          selectedCategory={selectedCategory}
          onCategoriesLoaded={setActiveCategories}
          filters={filters}
        />

        <ExploreOurCourses
          selectedCategory={selectedCategory}
          onCategoriesLoaded={setExploreCategories}
          filters={filters}
        />
      </div>

      <style>{`
        @keyframes fadeSlideDown {
          from { opacity: 0; transform: translateY(-6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
