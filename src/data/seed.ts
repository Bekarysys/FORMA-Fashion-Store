import type { Activity, CRMData, Customer, Lead, Order, Product, Task } from './types'

const now = Date.now()
const daysAgo = (days: number, hour = 12) => new Date(now - days * 86_400_000).setHours(hour, 0, 0, 0)
const dateAgo = (days: number, hour = 12) => new Date(daysAgo(days, hour)).toISOString()

const customers: Customer[] = [
  { id: 'cus-1', name: 'Анна Морозова', phone: '+7 701 204-18-62', email: 'anna.morozova@mail.ru', city: 'Алматы', createdAt: dateAgo(1), notes: 'Предпочитает натуральные ткани и свободный крой.' },
  { id: 'cus-2', name: 'Мария Волкова', phone: '+7 702 552-09-14', email: 'm.volkova@mail.ru', city: 'Астана', createdAt: dateAgo(19), notes: 'Постоянный клиент. Любит капсульные комплекты.' },
  { id: 'cus-3', name: 'Дарья Смирнова', phone: '+7 705 371-40-27', email: 'daria.smirnova@gmail.com', city: 'Шымкент', createdAt: dateAgo(4), notes: '' },
  { id: 'cus-4', name: 'Полина Орлова', phone: '+7 707 460-13-55', email: 'polina.o@mail.ru', city: 'Алматы', createdAt: dateAgo(34), notes: 'Уточнить размер перед отправкой.' },
  { id: 'cus-5', name: 'Елена Романова', phone: '+7 747 880-50-20', email: 'elena.r@mail.ru', city: 'Караганда', createdAt: dateAgo(76), notes: 'Просит писать в Telegram.' },
  { id: 'cus-6', name: 'София Андреева', phone: '+7 771 225-70-18', email: 'sofia.andreeva@mail.ru', city: 'Алматы', createdAt: dateAgo(11), notes: '' },
  { id: 'cus-7', name: 'Анастасия Климова', phone: '+7 775 430-22-08', email: 'a.klimova@mail.ru', city: 'Астана', createdAt: dateAgo(130), notes: 'VIP-клиент, 8 покупок.' },
  { id: 'cus-8', name: 'Виктория Лебедева', phone: '+7 776 712-94-11', email: 'v.lebedeva@mail.ru', city: 'Актобе', createdAt: dateAgo(8), notes: '' },
]

const products: Product[] = [
  { id: 'prd-1', name: 'Пальто «Тихий город»', sku: 'FM-CT-041', category: 'Верхняя одежда', color: 'Песочный', price: 24900, stock: 12, lowStockAt: 4, image: '/images/optimized/hero-editorial.jpg', sizes: ['XS', 'S', 'M', 'L'], active: true, updatedAt: dateAgo(0) },
  { id: 'prd-2', name: 'Жакет свободного кроя', sku: 'FM-JK-018', category: 'Одежда', color: 'Графит', price: 18900, stock: 8, lowStockAt: 4, image: '/images/optimized/look-blazer.jpg', sizes: ['XS', 'S', 'M', 'L'], active: true, updatedAt: dateAgo(1) },
  { id: 'prd-3', name: 'Сумка «На каждый день»', sku: 'FM-BG-012', category: 'Аксессуары', color: 'Карамель', price: 12900, stock: 3, lowStockAt: 4, image: '/images/optimized/bag-caramel.jpg', sizes: ['One size'], active: true, updatedAt: dateAgo(2) },
  { id: 'prd-4', name: 'Платье «Мягкий свет»', sku: 'FM-DR-027', category: 'Одежда', color: 'Молочный', price: 16900, stock: 7, lowStockAt: 3, image: '/images/optimized/look-dress.jpg', sizes: ['XS', 'S', 'M', 'L'], active: true, updatedAt: dateAgo(1) },
  { id: 'prd-5', name: 'Трикотажный джемпер', sku: 'FM-KN-036', category: 'Одежда', color: 'Шоколад', price: 11900, stock: 2, lowStockAt: 4, image: '/images/optimized/look-knit.jpg', sizes: ['XS', 'S', 'M', 'L'], active: true, updatedAt: dateAgo(5) },
  { id: 'prd-6', name: 'Брюки прямого силуэта', sku: 'FM-TR-022', category: 'Одежда', color: 'Глубокий хаки', price: 13900, stock: 15, lowStockAt: 4, image: '/images/optimized/look-blazer.jpg', sizes: ['XS', 'S', 'M', 'L'], active: true, updatedAt: dateAgo(3) },
  { id: 'prd-7', name: 'Тренч «Длинная история»', sku: 'FM-CT-052', category: 'Верхняя одежда', color: 'Тёплый беж', price: 27900, stock: 4, lowStockAt: 4, image: '/images/optimized/hero-editorial.jpg', sizes: ['XS', 'S', 'M', 'L'], active: true, updatedAt: dateAgo(2) },
  { id: 'prd-8', name: 'Сумка-мешок «Собранность»', sku: 'FM-BG-019', category: 'Аксессуары', color: 'Тёмный шоколад', price: 15900, stock: 0, lowStockAt: 3, image: '/images/optimized/bag-caramel.jpg', sizes: ['One size'], active: false, updatedAt: dateAgo(8) },
]

const item = (productId: string, productName: string, size: string, quantity: number, unitPrice: number) => ({ productId, productName, size, quantity, unitPrice })
const orders: Order[] = [
  { id: 'FM-2481', customerId: 'cus-1', status: 'Подтверждён', items: [item('prd-1', 'Пальто «Тихий город»', 'M', 1, 24900)], total: 24900, createdAt: dateAgo(0, 10), updatedAt: dateAgo(0, 10), address: 'Алматы, пр-т Достык, 7', comment: 'Позвонить перед доставкой', stockDeducted: false },
  { id: 'FM-2480', customerId: 'cus-2', status: 'Собирается', items: [item('prd-2', 'Жакет свободного кроя', 'S', 1, 18900), item('prd-6', 'Брюки прямого силуэта', 'S', 1, 13900)], total: 32800, createdAt: dateAgo(0, 9), updatedAt: dateAgo(0, 9), address: 'Астана, пр-т Кабанбай батыра, 38', comment: '', stockDeducted: true },
  { id: 'FM-2479', customerId: 'cus-5', status: 'Отправлен', items: [item('prd-4', 'Платье «Мягкий свет»', 'XS', 1, 16900)], total: 16900, createdAt: dateAgo(1, 18), updatedAt: dateAgo(1, 18), address: 'Караганда, пр-т Бухар-Жырау, 23', comment: '', stockDeducted: true },
  { id: 'FM-2478', customerId: 'cus-4', status: 'Доставлен', items: [item('prd-3', 'Сумка «На каждый день»', 'One size', 1, 12900)], total: 12900, createdAt: dateAgo(3, 15), updatedAt: dateAgo(1, 14), address: 'Алматы, пр-т Абая, 18', comment: '', stockDeducted: true },
  { id: 'FM-2477', customerId: 'cus-3', status: 'Новый', items: [item('prd-7', 'Тренч «Длинная история»', 'M', 1, 27900)], total: 27900, createdAt: dateAgo(5, 12), updatedAt: dateAgo(5, 12), address: 'Шымкент, ул. Тауке хана, 9', comment: '', stockDeducted: false },
  { id: 'FM-2469', customerId: 'cus-7', status: 'Доставлен', items: [item('prd-1', 'Пальто «Тихий город»', 'S', 1, 24900), item('prd-5', 'Трикотажный джемпер', 'S', 1, 11900)], total: 36800, createdAt: dateAgo(13), updatedAt: dateAgo(9), address: 'Астана, ул. Кенесары, 11', comment: '', stockDeducted: true },
  { id: 'FM-2463', customerId: 'cus-6', status: 'Отменён', items: [item('prd-2', 'Жакет свободного кроя', 'M', 1, 18900)], total: 18900, createdAt: dateAgo(22), updatedAt: dateAgo(20), address: 'Алматы, ул. Абая, 2', comment: 'Клиент передумал', stockDeducted: false },
  { id: 'FM-2448', customerId: 'cus-7', status: 'Доставлен', items: [item('prd-6', 'Брюки прямого силуэта', 'M', 1, 13900)], total: 13900, createdAt: dateAgo(44), updatedAt: dateAgo(40), address: 'Астана, ул. Кенесары, 11', comment: '', stockDeducted: true },
]

const leads: Lead[] = [
  { id: 'lead-1', customerId: 'cus-1', source: 'Сайт', message: 'Подскажите, подойдёт ли пальто на рост 168 см?', status: 'Новая', assignedTo: 'Елена Кузнецова', createdAt: dateAgo(0, 10) },
  { id: 'lead-2', customerId: 'cus-2', source: 'Instagram', message: 'Можно собрать жакет с брюками в один комплект?', status: 'В работе', assignedTo: 'Анна Сергеева', createdAt: dateAgo(0, 9) },
  { id: 'lead-3', customerId: 'cus-3', source: 'Telegram', message: 'Интересует платье в размере XS.', status: 'Заказ оформлен', assignedTo: 'Елена Кузнецова', createdAt: dateAgo(1, 17) },
  { id: 'lead-4', customerId: 'cus-4', source: 'Сайт', message: 'Есть ли сумка в карамельном цвете?', status: 'В работе', assignedTo: 'Михаил Романов', createdAt: dateAgo(1, 13) },
  { id: 'lead-5', customerId: 'cus-5', source: 'VK', message: 'Уточнить сроки доставки в Караганда.', status: 'Закрыта', assignedTo: 'Анна Сергеева', createdAt: dateAgo(3, 14) },
  { id: 'lead-6', customerId: 'cus-6', source: 'Шоурум', message: 'Отложить джемпер до конца недели.', status: 'Новая', assignedTo: 'Елена Кузнецова', createdAt: dateAgo(4, 12) },
]

const tasks: Task[] = [
  { id: 'task-1', title: 'Уточнить длину пальто у Анны', dueAt: dateAgo(-1, 10), status: 'Открыта', customerId: 'cus-1', orderId: '', assignedTo: 'Елена Кузнецова' },
  { id: 'task-2', title: 'Проверить отправку заказа FM-2480', dueAt: dateAgo(0, 14), status: 'Открыта', customerId: 'cus-2', orderId: 'FM-2480', assignedTo: 'Михаил Романов' },
  { id: 'task-3', title: 'Написать Марии о новой коллекции', dueAt: dateAgo(-2, 15), status: 'Открыта', customerId: 'cus-2', orderId: '', assignedTo: 'Анна Сергеева' },
  { id: 'task-4', title: 'Уточнить возврат заказа FM-2463', dueAt: dateAgo(1, 11), status: 'Выполнена', customerId: 'cus-6', orderId: 'FM-2463', assignedTo: 'Елена Кузнецова' },
]

const inventoryMovements = [
  { id: 'mov-1', productId: 'prd-3', productName: 'Сумка «На каждый день»', delta: -1, before: 4, after: 3, reason: 'Резерв под заказ FM-2478', createdAt: dateAgo(3, 15), actor: 'Елена Кузнецова' },
  { id: 'mov-2', productId: 'prd-5', productName: 'Трикотажный джемпер', delta: -1, before: 3, after: 2, reason: 'Резерв под заказ FM-2469', createdAt: dateAgo(13), actor: 'Анна Сергеева' },
  { id: 'mov-3', productId: 'prd-2', productName: 'Жакет свободного кроя', delta: 5, before: 3, after: 8, reason: 'Поступление от поставщика', createdAt: dateAgo(18), actor: 'Михаил Романов' },
]

const activities: Activity[] = [
  { id: 'act-1', title: 'Подтверждён заказ FM-2481', detail: 'Елена Кузнецова · Пальто «Тихий город»', createdAt: dateAgo(0, 10) },
  { id: 'act-2', title: 'Новое обращение с сайта', detail: 'Анна Морозова · вопрос о длине пальто', createdAt: dateAgo(0, 10) },
  { id: 'act-3', title: 'Заказ FM-2479 отправлен', detail: 'Елена Романова · доставка в Караганда', createdAt: dateAgo(1, 18) },
  { id: 'act-4', title: 'Добавлена новая коллекция', detail: '4 товара · FORMA Studio', createdAt: dateAgo(2, 12) },
]

export function createSeedData(): CRMData {
  return {
    schemaVersion: 1,
    customers,
    products,
    orders,
    leads,
    tasks,
    inventoryMovements,
    activities,
    settings: { storeName: 'FORMA Studio', managerName: 'Елена Кузнецова', email: 'hello@forma.kz', phone: '+7 (727) 355-35-35', lowStockAt: 4, notifications: true, compactTables: false },
  }
}
