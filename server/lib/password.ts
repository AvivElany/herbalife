import { argon2, randomBytes, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const argon2Async = promisify(argon2)
// הפרמטרים המינימליים המומלצים ל-argon2id
const PARAMS = { parallelism: 1, memory: 19456, passes: 2, tagLength: 32 }

function derive(password: string, salt: Buffer) {
  return argon2Async('argon2id', { ...PARAMS, message: password, nonce: salt })
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16)
  const hash = await derive(password, salt)
  return `${salt.toString('base64')}.${hash.toString('base64')}`
}

export async function verifyPassword(password: string, stored: string) {
  const [salt, expected] = stored.split('.')
  const actual = await derive(password, Buffer.from(salt, 'base64'))
  return timingSafeEqual(actual, Buffer.from(expected, 'base64'))
}
