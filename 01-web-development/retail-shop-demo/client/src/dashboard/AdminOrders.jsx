import React, { useEffect, useMemo, useRef, useState } from 'react'
import SearchRounded from '@mui/icons-material/SearchRounded'
import RefreshRounded from '@mui/icons-material/RefreshRounded'
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined'
import ExpandMoreRounded from '@mui/icons-material/ExpandMoreRounded'
import API from '../API'
import { priceLabel } from '../user/catalog'
import StaffShell from './StaffShell'
import './admin-orders.css'

const STATUSES = [
  { key: 'новый', tone: 'new' },
  { key: 'собирается', tone: 'packing' },
  { key: 'собран', tone: 'ready' },
  { key: 'выдан', tone: 'done' },
  { key: 'отменён', tone: 'closed' },
]
const normalize = value => String(value ?? '').normalize('NFC').toLocaleLowerCase('ru').replace(/ё/g, 'е')
const customerName = order => order.contact_name?.trim() ||
  [order.User?.first_name, order.User?.last_name].filter(Boolean).join(' ') || 'Без имени'
const currency = value => priceLabel(Number(value) || 0)
const localDate = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'medium', timeStyle: 'short' })

function orderDate (date) {
  const value = new Date(date)
  return date && !isNaN(value.getTime()) ? localDate.format(value) : 'Дата не указана'
}

export default function AdminOrders () {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [changeError, setChangeError] = useState('')
  const [message, setMessage] = useState('')
  const [filter, setFilter] = useState('')
  const [query, setQuery] = useState('')
  const [expanded, setExpanded] = useState(null)
  const [pending, setPending] = useState(null)
  const activeChange = useRef(false)
  const loadToken = useRef(0)

  const loadOrders = async () => {
    const token = ++loadToken.current
    setLoading(true)
    setLoadError('')
    try {
      const data = await API.getAdminOrders()
      if (token !== loadToken.current) return
      const items = Array.isArray(data?.orders) ? data.orders : []
      setOrders(items)
      setExpanded(previous => previous === null ? items[0]?.order_id ?? null : previous)
    } catch {
      if (token === loadToken.current) setLoadError('Не удалось загрузить заказы. Попробуйте обновить список.')
    } finally {
      if (token === loadToken.current) setLoading(false)
    }
  }

  useEffect(() => {
    loadOrders()
    return () => { loadToken.current++ }
  }, [])

  const counts = useMemo(() => orders.reduce((map, order) => {
    map.set(order.status, (map.get(order.status) || 0) + 1)
    return map
  }, new Map()), [orders])

  const visible = useMemo(() => {
    const terms = normalize(query.trim()).replace(/#/g, '').split(/\s+/).filter(Boolean)
    return orders.filter(order => {
      if (filter && order.status !== filter) return false
      const info = normalize([
        order.order_id, customerName(order), order.User?.email || '', order.contact_phone || '',
      ].join(' '))
      return terms.every(term => info.includes(term))
    })
  }, [orders, filter, query])

  const updateStatus = async (orderId, status) => {
    if (activeChange.current) return
    activeChange.current = true
    setPending(orderId)
    setChangeError('')
    setMessage('')
    try {
      const result = await API.updateOrderStatus(orderId, status)
      const confirmedStatus = result?.order?.status || status
      setOrders(items => items.map(order => order.order_id === orderId ? { ...order, status: confirmedStatus } : order))
      setMessage(`Заказ №${orderId}: статус «${confirmedStatus}» сохранён.`)
    } catch {
      setChangeError(`Не удалось подтвердить статус заказа №${orderId}. Обновите список перед повторной попыткой.`)
    } finally {
      activeChange.current = false
      setPending(null)
    }
  }

  return (
    <StaffShell active="orders" title="Заказы" subtitle="Находите заказы, проверяйте состав и обновляйте статус.">
      <section className="orders-workspace" aria-label="Управление заказами">
        <div className="orders-summary" aria-label="Сводка по заказам">
          <div><span>Всего заказов</span><strong>{loading && !orders.length ? '—' : orders.length}</strong></div>
          <div><span>Новые</span><strong>{loading && !orders.length ? '—' : counts.get('новый') || 0}</strong></div>
          <div><span>К выдаче</span><strong>{loading && !orders.length ? '—' : counts.get('собран') || 0}</strong></div>
        </div>

        <div className="orders-tools">
          <label className="orders-search">
            <SearchRounded aria-hidden="true" fontSize="small" />
            <input type="search" aria-label="Поиск заказов" placeholder="Номер заказа, имя или контакт"
              value={query} onChange={event => setQuery(event.target.value)} />
          </label>
          <button className="orders-refresh" type="button" disabled={loading || pending !== null} onClick={loadOrders}>
            <RefreshRounded aria-hidden="true" fontSize="small" />Обновить
          </button>
        </div>

        <div className="orders-filters" role="group" aria-label="Фильтр статусов">
          {[{ key: '' }, ...STATUSES].map(({ key }) => (
            <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}>
              <span>{key || 'Все'}</span><span className="orders-filter-count">{key ? counts.get(key) || 0 : orders.length}</span>
            </button>
          ))}
        </div>

        {loading && <p className="orders-banner" role="status">Загружаю заказы…</p>}
        {loadError && <p className="orders-banner orders-error" role="alert">{loadError}</p>}
        {changeError && <p className="orders-banner orders-error" role="alert">{changeError}</p>}
        {message && <p className="orders-banner orders-success" role="status">{message}</p>}
        <section aria-label="Список заказов" aria-busy={loading}>
          {!loading && !visible.length && !loadError && (
            <div className="orders-empty">
              <Inventory2Outlined aria-hidden="true" />
              <strong>{orders.length ? 'Заказы не найдены' : 'Пока нет заказов'}</strong>
              <p>{orders.length ? 'Попробуйте другой запрос или сбросьте фильтры.' : 'Новые заказы с витрины появятся здесь.'}</p>
              {!!orders.length && <button type="button" onClick={() => { setFilter(''); setQuery('') }}>Сбросить фильтры</button>}
            </div>
          )}
          <div className="orders-list">
            {visible.map(order => {
              const isOpen = expanded === order.order_id
              const tone = STATUSES.find(item => item.key === order.status)?.tone || 'closed'
              const itemRows = order.OrderItems || []
              const itemsId = `order-items-${order.order_id}`
              const titleId = `order-title-${order.order_id}`
              const isSaving = pending === order.order_id
              const name = customerName(order)
              return (
                <article className="orders-card" key={order.order_id} aria-labelledby={titleId}>
                  <div className="orders-row">
                    <div className="orders-main">
                      <div><h2 id={titleId}>Заказ №{order.order_id}</h2><span className={`orders-pill orders-tone-${tone}`}>{order.status}</span></div>
                      <time dateTime={order.createdAt}>{orderDate(order.createdAt)}</time>
                    </div>
                    <div className="orders-customer">
                      <strong>{name}</strong>
                      <span>{order.contact_phone || order.User?.email || 'Контакт не указан'}</span>
                    </div>
                    <div className="orders-total"><span>Сумма заказа</span><strong>{currency(order.total)}</strong></div>
                    <label className="orders-status">
                      <span>{isSaving ? 'Сохраняю…' : 'Изменить статус'}</span>
                      <select value={order.status || ''} aria-label={`Статус заказа №${order.order_id}`}
                        disabled={pending !== null || loading} onChange={event => updateStatus(order.order_id, event.target.value)}>
                        {!STATUSES.some(item => item.key === order.status) && <option value={order.status || ''} disabled>Не определён</option>}
                        {STATUSES.map(item => <option key={item.key} value={item.key}>{item.key}</option>)}
                      </select>
                    </label>
                    <button type="button" className="orders-toggle" aria-expanded={isOpen}
                      aria-controls={itemsId} aria-label={`Состав заказа №${order.order_id}`}
                      onClick={() => setExpanded(isOpen ? false : order.order_id)}>
                      <ExpandMoreRounded aria-hidden="true" />
                    </button>
                  </div>
                  <div className="orders-detail" id={itemsId} hidden={!isOpen}>
                    <h3>Состав заказа <span>· {itemRows.length} поз.</span></h3>
                    {!itemRows.length ? <p>Позиции не найдены.</p> : (
                      <ul>
                        {itemRows.map(item => (
                          <li key={item.order_item_id}>
                            <span>{item.Product?.name || `Товар №${item.product_id}`}</span>
                            <span>{item.quantity} × {currency(item.price)}</span>
                            <strong>{currency(item.quantity * item.price)}</strong>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      </section>
    </StaffShell>
  )
}
