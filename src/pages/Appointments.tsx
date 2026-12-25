
import { useState, type FormEvent } from 'react'
import {
  CalendarDays, Plus, CheckCircle2, Clock,
  UserRound, Phone, Stethoscope, FileText,
  CalendarCheck, Users, X
} from 'lucide-react'
import { doctors, type Appointment } from '../data'

type Props = {
  appointments: Appointment[]
  onBook: (appointment: Appointment) => void
  onCancel: (id: number) => void
}

const slots = [
  '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '12:00',
  '14:00', '14:30', '15:00', '15:30', '16:00'
]

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export default function Appointments({ appointments, onBook }: Props) {
  const [patient, setPatient] = useState('')
  const [phone, setPhone] = useState('')
  const [doctor, setDoctor] = useState(doctors[0].name)
  const [date, setDate] = useState(today())
  const [time, setTime] = useState('')
  const [reason, setReason] = useState('')
  const [success, setSuccess] = useState(false)
  const [search, setSearch] = useState('')

  const bookedSlots = appointments
    .filter(a => a.doctor === doctor && a.date === date && a.status !== 'Cancelled')
    .map(a => a.time)

  const availableSlots = slots.length - bookedSlots.length

  const filteredAppointments = appointments.filter(a =>
    a.patient.toLowerCase().includes(search.toLowerCase()) ||
    a.phone.includes(search)
  )

  const todayCount = appointments.filter(a =>
    a.date === today() && a.status !== 'Cancelled'
  ).length

  const bookedCount = appointments.filter(a => a.status === 'Booked').length
  const completedCount = appointments.filter(a => a.status === 'Completed').length

  function submit(e: FormEvent) {
    e.preventDefault()

    if (!time || bookedSlots.includes(time)) return

    onBook({
      id: Date.now(),
      patient,
      phone,
      doctor,
      date,
      time,
      reason,
      status: 'Booked',
      token: appointments.filter(a =>
        a.doctor === doctor && a.date === date && a.status !== 'Cancelled'
      ).length + 1,
    })

    setPatient('')
    setPhone('')
    setTime('')
    setReason('')
    setSuccess(true)

    window.setTimeout(() => setSuccess(false), 4000)
  }

  function formatDate(value: string) {
    return new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  return (
    <div className="booking-page">
      <style>{`
        .booking-page { width:100%; color:#1b3041; animation:bookingFade .3s ease; }
        @keyframes bookingFade { from{opacity:0;transform:translateY(7px)} to{opacity:1;transform:translateY(0)} }

        .booking-toast {
          position:fixed;
          top:22px;
          left:50%;
          transform:translateX(-50%);
          z-index:99999;
          width:min(440px, calc(100vw - 30px));
          display:flex;
          align-items:center;
          gap:13px;
          padding:15px 17px;
          border:1px solid #b9e8d0;
          border-radius:13px;
          background:#ffffff;
          box-shadow:0 12px 40px rgba(20,50,40,.18);
          animation:toastIn .35s ease;
        }
        @keyframes toastIn {
          from {opacity:0;transform:translate(-50%,-18px)}
          to {opacity:1;transform:translate(-50%,0)}
        }
        .booking-toast-icon {
          width:39px;height:39px;flex-shrink:0;
          display:grid;place-items:center;
          border-radius:50%;background:#e4f7ec;color:#16834d;
        }
        .booking-toast-title {font-size:13px;font-weight:700;color:#176b43}
        .booking-toast-text {font-size:11px;color:#718091;margin-top:4px}
        .booking-toast-close {
          margin-left:auto;border:0;background:transparent;color:#84918e;
          display:grid;place-items:center;padding:5px;
        }

        .booking-heading {display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:16px;margin-bottom:24px}
        .booking-heading h2 {margin:0 0 8px;font-size:25px;color:#172c3d}
        .booking-heading p {margin:0;color:#718091;font-size:13px;line-height:1.7}
        .booking-tag {display:inline-flex;align-items:center;gap:8px;padding:10px 14px;border-radius:30px;color:#078c7e;background:#e4f7f3;font-size:12px;font-weight:700}

        .booking-stats {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-bottom:22px}
        .booking-stat {display:flex;align-items:center;gap:14px;padding:18px;background:white;border:1px solid #e8edf1;border-radius:13px;box-shadow:0 3px 12px rgba(22,44,60,.035)}
        .booking-stat-icon {width:43px;height:43px;display:grid;place-items:center;border-radius:12px;background:#e8f7f5;color:#079889;flex-shrink:0}
        .booking-stat strong {display:block;font-size:23px;color:#1b3041}
        .booking-stat span {display:block;margin-top:4px;font-size:11px;color:#7b8997}

        .booking-layout {display:grid;grid-template-columns:minmax(0,1.7fr) minmax(230px,.8fr);gap:20px;align-items:start}
        .booking-card {min-width:0;padding:23px;background:#fff;border:1px solid #e8edf1;border-radius:15px;box-shadow:0 4px 18px rgba(22,44,60,.045)}
        .booking-card h3 {display:flex;align-items:center;gap:10px;margin:0 0 22px;padding-bottom:16px;border-bottom:1px solid #edf0f3;color:#1b3041;font-size:17px}
        .booking-card h3 svg {color:#079889}
        .booking-form-grid {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:17px}
        .booking-field {display:flex;flex-direction:column;gap:8px;min-width:0}
        .booking-field.full {grid-column:1/-1}
        .booking-field label {display:flex;align-items:center;gap:6px;color:#405365;font-size:12px;font-weight:700}
        .booking-field input,.booking-field select,.booking-field textarea {
          width:100%;min-width:0;padding:12px 13px;border:1px solid #dfe6eb;
          border-radius:8px;outline:none;background:#fbfcfd;color:#25394a;font-size:12px;
        }
        .booking-field input:focus,.booking-field select:focus,.booking-field textarea:focus {border-color:#0ba995;box-shadow:0 0 0 3px rgba(11,169,149,.1);background:white}
        .booking-field textarea {resize:vertical;line-height:1.6}
        .booking-field input::placeholder,.booking-field textarea::placeholder {color:#a2adb7}

        .slot-grid {display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}
        .slot {padding:10px 5px;border:1px solid #dce7e7;border-radius:7px;background:#f6fbfa;color:#258b7f;font-size:11px;font-weight:700;cursor:pointer}
        .slot:hover:not(:disabled) {border-color:#0ba995;background:#e4f7f3}
        .slot.selected {border-color:#078e81;background:#078e81;color:white}
        .slot.unavailable {border-color:#f0dede;background:#f9eeee;color:#c38c8c;text-decoration:line-through;cursor:not-allowed}

        .booking-submit {width:100%;min-height:46px;display:flex;justify-content:center;align-items:center;gap:9px;margin-top:21px;padding:12px 18px;border:0;border-radius:9px;background:#078f83;color:white;font-size:13px;font-weight:700;cursor:pointer}
        .booking-submit:hover:not(:disabled) {background:#06766e}
        .booking-submit:disabled {opacity:.5;cursor:not-allowed}

        .summary-help {color:#7b8997;font-size:11px;line-height:1.8}
        .availability-count {display:flex;flex-direction:column;align-items:center;gap:6px;margin:20px 0;padding:22px 12px;border-radius:12px;background:#eaf8f5}
        .availability-count strong {color:#078e81;font-size:38px}
        .availability-count span {color:#56736f;font-size:12px}
        .legend {display:flex;align-items:center;gap:10px;margin:13px 0;color:#607181;font-size:11px}
        .legend-dot {width:10px;height:10px;border-radius:3px}
        .available-dot {background:#b9e8dc}
        .booked-dot {background:#e9bcbc}
        .selected-dot {background:#078e81}
        .booking-divider {height:1px;margin:20px 0;background:#edf0f3;border:0}
        .booking-card h4 {margin:0 0 12px;color:#34495a;font-size:13px}
        .doctor-summary {padding:14px;border-radius:9px;background:#f6f9fb}
        .doctor-summary strong {color:#243b4c;font-size:13px}

        .booking-table-card {margin-top:22px}
        .booking-table-head {display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:17px}
        .booking-table-head h3 {margin:0;padding:0;border:0}
        .booking-search {width:min(100%,240px);padding:10px 12px;border:1px solid #e0e7ec;border-radius:8px;outline:none;font-size:11px}
        .booking-search:focus {border-color:#0ba995}
        .booking-table-wrap {width:100%;overflow-x:auto}
        .booking-table {width:100%;border-collapse:collapse;text-align:left;white-space:nowrap}
        .booking-table th {padding:12px 13px;background:#f6f9fb;color:#748392;font-size:10px}
        .booking-table td {padding:14px 13px;border-bottom:1px solid #edf0f3;color:#45596a;font-size:11px}
        .booking-status {display:inline-flex;padding:5px 9px;border-radius:20px;background:#eaf3ff;color:#3274b7;font-size:10px;font-weight:700}
        .booking-status.completed {background:#e7f7ee;color:#248052}
        .booking-status.cancelled {background:#fceeee;color:#b85b5b}
        .booking-empty {padding:25px;color:#8996a2;text-align:center;font-size:12px}

        @media(max-width:900px) {.booking-layout{grid-template-columns:1fr}}
        @media(max-width:600px) {
          .booking-stats{grid-template-columns:1fr;gap:10px}
          .booking-card{padding:16px}
          .booking-form-grid{grid-template-columns:1fr}
          .booking-field.full{grid-column:auto}
          .slot-grid{grid-template-columns:repeat(3,minmax(0,1fr))}
          .booking-heading h2{font-size:21px}
        }
      `}</style>

      {success && (
        <div className="booking-toast" role="status" aria-live="polite">
          <div className="booking-toast-icon">
            <CheckCircle2 size={23} />
          </div>
          <div>
            <div className="booking-toast-title">Appointment Confirmed!</div>
            <div className="booking-toast-text">
              Your appointment has been booked successfully.
            </div>
          </div>
          <button
            type="button"
            className="booking-toast-close"
            aria-label="Close notification"
            onClick={() => setSuccess(false)}
          >
            <X size={18} />
          </button>
        </div>
      )}

      <div className="booking-heading">
        <div>
          <h2>Appointment Management</h2>
          <p>Book and manage clinic appointments from one shared schedule.</p>
        </div>
        <span className="booking-tag"><CalendarDays size={16}/> Live slot inventory</span>
      </div>

      <div className="booking-stats">
        <div className="booking-stat">
          <div className="booking-stat-icon"><CalendarCheck size={21}/></div>
          <div><strong>{todayCount}</strong><span>Today's appointments</span></div>
        </div>
        <div className="booking-stat">
          <div className="booking-stat-icon"><Clock size={21}/></div>
          <div><strong>{bookedCount}</strong><span>Awaiting check-in</span></div>
        </div>
        <div className="booking-stat">
          <div className="booking-stat-icon"><Users size={21}/></div>
          <div><strong>{completedCount}</strong><span>Completed visits</span></div>
        </div>
      </div>

      <div className="booking-layout">
        <form className="booking-card" onSubmit={submit}>
          <h3><Plus size={19}/> New Appointment</h3>

          <div className="booking-form-grid">
            <div className="booking-field">
              <label><UserRound size={13}/> Patient name</label>
              <input required value={patient} onChange={e => setPatient(e.target.value)} placeholder="Enter patient name"/>
            </div>

            <div className="booking-field">
              <label><Phone size={13}/> Phone number</label>
              <input
                required type="tel" inputMode="numeric" pattern="[0-9]{10}" maxLength={10}
                value={phone}
                onChange={e => setPhone(e.target.value.replace(/\D/g, ''))}
                placeholder="10-digit mobile number"
              />
            </div>

            <div className="booking-field">
              <label><Stethoscope size={13}/> Select doctor</label>
              <select value={doctor} onChange={e => {setDoctor(e.target.value);setTime('')}}>
                {doctors.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
              </select>
            </div>

            <div className="booking-field">
              <label><CalendarDays size={13}/> Appointment date</label>
              <input type="date" min={today()} required value={date} onChange={e => {setDate(e.target.value);setTime('')}}/>
            </div>

            <div className="booking-field full">
              <label><Clock size={13}/> Available time slots</label>
              <div className="slot-grid">
                {slots.map(slot => {
                  const unavailable = bookedSlots.includes(slot)
                  return (
                    <button
                      type="button" key={slot} disabled={unavailable}
                      className={`slot ${time === slot ? 'selected' : ''} ${unavailable ? 'unavailable' : ''}`}
                      onClick={() => setTime(slot)}
                    >
                      {slot}
                    </button>
                  )
                })}
              </div>
              <p className="summary-help">
                {availableSlots} of {slots.length} slots available.
              </p>
            </div>

            <div className="booking-field full">
              <label><FileText size={13}/> Reason for consultation</label>
              <textarea required value={reason} onChange={e => setReason(e.target.value)} placeholder="Briefly describe symptoms or reason for visit..." rows={3}/>
            </div>
          </div>

          <button className="booking-submit" type="submit" disabled={!time}>
            <Plus size={17}/> Confirm Appointment
          </button>
        </form>

        <section className="booking-card">
          <h3><CalendarDays size={19}/> Appointment Summary</h3>
          <p className="summary-help">Selected doctor and date availability.</p>

          <div className="availability-count">
            <strong>{availableSlots}</strong>
            <span>Available slots</span>
          </div>

          <div className="legend"><span className="legend-dot available-dot"/> Available</div>
          <div className="legend"><span className="legend-dot booked-dot"/> Already booked</div>
          <div className="legend"><span className="legend-dot selected-dot"/> Selected</div>

          <hr className="booking-divider"/>
          <h4>Doctor details</h4>
          {doctors.filter(d => d.name === doctor).map(d => (
            <div className="doctor-summary" key={d.id}>
              <strong>{d.name}</strong>
              <p className="summary-help">{d.specialty}</p>
            </div>
          ))}

          <hr className="booking-divider"/>
          <h4>Selected appointment</h4>
          <p className="summary-help">Date: {formatDate(date)}</p>
          <p className="summary-help">Time: {time || 'No time selected'}</p>
        </section>
      </div>

      <section className="booking-card booking-table-card">
        <div className="booking-table-head">
          <h3><CalendarCheck size={19}/> Appointment Records</h3>
          <input
            className="booking-search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search patient or phone..."
          />
        </div>

        <div className="booking-table-wrap">
          <table className="booking-table">
            <thead>
              <tr>
                <th>Patient</th><th>Doctor</th><th>Date</th>
                <th>Time</th><th>Token</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredAppointments.length ? filteredAppointments.map(a => (
                <tr key={a.id}>
                  <td><strong>{a.patient}</strong></td>
                  <td>{a.doctor}</td>
                  <td>{formatDate(a.date)}</td>
                  <td>{a.time}</td>
                  <td>#{a.token}</td>
                  <td>
                    <span className={`booking-status ${a.status === 'Completed' ? 'completed' : a.status === 'Cancelled' ? 'cancelled' : ''}`}>
                      {a.status}
                    </span>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={6} className="booking-empty">No appointments found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
