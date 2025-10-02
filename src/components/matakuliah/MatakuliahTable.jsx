// src/components/matakuliah/MatakuliahTable.jsx
import { useMemo, useState } from "react";
import { FaSort, FaSortDown, FaSortUp, FaEdit, FaTrash, FaSearch } from "react-icons/fa";

export default function MatakuliahTable({
  data = [],
  onEdit,
  onDelete,
  // filter props (dikontrol di page, UI di tabel)
  kategoriOptions = [],
  kurikulumOptions = [],
  kategoriValue = "",
  kurikulumValue = "",
  onKategoriChange,
  onKurikulumChange,
}) {
  const [sortKey, setSortKey] = useState(null);      // "kode_mk" | "nama_mk" | "sks" | "kurikulum" | "nama_kategori"
  const [sortOrder, setSortOrder] = useState("asc"); // "asc" | "desc"
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // ==== Filter (kategori & kurikulum) + Search ====
  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return (data || []).filter((m) => {
      const matchKategori =
        kategoriValue ? String(m?.kategori_id ?? m?.id_kategori ?? "") === String(kategoriValue) : true;
      const matchKurikulum =
        kurikulumValue ? String(m?.kurikulum ?? "") === String(kurikulumValue) : true;

      if (!q) return matchKategori && matchKurikulum;

      const kode = String(m?.kode_mk ?? "").toLowerCase();
      const nama = String(m?.nama_mk ?? "").toLowerCase();
      const sks  = String(m?.sks ?? "").toLowerCase();
      const kur  = String(m?.kurikulum ?? "").toLowerCase();
      const kat  = String(m?.nama_kategori ?? "").toLowerCase();

      const matchSearch = kode.includes(q) || nama.includes(q) || sks.includes(q) || kur.includes(q) || kat.includes(q);
      return matchKategori && matchKurikulum && matchSearch;
    });
  }, [data, searchTerm, kategoriValue, kurikulumValue]);

  // ==== Sorting ====
  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    return [...filtered].sort((a, b) => {
      const A = a?.[sortKey];
      const B = b?.[sortKey];
      if (typeof A === "number" && typeof B === "number") {
        return sortOrder === "asc" ? A - B : B - A;
      }
      return sortOrder === "asc"
        ? String(A ?? "").localeCompare(String(B ?? ""))
        : String(B ?? "").localeCompare(String(A ?? ""));
    });
  }, [filtered, sortKey, sortOrder]);

  // ==== Pagination ====
  const totalPages = Math.max(1, Math.ceil(sorted.length / itemsPerPage));
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return sorted.slice(start, start + itemsPerPage);
  }, [sorted, currentPage, itemsPerPage]);

  // ==== Helpers ====
  const handleSort = (key) => {
    if (sortKey === key) setSortOrder((p) => (p === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortOrder("asc"); }
  };

  const renderSortIcon = (key) => {
    if (sortKey !== key) return <FaSort className="ms-1 text-muted" />;
    return sortOrder === "asc"
      ? <FaSortUp className="ms-1 text-muted" />
      : <FaSortDown className="ms-1 text-muted" />;
  };

  return (
    <div className="table-container bg-white p-4 rounded shadow">
      {/* Toolbar: Search + Filter Kategori/Kurikulum + Per Page */}
      <div className="row g-3 mb-4">
        {/* Search */}
        <div className="col-lg-6">
          <label className="form-label">Cari</label>
          <div className="input-group">
            <span className="input-group-text bg-white border-end-0">
              <FaSearch className="text-muted" />
            </span>
            <input
              type="text"
              className="form-control border-start-0"
              placeholder="Cari kode, nama, SKS, kurikulum, atau kategori…"
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            />
          </div>
        </div>

        {/* Filter Kategori */}
        <div className="col-6 col-lg-3">
          <label className="form-label">Kategori</label>
          <select
            className="form-select"
            value={kategoriValue}
            onChange={(e) => { onKategoriChange?.(e.target.value); setCurrentPage(1); }}
          >
            <option value="">Semua</option>
            {kategoriOptions.map((k) => (
              <option key={k.id} value={k.id}>{k.nama_kategori}</option>
            ))}
          </select>
        </div>

        {/* Filter Kurikulum */}
        <div className="col-6 col-lg-2">
          <label className="form-label">Kurikulum</label>
          <select
            className="form-select"
            value={kurikulumValue}
            onChange={(e) => { onKurikulumChange?.(e.target.value); setCurrentPage(1); }}
          >
            <option value="">Semua</option>
            {kurikulumOptions.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>

        {/* Per Page */}
        <div className="col-6 col-lg-1">
          <label className="form-label">Tampil</label>
          <select
            className="form-select"
            value={itemsPerPage}
            onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }}
          >
            {[5,10,25,50,100,150].map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead className="text-white" style={{ backgroundColor: "#4630c2" }}>
            <tr>
              <th style={{ width: 60 }}>No</th>

              <th style={{ cursor: "pointer", minWidth: 120 }} onClick={() => handleSort("kode_mk")}>
                Kode MK {renderSortIcon("kode_mk")}
              </th>

              <th style={{ cursor: "pointer" }} onClick={() => handleSort("nama_mk")}>
                Nama Matakuliah {renderSortIcon("nama_mk")}
              </th>

              <th style={{ width: 90, cursor: "pointer" }} onClick={() => handleSort("sks")}>
                SKS {renderSortIcon("sks")}
              </th>

              <th style={{ width: 130, cursor: "pointer" }} onClick={() => handleSort("kurikulum")}>
                Kurikulum {renderSortIcon("kurikulum")}
              </th>

              <th style={{ minWidth: 160, cursor: "pointer" }} onClick={() => handleSort("nama_kategori")}>
                Kategori {renderSortIcon("nama_kategori")}
              </th>

              <th className="text-center" style={{ width: 150 }}>Aksi</th>
            </tr>
          </thead>

          <tbody>
            {paginated.map((m, idx) => (
              <tr key={m.id}>
                <td>{(currentPage - 1) * itemsPerPage + idx + 1}</td>
                <td className="fw-semibold">{m.kode_mk ?? "-"}</td>
                <td>{m.nama_mk ?? "-"}</td>
                <td>{m.sks ?? "-"}</td>
                <td>{m.kurikulum ?? "-"}</td>
                <td>
                  <span className="badge bg-primary bg-opacity-75 rounded-pill">
                    {m.nama_kategori ?? "-"}
                  </span>
                </td>
                <td className="text-center">
                  <div className="btn-group">
                    <button
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => onEdit?.(m)}
                      title="Edit matakuliah"
                    >
                      <FaEdit />
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => onDelete?.(m.id)}
                      title="Hapus matakuliah"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {paginated.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center text-muted">Tidak ada data.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="d-flex justify-content-between align-items-center mt-3">
        <div className="text-muted small">
          Menampilkan {sorted.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1} –{" "}
          {Math.min(currentPage * itemsPerPage, sorted.length)} dari {sorted.length} data
        </div>
        <nav>
          <ul className="pagination mb-0">
            <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
              <button className="page-link" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}>
                &laquo;
              </button>
            </li>
            {Array.from({ length: totalPages }, (_, i) => (
              <li key={i} className={`page-item ${currentPage === i + 1 ? "active" : ""}`}>
                <button className="page-link" onClick={() => setCurrentPage(i + 1)}>
                  {i + 1}
                </button>
              </li>
            ))}
            <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
              <button className="page-link" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}>
                &raquo;
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  );
}
                                                                 