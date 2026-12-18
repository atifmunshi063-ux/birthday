export type Participant = "Tanvir" | "Subhana";

export interface ParticipantPresence {
  participant: Participant;
  online: boolean;
  lastHeartbeat: number;
  isTyping: boolean;
  hasConsented: boolean;
}

export type RPSMove = "rock" | "paper" | "scissors";

export interface WinnerCommand {
  id: string;
  roundNumber?: number;
  from: Participant;
  to: Participant;
  text: string;
  status: "pending" | "accepted" | "skipped" | "suggest_another" | "completed";
  counterSuggestion?: string;
  timestamp: number;
}

export interface RPSRound {
  matchId?: string;
  roundNumber: number;
  moves: {
    Tanvir?: RPSMove;
    Subhana?: RPSMove;
  };
  winner: Participant | "draw" | null;
  pointsAwarded: number;
  timestamp: number;
  winnerCommand?: WinnerCommand;
}

export interface RPSState {
  matchId: string;
  bestOf: number;
  scores: {
    Tanvir: number;
    Subhana: number;
  };
  currentRound: number;
  status: "idle" | "choosing" | "countdown" | "revealed" | "match_finished";
  movesSubmitted: {
    Tanvir: boolean;
    Subhana: boolean;
  };
  moves: {
    Tanvir?: RPSMove;
    Subhana?: RPSMove;
  };
  countdownStartTime?: number;
  revealTime?: number;
  serverTime?: number;
  roundsHistory: RPSRound[];
}

export type ChatMessageType = "text" | "image" | "video" | "voice" | "system";

export interface MediaAttachment {
  url: string;
  originalFilename: string;
  mimeType: string;
  size: number;
  duration?: number;
  driveFileId?: string;
  driveStatus?: "pending" | "saved" | "failed";
  mediaId?: string;
  isEncrypted?: boolean;
  encryptionIv?: string;
  contentHash?: string;
  isViewOnce?: boolean;
  viewOnceState?: {
    openedBy: Participant[];
    viewedAt?: number;
  };
  savePermission?: {
    status: "none" | "requested" | "approved" | "declined";
    requestedBy?: Participant;
    requestedAt?: number;
    approvedAt?: number;
  };
}

export interface ChatMessage {
  id: string;
  clientMessageId?: string;
  sender: Participant | "System";
  receiver: Participant | "All";
  content: string;
  timestamp: number;
  type: ChatMessageType;
  attachment?: MediaAttachment;
  replyTo?: {
    id: string;
    sender: Participant | "System";
    content: string;
  };
  readBy?: Participant[];
  isDeleted?: boolean;
  isEncrypted?: boolean;
  encryptionIv?: string;
}

export interface TruthDareItem {
  id: string;
  type: "truth" | "dare";
  sender: Participant;
  receiver: Participant;
  questionOrChallenge: string;
  response?: string;
  responseMedia?: MediaAttachment;
  status: "pending" | "accepted" | "answered" | "skipped" | "completed";
  timestamp: number;
  pointsAwarded: number;
}

export interface PointsLedgerEntry {
  id: string;
  participant: Participant;
  pointsAdded: number;
  reason: string;
  relatedEventId: string;
  timestamp: number;
}

export interface DriveQueueItem {
  id: string;
  category: "Chat" | "Media" | "Voice" | "Games" | "Truth-And-Dare" | "Points" | "Session-Reports";
  subFolder?: "Photos" | "Videos";
  filename: string;
  mimeType: string;
  filePath?: string; // local file path on server for media
  payload?: Record<string, unknown>; // JSON payload for text logs/reports
  status: "Pending" | "Saved" | "Retry required" | "Failed";
  attempts: number;
  lastAttempt?: number;
  error?: string;
  driveFileId?: string;
  sha256Hash?: string;
  uploadId?: string;
  createdTimestamp: number;
}

export interface DriveSyncStatus {
  isConfigured: boolean;
  authType?: "service_account" | "oauth2" | "oauth2_pending" | "api_key" | "none";
  parentFolderId?: string;
  pendingCount: number;
  savedCount: number;
  failedCount: number;
  lastSyncedTimestamp?: number;
  activeStatus: "idle" | "syncing" | "saved" | "error";
  lastError?: string;
}

export type InvitationStatus = "PENDING" | "ACCEPTED" | "EXPIRED" | "REVOKED" | "CANCELLED";

export interface RoomInvitation {
  invitationId: string;
  roomId: string;
  roomCode: string;
  hostUid: string;
  hostRole: "Tanvir";
  expectedGuestRole: "Subhana";
  guestUid?: string | null;
  codeHash: string;
  codePrefix?: string;
  createdAt: number;
  expiresAt: number;
  consumedAt?: number | null;
  status: InvitationStatus;
  failedAttempts: number;
  revokedAt?: number | null;
}

export interface CustomRoomMetadata {
  roomId: string;
  roomCode: string;
  hostUid: string;
  guestUid?: string | null;
  memberUids: string[];
  status: "PENDING" | "ACTIVE" | "CLOSED";
  maxMembers: 2;
  createdAt: number;
  activatedAt?: number | null;
  invitationId?: string;
}

export interface RoomState {
  roomCode: string;
  roomId?: string;
  hostUid?: string;
  guestUid?: string;
  memberUids?: string[];
  status?: "PENDING" | "ACTIVE" | "CLOSED";
  createdTimestamp: number;
  activatedAt?: number;
  invitationId?: string;
  participants: {
    Tanvir: ParticipantPresence;
    Subhana: ParticipantPresence;
  };
  chat: ChatMessage[];
  rps: RPSState;
  truthDare: {
    current: TruthDareItem | null;
    history: TruthDareItem[];
  };
  points: {
    totals: {
      Tanvir: number;
      Subhana: number;
    };
    completedCount: {
      Tanvir: number;
      Subhana: number;
    };
    ledger: PointsLedgerEntry[];
  };
  wheelCategory: string | null;
  activeChallengeId: string | null;
  driveSync: DriveSyncStatus;
  version: number;
}

export type ClientAction =
  | { type: "join_room"; participant: Participant; consent: boolean }
  | { type: "leave_room"; participant: Participant }
  | { type: "heartbeat"; participant: Participant }
  | { type: "set_typing"; participant: Participant; isTyping: boolean }
  | { type: "send_chat"; message: Omit<ChatMessage, "id" | "timestamp" | "readBy">; clientMessageId?: string }
  | { type: "read_receipt"; participant: Participant; messageIds: string[] }
  | { type: "delete_chat"; participant: Participant; messageId: string }
  | { type: "clear_chat"; participant: Participant }
  | { type: "view_once_opened"; messageId: string; participant: Participant }
  | { type: "photo_save_request"; messageId: string; mediaId: string; from: Participant; to: Participant }
  | { type: "photo_save_decision"; messageId: string; mediaId: string; decision: "approved" | "declined"; decisionBy: Participant }
  | { type: "rps_move"; participant: Participant; move: RPSMove }
  | { type: "rps_next_round"; participant: Participant }
  | { type: "rps_rematch"; participant: Participant }
  | { type: "rps_winner_command"; command: Omit<WinnerCommand, "id" | "timestamp" | "status"> }
  | { type: "rps_command_action"; commandId: string; action: "accept" | "skip" | "suggest_another" | "complete"; counterSuggestion?: string }
  | { type: "truth_dare_submit"; item: Omit<TruthDareItem, "id" | "timestamp" | "status" | "pointsAwarded"> }
  | { type: "truth_dare_action"; itemId: string; action: "accept" | "skip" | "answer" | "complete"; response?: string; responseMedia?: MediaAttachment }
  | { type: "wheel_category_change"; category: string; challengeId?: string }
  | { type: "award_points"; participant: Participant; points: number; reason: string; relatedEventId: string }
  | { type: "clear_history"; participant: Participant };

