import api from "../lib/axios";

export interface Game {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
}

interface GamesResponse {
  success: boolean;
  data: Game[];
}

export async function getGames() {
  const response =
    await api.get<GamesResponse>(
      "/games"
    );

  return response.data.data;
}