import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { AppSidebar } from './components/AppSidebar'
import { AppTopbar, type TopbarNotice } from './components/AppTopbar'
import { Toast } from './components/Ui'
import { DashboardPage } from './pages/DashboardPage'
import type { LeadDraft } from './pages/LeadsPage'
import type { OrderDraft } from './pages/OrdersPage'
import { changeOrderStatus, changeProductStock } from './data/operations'
import { clearCRMData, loadCRMData, saveCRMData } from './data/persistence'
import { createSeedData } from './data/seed'
import { formatMoney } from './data/format'
import type { Activity, CRMData, Customer, Lead, Order, OrderStatus, Page, Product, CRMSettings, Task } from './data/types'

const CustomersPage = lazy(async () => ({ default: (await import('./pages/CustomersPage')).CustomersPage }))
const LeadsPage = lazy(async () => ({ default: (await import('./pages/LeadsPage')).LeadsPage }))
const OrdersPage = lazy(async () => ({ default: (await import('./pages/OrdersPage')).OrdersPage }))
const ProductsPage = lazy(async () => ({ default: (await import('./pages/ProductsPage')).ProductsPage }))
const InventoryPage = lazy(async () => ({ default: (await import('./pages/InventoryPage')).InventoryPage }))
const AnalyticsPage = lazy(async () => ({ default: (await import('./pages/AnalyticsPage')).AnalyticsPage }))
const SettingsPage = lazy(async () => ({ default: (await import('./pages/SettingsPage')).SettingsPage }))
const StorefrontPage = lazy(async () => ({ default: (await import('./pages/StorefrontPage')).StorefrontPage }))
const TasksPage = lazy(async () => ({ default: (await import('./pages/TasksPage')).TasksPage }))

type ToastMessage = { id: number; text: string; type: 'success' | 'error' }
type StoreCheckout = { customer: Omit<Customer, 'id' | 'createdAt' | 'notes'>; address: string; items: Order['items']; total: number }

const makeId = (prefix: string) => `${prefix}-${typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`}`
const nextOrderId = (orders: Order[]) => `FM-${Math.max(2480, ...orders.map(order => Number(order.id.replace(/\D/g, '')) || 0)) + 1}`
const activity = (data: CRMData, title: string, detail: string, at = new Date().toISOString()): Activity => ({ id: makeId('act'), title, detail, createdAt: at })
const getTopbarNotices = (data: CRMData): TopbarNotice[] => {
  const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000
  const recent = (value: string) => new Date(value).getTime() >= cutoff
  const formatTime = (value: string) => new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(value))
  const notices: TopbarNotice[] = [
    ...data.leads.filter(lead => lead.status === 'Новая' && recent(lead.createdAt)).map(lead => ({ id: `lead:${lead.id}`, title: 'Новое обращение', detail: `${data.customers.find(customer => customer.id === lead.customerId)?.name || 'Клиент'} · ${lead.source}`, time: formatTime(lead.createdAt), page: 'Обращения' as Page, at: lead.createdAt })),
    ...data.orders.filter(order => order.status === 'Новый' && recent(order.createdAt)).map(order => ({ id: `order:${order.id}`, title: `Новый заказ ${order.id}`, detail: `${order.customerName || data.customers.find(customer => customer.id === order.customerId)?.name || 'Клиент'} · ${formatMoney(order.total)}`, time: formatTime(order.createdAt), page: 'Заказы' as Page, at: order.createdAt })),
    ...data.products.filter(product => product.active && product.stock <= Math.max(product.lowStockAt, data.settings.lowStockAt)).map(product => ({ id: `stock:${product.id}`, title: product.stock === 0 ? 'Товар закончился' : 'Заканчивается товар', detail: `${product.name} · осталось ${product.stock} шт.`, time: 'Проверьте остаток', page: 'Склад' as Page, at: product.updatedAt })),
    ...data.tasks.filter(task => task.status === 'Открыта' && new Date(task.dueAt).getTime() < Date.now()).map(task => ({ id: `task:${task.id}`, title: 'Просрочена задача', detail: task.title, time: formatTime(task.dueAt), page: 'Задачи' as Page, at: task.dueAt })),
  ]
  return notices.sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime()).slice(0, 8).map(({ at: _at, ...notice }) => notice)
}

function App() {
  const [data, setData] = useState<CRMData>(() => loadCRMData())
  const [page, setPage] = useState<Page>('Обзор')
  const [query, setQuery] = useState('')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const [storageWarning, setStorageWarning] = useState(false)
  const [orderCreateRequested, setOrderCreateRequested] = useState(false)

  const notify = useCallback((text: string, type: 'success' | 'error' = 'success') => setToast({ id: Date.now(), text, type }), [])
  const navigate = useCallback((next: Page) => { setPage(next); setQuery(''); setMobileMenu(false) }, [])

  useEffect(() => { setStorageWarning(!saveCRMData(data)) }, [data])
  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        document.querySelector<HTMLInputElement>('.global-search input')?.focus()
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])

  const saveCustomer = useCallback((customer: Customer) => {
    const duplicate = data.customers.find(item => item.id !== customer.id && ((customer.email && item.email.toLowerCase() === customer.email.toLowerCase()) || (customer.phone && item.phone.replace(/\D/g, '') === customer.phone.replace(/\D/g, ''))))
    if (duplicate) { notify('Клиент с таким телефоном или email уже есть.', 'error'); return }
    const isNew = !customer.id
    const saved = { ...customer, id: customer.id || makeId('cus'), createdAt: customer.createdAt || new Date().toISOString() }
    setData(current => ({ ...current, customers: isNew ? [saved, ...current.customers] : current.customers.map(item => item.id === saved.id ? saved : item), activities: [activity(current, isNew ? 'Добавлен новый клиент' : 'Обновлена карточка клиента', saved.name), ...current.activities] }))
    notify(isNew ? 'Клиент добавлен' : 'Карточка клиента обновлена')
  }, [data.customers, notify])

  const deleteCustomer = useCallback((customer: Customer) => {
    setData(current => ({
      ...current,
      customers: current.customers.filter(item => item.id !== customer.id),
      leads: current.leads.filter(item => item.customerId !== customer.id),
      tasks: current.tasks.map(item => item.customerId === customer.id ? { ...item, customerId: '' } : item),
      orders: current.orders.map(item => item.customerId === customer.id ? { ...item, customerName: customer.name } : item),
      activities: [activity(current, 'Удалена карточка клиента', customer.name), ...current.activities],
    }))
    notify('Клиент удалён. История заказов сохранена.')
  }, [notify])

  const saveProduct = useCallback((product: Product, previous?: Product) => {
    try {
      const id = product.id || makeId('prd')
      const at = new Date().toISOString()
      let next = data
      if (!previous) {
        const initial = { ...product, id, stock: 0, updatedAt: at }
        next = { ...data, products: [initial, ...data.products] }
        if (product.stock > 0) next = changeProductStock(next, id, product.stock, 'Начальный остаток товара', data.settings.managerName, at)
      } else {
        if (previous.stock !== product.stock) next = changeProductStock(next, id, product.stock, 'Корректировка из карточки товара', data.settings.managerName, at)
        const currentStock = next.products.find(item => item.id === id)?.stock ?? product.stock
        next = { ...next, products: next.products.map(item => item.id === id ? { ...product, id, stock: currentStock, updatedAt: at } : item) }
      }
      setData({ ...next, activities: [activity(next, previous ? 'Обновлён товар' : 'Добавлен товар', product.name, at), ...next.activities] })
      notify(previous ? 'Товар обновлён' : 'Товар добавлен в каталог')
    } catch (cause) { notify(cause instanceof Error ? cause.message : 'Не удалось сохранить товар.', 'error') }
  }, [data, notify])

  const deleteProduct = useCallback((product: Product) => {
    const activeOrder = data.orders.find(order => order.stockDeducted && order.status !== 'Доставлен' && order.status !== 'Отменён' && order.items.some(item => item.productId === product.id))
    if (activeOrder) { notify(`Нельзя удалить товар: он зарезервирован в заказе ${activeOrder.id}.`, 'error'); return }
    setData(current => ({ ...current, products: current.products.filter(item => item.id !== product.id), activities: [activity(current, 'Удалён товар из каталога', product.name), ...current.activities] }))
    notify('Товар удалён из каталога')
  }, [data.orders, notify])

  const saveOrder = useCallback((draft: OrderDraft, previous?: Order) => {
    try {
      const customer = data.customers.find(item => item.id === draft.customerId)
      if (!customer) throw new Error('Выбранный клиент не найден.')
      const items = previous?.stockDeducted ? previous.items : draft.items.map(line => {
        const product = data.products.find(item => item.id === line.productId)
        if (!product) throw new Error('Товар не найден в каталоге.')
        return { productId: product.id, productName: product.name, size: line.size, quantity: line.quantity, unitPrice: product.price }
      })
      const total = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
      const at = new Date().toISOString()
      const order: Order = previous
        ? { ...previous, customerId: customer.id, customerName: customer.name, items, total, address: draft.address.trim(), comment: draft.comment.trim(), updatedAt: at }
        : { id: nextOrderId(data.orders), customerId: customer.id, customerName: customer.name, status: 'Новый', items, total, createdAt: at, updatedAt: at, address: draft.address.trim(), comment: draft.comment.trim(), stockDeducted: false }
      setData(current => ({ ...current, orders: previous ? current.orders.map(item => item.id === previous.id ? order : item) : [order, ...current.orders], activities: [activity(current, previous ? `Обновлён заказ ${order.id}` : `Создан заказ ${order.id}`, `${customer.name} · ${formatMoney(total)}`, at), ...current.activities] }))
      notify(previous ? `Заказ ${order.id} сохранён` : `Заказ ${order.id} создан`)
    } catch (cause) { notify(cause instanceof Error ? cause.message : 'Не удалось сохранить заказ.', 'error') }
  }, [data, notify])

  const updateOrderStatus = useCallback((id: string, status: OrderStatus) => {
    try { setData(changeOrderStatus(data, id, status)); notify(`Статус заказа ${id}: ${status}`) }
    catch (cause) { notify(cause instanceof Error ? cause.message : 'Не удалось изменить статус.', 'error') }
  }, [data, notify])

  const deleteOrder = useCallback((order: Order) => {
    try {
      let next = data
      if (order.stockDeducted && order.status !== 'Доставлен' && order.status !== 'Отменён') next = changeOrderStatus(next, order.id, 'Отменён')
      next = { ...next, orders: next.orders.filter(item => item.id !== order.id) }
      next = { ...next, activities: [activity(next, `Удалён заказ ${order.id}`, formatMoney(order.total)), ...next.activities] }
      setData(next)
      notify(order.stockDeducted && order.status !== 'Доставлен' ? 'Заказ удалён, товар возвращён на склад' : 'Заказ удалён')
    } catch (cause) { notify(cause instanceof Error ? cause.message : 'Не удалось удалить заказ.', 'error') }
  }, [data, notify])

  const saveLead = useCallback((draft: LeadDraft, previous?: Lead) => {
    const existingCustomer = data.customers.find(customer => customer.id !== previous?.customerId && ((draft.contact.includes('@') && customer.email.toLowerCase() === draft.contact.toLowerCase()) || (!draft.contact.includes('@') && customer.phone.replace(/\D/g, '') === draft.contact.replace(/\D/g, ''))))
    const oldCustomer = previous ? data.customers.find(customer => customer.id === previous.customerId) : undefined
    const at = new Date().toISOString()
    const customer: Customer = existingCustomer || (oldCustomer
      ? { ...oldCustomer, name: draft.name.trim(), phone: draft.contact.includes('@') ? oldCustomer.phone : draft.contact.trim(), email: draft.contact.includes('@') ? draft.contact.trim() : oldCustomer.email }
      : { id: makeId('cus'), name: draft.name.trim(), phone: draft.contact.includes('@') ? '' : draft.contact.trim(), email: draft.contact.includes('@') ? draft.contact.trim() : '', city: '', createdAt: at, notes: '' })
    const isNewCustomer = !existingCustomer && !oldCustomer
    const lead: Lead = previous ? { ...previous, customerId: customer.id, source: draft.source, message: draft.message, status: draft.status } : { id: makeId('lead'), customerId: customer.id, source: draft.source, message: draft.message, status: draft.status, assignedTo: data.settings.managerName, createdAt: at }
    setData(current => ({ ...current, customers: isNewCustomer ? [customer, ...current.customers] : current.customers.map(item => item.id === customer.id ? customer : item), leads: previous ? current.leads.map(item => item.id === previous.id ? lead : item) : [lead, ...current.leads], activities: [activity(current, previous ? 'Обновлено обращение' : 'Добавлено новое обращение', `${customer.name} · ${draft.source}`, at), ...current.activities] }))
    notify(previous ? 'Обращение обновлено' : 'Обращение добавлено')
  }, [data, notify])

  const deleteLead = useCallback((lead: Lead) => { setData(current => ({ ...current, leads: current.leads.filter(item => item.id !== lead.id), activities: [activity(current, 'Удалено обращение', current.customers.find(customer => customer.id === lead.customerId)?.name || 'Клиент'), ...current.activities] })); notify('Обращение удалено') }, [notify])
  const updateLeadStatus = useCallback((lead: Lead, status: Lead['status']) => { setData(current => ({ ...current, leads: current.leads.map(item => item.id === lead.id ? { ...item, status } : item), activities: [activity(current, 'Обновлён статус обращения', `${current.customers.find(customer => customer.id === lead.customerId)?.name || 'Клиент'} · ${status}`), ...current.activities] })); notify(`Обращение переведено в «${status}»`) }, [notify])

  const updateInventory = useCallback((productId: string, quantity: number, reason: string) => { try { setData(changeProductStock(data, productId, quantity, reason)); notify('Остаток и журнал склада обновлены') } catch (cause) { notify(cause instanceof Error ? cause.message : 'Не удалось изменить остаток.', 'error') } }, [data, notify])

  const saveTask = useCallback((task: Task) => { const isNew = !task.id; const saved = { ...task, id: task.id || makeId('task') }; setData(current => ({ ...current, tasks: isNew ? [saved, ...current.tasks] : current.tasks.map(item => item.id === saved.id ? saved : item), activities: [activity(current, isNew ? 'Создана задача' : 'Обновлена задача', saved.title), ...current.activities] })); notify(isNew ? 'Задача создана' : 'Задача обновлена') }, [notify])
  const deleteTask = useCallback((task: Task) => { setData(current => ({ ...current, tasks: current.tasks.filter(item => item.id !== task.id), activities: [activity(current, 'Удалена задача', task.title), ...current.activities] })); notify('Задача удалена') }, [notify])
  const toggleTask = useCallback((task: Task) => { const status = task.status === 'Открыта' ? 'Выполнена' : 'Открыта'; setData(current => ({ ...current, tasks: current.tasks.map(item => item.id === task.id ? { ...item, status } : item), activities: [activity(current, status === 'Выполнена' ? 'Задача выполнена' : 'Задача возвращена в работу', task.title), ...current.activities] })); notify(status === 'Выполнена' ? 'Задача выполнена' : 'Задача открыта') }, [notify])
  const saveSettings = useCallback((settings: CRMSettings) => { setData(current => ({ ...current, settings })); notify('Настройки сохранены') }, [notify])
  const resetDemo = useCallback(() => { clearCRMData(); setData(createSeedData()) }, [])

  const quickOrder = useCallback(() => { setPage('Заказы'); setOrderCreateRequested(true) }, [])
  const markOrderCreateHandled = useCallback(() => setOrderCreateRequested(false), [])
  const topbarNotices = getTopbarNotices(data)

  const placeStoreOrder = useCallback((payload: StoreCheckout) => {
    const contact = payload.customer.email || payload.customer.phone
    const existing = data.customers.find(customer => contact && (customer.email.toLowerCase() === contact.toLowerCase() || customer.phone.replace(/\D/g, '') === contact.replace(/\D/g, '')))
    const at = new Date().toISOString()
    const customer: Customer = existing
      ? { ...existing, name: payload.customer.name, city: payload.customer.city || existing.city }
      : { ...payload.customer, id: makeId('cus'), createdAt: at, notes: '' }
    const order: Order = { id: nextOrderId(data.orders), customerId: customer.id, customerName: customer.name, status: 'Новый', items: payload.items, total: payload.total, createdAt: at, updatedAt: at, address: payload.address, comment: 'Заказ оформлен через витрину', stockDeducted: false }
    setData(current => ({ ...current, customers: existing ? current.customers.map(item => item.id === customer.id ? customer : item) : [customer, ...current.customers], orders: [order, ...current.orders], activities: [activity(current, `Новый заказ с витрины ${order.id}`, `${customer.name} · ${formatMoney(payload.total)}`, at), ...current.activities] }))
    notify(`Заказ ${order.id} добавлен в CRM`)
    return order.id
  }, [data, notify])

  if (page === 'Витрина') return <><Suspense fallback={<div className="page-loading">Загружаем витрину…</div>}><StorefrontPage products={data.products} onBackToCRM={() => navigate('Обзор')} onCheckout={placeStoreOrder} onNotify={notify}/></Suspense>{toast && <Toast key={toast.id} message={toast.text} type={toast.type} onClose={() => setToast(null)}/>}</>

  return <div className={`crm-app ${data.settings.compactTables ? 'compact-tables' : ''}`}>
    <AppSidebar page={page} onNavigate={navigate} mobileOpen={mobileMenu} onClose={() => setMobileMenu(false)} storeName={data.settings.storeName} managerName={data.settings.managerName}/>
    <main className="main-area"><AppTopbar page={page} query={query} setQuery={setQuery} onMenu={() => setMobileMenu(true)} onNavigate={navigate} managerName={data.settings.managerName} email={data.settings.email} notices={topbarNotices}/><div className="page-content">{storageWarning && <div className="storage-warning"><span>Не удалось сохранить изменения в браузере. Освободите место в хранилище и перезагрузите страницу.</span><button onClick={() => setStorageWarning(false)} aria-label="Закрыть">×</button></div>}
      <Suspense fallback={<div className="page-loading" role="status">Загружаем раздел…</div>}>
      {page === 'Обзор' && <DashboardPage data={data} onNavigate={navigate} onQuickOrder={quickOrder}/>}
      {page === 'Клиенты' && <CustomersPage data={data} query={query} onSave={saveCustomer} onDelete={deleteCustomer}/>}
      {page === 'Обращения' && <LeadsPage data={data} query={query} onSave={saveLead} onDelete={deleteLead} onStatus={updateLeadStatus}/>}
      {page === 'Заказы' && <OrdersPage data={data} query={query} onSave={saveOrder} onStatus={updateOrderStatus} onDelete={deleteOrder} createRequested={orderCreateRequested} onCreateHandled={markOrderCreateHandled}/>}
      {page === 'Товары' && <ProductsPage data={data} query={query} onSave={saveProduct} onDelete={deleteProduct}/>}
      {page === 'Склад' && <InventoryPage data={data} query={query} onAdjust={updateInventory}/>}
      {page === 'Аналитика' && <AnalyticsPage data={data}/>}
      {page === 'Задачи' && <TasksPage data={data} query={query} onSave={saveTask} onDelete={deleteTask} onToggle={toggleTask}/>}
      {page === 'Настройки' && <SettingsPage settings={data.settings} onSave={saveSettings} onReset={resetDemo} onNotify={notify}/>}
      </Suspense>
    </div></main>
    {toast && <Toast key={toast.id} message={toast.text} type={toast.type} onClose={() => setToast(null)}/>}
  </div>
}

export default App
