import { useMemo, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Camera, Check, ChevronDown, Heart, Menu, Minus, Plus, ShoppingBag, Sparkles, Truck, X } from 'lucide-react'

const products = [
  { id: 1, name: 'Пальто «Тихий город»', category: 'Верхняя одежда', price: 24900, oldPrice: 29900, color: 'Песочный', sizes: ['XS', 'S', 'M', 'L'], image: 'hero-editorial.png', tag: 'Бестселлер' },
  { id: 2, name: 'Жакет свободного кроя', category: 'Одежда', price: 18900, color: 'Графит', sizes: ['XS', 'S', 'M', 'L'], image: 'look-blazer.png', tag: 'Новинка' },
  { id: 3, name: 'Сумка «На каждый день»', category: 'Аксессуары', price: 12900, color: 'Карамель', sizes: ['One size'], image: 'bag-caramel.png', tag: '' },
  { id: 4, name: 'Платье «Мягкий свет»', category: 'Одежда', price: 16900, color: 'Молочный', sizes: ['XS', 'S', 'M', 'L'], image: 'look-dress.png', tag: 'Мало осталось' },
  { id: 5, name: 'Трикотажный джемпер', category: 'Одежда', price: 11900, color: 'Шоколад', sizes: ['XS', 'S', 'M', 'L'], image: 'look-knit.png', tag: '' },
  { id: 6, name: 'Брюки прямого силуэта', category: 'Одежда', price: 13900, color: 'Глубокий хаки', sizes: ['XS', 'S', 'M', 'L'], image: 'look-blazer.png', tag: '' },
  { id: 7, name: 'Тренч «Длинная история»', category: 'Верхняя одежда', price: 27900, color: 'Тёплый беж', sizes: ['XS', 'S', 'M', 'L'], image: 'hero-editorial.png', tag: 'Новинка' },
  { id: 8, name: 'Минималистичный ремень', category: 'Аксессуары', price: 5900, color: 'Кофейный', sizes: ['One size'], image: 'bag-caramel.png', tag: '' },
]
const img = name => `/images/${name}`
const money = n => `${n.toLocaleString('ru-RU')} ₽`

function App() {
  const [filter, setFilter] = useState('Все вещи')
  const [sort, setSort] = useState('Сначала популярные')
  const [cart, setCart] = useState([])
  const [favorites, setFavorites] = useState([])
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [modal, setModal] = useState('')
  const [selected, setSelected] = useState(null)
  const [size, setSize] = useState('')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [orderDone, setOrderDone] = useState(false)
  const [step, setStep] = useState(1)
  const [customer, setCustomer] = useState({ name: '', phone: '', address: '' })
  const [notice, setNotice] = useState('')
  const [email, setEmail] = useState('')

  const shown = useMemo(() => {
    let list = products.filter(p => (filter === 'Все вещи' || p.category === filter) && (!favoritesOnly || favorites.includes(p.id)))
    if (sort === 'Сначала дешевле') list = [...list].sort((a, b) => a.price - b.price)
    if (sort === 'Сначала дороже') list = [...list].sort((a, b) => b.price - a.price)
    return list
  }, [filter, sort, favoritesOnly, favorites])
  const total = cart.reduce((sum, item) => sum + item.product.price * item.qty, 0)

  const openProduct = product => { setSelected(product); setSize(product.sizes[0] === 'One size' ? 'One size' : ''); setModal('product') }
  const addToCart = (product = selected, chosenSize = size) => {
    if (!product) return
    if (!chosenSize) { setNotice('Выберите размер'); setTimeout(() => setNotice(''), 2200); return }
    setCart(prev => {
      const found = prev.find(item => item.product.id === product.id && item.size === chosenSize)
      return found ? prev.map(item => item === found ? { ...item, qty: item.qty + 1 } : item) : [...prev, { product, size: chosenSize, qty: 1 }]
    })
    setModal(''); setNotice('Добавлено в корзину'); setTimeout(() => setNotice(''), 2200)
  }
  const changeQty = (id, chosenSize, delta) => setCart(prev => prev.map(item => item.product.id === id && item.size === chosenSize ? { ...item, qty: item.qty + delta } : item).filter(item => item.qty > 0))
  const toggleFavorite = id => setFavorites(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  const checkout = e => { e.preventDefault(); if (!customer.name || !customer.phone || !customer.address) return; setOrderDone(true); setStep(3) }
  const closeModal = () => { setModal(''); setOrderDone(false); setStep(1) }

  return <div className="site-shell">
    <div className="announcement">Новая коллекция уже здесь <span>·</span> Доставка по всей России от 7 000 ₽ бесплатно <ArrowRight size={13}/></div>
    <header className="header">
      <button className="icon-btn menu-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Открыть меню">{mobileMenu ? <X size={21}/> : <Menu size={21}/>}</button>
      <a href="#home" className="wordmark">FORMA<span>®</span></a>
      <nav className={`nav ${mobileMenu ? 'nav-open' : ''}`}>
        <a onClick={() => setMobileMenu(false)} href="#catalog">Каталог</a><a onClick={() => setMobileMenu(false)} href="#story">О нас</a><a onClick={() => setMobileMenu(false)} href="#reviews">Отзывы</a><a onClick={() => setMobileMenu(false)} href="#contacts">Контакты</a>
      </nav>
      <div className="header-actions"><button className="icon-btn favorite-head" onClick={() => { setFilter('Все вещи'); setFavoritesOnly(!favoritesOnly); document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' }); if (!favorites.length) { setNotice('Нажмите ♥ на карточке, чтобы сохранить вещь'); setTimeout(() => setNotice(''), 2200) } }} aria-label="Избранное"><Heart size={19} fill={favoritesOnly ? 'currentColor' : 'none'}/><span className="action-label">Избранное</span>{favorites.length > 0 && <i className="count">{favorites.length}</i>}</button><button className="icon-btn cart-head" onClick={() => setModal('cart')} aria-label="Корзина"><ShoppingBag size={19}/><span className="action-label">Корзина</span>{cart.length > 0 && <i className="count">{cart.reduce((a, b) => a + b.qty, 0)}</i>}</button></div>
    </header>

    <main>
      <section className="hero" id="home">
        <div className="hero-image" style={{ backgroundImage: `url(${img('hero-editorial.png')})` }}></div><div className="hero-wash"></div>
        <div className="hero-copy"><div className="eyebrow light"><span className="eyebrow-line"></span> ОСЕНЬ · ЗИМА 2025</div><h1>Одежда,<br/>в которой <i>ты.</i></h1><p>Собираем гардероб для настоящей жизни — свободный от шума, полный смысла.</p><a href="#catalog" className="button button-light">Смотреть коллекцию <ArrowRight size={16}/></a></div>
        <div className="hero-meta"><span>Капсула № 04 — «Ближе к себе»</span><span>01 / 04</span></div>
        <a href="#catalog" className="scroll-cue"><ArrowDown size={15}/> ЛИСТАЙТЕ НИЖЕ</a>
      </section>

      <section className="benefit-strip"><div><Sparkles size={17}/><span>Лаконичный дизайн вне времени</span></div><div><Truck size={18}/><span>Бесплатная доставка от 7 000 ₽</span></div><div><Check size={17}/><span>Бережно к коже и планете</span></div><div><Heart size={17}/><span>Создано в России с любовью</span></div></section>

      <section className="catalog-section section-pad" id="catalog"><div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line"></span> НАЙДИ СВОЁ</div><h2>Вещи с характером.<br/><i>На каждый день.</i></h2></div><p>Продуманные формы, приятные фактуры<br/>и внимание к каждой детали.</p></div>
        <div className="catalog-toolbar"><div className="filters">{['Все вещи', 'Одежда', 'Верхняя одежда', 'Аксессуары'].map(f => <button key={f} className={filter === f ? 'filter active' : 'filter'} onClick={() => setFilter(f)}>{f}</button>)}</div><label className="sort-select"><span>Сортировать:</span><select value={sort} onChange={e => setSort(e.target.value)}><option>Сначала популярные</option><option>Сначала дешевле</option><option>Сначала дороже</option></select><ChevronDown size={14}/></label></div>
        <div className="product-grid">{shown.map((p, i) => <article className="product-card" key={p.id} style={{ animationDelay: `${i * 45}ms` }}><div className="product-image-wrap" onClick={() => openProduct(p)}><img src={img(p.image, 850)} alt={p.name} loading="lazy"/>{p.tag && <span className="product-tag">{p.tag}</span>}<button className={`heart-btn ${favorites.includes(p.id) ? 'is-favorite' : ''}`} onClick={e => { e.stopPropagation(); toggleFavorite(p.id) }} aria-label="В избранное"><Heart size={18} fill={favorites.includes(p.id) ? 'currentColor' : 'none'}/></button><button className="quick-add" onClick={e => { e.stopPropagation(); openProduct(p) }}>Выбрать размер <ArrowUpRight size={15}/></button></div><div className="product-info" onClick={() => openProduct(p)}><div><h3>{p.name}</h3><span>{p.color} <i>·</i> {p.category}</span></div><strong>{money(p.price)}</strong></div></article>)}</div>
        <div className="catalog-bottom"><span>Показано {shown.length} из {products.length} моделей</span><button className="text-link" onClick={() => { setFilter('Все вещи'); document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' }) }}>Смотреть все <ArrowRight size={15}/></button></div>
      </section>

      <section className="story-section" id="story"><div className="story-photo"><img src={img('look-knit.png')} alt="Модель в одежде FORMA" loading="lazy"/><div className="photo-note">МЕДЛЕННАЯ МОДА<br/><span>БОЛЬШЕ СМЫСЛА, МЕНЬШЕ ШУМА</span></div></div><div className="story-copy"><div className="eyebrow"><span className="eyebrow-line"></span> НЕ ПРОСТО ОДЕЖДА</div><h2>Гардероб,<br/>который <i>остаётся.</i></h2><p>FORMA — маленькая независимая марка о больших чувствах. Мы делаем вещи, которые хочется носить снова: честные ткани, точные силуэты и универсальность без скуки.</p><p>Не гонимся за сезонами. Вместо этого выбираем качество, заботу о людях и тот самый комфорт, в котором можно быть собой.</p><a className="text-link" href="#contacts">Познакомиться с нами <ArrowRight size={15}/></a><div className="story-stat"><div><strong>04</strong><span>капсулы<br/>в год</span></div><div><strong>100%</strong><span>натуральные<br/>материалы</span></div><div><strong>∞</strong><span>способов<br/>быть собой</span></div></div></div></section>

      <section className="quote-section" id="reviews"><div className="eyebrow light"><span className="eyebrow-line"></span> НАМ ДОВЕРЯЮТ</div><h2>«Наконец-то вещи,<br/>которые <i>чувствуются моими.»</i></h2><div className="reviews-row"><article className="review-card"><div className="stars">★★★★★</div><p>«Пальто — любовь с первой примерки. Не хочется снимать даже дома. Качество ткани и пошива на высоте».</p><div className="review-author"><span className="avatar">А</span><div><strong>Анастасия К.</strong><span>Пальто «Тихий город» · 12 октября</span></div></div></article><article className="review-card"><div className="stars">★★★★★</div><p>«Очень нравится, как вещи сочетаются между собой. Собрала капсулу и теперь вообще не думаю, что надеть».</p><div className="review-author"><span className="avatar">М</span><div><strong>Мария В.</strong><span>Жакет и брюки · 3 ноября</span></div></div></article><article className="review-card"><div className="stars">★★★★★</div><p>«Тот случай, когда ожидания совпали с реальностью. Посадка идеальная, упаковка очень красивая».</p><div className="review-author"><span className="avatar">Е</span><div><strong>Елена Р.</strong><span>Платье «Мягкий свет» · 19 ноября</span></div></div></article></div><div className="review-disclaimer">Демонстрационные отзывы для знакомства с брендом</div></section>

      <section className="newsletter"><div><div className="eyebrow"><span className="eyebrow-line"></span> ПИСЬМА, КОТОРЫЕ ЖДУТ</div><h2>Чуть больше <i>FORMA</i><br/>в твоей почте.</h2></div><form className="subscribe-form" onSubmit={e => { e.preventDefault(); if (email.includes('@')) { setNotice('Вы подписаны! Будем на связи.'); setEmail(''); setTimeout(() => setNotice(''), 2500) } else setNotice('Введите корректный email') }}><div className="input-line"><input aria-label="Ваш email" placeholder="Ваш email" value={email} onChange={e => setEmail(e.target.value)}/><button type="submit" aria-label="Подписаться"><ArrowRight size={20}/></button></div><span>Только новинки, вдохновение и 10% на первый заказ.</span></form></section>
    </main>

    <footer className="footer" id="contacts"><div className="footer-main"><div className="footer-brand"><a href="#home" className="wordmark">FORMA<span>®</span></a><p>Вещи с характером<br/>для жизни без сценария.</p><div className="socials"><a href="https://instagram.com" aria-label="Instagram"><Camera size={17}/></a><a href="https://t.me" aria-label="Telegram">тг</a></div></div><div className="footer-col"><h4>ПОКУПАТЕЛЯМ</h4><a href="#catalog">Каталог</a><a href="#story">О бренде</a><a href="#reviews">Отзывы</a><button onClick={() => setModal('delivery')}>Доставка и возврат</button></div><div className="footer-col"><h4>МЫ НА СВЯЗИ</h4><a href="tel:+78005553535">8 800 555-35-35</a><a href="mailto:hello@forma.store">hello@forma.store</a><span>Ежедневно, 10:00–20:00</span><a href="https://wa.me/78005553535" className="whatsapp">Написать в WhatsApp <ArrowUpRight size={13}/></a></div><div className="footer-col"><h4>НАШ ШОУРУМ</h4><span>Москва, ул. Хлебозаводская, 4</span><span>м. Дмитровская</span><span>Пн–Вс, 11:00–21:00</span><button className="text-link" onClick={() => setNotice('Шоурум открыт ежедневно!')}>Построить маршрут <ArrowUpRight size={13}/></button></div></div><div className="footer-bottom"><span>© FORMA, 2025</span><span>Сделано с вниманием к деталям</span><a href="#home">Наверх ↑</a></div></footer>

    {notice && <div className="toast"><Check size={16}/>{notice}</div>}

    {modal && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) closeModal() }}><div className={`modal ${modal === 'cart' ? 'cart-modal' : ''}`}>
      <button className="modal-close" onClick={closeModal} aria-label="Закрыть"><X size={20}/></button>
      {modal === 'product' && selected && <div className="product-modal-content"><div className="modal-product-photo"><img src={img(selected.image, 1000)} alt={selected.name}/></div><div className="modal-product-details"><div className="eyebrow"><span className="eyebrow-line"></span> {selected.category.toUpperCase()}</div><h2>{selected.name}</h2><span className="modal-color">Цвет: {selected.color}</span><strong className="modal-price">{money(selected.price)}</strong><div className="size-label"><span>Выберите размер</span><button onClick={() => { setModal('sizeguide') }}>Таблица размеров</button></div><div className="size-options">{selected.sizes.map(s => <button key={s} className={size === s ? 'size-option selected' : 'size-option'} onClick={() => setSize(s)}>{s}</button>)}</div><button className="button button-dark full-button" onClick={() => addToCart()}>Добавить в корзину <ShoppingBag size={16}/></button><p className="modal-note"><Truck size={15}/> Бесплатная доставка от 7 000 ₽</p><p className="modal-description">Мягкая фактура, продуманный силуэт и универсальность на каждый день. Создано в нашей мастерской с особым вниманием к деталям.</p></div></div>}
      {modal === 'cart' && <div className="cart-content"><div className="eyebrow"><span className="eyebrow-line"></span> ВАШ ВЫБОР</div><h2>{orderDone ? 'Заказ принят!' : step === 1 ? 'Корзина' : 'Оформление'}</h2>{orderDone ? <div className="order-success"><div className="success-mark"><Check size={26}/></div><h3>Спасибо, {customer.name}!</h3><p>Заказ <b>№ F-2025-0418</b> принят. Мы позвоним вам для подтверждения и уточнения доставки.</p><div className="success-summary">{cart.map((item, i) => <div key={i}><span>{item.product.name} · {item.size} × {item.qty}</span><strong>{money(item.product.price * item.qty)}</strong></div>)}<div><span>Итого</span><strong>{money(total)}</strong></div></div><button className="button button-dark full-button" onClick={() => { closeModal(); setCart([]); document.getElementById('home')?.scrollIntoView({ behavior: 'smooth' }) }}>Вернуться к покупкам <ArrowRight size={16}/></button></div> : step === 1 ? <>{cart.length === 0 ? <div className="empty-cart"><ShoppingBag size={35}/><h3>Пока здесь пусто</h3><p>Пусть здесь окажется что-то особенное.</p><button className="button button-dark" onClick={closeModal}>Перейти в каталог <ArrowRight size={15}/></button></div> : <><div className="cart-items">{cart.map(item => <div className="cart-item" key={`${item.product.id}-${item.size}`}><img src={img(item.product.image, 200)} alt=""/><div className="cart-item-info"><strong>{item.product.name}</strong><span>Размер: {item.size} · {item.product.color}</span><div className="qty-controls"><button onClick={() => changeQty(item.product.id, item.size, -1)}><Minus size={13}/></button><span>{item.qty}</span><button onClick={() => changeQty(item.product.id, item.size, 1)}><Plus size={13}/></button></div></div><b>{money(item.product.price * item.qty)}</b></div>)}</div><div className="cart-total"><span>Итого</span><strong>{money(total)}</strong></div><span className="free-delivery-note">{total >= 7000 ? 'Доставка за наш счёт 🎉' : `Добавьте ещё ${money(7000 - total)} для бесплатной доставки`}</span><button className="button button-dark full-button" onClick={() => setStep(2)}>Оформить заказ <ArrowRight size={16}/></button></>}</> : <form className="checkout-form" onSubmit={checkout}><button type="button" className="back-link" onClick={() => setStep(1)}><ArrowLeft size={14}/> Вернуться в корзину</button><label>Ваше имя<input required value={customer.name} onChange={e => setCustomer({ ...customer, name: e.target.value })} placeholder="Как к вам обращаться"/></label><label>Номер телефона<input required type="tel" pattern="[+0-9()\- ]{10,}" value={customer.phone} onChange={e => setCustomer({ ...customer, phone: e.target.value })} placeholder="+7 (___) ___-__-__"/></label><label>Адрес доставки<input required value={customer.address} onChange={e => setCustomer({ ...customer, address: e.target.value })} placeholder="Город, улица, дом, квартира"/></label><div className="checkout-total"><span>К оплате при получении</span><strong>{money(total)}</strong></div><button className="button button-dark full-button" type="submit">Подтвердить заказ <ArrowRight size={16}/></button><p className="checkout-caption">Демо-оформление. Оплата на сайте не производится.</p></form>}</div>}
      {modal === 'sizeguide' && <div className="simple-modal"><div className="eyebrow"><span className="eyebrow-line"></span> ПОМОЖЕМ ВЫБРАТЬ</div><h2>Таблица размеров</h2><p>Ориентируйтесь на свои мерки — вещи имеют свободную посадку.</p><table><thead><tr><th>Размер</th><th>Обхват груди</th><th>Талия</th><th>Бёдра</th></tr></thead><tbody><tr><td>XS</td><td>80–84</td><td>60–64</td><td>86–90</td></tr><tr><td>S</td><td>84–88</td><td>64–68</td><td>90–94</td></tr><tr><td>M</td><td>88–94</td><td>68–74</td><td>94–100</td></tr><tr><td>L</td><td>94–100</td><td>74–80</td><td>100–106</td></tr></tbody></table><span className="table-units">Все значения указаны в сантиметрах</span><button className="button button-dark full-button" onClick={() => setModal('product')}>Понятно</button></div>}
      {modal === 'delivery' && <div className="simple-modal"><div className="eyebrow"><span className="eyebrow-line"></span> ЗАБОТА О ВАШЕМ ЗАКАЗЕ</div><h2>Доставка и возврат</h2><p>Доставляем по всей России курьером или в удобный пункт выдачи. Бесплатно при заказе от 7 000 ₽.</p><div className="delivery-item"><Truck size={19}/><div><strong>Курьер до двери</strong><span>2–5 дней · от 390 ₽</span></div></div><div className="delivery-item"><ShoppingBag size={19}/><div><strong>Пункт выдачи</strong><span>2–5 дней · от 250 ₽</span></div></div><p>Можно вернуть или обменять вещь в течение 14 дней после получения, если сохранён товарный вид. Просто напишите нам — поможем.</p><button className="button button-dark full-button" onClick={closeModal}>Всё понятно</button></div>}
    </div></div>}
  </div>
}

export default App
