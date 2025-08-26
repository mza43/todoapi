import admin from '#start/firebase'
import User from '#models/user'

export default class AuthController {
  async login({ request, response }) {
    try {
      const { idToken } = request.only(['idToken'])

      if (!idToken) {
        return response.badRequest({ error: 'idToken is required' })
      }

      // ✅ Verify Firebase ID token
      const decoded = await admin.auth().verifyIdToken(idToken)

      const uid = decoded.uid
      const email = decoded.email
      const name = decoded.name || decoded.displayName || null

      console.log("Login attempt:", { uid, email, name })

      if (!uid || !email) {
        return response.badRequest({ error: 'UID and email are required' })
      }

      // ✅ Find or create user in DB
      const user = await User.firstOrCreate(
        { firebaseUid: uid },
        { email, name }
      )

      return response.ok({
        message: `Login success for ${email}`,
        user,
      })
    } catch (err) {
      console.error(err)
      return response.internalServerError({ error: 'Login failed' })
    }
  }
}
