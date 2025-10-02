// src/pages/dashboard/Admin.jsx
import { useEffect, useState } from "react";
import { Modal, Button } from "react-bootstrap";
import { FaCheckCircle, FaShieldAlt } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import AdminTable from "../../components/admin/AdminTable";
import AdminFormModal from "../../components/admin/AdminFormModal";
import AdminEditModal from "../../components/admin/AdminEditModal";

export default function AdminPage() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [admins, setAdmins] = useState([]);
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);

  const [successAdd, setSuccessAdd] = useState(null); // {message, data:{id, username, role}}
  const [editTarget, setEditTarget] = useState(null); // admin object
  const [deleteTarget, setDeleteTarget] = useState(null); // admin object
  const [deleting, setDeleting] = useState(false);

  // optional broadcast
  const dispatchAdminChanged = (action, id) => {
    try {
      window.dispatchEvent(new CustomEvent("admin:changed", { detail: { action, id } }));
    } catch {}
  };

  const fetchAdmins = async (signal) => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/admin", {
        headers: { Authorization: `Bearer ${token}` },
        signal,
      });

      // API result shape (sesuai dokumentasi)
      const list = Array.isArray(res.data?.data) ? res.data.data : [];

      // 🔒 filter keluar super_admin dari tampilan
      const onlyAdmins = list.filter((a) => a.role !== "super_admin");

      const sorted = onlyAdmins
        .map((a) => ({ ...a, id: Number(a.id) }))
        .sort((a, b) => b.id - a.id);

      setAdmins(sorted);
    } catch (err) {
      if (err?.name === "CanceledError" || err?.name === "AbortError") return;
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Gagal memuat daftar admin.";
      setError(msg);

      // Opsional: arahkan ke login jika token invalid
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        // navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchAdmins(controller.signal);
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleOpenEdit = (admin) => {
    if (admin?.role === "super_admin") return; // safeguard
    setEditTarget(admin);
  };

  const handleDelete = (admin) => {
    if (admin?.role === "super_admin") return; // safeguard
    setDeleteTarget(admin);
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deleteTarget.role === "super_admin") return;
    setDeleting(true);
    try {
      // DELETE /users/dosen/{id_admin}
      await api.delete(`/users/dosen/${deleteTarget.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAdmins((prev) => prev.filter((a) => a.id !== deleteTarget.id));
      dispatchAdminChanged("delete", deleteTarget.id);
      setDeleteTarget(null);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Gagal menghapus admin.";
      alert(msg);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="d-flex">
      <Sidebar />
      <div className="flex-grow-1" style={{ marginLeft: "250px" }}>
        <div className="container py-4">
          <div
            className="bg-white rounded shadow px-4 py-3 mb-3"
            style={{ borderLeft: "5px solid #5f38d0" }}
          >
            <div className="d-flex justify-content-between align-items-center">
              <div className="d-flex align-items-center">
                <FaShieldAlt className="me-2" style={{ fontSize: 24, color: "#5f38d0" }} />
                <h4 className="mb-0 fw-bold text-dark">Admin</h4>
              </div>
              <div>
                <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
                  <i className="bi bi-plus-lg me-1" /> Tambah Admin
                </button>
              </div>
            </div>
          </div>

          {/* Content */}
          {isLoading && <p className="text-muted">🔄 Memuat daftar admin...</p>}
          {error && <div className="alert alert-danger">{error}</div>}

          {!isLoading && !error && admins.length > 0 && (
            <AdminTable data={admins} onEdit={handleOpenEdit} onDelete={handleDelete} />
          )}

          {!isLoading && !error && admins.length === 0 && (
            <div className="alert alert-warning d-flex justify-content-between align-items-center">
              <span>Belum ada admin.</span>
              <button className="btn btn-sm btn-primary" onClick={() => setShowCreate(true)}>
                Tambah Admin
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Modal Tambah Admin */}
      <AdminFormModal
        show={showCreate}
        onHide={() => setShowCreate(false)}
        onSuccess={(newAdmin) => {
          // Optimistic add ke list
          setAdmins((prev) => [newAdmin, ...prev]);
          setShowCreate(false);
          setSuccessAdd({
            message: "Admin baru berhasil ditambahkan.",
            data: newAdmin,
          });
          dispatchAdminChanged("create", newAdmin?.id);
        }}
      />

      {/* Modal Edit Admin */}
      {editTarget && (
        <AdminEditModal
          show={!!editTarget}
          admin={editTarget}
          onHide={() => setEditTarget(null)}
          onSuccess={(updated) => {
            setAdmins((prev) =>
              prev.map((a) => (a.id === editTarget.id ? { ...a, ...updated } : a))
            );
            dispatchAdminChanged("update", editTarget.id);
            setEditTarget(null);
          }}
        />
      )}

      {/* Modal Sukses Tambah Admin */}
      {successAdd && (
        <Modal show onHide={() => setSuccessAdd(null)} centered>
          <Modal.Header closeButton className="border-0">
            <Modal.Title className="d-flex align-items-center gap-2">
              <FaCheckCircle className="text-success" />
              Admin Ditambahkan
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div className="mb-2">{successAdd.message}</div>
            <div className="p-3 bg-light rounded border">
              <div className="mb-2">
                <span className="text-muted">Username:</span>{" "}
                <strong>{successAdd.data?.username || "-"}</strong>
              </div>
              <div className="mb-0">
                <span className="text-muted">Role:</span>{" "}
                <strong>{successAdd.data?.role || "admin"}</strong>
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer className="border-0">
            <Button variant="secondary" onClick={() => setSuccessAdd(null)}>
              Tutup
            </Button>
          </Modal.Footer>
        </Modal>
      )}

      {/* Modal Konfirmasi Hapus */}
      {deleteTarget && (
        <Modal show onHide={() => setDeleteTarget(null)} centered>
          <Modal.Header closeButton>
            <Modal.Title>Hapus Admin</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            Yakin ingin menghapus{" "}
            <strong>{deleteTarget?.username || `ID ${deleteTarget?.id}`}</strong>? Tindakan
            ini permanen.
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)} disabled={deleting}>
              Batal
            </Button>
            <Button variant="danger" onClick={confirmDelete} disabled={deleting}>
              {deleting ? "Menghapus..." : "Hapus"}
            </Button>
          </Modal.Footer>
        </Modal>
      )}
    </div>
  );
}
