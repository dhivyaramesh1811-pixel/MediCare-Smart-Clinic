
export type AppointmentStatus =
  | 'Booked'
  | 'Checked In'
  | 'Waiting'
  | 'In Consultation'
  | 'Completed'
  | 'Cancelled'

export interface Appointment {
  id: number
  patient: string
  phone: string
  doctor: string
  date: string
  time: string
  reason: string
  status: AppointmentStatus
  token: number
}

export type PrescriptionMedicine = {
  name: string
  dosage: string
  frequency: string
  duration: string
}

export type DispensingStatus =
  | 'Pending'
  | 'Partially Dispensed'
  | 'Dispensed'

export type Prescription = {
  id: number
  patient: string
  doctor: string
  date: string
  diagnosis: string
  medicines: PrescriptionMedicine[]
  instructions: string
  followUp: string
  fileName: string
  fileUrl: string
  dispensingStatus: DispensingStatus
}

export type PharmacyMedicine = {
  id: number
  name: string
  category: string
  stock: number
  price: number
  expiry: string
}

export const doctors = [
  { id: 1, name: 'Dr. Priya Sharma', specialty: 'General Physician', available: true },
  { id: 2, name: 'Dr. Rajesh Kumar', specialty: 'Cardiologist', available: true },
  { id: 3, name: 'Dr. Anitha', specialty: 'Dermatologist', available: true },
  { id: 4, name: 'Dr. Vikram', specialty: 'Pediatrician', available: true },
]

export const initialAppointments: Appointment[] = [
  {
    id: 1,
    patient: 'Arun Kumar',
    phone: '9876543210',
    doctor: 'Dr. Priya Sharma',
    date: '2026-12-25',
    time: '09:30',
    reason: 'Fever and headache',
    status: 'Booked',
    token: 1,
  },
  {
    id: 2,
    patient: 'Meena Devi',
    phone: '9876543211',
    doctor: 'Dr. Rajesh Kumar',
    date: '2026-12-25',
    time: '10:00',
    reason: 'Routine consultation',
    status: 'Waiting',
    token: 1,
  },
]
