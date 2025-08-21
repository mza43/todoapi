import type { HttpContext } from '@adonisjs/core/http'
import * as TodoValidator from '#validators/todoValidator'
import TodoService from '#services/todoService'
import type { CreateTodoInput, UpdateTodoInput } from '#services/todoService'

export default class TodosController {
  async index(ctx: HttpContext) {
    const userId = (ctx as any).authUserId as number
    const data = await TodoService.list(userId)
    return { data }
  }

  async show(ctx: HttpContext) {
    const userId = (ctx as any).authUserId as number
    const id = Number(ctx.params.id)
    const data = await TodoService.get(userId, id)
    return { data }
  }

  async store(ctx: HttpContext) {
    const userId = (ctx as any).authUserId as number
    const payload = (await TodoValidator.createTodoValidator.validate(ctx.request.all())) as unknown as CreateTodoInput
    const data = await TodoService.create(userId, payload)
    return { data }
  }

  async update(ctx: HttpContext) {
    const userId = (ctx as any).authUserId as number
    const id = Number(ctx.params.id)
    const payload = (await TodoValidator.updateTodoValidator.validate(ctx.request.all())) as unknown as UpdateTodoInput
    const data = await TodoService.update(userId, id, payload)
    return { data }
  }

  async destroy(ctx: HttpContext) {
    const userId = (ctx as any).authUserId as number
    const id = Number(ctx.params.id)
    await TodoService.remove(userId, id)
    return ctx.response.noContent()
  }
}
