import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

import {
  Wallet,
  LayoutDashboard,
  ArrowLeftRight,
  PiggyBank,
  LogOut,
  Menu,
  X,
  UserCircle
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate("/login", { replace: true });
  };

  const navItems = [
    {
      path: "/dashboard",
      label: "Dashboard",
      icon: LayoutDashboard
    },
    {
      path: "/transactions",
      label: "Transactions",
      icon: ArrowLeftRight
    },
    {
      path: "/budget",
      label: "Budget",
      icon: PiggyBank
    }
  ];

  return (
    <nav className="navbar">
      <div className="navbar-container">

        {/* Website logo */}
        <NavLink
          to="/dashboard"
          className="navbar-brand"
          onClick={() => setMenuOpen(false)}
        >
          <Wallet size={28} />
          <span>Expense Tracker</span>
        </NavLink>

        {/* Mobile menu button */}
        <button
          type="button"
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>

        {/* Navigation links */}
        <div
          className={`navbar-links ${menuOpen ? "open" : ""}`}
        >
          {navItems.map(({ path, label, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}

          {/* User information */}
          <div className="navbar-user">
            <UserCircle size={23} />
            <span>{user?.name || "User"}</span>
          </div>

          {/* Logout button */}
          <button
            type="button"
            className="logout-btn"
            onClick={handleLogout}
          >
            <LogOut size={19} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;