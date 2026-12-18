import http from "http";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  connectAuthEmulator,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDyNUtGVSlOp9VlV2-uOr7mXL6Cm4dUD7Q",
  authDomain: "birthday-ed004.firebaseapp.com",
  projectId: "birthday-ed004",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });

async function getAuthToken(email, password) {
  try {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    return await cred.user.getIdToken();
  } catch (err) {
    if (err.code === "auth/user-not-found" || err.code === "auth/invalid-credential") {
      const newCred = await createUserWithEmailAndPassword(auth, email, password);
      return await newCred.user.getIdToken();
    }
    throw err;
  }
}

let tanvirToken = "";
let subhanaToken = "";

async function makeRequest(path, method = "GET", body = null) {
  const url = `http://localhost:3000${path}`;
  let p = body?.participant || body?.action?.participant;
  if (!p && path.includes("participant=Subhana")) p = "Subhana";
  if (!p && path.includes("participant=Tanvir")) p = "Tanvir";
  const token = p === "Subhana" ? subhanaToken : tanvirToken;

  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch (err) {
    console.error(`Request failed [${method} ${url} - Status ${res.status}]:\n`, text.slice(0, 500));
    throw err;
  }
}

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runTest() {
  console.log("=========================================");
  console.log("🎮 TESTING 4 RPS DUEL IMPROVEMENTS");
  console.log("=========================================");

  tanvirToken = await getAuthToken("tanvir@subhana-sanctuary.love", "forever1912");
  subhanaToken = await getAuthToken("subhana@subhana-sanctuary.love", "subhana1912");

  const roomCode = `RPS-IMPROV-${Date.now()}`;

  // 1. Join room
  await makeRequest("/api/multiplayer/action", "POST", {
    roomCode,
    participant: "Tanvir",
    action: { type: "join_room", participant: "Tanvir", consent: true },
  });
  await makeRequest("/api/multiplayer/action", "POST", {
    roomCode,
    participant: "Subhana",
    action: { type: "join_room", participant: "Subhana", consent: true },
  });

  // TEST 1: Check serverTime in room response for clock skew synchronization
  console.log("\n[1] Testing Server Time / Clock Skew Sync...");
  const initialFetch = await makeRequest(`/api/multiplayer/action?room=${roomCode}&participant=Tanvir`);
  const serverTime = initialFetch.room?.rps?.serverTime;
  if (!serverTime || Math.abs(serverTime - Date.now()) > 2000) {
    throw new Error(`serverTime missing or inaccurate! Got: ${serverTime}`);
  }
  console.log(`✓ serverTime correctly present in state: ${serverTime} (delta: ${Math.abs(serverTime - Date.now())}ms)`);

  // TEST 2: Round 1 and Countdown
  console.log("\n[2] Testing Round 1 Moves & Countdown...");
  await makeRequest("/api/multiplayer/action", "POST", {
    roomCode,
    participant: "Tanvir",
    action: { type: "rps_move", participant: "Tanvir", move: "rock" },
  });
  const subhanaMoveRes = await makeRequest("/api/multiplayer/action", "POST", {
    roomCode,
    participant: "Subhana",
    action: { type: "rps_move", participant: "Subhana", move: "scissors" },
  });
  console.log(`✓ Both moves submitted. Status: ${subhanaMoveRes.room.rps.status}, revealTime: ${subhanaMoveRes.room.rps.revealTime}`);

  console.log("Waiting 3.4s for countdown to resolve...");
  await sleep(3400);

  const revealedRes = await makeRequest(`/api/multiplayer/action?room=${roomCode}&participant=Tanvir`);
  if (revealedRes.room.rps.status !== "revealed" || revealedRes.room.rps.scores.Tanvir !== 1) {
    throw new Error(`Round 1 not revealed properly! Status: ${revealedRes.room.rps.status}, Scores: ${JSON.stringify(revealedRes.room.rps.scores)}`);
  }
  console.log("✓ Round 1 successfully revealed! Tanvir won Round 1 (+50 points).");

  // TEST 3: Advancing to Round 2 while keeping Round 1 Winner Command active
  console.log("\n[3] Testing Advance to Round 2 & Winner Command Stability...");
  const nextRoundRes = await makeRequest("/api/multiplayer/action", "POST", {
    roomCode,
    participant: "Subhana",
    action: { type: "rps_next_round", participant: "Subhana" },
  });

  if (nextRoundRes.room.rps.currentRound !== 2 || nextRoundRes.room.rps.status !== "idle") {
    throw new Error(`Failed to advance to Round 2! Current round: ${nextRoundRes.room.rps.currentRound}`);
  }
  console.log("✓ Advanced to Round 2! Status is idle, cards are unlocked.");

  // Tanvir issues winner command for Round 1 WHILE Round 2 is active!
  console.log("Tanvir sends playful winner command for Round 1 during Round 2...");
  const cmdText = "Send a sweet 15-second voice note telling me what you love most about today ✨";
  await makeRequest("/api/multiplayer/action", "POST", {
    roomCode,
    participant: "Tanvir",
    action: {
      type: "rps_winner_command",
      command: {
        from: "Tanvir",
        to: "Subhana",
        text: cmdText,
      },
    },
  });

  const checkCmdRes = await makeRequest(`/api/multiplayer/action?room=${roomCode}&participant=Subhana`);
  const round1Data = checkCmdRes.room.rps.roundsHistory.find((r) => r.roundNumber === 1);
  if (!round1Data?.winnerCommand || round1Data.winnerCommand.text !== cmdText) {
    throw new Error("Winner command not attached to Round 1!");
  }
  console.log("✓ Winner command successfully attached to Round 1 during Round 2!");

  // Subhana accepts and completes the command to earn 60 points
  const commandId = round1Data.winnerCommand.id;
  const subhanaPtsBefore = checkCmdRes.room.points.totals.Subhana;
  await makeRequest("/api/multiplayer/action", "POST", {
    roomCode,
    participant: "Subhana",
    action: {
      type: "rps_command_action",
      commandId,
      action: "complete",
    },
  });

  const checkPtsRes = await makeRequest(`/api/multiplayer/action?room=${roomCode}&participant=Subhana`);
  const updatedRound1 = checkPtsRes.room.rps.roundsHistory.find((r) => r.roundNumber === 1);
  if (updatedRound1.winnerCommand.status !== "completed") {
    throw new Error(`Command status not completed! Status: ${updatedRound1.winnerCommand.status}`);
  }
  if (checkPtsRes.room.points.totals.Subhana !== subhanaPtsBefore + 60) {
    throw new Error(`Subhana did not get +60 points! Before: ${subhanaPtsBefore}, After: ${checkPtsRes.room.points.totals.Subhana}`);
  }
  console.log("✓ Command accepted & completed! +60 points awarded to Subhana.");

  // TEST 4: Rematch isolates previous match Winner Command & history
  console.log("\n[4] Testing New Match (Rematch) Isolation...");
  const oldMatchId = checkPtsRes.room.rps.matchId;
  const rematchRes = await makeRequest("/api/multiplayer/action", "POST", {
    roomCode,
    participant: "Tanvir",
    action: { type: "rps_rematch", participant: "Tanvir" },
  });

  const newMatchId = rematchRes.room.rps.matchId;
  if (newMatchId === oldMatchId) {
    throw new Error("New matchId not generated on rematch!");
  }
  if (rematchRes.room.rps.scores.Tanvir !== 0 || rematchRes.room.rps.scores.Subhana !== 0) {
    throw new Error("Scores not reset to 0-0 on rematch!");
  }

  // Filter current match rounds
  const currentMatchRounds = rematchRes.room.rps.roundsHistory.filter((r) => r.matchId === newMatchId);
  if (currentMatchRounds.length !== 0) {
    throw new Error(`currentMatchRounds should be empty on fresh rematch! Found: ${currentMatchRounds.length}`);
  }
  console.log(`✓ Rematch generated fresh matchId: ${newMatchId}`);
  console.log("✓ currentMatchRounds is empty (0 rounds). Previous match Winner Command will not show!");

  console.log("\n=========================================");
  console.log("🎉 ALL 4 RPS IMPROVEMENTS TESTED & PASSED 100%!");
  console.log("=========================================");
}

runTest().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});

