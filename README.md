# MediBook - Frontend

Interfaz web para el sistema de gestión y reserva de citas médicas, desarrollada con React + TypeScript.

## Tecnologías

- React 18 + TypeScript
- Vite
- React Router
- Tailwind CSS v4
- Axios
- FullCalendar
- React Hot Toast
- STOMP + SockJS (WebSockets)
- Lucide React (iconos)

## Requisitos previos

- Node.js 20+
- Backend de MediBook corriendo en `http://localhost:8080`

## Configuración

### 1. Variables de entorno

Crea un archivo `.env` en la raíz: VITE_API_URL=http://localhost:8080/api

### 2. Instalar dependencias

```bash
npm install
```

### 3. Ejecutar en desarrollo

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

### 4. Compilar para producción

```bash
npm run build
```

## Docker

```bash
docker build -t medibook-frontend .
```

O usa `docker-compose.yml` del repositorio principal para levantar todo el stack.

## Roles y vistas

| Rol | Vistas disponibles |
|---|---|
| **ADMIN** | Dashboard con estadísticas, Pacientes, Médicos, Especialidades, Auditoría |
| **MEDICO** | Dashboard, Mi Agenda (calendario), Mis Horarios |
| **PACIENTE** | Dashboard, Mis Citas (reservar, cancelar, reprogramar) |

## Estructura del proyecto
src/

├── components/    # Componentes reutilizables (Modal, ProtectedRoute, etc.)

├── context/        # Contexto de autenticación

├── hooks/           # Hooks personalizados (WebSockets)

├── layouts/          # Layout principal (Sidebar + Navbar)

├── pages/             # Páginas de la aplicación

├── services/          # Llamadas a la API (Axios)

└── types/              # Tipos de TypeScript

## Funcionalidades principales

- Login y registro de usuarios
- Rutas protegidas según rol
- Gestión de especialidades, médicos y pacientes (Admin)
- Gestión de horarios disponibles (Médico)
- Reserva, cancelación y reprogramación de citas (Paciente)
- Vista de agenda con FullCalendar (Médico)
- Dashboard con estadísticas (Admin) y próximas citas (Médico/Paciente)
- Actualizaciones en tiempo real mediante WebSockets
- Exportación de reportes en PDF y Excel
- Registro de auditoría (Admin)
- Diseño responsive