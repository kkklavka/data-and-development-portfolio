import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Html5QrcodeScanner } from 'html5-qrcode'
import AddRounded from '@mui/icons-material/AddRounded'
import RemoveRounded from '@mui/icons-material/RemoveRounded'
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded'
import QrCodeScannerOutlined from '@mui/icons-material/QrCodeScannerOutlined'
import PointOfSaleOutlined from '@mui/icons-material/PointOfSaleOutlined'
import API from '../API'
import { priceLabel } from '../user/catalog'
import './cash-register.css'

const translations = new Map([
  ['Request Camera Permissions', 'Разрешить доступ к камере'],
  ['Scan an Image File', 'Сканировать файл'],
  ['Scan using camera directly', 'Сканировать камерой'],
  ['Start Scanning', 'Начать сканирование'],
  ['Stop Scanning', 'Остановить сканирование'],
  ['Choose Image', 'Выбрать изображение'],
])

function Scanner ({ onDecode }) {
  const callback = useRef(onDecode)
  useEffect(() => { callback.current = onDecode }, [onDecode])
  useEffect(() => {
    const root = document.getElementById('staff-qr-reader')
    let decoded = false
    const scanner = new Html5QrcodeScanner('staff-qr-reader', {
      fps: 9, qrbox: (width, height) => {
        const side = Math.max(50, Math.round(Math.min(230, width * 0.74, height * 0.74)))
        return { width: side, height: side }
      },
    }, false)
    const localize = () => root.querySelectorAll('button, a, span').forEach(element => {
      const next = translations.get(element.textContent?.trim())
      if (next) element.textContent = next
    })
    scanner.render(value => {
      if (decoded) return
      decoded = true
      callback.current(value)
    }, () => {})
    localize()
    const observer = new MutationObserver(localize)
    observer.observe(root, { childList: true, subtree: true })
    return () => {
      decoded = true
      observer.disconnect()
      Promise.resolve(scanner.clear()).catch(() => {})
    }
  }, [])
  return <div id="staff-qr-reader" />
}

const makeSearchable = value => String(value).toLocaleLowerCase('ru').replace(/ё/g, 'е')

export default function CashRegister () {
  const navigate = useNavigate()
  const [products, setProducts] = useState([])
  const [cart, setCart] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [version, retry] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [sku, setSku] = useState('')
  const [isScannerOpen, setScannerOpen] = useState(false)
  const [bonusCode, setBonusCode] = useState('')
  const [bonusCard, setBonusCard] = useState(null)
  const [checkingBonus, setCheckingBonus] = useState(false)
  const [bonusError, setBonusError] = useState('')
  const lock = useRef(false)
  const bonusVersion = useRef(0)

  useEffect(() => {
    let active = true
    setLoadError(false)
    setLoading(true)
    Promise.all([API.getAllProducts(), API.getCart()])
      .then(([list, response]) => {
        if (!active) return
        setProducts(Array.isArray(list) ? list : [])
        setCart(response?.cart || [])
      })
      .catch(() => { if (active) setLoadError(true) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [version])

  const matches = useMemo(() => {
    const words = makeSearchable(query.trim()).split(/\s+/).filter(Boolean)
    return products.filter(product => {
      const phrase = makeSearchable(`${product.name} ${product.product_id}`)
      return words.every(word => phrase.includes(word))
    })
  }, [products, query])

  const items = cart.reduce((sum, item) => sum + item.quantity, 0)
  const total = cart.reduce((sum, item) => sum + (item.Product?.price || 0) * item.quantity, 0)

  const perform = async (action, fallback) => {
    if (lock.current) return false
    lock.current = true
    setBusy(true)
    setError('')
    try {
      await action()
      return true
    } catch (failure) {
      setError(failure.response?.data?.error || fallback)
      return false
    } finally {
      lock.current = false
      setBusy(false)
    }
  }

  const cartChange = (action, fallback) => perform(async () => {
    const response = await action()
    const fresh = Array.isArray(response?.cart) ? response : await API.getCart()
    setCart(fresh?.cart || [])
  }, fallback)

  const addSku = id => cartChange(() => API.addToCart({ product_id: id, quantity: 1 }), 'Не удалось добавить товар.')
  const addCode = async value => {
    const code = String(value ?? '').trim()
    if (!/^\d+$/.test(code) || !Number.isSafeInteger(Number(code)) || Number(code) < 1) {
      setError('Нужен числовой код товара из каталога.')
      return false
    }
    return addSku(Number(code))
  }

  const update = (item, quantity) => cartChange(
    () => quantity < 1 ? API.removeFromCart(item.product_id) : API.updateCartQuantity({ product_id: item.product_id, quantity }),
    'Не удалось обновить количество.'
  )

  const changeBonusCode = value => {
    bonusVersion.current += 1
    setBonusCode(value)
    setBonusCard(null)
    setBonusError('')
    setCheckingBonus(false)
  }

  const checkBonus = async () => {
    const number = bonusCode.trim()
    if (!number) return
    const request = ++bonusVersion.current
    setCheckingBonus(true)
    setBonusError('')
    try {
      const response = await API.getBonusCardByNumber(number)
      if (request !== bonusVersion.current) return
      if (!response?.bonus_card) throw new Error('Empty card response')
      setBonusCard(response.bonus_card)
    } catch (failure) {
      if (request !== bonusVersion.current) return
      setBonusCard(null)
      setBonusError(failure.response?.status === 404 ? 'Карта не найдена. Проверьте номер.' : 'Не удалось проверить карту.')
    } finally {
      if (request === bonusVersion.current) setCheckingBonus(false)
    }
  }

  const issueReceipt = () => perform(async () => {
    const response = await API.pay({ bonus_card_number: bonusCode.trim(), use_bonus: 0 })
    const id = response?.receipt?.receipt_id
    if (!id) throw new Error('Missing receipt number')
    navigate(`/receipt/${id}`)
  }, 'Не удалось выдать чек.')

  if (loading) return <p className="staff-empty" role="status">Загружаю кассу…</p>
  if (loadError) return <div className="staff-card"><p role="alert">Не удалось загрузить кассу.</p><button className="staff-quiet" type="button" onClick={() => retry(value => value + 1)}>Повторить</button></div>

  return (
    <div className="cash-layout">
      <section className="staff-card" aria-labelledby="cash-products">
        <div className="cash-row"><div><h2 id="cash-products">Найти товар</h2><p className="staff-help">Добавьте нужный вариант из каталога или введите его код.</p></div>
          <button className="staff-quiet" type="button" aria-expanded={isScannerOpen} disabled={busy}
            onClick={() => setScannerOpen(open => !open)}><QrCodeScannerOutlined fontSize="small" />{isScannerOpen ? 'Скрыть QR' : 'Сканировать QR'}</button>
        </div>
        <form className="cash-code" onSubmit={async event => { event.preventDefault(); if (await addCode(sku)) setSku('') }}>
          <label><span>Код товара</span><input inputMode="numeric" value={sku} onChange={event => setSku(event.target.value)} placeholder="Например, 1" /></label>
          <button className="staff-quiet" type="submit" disabled={!sku.trim() || busy}>Добавить по коду</button>
        </form>
        {isScannerOpen && <div className="cash-qr">
          <p className="staff-help">Можно использовать камеру или загрузить фото QR-кода.</p>
          <Scanner onDecode={value => { setScannerOpen(false); addCode(value) }} />
        </div>}
        <label className="cash-search"><span>Название или вариант</span><input type="search" value={query}
          onChange={event => setQuery(event.target.value)} placeholder="Например, кофе 330 мл" /></label>
        <p className="cash-found staff-help">{query.trim() ? `Найдено: ${matches.length}` : 'Быстрый выбор'}</p>
        <ul className="cash-results">
          {matches.slice(0, query.trim() ? 14 : 8).map(product => (
            <li key={product.product_id}>
              <div><strong>{product.name}</strong><small>Код {product.product_id}</small></div>
              <span>{priceLabel(product.price)}</span>
              <button className="staff-icon-button" type="button" disabled={busy} onClick={() => addSku(product.product_id)}
                aria-label={`Добавить ${product.name} в чек`}><AddRounded fontSize="small" /></button>
            </li>
          ))}
        </ul>
        {!matches.length && <p className="staff-empty">Ничего не найдено</p>}
        {matches.length > (query.trim() ? 14 : 8) && <p className="staff-help"><Link className="cash-link" to="/admin?tab=catalog">Весь каталог с кодами</Link></p>}
      </section>

      <section className="staff-card cash-receipt" aria-labelledby="cash-receipt">
        <div className="cash-row"><div><h2 id="cash-receipt">Текущий чек</h2><p className="staff-help">Товаров: {items}</p></div><PointOfSaleOutlined aria-hidden="true" className="cash-symbol" /></div>
        {error && <p className="staff-error" role="alert">{error}</p>}
        {cart.length ? <ul className="cash-lines">
          {cart.map(item => {
            const name = item.Product?.name || `Товар №${item.product_id}`
            return <li key={item.product_id}>
              <div><strong>{name}</strong><small>{priceLabel(item.Product?.price || 0)} за шт.</small></div>
              <div className="cash-stepper">
                <button className="staff-icon-button" type="button" disabled={busy || item.quantity < 2}
                  onClick={() => update(item, item.quantity - 1)} aria-label={`Уменьшить количество: ${name}`}><RemoveRounded fontSize="small" /></button>
                <span aria-label="Количество">{item.quantity}</span>
                <button className="staff-icon-button" type="button" disabled={busy}
                  onClick={() => update(item, item.quantity + 1)} aria-label={`Увеличить количество: ${name}`}><AddRounded fontSize="small" /></button>
                <button className="staff-icon-button" type="button" disabled={busy}
                  onClick={() => update(item, 0)} aria-label={`Удалить ${name}`}><DeleteOutlineRounded fontSize="small" /></button>
              </div>
            </li>
          })}
        </ul> : <div className="cash-empty">Чек пока пуст. Добавьте товар из списка слева.</div>}
        <details className="cash-bonus">
          <summary>Бонусная карта <span>по желанию</span></summary>
          <div className="cash-code">
            <label><span>Номер бонусной карты</span><input value={bonusCode} onChange={event => changeBonusCode(event.target.value)} /></label>
            <button className="staff-quiet" type="button" disabled={!bonusCode.trim() || checkingBonus || busy}
              onClick={checkBonus}>{checkingBonus ? 'Проверяю…' : 'Проверить'}</button>
          </div>
          {bonusCard && <p role="status">Баланс: <strong>{bonusCard.balance} баллов</strong></p>}
          {bonusError && <p role="alert" className="staff-error">{bonusError}</p>}
        </details>
        <div className="cash-total"><span>Итого</span><strong>{priceLabel(total)}</strong></div>
        <button className="staff-button cash-issue" type="button" disabled={busy || !cart.length} onClick={issueReceipt}>Выдать демо-чек</button>
        <p className="staff-help cash-disclaimer">Никаких списаний. Чек сохранится в истории.</p>
      </section>
    </div>
  )
}
