import { BaseSchema } from '@adonisjs/lucid/schema'

export default class CreateTodoCategoriesTable extends BaseSchema {
  protected tableName = 'todo_categories'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table
        .integer('todo_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('todos')
        .onDelete('CASCADE')

      table
        .integer('category_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('categories')
        .onDelete('CASCADE')

      table.primary(['todo_id', 'category_id'])

      // optional timestamp(s); keep only one default if you add both
      table.timestamp('created_at', { useTz: false }).defaultTo(this.now())
      // table.timestamp('updated_at', { useTz: false }).nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
