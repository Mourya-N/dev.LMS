import React, { StrictMode, useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { OrgProvider } from "./context/OrgContext.jsx";
import { BrowserRouter } from "react-router-dom";

// Global Searchable Dropdown override for React
const originalCreateElement = React.createElement;

const SearchableSelect = React.forwardRef(({ children, ...props }, ref) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef(null);
  const selectRef = useRef(null);

  // Sync ref
  useEffect(() => {
    if (ref) {
      if (typeof ref === "function") {
        ref(selectRef.current);
      } else {
        ref.current = selectRef.current;
      }
    }
  }, [ref]);

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const options = [];
  const selectChildren = children && children.length > 0 ? children : (props && props.children);
  
  React.Children.forEach(selectChildren, (child) => {
    if (!child) return;
    if (child.type === "option") {
      let label = "";
      if (child.props.children) {
        if (Array.isArray(child.props.children)) {
          label = child.props.children.map(c => typeof c === "string" || typeof c === "number" ? String(c) : "").join("");
        } else {
          label = String(child.props.children);
        }
      } else {
        label = child.props.value ?? "";
      }
      options.push({
        value: child.props.value ?? "",
        label: label
      });
    } else if (child.type === "optgroup") {
      React.Children.forEach(child.props.children, (subChild) => {
        if (subChild && subChild.type === "option") {
          let label = "";
          if (subChild.props.children) {
            if (Array.isArray(subChild.props.children)) {
              label = subChild.props.children.map(c => typeof c === "string" || typeof c === "number" ? String(c) : "").join("");
            } else {
              label = String(subChild.props.children);
            }
          } else {
            label = subChild.props.value ?? "";
          }
          options.push({
            value: subChild.props.value ?? "",
            label: label
          });
        }
      });
    }
  });

  const selectedValue = props.value ?? "";
  const selectedOption = options.find((o) => String(o.value) === String(selectedValue)) || options[0];

  const filteredOptions = options.filter((opt) =>
    String(opt.label).toLowerCase().includes(search.toLowerCase()) ||
    String(opt.value).toLowerCase().includes(search.toLowerCase())
  );

  const handleSelect = (val) => {
    if (selectRef.current) {
      selectRef.current.value = val;
      const event = new Event("change", { bubbles: true });
      selectRef.current.dispatchEvent(event);
    }
    if (props.onChange) {
      props.onChange({
        target: {
          name: props.name,
          value: val,
          id: props.id
        }
      });
    }
    setIsOpen(false);
    setSearch("");
  };

  const showSearchInput = options.length > 4;

  // Clean trigger classes - we strip select-specific classes that can break standard button layouts
  let cleanClassName = props.className || "";
  cleanClassName = cleanClassName
    .replace(/appearance-none/g, "")
    .replace(/bg-none/g, "")
    .replace(/pr-\d+/g, "");

  const triggerClasses = `w-full border border-slate-200 p-2.5 rounded-2xl bg-white focus:outline-none focus:ring-1 focus:ring-primary/20 transition-all text-sm text-slate-800 text-left flex items-center justify-between ${cleanClassName}`;

  return (
    <div
      ref={containerRef}
      className={`relative inline-block w-full ${props.disabled ? "opacity-60 pointer-events-none" : ""}`}
      style={props.style}
    >
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={triggerClasses}
        disabled={props.disabled}
      >
        <span className="truncate">{selectedOption ? selectedOption.label : "Select..."}</span>
        <span className="ml-2 text-slate-400 text-[10px]">▼</span>
      </button>

      {isOpen && (
        <div className="absolute left-0 mt-1 w-full min-w-[200px] bg-white border border-slate-200 rounded-2xl shadow-xl z-[99999] p-2 flex flex-col gap-2 max-h-60">
          {showSearchInput && (
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 bg-slate-50/50"
              onClick={(e) => e.stopPropagation()}
              autoFocus
            />
          )}
          <div className="overflow-y-auto flex-1 space-y-0.5 max-h-48">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt, i) => (
                <div
                  key={i}
                  onClick={() => handleSelect(opt.value)}
                  className={`px-3 py-2 text-xs rounded-xl cursor-pointer transition-all hover:bg-primary/5 hover:text-primary ${
                    String(opt.value) === String(selectedValue) ? "bg-primary/10 text-primary font-semibold" : "text-slate-700"
                  }`}
                >
                  {opt.label}
                </div>
              ))
            ) : (
              <div className="px-3 py-2 text-xs text-slate-400 text-center">No options found</div>
            )}
          </div>
        </div>
      )}

      {/* Hidden native select for standard HTML forms, validations, refs, and hook-forms */}
      <select
        ref={selectRef}
        name={props.name}
        id={props.id}
        value={selectedValue}
        onChange={props.onChange}
        required={props.required}
        disabled={props.disabled}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
      >
        {children}
      </select>
    </div>
  );
});

// Patch React.createElement
React.createElement = function (type, props, ...children) {
  if (type === "select") {
    return originalCreateElement(SearchableSelect, props, ...children);
  }
  return originalCreateElement.apply(this, arguments);
};

// Unregister old service workers
if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
  navigator.serviceWorker.getRegistrations().then((registrations) => {
    for (let registration of registrations) {
      registration.unregister().then((success) => {
        if (success) {
          console.log("Unregistered old service worker:", registration);
        }
      });
    }
  });
}

// Custom premium alert modal replacement
if (typeof window !== "undefined") {
  window.alert = (message) => {
    // Check if the custom alert container already exists
    let alertContainer = document.getElementById("custom-alert-container");
    if (!alertContainer) {
      alertContainer = document.createElement("div");
      alertContainer.id = "custom-alert-container";
      Object.assign(alertContainer.style, {
        position: "fixed",
        top: "0",
        left: "0",
        width: "100%",
        height: "100%",
        backgroundColor: "rgba(15, 23, 42, 0.45)",
        backdropFilter: "blur(10px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: "999999",
        opacity: "0",
        transition: "opacity 0.2s ease-out"
      });
      document.body.appendChild(alertContainer);
    }

    const modalBox = document.createElement("div");
    Object.assign(modalBox.style, {
      backgroundColor: "#ffffff",
      borderRadius: "20px",
      padding: "28px 36px",
      maxWidth: "420px",
      width: "90%",
      boxShadow: "0 25px 50px -12px rgba(139, 92, 246, 0.15), 0 8px 24px -4px rgba(0, 0, 0, 0.05)",
      border: "1px solid #E5E0FF",
      textAlign: "center",
      fontFamily: "'Inter', 'Outfit', sans-serif",
      transform: "scale(0.95)",
      transition: "transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: "16px"
    });

    const iconContainer = document.createElement("div");
    iconContainer.style.display = "flex";
    iconContainer.style.alignItems = "center";
    iconContainer.style.justifyContent = "center";
    iconContainer.innerHTML = `<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`;

    const msgPara = document.createElement("p");
    msgPara.innerText = message;
    Object.assign(msgPara.style, {
      color: "#1E293B",
      fontSize: "15px",
      fontWeight: "550",
      lineHeight: "1.6",
      margin: "0"
    });

    const okBtn = document.createElement("button");
    okBtn.innerText = "Okay";
    Object.assign(okBtn.style, {
      backgroundColor: "#8b5cf6",
      color: "#ffffff",
      border: "none",
      borderRadius: "12px",
      padding: "10px 28px",
      fontSize: "14px",
      fontWeight: "600",
      cursor: "pointer",
      boxShadow: "0 4px 12px rgba(139, 92, 246, 0.2)",
      transition: "all 0.15s ease",
      width: "100%"
    });

    okBtn.onmouseenter = () => {
      okBtn.style.backgroundColor = "#7c3aed";
      okBtn.style.transform = "translateY(-1px)";
    };
    okBtn.onmouseleave = () => {
      okBtn.style.backgroundColor = "#8b5cf6";
      okBtn.style.transform = "translateY(0)";
    };

    const closeAlert = () => {
      alertContainer.style.opacity = "0";
      modalBox.style.transform = "scale(0.95)";
      setTimeout(() => {
        if (alertContainer.parentNode) {
          alertContainer.parentNode.removeChild(alertContainer);
        }
      }, 200);
    };

    okBtn.onclick = closeAlert;

    modalBox.appendChild(iconContainer);
    modalBox.appendChild(msgPara);
    modalBox.appendChild(okBtn);
    alertContainer.appendChild(modalBox);

    // Trigger transition
    requestAnimationFrame(() => {
      alertContainer.style.opacity = "1";
      modalBox.style.transform = "scale(1)";
    });
  };

  window.confirm = (message) => {
    window.alert(message);
    return true;
  };
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <OrgProvider>
          <App />
        </OrgProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
