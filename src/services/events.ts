import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import type { BandEvent } from "../types/BandEvent";

const eventsRef = (uid: string) => collection(db, "users", uid, "events"); // configure the firestore database collection object

// realtime changes from the database registered (subscribed) from the UI
export const subscribeToEvents = (
  uid: string,
  onChange: (events: BandEvent[]) => void,
) =>
  onSnapshot(query(eventsRef(uid), orderBy("startsAt")), (snapshot) => {
    onChange(
      snapshot.docs.map((d) => {
        const data = d.data();
        return {
          ...data,
          id: d.id,
          startsAt: data.startsAt.toDate(),
          createdAt: data.createdAt.toDate(),
          updatedAt: data.updatedAt.toDate(),
        } as BandEvent;
      }),
    );
  });


/* 
 * Firestore Operation Helpers:
*/

// create/save (new) event in db
export const saveEvent = (uid: string, event: BandEvent) => {
  const { id, ...data } = event;
  return setDoc(doc(eventsRef(uid), id), data);
};

// delete event
export const deleteEvent = (uid: string, id: string) =>
  deleteDoc(doc(eventsRef(uid), id));
