import type { HttpContext } from '@adonisjs/core/http'
import { getFirebaseAdmin } from '#services/firebase_service'
import User from '#models/user'

export default async function firebaseAuth(ctx: HttpContext, next: () => Promise<void>) {
  const authHeader = ctx.request.header('authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return ctx.response.unauthorized({ message: 'Missing or invalid Authorization header' })
  }

  const token = authHeader.substring('Bearer '.length).trim()

  try {
    const admin = getFirebaseAdmin()
    const decoded = await admin.auth().verifyIdToken(token)

    const firebaseUid = decoded.uid
    const email = decoded.email ?? 'unknown@example.com'
    const name = decoded.name ?? null

    let user = await User.findBy('firebaseUid', firebaseUid)
    if (!user) {
      user = await User.create({ firebaseUid, email, name })
    } else {
      if (user.email !== email || user.name !== name) {
        user.email = email
        user.name = name
        await user.save()
      }
    }

    // stash on ctx (untyped – we’ll optionally add typings in step 5)
    ;(ctx as any).authUser = user
    ;(ctx as any).authUserId = user.id

    await next()
  } catch (error) {
    return ctx.response.unauthorized({ message: 'Invalid Firebase token', error: String(error) })
  }
}
