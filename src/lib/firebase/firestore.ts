import {
  doc,
  collection,
  setDoc,
  updateDoc,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  limit,
  serverTimestamp,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "./config";
import type {
  RoomState,
  ChatMessage,
  TruthDareItem,
  PointsLedgerEntry,
} from "@/types/secretRoom";

/**
 * Listen to live Room State in Cloud Firestore
 */
export function subscribeToFirestoreRoom(
  roomCode: string,
  onUpdate: (state: Partial<RoomState>) => void
): Unsubscribe {
  const roomRef = doc(db, "rooms", roomCode);
  return onSnapshot(roomRef, (snapshot) => {
    if (snapshot.exists()) {
      onUpdate(snapshot.data() as Partial<RoomState>);
    }
  });
}

/**
 * Update room state in Cloud Firestore
 */
export async function updateFirestoreRoomState(
  roomCode: string,
  partialState: Record<string, unknown>
): Promise<void> {
  const roomRef = doc(db, "rooms", roomCode);
  await setDoc(roomRef, { ...partialState, updatedAt: serverTimestamp() }, { merge: true });
}

/**
 * Send Chat Message to Firestore collection
 */
export async function sendFirestoreChatMessage(
  roomCode: string,
  message: Omit<ChatMessage, "id">
): Promise<string> {
  const messagesCol = collection(db, "rooms", roomCode, "messages");
  const docRef = await addDoc(messagesCol, {
    ...message,
    serverTimestamp: serverTimestamp(),
  });
  return docRef.id;
}

/**
 * Subscribe to realtime chat messages in Firestore
 */
export function subscribeToFirestoreMessages(
  roomCode: string,
  onMessages: (messages: ChatMessage[]) => void
): Unsubscribe {
  const messagesCol = collection(db, "rooms", roomCode, "messages");
  const q = query(messagesCol, orderBy("timestamp", "asc"), limit(200));

  return onSnapshot(q, (snapshot) => {
    const msgs: ChatMessage[] = [];
    snapshot.forEach((docSnap) => {
      msgs.push({
        id: docSnap.id,
        ...(docSnap.data() as Omit<ChatMessage, "id">),
      });
    });
    onMessages(msgs);
  });
}

/**
 * Record a points ledger entry in Firestore
 */
export async function recordFirestorePoints(
  roomCode: string,
  entry: Omit<PointsLedgerEntry, "id">
): Promise<void> {
  const ledgerCol = collection(db, "rooms", roomCode, "pointsLedger");
  await addDoc(ledgerCol, {
    ...entry,
    serverTimestamp: serverTimestamp(),
  });
}

/**
 * Record a Truth or Dare item in Firestore
 */
export async function recordFirestoreTruthDare(
  roomCode: string,
  item: Omit<TruthDareItem, "id">
): Promise<string> {
  const tdCol = collection(db, "rooms", roomCode, "truthDare");
  const docRef = await addDoc(tdCol, {
    ...item,
    serverTimestamp: serverTimestamp(),
  });
  return docRef.id;
}

