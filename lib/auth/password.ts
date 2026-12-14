import { createHash, timingSafeEqual } from "crypto"

export function passwordsMatch(input: string, expected: string | undefined) {
  if (!expected) return false
  const left = createHash("sha256").update(input).digest()
  const right = createHash("sha256").update(expected).digest()
  return timingSafeEqual(left, right)
}
