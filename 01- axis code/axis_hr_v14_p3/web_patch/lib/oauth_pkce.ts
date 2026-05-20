
import crypto from 'crypto'

export function makeVerifier() {
  return crypto.randomBytes(32).toString('base64url')
}
export function makeChallenge(verifier: string) {
  return crypto.createHash('sha256').update(verifier).digest('base64url')
}
