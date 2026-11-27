export type BandEvent = {
  id: string;
  title: string;
  type: "Gig" | "Rehearsal";
  startsAt: Date;
  location: string;
  playlistId: string | null; // linked setlist (if so)
  notes: string;
  createdAt: Date;
  updatedAt: Date;
};
