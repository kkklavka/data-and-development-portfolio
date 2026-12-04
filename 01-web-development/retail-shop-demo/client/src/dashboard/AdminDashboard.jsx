import React, { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import PointOfSaleOutlined from '@mui/icons-material/PointOfSaleOutlined'
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined'
import API from '../API'
import CashRegister from './CashRegister'
import StaffShell from './StaffShell'
import SupportChat from '../user/SupportChat'
import { priceLabel } from '../user/catalog'

const pages = {
  overview: ['Рабочая панель', 'Быстрый доступ к кассе, онлайн-заказам и истории чеков.'],
  cash: ['Касса', 'Найдите нужный вариант товара, соберите покупку и выдайте чек.'],
  receipts: ['История чеков', 'Чеки демо-кассы с суммами, датами и составом покупки.'],
  catalog: ['Каталог товаров', 'Рабочий список всех вариантов с ценами и кодами для кассы.'],
}
const formatDate = date => date ? new Date(date).toLocaleString('ru-RU') : '—'

function Overview ({ stats }) {
  return <>
    <div className="staff-metrics" aria-label="Сводка магазина">
      <div className="staff-metric"><span>Активных заказов</span><strong>{stats.active}</strong></div>
      <div className="staff-metric"><span>Чеков в истории</span><strong>{stats.receipts}</strong></div>
      <div className="staff-metric"><span>Товаров и вариантов</span><strong>{stats.products}</strong></div>
    </div>
    <div className="staff-metrics">
      <section className="staff-card">
        <PointOfSaleOutlined aria-hidden="true" /><h2>Работа кассира</h2>
        <p className="staff-muted">Поиск, QR-сканер, количество, бонусная карта и электронный чек.</p>
        <Link className="staff-button" to="/admin?tab=cash">Открыть кассу</Link>
      </section>
      <section className="staff-card">
        <FactCheckOutlined aria-hidden="true" /><h2>Онлайн-заказы</h2>
        <p className="staff-muted">Проверьте состав заказа, найдите покупателя и обновите статус сборки.</p>
        <Link className="staff-quiet" to="/admin/orders">Смотреть заказы</Link>
      </section>
    </div>
  </>
}

function ProductTable ({ data }) {
  const [search, setSearch] = useState('')
  const query = search.trim().toLocaleLowerCase('ru')
  const visible = data.filter(item => `${item.name} ${item.product_id}`.toLocaleLowerCase('ru').includes(query))
  return <section className="staff-card">
    <label style={{ display: 'grid', gap: 6, maxWidth: 390, marginBottom: 12 }}>
      <span>Поиск по названию или коду</span><input type="search" value={search} onChange={event => setSearch(event.target.value)} />
    </label>
    <p className="staff-muted">{visible.length} из {data.length} позиций</p>
    {visible.length ? <div className="staff-overflow"><table className="staff-table">
      <thead><tr><th scope="col">Код</th><th scope="col">Товар</th><th scope="col">Цена</th></tr></thead>
      <tbody>{visible.map(product => <tr key={product.product_id}><td>{product.product_id}</td>
        <th scope="row">{product.name}</th><td>{priceLabel(product.price)}</td></tr>)}</tbody>
    </table></div> : <p className="staff-empty">Товары не найдены</p>}
  </section>
}

function ReceiptTable ({ data }) {
  if (!data.length) return <p className="staff-card staff-empty">Пока нет чеков.</p>
  return <section className="staff-card"><div className="staff-overflow"><table className="staff-table">
    <thead><tr><th scope="col">Чек</th><th scope="col">Дата</th><th scope="col">Сумма</th><th scope="col"><span className="staff-sr">Действие</span></th></tr></thead>
    <tbody>{data.map(receipt => <tr key={receipt.receipt_id}><th scope="row">№{receipt.receipt_id}</th>
      <td>{formatDate(receipt.createdAt)}</td><td>{priceLabel(receipt.total)}</td>
      <td><Link className="staff-quiet" to={`/receipt/${receipt.receipt_id}`} aria-label={`Открыть чек №${receipt.receipt_id}`}>Открыть</Link></td>
    </tr>)}</tbody>
  </table></div></section>
}

export default function AdminDashboard () {
  const [params] = useSearchParams()
  const requested = params.get('tab')
  const active = Object.hasOwn(pages, requested) ? requested : 'overview'
  const [request, reload] = useState(0)
  const [state, setState] = useState({ page: '', loading: true })

  useEffect(() => {
    if (active === 'cash') return undefined
    let mounted = true
    setState({ page: active, loading: true })
    const load = async () => {
      if (active === 'catalog') return API.getAllProducts()
      if (active === 'receipts') return API.request('/admin/receipts')
      const [receipts, products, orders] = await Promise.all([
        API.request('/admin/receipts'), API.getAllProducts(), API.getAdminOrders()
      ])
      return {
        active: (orders.orders || []).filter(order => ['новый', 'собирается', 'собран'].includes(order.status)).length,
        receipts: receipts.length,
        products: products.length,
      }
    }
    load()
      .then(data => { if (mounted) setState({ page: active, data, loading: false }) })
      .catch(() => { if (mounted) setState({ page: active, error: true, loading: false }) })
    return () => { mounted = false }
  }, [active, request])

  const [title, subtitle] = pages[active]
  return (
    <StaffShell active={active} title={title} subtitle={subtitle}>
      {active === 'cash' ? <CashRegister /> : (state.page !== active || state.loading)
        ? <p className="staff-empty" role="status">Загружаю данные…</p>
        : state.error ? <div className="staff-card"><p role="alert">Не удалось загрузить данные.</p>
            <button className="staff-quiet" type="button" onClick={() => reload(value => value + 1)}>Повторить</button></div>
          : active === 'catalog' ? <ProductTable data={state.data} />
            : active === 'receipts' ? <ReceiptTable data={state.data} /> : <Overview stats={state.data} />}
      <SupportChat />
    </StaffShell>
  )
}
