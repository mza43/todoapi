import User from '#models/user'

type FirebaseUserLite = {
  uid: string
  email?: string | null
  name?: string | null
}

export default class UserService {
  static async findOrCreateFromFirebase(data: FirebaseUserLite) {
    let user = await User.query().where('firebase_uid', data.uid).first()
    if (!user) {
      user = await User.create({
        firebaseUid: data.uid,
        email: data.email || '',
        name: data.name || null,
      })
    } else {
      const updates: Partial<User> = {}
      if (data.email && user.email !== data.email) updates['email'] = data.email
      if (data.name && user.name !== data.name) updates['name'] = data.name
      if (Object.keys(updates).length) await user.merge(updates).save()
    }
    return user
  }
}
