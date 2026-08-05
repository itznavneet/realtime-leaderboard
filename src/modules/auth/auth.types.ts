export interface AuthResponse {
  user: {
    id: string;
    username: string;
    email: string;
    avatar: string | null;
  };
  token: string;
}
