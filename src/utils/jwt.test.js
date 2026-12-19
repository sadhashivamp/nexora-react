import { describe, expect, it } from 'vitest'
import { decodeJwt } from './jwt'

const encode = (object) =>
  btoa(JSON.stringify(object)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

describe('decodeJwt', () => {
  it('reads the payload of a token', () => {
    const token = `${encode({ alg: 'HS256' })}.${encode({ id: 1, exp: 1999999999 })}.signature`
    expect(decodeJwt(token)).toEqual({ id: 1, exp: 1999999999 })
  })

  it('returns null instead of throwing for garbage', () => {
    expect(decodeJwt('not-a-token')).toBeNull()
    expect(decodeJwt('')).toBeNull()
  })
})
