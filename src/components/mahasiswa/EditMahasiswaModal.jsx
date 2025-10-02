import { useEffect, useState } from "react";
import { Modal, Button, Form, Alert } from "react-bootstrap";
import { FaUserEdit } from "react-icons/fa";

const STATUS_OPTIONS = ["Lulus", "Belum Lulus", "Drop Off"];

export default function EditMahasiswaModal({ show, onHide, student, lecturers, onSubmit }) {
  const [form, setForm] = useState({
    nim: "",
    nama: "",
    angkatan: "",
    tanggal_lahir: "",
    dosen_pa_id: "",
    alamat: "",
    no_telp: "",
    no_telp_ortu: "",
    status: "Belum Lulus",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Prefill saat modal dibuka
  useEffect(() => {
    if (!show || !student) return;
    setForm({
      nim: student.nim || "",
      nama: student.nama || "",
      angkatan: student.angkatan || "",
      tanggal_lahir: student.tanggal_lahir ? String(student.tanggal_lahir).split("T")[0] : "",
      dosen_pa_id: student.dosen_pa_id || "",
      alamat: student.alamat || "",
      no_telp: student.no_telp || "",
      no_telp_ortu: student.no_telp_ortu || "",
      status: student.status || "Belum Lulus",
    });
    setError("");
  }, [show, student]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await onSubmit?.(form);
    } catch (err) {
      // onSubmit sudah melempar error message via alert di parent,
      // tapi kita tetap guard bila ada kasus khusus.
      setError("Gagal menyimpan perubahan.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered backdrop="static" size="lg">
      <Modal.Header closeButton className="text-white" style={{ backgroundColor: "#5f38d0" }}>
        <Modal.Title>
          <FaUserEdit className="me-2" /> Edit Biodata Mahasiswa
        </Modal.Title>
      </Modal.Header>

      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}

          <div className="row">
            <div className="col-md-6">
              <Form.Group className="mb-3">
                <Form.Label>NIM</Form.Label>
                <Form.Control
                  type="text"
                  name="nim"
                  value={form.nim}
                  onChange={handleChange}
                  required
                  placeholder="Contoh: 12345678"
                />
                <Form.Text className="text-muted">NIM harus unik.</Form.Text>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Nama Lengkap</Form.Label>
                <Form.Control
                  type="text"
                  name="nama"
                  value={form.nama}
                  onChange={handleChange}
                  required
                  placeholder="Contoh: Budi Santoso"
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Angkatan</Form.Label>
                <Form.Control
                  type="number"
                  name="angkatan"
                  value={form.angkatan}
                  onChange={handleChange}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Tanggal Lahir</Form.Label>
                <Form.Control
                  type="date"
                  name="tanggal_lahir"
                  value={form.tanggal_lahir}
                  onChange={handleChange}
                />
              </Form.Group>
            </div>

            <div className="col-md-6">
              <Form.Group className="mb-3">
                <Form.Label>Dosen PA</Form.Label>
                <Form.Select
                  name="dosen_pa_id"
                  value={form.dosen_pa_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">-- Pilih Dosen PA --</option>
                  {lecturers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.nip} — {d.nama}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Alamat</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name="alamat"
                  value={form.alamat}
                  onChange={handleChange}
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Nomor Telepon</Form.Label>
                <Form.Control
                  type="text"
                  name="no_telp"
                  value={form.no_telp}
                  onChange={handleChange}
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Nomor Orangtua/Wali</Form.Label>
                <Form.Control
                  type="text"
                  name="no_telp_ortu"
                  value={form.no_telp_ortu}
                  onChange={handleChange}
                />
              </Form.Group>

              <Form.Group className="mb-1">
                <Form.Label>Status Mahasiswa</Form.Label>
                <Form.Select name="status" value={form.status} onChange={handleChange} required>
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </div>
          </div>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={onHide} disabled={submitting}>
            Batal
          </Button>
          <Button variant="primary" type="submit" disabled={submitting}>
            {submitting ? "Menyimpan..." : "Simpan Perubahan"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
