
import { useContext, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Sun, Moon, Menu, X } from "lucide-react";

import { ThemeContext } from "../helpers/ThemeContext";
import { SidebarConfig } from "../helpers/SidebarConfig";
import { getUserDetails } from "../redux/Authentication/AuthSlice";

import "../assets/styles/header.css";

const ROLE_CODES = {
  counter: "ACCOUNTANT",
  production: "ACCOUNTANT",
  admin: "ADMIN",
  "back-office": "ACCOUNTANT",
};

const ROUTES = {
  ACCOUNTANT: "/counter/pos",
  ADMIN: "/admin/sales-iq",
};

function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const { theme, toggleTheme } = useContext(ThemeContext);

  const [menuOpen, setMenuOpen] = useState(false);

  const { user } = useSelector((state) => state.authAdmin);

  // Fetch complete user details
  useEffect(() => {
    const userId = user?._id || user?.id;

    if (userId && !user?.roleId) {
      dispatch(getUserDetails(userId));
    }
  }, [user?._id, user?.id, user?.roleId, dispatch]);

  // Logged-in user role
  const loggedInRole = user?.roleId?.name;

  // Profile click: Admin only
  const handleProfileClick = () => {
  if (
    loggedInRole === "ADMIN" ||
    loggedInRole === "ACCOUNTANT"
  ) {
    navigate("/settings");
    setMenuOpen(false);
  }
};

  // Current URL role
  const currentRole = location.pathname.split("/")[1];

  // Role navigation
  const handleRoleNavigation = () => {
    const targetRoute = ROUTES[loggedInRole];

    if (targetRoute) {
      navigate(targetRoute);
      setMenuOpen(false);
    }
  };

  // Filter navigation based on logged-in role
  const visibleRoles = SidebarConfig.filter((role) => {
    const rolePath = role.path.split("/").filter(Boolean)[0];
    const roleCode = ROLE_CODES[rolePath];

    return roleCode === loggedInRole;
  });

  // User details
  const userName = user?.name || "";

  const initials = userName
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const goTo = (path) => {
    navigate(path);
    setMenuOpen(false);
  };
  

  return (
    <header className="topbar">

      {/* Brand */}
      <div
        className="brand"
        onClick={handleRoleNavigation}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleRoleNavigation();
          }
        }}
      >
        <div className="brand-logo-wrap">
          <div className="brand-name">JRPRINTORY</div>
        </div>

        <div className="ind-pill">
          Printing BOS
        </div>
      </div>

      {/* Role Navigation */}
      <nav
        id="role-nav"
        className={`vsw ${menuOpen ? "open" : ""}`}
        aria-label="Role navigation"
      >
        {visibleRoles.map((role) => {
          const rolePath = role.path.split("/").filter(Boolean)[0];
          const isActive = currentRole === rolePath;

          return (
            <button
              key={role.id}
              type="button"
              className={`vsw-btn ${isActive ? "active" : ""}`}
              onClick={() => goTo(role.path)}
              aria-current={isActive ? "page" : undefined}
            >
              <span>{role.name}</span>
            </button>
          );
        })}
      </nav>

      {/* Actions */}
      <div className="topbar-right">

        <button id="ac-btn" className="action-btn" data-i="1">
          <span className="live-dot" />
          <span className="ac-label">
            ACTION
            <br />
            CENTRE
          </span>
          <span className="tag t-err">8</span>
        </button>

        {/* Theme Toggle */}
        <button
          type="button"
          className="icon-btn"
          onClick={toggleTheme}
          title="Toggle theme"
          aria-label="Toggle theme"
        >
          {theme === "dark" ? (
            <Moon size={18} />
          ) : (
            <Sun size={18} />
          )}
        </button>

        {/* User Profile */}
        <button
          type="button"
          className="user-chip"
          onClick={handleProfileClick}
          title="User Profile"
        >
          <div className="user-av">{initials}</div>

          <div className="user-info">
            <div className="uname">{userName}</div>
            <div className="urole">{loggedInRole}</div>
          </div>
        </button>

      </div>

      {/* Mobile Menu */}
      <button
        type="button"
        className="icon-btn menu-btn"
        onClick={() => setMenuOpen((open) => !open)}
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen}
        aria-controls="role-nav"
      >
        {menuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

    </header>
  );
}

export default Header;
