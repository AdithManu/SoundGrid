import {
  arrayRemove,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { db } from "../firebase";
import type { Song } from "../types/Song";

const songsRef = (uid: string) => collection(db, "users", uid, "songs"); // configure the firestore database collection object

// realtime changes from the database registered (subscribed) from the UI
export const subscribeToSongs = (
  uid: string,
  onChange: (songs: Song[]) => void,
) =>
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

// delete song item from database (including playlist)
export const deleteSong = async (uid: string, id: string) => {
  const playlistsRef = collection(db, "users", uid, "playlists");
  const containing = await getDocs(
    query(playlistsRef, where("songIds", "array-contains", id)),
  );

  const batch = writeBatch(db);
  containing.forEach((playlist) =>
    batch.update(playlist.ref, {
      songIds: arrayRemove(id),
      updatedAt: new Date(),
    }),
  );
  batch.delete(doc(songsRef(uid), id));
  await batch.commit();
};
