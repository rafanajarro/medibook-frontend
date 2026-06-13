import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import MainLayout from './layouts/MainLayout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Especialidades from './pages/Especialidades';
import Medicos from './pages/Medicos';
import Pacientes from './pages/Pacientes';
import Horarios from './pages/Horarios';
import Citas from './pages/Citas';
import Agenda from './pages/Agenda';
import Auditoria from './pages/Auditoria';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<Dashboard />} />
            <Route path="/especialidades" element={<Especialidades />} />
            <Route path="/medicos" element={<Medicos />} />
            <Route path="/pacientes" element={<Pacientes />} />
            <Route path="/horarios" element={<Horarios />} />
            <Route path="/citas" element={<Citas />} />
            <Route path="/agenda" element={<Agenda />} />
            <Route path="/auditoria" element={<Auditoria />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;