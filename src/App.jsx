import { useCallback, useEffect, useState } from 'react'
import { api, listOf } from './api'

const roles = [
  { id: 'guest', label: 'Гость', icon: '◉' },
  { id: 'kitchen', label: 'Кухня', icon: '♨' },
  { id: 'admin', label: 'Управление', icon: '▦' },
]
const orderTypes = { pickup: 'Самовывоз', dine_in: 'В ресторане' }
const statuses = {
  new: 'Новый',
  accepted: 'Принят',
  preparing: 'Готовится',
  ready: 'Готов',
  completed: 'Завершён',
  cancelled: 'Отменён',
}
const statusFlow = ['new', 'accepted', 'preparing', 'ready', 'completed']
const money = (value) => `${Number(value || 0).toLocaleString('ru-RU')} ₽`
const today = new Date().toISOString().slice(0, 10)

function Icon({ children, className = '' }) {
  return <span aria-hidden="true" className={`inline-flex w-5 justify-center ${className}`}>{children}</span>
}

function Button({ children, className = '', variant = 'primary', ...props }) {
  const variants = {
    primary: 'bg-ink text-white hover:bg-tomato',
    outline: 'border border-black/10 bg-white text-ink hover:border-tomato hover:text-tomato',
    quiet: 'bg-transparent text-ink hover:bg-black/5',
    danger: 'bg-red-50 text-red-700 hover:bg-red-100',
  }
  return <button className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`} {...props}>{children}</button>
}

function Field({ label, className = '', ...props }) {
  return (
    <label className={`grid gap-2 text-sm font-semibold text-ink ${className}`}>
      {label}
      <input className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 font-normal outline-none transition placeholder:text-black/35 focus:border-tomato focus:ring-2 focus:ring-tomato/10" {...props} />
    </label>
  )
}

function Notice({ tone = 'success', children, onClose }) {
  const styles = tone === 'error' ? 'border-red-200 bg-red-50 text-red-800' : 'border-green-200 bg-green-50 text-green-800'
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`flex items-start justify-between gap-4 rounded-2xl border px-4 py-3 text-sm ${styles}`}>
      <span>{children}</span>
      {onClose && <button aria-label="Закрыть сообщение" onClick={onClose} className="font-bold opacity-60">×</button>}
    </div>
  )
}

function Loading({ label = 'Загружаем данные…' }) {
  return <div className="flex items-center justify-center gap-3 py-16 text-sm text-black/55"><span className="h-5 w-5 animate-spin rounded-full border-2 border-tomato/25 border-t-tomato" />{label}</div>
}

function Empty({ title, children }) {
  return <div className="rounded-3xl border border-dashed border-black/15 bg-white/60 px-6 py-12 text-center"><div className="mb-3 text-3xl">✳</div><h3 className="font-semibold">{title}</h3>{children && <p className="mt-2 text-sm text-black/55">{children}</p>}</div>
}

function Header({ role, onRoleChange, cartCount, onCart }) {
  return (
    <header className="sticky top-0 z-30 border-b border-black/[.06] bg-paper/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3 sm:px-7 lg:px-10">
        <a href="#" className="flex shrink-0 items-center gap-3" aria-label="Bcorp, на главную">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-tomato font-bold text-white">B.</span>
          <span><span className="block text-lg font-bold leading-none tracking-tight">bcorp</span><span className="mt-1 block text-[10px] uppercase tracking-[.19em] text-black/45">restaurant</span></span>
        </a>
        <nav className="hide-scrollbar flex items-center gap-1 overflow-x-auto rounded-full bg-white p-1 shadow-sm" aria-label="Разделы">
          {roles.map((item) => (
            <button key={item.id} onClick={() => onRoleChange(item.id)} aria-current={role === item.id ? 'page' : undefined} className={`whitespace-nowrap rounded-full px-3 py-2 text-xs font-semibold transition sm:px-4 sm:text-sm ${role === item.id ? 'bg-ink text-white' : 'text-black/55 hover:text-ink'}`}>
              <Icon className="mr-1">{item.icon}</Icon>{item.label}
            </button>
          ))}
        </nav>
        <button onClick={onCart} className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full border border-black/10 bg-white text-lg hover:border-tomato" aria-label={`Корзина, ${cartCount} блюд`}>
          ♧{cartCount > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-tomato px-1 text-[10px] font-bold text-white">{cartCount}</span>}
        </button>
      </div>
    </header>
  )
}

function RoleNotice() {
  return <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">Переключение ролей здесь меняет только интерфейс. Настоящая аутентификация и разграничение доступа должны выполняться backend; API авторизации в предоставленном Django-приложении нет.</div>
}

function DishCard({ dish, quantity, onAdd, onRemove }) {
  const colors = ['bg-[#f1e4d7]', 'bg-[#e6e9dc]', 'bg-[#f2e6df]', 'bg-[#e8e1d6]']
  const decoration = ['🥘', '🍝', '🥗', '🍰']
  const index = Number(dish.id || 0) % colors.length
  return (
    <article className="group overflow-hidden rounded-[26px] bg-white shadow-card transition hover:-translate-y-1">
      <div className={`relative grid h-40 place-items-center ${colors[index]} sm:h-48`}>
        <span className="text-6xl transition group-hover:scale-110 sm:text-7xl" role="img" aria-label={dish.name}>{decoration[index]}</span>
        <span className="absolute left-4 top-4 rounded-full bg-white/85 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-black/60">Выбор шефа</span>
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3"><h3 className="serif text-xl leading-snug">{dish.name}</h3><span className="shrink-0 rounded-full bg-paper px-3 py-1 text-sm font-bold">{money(dish.price)}</span></div>
        <p className="mt-2 min-h-10 text-sm leading-relaxed text-black/55">{dish.description || 'Приготовлено из свежих сезонных продуктов.'}</p>
        <div className="mt-4 flex items-center justify-between">
          <span className="text-xs text-black/45">✦ · 15–20 мин</span>
          {quantity > 0 ? <div className="flex items-center gap-3 rounded-full bg-paper p-1"><button onClick={() => onRemove(dish.id)} aria-label={`Уменьшить количество ${dish.name}`} className="grid h-8 w-8 place-items-center rounded-full bg-white font-bold">−</button><span className="min-w-4 text-center text-sm font-bold">{quantity}</span><button onClick={() => onAdd(dish.id)} aria-label={`Добавить ${dish.name}`} className="grid h-8 w-8 place-items-center rounded-full bg-ink font-bold text-white">+</button></div> : <Button onClick={() => onAdd(dish.id)} className="px-4 py-2.5 text-xs">В корзину <span>＋</span></Button>}
        </div>
      </div>
    </article>
  )
}

function GuestView({ dishes, tables, reservations, orders, loading, cart, setCart, onOrder, onReservation, onRefresh, working, error }) {
  const [name, setName] = useState('')
  const [orderType, setOrderType] = useState('pickup')
  const [bookingTable, setBookingTable] = useState('')
  const [orderTable, setOrderTable] = useState('')
  const [booking, setBooking] = useState({ date: today, time: '19:00', guests: 2 })
  const [orderMessage, setOrderMessage] = useState('')
  const count = Object.values(cart).reduce((sum, qty) => sum + qty, 0)
  const total = dishes.reduce((sum, dish) => sum + Number(dish.price) * (cart[dish.id] || 0), 0)
  const reservedTables = new Set(reservations.filter((item) => item.reservation_date === booking.date && item.reservation_time?.slice(0, 5) === booking.time).map((item) => item.table))
  const availableTables = tables.filter((item) => item.is_available && Number(item.seats) >= Number(booking.guests) && !reservedTables.has(item.id))
  const cartDishes = dishes.filter((dish) => cart[dish.id])
  const add = (id) => setCart((current) => ({ ...current, [id]: (current[id] || 0) + 1 }))
  const remove = (id) => setCart((current) => {
    const next = { ...current, [id]: (current[id] || 0) - 1 }
    if (next[id] <= 0) delete next[id]
    return next
  })
  const submitOrder = async (event) => {
    event.preventDefault()
    setOrderMessage('')
    const result = await onOrder({ customer_name: name, order_type: orderType, table: orderType === 'dine_in' ? Number(orderTable) : null, items: cartDishes.map((dish) => ({ dish: dish.id, quantity: cart[dish.id] })) })
    if (result) {
      setCart({})
      setOrderMessage(`Заказ №${result.id} принят. Статус можно отслеживать ниже.`)
    }
  }
  const submitBooking = async (event) => {
    event.preventDefault()
    if (!bookingTable) return
    const result = await onReservation({ customer_name: name, table: Number(bookingTable), reservation_date: booking.date, reservation_time: booking.time, guests: Number(booking.guests) })
    if (result) setOrderMessage('Столик забронирован. Ждём вас!')
  }
  return (
    <main>
      <section className="mx-auto grid max-w-[1440px] gap-8 px-4 pb-14 pt-8 sm:px-7 sm:pt-12 lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:px-10 lg:pb-20">
        <div className="relative z-10 py-3">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[.13em] text-black/55"><span className="h-2 w-2 rounded-full bg-sage" />Открыты сегодня · 12:00–23:00</p>
          <h1 className="serif max-w-2xl text-5xl leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">Вкус, который<br /><em className="font-medium text-tomato">собирает</em> вместе.</h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-black/55 sm:text-lg">Сезонная кухня, простые ингредиенты и много заботы в каждой тарелке.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Button onClick={() => document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' })}>Смотреть меню <span>↓</span></Button><Button variant="outline" onClick={() => document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' })}>Забронировать столик</Button></div>
          <div className="mt-10 flex items-center gap-5 border-t border-black/10 pt-6">
            <div className="flex -space-x-2"><span className="grid h-9 w-9 place-items-center rounded-full border-2 border-paper bg-[#e6d3c4]">☺</span><span className="grid h-9 w-9 place-items-center rounded-full border-2 border-paper bg-[#d6dfd0]">☺</span><span className="grid h-9 w-9 place-items-center rounded-full border-2 border-paper bg-[#ead9bd]">☺</span></div>
            <p className="text-xs leading-5 text-black/55"><strong className="text-ink">Место для своих</strong><br />уютно, вкусно и без спешки</p>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-[620px]">
          <div className="absolute -right-2 -top-3 z-10 grid h-24 w-24 rotate-12 place-items-center rounded-full bg-tomato text-center text-xs font-bold uppercase leading-4 tracking-wider text-white shadow-lg sm:-right-3 sm:h-28 sm:w-28">fresh<br />& local<br /><span className="text-xl">✳</span></div>
          <div className="soft-grid grid aspect-[1.08] place-items-center overflow-hidden rounded-[34px] bg-[#e8e1d6] sm:rounded-[48px]">
            <div className="relative grid h-[73%] w-[73%] place-items-center rounded-full bg-[#f7f5f0] shadow-[0_25px_70px_rgba(70,50,33,.16)]"><div className="grid h-[83%] w-[83%] place-items-center rounded-full border-[14px] border-[#fff] bg-[#db9e62] shadow-inner sm:border-[18px]"><div className="grid h-[75%] w-[75%] place-items-center rounded-full bg-[#8b9b66] text-8xl shadow-inner sm:text-9xl">🥗</div></div></div>
            <span className="absolute bottom-7 left-7 rounded-2xl bg-white/90 px-4 py-3 shadow-sm"><strong className="block text-sm">С любовью к сезону</strong><span className="text-xs text-black/50">меню обновляется каждую неделю</span></span>
          </div>
        </div>
      </section>

      <section id="menu" className="scroll-mt-24 bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-7 lg:px-10">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10"><div><p className="text-xs font-bold uppercase tracking-[.17em] text-tomato">Что сегодня вкусного</p><h2 className="serif mt-2 text-4xl sm:text-5xl">Меню сезона</h2></div><p className="max-w-xs text-sm leading-6 text-black/50">Готовим из того, что сейчас особенно хорошо.</p></div>
          {error && <Notice tone="error" onClose={() => {}}>Не удалось загрузить меню: {error}</Notice>}
          {loading ? <Loading label="Загружаем меню…" /> : dishes.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{dishes.map((dish) => <DishCard key={dish.id} dish={dish} quantity={cart[dish.id] || 0} onAdd={add} onRemove={remove} />)}</div> : <Empty title="Меню пока пустое">Загляните чуть позже — скоро добавим блюда.</Empty>}
        </div>
      </section>

      <section className="mx-auto grid max-w-[1440px] gap-6 px-4 py-14 sm:px-7 lg:grid-cols-2 lg:px-10 lg:py-20">
        <div id="booking" className="scroll-mt-24 rounded-[30px] bg-[#e8e1d6] p-6 sm:p-9">
          <p className="text-xs font-bold uppercase tracking-[.17em] text-tomato">Ваш вечер начинается здесь</p><h2 className="serif mt-3 text-3xl sm:text-4xl">Забронировать столик</h2><p className="mt-3 text-sm leading-6 text-black/55">Выберите дату и время — покажем доступные столики.</p>
          <form onSubmit={submitBooking} className="mt-6 grid gap-4 sm:grid-cols-2">
            <Field label="Ваше имя" value={name} onChange={(e) => setName(e.target.value)} placeholder="Как к вам обращаться" required maxLength={100} />
            <Field label="Дата" type="date" min={today} value={booking.date} onChange={(e) => setBooking({ ...booking, date: e.target.value })} required />
            <Field label="Время" type="time" value={booking.time} onChange={(e) => setBooking({ ...booking, time: e.target.value })} required />
            <label className="grid gap-2 text-sm font-semibold">Гостей<select className="rounded-xl border border-black/10 bg-white px-4 py-3 font-normal" value={booking.guests} onChange={(e) => setBooking({ ...booking, guests: e.target.value })}>{[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>{n} {n === 1 ? 'гость' : 'гостя'}</option>)}</select></label>
            <label className="grid gap-2 text-sm font-semibold sm:col-span-2">Доступные столики<select required className="rounded-xl border border-black/10 bg-white px-4 py-3 font-normal disabled:opacity-50" value={bookingTable} onChange={(e) => setBookingTable(e.target.value)} disabled={!availableTables.length}><option value="">{availableTables.length ? 'Выберите столик' : 'Нет свободных столиков на это время'}</option>{availableTables.map((item) => <option key={item.id} value={item.id}>Столик №{item.number} · {item.seats} мест</option>)}</select></label>
            <Button className="sm:col-span-2" disabled={working || !bookingTable}>Забронировать <span>→</span></Button>
          </form>
        </div>
        <div id="checkout" className="scroll-mt-24 rounded-[30px] bg-ink p-6 text-white sm:p-9">
          <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.17em] text-[#e78a6d]">Просто и вкусно</p><h2 className="serif mt-3 text-3xl sm:text-4xl">Ваш заказ</h2></div><span className="rounded-full bg-white/10 px-3 py-1.5 text-xs">{count} {count === 1 ? 'блюдо' : 'блюд'}</span></div>
          {!cartDishes.length ? <div className="mt-8 rounded-2xl border border-white/10 bg-white/[.04] p-7 text-center"><span className="text-3xl">♧</span><p className="mt-3 font-semibold">Корзина ждёт вкусного</p><p className="mt-1 text-sm text-white/50">Добавьте блюда из меню</p></div> :
            <form onSubmit={submitOrder} className="mt-6">
              <div className="max-h-44 space-y-3 overflow-auto pr-1">{cartDishes.map((dish) => <div key={dish.id} className="flex justify-between gap-3 border-b border-white/10 pb-3 text-sm"><span>{dish.name} <span className="text-white/45">× {cart[dish.id]}</span></span><strong>{money(Number(dish.price) * cart[dish.id])}</strong></div>)}</div>
              <div className="mt-4 flex justify-between text-lg"><span>Итого</span><strong>{money(total)}</strong></div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <Field label="Ваше имя" value={name} onChange={(e) => setName(e.target.value)} placeholder="Как к вам обращаться" required maxLength={100} className="[&_input]:text-ink" />
                <label className="grid gap-2 text-sm font-semibold">Получение<select value={orderType} onChange={(e) => { setOrderType(e.target.value); setOrderTable('') }} className="rounded-xl border border-white/20 bg-white px-4 py-3 font-normal text-ink">{Object.entries(orderTypes).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
                {orderType === 'dine_in' && <label className="grid gap-2 text-sm font-semibold sm:col-span-2">Столик<select required value={orderTable} onChange={(e) => setOrderTable(e.target.value)} className="rounded-xl border border-white/20 bg-white px-4 py-3 font-normal text-ink"><option value="">Выберите столик</option>{tables.filter((item) => item.is_available).map((item) => <option key={item.id} value={item.id}>№{item.number} · {item.seats} мест</option>)}</select></label>}
              </div>
              <Button className="mt-5 w-full bg-tomato hover:bg-white hover:text-ink" disabled={working}>Оформить заказ <span>→</span></Button>
            </form>}
          {orderMessage && <p role="status" className="mt-4 rounded-xl bg-white/10 px-4 py-3 text-sm text-green-200">{orderMessage}</p>}
        </div>
      </section>

      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-7 lg:px-10">        <div className="mb-7 flex items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.17em] text-tomato">Всё под контролем</p><h2 className="serif mt-2 text-4xl">Ваши заказы</h2></div><Button variant="outline" onClick={onRefresh}>Обновить список</Button></div>
          {loading ? <Loading /> : orders.length ? <div className="grid gap-3 md:grid-cols-2">{orders.slice().reverse().slice(0, 6).map((order) => <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/[.07] bg-paper p-5"><div><p className="font-bold">Заказ №{order.id} · {orderTypes[order.order_type] || order.order_type}</p><p className="mt-1 text-xs text-black/50">{new Date(order.created_at).toLocaleString('ru-RU')} · {order.items?.length || 0} позиций</p></div><div className="text-right"><span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${order.status === 'ready' ? 'bg-green-100 text-green-800' : 'bg-white text-black/65'}`}>{statuses[order.status] || order.status}</span><p className="mt-2 text-sm font-bold">{money(order.total_price)}</p></div></div>)}</div> : <Empty title="Пока нет заказов">Когда оформите первый заказ, здесь появится его статус.</Empty>}
        </div>
      </section>
    </main>
  )
}

function KitchenView({ orders, loading, onStatus, onRefresh, working, error }) {
  const activeOrders = orders.filter((order) => !['completed', 'cancelled'].includes(order.status)).slice().sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
  return (
    <main className="mx-auto min-h-[calc(100vh-68px)] max-w-[1440px] px-4 py-8 sm:px-7 sm:py-12 lg:px-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.17em] text-tomato">Рабочее пространство</p><h1 className="serif mt-2 text-4xl sm:text-5xl">Кухня</h1><p className="mt-2 text-sm text-black/50">Заказы в очереди · {activeOrders.length} активных</p></div><Button variant="outline" onClick={onRefresh}>Обновить очередь</Button></div>
      <RoleNotice />
      {error && <div className="mt-5"><Notice tone="error">{error}</Notice></div>}
      {loading ? <Loading /> : activeOrders.length ? <div className="mt-7 grid gap-4 lg:grid-cols-2">{activeOrders.map((order) => {
        const next = statusFlow[statusFlow.indexOf(order.status) + 1]
        return <article key={order.id} className="rounded-[26px] bg-white p-6 shadow-card sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-wider text-tomato">Заказ №{order.id}</p><h2 className="serif mt-2 text-2xl">{order.customer_name}</h2><p className="mt-1 text-sm text-black/50">{orderTypes[order.order_type]} · {new Date(order.created_at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}</p></div><span className="rounded-full bg-[#f3eee4] px-4 py-2 text-sm font-semibold">{statuses[order.status] || order.status}</span></div>
          <div className="my-5 border-y border-black/[.07] py-4">{order.items?.map((item) => <div key={item.id} className="flex justify-between gap-3 py-1 text-sm"><span>{item.dish_name || `Блюдо №${item.dish}`} <span className="text-black/45">× {item.quantity}</span></span><strong>{money(Number(item.price) * item.quantity)}</strong></div>)}</div>
          <div className="flex items-center justify-between gap-3"><strong>Итого · {money(order.total_price)}</strong>{next && <Button disabled={working} onClick={() => onStatus(order.id, next)}>{next === 'accepted' ? 'Принять заказ' : next === 'preparing' ? 'Начать готовить' : next === 'ready' ? 'Заказ готов' : 'Завершить'} <span>→</span></Button>}</div>
        </article>
      })}</div> : <div className="mt-8"><Empty title="Очередь пуста">Новые заказы появятся здесь автоматически.</Empty></div>}
    </main>
  )
}

function AdminView({ dishes, tables, reservations, orders, loading, onCreateDish, onCreateTable, onRefresh, working, error }) {
  const [dishForm, setDishForm] = useState({ name: '', price: '', description: '' })
  const [tableForm, setTableForm] = useState({ number: '', seats: 2 })
  const [message, setMessage] = useState('')
  const submitDish = async (event) => {
    event.preventDefault()
    if (await onCreateDish({ ...dishForm, price: Number(dishForm.price) })) {
      setDishForm({ name: '', price: '', description: '' })
      setMessage('Блюдо добавлено в меню.')
    }
  }
  const submitTable = async (event) => {
    event.preventDefault()
    if (await onCreateTable({ ...tableForm, number: Number(tableForm.number), seats: Number(tableForm.seats), is_available: true })) {
      setTableForm({ number: '', seats: 2 })
      setMessage('Столик добавлен.')
    }
  }
  const stats = [{ label: 'Блюда в меню', value: dishes.length, icon: '✳' }, { label: 'Столики', value: tables.length, icon: '⌂' }, { label: 'Бронирования', value: reservations.length, icon: '◷' }, { label: 'Заказы', value: orders.length, icon: '♧' }]
  return (
    <main className="mx-auto min-h-[calc(100vh-68px)] max-w-[1440px] px-4 py-8 sm:px-7 sm:py-12 lg:px-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.17em] text-tomato">Обзор ресторана</p><h1 className="serif mt-2 text-4xl sm:text-5xl">Управление</h1><p className="mt-2 text-sm text-black/50">Ключевые показатели и быстрые действия.</p></div><Button variant="outline" onClick={onRefresh}>Обновить данные</Button></div>
      <RoleNotice />
      {error && <div className="mt-5"><Notice tone="error">{error}</Notice></div>}{message && <div className="mt-5"><Notice onClose={() => setMessage('')}>{message}</Notice></div>}
      {loading ? <Loading /> : <>
        <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">{stats.map((item) => <div key={item.label} className="rounded-3xl bg-white p-5 shadow-card sm:p-6"><span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#f4ece4] text-lg">{item.icon}</span><p className="mt-5 text-3xl font-semibold">{item.value}</p><p className="mt-1 text-sm text-black/50">{item.label}</p></div>)}</div>
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <form onSubmit={submitDish} className="rounded-[26px] bg-white p-6 shadow-card sm:p-7"><h2 className="serif text-2xl">Добавить блюдо</h2><div className="mt-5 grid gap-4"><Field label="Название" required maxLength={100} value={dishForm.name} onChange={(e) => setDishForm({ ...dishForm, name: e.target.value })} placeholder="Например, паста с грибами" /><Field label="Цена, ₽" required type="number" min="0.01" step="0.01" value={dishForm.price} onChange={(e) => setDishForm({ ...dishForm, price: e.target.value })} placeholder="890" /><label className="grid gap-2 text-sm font-semibold">Описание<textarea className="min-h-20 rounded-xl border border-black/10 px-4 py-3 font-normal outline-none focus:border-tomato" maxLength={2000} value={dishForm.description} onChange={(e) => setDishForm({ ...dishForm, description: e.target.value })} placeholder="Коротко о блюде" /></label><Button disabled={working}>Добавить в меню <span>＋</span></Button></div></form>
          <form onSubmit={submitTable} className="rounded-[26px] bg-white p-6 shadow-card sm:p-7"><h2 className="serif text-2xl">Добавить столик</h2><div className="mt-5 grid gap-4"><Field label="Номер столика" required type="number" min="1" step="1" value={tableForm.number} onChange={(e) => setTableForm({ ...tableForm, number: e.target.value })} placeholder="12" /><label className="grid gap-2 text-sm font-semibold">Количество мест<select className="rounded-xl border border-black/10 bg-white px-4 py-3 font-normal" value={tableForm.seats} onChange={(e) => setTableForm({ ...tableForm, seats: e.target.value })}>{[2, 3, 4, 5, 6, 8, 10].map((n) => <option key={n} value={n}>{n} мест</option>)}</select></label><p className="text-sm leading-6 text-black/50">Доступность столика при бронировании проверяется по выбранной дате и времени.</p><Button disabled={working}>Добавить столик <span>＋</span></Button></div></form>
        </div>
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <section className="rounded-[26px] bg-white p-6 shadow-card"><h2 className="serif text-2xl">Последние бронирования</h2>{reservations.length ? <div className="mt-4 divide-y divide-black/[.07]">{reservations.slice().reverse().slice(0, 5).map((item) => <div key={item.id} className="flex justify-between gap-3 py-3 text-sm"><div><strong>{item.customer_name}</strong><p className="mt-1 text-xs text-black/50">Столик №{tables.find((t) => t.id === item.table)?.number ?? item.table} · {item.guests} гостя</p></div><span className="text-right text-black/55">{item.reservation_date}<br />{item.reservation_time?.slice(0, 5)}</span></div>)}</div> : <p className="mt-4 text-sm text-black/50">Бронирований пока нет.</p>}</section>
          <section className="rounded-[26px] bg-white p-6 shadow-card"><h2 className="serif text-2xl">Последние заказы</h2>{orders.length ? <div className="mt-4 divide-y divide-black/[.07]">{orders.slice().reverse().slice(0, 5).map((item) => <div key={item.id} className="flex justify-between gap-3 py-3 text-sm"><div><strong>№{item.id} · {item.customer_name}</strong><p className="mt-1 text-xs text-black/50">{orderTypes[item.order_type]}</p></div><span className="text-right"><span className="rounded-full bg-paper px-3 py-1 text-xs">{statuses[item.status] || item.status}</span><p className="mt-2 font-semibold">{money(item.total_price)}</p></span></div>)}</div> : <p className="mt-4 text-sm text-black/50">Заказов пока нет.</p>}</section>
        </div>
      </>}
    </main>
  )
}

export default function App() {
  const [role, setRole] = useState('guest')
  const [cart, setCart] = useState({})
  const [data, setData] = useState({ dishes: [], tables: [], reservations: [], orders: [] })
  const [myOrders, setMyOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [working, setWorking] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const cartCount = Object.values(cart).reduce((sum, qty) => sum + qty, 0)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError('')
    const [dishes, tables, reservations, orders] = await Promise.allSettled([
      api('/dishes/'), api('/tables/'), api('/reservations/'),
      role === 'guest' ? Promise.resolve([]) : api('/orders/'),
    ])
    const failures = []
    ;[dishes, tables, reservations, orders].forEach((item, index) => {
      const key = ['dishes', 'tables', 'reservations', 'orders'][index]
      if (item.status === 'fulfilled') {
        setData((current) => ({ ...current, [key]: listOf(item.value) }))
      }
      else failures.push(item.reason.message)
    })
    if (failures.length) setError(failures[0])
    setLoading(false)
  }, [role])

  useEffect(() => { refresh() }, [refresh])

  const act = async (operation, successText = '') => {
    setWorking(true)
    setError('')
    setSuccess('')
    try {
      const result = await operation()
      if (successText) setSuccess(successText)
      await refresh()
      return result
    } catch (reason) {
      setError(reason.message || 'Не удалось выполнить действие. Попробуйте ещё раз.')
      return null
    } finally {
      setWorking(false)
    }
  }

  const createOrder = async (payload) => {
    const order = await act(() => api('/orders/', { method: 'POST', body: JSON.stringify(payload) }))
    if (order) setMyOrders((current) => [...current, order])
    return order
  }
  const createReservation = (payload) => act(() => api('/reservations/', { method: 'POST', body: JSON.stringify(payload) }))
  const updateStatus = (id, status) => act(() => api(`/orders/${id}/status/`, { method: 'PATCH', body: JSON.stringify({ status }) }), `Статус заказа №${id} обновлён.`)
  const createDish = (payload) => act(() => api('/dishes/', { method: 'POST', body: JSON.stringify(payload) }))
  const createTable = (payload) => act(() => api('/tables/', { method: 'POST', body: JSON.stringify(payload) }))

  return (
    <div className="min-h-screen bg-paper text-ink">
      <Header role={role} onRoleChange={setRole} cartCount={cartCount} onCart={() => { setRole('guest'); setTimeout(() => document.getElementById('checkout')?.scrollIntoView({ behavior: 'smooth' }), 0) }} />
      {success && <div className="mx-auto max-w-[1440px] px-4 pt-4 sm:px-7 lg:px-10"><Notice onClose={() => setSuccess('')}>{success}</Notice></div>}
      {role === 'guest' && <GuestView dishes={data.dishes} tables={data.tables} reservations={data.reservations} orders={myOrders} loading={loading} cart={cart} setCart={setCart} onOrder={createOrder} onReservation={createReservation} onRefresh={refresh} working={working} error={error} />}
      {role === 'kitchen' && <KitchenView orders={data.orders} loading={loading} onStatus={updateStatus} onRefresh={refresh} working={working} error={error} />}
      {role === 'admin' && <AdminView dishes={data.dishes} tables={data.tables} reservations={data.reservations} orders={data.orders} loading={loading} onCreateDish={createDish} onCreateTable={createTable} onRefresh={refresh} working={working} error={error} />}
      <footer className="border-t border-black/[.07] bg-paper px-4 py-7 text-center text-xs text-black/45">Bcorp · Готовим для моментов, которые хочется разделить <span className="mx-2">✳</span> © 2026</footer>
    </div>
  )
}
