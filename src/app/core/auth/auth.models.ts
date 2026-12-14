// Formato dos dados trocados com a API de autenticação (espelham os DTOs do back-end)

export interface Usuario {
  id: number;
  nome: string;
  email: string;
}

export interface AuthResponse {
  accessToken: string;
  expiraEm: string;
  usuario: Usuario;
}

export interface CadastroRequest {
  nome: string;
  email: string;
  senha: string;
  aceitouTermos: boolean;
}

export interface LoginRequest {
  email: string;
  senha: string;
}
