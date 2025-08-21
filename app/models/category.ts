import { BaseModel, belongsTo, column, manyToMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, ManyToMany } from '@adonisjs/lucid/types/relations'
import User from './user.js'
import Todo from './todo.js'

export default class Category extends BaseModel {
  public static table = 'categories'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @column()
  declare name: string

  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  @manyToMany(() => Todo, {
    pivotTable: 'todo_categories',
  })
  declare todos: ManyToMany<typeof Todo>
}
