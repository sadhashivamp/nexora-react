/**
 * Reads the payload of a JWT. A JWT is three base64url parts: header.payload.signature.
 * Decoding is NOT verifying: anyone can create a token with any payload. Only the server,
 * which holds the secret key, can check the signature. The UI may read `exp` for display only.
 */
export function decodeJwt(token) {
  try {
    const payload = token.split('.')[1]
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((char) => `%${char.charCodeAt(0).toString(16).padStart(2, '0')}`)
        .join(''),
    )
    return JSON.parse(json)
  } catch {
    return null
  }
}
