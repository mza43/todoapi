import router from '@adonisjs/core/services/router'
import firebaseAuth from '#middleware/firebaseAuth' // keep if you already have it
import AuthController from '#controllers/authController'

// Root + health
router.get('/', async () => ({ ok: true, name: 'Todos API', docs: '/api/v1', health: '/health' }))
router.get('/health', async () => ({ ok: true }))

// router.post('/auth/login', [AuthController, 'login'])
router.group(() => {
  router.post('/login', [AuthController, 'login'])
  router.post('/register', [AuthController, 'register'])
}).prefix('/api/v1/auth')

// Protected API
router
  .group(() => {
    const TodosController = () => import('#controllers/todosController')
    const CategoriesController = () => import('#controllers/categoriesController')

    // Todos
    router.get('/todos', [TodosController, 'index'])
    router.post('/todos', [TodosController, 'store'])
    router.get('/todos/:id', [TodosController, 'show'])
    router.put('/todos/:id', [TodosController, 'update'])
    router.patch('/todos/:id', [TodosController, 'update'])
    router.delete('/todos/:id', [TodosController, 'destroy'])

    // Categories
    router.get('/categories', [CategoriesController, 'index'])
    router.post('/categories', [CategoriesController, 'store'])
    router.put('/categories/:id', [CategoriesController, 'update'])
    router.patch('/categories/:id', [CategoriesController, 'update'])
    router.delete('/categories/:id', [CategoriesController, 'destroy'])
  })
  .use(firebaseAuth) 
  .prefix('/api/v1')
