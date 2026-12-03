import { BarChart3, Boxes, ClipboardList, LayoutDashboard, MessageSquareText, Package, Settings, ShoppingBag, Store, Users, X } from 'lucide-react'
import type { Page } from '../data/types'

const mainItems: { page: Page; icon: typeof LayoutDashboard }[] = [
  { page: 'Обзор', icon: LayoutDashboard },
  { page: 'Клиенты', icon: Users },
  { page: 'Обращения', icon: MessageSquareText },
  { page: 'Заказы', icon: ShoppingBag },
  { page: 'Товары', icon: Package },
  { page: 'Склад', icon: Boxes },
  { page: 'Аналитика', icon: BarChart3 },
  { page: 'Задачи', icon: ClipboardList },
]

export function AppSidebar({ page, onNavigate, mobileOpen, onClose, storeName, managerName }: { page: Page; onNavigate: (page: Page) => void; mobileOpen: boolean; onClose: () => void; storeName: string; managerName: string }) {
  return <><aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
    <div className="brand"><div className="brand-mark"><span>f</span></div><div><strong>forma</strong><small>CRM</small></div><button className="sidebar-close" onClick={onClose} aria-label="Закрыть меню"><X size={19}/></button></div>
    <div className="workspace-switch"><div className="workspace-avatar">F</div><div><strong>{storeName}</strong><small>Fashion e-commerce</small></div></div>
    <div className="side-label">РАБОЧЕЕ ПРОСТРАНСТВО</div>
    <nav className="side-nav" aria-label="Основная навигация">{mainItems.map(({ page: item, icon: Icon }) => <button key={item} className={`side-link ${page === item ? 'active' : ''}`} onClick={() => { onNavigate(item); onClose() }} aria-current={page === item ? 'page' : undefined}><Icon size={18}/><span>{item}</span></button>)}</nav>
    <div className="side-label side-tools-label">МАГАЗИН</div><button className={`side-link ${page === 'Витрина' ? 'active' : ''}`} onClick={() => { onNavigate('Витрина'); onClose() }}><Store size={18}/><span>Открыть витрину</span></button>
    <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><span>✳</span></div><strong>FORMA Studio</strong><p>Ваш магазин, клиенты и продажи — в одном спокойном ритме.</p><button onClick={() => onNavigate('Настройки')}>Настройки магазина <span>↗</span></button></div><button className={`side-link settings-link ${page === 'Настройки' ? 'active' : ''}`} onClick={() => { onNavigate('Настройки'); onClose() }}><Settings size={18}/><span>Настройки</span></button><div className="user-profile"><span className="avatar avatar-photo">{managerName.split(/\s+/).map(part => part[0]).slice(0, 2).join('')}</span><div><strong>{managerName}</strong><small>Администратор</small></div><span className="profile-dots">•••</span></div></div>
  </aside>{mobileOpen && <button className="mobile-scrim" onClick={onClose} aria-label="Закрыть меню"/>}</>
}
