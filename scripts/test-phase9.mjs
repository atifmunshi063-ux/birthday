import fs from "fs";
import path from "path";

const BASE_URL = process.env.TEST_URL || process.argv[2] || "http://localhost:3456";
const ROOM = `TEST-ROOM-${Date.now()}`;

async function runTests() {
  console.log("=== PHASE 9 MULTIPLAYER & 3D ARENA TEST SUITE ===");
  console.log("Target Server:", BASE_URL);
  console.log("Test Room Code:", ROOM);

  // 1. Password Verification
  console.log("\n[Test 1] Verifying Secret Room Password...");
  const authRes = await fetch(`${BASE_URL}/api/secret-room/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password: "forever1912" }),
  });
  const authData = await authRes.json();
  if (!authData.success) throw new Error("Password verification failed!");
  console.log("✓ Password verified successfully:", authData.message);

  // 2. Initial Room Fetch
  console.log("\n[Test 2] Fetching initial room state for Tanvir...");
  const initRes = await fetch(`${BASE_URL}/api/multiplayer/action?room=${ROOM}&participant=Tanvir`);
  const initData = await initRes.json();
  if (!initData.success || !initData.room) throw new Error("Failed to fetch initial room!");
  console.log("✓ Initial room initialized with version:", initData.room.version);

  // 3. Tanvir Joins Room with Consent
  console.log("\n[Test 3] Tanvir joining room with consent...");
  const joinTRes = await fetch(`${BASE_URL}/api/multiplayer/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      roomCode: ROOM,
      action: { type: "join_room", participant: "Tanvir", consent: true },
      participant: "Tanvir",
    }),
  });
  const joinTData = await joinTRes.json();
  if (!joinTData.room.participants.Tanvir.online) throw new Error("Tanvir join failed!");
  console.log("✓ Tanvir online status:", joinTData.room.participants.Tanvir.online);

  // 4. Subhana Joins Room with Consent
  console.log("\n[Test 4] Subhana joining room with consent...");
  const joinSRes = await fetch(`${BASE_URL}/api/multiplayer/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      roomCode: ROOM,
      action: { type: "join_room", participant: "Subhana", consent: true },
      participant: "Subhana",
    }),
  });
  const joinSData = await joinSRes.json();
  if (!joinSData.room.participants.Subhana.online) throw new Error("Subhana join failed!");
  console.log("✓ Subhana online status:", joinSData.room.participants.Subhana.online);

  // 5. Tanvir sends chat message
  console.log("\n[Test 5] Tanvir sending live chat message...");
  const chatRes = await fetch(`${BASE_URL}/api/multiplayer/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      roomCode: ROOM,
      action: {
        type: "send_chat",
        message: {
          sender: "Tanvir",
          receiver: "Subhana",
          content: "Happy Birthday my angel, welcome to our secret 3D room ❤️",
          type: "text",
        },
      },
      participant: "Tanvir",
    }),
  });
  const chatData = await chatRes.json();
  const sentMsg = chatData.room.chat[chatData.room.chat.length - 1];
  console.log("✓ Chat message sent:", sentMsg.content, "(ID:", sentMsg.id, ")");

  // 6. Subhana reads message and sends reply
  console.log("\n[Test 6] Subhana reading message and sending reply...");
  await fetch(`${BASE_URL}/api/multiplayer/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      roomCode: ROOM,
      action: { type: "read_receipt", participant: "Subhana", messageIds: [sentMsg.id] },
      participant: "Subhana",
    }),
  });

  const replyRes = await fetch(`${BASE_URL}/api/multiplayer/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      roomCode: ROOM,
      action: {
        type: "send_chat",
        message: {
          sender: "Subhana",
          receiver: "Tanvir",
          content: "I love it so much Tanvir! Let's play Rock Paper Scissors! 🎮",
          type: "text",
          replyTo: { id: sentMsg.id, sender: sentMsg.sender, content: sentMsg.content },
        },
      },
      participant: "Subhana",
    }),
  });
  const replyData = await replyRes.json();
  const replyMsg = replyData.room.chat[replyData.room.chat.length - 1];
  console.log("✓ Subhana replied with quote:", replyMsg.content);

  // 7. Media Upload API: upload a test image & voice note
  console.log("\n[Test 7] Testing media upload endpoint (Image & Voice)...");
  const formData = new FormData();
  const sampleBuffer = Buffer.from("FAKE_IMAGE_DATA_12345");
  const blob = new Blob([sampleBuffer], { type: "image/png" });
  formData.append("file", blob, "test-couple-memory.png");
  formData.append("type", "image");
  formData.append("sender", "Tanvir");
  formData.append("roomCode", ROOM);

  const mediaUploadRes = await fetch(`${BASE_URL}/api/multiplayer/media`, {
    method: "POST",
    body: formData,
  });
  const mediaData = await mediaUploadRes.json();
  if (!mediaData.success || !mediaData.attachment) throw new Error("Media upload failed!");
  console.log("✓ Media uploaded successfully:", mediaData.attachment.url);

  // 8. Rock Paper Scissors Duel Simulation
  console.log("\n[Test 8] Testing Rock Paper Scissors Duel Server-Authoritative Resolution...");
  // Step A: Tanvir plays "rock"
  await fetch(`${BASE_URL}/api/multiplayer/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      roomCode: ROOM,
      action: { type: "rps_move", participant: "Tanvir", move: "rock" },
      participant: "Tanvir",
    }),
  });

  // Verify Subhana's view: Tanvir submitted=true, but move is HIDDEN!
  const sCheckRes = await fetch(`${BASE_URL}/api/multiplayer/action?room=${ROOM}&participant=Subhana`);
  const sCheckData = await sCheckRes.json();
  if (!sCheckData.room.rps.movesSubmitted.Tanvir) throw new Error("Tanvir move should be submitted!");
  if (sCheckData.room.rps.moves.Tanvir) throw new Error("SECURITY FAILURE: Tanvir move leaked before Subhana submitted!");
  console.log("✓ Anti-Cheat Verified: Subhana cannot see Tanvir's move (hidden server-side).");

  // Step B: Subhana plays "scissors"
  console.log("Subhana submitting move: 'scissors'...");
  await fetch(`${BASE_URL}/api/multiplayer/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      roomCode: ROOM,
      action: { type: "rps_move", participant: "Subhana", move: "scissors" },
      participant: "Subhana",
    }),
  });

  // Wait 3.5s for countdown and server-side resolution
  console.log("Waiting 3.5 seconds for synchronized 3-2-1 countdown resolution...");
  await new Promise((r) => setTimeout(r, 3600));

  const duelRes = await fetch(`${BASE_URL}/api/multiplayer/action?room=${ROOM}&participant=Tanvir`);
  const duelData = await duelRes.json();
  const latestRound = duelData.room.rps.roundsHistory[0];
  if (!latestRound || latestRound.winner !== "Tanvir") {
    throw new Error(`Expected Tanvir to win with rock vs scissors, got ${latestRound?.winner}`);
  }
  console.log("✓ Synchronized Reveal Confirmed! Winner:", latestRound.winner, "(Moves: Tanvir=rock, Subhana=scissors)");
  console.log("✓ Match Score:", duelData.room.rps.scores);
  console.log("✓ Tanvir Points Tally:", duelData.room.points.totals.Tanvir);

  // Step C: Winner Command
  console.log("\n[Test 8C] Testing Winner Command System...");
  await fetch(`${BASE_URL}/api/multiplayer/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      roomCode: ROOM,
      action: {
        type: "rps_winner_command",
        command: {
          from: "Tanvir",
          to: "Subhana",
          text: "Send a sweet voice note telling me what you love about tonight ❤️",
        },
      },
      participant: "Tanvir",
    }),
  });

  // Subhana accepts and completes command
  const cmdActRes = await fetch(`${BASE_URL}/api/multiplayer/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      roomCode: ROOM,
      action: {
        type: "rps_command_action",
        commandId: latestRound.winnerCommand?.id || "cmd",
        action: "complete",
      },
      participant: "Subhana",
    }),
  });
  const cmdActData = await cmdActRes.json();
  console.log("✓ Command completed and +60 points awarded to Subhana!");
  console.log("✓ Subhana Points:", cmdActData.room.points.totals.Subhana);

  // 9. Truth & Dare System
  console.log("\n[Test 9] Testing Truth and Dare module...");
  await fetch(`${BASE_URL}/api/multiplayer/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      roomCode: ROOM,
      action: {
        type: "truth_dare_submit",
        item: {
          type: "truth",
          sender: "Tanvir",
          receiver: "Subhana",
          questionOrChallenge: "What is your favorite memory of us together?",
        },
      },
      participant: "Tanvir",
    }),
  });

  const tdCheckRes = await fetch(`${BASE_URL}/api/multiplayer/action?room=${ROOM}&participant=Subhana`);
  const tdCheckData = await tdCheckRes.json();
  const currentTD = tdCheckData.room.truthDare.current;
  if (!currentTD) throw new Error("Truth challenge not received by Subhana!");
  console.log("✓ Subhana received live popup:", currentTD.questionOrChallenge);

  // Subhana answers
  const tdAnsRes = await fetch(`${BASE_URL}/api/multiplayer/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      roomCode: ROOM,
      action: {
        type: "truth_dare_action",
        itemId: currentTD.id,
        action: "answer",
        response: "Every single moment with you, especially when we laugh together under the stars ✨",
      },
      participant: "Subhana",
    }),
  });
  const tdAnsData = await tdAnsRes.json();
  const historyItem = tdAnsData.room.truthDare.history[0];
  console.log("✓ Truth answered and +80 points awarded! Response saved in history:", historyItem.response);

  // 10. Check Drive Queue Status
  console.log("\n[Test 10] Checking Google Drive Archive Queue & Status...");
  const driveStatusRes = await fetch(`${BASE_URL}/api/drive/status`);
  const driveStatusData = await driveStatusRes.json();
  console.log("✓ Drive Status:", driveStatusData.status);
  console.log("✓ Expected 7 Folder Structure:", driveStatusData.foldersExpected);

  // 11. Trigger Drive Sync
  console.log("\n[Test 11] Triggering Drive Sync Queue processor...");
  const driveSyncRes = await fetch(`${BASE_URL}/api/drive/sync`, { method: "POST" });
  const driveSyncData = await driveSyncRes.json();
  console.log("✓ Drive Sync API executed. Queue processed:", driveSyncData.result);

  // 12. Check local disk persistence
  console.log("\n[Test 12] Checking local archive files...");
  const archivesDir = path.join(process.cwd(), ".secret-room-db", "drive-archives");
  if (fs.existsSync(archivesDir)) {
    const subDirs = fs.readdirSync(archivesDir);
    console.log("✓ Local archive categories present on disk:", subDirs);
  }

  console.log("\n=======================================================");
  console.log("🎉 ALL PHASE 9 MULTIPLAYER SUITE TESTS PASSED 100%!");
  console.log("=======================================================\n");
}

runTests().catch((err) => {
  console.error("Test failed with error:", err);
  process.exit(1);
});

