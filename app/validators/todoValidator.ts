import vine from '@vinejs/vine'

export const createTodoValidator = vine.compile(
  vine.object({
    title: vine.string().trim().minLength(1).maxLength(200),
    description: vine.string().trim().maxLength(5000).optional(),
    status: vine.enum(['pending', 'completed'] as const).optional(),
    dueDate: vine.date().optional(),
    categoryIds: vine.array(vine.number().withoutDecimals().positive()).optional(),
  })
)

export const updateTodoValidator = vine.compile(
  vine.object({
    title: vine.string().trim().minLength(1).maxLength(200).optional(),
    description: vine.string().trim().maxLength(5000).optional(),
    status: vine.enum(['pending', 'completed'] as const).optional(),
    dueDate: vine.date().optional().nullable(),
    categoryIds: vine.array(vine.number().withoutDecimals().positive()).optional(),
  })
)
