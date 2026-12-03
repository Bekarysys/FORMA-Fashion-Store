import express, { type Request, type Response } from 'express'

type Client = {
  id: number
  name: string
}

const app = express()
const PORT = 3000

// Позволяет Express читать JSON из тела POST-запроса.
app.use(express.json())

// В этой учебной версии данные живут только в памяти.
const clients: Client[] = [{ id: 1, name: 'Алия' }]
let nextClientId = 2

// Проверка, что сервер запущен.
app.get('/api/health', (_request: Request, response: Response) => {
  response.status(200).json({ status: 'ok', message: 'CRM API работает' })
})

// Возвращает весь список клиентов.
app.get('/api/clients', (_request: Request, response: Response) => {
  response.status(200).json(clients)
})

// Создаёт клиента, если имя передано непустой строкой.
app.post('/api/clients', (request: Request, response: Response) => {
  const name: unknown = request.body?.name

  if (typeof name !== 'string' || name.trim().length === 0) {
    response.status(400).json({ error: 'Поле name должно быть непустой строкой.' })
    return
  }

  const newClient: Client = {
    id: nextClientId,
    name: name.trim(),
  }

  clients.push(newClient)
  nextClientId += 1

  response.status(201).json(newClient)
})

app.listen(PORT, () => {
  console.log(`CRM API запущен: http://localhost:${PORT}`)
})
