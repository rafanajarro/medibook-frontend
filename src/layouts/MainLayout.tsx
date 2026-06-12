import { useState } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Calendar,
  Users,
  Stethoscope,
  ClipboardList,
  LogOut,
  Menu,
  X,
  Activity,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';

export default function MainLayout() {
  const { usuario, logout, hasRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'MEDICO', 'PACIENTE'] },
    { path: '/citas', label: 'Mis Citas', icon: Calendar, roles: ['PACIENTE'] },
    { path: '/agenda', label: 'Mi Agenda', icon: Calendar, roles: ['MEDICO'] },
    { path: '/horarios', label: 'Mis Horarios', icon: ClipboardList, roles: ['MEDICO'] },
    { path: '/pacientes', label: 'Pacientes', icon: Users, roles: ['ADMIN'] },
    { path: '/medicos', label: 'Médicos', icon: Stethoscope, roles: ['ADMIN'] },
    { path: '/especialidades', label: 'Especialidades', icon: Activity, roles: ['ADMIN'] },
    { path: '/auditoria', label: 'Auditoría', icon: ClipboardList, roles: ['ADMIN'] },
  ];

  const filteredMenu = menuItems.filter((item) =>
    item.roles.some((role) => hasRole(role))
  );

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 fixed lg:static z-30 w-64 h-full bg-blue-700 text-white transition-transform duration-200`}
      >
        <div className="p-4 flex items-center justify-between">
          <h1 className="text-xl font-bold">MediBook</h1>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden">
            <X size={24} />
          </button>
        </div>

        <nav className="mt-4">
          {filteredMenu.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 hover:bg-blue-600 transition-colors ${
                  isActive ? 'bg-blue-800' : ''
                }`}
              >
                <Icon size={20} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Overlay para móvil */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Contenido principal */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Navbar */}
        <header className="bg-white shadow-sm px-4 py-3 flex items-center justify-between">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden">
            <Menu size={24} />
          </button>

          <div className="flex-1" />

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium">{usuario?.nombre} {usuario?.apellido}</p>
              <p className="text-xs text-gray-500">{usuario?.roles.join(', ')}</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 hover:bg-gray-100 rounded-full"
              title="Cerrar sesión"
            >
              <LogOut size={20} />
            </button>
          </div>
        </header>

        {/* Contenido de la página */}
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}