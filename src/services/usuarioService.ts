import api from "./api";
import type { UsuarioSimple } from "../types";

export const usuarioService = {
    listar: async (): Promise<UsuarioSimple[]> => {
        const response = await api.get<UsuarioSimple[]>('/usuarios');
        return response.data;
    },
};