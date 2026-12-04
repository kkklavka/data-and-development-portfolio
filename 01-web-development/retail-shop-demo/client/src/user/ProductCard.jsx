import React, { useState } from 'react'
import AddRounded from '@mui/icons-material/AddRounded'
import LocalGroceryStoreOutlined from '@mui/icons-material/LocalGroceryStoreOutlined'
import { priceLabel } from './catalog'

export default function ProductCard ({ product, addToCart, busy }) {
  const [choice, setChoice] = useState(null)
  const selected = product.options.find(option => option.product_id === choice) || product.options[0]
  return (
    <article className="polka-product" aria-label={product.title}>
      <div className="polka-art">
        {Number.isInteger(product.art)
          ? <img src={`${process.env.PUBLIC_URL}/polka/product-${product.art}.webp`} alt="" width="380" height="214" loading="lazy" />
          : <LocalGroceryStoreOutlined aria-hidden="true" />}
        {product.badge && <span className="polka-badge">{product.badge}</span>}
      </div>
      <div className="polka-product-content">
        <h3>{product.title}</h3>
        {product.options.length > 1 ? (
          <div className="polka-options" role="group" aria-label={`Варианты: ${product.title}`}>
            {product.options.map(option => (
              <button type="button" key={option.product_id} aria-pressed={selected.product_id === option.product_id}
                onClick={() => setChoice(option.product_id)}>{option.label}</button>
            ))}
          </div>
        ) : (
          <p className="polka-unit">{selected.label || '—'}</p>
        )}
        <div className="polka-price">
          <strong>{priceLabel(selected.price)}</strong>
          <button type="button" className="polka-add" disabled={busy}
            aria-label={`Добавить ${selected.name} в корзину`}
            onClick={() => addToCart(selected.product_id)}><AddRounded aria-hidden="true" /></button>
        </div>
      </div>
    </article>
  )
}
