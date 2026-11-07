export interface Song {
  id: string;
  title: string;
  artist: string;
  key: string;
  bpm: number;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  instruments: string[];
  notes: string[];
  createdAt: Date;
  updatedAt: Date;
}
