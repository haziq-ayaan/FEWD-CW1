import { NavLink, useNavigate } from "react-router-dom";
import Brand from "../common/Brand";
import ThemeToggle from "./ThemeToggle";
import useAuth from "../../hooks/useAuth";

// Main navigation. NavLink adds the "active" class to the current page's link,
// and aria-current="page" so screen readers announce which page is selected.
const links = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/tasks", label: "Tasks" },
  { to: "/calendar", label: "Calendar" },
];

export default function SiteHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Brand to="/dashboard" />

        <nav className="main-nav" aria-label="Main">
          <ul>
            {links.map((link) => (
              <li key={link.to}>
                <NavLink to={link.to}>{link.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="user-menu">
          <ThemeToggle />
          {user && <span className="user-menu__name">Signed in as {user.username}</span>}
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}
