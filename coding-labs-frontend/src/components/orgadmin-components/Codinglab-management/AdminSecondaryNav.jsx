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
      className="w-full bg-white border-b border-[#E5E7EB] flex items-center justify-between px-6 shrink-0"
      style={{ boxShadow: "0 2px 4px rgba(0,0,0,0.04)" }}
    >
      <nav className="flex items-center">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.label}
            onClick={() => navigate(item.path)}
            className="relative px-5 py-3 text-sm transition-colors"
            style={{
              color: isActive(item.path) ? "#8B5CF6" : "#6B7280",
              fontWeight: isActive(item.path) ? 500 : 400,
            }}
          >
            {item.label}
            {isActive(item.path) && (
              <span
                className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                style={{ background: "#8B5CF6" }}
              />
            )}
          </button>
        ))}
      </nav>
    </div>
  );
}