
import { useMemo, useState } from 'react'
import {
  Clock3,
  Users,
  Stethoscope,
  CheckCircle2,
  UserCheck,
  Play,
  Check,
  XCircle,
  RefreshCw,
} from 'lucide-react'

import type { Appointment, AppointmentStatus } from '../data'

type Props = {
  appointments: Appointment[]
  onStatusChange: (id: number, status: AppointmentStatus) => void
}

const getToday = () => {
  const today = new Date()
  const offset = today.getTimezoneOffset()
  return new Date(today.getTime() - offset * 60000)
    .toISOString()
    .split('T')[0]
}

const statusStyles: Record<AppointmentStatus, React.CSSProperties> = {
  Booked: { background: '#e8f1ff', color: '#2563a9' },
  'Checked In': { background: '#e8f7f4', color: '#087e70' },
  Waiting: { background: '#fff4df', color: '#a66b08' },
  'In Consultation': { background: '#f0eaff', color: '#7044b8' },
  Completed: { background: '#e8f7eb', color: '#278344' },
  Cancelled: { background: '#ffebeb', color: '#c34242' },
}

export default function Queue({ appointments, onStatusChange }: Props) {
  const [selectedDate, setSelectedDate] = useState(getToday())
  const [doctorFilter, setDoctorFilter] = useState('All Doctors')

  const doctors = useMemo(
    () => ['All Doctors', ...new Set(appointments.map((a) => a.doctor))],
    [appointments]
  )

  const queue = useMemo(() => {
    return appointments
      .filter((a) => a.date === selectedDate)
      .filter((a) => doctorFilter === 'All Doctors' || a.doctor === doctorFilter)
      .sort((a, b) => a.time.localeCompare(b.time))
  }, [appointments, selectedDate, doctorFilter])

  const waitingCount = queue.filter((a) => a.status === 'Waiting').length
  const consultationCount = queue.filter((a) => a.status === 'In Consultation').length
  const completedCount = queue.filter((a) => a.status === 'Completed').length
  const activeCount = queue.filter(
    (a) => !['Completed', 'Cancelled'].includes(a.status)
  ).length

  const getNextAction = (appointment: Appointment) => {
    switch (appointment.status) {
      case 'Booked':
        return { label: 'Check In', icon: UserCheck, next: 'Checked In' as AppointmentStatus }
      case 'Checked In':
        return { label: 'Add to Waiting', icon: Clock3, next: 'Waiting' as AppointmentStatus }
      case 'Waiting':
        return { label: 'Start Consultation', icon: Play, next: 'In Consultation' as AppointmentStatus }
      case 'In Consultation':
        return { label: 'Complete Visit', icon: Check, next: 'Completed' as AppointmentStatus }
      default:
        return null
    }
  }

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number)
    const date = new Date()
    date.setHours(hours, minutes)
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h1>Live Queue Management</h1>
          <p>Monitor patient flow and manage today's clinic appointments.</p>
        </div>
        <div className="queue-live-indicator">
          <span />
          Live Queue
        </div>
      </div>

      <div className="queue-stats">
        <div className="queue-stat-card">
          <div className="queue-stat-icon blue"><Users size={21} /></div>
          <div><span>Total Active</span><strong>{activeCount}</strong></div>
        </div>
        <div className="queue-stat-card">
          <div className="queue-stat-icon amber"><Clock3 size={21} /></div>
          <div><span>Waiting</span><strong>{waitingCount}</strong></div>
        </div>
        <div className="queue-stat-card">
          <div className="queue-stat-icon violet"><Stethoscope size={21} /></div>
          <div><span>In Consultation</span><strong>{consultationCount}</strong></div>
        </div>
        <div className="queue-stat-card">
          <div className="queue-stat-icon green"><CheckCircle2 size={21} /></div>
          <div><span>Completed</span><strong>{completedCount}</strong></div>
        </div>
      </div>

      <div className="content-card">
        <div className="queue-toolbar">
          <div>
            <h2>Appointment Queue</h2>
            <p>{queue.length} appointment(s) for the selected date</p>
          </div>

          <div className="queue-filters">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              aria-label="Select appointment date"
            />

            <select
              value={doctorFilter}
              onChange={(e) => setDoctorFilter(e.target.value)}
              aria-label="Filter by doctor"
            >
              {doctors.map((doctor) => (
                <option key={doctor} value={doctor}>{doctor}</option>
              ))}
            </select>
          </div>
        </div>

        {queue.length === 0 ? (
          <div className="queue-empty">
            <CalendarDaysIcon />
            <h3>No appointments found</h3>
            <p>There are no appointments for this date and doctor selection.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Token</th>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Appointment</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {queue.map((appointment) => {
                  const action = getNextAction(appointment)
                  const ActionIcon = action?.icon

                  return (
                    <tr key={appointment.id}>
                      <td><strong className="queue-token">#{appointment.token}</strong></td>
                      <td>
                        <strong>{appointment.patient}</strong>
                        <small className="queue-phone">{appointment.phone}</small>
                      </td>
                      <td>{appointment.doctor}</td>
                      <td>{formatTime(appointment.time)}</td>
                      <td>{appointment.reason}</td>
                      <td>
                        <span
                          className="queue-status"
                          style={statusStyles[appointment.status]}
                        >
                          {appointment.status}
                        </span>
                      </td>
                      <td>
                        <div className="queue-actions">
                          {action && ActionIcon && (
                            <button
                              className="queue-action-primary"
                              onClick={() => onStatusChange(appointment.id, action.next)}
                              title={action.label}
                            >
                              <ActionIcon size={15} />
                              {action.label}
                            </button>
                          )}

                          {!['Completed', 'Cancelled'].includes(appointment.status) && (
                            <button
                              className="queue-cancel"
                              onClick={() => onStatusChange(appointment.id, 'Cancelled')}
                              title="Cancel appointment"
                            >
                              <XCircle size={16} />
                            </button>
                          )}

                          {appointment.status === 'Cancelled' && (
                            <span className="queue-finished">Cancelled</span>
                          )}

                          {appointment.status === 'Completed' && (
                            <span className="queue-finished"><CheckCircle2 size={15} /> Done</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="queue-note">
        <RefreshCw size={17} />
        <span>Queue changes are reflected in the app's shared appointment state. Database persistence will be connected in a later step.</span>
      </div>
    </div>
  )
}

function CalendarDaysIcon() {
  return <Clock3 size={36} />
}
