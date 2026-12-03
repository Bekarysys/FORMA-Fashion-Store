import { useMemo } from 'react'
import type { Order } from '../data/types'
import { formatMoney } from '../data/format'

export function SalesChart({ orders, days = 30 }: { orders: Order[]; days?: number }) {
  const chart = useMemo(() => {
    const now = new Date()
    const points = Array.from({ length: 7 }, (_, index) => {
      const offset = Math.round((days - 1) * (6 - index) / 6)
      const from = new Date(now)
      from.setDate(now.getDate() - offset)
      from.setHours(0, 0, 0, 0)
      const to = new Date(from)
      to.setDate(from.getDate() + Math.ceil(days / 7))
      const total = orders.filter(order => order.status === 'Доставлен' && new Date(order.createdAt) >= from && new Date(order.createdAt) < to).reduce((sum, order) => sum + order.total, 0)
      return { date: from, total }
    })
    const max = Math.max(...points.map(point => point.total), 1)
    const coords = points.map((point, index) => ({ ...point, x: index * 100, y: 120 - point.total / max * 98 }))
    return { points: coords, max, total: points.reduce((sum, point) => sum + point.total, 0) }
  }, [orders, days])
  const path = chart.points.map((point, index) => `${index ? 'L' : 'M'}${point.x},${point.y}`).join(' ')
  const area = `${path} L600,130 L0,130 Z`
  return <div className="sales-chart"><div className="chart-axis"><span>{(chart.max / 1000).toFixed(0)} тыс. ₸</span><span>{(chart.max / 2000).toFixed(0)} тыс. ₸</span><span>0 ₸</span></div><svg viewBox="0 0 600 130" preserveAspectRatio="none" role="img" aria-label="График выручки по выбранному периоду"><defs><linearGradient id="salesGradient" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#3779ef" stopOpacity=".2"/><stop offset="1" stopColor="#3779ef" stopOpacity="0"/></linearGradient></defs><path className="sales-grid" d="M0 22H600 M0 70H600 M0 118H600"/><path d={area} fill="url(#salesGradient)"/><path d={path} className="sales-line"/>{chart.points.map((point, index) => <circle key={index} cx={point.x} cy={point.y} r="3.2" className="sales-point"><title>{point.date.toLocaleDateString('ru-RU')}: {formatMoney(point.total)}</title></circle>)}</svg><div className="chart-labels">{chart.points.map((point, index) => <span key={index}>{point.date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}</span>)}</div></div>
}
