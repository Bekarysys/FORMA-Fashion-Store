import { useMemo, useState, type ReactNode } from 'react'
import { ArrowDownRight, ArrowUpRight, BarChart3, ShoppingBag, Users, Wallet } from 'lucide-react'
import type { CRMData } from '../data/types'
import { formatMoney as money } from '../data/format'
import { PageHeader, StatusBadge } from '../components/Ui'
import { SalesChart } from '../components/SalesChart'


export function AnalyticsPage({ data }: { data: CRMData }) {
  const [period, setPeriod] = useState(30)
  const start = useMemo(() => Date.now() - period * 86_400_000, [period])
  const currentOrders = data.orders.filter(order => order.status === 'Доставлен' && new Date(order.createdAt).getTime() >= start)
  const currentLeads = data.leads.filter(lead => new Date(lead.createdAt).getTime() >= start)
  const revenue = currentOrders.reduce((sum, order) => sum + order.total, 0)
  const averageCheck = currentOrders.length ? Math.round(revenue / currentOrders.length) : 0
  const conversion = currentLeads.length ? Math.round(currentLeads.filter(lead => lead.status === 'Заказ оформлен').length / currentLeads.length * 100) : 0
  const popular = useMemo(() => {
    const totals = new Map<string, { name: string; quantity: number; revenue: number }>()
    currentOrders.forEach(order => order.items.forEach(item => {
      const existing = totals.get(item.productId) || { name: item.productName, quantity: 0, revenue: 0 }
      existing.quantity += item.quantity
      existing.revenue += item.unitPrice * item.quantity
      totals.set(item.productId, existing)
    }))
    return [...totals.values()].sort((a, b) => b.quantity - a.quantity).slice(0, 5)
  }, [currentOrders])
  const sourceStats = useMemo(() => [...new Set(data.leads.map(lead => lead.source))].map(source => {
    const leads = currentLeads.filter(lead => lead.source === source)
    const converted = leads.filter(lead => lead.status === 'Заказ оформлен').length
    return { source, leads: leads.length, converted, rate: leads.length ? Math.round(converted / leads.length * 100) : 0 }
  }).sort((a, b) => b.leads - a.leads), [data.leads, currentLeads])
  const periods = [{ label: '7 дней', days: 7 }, { label: '30 дней', days: 30 }, { label: '90 дней', days: 90 }]

  return <>
    <PageHeader eyebrow="ДАННЫЕ ДЛЯ РЕШЕНИЙ" title="Аналитика" description="Продажи, популярные товары и каналы обращений." action={<div className="period-tabs">{periods.map(item => <button key={item.days} className={period === item.days ? 'selected' : ''} onClick={() => setPeriod(item.days)}>{item.label}</button>)}</div>}/>
    <section className="stats-grid analytics-stats"><Metric title="Выручка" value={money(revenue)} caption={`${period} дней · доставленные заказы`} icon={<Wallet size={18}/>} tone="blue"/><Metric title="Заказы" value={currentOrders.length.toString()} caption="успешно доставлены" icon={<ShoppingBag size={18}/>} tone="mint"/><Metric title="Средний чек" value={money(averageCheck)} caption="на один заказ" icon={<BarChart3 size={18}/>} tone="violet"/><Metric title="Конверсия" value={`${conversion}%`} caption={`${currentLeads.length} обращений за период`} icon={<Users size={18}/>} tone="aqua"/></section>
    <div className="analytics-grid"><section className="panel analytics-chart-panel"><div className="panel-title"><div><h2>Динамика выручки</h2><p>По доставленным заказам за последние {period} дней</p></div><div className="chart-legend"><i/> Выручка</div></div><SalesChart orders={data.orders} days={period}/><div className="chart-summary"><span>Всего за период<strong>{money(revenue)}</strong></span><span>Заказов<strong>{currentOrders.length}</strong></span><span>Средний чек<strong>{money(averageCheck)}</strong></span></div></section>
      <section className="panel popular-panel"><div className="panel-title"><div><h2>Популярные товары</h2><p>По количеству проданных единиц</p></div><span className="history-icon"><ShoppingBag size={16}/></span></div>{popular.length ? <div className="popular-list">{popular.map((item, index) => { const product = data.products.find(p => p.name === item.name); const share = Math.max(12, Math.round(item.quantity / Math.max(popular[0].quantity, 1) * 100)); return <div className="popular-row" key={item.name}><span className="popular-rank">0{index + 1}</span>{product?.image && <img src={product.image} alt=""/>}<div className="popular-product"><strong>{item.name}</strong><div className="progress"><span style={{ width: `${share}%` }}/></div></div><span className="popular-quantity">{item.quantity} шт.<small>{money(item.revenue)}</small></span></div> })}</div> : <div className="empty-inline">За выбранный период доставленных заказов нет.</div>}</section></div>
    <section className="panel source-panel"><div className="panel-title"><div><h2>Источники обращений</h2><p>Какие каналы приводят покупателей</p></div><span className="history-icon"><Users size={16}/></span></div><div className="table-scroll"><table><thead><tr><th>КАНАЛ</th><th>ОБРАЩЕНИЯ</th><th>СТАЛИ ЗАКАЗОМ</th><th>КОНВЕРСИЯ</th><th>ЭФФЕКТИВНОСТЬ</th></tr></thead><tbody>{sourceStats.map(stat => <tr key={stat.source}><td><strong>{stat.source}</strong></td><td>{stat.leads}</td><td>{stat.converted}</td><td><StatusBadge tone="in-stock">{stat.rate}%</StatusBadge></td><td><div className="analytics-progress"><span style={{ width: `${stat.rate}%` }}/></div></td></tr>)}</tbody></table>{sourceStats.length === 0 && <div className="empty-inline">Данные появятся, когда появятся обращения.</div>}</div></section>
  </>
}

function Metric({ title, value, caption, tone, icon }: { title: string; value: string; caption: string; tone: string; icon: ReactNode }) { return <article className="metric-card static-metric"><span className="metric-top"><span className={`metric-icon ${tone}`}>{icon}</span><ArrowUpRight className="metric-arrow" size={16}/></span><span className="metric-title">{title}</span><strong className="metric-value">{value}</strong><span className="metric-foot"><b>{title === 'Выручка' ? <ArrowUpRight size={12}/> : ''}За период</b><span>{caption}</span></span></article> }
