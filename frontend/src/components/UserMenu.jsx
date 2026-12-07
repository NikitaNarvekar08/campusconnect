import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, Inbox, LayoutDashboard, LogOut, Package, User } from "lucide-react";

import { useAuth } from "../hooks/useAuth";

export default function UserMenu() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    function handleClick(event) {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const initial = (user.full_name || user.email).charAt(0).toUpperCase();
  const close = () => setOpen(false);

  async function handleLogout() {
    close();
    await logout();
    navigate("/");
  }

  return (
    <div className="user-menu" ref={ref}>
      <button
        type="button"
        className="avatar"
        onClick={() => setOpen(!open)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
      >
        {initial}
      </button>

      {open && (
        <div className="menu" role="menu">
          <div className="menu__header">
            <strong>{user.full_name || "Student"}</strong>
            <span className="muted">{user.email}</span>
          </div>
          <Link to="/dashboard" className="menu__item" onClick={close}>
            <LayoutDashboard size={18} /> Dashboard
          </Link>
          <Link to="/my-listings" className="menu__item" onClick={close}>
            <Package size={18} /> My listings
          </Link>
          <Link to="/wishlist" className="menu__item" onClick={close}>
            <Heart size={18} /> Wishlist
          </Link>
          <Link to="/requests" className="menu__item" onClick={close}>
            <Inbox size={18} /> Requests
          </Link>
          <Link to="/profile" className="menu__item" onClick={close}>
            <User size={18} /> Profile
          </Link>
          <button type="button" className="menu__item menu__item--danger" onClick={handleLogout}>
            <LogOut size={18} /> Log out
          </button>
        </div>
      )}
    </div>
  );
}