
import { useMemo, useState } from 'react'
import {
  Search, UserRoundPlus, Stethoscope, Phone,
  Mail, Clock, X, BadgeCheck
} from 'lucide-react'

type Doctor = {
  id: string
  name: string
  specialty: string
  phone: string
  email: string
  experience: string
  fee: string
  available: boolean
}

const initialDoctors: Doctor[] = [
  {
    id: 'DOC-1001',
    name: 'Dr. Priya Sharma',
    specialty: 'General Physician',
    phone: '9876543201',
    email: 'priya@medicare.com',
    experience: '8',
    fee: '500',
    available: true,
  },
  {
    id: 'DOC-1002',
    name: 'Dr. Rajesh Kumar',
    specialty: 'Cardiologist',
    phone: '9876543202',
    email: 'rajesh@medicare.com',
    experience: '12',
    fee: '800',
    available: true,
  },
  {
    id: 'DOC-1003',
    name: 'Dr. Anitha',
    specialty: 'Dermatologist',
    phone: '9876543203',
    email: 'anitha@medicare.com',
    experience: '6',
    fee: '600',
    available: false,
  },
  {
    id: 'DOC-1004',
    name: 'Dr. Vikram',
    specialty: 'Pediatrician',
    phone: '9876543204',
    email: 'vikram@medicare.com',
    experience: '10',
    fee: '550',
    available: true,
  },
]

export default function Doctors() {
  const [doctors, setDoctors] = useState<Doctor[]>(initialDoctors)
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [selected, setSelected] = useState<Doctor | null>(null)

  const [form, setForm] = useState({
    name: '',
    specialty: '',
    phone: '',
    email: '',
    experience: '',
    fee: '',
  })

  const filteredDoctors = useMemo(() => {
    return doctors.filter(doctor =>
      `${doctor.name} ${doctor.specialty} ${doctor.id}`
        .toLowerCase()
        .includes(search.toLowerCase())
    )
  }, [doctors, search])

  const handleAddDoctor = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const newDoctor: Doctor = {
      ...form,
      id: `DOC-${Date.now().toString().slice(-6)}`,
      available: true,
    }

    setDoctors(previous => [...previous, newDoctor])

    setForm({
      name: '',
      specialty: '',
      phone: '',
      email: '',
      experience: '',
      fee: '',
    })

    setShowForm(false)
  }

  const toggleAvailability = (id: string) => {
    setDoctors(previous =>
      previous.map(doctor =>
        doctor.id === id
          ? { ...doctor, available: !doctor.available }
          : doctor
      )
    )
  }

  return (
    <div>
      <div className="page-heading">
        <div>
          <p className="eyebrow">MEDICAL TEAM</p>
          <h1>Doctors Management</h1>
          <p>Manage your clinic's doctors, specializations and availability.</p>
        </div>

        <button className="primary-button" onClick={() => setShowForm(true)}>
          <UserRoundPlus size={18} /> Add Doctor
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-icon blue"><Stethoscope /></span>
          <p>Total Doctors</p>
          <h2>{doctors.length}</h2>
          <small>Registered medical professionals</small>
        </div>

        <div className="stat-card">
          <span className="stat-icon green"><BadgeCheck /></span>
          <p>Available Doctors</p>
          <h2>{doctors.filter(d => d.available).length}</h2>
          <small>Currently marked available</small>
        </div>
      </div>

      <div className="content-card">
        <div className="section-heading">
          <div>
            <h2>Doctor Directory</h2>
            <p>View and manage your medical team.</p>
          </div>

          <div className="search-box">
            <Search size={17} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search doctors..."
            />
          </div>
        </div>

        <div className="doctor-grid">
          {filteredDoctors.map(doctor => (
            <div className="doctor-card" key={doctor.id}>
              <div className="doctor-card-top">
                <div className="doctor-avatar">
                  <Stethoscope size={25} />
                </div>
                <span className={`doctor-availability ${doctor.available ? 'available' : 'unavailable'}`}>
                  {doctor.available ? 'Available' : 'Unavailable'}
                </span>
              </div>

              <h3>{doctor.name}</h3>
              <p className="doctor-specialty">{doctor.specialty}</p>
              <p className="doctor-id">{doctor.id}</p>

              <div className="doctor-info">
                <p><Phone size={15} /> {doctor.phone}</p>
                <p><Mail size={15} /> {doctor.email}</p>
                <p><Clock size={15} /> {doctor.experience} years experience</p>
              </div>

              <div className="doctor-card-bottom">
                <div>
                  <small>Consultation fee</small>
                  <strong>₹{doctor.fee}</strong>
                </div>

                <button
                  className="text-button"
                  onClick={() => setSelected(doctor)}
                >
                  View profile
                </button>
              </div>

              <button
                className="doctor-toggle"
                onClick={() => toggleAvailability(doctor.id)}
              >
                {doctor.available ? 'Mark Unavailable' : 'Mark Available'}
              </button>
            </div>
          ))}

          {filteredDoctors.length === 0 && (
            <p>No doctors found.</p>
          )}
        </div>
      </div>

      {showForm && (
        <div className="patient-modal-overlay">
          <div className="patient-modal">
            <div className="section-heading">
              <div>
                <h2>Register Doctor</h2>
                <p>Add a new medical professional.</p>
              </div>
              <button className="notification-button" onClick={() => setShowForm(false)}>
                <X />
              </button>
            </div>

            <form onSubmit={handleAddDoctor}>
              <label>Doctor Name *</label>
              <input
                required
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Dr. Full Name"
              />

              <label>Specialization *</label>
              <select
                required
                value={form.specialty}
                onChange={e => setForm({ ...form, specialty: e.target.value })}
              >
                <option value="">Select specialization</option>
                <option>General Physician</option>
                <option>Cardiologist</option>
                <option>Dermatologist</option>
                <option>Pediatrician</option>
                <option>Orthopedic</option>
                <option>Gynecologist</option>
                <option>Neurologist</option>
                <option>ENT Specialist</option>
                <option>Other</option>
              </select>

              <label>Phone Number *</label>
              <input
                required
                pattern="[0-9]{10}"
                title="Enter a valid 10-digit phone number"
                value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
                placeholder="10-digit mobile number"
              />

              <label>Email</label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                placeholder="doctor@medicare.com"
              />

              <div className="patient-form-row">
                <div>
                  <label>Experience (years)</label>
                  <input
                    type="number"
                    min="0"
                    max="70"
                    value={form.experience}
                    onChange={e => setForm({ ...form, experience: e.target.value })}
                    placeholder="Years"
                  />
                </div>

                <div>
                  <label>Consultation Fee (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.fee}
                    onChange={e => setForm({ ...form, fee: e.target.value })}
                    placeholder="Amount"
                  />
                </div>
              </div>

              <div className="patient-modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-button">
                  Add Doctor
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
                <p className="eyebrow">DOCTOR PROFILE</p>
                <h2>{selected.name}</h2>
                <p>{selected.specialty}</p>
              </div>
              <button className="notification-button" onClick={() => setSelected(null)}>
                <X />
              </button>
            </div>

            <div className="patient-detail-list">
              <p>Doctor ID: {selected.id}</p>
              <p><Phone size={16} /> {selected.phone}</p>
              <p><Mail size={16} /> {selected.email || 'Not provided'}</p>
              <p>Experience: {selected.experience} years</p>
              <p>Consultation fee: ₹{selected.fee}</p>
              <p>Status: {selected.available ? 'Available' : 'Unavailable'}</p>
            </div>

            <button className="primary-button" onClick={() => setSelected(null)}>
              Close Profile
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
