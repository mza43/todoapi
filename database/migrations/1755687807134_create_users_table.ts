import { BaseSchema } from '@adonisjs/lucid/schema'

export default class CreateUsersTable extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.string('firebase_uid').notNullable().unique()
      table.string('email').notNullable().unique()
      table.string('name')

      // Important: only one CURRENT_TIMESTAMP
      table.timestamp('created_at', { useTz: false }).defaultTo(this.now())
      table.timestamp('updated_at', { useTz: false }).nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
