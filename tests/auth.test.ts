import assert from "node:assert/strict"
import test from "node:test"
import { passwordsMatch } from "../lib/auth/password"
import { checkRateLimit, recordFailure, resetRateLimits } from "../lib/auth/rate-limit"
import { createSessionToken, requestIsSecure, verifySessionToken } from "../lib/auth/session"

test("password check does not accept a missing or wrong password", () => {
  assert.equal(passwordsMatch("correct horse", "correct horse"), true)
  assert.equal(passwordsMatch("wrong", "correct horse"), false)
  assert.equal(passwordsMatch("", undefined), false)
  assert.equal(passwordsMatch("", ""), false)
})

test("session cookie rejects tampering and expiry", async () => {
  const secret = "test-session-secret"
  const token = await createSessionToken(secret, 1_000, 5_000)
  assert.equal(await verifySessionToken(token, secret, 2_000), true)
  assert.equal(await verifySessionToken(token, secret, 7_000), false)
  assert.equal(await verifySessionToken(token, "other-secret", 2_000), false)
  const [payload, signature] = token.split(".")
  assert.equal(await verifySessionToken(`${payload}.${signature}x`, secret, 2_000), false)
  assert.equal(await verifySessionToken(undefined, secret), false)
})

test("session cookie is secure only on https", () => {
  assert.equal(requestIsSecure(new Request("http://127.0.0.1/api/admin/login")), false)
  assert.equal(requestIsSecure(new Request("https://example.com/api/admin/login")), true)
  assert.equal(requestIsSecure(new Request("http://localhost/api/admin/login", { headers: { "x-forwarded-proto": "https" } })), true)
})

test("login rate limit blocks after five failures", () => {
  resetRateLimits()
  const key = "login:test"
  for (let attempt = 0; attempt < 5; attempt++) {
    assert.equal(checkRateLimit(key, 5, 60_000, 1_000).allowed, true)
    recordFailure(key)
  }
  assert.equal(checkRateLimit(key, 5, 60_000, 1_000).allowed, false)
  assert.equal(checkRateLimit(key, 5, 60_000, 70_000).allowed, true)
})
