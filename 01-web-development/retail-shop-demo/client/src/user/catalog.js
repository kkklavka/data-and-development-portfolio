import catalog from '../catalog.json'

export const categories = catalog.categories
export const priceLabel = value => new Intl.NumberFormat('ru-KZ').format(value) + ' ₸'

/** Display related product rows as one card without altering server SKU identity. */
export function groupProducts (rows) {
  const byName = new Map(rows.map(row => [row.name, row]))
  const groupedIds = new Set()
  const groups = catalog.products.flatMap(product => {
    const options = product.options.flatMap(([label]) => {
      const row = byName.get(`${product.title} · ${label}`)
      if (!row) return []
      groupedIds.add(row.product_id)
      return [{ ...row, label }]
    })
    return options.length ? [{ ...product, options }] : []
  })
  return groups.concat(rows.filter(row => !groupedIds.has(row.product_id)).map(row => ({
    id: `legacy-${row.product_id}`,
    title: row.name,
    options: [{ ...row, label: '' }],
  })))
}

const normalize = text => text.normalize('NFC').toLocaleLowerCase('ru').replace(/ё/g, 'е')

export function searchProducts (groups, category, query) {
  const tokens = normalize(query.trim()).split(/\s+/).filter(Boolean)
  return groups.filter(group => {
    if (category && group.category !== category) return false
    const haystack = normalize([group.title, ...group.options.map(option => option.label)].join(' '))
    return tokens.every(token => haystack.includes(token))
  })
}
