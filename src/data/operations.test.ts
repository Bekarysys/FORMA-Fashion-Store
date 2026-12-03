import assert from 'node:assert/strict'
import test from 'node:test'
import type { CRMData } from './types.ts'
import { changeOrderStatus, changeProductStock } from './operations.ts'

const fixture = (): CRMData => ({
  schemaVersion: 1,
  customers: [],
  products: [{ id: 'coat', name: 'Пальто', sku: 'CT-1', category: 'Одежда', color: 'Песочный', price: 1000, stock: 3, lowStockAt: 1, image: '/images/optimized/hero-editorial.jpg', sizes: ['M'], active: true, updatedAt: '2026-01-01T00:00:00.000Z' }],
  orders: [{ id: 'FM-1', customerId: 'customer-1', status: 'Новый', items: [{ productId: 'coat', productName: 'Пальто', size: 'M', quantity: 2, unitPrice: 1000 }], total: 2000, createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z', address: '', comment: '', stockDeducted: false }],
  leads: [], tasks: [], inventoryMovements: [], activities: [],
  settings: { storeName: 'FORMA', managerName: 'Елена', email: '', phone: '', lowStockAt: 1, notifications: true, compactTables: false },
})

test('изменение остатка обновляет товар и добавляет запись в журнал', () => {
  const result = changeProductStock(fixture(), 'coat', 7, 'Поступление товара', 'Елена', '2026-01-02T00:00:00.000Z')
  assert.equal(result.products[0].stock, 7)
  assert.equal(result.inventoryMovements[0].delta, 4)
  assert.equal(result.inventoryMovements[0].before, 3)
  assert.equal(result.inventoryMovements[0].after, 7)
})

test('переход заказа в сборку резервирует товар только один раз', () => {
  const prepared = changeOrderStatus(fixture(), 'FM-1', 'Собирается', '2026-01-02T00:00:00.000Z')
  const repeated = changeOrderStatus(prepared, 'FM-1', 'Отправлен', '2026-01-03T00:00:00.000Z')
  assert.equal(repeated.products[0].stock, 1)
  assert.equal(repeated.inventoryMovements.length, 1)
  assert.equal(repeated.orders[0].stockDeducted, true)
})

test('отмена заказа возвращает зарезервированный товар на склад', () => {
  const prepared = changeOrderStatus(fixture(), 'FM-1', 'Собирается', '2026-01-02T00:00:00.000Z')
  const cancelled = changeOrderStatus(prepared, 'FM-1', 'Отменён', '2026-01-03T00:00:00.000Z')
  assert.equal(cancelled.products[0].stock, 3)
  assert.equal(cancelled.orders[0].stockDeducted, false)
  assert.equal(cancelled.inventoryMovements[0].delta, 2)
})

test('нельзя отправить заказ в сборку, если товара не хватает', () => {
  const data = fixture()
  data.products[0].stock = 1
  assert.throws(() => changeOrderStatus(data, 'FM-1', 'Собирается'), /Недостаточно товара/)
})
