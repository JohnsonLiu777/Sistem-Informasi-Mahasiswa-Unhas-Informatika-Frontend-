// src/pages/dashboard/Matakuliah.jsx
import { useEffect, useMemo, useState } from "react";
import Sidebar from "../../components/Sidebar";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/axios";

import MatakuliahTable from "../../components/matakuliah/MatakuliahTable";
import MatakuliahFormModal from "../../components/matakuliah/MatakuliahFormModal";

import KategoriTable from "../../components/matakuliah/KategoriTable";
import KategoriFormModal from "../../components/matakuliah/KategoriFormModal";

export default function MatakuliahPage() {
  const { token } = useAuth();

  // Tabs: "daftar" | "kategori"
  const [activeTab, setActiveTab] = useState("daftar");

  // ====== State Matakuliah (Tab Daftar)
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  // filter (dikontrol di page, UI di table)
  const [kategoriOptions, setKategoriOptions] = useState([]);
  const [allKurikulum, setAllKurikulum] = useState([]);
  const [kategoriId, setKategoriId] = useState("");
  const [kurikulum, setKurikulum] = useState("");

  // modal add/edit MK
  const [showForm, setShowForm] = useState(false);
  const [editRow, setEditRow] = useState(null);

  // ====== State Kategori (Tab Kategori)
  const [kats, setKats] = useState([]);
  const [katLoading, setKatLoading] = useState(true);
  const [katErr, setKatErr] = useState("");
  const [showKatForm, setShowKatForm] = useState(false);
  const [editKat, setEditKat] = useState(null);

  // -------- Helpers: Matakuliah
  const fetchKategoriOptions = async () => {
    const r = await api.get("/kategori-matakuliah", {
      headers: { Authorization: `Bearer ${token}` },
    });
    setKategoriOptions(Array.isArray(r.data) ? r.data : []);
  };

  const preloadAllKurikulum = async () => {
    const r = await api.get("/matakuliah/filter", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const uniq = new Set(
      (Array.isArray(r.data) ? r.data : [])
        .map((x) => x?.kurikulum)
        .filter((v) => v !== null && v !== undefined && v !== "")
    );
    setAllKurikulum([...uniq].sort((a, b) => Number(b) - Number(a)));
  };

  const fetchMatakuliah = async () => {
    setLoading(true);
    setErr("");
    try {
      const qs = new URLSearchParams();
      if (kategoriId) qs.append("kategori_id", kategoriId);
      if (kurikulum) qs.append("kurikulum", kurikulum);

      const url = "/matakuliah/filter" + (qs.toString() ? `?${qs}` : "");
      const r = await api.get(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = Array.isArray(r.data) ? r.data : [];
      setItems([...data].sort((a, b) => Number(b.id) - Number(a.id)));
    } catch (e) {
      setErr(
        e?.response?.data?.error ||
          e?.response?.data?.message ||
          "Gagal memuat matakuliah."
      );
    } finally {
      setLoading(false);
    }
  };

  // -------- Helpers: Kategori
  const fetchKategori = async () => {
    setKatLoading(true);
    setKatErr("");
    try {
      const r = await api.get("/kategori-matakuliah", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setKats(Array.isArray(r.data) ? r.data : []);
    } catch (e) {
      setKatErr(
        e?.response?.data?.error ||
          e?.response?.data?.message ||
          "Gagal memuat kategori matakuliah."
      );
    } finally {
      setKatLoading(false);
    }
  };

  // -------- Effects awal
  useEffect(() => {
    (async () => {
      await Promise.all([fetchKategoriOptions(), preloadAllKurikulum()]);
      await fetchMatakuliah();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Fetch daftar MK setiap filter berubah
  useEffect(() => {
    fetchMatakuliah();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kategoriId, kurikulum]);

  // kurikulum options = union master preload + kurikulum data saat ini
  const kurikulumOptions = useMemo(() => {
    const now = new Set(
      items
        .map((x) => x?.kurikulum)
        .filter((v) => v !== null && v !== undefined && v !== "")
    );
    const union = new Set([...allKurikulum, ...now]);
    return [...union].sort((a, b) => Number(b) - Number(a));
  }, [allKurikulum, items]);

  // -------- Handlers MK
  const handleAdd = () => {
    setEditRow(null);
    setShowForm(true);
  };
  const handleEdit = (row) => {
    setEditRow(row);
    setShowForm(true);
  };
  const handleDelete = async (id) => {
    if (!confirm("Hapus matakuliah ini?")) return;
    try {
      await api.delete(`/matakuliah/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setItems((prev) => prev.filter((x) => x.id !== id));
    } catch (e) {
      alert(
        e?.response?.data?.error ||
          e?.response?.data?.message ||
          "Gagal menghapus matakuliah."
      );
    }
  };

  // ⬇️ Versi diperbaiki: lengkapi nama_kategori + selalu refresh dari server
  const handleSaved = async (saved) => {
    // Lengkapi nama_kategori secara lokal dari master kategoriOptions
    const kat = kategoriOptions.find(
      (k) => String(k.id) === String(saved?.kategori_id)
    );
    const enriched = {
      ...saved,
      nama_kategori: kat?.nama_kategori ?? saved?.nama_kategori,
    };

    if (editRow?.id) {
      // edit: merge by id
      setItems((prev) =>
        prev.map((x) => (x.id === editRow.id ? { ...x, ...enriched } : x))
      );
    } else {
      // add: prepend
      setItems((prev) => [enriched, ...prev]);
    }

    // maintain kurikulum options lokal
    if (saved?.kurikulum) {
      setAllKurikulum((prev) => {
        const s = new Set(prev);
        s.add(saved.kurikulum);
        return [...s].sort((a, b) => Number(b) - Number(a));
      });
    }

    // Penting: refresh dari server untuk konsistensi (termasuk join nama_kategori dari backend)
    await fetchMatakuliah();
  };

  // -------- Handlers Kategori
  const handleKatAdd = () => {
    setEditKat(null);
    setShowKatForm(true);
  };
  const handleKatSaved = (saved, mode) => {
    if (mode === "edit") {
      setKats((prev) => prev.map((x) => (x.id === saved.id ? saved : x)));
      setKategoriOptions((prev) => prev.map((x) => (x.id === saved.id ? saved : x)));
    } else {
      setKats((prev) => [saved, ...prev]);
      setKategoriOptions((prev) => [saved, ...prev]);
    }
  };
  const handleKatDelete = async (id) => {
    if (!confirm("Hapus kategori ini?")) return;
    try {
      await api.delete(`/kategori-matakuliah/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setKats((prev) => prev.filter((x) => x.id !== id));
      setKategoriOptions((prev) => prev.filter((x) => x.id !== id));
      // jika filter saat ini memakai kategori yang dihapus → reset
      setKategoriId((prev) => (String(prev) === String(id) ? "" : prev));
    } catch (e) {
      alert(
        e?.response?.data?.error ||
          e?.response?.data?.message ||
          "Gagal menghapus kategori."
      );
    }
  };

  const resetFilters = () => {
    setKategoriId("");
    setKurikulum("");
  };

  return (
    <div className="d-flex">
      <Sidebar />
      <div className="flex-grow-1" style={{ marginLeft: 250 }}>
        <div className="container py-4">
          {/* Header + Tabs */}
          <div
            className="bg-white rounded shadow px-4 py-3 mb-3"
            style={{ borderLeft: "5px solid #5f38d0" }}
          >
            <div className="d-flex justify-content-between align-items-center">
              <div className="d-flex align-items-center">
                <i
                  className="bi bi-journal-bookmark-fill me-2"
                  style={{ fontSize: 28, color: "#5f38d0" }}
                />
                <h4 className="mb-0 fw-bold text-dark">Matakuliah</h4>
              </div>

              <div className="d-flex gap-2">
                {activeTab === "daftar" && (
                  <button className="btn btn-primary" onClick={handleAdd}>
                    <i className="bi bi-plus-lg me-1" /> Tambah MK
                  </button>
                )}
                {activeTab === "kategori" && (
                  <button className="btn btn-primary" onClick={handleKatAdd}>
                    <i className="bi bi-plus-lg me-1" /> Tambah Kategori
                  </button>
                )}
              </div>
            </div>

            {/* Tabs */}
            <ul className="nav nav-tabs mt-3">
              <li className="nav-item">
                <button
                  className={`nav-link ${activeTab === "daftar" ? "active" : ""}`}
                  onClick={() => setActiveTab("daftar")}
                >
                  Daftar
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link ${activeTab === "kategori" ? "active" : ""}`}
                  onClick={async () => {
                    setActiveTab("kategori");
                    await fetchKategori(); // refresh saat masuk tab kategori
                  }}
                >
                  Kategori
                </button>
              </li>
            </ul>
          </div>

          {/* ======= Tab Daftar ======= */}
          {activeTab === "daftar" && (
            <>
              {loading && <p className="text-muted">🔄 Memuat matakuliah…</p>}
              {err && <div className="alert alert-danger">{err}</div>}
              {!loading && !err && (
                <MatakuliahTable
                  data={items}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  // filter di bawah search
                  kategoriOptions={kategoriOptions}
                  kurikulumOptions={kurikulumOptions}
                  kategoriValue={kategoriId}
                  kurikulumValue={kurikulum}
                  onKategoriChange={setKategoriId}
                  onKurikulumChange={setKurikulum}
                  onResetFilters={resetFilters}
                />
              )}
            </>
          )}

          {/* ======= Tab Kategori ======= */}
          {activeTab === "kategori" && (
            <div className="bg-white rounded shadow p-3">
              {katLoading && <p className="text-muted">🔄 Memuat kategori…</p>}
              {katErr && <div className="alert alert-danger">{katErr}</div>}
              {!katLoading && !katErr && (
                <KategoriTable
                  data={kats}
                  onEdit={(row) => { setEditKat(row); setShowKatForm(true); }}
                  onDelete={handleKatDelete}
                />
              )}
              <div className="small text-muted mt-2">
                Catatan: Kategori dengan ID <strong>3</strong> (Kerja Praktek), <strong>4</strong> (Seminar Hasil), dan <strong>5</strong> (Skripsi) bersifat tetap dan tidak dapat dihapus.
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal MK */}
      <MatakuliahFormModal
        show={showForm}
        onHide={() => setShowForm(false)}
        initial={editRow}
        onSuccess={handleSaved}
        onImported={fetchMatakuliah}  // ⬅️ Refresh tabel setelah import (full/partial)
      />

      {/* Modal Kategori */}
      <KategoriFormModal
        show={showKatForm}
        onHide={() => setShowKatForm(false)}
        initial={editKat}
        onSuccess={handleKatSaved}
      />
    </div>
  );
}
