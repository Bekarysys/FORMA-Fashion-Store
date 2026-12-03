import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { ArrowUpRight, Eye, FileDown, Filter, MapPin, Minus, MoreHorizontal, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import type { CRMData, Order, OrderItem, OrderStatus } from '../data/types'
import { formatMoney as money } from '../data/format'
import { Avatar, ConfirmDialog, EmptyState, FormField, Modal, PageHeader, SelectControl, StatusBadge } from '../components/Ui'

type OrderDraftLine = { productId: string; size: string; quantity: number }
export type OrderDraft = { id?: string; customerId: string; address: string; comment: string; items: OrderDraftLine[] }
const statuses: OrderStatus[] = ['Новый', 'Подтверждён', 'Собирается', 'Отправлен', 'Доставлен', 'Отменён']
const emptyDraft = (data: CRMData): OrderDraft => ({ customerId: '', address: '', comment: '', items: [{ productId: data.products.find(product => product.active)?.id || '', size: '', quantity: 1 }] })

export function OrdersPage({ data, query, onSave, onStatus, onDelete, createRequested = false, onCreateHandled = () => {} }: { data: CRMData; query: string; onSave: (draft: OrderDraft, current?: Order) => void; onStatus: (id: string, status: OrderStatus) => void; onDelete: (order: Order) => void; createRequested?: boolean; onCreateHandled?: () => void }) {
  const [statusFilter, setStatusFilter] = useState('Все статусы')
  const [sortBy, setSortBy] = useState('Сначала новые')
  const [editing, setEditing] = useState<OrderDraft | null>(null)
  const [detail, setDetail] = useState<Order | null>(null)
  const [confirming, setConfirming] = useState<Order | null>(null)
  const [error, setError] = useState('')

  useEffect(() => { if (createRequested) { setDetail(null); setEditing(emptyDraft(data)); setError(''); onCreateHandled() } }, [createRequested, data, onCreateHandled])

  const visibleOrders = useMemo(() => data.orders.filter(order => {
    const customer = data.customers.find(item => item.id === order.customerId)
    const haystack = `${order.id} ${customer?.name || order.customerName || ''} ${order.items.map(item => item.productName).join(' ')}`.toLowerCase()
    return haystack.includes(query.toLowerCase()) && (statusFilter === 'Все статусы' || order.status === statusFilter)
  }).sort((a, b) => sortBy === 'Сумма по возрастанию' ? a.total - b.total : sortBy === 'Сумма по убыванию' ? b.total - a.total : b.createdAt.localeCompare(a.createdAt)), [data.orders, data.customers, query, statusFilter, sortBy])

  const startEdit = (order: Order) => { setEditing({ id: order.id, customerId: order.customerId, address: order.address, comment: order.comment, items: order.items.map(line => ({ productId: line.productId, size: line.size, quantity: line.quantity })) }); setError('') }
  const addLine = () => editing && setEditing({ ...editing, items: [...editing.items, { productId: data.products.find(product => product.active)?.id || '', size: '', quantity: 1 }] })
  const changeLine = (index: number, patch: Partial<OrderDraftLine>) => editing && setEditing({ ...editing, items: editing.items.map((line, i) => i === index ? { ...line, ...patch } : line) })
  const removeLine = (index: number) => editing && setEditing({ ...editing, items: editing.items.length > 1 ? editing.items.filter((_, i) => i !== index) : editing.items })
  const subtotal = editing?.items.reduce((total, line) => total + (data.products.find(product => product.id === line.productId)?.price || 0) * line.quantity, 0) || 0

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!editing) return
    if (!editing.customerId) { setError('Выберите клиента для заказа.'); return }
    if (!editing.items.length || editing.items.some(line => !line.productId || !line.size || !Number.isInteger(line.quantity) || line.quantity < 1)) { setError('Выберите товар, размер и количество для каждой позиции.'); return }
    for (const line of editing.items) {
      const product = data.products.find(item => item.id === line.productId)
      if (!product) { setError('Выбранный товар отсутствует в каталоге.'); return }
      const oldQuantity = detail?.stockDeducted ? detail.items.filter(item => item.productId === product.id).reduce((sum, item) => sum + item.quantity, 0) : 0
      if (!detail?.stockDeducted && line.quantity > product.stock) { setError(`На складе «${product.name}» только ${product.stock} шт.`); return }
      if (detail?.stockDeducted && product.stock + oldQuantity < line.quantity) { setError(`Недостаточно остатка для изменения заказа «${product.name}».`); return }
    }
    onSave(editing, detail || undefined)
    setEditing(null)
    setDetail(null)
    setError('')
  }

  const create = () => { setDetail(null); setEditing(emptyDraft(data)); setError('') }
  const productSelect = (line: OrderDraftLine, index: number) => <div className="order-line" key={index}><FormField label={`Товар ${index + 1}`}><select value={line.productId} disabled={Boolean(detail?.stockDeducted)} onChange={event => { const product = data.products.find(item => item.id === event.target.value); changeLine(index, { productId: event.target.value, size: product?.sizes[0] || '' }) }}><option value="">Выберите товар</option>{data.products.filter(product => product.active || line.productId === product.id).map(product => <option value={product.id} key={product.id}>{product.name} · {money(product.price)}</option>)}</select></FormField><FormField label="Размер"><select value={line.size} disabled={Boolean(detail?.stockDeducted)} onChange={event => changeLine(index, { size: event.target.value })}><option value="">Выберите</option>{(data.products.find(item => item.id === line.productId)?.sizes || []).map(size => <option key={size}>{size}</option>)}</select></FormField><FormField label="Кол-во"><input type="number" min="1" step="1" value={line.quantity} disabled={Boolean(detail?.stockDeducted)} onChange={event => changeLine(index, { quantity: Number(event.target.value) })}/></FormField><button type="button" className="icon-danger" disabled={Boolean(detail?.stockDeducted) || editing!.items.length === 1} onClick={() => removeLine(index)} aria-label="Удалить позицию"><Minus size={15}/></button></div>

  return <>
    <PageHeader eyebrow="ПРОДАЖИ И ДОСТАВКА" title="Заказы" description="От подтверждения покупки до получения посылки." action={<><button className="button-secondary" onClick={() => window.print()}><FileDown size={15}/> Скачать список</button><button className="button-primary" onClick={create}><Plus size={16}/> Создать заказ</button></>}/>
    <div className="substats"><div><strong>{data.orders.length}</strong><span>всего заказов</span></div><div><strong>{data.orders.filter(order => ['Новый', 'Подтверждён'].includes(order.status)).length}</strong><span>ожидают подтверждения</span></div><div><strong>{data.orders.filter(order => order.status === 'Собирается').length}</strong><span>собираются</span></div><div><strong>{money(data.orders.filter(order => order.status === 'Доставлен').reduce((sum, order) => sum + order.total, 0))}</strong><span>выручка доставленных заказов</span></div></div>
    <section className="panel table-panel"><div className="table-toolbar"><div className="table-heading"><h2>Все заказы</h2><span>{visibleOrders.length} записей</span></div><div className="table-controls"><label className="select-filter"><Filter size={14}/><select value={statusFilter} onChange={event => setStatusFilter(event.target.value)}><option>Все статусы</option>{statuses.map(status => <option key={status}>{status}</option>)}</select></label><label className="select-filter"><select value={sortBy} onChange={event => setSortBy(event.target.value)}><option>Сначала новые</option><option>Сумма по возрастанию</option><option>Сумма по убыванию</option></select></label></div></div><div className="table-scroll"><table><thead><tr><th>ЗАКАЗ</th><th>ПОКУПАТЕЛЬ</th><th>СОСТАВ ЗАКАЗА</th><th>ДАТА</th><th>СУММА</th><th>СТАТУС</th><th>ДЕЙСТВИЯ</th></tr></thead><tbody>{visibleOrders.map(order => { const customer = data.customers.find(item => item.id === order.customerId); return <tr key={order.id}><td><strong className="order-id">{order.id}</strong></td><td><div className="person-cell"><Avatar name={customer?.name || order.customerName || 'Клиент'}/><strong>{customer?.name || order.customerName || 'Клиент удалён'}</strong></div></td><td><span className="product-cell">{order.items.map(item => `${item.productName} · ${item.size} × ${item.quantity}`).join(', ')}</span></td><td className="muted-cell">{new Date(order.createdAt).toLocaleDateString('ru-RU')}</td><td><strong>{money(order.total)}</strong></td><td><SelectControl label={`Статус заказа ${order.id}`} className="table-status-select" value={order.status} options={statuses} onChange={value => onStatus(order.id, value as OrderStatus)}/></td><td><div className="row-actions"><button onClick={() => setDetail(order)} aria-label="Подробнее"><Eye size={15}/></button><button onClick={() => { setDetail(order); startEdit(order) }} aria-label="Редактировать"><PencilIcon/></button><button onClick={() => setConfirming(order)} aria-label="Удалить"><Trash2 size={15}/></button></div></td></tr> })}</tbody></table>{visibleOrders.length === 0 && <EmptyState title="Заказы не найдены" description="Измените запрос или создайте первый заказ." action={<button className="button-primary" onClick={create}><Plus size={15}/> Создать заказ</button>}/>}</div><div className="table-footer">Показано {visibleOrders.length} заказов <span>Статус сборки резервирует товар на складе</span></div></section>

    {editing && <Modal title={editing.id ? `Изменить ${editing.id}` : 'Новый заказ'} description="Состав заказа и данные доставки." onClose={() => { setEditing(null); setDetail(null) }} wide footer={<><button className="button-secondary" onClick={() => { setEditing(null); setDetail(null) }}>Отмена</button><button className="button-primary" form="order-form">Сохранить · {money(subtotal)}</button></>}><form id="order-form" className="form-grid" onSubmit={save} noValidate><FormField label="Клиент"><select required value={editing.customerId} onChange={event => setEditing({ ...editing, customerId: event.target.value })}><option value="">Выберите клиента</option>{data.customers.map(customer => <option key={customer.id} value={customer.id}>{customer.name} · {customer.phone || customer.email}</option>)}</select></FormField><FormField label="Адрес доставки"><input value={editing.address} onChange={event => setEditing({ ...editing, address: event.target.value })} placeholder="Город, улица, дом"/></FormField><div className="form-divider span-two"><strong>Состав заказа</strong>{detail?.stockDeducted && <small>Заказ уже собран. Состав и количество заблокированы, чтобы сохранить остатки склада.</small>}</div><div className="order-lines span-two">{editing.items.map(productSelect)}</div>{!detail?.stockDeducted && <button type="button" className="add-line-button span-two" onClick={addLine}><Plus size={14}/> Добавить товар</button>}<FormField label="Комментарий"><textarea className="span-two" rows={3} value={editing.comment} onChange={event => setEditing({ ...editing, comment: event.target.value })} placeholder="Пожелания к упаковке или доставке"/></FormField>{error && <p className="form-error span-two">{error}</p>}</form></Modal>}
    {detail && !editing && <Modal title={`Заказ ${detail.id}`} description="Информация о покупке и доставке." onClose={() => setDetail(null)} wide footer={<><button className="button-secondary" onClick={() => setDetail(null)}>Закрыть</button><button className="button-primary" onClick={() => startEdit(detail)}><PencilIcon/> Изменить заказ</button></>}><OrderDetails order={detail} data={data}/></Modal>}
    {confirming && <ConfirmDialog title="Удалить заказ?" description={`Заказ ${confirming.id} на сумму ${money(confirming.total)} будет удалён. Если товар зарезервирован, остаток вернётся на склад.`} onCancel={() => setConfirming(null)} onConfirm={() => { onDelete(confirming); setConfirming(null) }}/>}
  </>
}

function OrderDetails({ order, data }: { order: Order; data: CRMData }) { const customer = data.customers.find(item => item.id === order.customerId); return <div className="order-detail"><div className="order-detail-overview"><div><small>ПОКУПАТЕЛЬ</small><strong>{customer?.name || order.customerName || 'Клиент удалён'}</strong><span>{customer?.phone || customer?.email || 'Контакты не указаны'}</span></div><div><small>СТАТУС</small><StatusBadge>{order.status}</StatusBadge></div><div><small>ДАТА СОЗДАНИЯ</small><strong>{new Date(order.createdAt).toLocaleString('ru-RU')}</strong></div></div><h3>Товары в заказе</h3><div className="detail-lines">{order.items.map((item, index) => <div key={`${item.productId}-${index}`}><img src={data.products.find(product => product.id === item.productId)?.image || '/images/optimized/hero-editorial.jpg'} alt=""/><span><b>{item.productName}</b><small>Размер {item.size} · {item.quantity} шт.</small></span><strong>{money(item.unitPrice * item.quantity)}</strong></div>)}</div><div className="order-detail-total"><span>Итого</span><strong>{money(order.total)}</strong></div><div className="profile-contact-grid"><span><MapPin size={14}/>{order.address || 'Адрес не указан'}</span>{order.comment && <span>{order.comment}</span>}</div></div> }
function PencilIcon() { return <span className="tiny-pencil">✎</span> }
