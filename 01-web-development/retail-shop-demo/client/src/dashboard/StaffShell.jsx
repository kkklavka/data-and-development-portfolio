import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import DashboardOutlined from '@mui/icons-material/DashboardOutlined'
import PointOfSaleOutlined from '@mui/icons-material/PointOfSaleOutlined'
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined'
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined'
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined'
import LogoutOutlined from '@mui/icons-material/LogoutOutlined'
import { useUser } from '../context/UserContext'
import './staff.css'

const destinations = [
  ['overview', 'Обзор', '/admin', DashboardOutlined],
  ['cash', 'Касса', '/admin?tab=cash', PointOfSaleOutlined],
  ['orders', 'Заказы', '/admin/orders', FactCheckOutlined],
  ['receipts', 'История чеков', '/admin?tab=receipts', ReceiptLongOutlined],
  ['catalog', 'Каталог товаров', '/admin?tab=catalog', Inventory2Outlined],
]

export default function StaffShell ({ active, title, subtitle, actions, children }) {
  const { logout } = useUser()
  const navigate = useNavigate()

  return (
    <div className="staff-shell">
      <aside className="staff-sidebar">
        <Link className="staff-brand" to="/admin"><strong>ПОЛКА</strong><span>Рабочая панель</span></Link>
        <nav aria-label="Рабочая панель">
          {destinations.map(([key, label, to, Icon]) => (
            <Link key={key} to={to} aria-current={key === active ? 'page' : undefined}>
              <Icon aria-hidden="true" fontSize="small" /><span>{label}</span>
            </Link>
          ))}
        </nav>
        <button type="button" className="staff-logout" onClick={() => { logout(); navigate('/signin') }}>
          <LogoutOutlined aria-hidden="true" fontSize="small" /> Выйти
        </button>
      </aside>
      <main className="staff-main">
        <div className="staff-topline"><span>МАГАЗИН</span><span className="staff-demo">Демо-режим</span></div>
        <header className="staff-heading">
          <div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
          {actions && <div className="staff-actions">{actions}</div>}
        </header>
        {children}
      </main>
    </div>
  )
}
