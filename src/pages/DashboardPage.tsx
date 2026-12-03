import { ArrowDownRight, ArrowUpRight, Bell, CalendarDays, Check, Clock3, Package, ShoppingBag, Users, Wallet } from 'lucide-react'
import type { ReactNode } from 'react'
import type { CRMData, Page } from '../data/types'
import { formatMoney as money } from '../data/format'
import { PageHeader, StatusBadge } from '../components/Ui'
import { SalesChart } from '../components/SalesChart'

const recentColor = ['blue', 'mint', 'orange', 'violet', 'teal']

export function DashboardPage({ data, onNavigate, onQuickOrder }: { data: CRMData; onNavigate: (page: Page) => void; onQuickOrder: () => void }) {
  const paidOrders = data.orders.filter(order => order.status === 'Доставлен')
  const revenue = paidOrders.reduce((sum, order) => sum + order.total, 0)
  const activeOrders = data.orders.filter(order => !['Доставлен', 'Отменён'].includes(order.status))
  const conversion = data.leads.length ? Math.round(data.leads.filter(lead => lead.status === 'Заказ оформлен').length / data.leads.length * 100) : 0
  const stageStats = [
    { label: 'Новые', count: data.leads.filter(item => item.status === 'Новая').length, amount: 'Первый контакт' },
    { label: 'В работе', count: data.leads.filter(item => item.status === 'В работе').length, amount: 'Подбор образа' },
    { label: 'Заказ оформлен', count: data.leads.filter(item => item.status === 'Заказ оформлен').length, amount: 'Ожидает отправки' },
    { label: 'Закрыта', count: data.leads.filter(item => item.status === 'Закрыта').length, amount: 'Завершено' },
  ]
  const openTasks = data.tasks.filter(task => task.status === 'Открыта').slice(0, 4)
  const lowStock = data.products.filter(product => product.active && product.stock <= product.lowStockAt)

  return <>
    <PageHeader eyebrow={`${new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' }).toUpperCase()} · ВАШ МАГАЗИН`} title={`Доброе утро, ${data.settings.managerName.split(' ')[0]}`} description="Короткий обзор клиентов, коллекции и продаж за сегодня." action={<><button className="button-secondary" onClick={() => onNavigate('Аналитика')}><CalendarDays size={15}/> Аналитика <ArrowUpRight size={14}/></button><button className="button-primary" onClick={onQuickOrder}><ShoppingBag size={16}/> Новый заказ</button></>}/>
    <section className="stats-grid">
      <Metric title="Клиенты" value={data.customers.length.toLocaleString('ru-RU')} change="в базе" caption="все покупатели" tone="blue" icon={<Users size={18}/>} onClick={() => onNavigate('Клиенты')}/>
      <Metric title="Активные заказы" value={activeOrders.length.toLocaleString('ru-RU')} change="в работе" caption="не доставлены" tone="mint" icon={<ShoppingBag size={18}/>} onClick={() => onNavigate('Заказы')}/>
      <Metric title="Выручка" value={money(revenue)} change={`${paidOrders.length} доставлено`} caption="по завершённым заказам" tone="violet" icon={<Wallet size={18}/>} onClick={() => onNavigate('Аналитика')}/>
      <Metric title="Конверсия обращений" value={`${conversion}%`} change={`${data.leads.length} обращений`} caption="стали заказами" tone="aqua" icon={<ArrowUpRight size={19}/>} onClick={() => onNavigate('Обращения')}/>
    </section>

    <div className="dashboard-grid main-widgets">
      <section className="panel pipeline-panel"><PanelTitle title="Воронка обращений" subtitle="Путь покупателя от вопроса к покупке" action={<button className="link-button" onClick={() => onNavigate('Обращения')}>Все обращения <ArrowUpRight size={14}/></button>}/><div className="funnel-bar">{stageStats.map((stage, index) => <button className={`funnel-step step-${index}`} key={stage.label} onClick={() => onNavigate('Обращения')} aria-label={`Открыть этап: ${stage.label}`}><span/></button>)}</div><div className="funnel-grid">{stageStats.map(step => <button className="funnel-stage" key={step.label} onClick={() => onNavigate('Обращения')}><span>{step.label}</span><strong>{step.count}</strong><small>{step.amount}</small></button>)}</div><div className="pipeline-total"><span>Ожидают ответа</span><strong>{data.leads.filter(item => item.status === 'Новая').length} клиента</strong></div></section>
      <section className="panel activity-panel"><PanelTitle title="Последние события" subtitle="История команды" action={<span className="quiet-indicator"><i/> Обновлено</span>}/><div className="activity-list">{data.activities.slice(0, 5).map((activity, index) => <div className="activity-row" key={activity.id}><span className={`activity-icon ${recentColor[index % recentColor.length]}`}>{index === 0 ? <ShoppingBag size={15}/> : index === 1 ? <Users size={15}/> : <Check size={15}/>}</span><div className="activity-copy"><strong>{activity.title}</strong><small>{activity.detail}</small></div><time>{relativeTime(activity.createdAt)}</time></div>)}</div></section>
    </div>

    <div className="dashboard-grid lower-widgets">
      <section className="panel team-panel"><PanelTitle title="Остатки под контролем" subtitle="Товары, которым нужно внимание" action={<button className="link-button" onClick={() => onNavigate('Склад')}>Склад <ArrowUpRight size={14}/></button>}/>{lowStock.length ? lowStock.slice(0, 4).map(product => <div className="stock-summary-row" key={product.id}><img src={product.image} alt=""/><div><strong>{product.name}</strong><small>{product.sku}</small></div><StatusBadge tone={product.stock === 0 ? 'out-of-stock' : 'low-stock'}>{product.stock === 0 ? 'Нет в наличии' : `Осталось ${product.stock}`}</StatusBadge></div>) : <div className="positive-stock"><span><Check size={17}/></span>Все товары в достаточном количестве</div>}</section>
      <section className="panel chart-panel"><PanelTitle title="Продажи магазина" subtitle="Выручка по доставленным заказам" action={<button className="period-select" onClick={() => onNavigate('Аналитика')}>Последние 30 дней <ArrowUpRight size={13}/></button>}/><SalesChart orders={data.orders}/><div className="chart-bottom"><span>Выручка за период</span><strong>{money(revenue)}</strong><small><ArrowUpRight size={12}/> учитываются доставленные заказы</small></div></section>
    </div>

    <div className="dashboard-grid bottom-widgets">
      <section className="panel mini-panel"><PanelTitle title="Новые обращения" action={<button className="link-button" onClick={() => onNavigate('Обращения')}>Все обращения <ArrowUpRight size={14}/></button>}/><div className="mini-list">{data.leads.slice(0, 4).map(lead => { const customer = data.customers.find(item => item.id === lead.customerId); return <div className="mini-row" key={lead.id}><span className="avatar avatar-sky">{customer?.name.split(' ').map(part => part[0]).slice(0, 2).join('')}</span><div className="mini-main"><strong>{customer?.name ?? 'Клиент удалён'}</strong><small>{lead.message}</small></div><StatusBadge>{lead.status}</StatusBadge></div> })}</div></section>
      <section className="panel mini-panel followup-panel"><PanelTitle title="Ближайшие задачи" action={<button className="link-button" onClick={() => onNavigate('Задачи')}>Все задачи <ArrowUpRight size={14}/></button>}/><div className="followup-list">{openTasks.length ? openTasks.map(task => { const customer = data.customers.find(item => item.id === task.customerId); return <div className="followup-row" key={task.id}><div className="followup-date"><b>{new Date(task.dueAt).getDate()}</b><small>{new Date(task.dueAt).toLocaleDateString('ru-RU', { month: 'short' }).toUpperCase()}</small></div><div className="followup-copy"><strong>{task.title}</strong><small>{customer?.name ?? task.assignedTo}</small></div><span><Clock3 size={12}/>{new Date(task.dueAt).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}</span></div> }) : <p className="empty-inline">Нет открытых задач. Хороший день!</p>}</div></section>
      <section className="panel top-clients-panel"><PanelTitle title="Частые покупатели" action={<button className="link-button" onClick={() => onNavigate('Клиенты')}>Клиенты <ArrowUpRight size={14}/></button>}/><div className="top-client-list">{data.customers.slice(0, 3).map((customer, index) => <div className="top-client" key={customer.id}><span className={`avatar avatar-${['lavender', 'mint', 'peach'][index]}`}>{customer.name.split(' ').map(part => part[0]).slice(0, 2).join('')}</span><div><strong>{customer.name}</strong><small>{data.orders.filter(order => order.customerId === customer.id && order.status === 'Доставлен').length} покупок · {customer.city}</small></div><span>{index === 0 ? 'Покупатель' : 'Клиент'}</span></div>)}</div></section>
    </div>
  </>
}

function Metric({ title, value, change, caption, tone, icon, onClick }: { title: string; value: string; change: string; caption: string; tone: string; icon: ReactNode; onClick: () => void }) { return <button className="metric-card" onClick={onClick}><span className="metric-top"><span className={`metric-icon ${tone}`}>{icon}</span><ArrowUpRight className="metric-arrow" size={16}/></span><span className="metric-title">{title}</span><strong className="metric-value">{value}</strong><span className="metric-foot"><b>{change}</b><span>{caption}</span></span></button> }
function PanelTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) { return <div className="panel-title"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action}</div> }
function relativeTime(value: string) { const diff = Math.max(0, Date.now() - new Date(value).getTime()); const minutes = Math.floor(diff / 60000); if (minutes < 1) return 'сейчас'; if (minutes < 60) return `${minutes} мин`; const hours = Math.floor(minutes / 60); if (hours < 24) return `${hours} ч`; return `${Math.floor(hours / 24)} дн` }
