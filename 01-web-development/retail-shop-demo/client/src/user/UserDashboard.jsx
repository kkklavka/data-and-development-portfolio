import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Box, Button, CircularProgress, Drawer, IconButton, TextField } from '@mui/material'
import AddRounded from '@mui/icons-material/AddRounded'
import CloseRounded from '@mui/icons-material/CloseRounded'
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded'
import RemoveRounded from '@mui/icons-material/RemoveRounded'
import SearchRounded from '@mui/icons-material/SearchRounded'
import ShoppingBagOutlined from '@mui/icons-material/ShoppingBagOutlined'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'

import API from '../API'
import { useUser } from '../context/UserContext'
import ProductCard from './ProductCard'
import SupportChat from './SupportChat'
import { categories, groupProducts, priceLabel, searchProducts } from './catalog'
import './storefront.css'

export default function UserDashboard () {
  const [products, setProducts] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [catalogError, setCatalogError] = useState(false)
  const [cart, setCart] = useState([])
  const [category, setCategory] = useState('')
  const [query, setQuery] = useState('')
  const [cartOpen, setCartOpen] = useState(false)
  const [announcement, setAnnouncement] = useState('')
  const [profileName, setProfileName] = useState('')
  const [phone, setPhone] = useState('')
  const [bonusCard, setBonusCard] = useState(null)
  const [creatingCard, setCreatingCard] = useState(false)
  const [busy, setBusy] = useState(false)
  const [submittingOrder, setSubmittingOrder] = useState(false)
  const pending = useRef(false)

  const navigate = useNavigate()
  const { logout } = useUser()

  const loadCart = async () => {
    const data = await API.getCart()
    setCart(data?.cart || [])
  }

  useEffect(() => {
    let active = true
    API.getProfile()
      .then(profile => { if (active) setProfileName(profile.name || '') })
      .catch(() => {})
    API.getBonusCard()
      .then(data => {
        if (!active) return
        const card = data?.bonus_card || null
        setBonusCard(card)
        if (card?.phone) setPhone(current => current || card.phone)
      })
      .catch(() => {})
    API.getAllProducts()
      .then(data => { if (active) setProducts(Array.isArray(data) ? data : []) })
      .catch(() => { if (active) setCatalogError(true) })
      .finally(() => { if (active) setLoadingProducts(false) })
    API.getCart().then(data => { if (active && !pending.current) setCart(data?.cart || []) })
      .catch(() => { if (active) toast.error('Не удалось загрузить корзину') })
    return () => { active = false }
  }, [])

  const groups = useMemo(() => groupProducts(products), [products])
  const visible = useMemo(() => searchProducts(groups, category, query), [groups, category, query])
  const count = cart.reduce((sum, item) => sum + item.quantity, 0)
  const total = cart.reduce((sum, item) => sum + (item.Product?.price || 0) * item.quantity, 0)

  const changeCart = async (action, message, success) => {
    if (pending.current) return
    pending.current = true
    setBusy(true)
    try {
      await action()
      await loadCart()
      if (success) setAnnouncement(success)
    } catch (error) {
      toast.error(error.response?.data?.error || message)
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  const addToCart = productId => changeCart(
    () => API.addToCart({ product_id: productId, quantity: 1 }),
    'Не удалось добавить товар', 'Товар добавлен в корзину'
  )

  const setQuantity = (item, quantity) => changeCart(
    () => quantity <= 0
      ? API.removeFromCart(item.product_id)
      : API.updateCartQuantity({ product_id: item.product_id, quantity }),
    'Не удалось обновить корзину', 'Корзина обновлена'
  )

  const createBonusCard = async () => {
    if (!phone.trim()) {
      toast.error('Введите номер телефона')
      return
    }
    setCreatingCard(true)
    try {
      const data = await API.createBonusCard({ phone: phone.trim() })
      setBonusCard(data.bonus_card)
      toast.success('Бонусная карта создана')
    } catch (error) {
      toast.error(error.response?.data?.error || 'Не удалось создать бонусную карту')
    } finally {
      setCreatingCard(false)
    }
  }

  const submitOrder = async event => {
    event.preventDefault()
    if (pending.current || !cart.length) return
    if (!phone.trim()) {
      toast.error('Введите номер телефона')
      return
    }
    pending.current = true
    setBusy(true)
    setSubmittingOrder(true)
    try {
      await API.createOrder({ phone: phone.trim() })
      setCart([])
      setCartOpen(false)
      toast.success('Демо-заказ оформлен')
      navigate('/orders')
    } catch (error) {
      toast.error(error.response?.data?.error || 'Не удалось оформить заказ')
    } finally {
      pending.current = false
      setSubmittingOrder(false)
      setBusy(false)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/signin')
  }

  return (
    <div className="polka">
      <div className="polka-shell">
        <header className="polka-header">
          <div className="polka-brand">ПОЛКА</div>
          <label className="polka-search">
            <SearchRounded aria-hidden="true" />
            <input type="search" aria-label="Поиск товаров" placeholder="Поиск товаров"
              value={query} onChange={event => setQuery(event.target.value)} />
          </label>
          <button className="polka-cart-button" type="button" onClick={() => setCartOpen(true)}>
            <ShoppingBagOutlined aria-hidden="true" /><span>Корзина</span>
            {!!count && <span className="polka-count">{count}</span>}
          </button>
        </header>

        <div className="polka-account">
          <span>{profileName ? `Здравствуйте, ${profileName}` : 'Личный кабинет'}</span>
          <div>
            <button type="button" onClick={() => navigate('/orders')}>Мои заказы</button>
            <button type="button" onClick={() => navigate('/history')}>Мои чеки</button>
            <button type="button" onClick={handleLogout}>Выйти</button>
          </div>
        </div>

        <section className="polka-hero" aria-label="Демо-витрина">
          <div><span>Демо-маркет</span><h1>Хорошее на<br />каждый день</h1></div>
        </section>

        <main className="polka-main">
          <nav className="polka-categories" aria-label="Категории товаров">
            {[{ id: '', label: 'Все' }, ...categories].map(item => (
              <button type="button" key={item.id} aria-pressed={category === item.id}
                onClick={() => setCategory(item.id)}>{item.label}</button>
            ))}
          </nav>
          <div className="polka-catalog-heading">
            <h2>Каталог</h2>
            {!loadingProducts && !catalogError && <span>{visible.length} поз.</span>}
          </div>
          {loadingProducts ? (
            <Box py={6} textAlign="center"><CircularProgress aria-label="Загрузка товаров" /></Box>
          ) : catalogError ? (
            <p className="polka-empty" role="alert">Не удалось загрузить товары. Попробуйте обновить страницу.</p>
          ) : visible.length ? (
            <div className="polka-grid">
              {visible.map(product => <ProductCard key={product.id} product={product} addToCart={addToCart} busy={busy} />)}
            </div>
          ) : (
            <div className="polka-empty">
              <p>Товары не найдены</p>
              <button type="button" onClick={() => { setQuery(''); setCategory('') }}>Показать весь каталог</button>
            </div>
          )}
        </main>

        <details className="polka-loyalty">
          <summary>Бонусная программа</summary>
          {bonusCard ? (
            <div className="polka-bonus-row">
              <strong>{bonusCard.balance} баллов</strong>
              <code>{bonusCard.card_number}</code>
              <Button onClick={async () => {
                try {
                  await navigator.clipboard.writeText(bonusCard.card_number)
                  toast.success('Номер карты скопирован')
                } catch { toast.error('Не удалось скопировать номер карты') }
              }}>Копировать номер</Button>
            </div>
          ) : (
            <div className="polka-bonus-row">
              <TextField size="small" label="Телефон для бонусной карты" value={phone}
                onChange={event => setPhone(event.target.value)} inputProps={{ maxLength: 30 }} />
              <Button variant="outlined" disabled={creatingCard} onClick={createBonusCard}>Создать карту</Button>
            </div>
          )}
        </details>
      </div>

      <p className="polka-sr" role="status">{announcement} {count ? `В корзине: ${count}.` : ''}</p>
      <Drawer anchor="right" open={cartOpen} onClose={() => setCartOpen(false)}
        PaperProps={{ className: 'polka-drawer', role: 'dialog', 'aria-modal': true, 'aria-labelledby': 'polka-cart-title' }}>
        <div className="polka-drawer-header">
          <div><span>МОИ ПОКУПКИ</span><h2 id="polka-cart-title">Корзина</h2></div>
          <IconButton aria-label="Закрыть корзину" onClick={() => setCartOpen(false)}><CloseRounded /></IconButton>
        </div>
        {cart.length ? (
          <>
            <ul className="polka-cart-list">
              {cart.map(item => {
                const name = item.Product?.name || 'Товар'
                return (
                  <li key={item.cart_item_id}>
                    <div><strong>{name}</strong><span>{priceLabel(item.Product?.price || 0)}</span></div>
                    <div className="polka-quantity">
                      <IconButton size="small" aria-label={`Уменьшить количество: ${name}`} disabled={busy}
                        onClick={() => setQuantity(item, item.quantity - 1)}><RemoveRounded fontSize="small" /></IconButton>
                      <span aria-label="Количество">{item.quantity}</span>
                      <IconButton size="small" aria-label={`Увеличить количество: ${name}`} disabled={busy}
                        onClick={() => setQuantity(item, item.quantity + 1)}><AddRounded fontSize="small" /></IconButton>
                      <IconButton size="small" aria-label={`Удалить ${name}`} disabled={busy}
                        onClick={() => setQuantity(item, 0)}><DeleteOutlineRounded fontSize="small" /></IconButton>
                    </div>
                  </li>
                )
              })}
            </ul>
            <form className="polka-checkout" onSubmit={submitOrder}>
              <div className="polka-total"><span>Итого</span><strong>{priceLabel(total)}</strong></div>
              <TextField label="Телефон для заказа (тестовый)" autoComplete="off" type="tel" required value={phone}
                fullWidth size="small" onChange={event => setPhone(event.target.value)} inputProps={{ maxLength: 30 }} />
              <p>Учебный заказ: используйте тестовый номер. Оплата не взимается.</p>
              <button className="polka-order" type="submit" disabled={busy}>
                {submittingOrder ? 'Оформляю…' : 'Оформить демо-заказ'}
              </button>
            </form>
          </>
        ) : <p className="polka-empty">Корзина пока пуста</p>}
      </Drawer>
      <SupportChat />
    </div>
  )
}
