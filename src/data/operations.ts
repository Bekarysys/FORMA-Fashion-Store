import type { CRMData, InventoryMovement, OrderStatus } from './types'

const isStockHoldingStatus = (status: OrderStatus) =>
  status === 'Собирается' || status === 'Отправлен' || status === 'Доставлен'

export function changeProductStock(
  data: CRMData,
  productId: string,
  quantity: number,
  reason: string,
  actor = data.settings.managerName,
  at = new Date().toISOString(),
): CRMData {
  if (!Number.isInteger(quantity) || quantity < 0) throw new Error('Остаток должен быть целым числом не меньше нуля.')
  const product = data.products.find(item => item.id === productId)
  if (!product) throw new Error('Товар не найден.')
  if (product.stock === quantity) return data

  const delta = quantity - product.stock
  const movement: InventoryMovement = {
    id: `movement-${at}-${data.inventoryMovements.length + 1}`,
    productId,
    productName: product.name,
    delta,
    before: product.stock,
    after: quantity,
    reason: reason.trim() || 'Корректировка остатка',
    createdAt: at,
    actor,
  }

  return {
    ...data,
    products: data.products.map(item => item.id === productId ? { ...item, stock: quantity, updatedAt: at } : item),
    inventoryMovements: [movement, ...data.inventoryMovements],
    activities: [{ id: `activity-${at}-${data.activities.length + 1}`, title: 'Изменён остаток товара', detail: `${product.name}: ${delta > 0 ? '+' : ''}${delta} шт.`, createdAt: at }, ...data.activities],
  }
}

export function changeOrderStatus(
  data: CRMData,
  orderId: string,
  status: OrderStatus,
  at = new Date().toISOString(),
): CRMData {
  const order = data.orders.find(item => item.id === orderId)
  if (!order) throw new Error('Заказ не найден.')
  if (order.status === status) return data

  const shouldDeduct = !order.stockDeducted && isStockHoldingStatus(status)
  const shouldRestore = order.stockDeducted && status === 'Отменён'
  if (!shouldDeduct && !shouldRestore) {
    return {
      ...data,
      orders: data.orders.map(item => item.id === orderId ? { ...item, status, updatedAt: at } : item),
      activities: [{ id: `activity-${at}-${data.activities.length + 1}`, title: `Обновлён заказ ${orderId}`, detail: `Статус: ${status}`, createdAt: at }, ...data.activities],
    }
  }

  // Проверяем всю корзину до изменений, чтобы не списать только часть заказа.
  for (const line of order.items) {
    const product = data.products.find(item => item.id === line.productId)
    if (!product) throw new Error(`Товар «${line.productName}» больше не найден в каталоге.`)
    if (shouldDeduct && product.stock < line.quantity) throw new Error(`Недостаточно товара «${product.name}» на складе.`)
  }

  const movements: InventoryMovement[] = []
  const products = data.products.map(product => {
    const line = order.items.find(item => item.productId === product.id)
    if (!line) return product
    const delta = shouldDeduct ? -line.quantity : line.quantity
    const after = product.stock + delta
    movements.push({
      id: `movement-${at}-${data.inventoryMovements.length + movements.length + 1}`,
      productId: product.id,
      productName: product.name,
      delta,
      before: product.stock,
      after,
      reason: shouldDeduct ? `Резерв под заказ ${orderId}` : `Возврат по отмене ${orderId}`,
      createdAt: at,
      actor: data.settings.managerName,
    })
    return { ...product, stock: after, updatedAt: at }
  })

  return {
    ...data,
    products,
    inventoryMovements: [...movements, ...data.inventoryMovements],
    orders: data.orders.map(item => item.id === orderId ? { ...item, status, stockDeducted: shouldDeduct || (item.stockDeducted && !shouldRestore), updatedAt: at } : item),
    activities: [{ id: `activity-${at}-${data.activities.length + 1}`, title: `Обновлён заказ ${orderId}`, detail: `Статус: ${status}`, createdAt: at }, ...data.activities],
  }
}
