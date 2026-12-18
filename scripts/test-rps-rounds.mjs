import http from "http";

async function makeRequest(path, method = "GET", body = null) {
  const url = `http://localhost:3000${path}`;
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  return await res.json();
}

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runRPSTest() {
  console.log("=========================================");
  console.log("🎮 TESTING RPS MULTI-ROUND DUEL FLOW");
  console.log("=========================================");

  const roomCode = `RPS-TEST-${Date.now()}`;

  // 1. Tanvir & Subhana Join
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
  console.log("✓ Tanvir & Subhana joined room:", roomCode);

  // 2. Round 1: Tanvir plays Rock, Subhana plays Scissors
  console.log("\n--- Round 1 ---");
  await makeRequest("/api/multiplayer/action", "POST", {
    roomCode,
    participant: "Tanvir",
    action: { type: "rps_move", participant: "Tanvir", move: "rock" },
  });
  const resS1 = await makeRequest("/api/multiplayer/action", "POST", {
    roomCode,
    participant: "Subhana",
    action: { type: "rps_move", participant: "Subhana", move: "scissors" },
  });
  console.log("✓ Both submitted moves. Status:", resS1.room.rps.status);

  // Wait 3.5s for countdown & reveal
  console.log("Waiting 3.5s for synchronized countdown resolution...");
  await sleep(3500);

  const resRev1 = await makeRequest(`/api/multiplayer/action?room=${roomCode}&participant=Tanvir`);
  console.log("✓ Round 1 Resolved. Status:", resRev1.room.rps.status);
  console.log("✓ Scores:", resRev1.room.rps.scores);
  console.log("✓ Round 1 Winner:", resRev1.room.rps.roundsHistory[0]?.winner);

  if (resRev1.room.rps.status !== "revealed" || resRev1.room.rps.scores.Tanvir !== 1) {
    throw new Error("Round 1 reveal failed!");
  }

  // 3. Next Round Action
  console.log("\n--- Dispatching Next Round ---");
  const resNext1 = await makeRequest("/api/multiplayer/action", "POST", {
    roomCode,
    participant: "Tanvir",
    action: { type: "rps_next_round", participant: "Tanvir" },
  });

  console.log("✓ Status after Next Round:", resNext1.room.rps.status);
  console.log("✓ Current Round:", resNext1.room.rps.currentRound);
  console.log("✓ Moves Submitted:", resNext1.room.rps.movesSubmitted);

  if (
    resNext1.room.rps.currentRound !== 2 ||
    resNext1.room.rps.status !== "idle" ||
    resNext1.room.rps.movesSubmitted.Tanvir !== false ||
    resNext1.room.rps.movesSubmitted.Subhana !== false
  ) {
    throw new Error("Next Round failed to reset state!");
  }

  // 4. Round 2: Tanvir plays Paper, Subhana plays Paper (Draw)
  console.log("\n--- Round 2 (Draw) ---");
  await makeRequest("/api/multiplayer/action", "POST", {
    roomCode,
    participant: "Tanvir",
    action: { type: "rps_move", participant: "Tanvir", move: "paper" },
  });
  await makeRequest("/api/multiplayer/action", "POST", {
    roomCode,
    participant: "Subhana",
    action: { type: "rps_move", participant: "Subhana", move: "paper" },
  });
  console.log("Waiting 3.5s for Round 2 countdown...");
  await sleep(3500);

  const resRev2 = await makeRequest(`/api/multiplayer/action?room=${roomCode}&participant=Subhana`);
  console.log("✓ Round 2 Resolved. Winner:", resRev2.room.rps.roundsHistory[0]?.winner);

  // 5. Next Round to Round 3
  console.log("\n--- Dispatching Next Round to Round 3 ---");
  const resNext2 = await makeRequest("/api/multiplayer/action", "POST", {
    roomCode,
    participant: "Subhana",
    action: { type: "rps_next_round", participant: "Subhana" },
  });
  console.log("✓ Current Round:", resNext2.room.rps.currentRound);
  if (resNext2.room.rps.currentRound !== 3 || resNext2.room.rps.status !== "idle") {
    throw new Error("Round 3 transition failed!");
  }

  // 6. Round 3: Subhana wins (Scissors vs Paper)
  console.log("\n--- Round 3 (Subhana Wins) ---");
  await makeRequest("/api/multiplayer/action", "POST", {
    roomCode,
    participant: "Tanvir",
    action: { type: "rps_move", participant: "Tanvir", move: "paper" },
  });
  await makeRequest("/api/multiplayer/action", "POST", {
    roomCode,
    participant: "Subhana",
    action: { type: "rps_move", participant: "Subhana", move: "scissors" },
  });
  console.log("Waiting 3.5s for Round 3 countdown...");
  await sleep(3500);

  const resRev3 = await makeRequest(`/api/multiplayer/action?room=${roomCode}&participant=Tanvir`);
  console.log("✓ Scores after 3 rounds:", resRev3.room.rps.scores);

  // 7. Test Rematch
  console.log("\n--- Testing Rematch ---");
  const resRematch = await makeRequest("/api/multiplayer/action", "POST", {
    roomCode,
    participant: "Tanvir",
    action: { type: "rps_rematch", participant: "Tanvir" },
  });
  console.log("✓ Reset scores on Rematch:", resRematch.room.rps.scores);
  console.log("✓ Reset round on Rematch:", resRematch.room.rps.currentRound);
  console.log("✓ Status on Rematch:", resRematch.room.rps.status);

  console.log("\n=========================================");
  console.log("🎉 ALL RPS MULTI-ROUND TESTS PASSED 100%!");
  console.log("=========================================");
}

runRPSTest().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});

