import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import type { Playlist } from "../types/Playlist";

const playlistsRef = (uid: string) => collection(db, "users", uid, "playlists"); // configure the firestore database collection object

// realtime changes from the database registered (subscribed) from the UI
export const subscribeToPlaylists = (
  uid: string,
  onChange: (playlists: Playlist[]) => void,
) =>
  onSnapshot(query(playlistsRef(uid), orderBy("createdAt")), (snapshot) => {
    onChange(
      snapshot.docs.map((d) => {
        const data = d.data();
        return {
          ...data,
          id: d.id,
          createdAt: data.createdAt.toDate(),
          updatedAt: data.updatedAt.toDate(),
        } as Playlist;
      }),
    );
  });


/* 
 * Firestore Operation Helpers:
*/

// create new plalist in database
export const createPlaylist = async (uid: string, name: string) => {
  const now = new Date();
  const ref = await addDoc(playlistsRef(uid), {
    name,
    songIds: [],
    createdAt: now,
    updatedAt: now,
  });
  return ref.id;
};

// delete plalist from database
export const deletePlaylist = (uid: string, id: string) =>
  deleteDoc(doc(playlistsRef(uid), id));

// add song to playlist
export const addSongToPlaylist = (
  uid: string,
  playlistId: string,
  songId: string,
) =>
  updateDoc(doc(playlistsRef(uid), playlistId), {
    songIds: arrayUnion(songId),
    updatedAt: new Date(),
  });

// remove song from playlist
export const removeSongFromPlaylist = (
  uid: string,
  playlistId: string,
  songId: string,
) =>
  updateDoc(doc(playlistsRef(uid), playlistId), {
    songIds: arrayRemove(songId),
    updatedAt: new Date(),
  });
