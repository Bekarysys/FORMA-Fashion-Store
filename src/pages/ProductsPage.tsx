import { useMemo, useState, type FormEvent } from 'react'
import { ImagePlus, Pencil, Plus, Trash2 } from 'lucide-react'
import type { CRMData, Product } from '../data/types'
import { formatMoney as money } from '../data/format'
import { optimizeProductImage } from '../data/image'
import { ConfirmDialog, EmptyState, FormField, Modal, PageHeader, StatusBadge } from '../components/Ui'

const blankProduct = (threshold: number): Product => ({ id: '', name: '', sku: '', category: 'Одежда', color: '', price: 1000, stock: 0, lowStockAt: threshold, image: '/images/optimized/hero-editorial.jpg', sizes: ['XS', 'S', 'M', 'L'], active: true, updatedAt: new Date().toISOString() })

export function ProductsPage({ data, query, onSave, onDelete }: { data: CRMData; query: string; onSave: (product: Product, previous?: Product) => void; onDelete: (product: Product) => void }) {
  const [category, setCategory] = useState('Все категории')
  const [availability, setAvailability] = useState('Все товары')
  const [sort, setSort] = useState('По умолчанию')
  const [editing, setEditing] = useState<Product | null>(null)
  const [confirming, setConfirming] = useState<Product | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')

  const categories = useMemo(() => ['Все категории', ...Array.from(new Set(data.products.map(product => product.category))).sort()], [data.products])
  const products = useMemo(() => data.products.filter(product => {
    const matches = `${product.name} ${product.sku} ${product.category} ${product.color}`.toLowerCase().includes(query.toLowerCase())
    const categoryMatches = category === 'Все категории' || product.category === category
    const availabilityMatches = availability === 'Все товары' || (availability === 'Низкий остаток' ? product.stock <= product.lowStockAt : availability === 'В наличии' ? product.stock > product.lowStockAt : !product.active)
    return matches && categoryMatches && availabilityMatches
  }).sort((a, b) => sort === 'Цена ↑' ? a.price - b.price : sort === 'Цена ↓' ? b.price - a.price : sort === 'Остаток ↑' ? a.stock - b.stock : a.name.localeCompare(b.name, 'ru')), [data.products, query, category, availability, sort])

  const startCreate = () => { setEditing(blankProduct(data.settings.lowStockAt)); setFile(null); setPreview(''); setError('') }
  const startEdit = (product: Product) => { setEditing({ ...product, sizes: [...product.sizes] }); setFile(null); setPreview(''); setError('') }
  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!editing) return
    if (editing.name.trim().length < 2) { setError('Введите название товара (не менее двух символов).'); return }
    if (!editing.sku.trim()) { setError('Укажите артикул товара.'); return }
    if (!editing.category.trim()) { setError('Укажите категорию товара.'); return }
    if (!editing.sizes.length || editing.sizes.some(size => !size.trim())) { setError('Добавьте хотя бы один размер или вариант товара.'); return }
    if (editing.price <= 0 || !Number.isFinite(editing.price)) { setError('Цена должна быть больше нуля.'); return }
    if (!Number.isInteger(editing.stock) || editing.stock < 0) { setError('Остаток должен быть целым числом не меньше нуля.'); return }
    if (data.products.some(product => product.id !== editing.id && product.sku.trim().toLowerCase() === editing.sku.trim().toLowerCase())) { setError('Артикул уже используется другим товаром.'); return }
    try {
      const image = file ? preview || await optimizeProductImage(file) : editing.image
      onSave({ ...editing, name: editing.name.trim(), sku: editing.sku.trim(), color: editing.color.trim(), sizes: editing.sizes.filter(Boolean), image, updatedAt: new Date().toISOString() }, data.products.find(product => product.id === editing.id))
      setEditing(null)
      setFile(null)
      setPreview('')
      setError('')
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Не удалось сохранить изображение.') }
  }

  return <>
    <PageHeader eyebrow="КОЛЛЕКЦИЯ И НАЛИЧИЕ" title="Товары" description="Каталог коллекции, цены и остатки магазина." action={<button className="button-primary" onClick={startCreate}><Plus size={16}/> Добавить товар</button>}/>
    <div className="substats"><div><strong>{data.products.length}</strong><span>товаров в каталоге</span></div><div><strong>{data.products.filter(product => product.active).length}</strong><span>опубликовано</span></div><div><strong>{data.products.filter(product => product.stock <= product.lowStockAt && product.active).length}</strong><span>нужно пополнить</span></div><div><strong>{money(data.products.reduce((sum, product) => sum + product.price * product.stock, 0))}</strong><span>стоимость остатков</span></div></div>
    <section className="panel products-panel"><div className="table-toolbar"><div className="table-heading"><h2>Коллекция</h2><span>{products.length} товаров</span></div><div className="table-controls"><label className="select-filter"><select value={category} onChange={event => setCategory(event.target.value)}>{categories.map(item => <option key={item}>{item}</option>)}</select></label><label className="select-filter"><select value={availability} onChange={event => setAvailability(event.target.value)}><option>Все товары</option><option>В наличии</option><option>Низкий остаток</option><option>Снято с продажи</option></select></label><label className="select-filter"><select value={sort} onChange={event => setSort(event.target.value)}><option>По умолчанию</option><option>По имени</option><option>Цена ↑</option><option>Цена ↓</option><option>Остаток ↑</option></select></label></div></div><div className="products-table-wrap"><table className="products-table"><thead><tr><th>ТОВАР</th><th>АРТИКУЛ</th><th>КАТЕГОРИЯ</th><th>ЦЕНА</th><th>ОСТАТОК</th><th>СТАТУС</th><th>ДЕЙСТВИЯ</th></tr></thead><tbody>{products.map(product => <tr key={product.id}><td><div className="product-person"><img src={product.image} alt={product.name} loading="lazy"/><div><strong>{product.name}</strong><small>{product.color} · {product.sizes.join(', ')}</small></div></div></td><td className="muted-cell">{product.sku}</td><td>{product.category}</td><td><strong>{money(product.price)}</strong></td><td><span className="stock-count">{product.stock} шт.</span></td><td><StatusBadge tone={!product.active ? 'inactive' : product.stock === 0 ? 'out-of-stock' : product.stock <= product.lowStockAt ? 'low-stock' : 'in-stock'}>{!product.active ? 'Снято с продажи' : product.stock === 0 ? 'Нет в наличии' : product.stock <= product.lowStockAt ? 'Мало осталось' : 'В наличии'}</StatusBadge></td><td><div className="row-actions"><button onClick={() => startEdit(product)} aria-label={`Изменить ${product.name}`}><Pencil size={15}/></button><button onClick={() => setConfirming(product)} aria-label={`Удалить ${product.name}`}><Trash2 size={15}/></button></div></td></tr>)}</tbody></table>{products.length === 0 && <EmptyState title="Товары не найдены" description="Измените фильтр или добавьте товар в каталог." action={<button className="button-primary" onClick={startCreate}><Plus size={15}/> Добавить товар</button>}/>}</div></section>
    {editing && <Modal title={editing.id ? 'Редактировать товар' : 'Новый товар'} description="Карточка товара для каталога и учёта остатков." onClose={() => setEditing(null)} wide footer={<><button className="button-secondary" onClick={() => setEditing(null)}>Отмена</button><button className="button-primary" form="product-form">Сохранить товар</button></>}><form id="product-form" className="form-grid" onSubmit={save} noValidate><div className="product-image-preview span-two"><img src={preview || editing.image} alt="Предпросмотр товара"/><label className="upload-image"><ImagePlus size={15}/>{file ? file.name : 'Изменить фото'}<input type="file" accept="image/*" onChange={event => { const next = event.target.files?.[0] || null; setFile(next); setPreview(''); setError(''); if (next) void optimizeProductImage(next).then(setPreview).catch(cause => setError(cause instanceof Error ? cause.message : 'Не удалось обработать изображение.')) }}/></label><span>Изображение автоматически уменьшается и сохраняется в WebP.</span></div><FormField label="Название"><input required autoFocus value={editing.name} onChange={event => setEditing({ ...editing, name: event.target.value })} placeholder="Пальто «Тихий город»"/></FormField><FormField label="Артикул"><input required value={editing.sku} onChange={event => setEditing({ ...editing, sku: event.target.value })} placeholder="FM-CT-041"/></FormField><FormField label="Категория"><select value={editing.category} onChange={event => setEditing({ ...editing, category: event.target.value })}>{['Одежда', 'Верхняя одежда', 'Аксессуары', 'Обувь'].map(item => <option key={item}>{item}</option>)}</select></FormField><FormField label="Цвет"><input value={editing.color} onChange={event => setEditing({ ...editing, color: event.target.value })} placeholder="Песочный"/></FormField><FormField label="Цена, ₸"><input type="number" min="1" step="1" required value={editing.price} onChange={event => setEditing({ ...editing, price: Number(event.target.value) })}/></FormField><FormField label="Остаток, шт."><input type="number" min="0" step="1" required value={editing.stock} onChange={event => setEditing({ ...editing, stock: Number(event.target.value) })}/></FormField><FormField label="Порог низкого остатка"><input type="number" min="0" step="1" value={editing.lowStockAt} onChange={event => setEditing({ ...editing, lowStockAt: Number(event.target.value) })}/></FormField><FormField label="Размеры через запятую"><input value={editing.sizes.join(', ')} onChange={event => setEditing({ ...editing, sizes: event.target.value.split(',').map(size => size.trim()) })} placeholder="XS, S, M, L"/></FormField><label className="toggle-field span-two"><span><strong>Товар опубликован</strong><small>Отображается в клиентской витрине</small></span><input type="checkbox" checked={editing.active} onChange={event => setEditing({ ...editing, active: event.target.checked })}/></label>{error && <p className="form-error span-two">{error}</p>}</form></Modal>}
    {confirming && <ConfirmDialog title="Удалить товар?" description={`${confirming.name} будет удалён из каталога. История заказов сохранит название и цену на момент покупки.`} onCancel={() => setConfirming(null)} onConfirm={() => { onDelete(confirming); setConfirming(null) }}/>}
  </>
}
