import api from "../lib/axios";

interface ScoreResponse {
  success: boolean;
  data: {
    id: string;
    score: number;
    userId: string;
    gameId: string;
    createdAt: string;
  };
}

export async function submitScore(gameId: string, score: number) {
    const response= await api.post<ScoreResponse>(`/scores`, {gameId, score});
    return response.data.data;
}