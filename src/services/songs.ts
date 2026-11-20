import { collection, deleteDoc, doc, onSnapshot, orderBy, query, setDoc } from "firebase/firestore";
import { db } from "../firebase";
import type { Song } from "../types/Song";

const songsRef = (uid: string) => collection(db, "users", uid, "songs"); // configure the firestore database collection object

// realtime changes from the database registered (subscribed) from the UI
export const subscribeToSongs = (uid: string, onChange: (songs: Song[]) => void) =>
  onSnapshot(query(songsRef(uid), orderBy("createdAt")), (snapshot) => {
    onChange(
      snapshot.docs.map((d) => {
        const data = d.data();
        return {
          ...data,
          id: d.id,
          createdAt: data.createdAt.toDate(),
          updatedAt: data.updatedAt.toDate(),
        } as Song;
      }),
    );
  });

// save song to database
export const saveSong = (uid: string, song: Song) => {
  const { id, ...data } = song;
  return setDoc(doc(songsRef(uid), id), data);
};

// save song item from database
export const deleteSong = (uid: string, id: string) => deleteDoc(doc(songsRef(uid), id));