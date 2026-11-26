import React, { useState, useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, PanelLeftClose, PanelLeft } from "lucide-react";

import { SidebarData } from "../../helpers/SidebarData";

import "../../assets/styles/sidebar.css";

// Which sidebar groups each top-tab role shows.
// Back Office shows everything.
const ROLE_GROUPS = {
  counter: ["counter"],
  production: ["production"],
  admin: ["admin"],
  "back-office": ["back-office"], // null = all groups
};

// Red count badges, keyed by item path. Fill from live data (API / store).
// Example: { invoices: 1, "job-orders": 1, purchase: 1, "comm-centre": 2 }
const useBadges = () => ({});

const PrintoryMain = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const badges = useBadges();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const currentRole = location.pathname.split("/")[1] || "counter";
  const basePath = `/${currentRole}`;

  const allowedGroups = ROLE_GROUPS[currentRole];
  const allSidebarGroups = Array.isArray(allowedGroups)
    ? SidebarData.filter((g) => allowedGroups.includes(g.group))
    : SidebarData;

  useEffect(() => {
    setIsMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 600) setIsMobileOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleNavigation = (path) => {
    const cleanPath = String(path || "").replace(/^\/+/, "");
    if (cleanPath) {
      navigate(`${basePath}/${cleanPath}`);
      setIsMobileOpen(false);
    }
  };

  return (
    <div
      className={`body-wrap ${isMobileOpen ? "mobile-sidebar-open" : ""} ${
        isCollapsed ? "sb-collapsed" : ""
      }`}
    >
      {/* Mobile sidebar toggle */}
      <button
        type="button"
        className="sidebar-mobile-toggle"
        onClick={() => setIsMobileOpen((p) => !p)}
        aria-label={isMobileOpen ? "Close sidebar" : "Open sidebar"}
        aria-expanded={isMobileOpen}
      >
        {isMobileOpen ? <X size={21} /> : <Menu size={21} />}
      </button>

      {/* Mobile backdrop */}
      {isMobileOpen && (
        <button
          type="button"
          className="sidebar-mobile-backdrop"
          aria-label="Close sidebar"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <aside
        id="sb"
        className={`sidebar-main ${isCollapsed ? "collapsed" : ""} ${
          isMobileOpen ? "mobile-open" : ""
        }`}
      >
        <nav className="sidebar-nav" aria-label="Section navigation">
          {allSidebarGroups.map((group, index) => (
            <div className="sidebar-group" key={group.group || index}>
              {(Array.isArray(group.items) ? group.items : []).map((item) => {
                const cleanPath = String(item.path || "").replace(/^\/+/, "");
                const itemPath = `${basePath}/${cleanPath}`;
                const isActive =
                  location.pathname === itemPath ||
                  location.pathname.startsWith(`${itemPath}/`);
                const count = badges[cleanPath];

                return (
                  <button
                    key={item.path || item.label}
                    type="button"
                    className={`sidebar-link sidebar-item ${
                      isActive ? "active" : ""
                    }`}
                    onClick={() => handleNavigation(item.path)}
                    title={isCollapsed ? item.label : undefined}
                    aria-current={isActive ? "page" : undefined}
                  >
                    <span className="sidebar-icon sidebar-link-icon">
                      {item.icon}
                      {count > 0 && (
                        <span className="sidebar-badge">{count}</span>
                      )}
                    </span>

                    {!isCollapsed && (
                      <span className="sidebar-link-label sidebar-label">
                        {item.label}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Desktop collapse button */}
        <button
          type="button"
          className="sidebar-desktop-collapse"
          onClick={() => setIsCollapsed((p) => !p)}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? <PanelLeft size={18} /> : <PanelLeftClose size={18} />}
        </button>
      </aside>

      <main id="main" className="sidebar-main-bar">
        <Outlet />
      </main>
    </div>
  );
};

export default PrintoryMain;