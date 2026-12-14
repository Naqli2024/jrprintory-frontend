import React, { useState, useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, PanelLeftClose, PanelLeft, LogOut } from "lucide-react";

import { SidebarData } from "../../helpers/SidebarData";

import "../../assets/styles/sidebar.css";
import ConfirmDialog from "../../components/ConfirmDialog";
import { useDispatch } from "react-redux";
import { logout } from "../../redux/Authentication/AuthSlice";
import { toast } from "react-toastify";


const ROLE_GROUPS = {
  counter: ["counter"],
  production: ["production"],
  admin: ["admin"],
  "back-office": ["back-office"],
};


const useBadges = () => ({});

const PrintoryMain = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const badges = useBadges();
  const dispatch = useDispatch();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [showLogout, setShowLogout] = useState(false);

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
  const handleConfirmLogout = async () => {
    try {
      const response = await dispatch(logout()).unwrap();
      setShowLogout(false);
      toast.success(response.message);
      navigate("/");
    }
    catch (error) {
       setShowLogout(false);
       toast.error(error)
    }
  };
  return (
    <div
      className={`body-wrap ${isMobileOpen ? "mobile-sidebar-open" : ""} ${isCollapsed ? "sb-collapsed" : ""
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
        className={`sidebar-main ${isCollapsed ? "collapsed" : ""} ${isMobileOpen ? "mobile-open" : ""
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
                    className={`sidebar-link sidebar-item ${isActive ? "active" : ""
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

        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-logout"
            onClick={() => setShowLogout(true)}
            title="Logout"
            aria-label="Logout"
          >
            <LogOut size={20} />

          </button>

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
        </div>

      </aside>

      <main id="main" className="sidebar-main-bar">
        <Outlet />
      </main>
      {showLogout && <ConfirmDialog
        open={showLogout}
        onClose={() => setShowLogout(false)}
        onConfirm={handleConfirmLogout} />}
    </div>
  );
};

export default PrintoryMain;