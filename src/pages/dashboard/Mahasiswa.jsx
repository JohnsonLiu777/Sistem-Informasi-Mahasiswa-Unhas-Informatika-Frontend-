// src/pages/Mahasiswa.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import MahasiswaTable from "../../components/MahasiswaTable";
import Sidebar from "../../components/Sidebar";
import MahasiswaFormModal from "../../components/MahasiswaFormModal";
import ImportMatakuliahExcelModal from "../../components/ImportMatakuliahExcelModal";
import ExportAngkatanModal from "../../components/ExportAngkatanModal";
import DeleteAngkatanModal from "../../components/DeleteAngkatanModal";

import { Modal, Button } from "react-bootstrap";
import { FaCheckCircle } from "react-icons/fa";

export default function AdminDashboard() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [mahasiswa, setMahasiswa] = useState([]);
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showImportMK, setShowImportMK] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [successAdd, setSuccessAdd] = useState(null);

  const headers = { Authorization: `Bearer ${token}` };

  const fetchMahasiswa = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/mahasiswa/detail/filter", { headers });
      const arr = Array.isArray(res.data) ? res.data : [];
      arr.sort((a, b) => Number(b.id) - Number(a.id));
      setMahasiswa(arr);
    } catch (err) {
      setError(err?.response?.data?.message || "Gagal memuat data mahasiswa.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchMahasiswa();
  }, [token]); // eslint-disable-line

  const handleAddMahasiswaSuccess = (created) => {
    setShowModal(false);
    fetchMahasiswa();
    setSuccessAdd({
      message: "Mahasiswa berhasil ditambahkan.",
      data: created || {},
    });
  };

  const handleLogout = async () => {
    try {
      if (typeof logout === "function") await logout();
      else {
        localStorage.removeItem("token");
        window.location.href = "/login";
      }
    } catch {
      window.location.href = "/login";
    }
  };

  const openSidebar = () => {
    window.dispatchEvent(new CustomEvent("sidebar:toggle"));
  };

  return (
    <div className="d-flex">
      <Sidebar />

      {/* Konten mengikuti kelas with-sidebar (diatur via CSS) */}
      <main className="flex-grow-1 with-sidebar">
        <div className="container py-4">
          {/* Header */}
          <div
            className="bg-white rounded shadow d-flex justify-content-between align-items-center px-3 px-sm-4 py-3 mb-4"
            style={{ borderLeft: "5px solid #5f38d0" }}
          >
            <div className="d-flex align-items-center">
              {/* Hamburger: tampil hanya di mobile */}
              <button
                className="btn btn-link btn-icon d-lg-none me-2"
                onClick={openSidebar}
                aria-label="Buka menu"
                aria-controls="sidenav"
                aria-expanded="false"
                title="Menu"
              >
                <i className="bi bi-list" style={{ fontSize: 26 }} />
              </button>

              <i
                className="bi bi-mortarboard-fill me-2"
                style={{ fontSize: 28, color: "#5f38d0" }}
              />
              <h4 className="mb-0 fw-bold text-dark">Daftar Mahasiswa</h4>
            </div>

            {/* Aksi kanan: Update Matakuliah, Tambah, Logout */}
            <div className="d-flex gap-2">
              <button
                className="btn btn-primary"
                onClick={() => setShowModal(true)}
              >
                <i className="bi bi-plus-lg me-1" />
                <span className="d-none d-sm-inline">Tambah Mahasiswa</span>
              </button>

                <button
                className="btn btn-success"
                onClick={() => setShowImportMK(true)}
                title="Import Excel Matakuliah Lulus"
              >
                <i className="bi bi-upload me-1" />
                <span className="d-none d-sm-inline">Update Matakuliah</span>
              </button>

                 <button className="btn btn-secondary" onClick={() => setShowExport(true)} title="Backup CSV by Angkatan">
                <i className="bi bi-download me-1" />
                <span className="d-none d-sm-inline">Backup CSV</span>
              </button>

              <button className="btn btn-danger" onClick={() => setShowDelete(true)} title="Hapus Massal by Angkatan">
                <i className="bi bi-trash me-1" />
                <span className="d-none d-sm-inline">Hapus Angkatan</span>
            </button>
            </div>
          </div>

          {/* Status */}
          {isLoading && <p className="text-muted">🔄 Memuat data mahasiswa…</p>}
          {error && <div className="alert alert-danger">{error}</div>}

          {/* Tabel */}
          {!isLoading && mahasiswa.length > 0 && (
            <MahasiswaTable data={mahasiswa} onRefresh={fetchMahasiswa} />
          )}
          {!isLoading && mahasiswa.length === 0 && !error && (
            <div className="alert alert-warning">Data mahasiswa kosong.</div>
          )}
        </div>
      </main>

      {/* Modal Tambah Mahasiswa */}
      <MahasiswaFormModal
        show={showModal}
        onHide={() => setShowModal(false)}
        onSuccess={handleAddMahasiswaSuccess}
      />

      {/* Modal Import MK Lulus (massive via Excel) */}
      <ImportMatakuliahExcelModal
        show={showImportMK}
        onHide={() => setShowImportMK(false)}
        onAfterImport={() => {
          // Optional: jika ada kolom yang terpengaruh di daftar,
          // kamu bisa refresh data agar terlihat up-to-date.
          // fetchMahasiswa();
        }}
      />

      {/* Modal Export Mahasiswa Per Angkatan */}
      <ExportAngkatanModal
        show={showExport}
        onHide={() => setShowExport(false)}
        mahasiswa={mahasiswa}
      />


      {/* Modal Delete Mahasiswa Per Angkatan */}
      <DeleteAngkatanModal
        show={showDelete}
        onHide={() => setShowDelete(false)}
        mahasiswa={mahasiswa}
        onDeleted={() => {
          // refresh daftar setelah hapus massal
          fetchMahasiswa();
        }}
      />

      {/* Modal Sukses tambah mahasiswa */}
      {successAdd && (
        <Modal show onHide={() => setSuccessAdd(null)} centered>
          <Modal.Header closeButton className="border-0">
            <Modal.Title className="d-flex align-items-center gap-2">
              <FaCheckCircle className="text-success" />
              Mahasiswa Ditambahkan
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div className="mb-2">{successAdd.message}</div>
            <div className="p-3 bg-light rounded border">
              <div className="mb-2">
                <span className="text-muted">Nama:</span>{" "}
                <strong>{successAdd.data?.nama || "-"}</strong>
              </div>
              <div className="mb-2">
                <span className="text-muted">NIM:</span>{" "}
                <strong>{successAdd.data?.nim || "-"}</strong>
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer className="border-0">
            <Button variant="secondary" onClick={() => setSuccessAdd(null)}>
              Tutup
            </Button>
            {successAdd.data?.id && (
              <Button
                variant="primary"
                onClick={() => {
                  const id = successAdd.data.id;
                  setSuccessAdd(null);
                  navigate(`/mahasiswa/${id}`);
                }}
              >
                Lihat Detail
              </Button>
            )}
          </Modal.Footer>
        </Modal>
      )}
    </div>
  );
}
