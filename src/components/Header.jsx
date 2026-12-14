
import { useContext, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Sun, Moon, Menu, X } from "lucide-react";

import { ThemeContext } from "../helpers/ThemeContext";
import { SidebarConfig } from "../helpers/SidebarConfig";
import { getUserDetails } from "../redux/Authentication/AuthSlice";

import "../assets/styles/header.css";

function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const { theme, toggleTheme } = useContext(ThemeContext);
  const [menuOpen, setMenuOpen] = useState(false);

  const { user } = useSelector((state) => state.authAdmin);

  // Fetch complete user details after login
  useEffect(() => {
    const userId = user?._id || user?.id;

    if (userId && !user?.roleId) {
      dispatch(getUserDetails(userId));
    }
  }, [user?._id, user?.id, user?.roleId, dispatch]);

  // Logged-in user role
  const currentRole = user?.roleId?.name.toUpperCase();

  // Filter only valid SidebarConfig entries
  const visibleRoles = SidebarConfig.filter((role) => {
    const pathRole = role?.path?.split("/")?.filter(Boolean)?.[0];

    return pathRole?.toUpperCase() === currentRole;
  });

  // Find active role
  const activeRole = visibleRoles.find((role) => {
    const pathRole = role?.path?.split("/")?.filter(Boolean)?.[0];
    const currentPath = location.pathname.split("/")?.[1];

    return pathRole?.toLowerCase() === currentPath.toLowerCase();
  }) || visibleRoles[0];

  const goTo = (path) => {
    navigate(path);
    setMenuOpen(false);
  };

  const userName = user?.name;

 const initials = userName?.split(" ")
  .map((word) => word[0])
  .join("")
  .slice(0, 2)
  .toUpperCase();

  return (
    <header className="topbar">
      {/* Brand */}
      <div
        className="brand"
        onClick={() => activeRole && goTo(activeRole.path)}
        role="button"
        tabIndex={0}
      >
        <div className="brand-logo-wrap">
          <div className="brand-name">JRPRINTORY</div>
        </div>

        <div className="ind-pill">
          Printing
          <br />
          BOS
        </div>
      </div>

      {/* Role Navigation */}
      <nav
        id="role-nav"
        className={`vsw ${menuOpen ? "open" : ""}`}
        aria-label="Role navigation"
      >
        {visibleRoles.map((role) => (
          <button
            key={role.id}
            type="button"
            className="vsw-btn active"
            onClick={() => goTo(role.path)}
          >
            <span>{role.name}</span>
          </button>
        ))}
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

        {/* Theme */}
        <button
          type="button"
          className="icon-btn"
          onClick={toggleTheme}
          title="Toggle theme"
          aria-label="Toggle theme"
        >
          {theme === "dark" ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        {/* User Details */}
        <button
          type="button"
          className="user-chip"
          onClick={() =>navigate("/back-office/settings")}
          title="Open profile"
        >
          <div className="user-av">{initials}</div>

          <div className="user-info">
            <div className="uname">{userName}</div>
            <div className="urole">{currentRole}</div>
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
