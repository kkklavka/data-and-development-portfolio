import catalog from '../catalog.json'
import { categories, groupProducts, searchProducts } from './catalog'

const rows = catalog.products.flatMap(product => product.options.map(([label, price]) => ({
  name: `${product.title} · ${label}`, price,
}))).map((row, index) => ({ ...row, product_id: index + 1 }))

test('seed catalog contains 30 unique cards and 41 distinct purchasable variants', () => {
  const groups = groupProducts(rows)
  expect(categories).toHaveLength(5)
  expect(groups).toHaveLength(30)
  expect(new Set(rows.map(row => row.name)).size).toBe(41)
  const coffee = groups.find(group => group.id === 'iced-coffee')
  expect(coffee.options.map(row => [row.label, row.price])).toEqual([['250 мл', 1190], ['330 мл', 1490]])
  expect(coffee.options[0].product_id).not.toBe(coffee.options[1].product_id)
})

test('category and case-insensitive variant search combine', () => {
  const groups = groupProducts(rows)
  expect(searchProducts(groups, 'dairy', 'ЙОГУРТ ваниль').map(group => group.id)).toEqual(['yogurt'])
  expect(searchProducts(groups, 'snacks', 'йогурт')).toEqual([])
  expect(searchProducts(groups, 'pantry', 'длиннозерный')).toHaveLength(1)
})

test('missing SKU is not selectable and legacy products are retained', () => {
  const old = { name: 'Кофе зерновой', product_id: 1001, price: 5490 }
  const grouped = groupProducts([rows[1], old])
  expect(grouped.map(group => group.id)).toEqual(['iced-coffee', 'legacy-1001'])
  expect(grouped[0].options.map(option => option.label)).toEqual(['330 мл'])
})
