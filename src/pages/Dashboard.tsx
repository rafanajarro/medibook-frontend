import { useAuth } from '../context/useAuth';

export default function Dashboard() {
  const { usuario, logout } = useAuth();

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p>Bienvenido, {usuario?.nombre} {usuario?.apellido}</p>
      <p>Roles: {usuario?.roles.join(', ')}</p>
      <button
        onClick={logout}
        className="mt-4 bg-red-500 text-white px-4 py-2 rounded"
      >
        Cerrar Sesión
      </button>
    </div>
  );
}