import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { ArrowRight, Check, ChevronDown, Heart, Minus, Plus, ShoppingBag, Truck, X } from 'lucide-react'
import type { Customer, OrderItem, Product } from '../data/types'
import { formatMoney as money } from '../data/format'
import { Modal, FormField, EmptyState } from '../components/Ui'

type CartLine = { productId: string; size: string; quantity: number }
type CheckoutPayload = { customer: Omit<Customer, 'id' | 'createdAt' | 'notes'>; address: string; items: OrderItem[]; total: number }
const CART_KEY = 'forma-store-cart-v1'

export function StorefrontPage({ products, onBackToCRM, onCheckout, onNotify }: { products: Product[]; onBackToCRM: () => void; onCheckout: (payload: CheckoutPayload) => string; onNotify: (message: string, type?: 'success' | 'error') => void }) {
  const [cart, setCart] = useState<CartLine[]>(() => { try { const saved: unknown = JSON.parse(localStorage.getItem(CART_KEY) || '[]'); return Array.isArray(saved) ? saved.filter((line): line is CartLine => typeof line?.productId === 'string' && typeof line?.size === 'string' && Number.isInteger(line?.quantity) && line.quantity > 0) : [] } catch { return [] } })
  const [category, setCategory] = useState('Все вещи')
  const [sort, setSort] = useState('Популярные')
  const [selected, setSelected] = useState<Product | null>(null)
  const [selectedSize, setSelectedSize] = useState('')
  const [favorites, setFavorites] = useState<string[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [form, setForm] = useState({ name: '', contact: '', address: '' })
  const [error, setError] = useState('')
  const [successOrder, setSuccessOrder] = useState('')

  useEffect(() => { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)) } catch { onNotify('Корзина не сохранилась в браузере.', 'error') } }, [cart])
  useEffect(() => { setCart(current => current.filter(line => products.some(product => product.id === line.productId))) }, [products])
  const categories = useMemo(() => ['Все вещи', ...Array.from(new Set(products.filter(product => product.active).map(product => product.category)))], [products])
  const visible = useMemo(() => products.filter(product => product.active && (category === 'Все вещи' || product.category === category)).sort((a, b) => sort === 'Сначала дешевле' ? a.price - b.price : sort === 'Сначала дороже' ? b.price - a.price : a.name.localeCompare(b.name, 'ru')), [products, category, sort])
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const total = cart.reduce((sum, line) => sum + (products.find(product => product.id === line.productId)?.price || 0) * line.quantity, 0)

  const addToCart = (product: Product, size: string) => {
    if (!size) { setError('Выберите размер.'); return }
    if (product.stock < 1) { onNotify('Товар временно закончился.', 'error'); return }
    setCart(current => { const found = current.find(line => line.productId === product.id && line.size === size); return found ? current.map(line => line === found ? { ...line, quantity: Math.min(product.stock, line.quantity + 1) } : line) : [...current, { productId: product.id, size, quantity: 1 }] })
    setSelected(null)
    setError('')
    onNotify('Добавлено в корзину')
  }
  const changeQuantity = (line: CartLine, step: number) => setCart(current => current.map(item => item.productId === line.productId && item.size === line.size ? { ...item, quantity: item.quantity + step } : item).filter(item => item.quantity > 0))
  const checkout = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (form.name.trim().length < 2) { setError('Введите имя покупателя.'); return }
    if (form.contact.includes('@') ? !/^\S+@\S+\.\S+$/.test(form.contact.trim()) : form.contact.replace(/\D/g, '').length < 10) { setError('Укажите корректный телефон или email для связи.'); return }
    if (!form.address.trim()) { setError('Укажите адрес доставки или пункт выдачи.'); return }
    if (cart.some(line => { const product = products.find(item => item.id === line.productId); return !product || line.quantity > product.stock })) { setError('Остаток товара изменился. Обновите корзину и попробуйте снова.'); return }
    const items = cart.map(line => { const product = products.find(item => item.id === line.productId)!; return { productId: product.id, productName: product.name, size: line.size, quantity: line.quantity, unitPrice: product.price } })
    const customer = { name: form.name.trim(), phone: form.contact.includes('@') ? '' : form.contact.trim(), email: form.contact.includes('@') ? form.contact.trim() : '', city: '', }
    const orderId = onCheckout({ customer, address: form.address.trim(), items, total })
    setCart([])
    setForm({ name: '', contact: '', address: '' })
    setCheckoutOpen(false)
    setCartOpen(false)
    setSuccessOrder(orderId)
    setError('')
  }

  return <div className="storefront"><header className="store-header"><button className="store-wordmark" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>FORMA<span>®</span></button><nav><a href="#shop">Коллекция</a><a href="#story">О бренде</a><a href="#contact">Контакты</a></nav><div className="store-header-actions"><button className="crm-return" onClick={onBackToCRM}>В CRM <ArrowRight size={14}/></button><button className="store-cart-button" onClick={() => setCartOpen(true)} aria-label="Открыть корзину"><ShoppingBag size={19}/><span>Корзина</span>{totalCount > 0 && <i>{totalCount}</i>}</button></div></header>
    <main><section className="store-hero"><img src="/images/optimized/hero-editorial.jpg" alt="Осенняя коллекция FORMA" fetchPriority="high"/><div className="store-hero-shade"/><div className="store-hero-copy"><span>КОЛЛЕКЦИЯ · ОСЕНЬ—ЗИМА</span><h1>Одежда,<br/>в которой <i>ты.</i></h1><p>Свободная от шума. Полная смысла.<br/>Вещи для настоящей жизни.</p><a className="store-hero-button" href="#shop">Смотреть коллекцию <ArrowRight size={16}/></a></div><div className="hero-index"><span>FORMA STUDIO</span><span>01 / 04</span></div></section>
      <section className="store-promise"><span><SparkleMark/>Лаконичный дизайн вне времени</span><span><Truck size={17}/>Доставка по всей России</span><span><Heart size={17}/>С любовью к деталям</span></section>
      <section id="shop" className="store-collection"><div className="store-section-title"><div><span>НАЙДИ СВОЁ</span><h2>Вещи с характером.<br/><i>На каждый день.</i></h2></div><p>Продуманные формы, приятные фактуры<br/>и внимание к каждой детали.</p></div><div className="store-filters"><div>{categories.map(item => <button key={item} className={category === item ? 'selected' : ''} onClick={() => setCategory(item)}>{item}</button>)}</div><label>Сортировать <select value={sort} onChange={event => setSort(event.target.value)}><option>Популярные</option><option>Сначала дешевле</option><option>Сначала дороже</option></select><ChevronDown size={14}/></label></div><div className="store-product-grid">{visible.map((product, index) => <article className="store-product" key={product.id} style={{ animationDelay: `${index * 40}ms` }}><button className="store-product-image" onClick={() => { setSelected(product); setSelectedSize(product.sizes[0] === 'One size' ? 'One size' : '') }}><img src={product.image} alt={product.name} loading="lazy"/><span className="store-badge">{product.stock === 0 ? 'Нет в наличии' : product.stock <= product.lowStockAt ? 'Мало осталось' : index === 0 ? 'Бестселлер' : index === 1 ? 'Новинка' : 'FORMA'}</span></button><button className={`favorite-button ${favorites.includes(product.id) ? 'favorited' : ''}`} onClick={() => setFavorites(items => items.includes(product.id) ? items.filter(id => id !== product.id) : [...items, product.id])} aria-label="Сохранить в избранное"><Heart size={17} fill={favorites.includes(product.id) ? 'currentColor' : 'none'}/></button><div className="store-product-copy"><div><h3>{product.name}</h3><span>{product.color} · {product.category}</span></div><strong>{money(product.price)}</strong></div></article>)}</div>{visible.length === 0 && <EmptyState title="В этой категории пока пусто" description="Выберите другую категорию, чтобы посмотреть коллекцию."/>}</section>
      <section className="store-story" id="story"><div className="store-story-image"><img src="/images/optimized/look-knit.jpg" alt="Фактура натурального трикотажа" loading="lazy"/><span>МЕДЛЕННАЯ МОДА<br/><small>БОЛЬШЕ СМЫСЛА, МЕНЬШЕ ШУМА</small></span></div><div><span className="store-overline">НЕ ПРОСТО ОДЕЖДА</span><h2>Гардероб,<br/>который <i>остаётся.</i></h2><p>FORMA — независимая марка о больших чувствах. Мы создаём вещи, которые хочется носить снова: честные ткани, точные силуэты и универсальность без скуки.</p><p>Не гонимся за сезонами. Вместо этого выбираем качество, заботу о людях и тот самый комфорт, в котором можно быть собой.</p><div className="store-story-numbers"><span><b>04</b>капсулы в год</span><span><b>100%</b>внимание к материалам</span><span><b>∞</b>способов быть собой</span></div></div></section>
      <section className="store-contact" id="contact"><span>БУДЕМ НА СВЯЗИ</span><h2>Поговорим о <i>твоём стиле?</i></h2><p>Поможем выбрать размер, собрать комплект или уточнить детали заказа.</p><p>Алматы · доставка по всему Казахстану</p><a href="mailto:hello@forma.kz">hello@forma.kz <ArrowRight size={15}/></a></section></main>
    <footer className="store-footer"><button className="store-wordmark" onClick={onBackToCRM}>FORMA<span>®</span></button><span>Вещи с характером для жизни без сценария.</span><span>© FORMA Studio, 2025</span></footer>

    {selected && <Modal title={selected.name} description={`${selected.category} · ${selected.color}`} onClose={() => { setSelected(null); setError('') }} wide><div className="store-product-modal"><img src={selected.image} alt={selected.name}/><div><span className="store-modal-stock">{selected.stock > 0 ? `В наличии · ${selected.stock} шт.` : 'Нет в наличии'}</span><strong className="store-modal-price">{money(selected.price)}</strong><div className="store-size-label">Размер <span>Подскажем в чате</span></div><div className="store-size-options">{selected.sizes.map(size => <button key={size} className={selectedSize === size ? 'selected' : ''} onClick={() => setSelectedSize(size)}>{size}</button>)}</div>{error && <p className="form-error">{error}</p>}<button className="store-add-button" disabled={selected.stock === 0} onClick={() => addToCart(selected, selectedSize)}>Добавить в корзину <ShoppingBag size={16}/></button><p className="store-delivery-note"><Truck size={15}/> Бесплатная доставка от 7 000 ₸</p><p className="store-modal-description">Мягкая фактура, продуманный силуэт и универсальность на каждый день. Создано с особым вниманием к деталям.</p></div></div></Modal>}
    {cartOpen && <Modal title="Корзина" description={totalCount ? `${totalCount} ${plural(totalCount)} в корзине` : 'Ваш выбор FORMA'} onClose={() => setCartOpen(false)} wide footer={cart.length > 0 && <><span className="cart-total-label">Итого<strong>{money(total)}</strong></span><button className="button-primary" onClick={() => setCheckoutOpen(true)}>Оформить заказ <ArrowRight size={15}/></button></>}>{cart.length ? <div className="cart-list">{cart.map(line => { const product = products.find(item => item.id === line.productId); if (!product) return null; return <div className="cart-line" key={`${line.productId}-${line.size}`}><img src={product.image} alt=""/><div><strong>{product.name}</strong><small>Размер {line.size} · {product.color}</small><div className="quantity-control"><button onClick={() => changeQuantity(line, -1)} aria-label="Уменьшить количество"><Minus size={13}/></button><span>{line.quantity}</span><button onClick={() => changeQuantity(line, 1)} disabled={line.quantity >= product.stock} aria-label="Увеличить количество"><Plus size={13}/></button><button className="remove-cart-line" onClick={() => setCart(current => current.filter(item => !(item.productId === line.productId && item.size === line.size)))} aria-label="Удалить из корзины"><X size={14}/></button></div></div><b>{money(product.price * line.quantity)}</b></div> })}<p className="free-delivery">{total >= 7000 ? 'Доставка за наш счёт ✳' : `Добавьте ещё ${money(7000 - total)} для бесплатной доставки`}</p></div> : <EmptyState title="Корзина пока пуста" description="Выберите вещь из коллекции и она появится здесь." action={<button className="button-primary" onClick={() => setCartOpen(false)}>Перейти к коллекции</button>}/>}</Modal>}
    {checkoutOpen && <Modal title="Оформление заказа" description="Мы свяжемся с вами, чтобы подтвердить детали." onClose={() => setCheckoutOpen(false)} footer={<><button className="button-secondary" onClick={() => setCheckoutOpen(false)}>Назад</button><button className="button-primary" form="store-checkout-form">Подтвердить заказ <ArrowRight size={15}/></button></>}><form id="store-checkout-form" className="form-grid" onSubmit={checkout} noValidate><FormField label="Имя"><input autoFocus required value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} placeholder="Как к вам обращаться"/></FormField><FormField label="Телефон или email"><input required value={form.contact} onChange={event => setForm({ ...form, contact: event.target.value })} placeholder="+7 (7__) ___-__-__"/></FormField><FormField label="Адрес доставки"><input required value={form.address} onChange={event => setForm({ ...form, address: event.target.value })} placeholder="Город, улица, дом или пункт выдачи"/></FormField><div className="checkout-sum"><span>Демо-заказ · оплата при подтверждении</span><strong>{money(total)}</strong></div>{error && <p className="form-error span-two">{error}</p>}</form></Modal>}
    {successOrder && <Modal title="Спасибо за заказ" description="Демо-заказ сохранён и появился в CRM." onClose={() => setSuccessOrder('')}><div className="success-order"><span><Check size={22}/></span><strong>{successOrder}</strong><p>Менеджер свяжется с вами для подтверждения заказа.</p><button className="button-primary" onClick={() => setSuccessOrder('')}>Продолжить покупки</button></div></Modal>}
  </div>
}

function SparkleMark() { return <span className="sparkle-mark">✳</span> }
function plural(count: number) { const mod10 = count % 10; const mod100 = count % 100; return mod10 === 1 && mod100 !== 11 ? 'вещь' : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14) ? 'вещи' : 'вещей' }
