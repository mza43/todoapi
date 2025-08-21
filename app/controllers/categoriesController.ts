import type { HttpContext } from '@adonisjs/core/http'
import * as CategoryValidator from '#validators/categoryValidator'
import CategoryService from '#services/category_service'

export default class CategoriesController {
  async index(ctx: HttpContext) {
    const userId = (ctx as any).authUserId as number
    const data = await CategoryService.list(userId)
    return { data }
  }

  async store(ctx: HttpContext) {
    const userId = (ctx as any).authUserId as number
    const payload = await CategoryValidator.createCategoryValidator.validate(ctx.request.all())
    const data = await CategoryService.create(userId, payload.name)
    return { data }
  }

  async update(ctx: HttpContext) {
    const userId = (ctx as any).authUserId as number
    const id = Number(ctx.params.id)
    const payload = await CategoryValidator.updateCategoryValidator.validate(ctx.request.all())
    const data = await CategoryService.update(userId, id, payload.name)
    return { data }
  }

  async destroy(ctx: HttpContext) {
    const userId = (ctx as any).authUserId as number
    const id = Number(ctx.params.id)
    await CategoryService.remove(userId, id)
    return ctx.response.noContent()
  }
}
