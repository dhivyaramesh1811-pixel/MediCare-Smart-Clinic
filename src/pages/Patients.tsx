
import { useMemo, useState } from 'react'
import { Search, UserPlus, Users, Phone, CalendarDays, X } from 'lucide-react'
import type { Appointment } from '../data'

type Patient = {
  id: string
  name: string
  phone: string
  age: string
  gender: string
  email: string
  address: string
}

type Props = {
  appointments: Appointment[]
}

const initialPatients: Patient[] = [
  {
    id: 'PT-1001',
    name: 'Arun Kumar',
    phone: '9876543210',
    age: '32',
    gender: 'Male',
    email: 'arun@example.com',
    address: 'Chennai',
  },
  {
    id: 'PT-1002',
    name: 'Meena Devi',
    phone: '9876543211',
    age: '28',
    gender: 'Female',
    email: 'meena@example.com',
    address: 'Ambattur',
  },
]

export default function Patients({ appointments }: Props) {
  const [patients, setPatients] = useState<Patient[]>(initialPatients)
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [selected, setSelected] = useState<Patient | null>(null)

  const [form, setForm] = useState({
    name: '',
    phone: '',
    age: '',
    gender: '',
    email: '',
    address: '',
  })

  const filteredPatients = useMemo(() => {
    return patients.filter(patient =>
      `${patient.name} ${patient.phone} ${patient.id}`
        .toLowerCase()
        .includes(search.toLowerCase())
    )
  }, [patients, search])

  const getAppointmentCount = (patient: Patient) =>
    appointments.filter(
      appointment =>
        appointment.phone === patient.phone &&
        appointment.status !== 'Cancelled'
    ).length

  const handleRegister = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const newPatient: Patient = {
      ...form,
      id: `PT-${Date.now().toString().slice(-6)}`,
    }

    setPatients(previous => [...previous, newPatient])

    setForm({
      name: '',
      phone: '',
      age: '',
      gender: '',
      email: '',
      address: '',
    })

    setShowForm(false)
  }

  return (
    <div>
      <div className="page-heading">
        <div>
          <p className="eyebrow">PATIENT RECORDS</p>
          <h1>Patients Management</h1>
          <p>Register and manage your clinic's patient information.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => setShowForm(true)}
        >
          <UserPlus size={18} /> Register Patient
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-icon blue"><Users /></span>
          <p>Total Registered Patients</p>
          <h2>{patients.length}</h2>
          <small>Patient records in this session</small>
        </div>

        <div className="stat-card">
          <span className="stat-icon green"><CalendarDays /></span>
          <p>Patients with Appointments</p>
          <h2>
            {patients.filter(patient => getAppointmentCount(patient) > 0).length}
          </h2>
          <small>Based on current appointment records</small>
        </div>
      </div>

      <div className="content-card">
        <div className="section-heading">
          <div>
            <h2>Patient Directory</h2>
            <p>View and manage registered patients.</p>
          </div>

          <div className="search-box">
            <Search size={17} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search patient..."
            />
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Patient</th>
                <th>Patient ID</th>
                <th>Phone</th>
                <th>Age</th>
                <th>Appointments</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredPatients.map(patient => (
                <tr key={patient.id}>
                  <td>
                    <strong>{patient.name}</strong>
                    <small>{patient.email || 'No email provided'}</small>
                  </td>
                  <td>{patient.id}</td>
                  <td>{patient.phone}</td>
                  <td>{patient.age || '—'}</td>
                  <td>{getAppointmentCount(patient)}</td>
                  <td>
                    <button
                      className="text-button"
                      onClick={() => setSelected(patient)}
                    >
                      View details
                    </button>
                  </td>
                </tr>
              ))}

              {filteredPatients.length === 0 && (
                <tr>
                  <td colSpan={6}>No matching patients found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="patient-modal-overlay">
          <div className="patient-modal">
            <div className="section-heading">
              <div>
                <h2>Register New Patient</h2>
                <p>Enter the patient's basic information.</p>
              </div>
              <button
                className="notification-button"
                onClick={() => setShowForm(false)}
              >
                <X />
              </button>
            </div>

            <form onSubmit={handleRegister}>
              <label>Full Name *</label>
              <input
                required
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Enter patient name"
              />

              <label>Phone Number *</label>
              <input
                required
                pattern="[0-9]{10}"
                title="Enter a valid 10-digit phone number"
                value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
                placeholder="10-digit mobile number"
              />

              <div className="patient-form-row">
                <div>
                  <label>Age</label>
                  <input
                    type="number"
                    min="0"
                    max="120"
                    value={form.age}
                    onChange={e => setForm({ ...form, age: e.target.value })}
                    placeholder="Age"
                  />
                </div>

                <div>
                  <label>Gender</label>
                  <select
                    value={form.gender}
                    onChange={e => setForm({ ...form, gender: e.target.value })}
                  >
                    <option value="">Select</option>
                    <option>Female</option>
                    <option>Male</option>
                    <option>Other</option>
                    <option>Prefer not to say</option>
                  </select>
                </div>
              </div>

              <label>Email</label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                placeholder="patient@email.com"
              />

              <label>Address</label>
              <input
                value={form.address}
                onChange={e => setForm({ ...form, address: e.target.value })}
                placeholder="Enter address"
              />

              <div className="patient-modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="primary-button">
                  Register Patient
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selected && (
        <div className="patient-modal-overlay">
          <div className="patient-modal">
            <div className="section-heading">
              <div>
                <p className="eyebrow">PATIENT PROFILE</p>
                <h2>{selected.name}</h2>
                <p>{selected.id}</p>
              </div>
              <button
                className="notification-button"
                onClick={() => setSelected(null)}
              >
                <X />
              </button>
            </div>

            <div className="patient-detail-list">
              <p><Phone size={16} /> {selected.phone}</p>
              <p>Age: {selected.age || 'Not provided'}</p>
              <p>Gender: {selected.gender || 'Not provided'}</p>
              <p>Email: {selected.email || 'Not provided'}</p>
              <p>Address: {selected.address || 'Not provided'}</p>
              <p>
                Appointments: {getAppointmentCount(selected)}
              </p>
            </div>

            <button
              className="primary-button"
              onClick={() => setSelected(null)}
            >
              Close Profile
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
