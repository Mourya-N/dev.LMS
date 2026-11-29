import { useNavigate, useLocation } from "react-router-dom";

const NAV_ITEMS = [
  { label: "Home", path: "/orgadmin/coding-lab" },
  { label: "Problems", path: "/orgadmin/coding-lab/problems" },
  { label: "Labs", path: "/orgadmin/coding-lab/labs" },
  { label: "Student Performance", path: "/orgadmin/coding-lab/performance" },
  { label: "Analytics", path: "/orgadmin/coding-lab/analytics" },
];

export function AdminSecondaryNav() {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => {
    if (path === "/orgadmin/coding-lab") {
      return location.pathname === "/orgadmin/coding-lab";
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div
      className="w-full bg-white border border-slate-200 rounded-2xl flex items-center px-4 shrink-0 shadow-sm mb-4"
    >
      <nav className="flex items-center gap-1">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.path);
          return (
            <button
              key={item.label}
              onClick={() => navigate(item.path)}
              className={`relative px-4 py-3 text-xs uppercase tracking-wider font-bold transition-all cursor-pointer ${
                active 
                  ? "text-primary bg-primary/5 rounded-lg" 
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-lg"
              }`}
            >
              {item.label}
              {active && (
                <span
                  className="absolute bottom-1.5 left-4 right-4 h-0.5 rounded-full bg-primary"
                />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}