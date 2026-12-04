import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import QRCode from 'react-qr-code'
import API from '../API'
import { useUser } from '../context/UserContext'
import { priceLabel } from '../user/catalog'
import './staff.css'

export default function ReceiptView () {
  const { id } = useParams()
  const { user } = useUser()
  const [state, setState] = useState({ id: null, loading: true })
  const staff = user?.access_level >= 2

  useEffect(() => {
    let active = true
    API.getReceiptById(id)
      .then(receipt => { if (active) setState({ id, receipt, loading: false }) })
      .catch(() => { if (active) setState({ id, loading: false }) })
    return () => { active = false }
  }, [id])

  const receipt = state.receipt
  const pending = state.id !== id || state.loading
  const history = staff ? '/admin?tab=receipts' : '/history'
  if (pending || !receipt) return (
    <main className="polka-receipt-page">
      <div className="receipt-wrap">
        {pending ? <p role="status">Загружаю чек…</p> : <p role="alert">Не удалось открыть чек.</p>}
        <Link className="staff-quiet" to={history}>К истории чеков</Link>
      </div>
    </main>
  )

  const date = new Date(receipt.createdAt).toLocaleString('ru-RU')
  const items = receipt.ReceiptItems || []
  const qrData = JSON.stringify({
    id: receipt.receipt_id,
    total: receipt.total,
    date,
    items: items.map(item => ({ name: item.Product?.name, quantity: item.quantity, price: item.price }))
  })

  return (
    <main className="polka-receipt-page">
      <div className="receipt-wrap">
        <div className="receipt-actions">
          <Link className="staff-quiet" to={staff ? '/admin?tab=cash' : '/user'}>{staff ? 'Вернуться в кассу' : 'Вернуться в магазин'}</Link>
          <Link className="staff-quiet" to={history}>История чеков</Link>
        </div>
        <article className="staff-card receipt-ticket" aria-labelledby="receipt-title">
          <header><p>ПОЛКА · ДЕМО</p><h1 id="receipt-title">Чек №{receipt.receipt_id}</h1><span>{date}</span></header>
          <ul className="receipt-items">
            {items.map((item, index) => <li key={item.item_id || index}><div><strong>{item.Product?.name || 'Товар'}</strong>
              <small>{item.quantity} × {priceLabel(item.price)}</small></div><b>{priceLabel(item.quantity * item.price)}</b></li>)}
          </ul>
          <div className="receipt-total"><span>Итого</span><strong>{priceLabel(receipt.total)}</strong></div>
          {!!(receipt.bonus_used || receipt.bonus_added) && <p className="staff-muted">Списано баллов: {receipt.bonus_used}. Начислено: {receipt.bonus_added}.</p>}
          <figure><QRCode value={qrData} size={132} title="QR-код чека" /><figcaption>QR-код чека</figcaption></figure>
          <footer>Демонстрационный чек. Оплата не взималась.</footer>
        </article>
        <button className="staff-button receipt-print" type="button" onClick={() => window.print()}>Печать чека</button>
      </div>
    </main>
  )
}
