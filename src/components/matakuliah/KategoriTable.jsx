import { FaEdit, FaTrash } from "react-icons/fa";

const PROTECTED_IDS = new Set([3, 4, 5]);

export default function KategoriTable({ data = [], onEdit, onDelete }) {
  return (
    <div className="table-responsive">
      <table className="table table-hover align-middle">
        <thead className="table-light">
          <tr>
            <th style={{ width: 60 }}>#</th>
            <th>Nama Kategori</th>
            <th>Detail</th>
            <th style={{ width: 140 }} className="text-center">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {data.map((k, i) => {
            const locked = PROTECTED_IDS.has(Number(k.id));
            return (
              <tr key={k.id}>
                <td>{i + 1}</td>
                <td className="fw-semibold">{k.nama_kategori}</td>
                <td className="text-muted">{k.detail}</td>
                <td className="text-center">
                  <div className="btn-group">
                    <button
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => onEdit?.(k)}
                      title="Edit"
                      disabled={locked}
                    >
                      <FaEdit />
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => onDelete?.(k.id)}
                      title={locked ? "Tidak dapat dihapus" : "Hapus"}
                      disabled={locked}
                    >
                      <FaTrash />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
          {data.length === 0 && (
            <tr>
              <td colSpan={4} className="text-center text-muted">Tidak ada data.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}