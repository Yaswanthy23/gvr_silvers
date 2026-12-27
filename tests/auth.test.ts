import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { hashPassword, verifyPassword } from "../src/lib/auth/password";
import { createSessionToken, verifySessionToken } from "../src/lib/auth/session";

describe("Single-admin authentication security", () => {
  const secret = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

  it("hashes and verifies passwords with scrypt + timing-safe compare", async () => {
    const hash = await hashPassword("GvrGoldSilver@2026");
    assert.ok(hash.startsWith("scrypt:"));
    assert.equal(await verifyPassword("GvrGoldSilver@2026", hash), true);
    assert.equal(await verifyPassword("WrongPassword", hash), false);
    assert.equal(await verifyPassword("GvrGoldSilver@2026", "invalid-format"), false);
  });

  it("creates, verifies, rejects tampering, and expires HMAC-SHA256 session tokens", () => {
    const now = Date.now();
    const token = createSessionToken("admin@gvrgoldandsilver.com", secret, now);
    const verified = verifySessionToken(token, secret, now);
    assert.ok(verified);
    assert.equal(verified.email, "admin@gvrgoldandsilver.com");

    // Wrong secret rejected
    assert.equal(verifySessionToken(token, "wrong-" + secret, now), null);

    // Tampered payload rejected
    const [, sig] = token.split(".");
    const tampered = `${Buffer.from(JSON.stringify({ email: "hacker@evil.com", expiresAt: 9999999999 })).toString("base64url")}.${sig}`;
    assert.equal(verifySessionToken(tampered, secret, now), null);

    // Expired token rejected
    assert.equal(verifySessionToken(token, secret, now + 25 * 60 * 60 * 1000), null);
  });
});

