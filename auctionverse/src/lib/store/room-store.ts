import { create } from "zustand";

interface Participant {
  id: string;
  userId: string;
  teamId?: string;
  teamName?: string;
  isHost: boolean;
  userName?: string;
}

interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  message: string;
  createdAt: string;
}

interface RoomState {
  roomId: string | null;
  roomCode: string | null;
  roomName: string;
  status: string;
  participants: Participant[];
  chatMessages: ChatMessage[];
  myTeamId: string | null;
  myTeamName: string | null;

  setRoom: (room: Partial<RoomState>) => void;
  addParticipant: (participant: Participant) => void;
  removeParticipant: (userId: string) => void;
  updateParticipantTeam: (userId: string, teamId: string, teamName: string) => void;
  addChatMessage: (message: ChatMessage) => void;
  setMyTeam: (teamId: string, teamName: string) => void;
  reset: () => void;
}

const initialState = {
  roomId: null,
  roomCode: null,
  roomName: "",
  status: "waiting",
  participants: [],
  chatMessages: [],
  myTeamId: null,
  myTeamName: null,
};

export const useRoomStore = create<RoomState>((set) => ({
  ...initialState,

  setRoom: (room) => set((state) => ({ ...state, ...room })),

  addParticipant: (participant) =>
    set((state) => ({
      participants: [...state.participants.filter((p) => p.userId !== participant.userId), participant],
    })),

  removeParticipant: (userId) =>
    set((state) => ({
      participants: state.participants.filter((p) => p.userId !== userId),
    })),

  updateParticipantTeam: (userId, teamId, teamName) =>
    set((state) => ({
      participants: state.participants.map((p) =>
        p.userId === userId ? { ...p, teamId, teamName } : p
      ),
    })),

  addChatMessage: (message) =>
    set((state) => ({
      chatMessages: [...state.chatMessages, message],
    })),

  setMyTeam: (teamId, teamName) =>
    set({ myTeamId: teamId, myTeamName: teamName }),

  reset: () => set(initialState),
}));
