import { ChevronRight } from "lucide-react";
import { Fragment } from "react";

export function Breadcrumb({ crumbs }) {
  return (
    <div className="flex items-center gap-1.5 text-sm">
      {crumbs.map((c, i) => (
        <Fragment key={c.label}>
          {i > 0 && <ChevronRight size={13} className="text-gray-400" />}
          {c.onClick ? (
            <button
              onClick={c.onClick}
              className="text-gray-500 hover:text-[#8B5CF6] transition-colors"
            >
              {c.label}
            </button>
          ) : (
            <span className="text-gray-900 font-medium">{c.label}</span>
          )}
        </Fragment>
      ))}
    </div>
  );
}
