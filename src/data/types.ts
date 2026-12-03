export type LeadStatus = 'Новая' | 'В работе' | 'Заказ оформлен' | 'Закрыта'
export type OrderStatus = 'Новый' | 'Подтверждён' | 'Собирается' | 'Отправлен' | 'Доставлен' | 'Отменён'
export type Page = 'Обзор' | 'Клиенты' | 'Обращения' | 'Заказы' | 'Товары' | 'Склад' | 'Аналитика' | 'Задачи' | 'Настройки' | 'Витрина'

export type Customer = {
  id: string
  name: string
  phone: string
  email: string
  city: string
  createdAt: string
  notes: string
}

export type Product = {
  id: string
  name: string
  sku: string
  category: string
  color: string
  price: number
  stock: number
  lowStockAt: number
  image: string
  sizes: string[]
  active: boolean
  updatedAt: string
}

export type OrderItem = { productId: string; productName: string; size: string; quantity: number; unitPrice: number }
export type Order = {
  id: string
  customerId: string
  customerName?: string
  status: OrderStatus
  items: OrderItem[]
  total: number
  createdAt: string
  updatedAt: string
  address: string
  comment: string
  stockDeducted: boolean
}

export type Lead = {
  id: string
  customerId: string
  source: string
  message: string
  status: LeadStatus
  assignedTo: string
  createdAt: string
}

export type Task = {
  id: string
  title: string
  dueAt: string
  status: 'Открыта' | 'Выполнена'
  customerId: string
  orderId: string
  assignedTo: string
}

export type InventoryMovement = {
  id: string
  productId: string
  productName: string
  delta: number
  before: number
  after: number
  reason: string
  createdAt: string
  actor: string
}

export type Activity = { id: string; title: string; detail: string; createdAt: string }
export type CRMSettings = {
  storeName: string
  managerName: string
  email: string
  phone: string
  lowStockAt: number
  notifications: boolean
  compactTables: boolean
}

export type CRMData = {
  schemaVersion: number
  customers: Customer[]
  products: Product[]
  orders: Order[]
  leads: Lead[]
  tasks: Task[]
  inventoryMovements: InventoryMovement[]
  activities: Activity[]
  settings: CRMSettings
}
