import Category from '#models/category'

export default class CategoryService {
  static async list(userId: number) {
    return Category.query().where('userId', userId).orderBy('name', 'asc')
  }

  static async create(userId: number, name: string) {
    // unique per user enforced by DB unique([user_id, name])
    return Category.create({ userId, name })
  }

  static async update(userId: number, id: number, name: string) {
    const category = await Category.query().where('userId', userId).where('id', id).firstOrFail()
    category.name = name
    await category.save()
    return category
  }

  static async remove(userId: number, id: number) {
    const category = await Category.query().where('userId', userId).where('id', id).firstOrFail()
    await category.delete()
  }
}
