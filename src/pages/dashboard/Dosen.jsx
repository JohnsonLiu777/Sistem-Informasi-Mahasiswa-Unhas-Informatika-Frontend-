// src/pages/dashboard/Dosen.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import Sidebar from "../../components/Sidebar";
import DosenTable from "../../components/DosenTable";
import DosenFormModal from "../../components/DosenFormModal";
import DosenStatsTab from "../../components/dosen/DosenStatsTab";
import { Modal, Button } from "react-bootstrap";
import { FaCheckCircle } from "react-icons/fa";

export default function DosenPage() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("daftar"); // "daftar" | "statistik"

  const [dosen, setDosen] = useState([]);
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);

  // ✅ state untuk modal sukses tambah dosen
  // { message, data: { id, nip, nama } }
  const [successAdd, setSuccessAdd] = useState(null);

  // 👉 Helper: broadcast perubahan data dosen ke seluruh app (dipakai DosenStatsTab)
  const dispatchDosenChanged = (action, id) => {
    try {
      window.dispatchEvent(
        new CustomEvent("dosen:changed", { detail: { action, id } })
      );
    } catch {
      // no-op
    }
  };

  const fetchDosen = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/dosen", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const sorted = [...(Array.isArray(res.data) ? res.data : [])].sort(
        (a, b) => Number(b.id) - Number(a.id)
      );
      setDosen(sorted);
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Gagal memuat data dosen."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDosen();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleViewDetail = (id) => navigate(`/dosen/${id}`);

  const handleDelete = async (id) => {
    if (
      !window.confirm(
        "Yakin ingin menghapus dosen ini? Tindakan ini permanen."
      )
    )
      return;
    try {
      await api.delete(`/dosen/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDosen((prev) => prev.filter((d) => d.id !== id));

      // 🔔 NEW: beri tahu tab statistik agar refresh
      dispatchDosenChanged("delete", id);
    } catch (err) {
      alert(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Gagal menghapus dosen."
      );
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
                <i
                  className="bi bi-person-badge-fill me-2"
                  style={{ fontSize: 28, color: "#5f38d0" }}
                />
                <h4 className="mb-0 fw-bold text-dark">Dosen</h4>
              </div>
              <div className="d-flex gap-2">
                {activeTab === "daftar" && (
                  <button
                    className="btn btn-primary"
                    onClick={() => setShowModal(true)}
                  >
                    <i className="bi bi-plus-lg me-1" /> Tambah Dosen
                  </button>
                )}
              </div>
            </div>

            {/* Nav Tabs */}
            <ul className="nav nav-tabs mt-3">
              <li className="nav-item">
                <button
                  className={`nav-link ${
                    activeTab === "daftar" ? "active" : ""
                  }`}
                  onClick={() => setActiveTab("daftar")}
                >
                  Daftar
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link ${
                    activeTab === "statistik" ? "active" : ""
                  }`}
                  onClick={() => setActiveTab("statistik")}
                >
                  Statistik
                </button>
              </li>
            </ul>
          </div>

          {/* Tab Content */}
          {activeTab === "daftar" && (
            <>
              {isLoading && (
                <p className="text-muted">🔄 Memuat data dosen...</p>
              )}
              {error && <div className="alert alert-danger">{error}</div>}

              {!isLoading && dosen.length > 0 && (
                <DosenTable
                  data={dosen}
                  onDetail={handleViewDetail}
                  onDelete={handleDelete}
                />
              )}

              {!isLoading && dosen.length === 0 && !error && (
                <div className="alert alert-warning">Data dosen kosong.</div>
              )}
            </>
          )}

          {activeTab === "statistik" && <DosenStatsTab />}
        </div>
      </div>

      {/* Modal Tambah Dosen */}
      <DosenFormModal
        show={showModal}
        onHide={() => setShowModal(false)}
        onSuccess={(newDosen) => {
          // refresh list + tampilkan modal sukses
          setDosen((prev) => [newDosen, ...prev]);
          setShowModal(false);
          setSuccessAdd({
            message: "Dosen berhasil ditambahkan.",
            data: newDosen || {},
          });

          // 🔔 NEW: beri tahu tab statistik agar refresh
          dispatchDosenChanged("create", newDosen?.id);
        }}
      />

      {/* ✅ Modal Sukses Tambah Dosen */}
      {successAdd && (
        <Modal show onHide={() => setSuccessAdd(null)} centered>
          <Modal.Header closeButton className="border-0">
            <Modal.Title className="d-flex align-items-center gap-2">
              <FaCheckCircle className="text-success" />
              Dosen Ditambahkan
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div className="mb-2">{successAdd.message}</div>

            <div className="p-3 bg-light rounded border">
              <div className="mb-2">
                <span className="text-muted">Nama:</span>{" "}
                <strong>{successAdd.data?.nama || "-"}</strong>
              </div>
              <div className="mb-0">
                <span className="text-muted">NIP:</span>{" "}
                <strong>{successAdd.data?.nip || "-"}</strong>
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
    </div>
  );
}
