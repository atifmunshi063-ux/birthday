"use strict";
/**
 * Cloud Functions v2 Identity Platform Blocking Functions
 * Project: birthday-ed004
 *
 * Implements real pre-creation and pre-signin security gates:
 * 1. beforeUserCreated: Rejects unauthorized user accounts BEFORE creation in Firebase Auth.
 * 2. beforeUserSignedIn: Restricts token issuance exclusively to verified Tanvir & Subhana accounts.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.beforeSignIn = exports.beforeCreate = exports.AUTHORIZED_MEMBERS = void 0;
exports.handleBeforeCreate = handleBeforeCreate;
exports.handleBeforeSignIn = handleBeforeSignIn;
const identity_1 = require("firebase-functions/v2/identity");
exports.AUTHORIZED_MEMBERS = [
    {
        role: "Tanvir",
        uid: "tgrgg6pBMVFqiNX4e8Y0nlleVSfO",
        emails: [
            "tanvir@subhana-sanctuary.love",
            "tanvir2009@birthday-sanctuary.love",
        ],
        allowedProviders: ["password", "google.com"],
    },
    {
        role: "Subhana",
        uid: "xbT4rIKCeBlQ6ux9VcyI7jouS2Mp",
        emails: [
            "subhana@subhana-sanctuary.love",
            "subhana2009@birthday-sanctuary.love",
        ],
        allowedProviders: ["password", "google.com"],
    },
];
const ALL_APPROVED_EMAILS = exports.AUTHORIZED_MEMBERS.flatMap((m) => m.emails.map((e) => e.toLowerCase()));
const ALL_APPROVED_UIDS = exports.AUTHORIZED_MEMBERS.map((m) => m.uid);
/**
 * Pure handler logic for beforeUserCreated (exported for direct unit/integration verification)
 */
function handleBeforeCreate(event) {
    if (!event.data) {
        throw new identity_1.HttpsError("permission-denied", "User event data is missing.");
    }
    const user = event.data;
    const email = user.email?.toLowerCase().trim();
    const providerId = event.credential?.providerId;
    // Block anonymous sign-ins or accounts without verified email
    if (!email || (user.providerData && user.providerData.length === 0 && !providerId)) {
        throw new identity_1.HttpsError("permission-denied", "Anonymous or email-less accounts are strictly prohibited in Subhana Sanctuary.");
    }
    // Pre-creation gate: Reject any email not on the authorized member allowlist
    if (!ALL_APPROVED_EMAILS.includes(email)) {
        throw new identity_1.HttpsError("permission-denied", "Public registration is closed. Only Tanvir and Subhana may create an account.");
    }
    // Provider gate: Reject unauthorized credential providers
    if (providerId && !["password", "google.com"].includes(providerId)) {
        throw new identity_1.HttpsError("permission-denied", `Authentication provider '${providerId}' is not authorized.`);
    }
}
/**
 * Pure handler logic for beforeUserSignedIn (exported for direct unit/integration verification)
 */
function handleBeforeSignIn(event) {
    if (!event.data) {
        throw new identity_1.HttpsError("permission-denied", "User event data is missing.");
    }
    const user = event.data;
    const email = user.email?.toLowerCase().trim();
    if (!email || !ALL_APPROVED_EMAILS.includes(email)) {
        throw new identity_1.HttpsError("permission-denied", "Access denied. This identity is not authorized to access Secret Room 2.0.");
    }
    // Strict UID lockdown: If UID does not match approved allowlist, deny
    if (!user.uid || !ALL_APPROVED_UIDS.includes(user.uid)) {
        throw new identity_1.HttpsError("permission-denied", "Access denied. Firebase UID is not registered in the sanctuary allowlist.");
    }
}
/**
 * Blocking Function: beforeUserCreated
 * Triggers BEFORE an account is written to Firebase Auth database.
 */
exports.beforeCreate = (0, identity_1.beforeUserCreated)(handleBeforeCreate);
/**
 * Blocking Function: beforeUserSignedIn
 * Triggers on EVERY sign-in attempt before ID tokens are returned to the client.
 */
exports.beforeSignIn = (0, identity_1.beforeUserSignedIn)(handleBeforeSignIn);
//# sourceMappingURL=index.js.map