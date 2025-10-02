import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Mahasiswa from "./pages/dashboard/Mahasiswa";
import MahasiswaDetail from "./pages/dashboard/MahasiswaDetail";
import DosenPage from "./pages/dashboard/Dosen"; // tetap ada bila Anda sudah pakai sebelumnya
import DosenDetail from "./pages/dashboard/DosenDetail"; // tetap ada bila Anda sudah pakai sebelumnya
import MataKuliah from "./pages/dashboard/Matakuliah";
import Admin from "./pages/dashboard/Admin";
import RoleRoute from "./routes/RoleRoute";
import TaAdviseeList from "./pages/dashboard/TaAdviseeList";
import TaAdviseeDetail from "./pages/dashboard/TaAdviseeDetail";
import ExaminerStudents from "./pages/dashboard/ExaminerStudents";






// >>> Tambahan baru
import PaAdviseeList from "./pages/dashboard/PaAdviseeList";
import PaAdviseeDetail from "./pages/dashboard/PaAdviseeDetail";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />

      {/* Admin / SuperAdmin */}
      <Route path="/dashboard" element={<Mahasiswa />} />
      <Route path="/mahasiswa/:id" element={<MahasiswaDetail />} />
      <Route path="/matakuliah" element={<MataKuliah />} />
      <Route path="/dosen" element={<DosenPage />}/>
      <Route path="/dosen/:id" element={<DosenDetail />}/>
      <Route
        path="/admin"
        element={
          <RoleRoute allow={["super_admin"]}>
            <Admin />
          </RoleRoute>
        }
      />

   

      {/* Dosen (halaman baru khusus PA) */}
      <Route
        path="/pa"
        element={
          <RoleRoute allow={["dosen"]}>
            <PaAdviseeList />
          </RoleRoute>
        }
      />
      <Route
        path="/pa/:id"
        element={
          <RoleRoute allow={["dosen"]}>
            <PaAdviseeDetail />
          </RoleRoute>
        }
      />

      <Route path="/ta" element={<RoleRoute allow={["dosen"]}><TaAdviseeList /></RoleRoute>} />
      <Route path="/ta/:id" element={<RoleRoute allow={["dosen"]}><TaAdviseeDetail /></RoleRoute>} />
      <Route path="/pengujian" element={<ExaminerStudents />} />
      
      {/* Alias agar kompatibel dengan redirect lama dari Login */}
      <Route path="/dashboard-dosen" element={<Navigate to="/pa" replace />} />
    </Routes>
  );
}
