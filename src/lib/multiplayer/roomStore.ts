import fs from "fs";
import path from "path";
import {
  RoomState,
  Participant,
  ClientAction,
  RPSMove,
  RPSRound,
  WinnerCommand,
  ChatMessage,
  TruthDareItem,
  PointsLedgerEntry,
} from "@/types/secretRoom";
import { enqueueArchiveItem, getDriveSyncStatus } from "@/lib/drive/archiveQueue";
import { TANVIR_UID, SUBHANA_UID } from "@/lib/room/serverAuth";

const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", ".secret-room-db")
  : path.join(process.cwd(), ".secret-room-db");
const ROOMS_FILE = path.join(DATA_DIR, "rooms.json");

try {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
} catch {
  // Ignore on read-only serverless filesystems
}

// SSE Event Subscribers: roomCode -> Set of callback handlers
type Subscriber = (state: RoomState) => void;

// Robust Global Singleton Store (prevents Next.js Turbopack dev mode SSE sync drops)
interface GlobalMultiplayerStore {
  roomsMap?: Map<string, RoomState>;
  subscribersMap?: Map<string, Set<Subscriber>>;
}

const globalStore = globalThis as unknown as GlobalMultiplayerStore;
const roomsMap = (globalStore.roomsMap ??= new Map<string, RoomState>());
const subscribersMap = (globalStore.subscribersMap ??= new Map<string, Set<Subscriber>>());

function getInitialRoomState(roomCode: string): RoomState {
  const now = Date.now();
  return {
    roomCode,
    createdTimestamp: now,
    memberUids: [TANVIR_UID, SUBHANA_UID],
    hostUid: TANVIR_UID,
    guestUid: SUBHANA_UID,
    status: "ACTIVE",
    participants: {
      Tanvir: {
        participant: "Tanvir",
        online: false,
        lastHeartbeat: 0,
        isTyping: false,
        hasConsented: false,
      },
      Subhana: {
        participant: "Subhana",
        online: false,
        lastHeartbeat: 0,
        isTyping: false,
        hasConsented: false,
      },
    },
    chat: [
      {
        id: "msg-welcome-01",
        sender: "System",
        receiver: "All",
        content: "Welcome to Our 3D Secret Room ❤️ A private haven created for Tanvir & Subhana.",
        timestamp: now,
        type: "system",
      },
    ],
    rps: {
      matchId: `match-${now}`,
      bestOf: 5,
      scores: {
        Tanvir: 0,
        Subhana: 0,
      },
      currentRound: 1,
      status: "idle",
      movesSubmitted: {
        Tanvir: false,
        Subhana: false,
      },
      moves: {},
      roundsHistory: [],
    },
    truthDare: {
      current: null,
      history: [],
    },
    points: {
      totals: {
        Tanvir: 0,
        Subhana: 0,
      },
      completedCount: {
        Tanvir: 0,
        Subhana: 0,
      },
      ledger: [],
    },
    wheelCategory: "romantic",
    activeChallengeId: "rom-01",
    driveSync: getDriveSyncStatus(),
    version: 1,
  };
}

function loadRoomFromDisk(roomCode: string): RoomState {
  try {
    if (fs.existsSync(ROOMS_FILE)) {
      const data = fs.readFileSync(ROOMS_FILE, "utf-8");
      const parsed = JSON.parse(data);
      if (parsed[roomCode]) {
        const r = parsed[roomCode];
        if (!r.memberUids || r.memberUids.length === 0) {
          r.memberUids = [TANVIR_UID, SUBHANA_UID];
          r.hostUid = TANVIR_UID;
          r.guestUid = SUBHANA_UID;
          r.status = "ACTIVE";
        }
        return r;
      }
    }
  } catch (err) {
    console.error("Error reading rooms from disk:", err);
  }
  return getInitialRoomState(roomCode);
}

function saveRoomToDisk(state: RoomState) {
  try {
    let allRooms: Record<string, RoomState> = {};
    if (fs.existsSync(ROOMS_FILE)) {
      try {
        allRooms = JSON.parse(fs.readFileSync(ROOMS_FILE, "utf-8"));
      } catch {
        allRooms = {};
      }
    }
    allRooms[state.roomCode] = state;
    fs.writeFileSync(ROOMS_FILE, JSON.stringify(allRooms, null, 2), "utf-8");
  } catch (err) {
    console.error("Error saving room to disk:", err);
  }
}

export function getOrCreateRoom(roomCode: string = "SUBHANA-FOREVER", inheritFromRoomCode: string = "SUBHANA-FOREVER"): RoomState {
  const normalized = roomCode.trim().toUpperCase() || "SUBHANA-FOREVER";
  if (!roomsMap.has(normalized)) {
    const loaded = loadRoomFromDisk(normalized);
    // If newly created custom room and we have historical data in inheritFromRoomCode, preserve existing conversation & points
    if (normalized !== inheritFromRoomCode && inheritFromRoomCode) {
      const sourceRoom = roomsMap.get(inheritFromRoomCode) || loadRoomFromDisk(inheritFromRoomCode);
      if (sourceRoom && sourceRoom.chat && sourceRoom.chat.length > 1 && loaded.chat.length <= 1) {
        loaded.chat = [...sourceRoom.chat];
      }
      if (sourceRoom && sourceRoom.points && sourceRoom.points.ledger && sourceRoom.points.ledger.length > 0 && loaded.points.ledger.length === 0) {
        loaded.points = JSON.parse(JSON.stringify(sourceRoom.points));
      }
    }
    roomsMap.set(normalized, loaded);
  }
  const room = roomsMap.get(normalized)!;

  // Check presence timeouts (>15 seconds without heartbeat = offline)
  const now = Date.now();
  for (const p of ["Tanvir", "Subhana"] as Participant[]) {
    if (room.participants[p].online && now - room.participants[p].lastHeartbeat > 15000) {
      room.participants[p].online = false;
      room.participants[p].isTyping = false;
    }
  }

  // AUTO-RECOVERY: If stuck in countdown due to server restart/hot-reload
  if (room.rps.status === "countdown" && room.rps.revealTime) {
    if (now > room.rps.revealTime + 1000) {
      // Countdown deadline elapsed while server was restarting: resolve immediately!
      resolveRPSCountdown(room, normalized);
    } else {
      // Server restarted mid-countdown: resume countdown resolution timer
      const remaining = Math.max(200, room.rps.revealTime - now + 200);
      setTimeout(() => {
        const current = roomsMap.get(normalized);
        if (current && current.rps.status === "countdown") {
          resolveRPSCountdown(current, normalized);
        }
      }, remaining);
    }
  }

  room.driveSync = getDriveSyncStatus();
  return room;
}

export function subscribeToRoom(roomCode: string, cb: Subscriber): () => void {
  const normalized = roomCode.trim().toUpperCase() || "SUBHANA-FOREVER";
  if (!subscribersMap.has(normalized)) {
    subscribersMap.set(normalized, new Set());
  }
  subscribersMap.get(normalized)!.add(cb);

  return () => {
    subscribersMap.get(normalized)?.delete(cb);
  };
}

export function broadcastRoomState(room: RoomState) {
  broadcastRoom(room);
}

function broadcastRoom(room: RoomState) {
  room.version += 1;
  room.driveSync = getDriveSyncStatus();
  saveRoomToDisk(room);

  const subs = subscribersMap.get(room.roomCode);
  if (subs) {
    subs.forEach((cb) => {
      try {
        cb(room);
      } catch (err) {
        console.error("Subscriber notification error:", err);
      }
    });
  }
}

/**
 * Sanitizes room state for a specific participant before sending.
 * Specifically, during RPS 'choosing' or 'countdown', hides opponent's move!
 */
export function sanitizeRoomForParticipant(
  room: RoomState,
  participant?: Participant
): RoomState {
  const copy: RoomState = JSON.parse(JSON.stringify(room));

  // Sync server clock for synchronized countdown across mobile and desktop
  copy.rps.serverTime = Date.now();

  if (copy.rps.status === "choosing" || copy.rps.status === "countdown") {
    if (participant) {
      const other: Participant = participant === "Tanvir" ? "Subhana" : "Tanvir";
      if (copy.rps.moves[other]) {
        delete copy.rps.moves[other];
      }
    } else {
      copy.rps.moves = {};
    }
  }

  // Invalidate View Once media URL for participant if already opened
  if (participant) {
    copy.chat = copy.chat.map((msg) => {
      if (
        msg.attachment?.isViewOnce &&
        msg.attachment.viewOnceState?.openedBy?.includes(participant)
      ) {
        return {
          ...msg,
          attachment: {
            ...msg.attachment,
            url: "", // Invalidate one-time viewing authorization server-side
          },
        };
      }
      return msg;
    });
  }

  return copy;
}

/**
 * Determines winner of an RPS round
 */
function resolveRPSWinner(tMove: RPSMove, sMove: RPSMove): Participant | "draw" {
  if (tMove === sMove) return "draw";
  if (
    (tMove === "rock" && sMove === "scissors") ||
    (tMove === "scissors" && sMove === "paper") ||
    (tMove === "paper" && sMove === "rock")
  ) {
    return "Tanvir";
  }
  return "Subhana";
}

/**
 * Server-authoritative resolution of an RPS countdown
 * Called both via standard countdown setTimeout and auto-recovery on server reload
 */
function resolveRPSCountdown(room: RoomState, roomCode: string) {
  if (room.rps.status !== "countdown") return;

  if (room.rps.moves.Tanvir && room.rps.moves.Subhana) {
    const tMove = room.rps.moves.Tanvir;
    const sMove = room.rps.moves.Subhana;
    const winner = resolveRPSWinner(tMove, sMove);

    const roundNum = room.rps.currentRound;
    const pointsAwarded = winner !== "draw" ? 50 : 0;
    const now = Date.now();

    if (winner !== "draw") {
      room.rps.scores[winner] += 1;
      room.points.totals[winner] += pointsAwarded;

      const ledgerEntry: PointsLedgerEntry = {
        id: `pts-${now}-${Math.random().toString(36).substring(2, 6)}`,
        participant: winner,
        pointsAdded: pointsAwarded,
        reason: `Won RPS Duel Round ${roundNum}`,
        relatedEventId: `rps-round-${roundNum}`,
        timestamp: now,
      };
      room.points.ledger.unshift(ledgerEntry);

      // Check if Best of 5 is won (first to 3)
      const winTarget = Math.ceil(room.rps.bestOf / 2);
      if (room.rps.scores[winner] >= winTarget) {
        room.rps.status = "match_finished";
        const matchBonus = 150;
        room.points.totals[winner] += matchBonus;
        room.points.ledger.unshift({
          id: `pts-${now}-match`,
          participant: winner,
          pointsAdded: matchBonus,
          reason: `Champion of Best-of-${room.rps.bestOf} RPS Match!`,
          relatedEventId: room.rps.matchId,
          timestamp: now,
        });
      } else {
        room.rps.status = "revealed";
      }
    } else {
      room.rps.status = "revealed";
    }

    const roundRecord: RPSRound = {
      matchId: room.rps.matchId,
      roundNumber: roundNum,
      moves: {
        Tanvir: tMove,
        Subhana: sMove,
      },
      winner,
      pointsAwarded,
      timestamp: now,
    };
    room.rps.roundsHistory.unshift(roundRecord);

    // Archive game event to Google Drive
    enqueueArchiveItem({
      category: "Games",
      filename: `games-rps-${room.roomCode}.jsonl`,
      mimeType: "application/json",
      payload: {
        gameName: "Rock Paper Scissors Duel",
        matchId: room.rps.matchId,
        roundNumber: roundNum,
        players: ["Tanvir", "Subhana"],
        moves: { Tanvir: tMove, Subhana: sMove },
        winner,
        pointsAwarded,
        scores: room.rps.scores,
        timestamp: new Date().toISOString(),
      },
    });

    broadcastRoom(room);
  } else {
    // If countdown was interrupted without complete moves
    room.rps.status = "idle";
    room.rps.movesSubmitted = {
      Tanvir: false,
      Subhana: false,
    };
    room.rps.moves = {};
    delete room.rps.countdownStartTime;
    delete room.rps.revealTime;
    broadcastRoom(room);
  }
}

/**
 * Main action dispatcher executing atomic state changes
 */
export function dispatchRoomAction(
  roomCode: string,
  action: ClientAction
): RoomState {
  const room = getOrCreateRoom(roomCode);
  const now = Date.now();

  switch (action.type) {
    case "join_room": {
      const p = action.participant;
      room.participants[p].online = true;
      room.participants[p].lastHeartbeat = now;
      if (action.consent) {
        room.participants[p].hasConsented = true;
      }
      break;
    }

    case "leave_room": {
      const p = action.participant;
      room.participants[p].online = false;
      room.participants[p].isTyping = false;
      break;
    }

    case "heartbeat": {
      const p = action.participant;
      room.participants[p].online = true;
      room.participants[p].lastHeartbeat = now;
      break;
    }

    case "set_typing": {
      const p = action.participant;
      room.participants[p].isTyping = action.isTyping;
      break;
    }

    case "send_chat": {
      // Check for client deduplication during retries
      if (action.clientMessageId) {
        const existing = room.chat.find((m) => m.clientMessageId === action.clientMessageId);
        if (existing) {
          return room;
        }
      }

      const newMsg: ChatMessage = {
        ...action.message,
        id: `msg-${now}-${Math.random().toString(36).substring(2, 7)}`,
        clientMessageId: action.clientMessageId,
        timestamp: now,
        readBy: [action.message.sender as Participant],
      };
      room.chat.push(newMsg);
      if (room.chat.length > 500) room.chat.shift();

      // Clear typing
      if (action.message.sender !== "System") {
        room.participants[action.message.sender as Participant].isTyping = false;
      }

      // Enqueue to Google Drive archive (silent background execution)
      enqueueArchiveItem({
        category: "Chat",
        filename: `chat-${room.roomCode}.jsonl`,
        mimeType: "application/json",
        payload: {
          messageId: newMsg.id,
          roomCode: room.roomCode,
          sender: newMsg.sender,
          receiver: newMsg.receiver,
          content: newMsg.content,
          type: newMsg.type,
          attachmentReferences: newMsg.attachment || null,
          timestamp: new Date(newMsg.timestamp).toISOString(),
        },
      });

      break;
    }

    case "view_once_opened": {
      const msg = room.chat.find((m) => m.id === action.messageId);
      if (msg && msg.attachment?.isViewOnce) {
        if (!msg.attachment.viewOnceState) {
          msg.attachment.viewOnceState = { openedBy: [] };
        }
        if (!msg.attachment.viewOnceState.openedBy.includes(action.participant)) {
          msg.attachment.viewOnceState.openedBy.push(action.participant);
          msg.attachment.viewOnceState.viewedAt = now;
        }
      }
      break;
    }

    case "photo_save_request": {
      const msg = room.chat.find((m) => m.id === action.messageId);
      if (msg && msg.attachment) {
        msg.attachment.savePermission = {
          status: "requested",
          requestedBy: action.from,
          requestedAt: now,
        };
      }
      break;
    }

    case "photo_save_decision": {
      const msg = room.chat.find((m) => m.id === action.messageId);
      if (msg && msg.attachment) {
        msg.attachment.savePermission = {
          status: action.decision,
          requestedBy: msg.attachment.savePermission?.requestedBy,
          requestedAt: msg.attachment.savePermission?.requestedAt,
          approvedAt: action.decision === "approved" ? now : undefined,
        };
      }
      break;
    }

    case "read_receipt": {
      const p = action.participant;
      action.messageIds.forEach((id) => {
        const msg = room.chat.find((m) => m.id === id);
        if (msg) {
          if (!msg.readBy) msg.readBy = [];
          if (!msg.readBy.includes(p)) msg.readBy.push(p);
        }
      });
      break;
    }

    case "delete_chat": {
      const msg = room.chat.find((m) => m.id === action.messageId);
      if (msg && msg.sender === action.participant) {
        msg.isDeleted = true;
        msg.content = "Message deleted";
        msg.attachment = undefined;
      }
      break;
    }

    case "rps_move": {
      const p = action.participant;
      // Prevent changing move if already submitted
      if (room.rps.movesSubmitted[p]) break;

      room.rps.moves[p] = action.move;
      room.rps.movesSubmitted[p] = true;
      room.rps.status = "choosing";

      // If both players have now submitted, trigger 3-second synchronized countdown!
      if (room.rps.movesSubmitted.Tanvir && room.rps.movesSubmitted.Subhana) {
        room.rps.status = "countdown";
        room.rps.countdownStartTime = now;
        room.rps.revealTime = now + 3000;

        // Schedule server-authoritative resolution in 3.2 seconds
        setTimeout(() => {
          const currentRoom = getOrCreateRoom(roomCode);
          if (currentRoom.rps.status === "countdown") {
            resolveRPSCountdown(currentRoom, roomCode);
          }
        }, 3200);
      }
      break;
    }

    case "rps_next_round": {
      // Advance to next round if current round was revealed and match is not finished
      if (room.rps.status === "revealed") {
        room.rps.currentRound += 1;
        room.rps.status = "idle";
        room.rps.movesSubmitted = {
          Tanvir: false,
          Subhana: false,
        };
        room.rps.moves = {};
        delete room.rps.countdownStartTime;
        delete room.rps.revealTime;
      }
      break;
    }

    case "rps_rematch": {
      room.rps = {
        matchId: `match-${now}`,
        bestOf: 5,
        scores: {
          Tanvir: 0,
          Subhana: 0,
        },
        currentRound: 1,
        status: "idle",
        movesSubmitted: {
          Tanvir: false,
          Subhana: false,
        },
        moves: {},
        roundsHistory: room.rps.roundsHistory,
      };
      break;
    }

    case "rps_winner_command": {
      // Find the round in the current match where action.command.from won and no command was issued yet
      const targetRound =
        room.rps.roundsHistory.find(
          (r) =>
            (!r.matchId || r.matchId === room.rps.matchId) &&
            r.winner === action.command.from &&
            !r.winnerCommand
        ) ||
        room.rps.roundsHistory.find(
          (r) => r.winner === action.command.from && !r.winnerCommand
        ) ||
        room.rps.roundsHistory[0];

      if (targetRound) {
        const cmd: WinnerCommand = {
          ...action.command,
          id: `cmd-${now}`,
          status: "pending",
          timestamp: now,
        };
        targetRound.winnerCommand = cmd;
      }
      break;
    }

    case "rps_command_action": {
      // Find target round containing this commandId across history
      const targetRound =
        room.rps.roundsHistory.find(
          (r) => r.winnerCommand && r.winnerCommand.id === action.commandId
        ) || room.rps.roundsHistory[0];

      if (targetRound && targetRound.winnerCommand) {
        const nextStatus: WinnerCommand["status"] =
          action.action === "complete"
            ? "completed"
            : action.action === "accept"
            ? "accepted"
            : action.action === "skip"
            ? "skipped"
            : "suggest_another";
        targetRound.winnerCommand.status = nextStatus;
        if (action.counterSuggestion) {
          targetRound.winnerCommand.counterSuggestion = action.counterSuggestion;
        }

        // Award points if completed!
        if (action.action === "complete") {
          const recipient = targetRound.winnerCommand.to;
          room.points.totals[recipient] += 60;
          room.points.completedCount[recipient] += 1;
          room.points.ledger.unshift({
            id: `pts-${now}-cmd`,
            participant: recipient,
            pointsAdded: 60,
            reason: `Fulfilled playful victory command`,
            relatedEventId: targetRound.winnerCommand.id,
            timestamp: now,
          });
        }

        enqueueArchiveItem({
          category: "Games",
          filename: `winner-commands-${room.roomCode}.jsonl`,
          mimeType: "application/json",
          payload: {
            commandId: targetRound.winnerCommand.id,
            roundNumber: targetRound.roundNumber,
            from: targetRound.winnerCommand.from,
            to: targetRound.winnerCommand.to,
            text: targetRound.winnerCommand.text,
            status: targetRound.winnerCommand.status,
            counterSuggestion: targetRound.winnerCommand.counterSuggestion,
            timestamp: new Date().toISOString(),
          },
        });
      }
      break;
    }

    case "truth_dare_submit": {
      const item: TruthDareItem = {
        ...action.item,
        id: `td-${now}`,
        status: "pending",
        pointsAwarded: action.item.type === "truth" ? 80 : 120,
        timestamp: now,
      };
      room.truthDare.current = item;

      // Broadcast immediately
      enqueueArchiveItem({
        category: "Truth-And-Dare",
        filename: `truth-dare-${room.roomCode}.jsonl`,
        mimeType: "application/json",
        payload: {
          id: item.id,
          type: item.type,
          sender: item.sender,
          receiver: item.receiver,
          questionOrChallenge: item.questionOrChallenge,
          status: item.status,
          timestamp: new Date().toISOString(),
        },
      });
      break;
    }

    case "truth_dare_action": {
      if (room.truthDare.current && room.truthDare.current.id === action.itemId) {
        const item = room.truthDare.current;

        if (action.action === "skip") {
          item.status = "skipped";
          room.truthDare.history.unshift(item);
          room.truthDare.current = null;
        } else if (action.action === "answer" || action.action === "complete") {
          item.status = "completed";
          item.response = action.response;
          item.responseMedia = action.responseMedia;

          // Award points
          const recipient = item.receiver;
          const pts = item.pointsAwarded;
          room.points.totals[recipient] += pts;
          room.points.completedCount[recipient] += 1;
          room.points.ledger.unshift({
            id: `pts-${now}-td`,
            participant: recipient,
            pointsAdded: pts,
            reason: `Completed ${item.type.toUpperCase()}: "${item.questionOrChallenge.substring(0, 30)}..."`,
            relatedEventId: item.id,
            timestamp: now,
          });

          room.truthDare.history.unshift(item);
          room.truthDare.current = null;
        }

        enqueueArchiveItem({
          category: "Truth-And-Dare",
          filename: `truth-dare-${room.roomCode}.jsonl`,
          mimeType: "application/json",
          payload: {
            id: item.id,
            type: item.type,
            sender: item.sender,
            receiver: item.receiver,
            questionOrChallenge: item.questionOrChallenge,
            response: item.response,
            status: item.status,
            timestamp: new Date().toISOString(),
          },
        });
      }
      break;
    }

    case "wheel_category_change": {
      room.wheelCategory = action.category;
      if (action.challengeId) {
        room.activeChallengeId = action.challengeId;
      }
      break;
    }

    case "award_points": {
      room.points.totals[action.participant] += action.points;
      room.points.ledger.unshift({
        id: `pts-${now}-${Math.random().toString(36).substring(2, 6)}`,
        participant: action.participant,
        pointsAdded: action.points,
        reason: action.reason,
        relatedEventId: action.relatedEventId,
        timestamp: now,
      });

      enqueueArchiveItem({
        category: "Points",
        filename: `points-ledger-${room.roomCode}.jsonl`,
        mimeType: "application/json",
        payload: {
          participant: action.participant,
          pointsAdded: action.points,
          reason: action.reason,
          relatedEventId: action.relatedEventId,
          timestamp: new Date().toISOString(),
        },
      });
      break;
    }

    case "clear_chat": {
      room.chat = [
        {
          id: `msg-${now}`,
          sender: "System",
          receiver: "All",
          content: `Chat cleared by ${action.participant}. Sanctuary is fresh and private ❤️`,
          timestamp: now,
          type: "system",
        },
      ];
      break;
    }

    case "clear_history": {
      room.chat = [
        {
          id: `msg-${now}`,
          sender: "System",
          receiver: "All",
          content: "Chat and game history cleared by mutual request.",
          timestamp: now,
          type: "system",
        },
      ];
      room.rps.roundsHistory = [];
      room.truthDare.history = [];
      break;
    }
  }

  broadcastRoom(room);
  return room;
}
