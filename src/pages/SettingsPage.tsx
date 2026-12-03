import { useEffect, useState, type FormEvent } from 'react'
import { Bell, Building2, Check, CircleHelp, RotateCcw, Save, UserRound } from 'lucide-react'
import type { CRMSettings } from '../data/types'
import { ConfirmDialog, FormField, PageHeader } from '../components/Ui'

export function SettingsPage({ settings, onSave, onReset, onNotify }: { settings: CRMSettings; onSave: (settings: CRMSettings) => void; onReset: () => void; onNotify: (message: string, type?: 'success' | 'error') => void }) {
  const [draft, setDraft] = useState(settings)
  const [resetConfirm, setResetConfirm] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => setDraft(settings), [settings])
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!draft.storeName.trim() || !draft.managerName.trim()) { setError('Название магазина и имя сотрудника обязательны.'); return }
    if (draft.email && !/^\S+@\S+\.\S+$/.test(draft.email)) { setError('Проверьте формат email.'); return }
    if (!Number.isInteger(draft.lowStockAt) || draft.lowStockAt < 0) { setError('Порог низкого остатка должен быть целым числом от нуля.'); return }
    onSave({ ...draft, storeName: draft.storeName.trim(), managerName: draft.managerName.trim(), email: draft.email.trim(), phone: draft.phone.trim() })
    setError('')
  }
  return <>
    <PageHeader eyebrow="ПРОСТРАНСТВО FORMA" title="Настройки" description="Профиль магазина, уведомления и поведение CRM." action={<button className="button-primary" type="submit" form="settings-form"><Save size={15}/> Сохранить изменения</button>}/>
    <form id="settings-form" className="settings-layout" onSubmit={save} noValidate><div className="settings-main"><section className="panel settings-card"><div className="settings-section-head"><span className="settings-icon"><Building2 size={18}/></span><div><h2>Магазин</h2><p>Контактная информация, которую видит команда.</p></div></div><div className="form-grid"><FormField label="Название магазина"><input required value={draft.storeName} onChange={event => setDraft({ ...draft, storeName: event.target.value })}/></FormField><FormField label="Рабочий email"><input type="email" value={draft.email} onChange={event => setDraft({ ...draft, email: event.target.value })}/></FormField><FormField label="Телефон"><input type="tel" value={draft.phone} onChange={event => setDraft({ ...draft, phone: event.target.value })}/></FormField><FormField label="Минимальный остаток"><input type="number" min="0" step="1" value={draft.lowStockAt} onChange={event => setDraft({ ...draft, lowStockAt: Number(event.target.value) })}/></FormField></div></section>
      <section className="panel settings-card"><div className="settings-section-head"><span className="settings-icon settings-icon-mint"><UserRound size={18}/></span><div><h2>Профиль</h2><p>Сотрудник, от имени которого ведутся записи.</p></div></div><div className="form-grid"><FormField label="Имя сотрудника"><input required value={draft.managerName} onChange={event => setDraft({ ...draft, managerName: event.target.value })}/></FormField><div className="settings-profile-preview"><span>{draft.managerName.split(/\s+/).map(part => part[0]).slice(0, 2).join('').toUpperCase()}</span><small>Администратор</small></div></div></section>
      <section className="panel settings-card"><div className="settings-section-head"><span className="settings-icon settings-icon-violet"><Bell size={18}/></span><div><h2>Уведомления и интерфейс</h2><p>Настройте, как CRM показывает важные события.</p></div></div><label className="toggle-setting"><span><strong>Уведомлять о низких остатках</strong><small>Показывать предупреждение, когда товар нужно пополнить.</small></span><input type="checkbox" checked={draft.notifications} onChange={event => setDraft({ ...draft, notifications: event.target.checked })}/></label><label className="toggle-setting"><span><strong>Компактные таблицы</strong><small>Уменьшить высоту строк, чтобы видеть больше данных.</small></span><input type="checkbox" checked={draft.compactTables} onChange={event => setDraft({ ...draft, compactTables: event.target.checked })}/></label></section>{error && <p className="form-error">{error}</p>}<div className="settings-form-actions"><button className="button-primary"><Check size={15}/> Сохранить настройки</button></div></div>
      <aside className="settings-aside"><section className="panel settings-help"><span><CircleHelp size={18}/></span><h3>Демо-режим</h3><p>Все клиенты, заказы и товары хранятся локально в этом браузере.</p><p>Для настоящей команды потребуется backend и общая база данных.</p></section><section className="panel settings-reset"><span><RotateCcw size={17}/></span><h3>Данные примера</h3><p>Вернуть демонстрационные данные FORMA. Текущие изменения будут заменены.</p><button type="button" className="button-secondary" onClick={() => setResetConfirm(true)}>Восстановить демо-данные</button></section></aside></form>
    {resetConfirm && <ConfirmDialog title="Восстановить демо-данные?" description="Все изменения в этом браузере заменятся исходными демонстрационными клиентами, заказами и товарами." confirmText="Восстановить данные" onCancel={() => setResetConfirm(false)} onConfirm={() => { onReset(); setResetConfirm(false); onNotify('Демонстрационные данные восстановлены') }}/>}
  </>
}
