// src/components/mahasiswa/CoursesSectionModal.jsx
import { useEffect, useState } from "react";
import { Modal, Button } from "react-bootstrap";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/axios";
import { FaPlus, FaTrash, FaTags, FaCheckCircle } from "react-icons/fa";

export default function CoursesSection({ studentId, onAddCoursesClick }) {
  const { token } = useAuth();
  const [courses, setCourses] = useState([]);
  const [totalSks, setTotalSks] = useState(0);
  const [loading, setLoading] = useState(true);

  // modal sukses tambah MK
  const [success, setSuccess] = useState(null);
  // success = {
  //   message: string,
  //   nama_mahasiswa: string,
  //   nim_mahasiswa: string,
  //   matakuliah: string[], // nama MK
  //   warning: string
  // }

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/mahasiswa/${studentId}/matakuliah`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const list = res.data?.matakuliah || [];
      setCourses(list);
      setTotalSks(Number(res.data?.total_sks || 0));
    } catch (err) {
      console.error("Failed to load courses:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();

    // refresh listener (dipakai saat add/delete dari tempat lain)
    const refreshHandler = (e) => {
      if (String(e.detail?.id) === String(studentId)) fetchCourses();
    };
    window.addEventListener("mhs:mk:refresh", refreshHandler);

    // sukses add listener → buka modal sukses
    const addedHandler = (e) => {
      const data = e.detail || {};
      // simpan payload ke modal
      setSuccess({
        message: data?.message || "Matakuliah berhasil dilulusi.",
        nama_mahasiswa: data?.nama_mahasiswa || "",
        nim_mahasiswa: data?.nim_mahasiswa || "",
        matakuliah: Array.isArray(data?.matakuliah) ? data.matakuliah : [],
        warning: data?.warning || "",
      });
      // sekaligus refresh tabel
      fetchCourses();
    };
    window.addEventListener("mhs:mk:added", addedHandler);

    return () => {
      window.removeEventListener("mhs:mk:refresh", refreshHandler);
      window.removeEventListener("mhs:mk:added", addedHandler);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentId, token]);

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm("Hapus kelulusan mata kuliah ini?")) return;
    try {
      await api.delete(`/mahasiswa/${studentId}/matakuliah/${courseId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCourses((prev) => prev.filter((c) => c.matakuliah_id !== courseId));
      const deleted = courses.find((c) => c.matakuliah_id === courseId);
      setTotalSks((t) => t - Number(deleted?.sks || 0));
      alert("Berhasil menghapus mata kuliah dari mahasiswa.");
    } catch (err) {
      alert(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Gagal menghapus mata kuliah"
      );
    }
  };

  return (
    <div className="bg-white rounded shadow-sm p-4 mb-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="fw-bold text-primary m-0">
          <FaTags className="me-2" />
          Mata Kuliah Dilulusi
        </h4>
        <button className="btn btn-primary btn-sm" onClick={onAddCoursesClick}>
          <FaPlus className="me-1" /> Tambah Mata Kuliah
        </button>
      </div>

      {loading ? (
        <p className="text-muted">Memuat data mata kuliah…</p>
      ) : (
        <>
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead className="text-white" style={{ backgroundColor: "#4630c2" }}>
                <tr>
                  <th>No</th>
                  <th>Kode MK</th>
                  <th>Mata Kuliah</th>
                  <th>SKS</th>
                  <th>Kategori</th>
                  <th>Kurikulum</th>
                  <th>Konversi</th>
                  <th className="text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {courses.length > 0 ? (
                  courses.map((c, idx) => (
                    <tr key={c.matakuliah_id}>
                      <td>{idx + 1}</td>
                      <td>{c.kode_mk || "-"}</td>
                      <td>{c.nama_mk || "-"}</td>
                      <td>{c.sks ?? "-"}</td>
                      <td>{c.kategori || c.nama_kategori || "-"}</td>
                      <td>{c.kurikulum ?? "-"}</td>
                      <td>
                        {c.konversi ? (
                          <span className="badge bg-warning text-dark">
                            {c.konversi}
                          </span>
                        ) : (
                          <span className="text-muted">-</span>
                        )}
                      </td>
                      <td className="text-center">
                        <button
                          className="btn btn-sm btn-outline-danger"
                          title="Batalkan kelulusan matakuliah"
                          onClick={() => handleDeleteCourse(c.matakuliah_id)}
                        >
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="text-center text-muted">
                      Tidak ada data mata kuliah.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="fw-bold text-end mt-3">Total SKS: {totalSks}</div>
        </>
      )}

      {/* Modal sukses tambah MK */}
   
    </div>
  );
}
