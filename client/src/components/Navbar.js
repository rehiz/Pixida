import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaRegCompass, FaBars } from "react-icons/fa";
import { MdHome, MdCalendarMonth, MdRateReview, MdLogout, MdExpandMore, MdPrivacyTip, MdDeleteForever } from "react-icons/md";
import DeleteAccountDialog from "./DeleteAccountDialog.js";
import { logoutUser } from "../api.js";
import { clearKept } from "../useKept.js";

const LINKS = [
  { page: "home", label: "Home", icon: MdHome, path: "/home" },
  { page: "calendar", label: "Calendar", icon: MdCalendarMonth, path: "/calendar" },
  { page: "reviews", label: "Reviews", icon: MdRateReview, path: "/reviews" },
];

export default function Navbar({ username, page }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();
  const menuRef = useRef(null);

  // Close the account menu when clicking anywhere else
  useEffect(() => {
    if (!menuOpen) return;
    function onClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [menuOpen]);

  function leave() {
    clearKept();
    localStorage.removeItem("chatHistory");
    localStorage.removeItem("ReplychatHistory");
    navigate("/", { replace: true });
  }

  async function logout() {
    try {
      await logoutUser();
      leave();
    } catch {
      // Still logged in, so don't pretend otherwise
      alert("Could not log out. Please try again.");
    }
  }

  function go(link) {
    setMenuOpen(false);
    if (link.page !== page) navigate(link.path);
  }

  // The logo forgets the last search; the Home link goes back to it
  function startOver() {
    clearKept();
    setMenuOpen(false);
    navigate("/home");
  }

  const initial = (username || "?").charAt(0).toUpperCase();

  return (
    <nav className="navbar">
      <button type="button" className="logo" onClick={startOver} aria-label="Pixida, start a new search">
        <FaRegCompass />
        <span>Pixida</span>
      </button>

      <div className="nav_links">
        {LINKS.map((link) => (
          <button
            key={link.page}
            type="button"
            className={`nav_link${page === link.page ? " active" : ""}`}
            onClick={() => go(link)}
            aria-current={page === link.page ? "page" : undefined}
          >
            <link.icon />
            {link.label}
          </button>
        ))}
      </div>

      <div className="menu_dropdown" ref={menuRef}>
        <button
          type="button"
          className={`user_chip${menuOpen ? " open" : ""}`}
          onClick={() => setMenuOpen((v) => !v)}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
        >
          <span className="avatar">{initial}</span>
          <span className="user_name">{username}</span>
          <MdExpandMore className="chevron" />
          <FaBars className="burger" />
        </button>

        {menuOpen && (
          <div className="menu_items" role="menu">
            <div className="menu_mobile_links">
              {LINKS.map((link) => (
                <button
                  key={link.page}
                  type="button"
                  role="menuitem"
                  className={page === link.page ? "active" : ""}
                  onClick={() => go(link)}
                >
                  <link.icon />
                  {link.label}
                </button>
              ))}
              <div className="menu-divider" />
            </div>
            <button type="button" role="menuitem" onClick={() => go({ path: "/privacy" })}>
              <MdPrivacyTip />
              Privacy
            </button>
            <button
              type="button"
              role="menuitem"
              className="logout-btn"
              onClick={() => {
                setMenuOpen(false);
                setDeleting(true);
              }}
            >
              <MdDeleteForever />
              Delete account
            </button>
            <button type="button" role="menuitem" className="logout-btn" onClick={logout}>
              <MdLogout />
              Log out
            </button>
          </div>
        )}
      </div>
      {deleting && <DeleteAccountDialog onClose={() => setDeleting(false)} onDeleted={leave} />}
    </nav>
  );
}
