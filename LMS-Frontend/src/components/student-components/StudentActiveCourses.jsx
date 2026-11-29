import React, { useState } from "react";
import YourActiveCourses from "./YourActiveCourses";
import PageHeader from "../common-components/PageHeader";
import { BookOpen } from "lucide-react";

function StudentActiveCourses() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [activeCategories, setActiveCategories] = useState([]);

  // Get unique, sorted categories list
  const uniqueCategories = Array.from(
    new Set(activeCategories.map((cat) => (cat || "").trim()).filter(Boolean))
  ).sort();
  const categories = ["All", ...uniqueCategories];

  return (
    <div className="min-h-screen bg-slate-50/60">
      <div className="mx-auto max-w-7xl space-y-6 p-6">
        <PageHeader
          title="Active Courses"
          subtitle="Resume your ongoing learning and track your course completions"
          icon={BookOpen}
        />

        {/* Category pills filter list */}
        {categories.length > 1 && (
          <div className="overflow-x-auto no-scrollbar pb-2">
            <div className="flex gap-3 whitespace-nowrap">
              {categories.map((category) => (
                <button
                  key={category}
                  className={`cursor-pointer px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 border ${
                    selectedCategory === category
                      ? "bg-primary text-white border-primary shadow-sm scale-[1.02]"
                      : "bg-white hover:bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        )}

        <YourActiveCourses
          selectedCategory={selectedCategory}
          onCategoriesLoaded={setActiveCategories}
          isGridView={true}
        />
      </div>
    </div>
  );
}

export default StudentActiveCourses;
