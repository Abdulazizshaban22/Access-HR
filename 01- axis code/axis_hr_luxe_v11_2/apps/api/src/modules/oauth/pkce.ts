import crypto from 'crypto';

export function base64url(input: Buffer) {
  return input.toString('base64').replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');
}

export function genVerifier(bytes = 32){
  return base64url(crypto.randomBytes(bytes));
}

export function toS256Challenge(verifier: string){
  const hash = crypto.createHash('sha256').update(verifier).digest();
  return base64url(hash);
}
