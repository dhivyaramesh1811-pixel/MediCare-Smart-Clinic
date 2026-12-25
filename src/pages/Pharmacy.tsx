
import { useMemo, useState, type FormEvent } from 'react'
import {
  Pill,
  Search,
  Plus,
  Package,
  AlertTriangle,
  X,
  Boxes,
  TrendingDown,
  CalendarDays,
  CheckCircle2,
} from 'lucide-react'

type Medicine = {
  id: number
  name: string
  category: string
  stock: number
  price: number
  expiry: string
}

const initialMedicines: Medicine[] = [
  { id: 1, name: 'Paracetamol 500mg', category: 'Tablet', stock: 120, price: 2.5, expiry: '2027-08-15' },
  { id: 2, name: 'Amoxicillin 250mg', category: 'Capsule', stock: 45, price: 8, expiry: '2027-05-20' },
  { id: 3, name: 'Cetirizine 10mg', category: 'Tablet', stock: 8, price: 3, expiry: '2027-03-10' },
  { id: 4, name: 'Vitamin C', category: 'Tablet', stock: 0, price: 4, expiry: '2027-09-12' },
  { id: 5, name: 'Cough Syrup', category: 'Syrup', stock: 32, price: 85, expiry: '2027-06-18' },
]

export default function Pharmacy() {
  const [medicines, setMedicines] = useState<Medicine[]>(initialMedicines)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [showForm, setShowForm] = useState(false)
  const [notice, setNotice] = useState('')

  const [form, setForm] = useState({
    name: '',
    category: 'Tablet',
    stock: '',
    price: '',
    expiry: '',
  })

  const filteredMedicines = useMemo(() => {
    return medicines.filter(medicine => {
      const matchesSearch = medicine.name
        .toLowerCase()
        .includes(search.toLowerCase())

      const matchesFilter =
        filter === 'All' ||
        (filter === 'Low Stock' && medicine.stock > 0 && medicine.stock <= 10) ||
        (filter === 'Out of Stock' && medicine.stock === 0)

      return matchesSearch && matchesFilter
    })
  }, [medicines, search, filter])

  const lowStock = medicines.filter(
    medicine => medicine.stock > 0 && medicine.stock <= 10
  ).length

  const outOfStock = medicines.filter(
    medicine => medicine.stock === 0
  ).length

  const totalUnits = medicines.reduce(
    (sum, medicine) => sum + medicine.stock,
    0
  )

  const showMessage = (message: string) => {
    setNotice(message)
    window.setTimeout(() => setNotice(''), 3500)
  }

  const addMedicine = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const newMedicine: Medicine = {
      id: Date.now(),
      name: form.name.trim(),
      category: form.category,
      stock: Number(form.stock),
      price: Number(form.price),
      expiry: form.expiry,
    }

    setMedicines(previous => [...previous, newMedicine])

    setForm({
      name: '',
      category: 'Tablet',
      stock: '',
      price: '',
      expiry: '',
    })

    setShowForm(false)
    showMessage('Medicine added successfully.')
  }

  const updateStock = (id: number, amount: number) => {
    setMedicines(previous =>
      previous.map(medicine =>
        medicine.id === id
          ? {
              ...medicine,
              stock: Math.max(0, medicine.stock + amount),
            }
          : medicine
      )
    )

    showMessage('Stock updated successfully.')
  }

  const stockLabel = (stock: number) => {
    if (stock === 0) return 'Out of Stock'
    if (stock <= 10) return 'Low Stock'
    return 'Available'
  }

  return (
    <div className="page-content pharmacy-page">
      <style>{`
        .pharmacy-page { animation: pharmacyFade .35s ease; }

        @keyframes pharmacyFade {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .pharmacy-stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 18px;
          margin: 24px 0;
        }

        .pharmacy-stat {
          background: white;
          border: 1px solid #e8edf2;
          border-radius: 15px;
          padding: 21px;
          display: flex;
          align-items: center;
          gap: 15px;
        }

        .pharmacy-stat-icon {
          width: 48px;
          height: 48px;
          border-radius: 13px;
          display: grid;
          place-items: center;
        }

        .pharmacy-stat strong {
          display: block;
          font-size: 25px;
          color: #172b3b;
        }

        .pharmacy-stat span {
          color: #7b8996;
          font-size: 12px;
        }

        .pharmacy-toolbar {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          align-items: center;
          margin-bottom: 18px;
          flex-wrap: wrap;
        }

        .pharmacy-search {
          display: flex;
          align-items: center;
          gap: 9px;
          background: white;
          border: 1px solid #e2e8ee;
          border-radius: 10px;
          padding: 0 13px;
          min-width: 240px;
          flex: 1;
          max-width: 360px;
        }

        .pharmacy-search input {
          border: 0;
          outline: 0;
          padding: 12px 0;
          width: 100%;
          background: transparent;
          color: #263b4c;
        }

        .pharmacy-filters {
          display: flex;
          gap: 7px;
          flex-wrap: wrap;
        }

        .pharmacy-filter {
          border: 1px solid #e1e8ed;
          background: white;
          color: #617181;
          padding: 9px 13px;
          border-radius: 9px;
          font-size: 12px;
        }

        .pharmacy-filter.active {
          background: #e9f8f6;
          color: #078c7d;
          border-color: #bce9e2;
        }

        .pharmacy-add {
          border: 0;
          background: #087f78;
          color: white;
          padding: 11px 16px;
          border-radius: 9px;
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          font-weight: 700;
        }

        .pharmacy-table-wrap {
          overflow-x: auto;
          background: white;
          border: 1px solid #e8edf2;
          border-radius: 14px;
        }

        .pharmacy-table {
          width: 100%;
          border-collapse: collapse;
          min-width: 760px;
        }

        .pharmacy-table th {
          text-align: left;
          background: #f7f9fb;
          color: #7b8996;
          padding: 15px;
          font-size: 11px;
          font-weight: 700;
        }

        .pharmacy-table td {
          padding: 15px;
          border-top: 1px solid #edf1f4;
          color: #405363;
          font-size: 12px;
        }

        .pharmacy-medicine {
          display: flex;
          align-items: center;
          gap: 10px;
          font-weight: 700;
          color: #24394a;
        }

        .pharmacy-pill-icon {
          width: 35px;
          height: 35px;
          display: grid;
          place-items: center;
          border-radius: 10px;
          background: #eaf7f5;
          color: #078c7d;
        }

        .pharmacy-status {
          display: inline-block;
          padding: 6px 9px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 700;
        }

        .pharmacy-status.available {
          background: #e7f7ee;
          color: #218653;
        }

        .pharmacy-status.low {
          background: #fff3dc;
          color: #a76b0b;
        }

        .pharmacy-status.out {
          background: #ffeded;
          color: #c14c4c;
        }

        .pharmacy-stock-control {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .pharmacy-stock-control button {
          width: 25px;
          height: 25px;
          border: 1px solid #e1e8ed;
          background: white;
          border-radius: 6px;
          color: #087f78;
        }

        .pharmacy-stock-control button:disabled {
          opacity: .35;
          cursor: not-allowed;
        }

        .pharmacy-stock-control strong {
          min-width: 20px;
          text-align: center;
        }

        .pharmacy-empty {
          padding: 35px;
          text-align: center;
          color: #84919d;
        }

        .pharmacy-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 1000;
          background: #10202b99;
          display: grid;
          place-items: center;
          padding: 18px;
        }

        .pharmacy-modal {
          width: 100%;
          max-width: 480px;
          background: white;
          border-radius: 17px;
          padding: 25px;
          max-height: 90vh;
          overflow-y: auto;
        }

        .pharmacy-modal-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .pharmacy-modal-head button {
          border: 0;
          background: #f1f4f6;
          border-radius: 8px;
          padding: 7px;
        }

        .pharmacy-form {
          display: grid;
          gap: 14px;
        }

        .pharmacy-form label {
          display: grid;
          gap: 7px;
          color: #526475;
          font-size: 12px;
        }

        .pharmacy-form input,
        .pharmacy-form select {
          padding: 11px;
          border: 1px solid #dce4ea;
          border-radius: 8px;
          outline-color: #087f78;
          color: #263b4c;
          background: white;
        }

        .pharmacy-submit {
          border: 0;
          background: #087f78;
          color: white;
          padding: 12px;
          border-radius: 9px;
          font-weight: 700;
          margin-top: 7px;
        }

        .pharmacy-notice {
          position: fixed;
          right: 25px;
          bottom: 25px;
          z-index: 1200;
          background: #173b3a;
          color: white;
          padding: 13px 18px;
          border-radius: 10px;
          box-shadow: 0 8px 25px #0002;
          font-size: 13px;
          display: flex;
          align-items: center;
          gap: 9px;
        }

        @media(max-width: 700px) {
          .pharmacy-stats {
            grid-template-columns: 1fr;
          }

          .pharmacy-toolbar {
            align-items: stretch;
          }

          .pharmacy-search {
            max-width: none;
          }
        }
      `}</style>

      <div className="page-heading">
        <div>
          <h1>Pharmacy Management</h1>
          <p>Manage medicine inventory, stock levels and availability.</p>
        </div>
      </div>

      <div className="pharmacy-stats">
        <div className="pharmacy-stat">
          <div
            className="pharmacy-stat-icon"
            style={{ background: '#eaf7f5', color: '#078c7d' }}
          >
            <Boxes size={22} />
          </div>
          <div>
            <strong>{medicines.length}</strong>
            <span>Medicine Products</span>
          </div>
        </div>

        <div className="pharmacy-stat">
          <div
            className="pharmacy-stat-icon"
            style={{ background: '#edf4ff', color: '#367bd1' }}
          >
            <Package size={22} />
          </div>
          <div>
            <strong>{totalUnits}</strong>
            <span>Total Units in Stock</span>
          </div>
        </div>

        <div className="pharmacy-stat">
          <div
            className="pharmacy-stat-icon"
            style={{ background: '#fff3e2', color: '#c48728' }}
          >
            <TrendingDown size={22} />
          </div>
          <div>
            <strong>{lowStock + outOfStock}</strong>
            <span>Stock Alerts</span>
          </div>
        </div>
      </div>

      {(lowStock > 0 || outOfStock > 0) && (
        <div
          style={{
            background: '#fff8e9',
            border: '1px solid #f3dfb5',
            borderRadius: 11,
            padding: 14,
            marginBottom: 20,
            display: 'flex',
            gap: 10,
            alignItems: 'center',
            color: '#956315',
            fontSize: 12,
          }}
        >
          <AlertTriangle size={18} />
          {lowStock} medicine(s) have low stock and {outOfStock} medicine(s)
          are out of stock. Please review the inventory.
        </div>
      )}

      <div className="pharmacy-toolbar">
        <div className="pharmacy-search">
          <Search size={17} color="#84919d" />
          <input
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="Search medicines..."
          />
        </div>

        <div className="pharmacy-filters">
          {['All', 'Low Stock', 'Out of Stock'].map(item => (
            <button
              key={item}
              className={`pharmacy-filter ${filter === item ? 'active' : ''}`}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <button className="pharmacy-add" onClick={() => setShowForm(true)}>
          <Plus size={16} />
          Add Medicine
        </button>
      </div>

      <div className="pharmacy-table-wrap">
        <table className="pharmacy-table">
          <thead>
            <tr>
              <th>MEDICINE</th>
              <th>CATEGORY</th>
              <th>STOCK</th>
              <th>UNIT PRICE</th>
              <th>EXPIRY DATE</th>
              <th>STATUS</th>
              <th>UPDATE STOCK</th>
            </tr>
          </thead>

          <tbody>
            {filteredMedicines.map(medicine => (
              <tr key={medicine.id}>
                <td>
                  <div className="pharmacy-medicine">
                    <div className="pharmacy-pill-icon">
                      <Pill size={17} />
                    </div>
                    {medicine.name}
                  </div>
                </td>

                <td>{medicine.category}</td>
                <td><strong>{medicine.stock}</strong> units</td>
                <td>₹{medicine.price.toFixed(2)}</td>

                <td>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <CalendarDays size={14} />
                    {medicine.expiry}
                  </span>
                </td>

                <td>
                  <span
                    className={`pharmacy-status ${
                      medicine.stock === 0
                        ? 'out'
                        : medicine.stock <= 10
                          ? 'low'
                          : 'available'
                    }`}
                  >
                    {stockLabel(medicine.stock)}
                  </span>
                </td>

                <td>
                  <div className="pharmacy-stock-control">
                    <button
                      aria-label="Decrease stock"
                      onClick={() => updateStock(medicine.id, -1)}
                      disabled={medicine.stock === 0}
                    >
                      −
                    </button>

                    <strong>{medicine.stock}</strong>

                    <button
                      aria-label="Increase stock"
                      onClick={() => updateStock(medicine.id, 1)}
                    >
                      +
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredMedicines.length === 0 && (
          <div className="pharmacy-empty">No medicines found.</div>
        )}
      </div>

      {showForm && (
        <div
          className="pharmacy-modal-overlay"
          onClick={() => setShowForm(false)}
        >
          <div
            className="pharmacy-modal"
            onClick={event => event.stopPropagation()}
          >
            <div className="pharmacy-modal-head">
              <div>
                <h2 style={{ margin: 0, color: '#203747', fontSize: 20 }}>
                  Add Medicine
                </h2>
                <p style={{ margin: '6px 0 0', color: '#87939e', fontSize: 12 }}>
                  Enter the medicine inventory details.
                </p>
              </div>

              <button onClick={() => setShowForm(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <form className="pharmacy-form" onSubmit={addMedicine}>
              <label>
                Medicine Name
                <input
                  required
                  value={form.name}
                  onChange={event =>
                    setForm({ ...form, name: event.target.value })
                  }
                  placeholder="e.g. Paracetamol 500mg"
                />
              </label>

              <label>
                Category
                <select
                  value={form.category}
                  onChange={event =>
                    setForm({ ...form, category: event.target.value })
                  }
                >
                  <option>Tablet</option>
                  <option>Capsule</option>
                  <option>Syrup</option>
                  <option>Injection</option>
                  <option>Ointment</option>
                  <option>Drops</option>
                </select>
              </label>

              <label>
                Opening Stock
                <input
                  required
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={event =>
                    setForm({ ...form, stock: event.target.value })
                  }
                  placeholder="Enter quantity"
                />
              </label>

              <label>
                Unit Price (₹)
                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.price}
                  onChange={event =>
                    setForm({ ...form, price: event.target.value })
                  }
                  placeholder="Enter price"
                />
              </label>

              <label>
                Expiry Date
                <input
                  required
                  type="date"
                  value={form.expiry}
                  onChange={event =>
                    setForm({ ...form, expiry: event.target.value })
                  }
                />
              </label>

              <button className="pharmacy-submit" type="submit">
                Save Medicine
              </button>
            </form>
          </div>
        </div>
      )}

      {notice && (
        <div className="pharmacy-notice">
          <CheckCircle2 size={18} />
          {notice}
        </div>
      )}
    </div>
  )
}
