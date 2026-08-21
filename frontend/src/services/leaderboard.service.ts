import api from "../lib/axios";

export interface LeaderboardPlayer {
  rank: number;
  user: {
    id: string;
    username: string;
    avatar: string | null;
  };
  score: number;
}

interface LeaderboardResponse {
  success: boolean;
  data: LeaderboardPlayer[];
}

interface MyRankResponse {
  success: boolean;
  data: {
    userId: string;
    score: number | null;
    rank: number | null;
  };
}


export async function getLeaderboard(gameId: string) {
    const response= await api.get<LeaderboardResponse>(`/leaderboard/game/${gameId}`)
    return response.data.data;
}

export async function getMyRank(gameId: string) {
    const response= await api.get<MyRankResponse>(`/leaderboard/game/${gameId}/me`)
    return response.data.data;
}