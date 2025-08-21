// app/services/todoService.ts
import Todo from '#models/todo'
import Category from '#models/category'
import Database from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'

export type CreateTodoInput = {
  title: string
  description?: string | null
  status?: 'pending' | 'completed'
  dueDate?: Date | null
  categoryIds?: number[]
}

export type UpdateTodoInput = Partial<CreateTodoInput>

export default class TodoService {
  static async list(userId: number) {
    return Todo.query()
      .where('userId', userId)
      .preload('categories', (q) => q.where('userId', userId))
      .orderBy('createdAt', 'desc')
  }

  static async get(userId: number, id: number) {
    return Todo.query()
      .where('userId', userId)
      .where('id', id)
      .preload('categories', (q) => q.where('userId', userId))
      .firstOrFail()
  }

  static async create(userId: number, payload: CreateTodoInput) {
    return Database.transaction(async (trx) => {
      const todo = await Todo.create(
        {
          userId,
          title: payload.title,
          description: payload.description ?? null,
          status: payload.status ?? 'pending',
          dueDate: payload.dueDate ? DateTime.fromJSDate(payload.dueDate) : null,
        },
        { client: trx }
      )

      if (payload.categoryIds?.length) {
        const rows = await Category.query({ client: trx })
          .where('userId', userId)
          .whereIn('id', payload.categoryIds)
          .select('id')

        const validIds = rows.map((r) => r.id)
        if (validIds.length) {
          await trx
            .insertQuery()
            .table('todo_categories')
            .multiInsert(validIds.map((categoryId) => ({ todo_id: todo.id, category_id: categoryId })))
        }
      }

      await todo.load('categories', (q) => q.where('userId', userId))
      return todo
    })
  }

  static async update(userId: number, id: number, payload: UpdateTodoInput) {
    return Database.transaction(async (trx) => {
      const todo = await Todo.query({ client: trx }).where('userId', userId).where('id', id).firstOrFail()

      if (payload.title !== undefined) todo.title = payload.title
      if (payload.description !== undefined) todo.description = payload.description ?? null
      if (payload.status !== undefined) todo.status = payload.status
      if (payload.dueDate !== undefined) {
        todo.dueDate = payload.dueDate ? DateTime.fromJSDate(payload.dueDate) : null
      }
      await todo.save()

      if (payload.categoryIds) {
        // Remove existing links for this todo
        await trx.from('todo_categories').where('todo_id', todo.id).delete()

        if (payload.categoryIds.length) {
          const rows = await Category.query({ client: trx })
            .where('userId', userId)
            .whereIn('id', payload.categoryIds)
            .select('id')

          const validIds = rows.map((r) => r.id)
          if (validIds.length) {
            await trx
              .insertQuery()
              .table('todo_categories')
              .multiInsert(validIds.map((categoryId) => ({ todo_id: todo.id, category_id: categoryId })))
          }
        }
      }

      await todo.load('categories', (q) => q.where('userId', userId))
      return todo
    })
  }

  static async remove(userId: number, id: number) {
    const todo = await Todo.query().where('userId', userId).where('id', id).firstOrFail()
    await todo.delete()
  }
}
