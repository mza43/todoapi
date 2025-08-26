// app/models/user.ts
import { BaseModel, column, hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import Category from './category.js'
import Todo from './todo.js'

export default class User extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column({ columnName: 'firebase_uid' })   // 👈 map to DB column
  declare firebaseUid: string

  @column()
  declare email: string

  @column()
  declare name: string | null

  @hasMany(() => Category)
  declare categories: HasMany<typeof Category>

  @hasMany(() => Todo)
  declare todos: HasMany<typeof Todo>
}
