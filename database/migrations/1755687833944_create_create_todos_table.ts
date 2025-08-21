import { BaseSchema } from '@adonisjs/lucid/schema'

export default class CreateTodosTable extends BaseSchema {
  protected tableName = 'todos'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table
        .integer('user_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('users')
        .onDelete('CASCADE')

      table.string('title').notNullable()
      table.text('description').nullable()

      // status + due date
      table.enum('status', ['pending', 'completed']).notNullable().defaultTo('pending')
      table.dateTime('due_date').nullable()

      // timestamps (only one default)
      table.timestamp('created_at', { useTz: false }).defaultTo(this.now())
      table.timestamp('updated_at', { useTz: false }).nullable()

      table.index(['user_id', 'status'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
