import { useMemo, useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  FaUserGraduate,
  FaChalkboardTeacher,
  FaBook,
  FaUserShield,
  FaSignOutAlt,
  FaClipboardCheck,
} from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import AccountEditModal from "./AccountEditModal";

export default function Sidebar() {
  const { user, role, logout } = useAuth() || {};
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Collapse otomatis untuk layar kecil
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 992px)");
    const setByMQ = () => setCollapsed(mq.matches);
    setByMQ();
    mq.addEventListener?.("change", setByMQ);
    return () => mq.removeEventListener?.("change", setByMQ);
  }, []);

  // CSS var untuk lebar sidebar (dipakai layout utama)
  useEffect(() => {
    const width = collapsed ? "72px" : "250px";
    document.documentElement.style.setProperty("--sidebar-w", width);
    return () => document.documentElement.style.removeProperty("--sidebar-w");
  }, [collapsed]);

  // Listener toggle dari luar (mis. tombol hamburger pada list page)
  useEffect(() => {
    const handler = () => setCollapsed((c) => !c);
    window.addEventListener("sidebar:toggle", handler);
    return () => window.removeEventListener("sidebar:toggle", handler);
  }, []);

  const username = user?.username ?? "—";

  // Endpoint map (untuk modal edit akun)
  const ENDPOINT_BY_ROLE = {
    super_admin: "/me/superadmin",
    admin: "/me/admin",
    dosen: "/me/dosen",
  };
  const endpointForRole = ENDPOINT_BY_ROLE[role];
  const accountClickable = Boolean(endpointForRole);

  // Inisial avatar
  const initials = useMemo(() => {
    if (!username || username === "—") return "U";
    const clean = String(username).replace(/[^a-zA-Z0-9]/g, " ").trim();
    const parts = clean.split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }, [username]);

  // Logout final
  const confirmLogout = () => {
    logout?.();
    navigate("/");
  };

  return (
    <div
      className="d-flex flex-column text-white"
      style={{
        width: collapsed ? "72px" : "250px",
        height: "100vh",
        background: "#4630c2",
        position: "fixed",
        boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
        transition: "width .2s ease",
        zIndex: 1030,
      }}
    >
      {/* Brand */}
      <div className="d-flex align-items-center gap-2 p-3">
        <img
          src="/logo-unhas.png"
          alt="Logo UNHAS"
          width={36}
          height={36}
          style={{ objectFit: "contain" }}
        />
        {!collapsed && (
          <div>
            <h5 className="fw-bold mb-0">UNHAS</h5>
            <span className="text-white-50 small">Sistem Akademik</span>
          </div>
        )}
      </div>

      <hr className="border-light opacity-25 my-0" />

      {/* Nav */}
      <ul className="nav nav-pills flex-column mb-auto px-2 pt-2" style={{ overflowY: "auto" }}>
        {role === "dosen" ? (
          <>
            {/* Bimbingan PA */}
            <li className="nav-item">
              <NavLink
                to="/pa"
                className={({ isActive }) =>
                  "nav-link d-flex align-items-center px-3 py-2 rounded mb-2 " +
                  (isActive
                    ? "bg-white bg-opacity-10 border-start border-4 border-white text-white fw-semibold shadow-sm"
                    : "text-white")
                }
                title="Mahasiswa Bimbingan PA"
              >
                <FaChalkboardTeacher className="me-2" />
                {!collapsed && "Bimbingan PA"}
              </NavLink>
            </li>

            {/* Bimbingan TA */}
            <li className="nav-item">
              <NavLink
                to="/ta"
                className={({ isActive }) =>
                  "nav-link d-flex align-items-center px-3 py-2 rounded mb-2 " +
                  (isActive
                    ? "bg-white bg-opacity-10 border-start border-4 border-white text-white fw-semibold shadow-sm"
                    : "text-white")
                }
                title="Mahasiswa Bimbingan TA"
              >
                <FaUserGraduate className="me-2" />
                {!collapsed && "Bimbingan TA"}
              </NavLink>
            </li>

            {/* Mahasiswa Diuji */}
            <li className="nav-item">
              <NavLink
                to="/pengujian"
                className={({ isActive }) =>
                  "nav-link d-flex align-items-center px-3 py-2 rounded mb-2 " +
                  (isActive
                    ? "bg-white bg-opacity-10 border-start border-4 border-white text-white fw-semibold shadow-sm"
                    : "text-white")
                }
                title="Mahasiswa Diuji"
              >
                <FaClipboardCheck className="me-2" />
                {!collapsed && "Mahasiswa Diuji"}
              </NavLink>
            </li>
          </>
        ) : (
          <>
            {/* Menu admin/super_admin */}
            <li className="nav-item">
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  "nav-link d-flex align-items-center px-3 py-2 rounded mb-2 " +
                  (isActive
                    ? "bg-white bg-opacity-10 border-start border-4 border-white text-white fw-semibold shadow-sm"
                    : "text-white")
                }
                title="Mahasiswa"
              >
                <FaUserGraduate className="me-2" />
                {!collapsed && "Mahasiswa"}
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                to="/dosen"
                className={({ isActive }) =>
                  "nav-link d-flex align-items-center px-3 py-2 rounded mb-2 " +
                  (isActive
                    ? "bg-white bg-opacity-10 border-start border-4 border-white text-white fw-semibold shadow-sm"
                    : "text-white")
                }
                title="Dosen"
              >
                <FaChalkboardTeacher className="me-2" />
                {!collapsed && "Dosen"}
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                to="/matakuliah"
                className={({ isActive }) =>
                  "nav-link d-flex align-items-center px-3 py-2 rounded mb-2 " +
                  (isActive
                    ? "bg-white bg-opacity-10 border-start border-4 border-white text-white fw-semibold shadow-sm"
                    : "text-white")
                }
                title="Matakuliah"
              >
                <FaBook className="me-2" />
                {!collapsed && "Matakuliah"}
              </NavLink>
            </li>

            {role === "super_admin" && (
              <li className="nav-item">
                <NavLink
                  to="/admin"
                  className={({ isActive }) =>
                    "nav-link d-flex align-items-center px-3 py-2 rounded mb-2 " +
                    (isActive
                      ? "bg-white bg-opacity-10 border-start border-4 border-white text-white fw-semibold shadow-sm"
                      : "text-white")
                  }
                  title="Admin"
                >
                  <FaUserShield className="me-2" />
                  {!collapsed && "Admin"}
                </NavLink>
              </li>
            )}
          </>
        )}
      </ul>

      {/* Account info + Logout */}
      <div className="mt-auto p-3">
        <div
          className="d-flex align-items-center gap-2 bg-white bg-opacity-10 rounded p-2"
          style={{ backdropFilter: "blur(2px)", cursor: accountClickable ? "pointer" : "default" }}
          onClick={() => accountClickable && setShowEdit(true)}
          title={accountClickable ? "Klik untuk edit akun" : "Edit akun belum tersedia untuk role ini"}
        >
          <div
            className="d-flex align-items-center justify-content-center rounded-circle"
            style={{ width: 36, height: 36, background: "rgba(255,255,255,.2)", fontWeight: 700 }}
            aria-hidden="true"
          >
            {initials}
          </div>

          {!collapsed && (
            <div className="min-w-0">
              <div className="text-truncate" title={username}>
                <strong>{username}</strong>
              </div>
              <span
                className="badge text-uppercase"
                style={{ backgroundColor: "#ffffff", color: "#4630c2", fontWeight: 600 }}
                title={`Role: ${role ?? "—"}`}
              >
                {String(role || "—").toUpperCase()}
              </span>
            </div>
          )}
        </div>

        {/* Tombol Logout */}
        <button
          type="button"
          onClick={() => setShowConfirm(true)}
          className="btn btn-sm w-100 mt-2 d-flex align-items-center justify-content-center fw-semibold shadow-sm"
          style={{
            background: "#dc3545",
            color: "#fff",
            border: "1px solid rgba(0,0,0,0.08)",
            transition: "transform .08s ease, filter .12s ease",
          }}
          onMouseDown={(e) => (e.currentTarget.style.transform = "scale(0.99)")}
          onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
          onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
          title="Keluar"
        >
          <FaSignOutAlt className="me-2" aria-hidden="true" />
          {!collapsed && "Logout"}
        </button>
      </div>

      {/* Modal Konfirmasi Logout */}
      {showConfirm && (
        <>
          <div
            className="modal-backdrop fade show"
            style={{ backgroundColor: "rgba(0,0,0,.45)" }}
            onClick={() => setShowConfirm(false)}
          />
          <div className="modal fade show" role="dialog" aria-modal="true" style={{ display: "block" }}>
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content shadow-lg">
                <div className="modal-header">
                  <h5 className="modal-title">Konfirmasi Logout</h5>
                  <button
                    type="button"
                    className="btn-close"
                    aria-label="Close"
                    onClick={() => setShowConfirm(false)}
                  />
                </div>
                <div className="modal-body">
                  <p className="mb-0">Anda yakin ingin keluar dari sesi ini?</p>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-light" onClick={() => setShowConfirm(false)}>
                    Batal
                  </button>
                  <button type="button" className="btn" style={{ background: "#dc3545", color: "#fff" }} onClick={confirmLogout}>
                    Ya, Logout
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Modal edit akun (opsional) */}
      {accountClickable && (
        <AccountEditModal
          show={showEdit}
          onHide={() => setShowEdit(false)}
          endpoint={endpointForRole}
        />
      )}
    </div>
  );
}
