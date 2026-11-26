import { useContext, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Sun, Moon, Menu, X } from "lucide-react";

import { ThemeContext } from "../helpers/ThemeContext";
import { SidebarConfig } from "../helpers/SidebarConfig";

import "../assets/styles/header.css";

function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useContext(ThemeContext);
  const [menuOpen, setMenuOpen] = useState(false);

  const currentRole = location.pathname.split("/")[1];

  const activeRole =
    SidebarConfig.find(
      (role) => role.path.split("/").filter(Boolean)[0] === currentRole
    ) || SidebarConfig[0];

  const goTo = (path) => {
    navigate(path);
    setMenuOpen(false);
  };

  return (
    <header className="topbar">
      {/* Brand */}
      <div
        className="brand"
        onClick={() => goTo(activeRole.path)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            goTo(activeRole.path);
          }
        }}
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

      {/* Role navigation (dropdown on mobile) */}
      <nav
        id="role-nav"
        className={`vsw ${menuOpen ? "open" : ""}`}
        aria-label="Role navigation"
      >
        {SidebarConfig.map((role) => {
          const isActive = activeRole.path === role.path;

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

      {/* Actions, theme, user */}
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

        <button
          type="button"
          className="icon-btn"
          onClick={toggleTheme}
          title="Toggle theme"
          aria-label="Toggle theme"
        >
          {theme === "dark" ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        <button
          type="button"
          className="user-chip"
          onClick={() => goTo(`${activeRole.path}`)}
          title="Open profile"
        >
          <div className="user-av">AM</div>
          <div className="user-info">
            <div className="uname">Admin</div>
            <div className="urole">Front desk</div>
          </div>
        </button>
      </div>

      {/* Mobile menu button (far right) */}
      <button
        type="button"
        className="icon-btn menu-btn"
        onClick={() => setMenuOpen((o) => !o)}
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