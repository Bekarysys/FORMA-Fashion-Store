import { useMemo, useState, type FormEvent } from 'react'
import { ArrowDownRight, ArrowUpRight, Boxes, Package, Pencil, Plus, RefreshCw, TriangleAlert } from 'lucide-react'
import type { CRMData, Product } from '../data/types'
import { formatMoney } from '../data/format'
import { ConfirmDialog, EmptyState, FormField, Modal, PageHeader, StatusBadge } from '../components/Ui'

export function InventoryPage({ data, query, onAdjust }: { data: CRMData; query: string; onAdjust: (productId: string, quantity: number, reason: string) => void }) {
  const [filter, setFilter] = useState('Все товары')
  const [selected, setSelected] = useState<Product | null>(null)
  const [quantity, setQuantity] = useState(0)
  const [reason, setReason] = useState('')
  const [otherReason, setOtherReason] = useState('')
  const [error, setError] = useState('')
  const [movement, setMovement] = useState<CRMData['inventoryMovements'][number] | null>(null)

  const products = useMemo(() => data.products.filter(product => {
    const matchesQuery = `${product.name} ${product.sku} ${product.category}`.toLowerCase().includes(query.toLowerCase())
    const matchesFilter = filter === 'Все товары' || (filter === 'Низкий остаток' && product.active && product.stock > 0 && product.stock <= product.lowStockAt) || (filter === 'Нет в наличии' && product.stock === 0)
    return matchesQuery && matchesFilter
  }).sort((a, b) => a.stock - b.stock), [data.products, query, filter])
  const lowCount = data.products.filter(product => product.active && product.stock <= product.lowStockAt).length
  const totalUnits = data.products.reduce((sum, product) => sum + product.stock, 0)
  const inventoryValue = data.products.reduce((sum, product) => sum + product.stock * product.price, 0)
  const openAdjustment = (product: Product) => { setSelected(product); setQuantity(product.stock); setReason(''); setOtherReason(''); setError('') }
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selected) return
    if (!Number.isInteger(quantity) || quantity < 0) { setError('Введите целое число от нуля и выше.'); return }
    const finalReason = reason === 'Другое' ? otherReason.trim() : reason.trim()
    if (!finalReason) { setError(reason === 'Другое' ? 'Уточните причину изменения остатка.' : 'Укажите причину изменения остатка.'); return }
    onAdjust(selected.id, quantity, reason === 'Другое' ? `Другое: ${finalReason}` : finalReason)
    setSelected(null)
  }

  return <>
    <PageHeader eyebrow="ОСТАТКИ И ПОСТАВКИ" title="Склад" description="Контроль наличия коллекции и история движений товаров." action={<button className="button-secondary" onClick={() => setFilter(filter === 'Все товары' ? 'Низкий остаток' : 'Все товары')}><RefreshCw size={15}/> {filter === 'Все товары' ? 'Показать дефицит' : 'Все остатки'}</button>}/>
    {lowCount > 0 && <div className="inventory-alert"><span><TriangleAlert size={17}/></span><div><strong>{lowCount} {plural(lowCount, 'товар', 'товара', 'товаров')} требуют пополнения</strong><small>Проверьте остатки и запланируйте поставку.</small></div><button onClick={() => setFilter('Низкий остаток')}>Посмотреть <ArrowUpRight size={14}/></button></div>}
    <div className="substats"><div><strong>{totalUnits}</strong><span>единиц на складе</span></div><div><strong>{lowCount}</strong><span>низкий остаток</span></div><div><strong>{data.products.filter(product => product.stock === 0).length}</strong><span>нет в наличии</span></div><div><strong>{formatMoney(inventoryValue)}</strong><span>стоимость остатков</span></div></div>
    <div className="inventory-grid"><section className="panel table-panel inventory-stock-panel"><div className="table-toolbar"><div className="table-heading"><h2>Остатки товаров</h2><span>{products.length} позиций</span></div><label className="select-filter"><select value={filter} onChange={event => setFilter(event.target.value)}><option>Все товары</option><option>Низкий остаток</option><option>Нет в наличии</option></select></label></div><div className="table-scroll"><table><thead><tr><th>ТОВАР</th><th>АРТИКУЛ</th><th>ОСТАТОК</th><th>СИГНАЛ</th><th>ИЗМЕНЁН</th><th/></tr></thead><tbody>{products.map(product => <tr key={product.id}><td><div className="product-person"><img src={product.image} alt=""/><div><strong>{product.name}</strong><small>{product.color}</small></div></div></td><td className="muted-cell">{product.sku}</td><td><strong>{product.stock} шт.</strong></td><td><StatusBadge tone={product.stock === 0 ? 'out-of-stock' : product.stock <= product.lowStockAt ? 'low-stock' : 'in-stock'}>{product.stock === 0 ? 'Нет в наличии' : product.stock <= product.lowStockAt ? 'Мало осталось' : 'Достаточно'}</StatusBadge></td><td className="muted-cell">{new Date(product.updatedAt).toLocaleDateString('ru-RU')}</td><td><button className="icon-button" onClick={() => openAdjustment(product)} aria-label={`Изменить остаток ${product.name}`}><Pencil size={15}/></button></td></tr>)}</tbody></table>{products.length === 0 && <EmptyState title="Товары не найдены" description="Для выбранного фильтра нет позиций."/>}</div></section>
    <section className="panel inventory-history"><div className="panel-title"><div><h2>История движений</h2><p>Последние изменения количества</p></div><span className="history-icon"><Boxes size={16}/></span></div><div className="movement-list">{data.inventoryMovements.slice(0, 8).map(item => <button className="movement-row" key={item.id} onClick={() => setMovement(item)}><span className={`movement-sign ${item.delta > 0 ? 'movement-in' : 'movement-out'}`}>{item.delta > 0 ? <ArrowDownRight size={15}/> : <ArrowUpRight size={15}/>}</span><span className="movement-copy"><strong>{item.productName}</strong><small>{item.reason}</small><time>{new Date(item.createdAt).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} · {item.actor}</time></span><b className={item.delta > 0 ? 'quantity-up' : 'quantity-down'}>{item.delta > 0 ? '+' : ''}{item.delta}</b></button>)}{data.inventoryMovements.length === 0 && <EmptyState title="История пока пустая" description="Изменения склада появятся здесь."/>}</div></section></div>
    {selected && <Modal title="Корректировка остатка" description={selected.name} onClose={() => setSelected(null)} footer={<><button className="button-secondary" onClick={() => setSelected(null)}>Отмена</button><button className="button-primary" form="stock-form">Сохранить остаток</button></>}><form id="stock-form" className="form-grid" onSubmit={save} noValidate><div className="stock-adjust-card span-two"><img src={selected.image} alt=""/><span><strong>{selected.name}</strong><small>Сейчас на складе: {selected.stock} шт.</small></span></div><FormField label="Новое количество, шт."><input type="number" min="0" step="1" value={quantity} onChange={event => setQuantity(Number(event.target.value))}/></FormField><div className="stock-change-preview"><small>Изменение</small><strong>{quantity - selected.stock > 0 ? '+' : ''}{quantity - selected.stock} шт.</strong></div><FormField label="Причина изменения"><select value={reason} onChange={event => setReason(event.target.value)}><option value="">Выберите причину</option><option>Поступление от поставщика</option><option>Инвентаризация</option><option>Брак или списание</option><option>Возврат клиента</option><option>Другое</option></select></FormField>{reason === 'Другое' && <FormField label="Комментарий"><input autoFocus value={otherReason} placeholder="Уточните причину" onChange={event => setOtherReason(event.target.value)}/></FormField>}{error && <p className="form-error span-two">{error}</p>}</form></Modal>}
    {movement && <Modal title={movement.productName} description="Детали изменения остатка" onClose={() => setMovement(null)}><div className="movement-detail"><strong className={movement.delta > 0 ? 'quantity-up' : 'quantity-down'}>{movement.delta > 0 ? '+' : ''}{movement.delta} шт.</strong><p>{movement.reason}</p><div><span>До изменения</span><b>{movement.before} шт.</b></div><div><span>После изменения</span><b>{movement.after} шт.</b></div><div><span>Дата</span><b>{new Date(movement.createdAt).toLocaleString('ru-RU')}</b></div><div><span>Сотрудник</span><b>{movement.actor}</b></div></div></Modal>}
  </>
}

function plural(count: number, one: string, few: string, many: string) { const mod10 = count % 10; const mod100 = count % 100; return mod10 === 1 && mod100 !== 11 ? one : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14) ? few : many }
