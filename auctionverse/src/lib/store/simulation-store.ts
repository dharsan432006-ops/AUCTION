import { create } from "zustand";

interface TeamEntry {
  id: string;
  name: string;
  shortName: string;
  color: string;
  played: number;
  won: number;
  lost: number;
  tied: number;
  points: number;
  nrr: number;
}

interface MatchEntry {
  id: string;
  matchNumber: number;
  homeTeam: string;
  awayTeam: string;
  homeScore?: number;
  awayScore?: number;
  winner?: string;
  status: string;
  result?: string;
}

interface SimulationState {
  simulationId: string | null;
  status: string;
  format: string;
  pointsTable: TeamEntry[];
  matches: MatchEntry[];
  currentMatchId: string | null;

  setSimulation: (sim: Partial<SimulationState>) => void;
  setPointsTable: (table: TeamEntry[]) => void;
  setMatches: (matches: MatchEntry[]) => void;
  updateMatch: (match: MatchEntry) => void;
  setCurrentMatch: (matchId: string | null) => void;
  reset: () => void;
}

const initialState = {
  simulationId: null,
  status: "pending",
  format: "ipl",
  pointsTable: [],
  matches: [],
  currentMatchId: null,
};

export const useSimulationStore = create<SimulationState>((set) => ({
  ...initialState,

  setSimulation: (sim) => set((state) => ({ ...state, ...sim })),
  setPointsTable: (table) => set({ pointsTable: table }),
  setMatches: (matches) => set({ matches }),
  updateMatch: (match) =>
    set((state) => ({
      matches: state.matches.map((m) => (m.id === match.id ? match : m)),
    })),
  setCurrentMatch: (matchId) => set({ currentMatchId: matchId }),
  reset: () => set(initialState),
}));
