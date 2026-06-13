export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  email: string;
  nombre: string;
  apellido: string;
  roles: string[];
}

export interface RegisterRequest {
  nombre: string;
  apellido: string;
  email: string;
  password: string;
}

export interface Especialidad {
  id: number;
  nombre: string;
  descripcion: string;
}

export interface Medico {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
  numeroLicencia: string;
  telefono: string;
  activo: boolean;
  especialidades: string[];
}

export interface Paciente {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
  fechaNacimiento: string;
  telefono: string;
  direccion: string;
}

export interface Horario {
  id: number;
  medicoId: number;
  nombreMedico: string;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  disponible: boolean;
}

export interface Cita {
  id: number;
  nombrePaciente: string;
  nombreMedico: string;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  estado: 'PENDIENTE' | 'CONFIRMADA' | 'CANCELADA' | 'COMPLETADA';
  motivo: string;
  notas: string;
  createdAt: string;
}

export interface UsuarioSimple {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
}

export interface Estadisticas {
  totalPacientes: number;
  totalMedicos: number;
  totalCitas: number;
  citasPendientes: number;
  citasConfirmadas: number;
  citasCanceladas: number;
  citasCompletadas: number;
  totalEspecialidades: number;
}

export interface AuditoriaItem {
  id: number;
  accion: string;
  entidad: string;
  entidadId: number | null;
  detalle: string;
  ipAddress: string;
  createdAt: string;
  usuario: {
    id: number;
    nombre: string;
    apellido: string;
    email: string;
  } | null;
}