import { useState } from 'react'
import { Bell, ChevronDown, ChevronRight, CircleHelp, Menu, Search, X } from 'lucide-react'
import type { Page } from '../data/types'

export type TopbarNotice = { id: string; title: string; detail: string; time: string; page: Page }

export function AppTopbar({ page, query, setQuery, onMenu, onNavigate, managerName, email, notices }: {
  page: Page
  query: string
  setQuery: (value: string) => void
  onMenu: () => void
  onNavigate: (page: Page) => void
  managerName: string
  email: string
  notices: TopbarNotice[]
}) {
  const [open, setOpen] = useState<'notifications' | 'help' | 'account' | null>(null)
  const [read, setRead] = useState<string[]>([])
  const unread = notices.filter(notice => !read.includes(notice.id))
  const toggle = (name: typeof open) => setOpen(current => current === name ? null : name)

  return <header className="topbar"><button className="mobile-menu-button" onClick={onMenu} aria-label="Открыть меню"><Menu size={21}/></button><div className="breadcrumbs"><span>FORMA Studio</span><ChevronRight size={14}/><strong>{page}</strong></div><div className="top-actions"><label className="global-search"><Search size={16}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Поиск по CRM…" aria-label="Поиск по CRM"/>{query ? <button type="button" onClick={() => setQuery('')} aria-label="Очистить поиск"><X size={14}/></button> : <kbd>⌘ K</kbd>}</label>
    <div className="top-popover-wrap"><button className={`top-icon ${unread.length ? 'has-notification' : ''}`} onClick={() => toggle('notifications')} aria-label={`Уведомления${unread.length ? `, непрочитанных: ${unread.length}` : ''}`} aria-expanded={open === 'notifications'}><Bell size={18}/></button>{open === 'notifications' && <section className="top-popover notifications-popover"><div className="popover-heading"><div><strong>Уведомления</strong><span>{unread.length ? `${unread.length} новых` : 'Вы всё просмотрели'}</span></div>{unread.length > 0 && <button className="popover-link" onClick={() => setRead(notices.map(notice => notice.id))}>Прочитать все</button>}</div>{notices.length ? <div className="notice-list">{notices.map(notice => <button className={`notice-item ${read.includes(notice.id) ? 'notice-read' : ''}`} key={notice.id} onClick={() => { setRead(current => current.includes(notice.id) ? current : [...current, notice.id]); onNavigate(notice.page); setOpen(null) }}><span className="notice-dot"/><span className="notice-copy"><strong>{notice.title}</strong><span>{notice.detail}</span><small>{notice.time}</small></span></button>)}</div> : <p className="popover-empty">Пока нет новых событий.</p>}</section>}</div>
    <div className="top-popover-wrap"><button className="top-icon help-top" onClick={() => toggle('help')} aria-label="Справка" aria-expanded={open === 'help'}><CircleHelp size={18}/></button>{open === 'help' && <section className="top-popover help-popover"><div className="popover-heading"><div><strong>Справка по CRM</strong><span>Коротко о разделах</span></div></div><div className="help-list"><div><strong>Обзор</strong><span>Продажи, заказы и последние события магазина.</span></div><div><strong>Обращения и задачи</strong><span>Новые вопросы клиентов и планы команды.</span></div><div><strong>Товары и склад</strong><span>Каталог, остатки и поступления товаров.</span></div><div><strong>Уведомления</strong><span>Нажмите на колокольчик, чтобы открыть событие.</span></div></div><button className="popover-action" onClick={() => { onNavigate('Настройки'); setOpen(null) }}>Открыть настройки</button></section>}</div>
    <div className="top-popover-wrap"><button className="top-user" onClick={() => toggle('account')} aria-label="Аккаунт пользователя" aria-expanded={open === 'account'}><span className="avatar avatar-photo">{managerName.split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()}</span><ChevronDown size={14}/></button>{open === 'account' && <section className="top-popover account-popover"><div className="account-summary"><span className="avatar avatar-photo">{managerName.split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()}</span><div><strong>{managerName}</strong><span>{email || 'Email не указан'}</span></div></div><div className="account-store">Рабочее пространство<strong>FORMA Studio</strong></div><button className="popover-action" onClick={() => { onNavigate('Настройки'); setOpen(null) }}>Настройки профиля</button></section>}</div>
  </div></header>
}
