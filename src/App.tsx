
import { useState } from 'react'
import {
  Activity,
  CalendarDays,
  Users,
  Stethoscope,
  FileText,
  Pill,
  Clock,
  LayoutDashboard,
  Bell,
  Search,
  Menu,
  LogOut,
  HeartPulse,
  ChevronRight,
  CheckCircle2,
  XCircle,
  ClipboardList,
  Check,
  BellRing,
} from 'lucide-react'

import './App.css'

import Appointments from './pages/Appointments'
import Patients from './pages/Patients'
import Doctors from './pages/Doctors'
import Queue from './pages/Queue'
import Prescriptions from './pages/Prescriptions'
import Pharmacy from './pages/Pharmacy'

import {
  initialAppointments,
  type Appointment,
  type AppointmentStatus,
} from './data'

type NotificationType = 'success' | 'cancel' | 'info'

interface Notification {
  id: number
  title: string
  message: string
  time: string
  read: boolean
  type: NotificationType
}

const menuItems = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'Appointments', icon: CalendarDays },
  { name: 'Patients', icon: Users },
  { name: 'Doctors', icon: Stethoscope },
  { name: 'Live Queue', icon: Clock },
  { name: 'Prescriptions', icon: FileText },
  { name: 'Pharmacy', icon: Pill },
]

function App() {
  const [active, setActive] = useState('Dashboard')
  const [role, setRole] = useState('Admin')
  const [mobileMenu, setMobileMenu] = useState(false)

  const [appointments, setAppointments] = useState<Appointment[]>(
    initialAppointments
  )

  const [notifications, setNotifications] = useState<Notification[]>([])
  const [notificationOpen, setNotificationOpen] = useState(false)

  const unreadCount = notifications.filter(item => !item.read).length

  const addNotification = (
    title: string,
    message: string,
    type: NotificationType = 'info'
  ) => {
    const notification: Notification = {
      id: Date.now() + Math.random(),
      title,
      message,
      time: new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      read: false,
      type,
    }

    setNotifications(previous => [notification, ...previous])
  }

  const handleBook = (appointment: Appointment) => {
    setAppointments(previous => [...previous, appointment])

    addNotification(
      'Appointment Confirmed',
      `${appointment.patient}'s appointment with ${appointment.doctor} has been booked.`,
      'success'
    )
  }

  const handleCancel = (id: number) => {
    const appointment = appointments.find(item => item.id === id)

    if (!appointment || appointment.status !== 'Booked') return

    setAppointments(previous =>
      previous.map(item =>
        item.id === id
          ? { ...item, status: 'Cancelled' }
          : item
      )
    )

    addNotification(
      'Appointment Cancelled',
      `${appointment.patient}'s appointment has been cancelled.`,
      'cancel'
    )
  }

  const handleStatusChange = (
    id: number,
    status: AppointmentStatus
  ) => {
    const appointment = appointments.find(item => item.id === id)

    if (!appointment || appointment.status === status) return

    setAppointments(previous =>
      previous.map(item =>
        item.id === id
          ? { ...item, status }
          : item
      )
    )

    addNotification(
      'Appointment Status Updated',
      `${appointment.patient}'s appointment status changed to ${status}.`,
      'info'
    )
  }

  const markAsRead = (id: number) => {
    setNotifications(previous =>
      previous.map(item =>
        item.id === id ? { ...item, read: true } : item
      )
    )
  }

  const markAllAsRead = () => {
    setNotifications(previous =>
      previous.map(item => ({ ...item, read: true }))
    )
  }

  const clearNotifications = () => {
    setNotifications([])
  }

  const today = new Date()
  const offset = today.getTimezoneOffset()
  const todayDate = new Date(today.getTime() - offset * 60000)
    .toISOString()
    .split('T')[0]

  const todayAppointments = appointments.filter(
    appointment =>
      appointment.date === todayDate &&
      appointment.status !== 'Cancelled'
  )

  const completedAppointments = todayAppointments.filter(
    appointment => appointment.status === 'Completed'
  ).length

  const waitingAppointments = todayAppointments.filter(
    appointment => appointment.status === 'Waiting'
  ).length

  const activeAppointments = todayAppointments.filter(
    appointment =>
      !['Completed', 'Cancelled'].includes(appointment.status)
  ).length

  const renderPage = () => {
    if (active === 'Appointments') {
      return (
        <Appointments
          appointments={appointments}
          onBook={handleBook}
          onCancel={handleCancel}
        />
      )
    }

    if (active === 'Patients') {
      return <Patients appointments={appointments} />
    }

    if (active === 'Doctors') {
      return <Doctors />
    }

    if (active === 'Live Queue') {
      return (
        <Queue
          appointments={appointments}
          onStatusChange={handleStatusChange}
        />
      )
    }

    if (active === 'Prescriptions') {
      return <Prescriptions appointments={appointments} />
    }

    if (active === 'Pharmacy') {
      return <Pharmacy />
    }

    if (active === 'Dashboard') {
      return (
        <div className="page-content">
          <div className="page-heading">
            <div>
              <h1>Dashboard Overview</h1>
              <p>Welcome back. Here's what's happening at your clinic today.</p>
            </div>

            <div className="dashboard-date">
              <CalendarDays size={17} />
              {today.toLocaleDateString('en-IN', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </div>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon blue"><CalendarDays size={23} /></div>
              <div>
                <span>Today's Appointments</span>
                <h2>{todayAppointments.length}</h2>
                <small>Scheduled for today</small>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon teal"><Users size={23} /></div>
              <div>
                <span>Active Patients</span>
                <h2>{activeAppointments}</h2>
                <small>Appointments in progress</small>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon amber"><Clock size={23} /></div>
              <div>
                <span>Patients Waiting</span>
                <h2>{waitingAppointments}</h2>
                <small>Currently in queue</small>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon green"><Activity size={23} /></div>
              <div>
                <span>Completed Visits</span>
                <h2>{completedAppointments}</h2>
                <small>Completed today</small>
              </div>
            </div>
          </div>

          <div className="content-card dashboard-appointments">
            <div className="section-heading">
              <div>
                <h2>Recent Appointments</h2>
                <p>Overview of today's patient appointments</p>
              </div>

              <button
                className="view-all-button"
                onClick={() => setActive('Appointments')}
              >
                View All <ChevronRight size={16} />
              </button>
            </div>

            {todayAppointments.length === 0 ? (
              <div className="queue-empty">
                <CalendarDays size={34} />
                <h3>No appointments today</h3>
                <p>New appointments will appear here.</p>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Patient</th>
                      <th>Doctor</th>
                      <th>Time</th>
                      <th>Reason</th>
                      <th>Token</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {todayAppointments
                      .slice()
                      .sort((a, b) => a.time.localeCompare(b.time))
                      .map(appointment => (
                        <tr key={appointment.id}>
                          <td>
                            <strong>{appointment.patient}</strong>
                            <small className="queue-phone">
                              {appointment.phone}
                            </small>
                          </td>
                          <td>{appointment.doctor}</td>
                          <td>{appointment.time}</td>
                          <td>{appointment.reason}</td>
                          <td>#{appointment.token}</td>
                          <td>
                            <span className={`status status-${appointment.status
                              .toLowerCase()
                              .replaceAll(' ', '-')}`}>
                              {appointment.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )
    }

    return (
      <div className="page-content">
        <div className="page-heading">
          <div>
            <h1>{active}</h1>
            <p>This module will be available in the next development stage.</p>
          </div>
        </div>

        <div className="content-card">
          <div className="queue-empty">
            <Activity size={36} />
            <h3>{active} Management</h3>
            <p>We're preparing this module for your clinic.</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="app-shell">
      {mobileMenu && (
        <div
          className="sidebar-overlay"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-logo">
            <HeartPulse size={27} strokeWidth={2} />
          </div>
          <div className="brand-text">
            <h2>MediCare</h2>
            <small>SMART CLINIC MANAGEMENT</small>
          </div>
        </div>

        <div className="sidebar-section-label">MAIN MENU</div>

        <nav className="sidebar-nav">
          {menuItems.map(item => {
            const Icon = item.icon

            return (
              <button
                key={item.name}
                className={`nav-item ${active === item.name ? 'active' : ''}`}
                onClick={() => {
                  setActive(item.name)
                  setMobileMenu(false)
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            )
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <HeartPulse size={20} />
            <div>
              <strong>Care with confidence</strong>
              <small>Better clinic management</small>
            </div>
          </div>

          <button className="logout-button">
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button
            className="mobile-menu-button"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Toggle menu"
          >
            <Menu size={22} />
          </button>

          <div className="topbar-brand">
            <HeartPulse size={25} />
            <span>MediCare</span>
          </div>

          <div className="topbar-right">
            <button className="topbar-icon" aria-label="Search">
              <Search size={19} />
            </button>

            <div style={{ position: 'relative' }}>
              <button
                className="topbar-icon notification-button"
                aria-label="Notifications"
                aria-expanded={notificationOpen}
                onClick={() => setNotificationOpen(previous => !previous)}
                style={{ position: 'relative' }}
              >
                <Bell size={19} />
                {unreadCount > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: 2,
                      right: 2,
                      minWidth: 17,
                      height: 17,
                      borderRadius: 20,
                      background: '#e5484d',
                      color: '#fff',
                      fontSize: 10,
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '0 4px',
                    }}
                  >
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notificationOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: 48,
                    right: 0,
                    width: 'min(360px, calc(100vw - 30px))',
                    background: '#fff',
                    border: '1px solid #e5eaf0',
                    borderRadius: 14,
                    boxShadow: '0 12px 35px rgba(20, 40, 60, 0.16)',
                    zIndex: 1000,
                    overflow: 'hidden',
                    color: '#172b3b',
                  }}
                >
                  <div
                    style={{
                      padding: '17px 18px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      borderBottom: '1px solid #edf0f4',
                    }}
                  >
                    <div>
                      <strong style={{ fontSize: 16 }}>Notifications</strong>
                      <div style={{ fontSize: 12, color: '#84909d', marginTop: 4 }}>
                        {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
                      </div>
                    </div>

                    <BellRing size={20} color="#159b91" />
                  </div>

                  {notifications.length > 0 && (
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        padding: '10px 16px',
                        borderBottom: '1px solid #edf0f4',
                      }}
                    >
                      <button
                        onClick={markAllAsRead}
                        style={{
                          border: 0,
                          background: 'none',
                          color: '#168c84',
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        Mark all as read
                      </button>

                      <button
                        onClick={clearNotifications}
                        style={{
                          border: 0,
                          background: 'none',
                          color: '#e05252',
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        Clear all
                      </button>
                    </div>
                  )}

                  <div style={{ maxHeight: 350, overflowY: 'auto' }}>
                    {notifications.length === 0 ? (
                      <div
                        style={{
                          padding: '35px 20px',
                          textAlign: 'center',
                          color: '#84909d',
                        }}
                      >
                        <Bell size={32} style={{ marginBottom: 10, opacity: 0.5 }} />
                        <strong style={{ display: 'block', color: '#405365' }}>
                          You're all caught up!
                        </strong>
                        <p style={{ fontSize: 12, marginTop: 6 }}>
                          New clinic updates will appear here.
                        </p>
                      </div>
                    ) : (
                      notifications.map(item => (
                        <button
                          key={item.id}
                          onClick={() => markAsRead(item.id)}
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: 12,
                            padding: '14px 16px',
                            border: 0,
                            borderBottom: '1px solid #f0f2f5',
                            background: item.read ? '#fff' : '#f0faf9',
                            textAlign: 'left',
                            cursor: 'pointer',
                          }}
                        >
                          <div
                            style={{
                              width: 35,
                              height: 35,
                              flexShrink: 0,
                              borderRadius: 10,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              background:
                                item.type === 'success'
                                  ? '#e4f7ed'
                                  : item.type === 'cancel'
                                    ? '#fff0f0'
                                    : '#edf3ff',
                              color:
                                item.type === 'success'
                                  ? '#19945b'
                                  : item.type === 'cancel'
                                    ? '#d94b4b'
                                    : '#4778c7',
                            }}
                          >
                            {item.type === 'success' ? (
                              <CheckCircle2 size={19} />
                            ) : item.type === 'cancel' ? (
                              <XCircle size={19} />
                            ) : (
                              <ClipboardList size={19} />
                            )}
                          </div>

                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                gap: 8,
                              }}
                            >
                              <strong style={{ fontSize: 12, color: '#263b4d' }}>
                                {item.title}
                              </strong>
                              {!item.read && (
                                <span
                                  style={{
                                    width: 7,
                                    height: 7,
                                    flexShrink: 0,
                                    borderRadius: '50%',
                                    background: '#159b91',
                                    marginTop: 4,
                                  }}
                                />
                              )}
                            </div>

                            <p
                              style={{
                                fontSize: 11,
                                lineHeight: 1.6,
                                color: '#748292',
                                margin: '5px 0',
                              }}
                            >
                              {item.message}
                            </p>

                            <span style={{ fontSize: 10, color: '#9aa5b1' }}>
                              {item.time}
                              {item.read && (
                                <span style={{ marginLeft: 8, color: '#159b91' }}>
                                  <Check size={11} style={{ verticalAlign: 'middle' }} /> Read
                                </span>
                              )}
                            </span>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="topbar-divider" />

            <div className="user-profile">
              <div className="user-avatar">A</div>
              <div className="user-details">
                <strong>Administrator</strong>
                <select
                  value={role}
                  onChange={e => setRole(e.target.value)}
                  aria-label="Select role"
                >
                  <option value="Admin">Admin</option>
                  <option value="Receptionist">Receptionist</option>
                  <option value="Doctor">Doctor</option>
                  <option value="Pharmacist">Pharmacist</option>
                </select>
              </div>
            </div>
          </div>
        </header>

        <div className="page-container">
          {renderPage()}
        </div>
      </main>
    </div>
  )
}

export default App
