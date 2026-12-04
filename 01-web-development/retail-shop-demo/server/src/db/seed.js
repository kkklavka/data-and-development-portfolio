import { readFileSync } from 'node:fs'
import sequelize from './index.js'
import { Products, Users } from './models.js'

const catalogUrl = new URL('../../../client/src/catalog.json', import.meta.url)
const { products } = JSON.parse(readFileSync(catalogUrl, 'utf8'))
const demoProducts = products.flatMap(product => product.options.map(([option, price]) => ({
  name: `${product.title} · ${option}`,
  price,
})))

const seed = async () => {
  try {
    await sequelize.authenticate()
    await sequelize.sync()

    await Users.findOrCreate({
      where: { email: 'demo.user@example.com' },
      defaults: {
        password: 'DemoUser123!',
        first_name: 'Демо',
        last_name: 'Пользователь',
        access_level: 1,
      },
    })

    await Users.findOrCreate({
      where: { email: 'demo.admin@example.com' },
      defaults: {
        password: 'DemoAdmin123!',
        first_name: 'Демо',
        last_name: 'Администратор',
        access_level: 2,
      },
    })

    for (const product of demoProducts) {
      await Products.findOrCreate({ where: { name: product.name }, defaults: product })
    }

    console.log('Demo data is ready.')
    console.log('User:  demo.user@example.com / DemoUser123!')
    console.log('Admin: demo.admin@example.com / DemoAdmin123!')
  } finally {
    await sequelize.close()
  }
}

seed().catch((error) => {
  console.error('Seeding failed:', error)
  process.exitCode = 1
})
