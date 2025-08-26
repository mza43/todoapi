// start/firebase.ts
import Env from './env.js'
import admin from 'firebase-admin'

function extractPem(input: string): string {
  // 1) remove surrounding quotes, unescape \n, strip CRs and trim
  const normalized = input
    .replace(/^"(.*)"$/s, '$1')
    .replace(/\\n/g, '\n')
    .replace(/\r/g, '')
    .trim()

  // 2) extract only the PEM block (even if there’s BOM/extra text)
  const match = normalized.match(/-+BEGIN PRIVATE KEY-+[\s\S]*?-+END PRIVATE KEY-+/)
  return match ? match[0].trim() : ''
}

const projectId = Env.get('FIREBASE_PROJECT_ID')
const clientEmail = Env.get('FIREBASE_CLIENT_EMAIL')

// Prefer raw PEM; fallback to "base64" var (which might actually contain PEM)
const keyEnv =
  (Env.get('FIREBASE_PRIVATE_KEY') as string | undefined) ||
  (Env.get('FIREBASE_PRIVATE_KEY_BASE64') as string | undefined) ||
  ''

let privateKey = ''
if (keyEnv) {
  if (keyEnv.includes('BEGIN PRIVATE KEY')) {
    // Raw PEM stored in env → do NOT base64-decode
    privateKey = extractPem(keyEnv)
  } else {
    // Assume base64 → decode, which may be PEM or full JSON
    const decoded = Buffer.from(keyEnv, 'base64').toString('utf8')
    // If full JSON, pluck `.private_key`
    try {
      const json = JSON.parse(decoded)
      privateKey = extractPem(json.private_key ?? '')
    } catch {
      privateKey = extractPem(decoded)
    }
  }
}

const missing: string[] = []
if (!projectId) missing.push('FIREBASE_PROJECT_ID')
if (!clientEmail) missing.push('FIREBASE_CLIENT_EMAIL')
if (!privateKey) missing.push('FIREBASE_PRIVATE_KEY or FIREBASE_PRIVATE_KEY_BASE64')

if (missing.length) {
  throw new Error(`❌ Missing Firebase environment variables: ${missing.join(', ')}`)
}

// Final sanity: must look like a PEM
if (!/^-----BEGIN PRIVATE KEY-----/.test(privateKey) || !/-----END PRIVATE KEY-----\s*$/.test(privateKey)) {
  throw new Error('❌ Private key is not a valid PEM. Check your env value and line breaks.')
}

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({ projectId, clientEmail, privateKey }),
  })
}

export default admin
