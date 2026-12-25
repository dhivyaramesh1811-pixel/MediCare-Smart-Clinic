
import { useMemo, useState } from 'react'
import {
  FileText,
  Plus,
  Search,
  Download,
  Upload,
  X,
  Pill,
  CalendarDays,
  User,
} from 'lucide-react'
import type { Appointment } from '../data'

type Medicine = {
  name: string
  dosage: string
  frequency: string
  duration: string
}

type Prescription = {
  id: number
  patient: string
  doctor: string
  date: string
  diagnosis: string
  medicines: Medicine[]
  instructions: string
  followUp: string
  fileName: string
  fileUrl: string
}

type Props = {
  appointments: Appointment[]
}

export default function Prescriptions({ appointments }: Props) {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [selected, setSelected] = useState<Prescription | null>(null)

  const [patient, setPatient] = useState('')
  const [doctor, setDoctor] = useState('')
  const [diagnosis, setDiagnosis] = useState('')
  const [instructions, setInstructions] = useState('')
  const [followUp, setFollowUp] = useState('')
  const [medicines, setMedicines] = useState<Medicine[]>([
    { name: '', dosage: '', frequency: '', duration: '' },
  ])
  const [file, setFile] = useState<File | null>(null)

  const patients = useMemo(() => {
    return appointments.filter(
      (appointment) => appointment.status !== 'Cancelled'
    )
  }, [appointments])

  const filtered = prescriptions.filter((prescription) =>
    `${prescription.patient} ${prescription.doctor}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const resetForm = () => {
    setPatient('')
    setDoctor('')
    setDiagnosis('')
    setInstructions('')
    setFollowUp('')
    setMedicines([{ name: '', dosage: '', frequency: '', duration: '' }])
    setFile(null)
    setShowForm(false)
  }

  const addMedicine = () => {
    setMedicines((previous) => [
      ...previous,
      { name: '', dosage: '', frequency: '', duration: '' },
    ])
  }

  const updateMedicine = (
    index: number,
    field: keyof Medicine,
    value: string
  ) => {
    setMedicines((previous) =>
      previous.map((medicine, i) =>
        i === index ? { ...medicine, [field]: value } : medicine
      )
    )
  }

  const removeMedicine = (index: number) => {
    setMedicines((previous) =>
      previous.filter((_, i) => i !== index)
    )
  }

  const handlePatientChange = (value: string) => {
    setPatient(value)
    const appointment = patients.find((item) => item.patient === value)
    if (appointment) setDoctor(appointment.doctor)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!patient || !doctor || !diagnosis.trim()) {
      alert('Please complete the patient, doctor and consultation details.')
      return
    }

    if (
      medicines.length === 0 ||
      medicines.some((medicine) => !medicine.name.trim())
    ) {
      alert('Please enter at least one medicine name.')
      return
    }

    const fileUrl = file ? URL.createObjectURL(file) : ''

    const newPrescription: Prescription = {
      id: Date.now(),
      patient,
      doctor,
      date: new Date().toISOString().split('T')[0],
      diagnosis,
      medicines,
      instructions,
      followUp,
      fileName: file?.name || '',
      fileUrl,
    }

    setPrescriptions((previous) => [newPrescription, ...previous])
    resetForm()
  }

  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h1>Prescription Management</h1>
          <p>Create, manage and access patient prescriptions.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => setShowForm(true)}
        >
          <Plus size={18} />
          Create Prescription
        </button>
      </div>

      <div className="queue-stats">
        <div className="queue-stat-card">
          <div className="queue-stat-icon blue"><FileText size={21} /></div>
          <div>
            <span>Total Prescriptions</span>
            <strong>{prescriptions.length}</strong>
          </div>
        </div>

        <div className="queue-stat-card">
          <div className="queue-stat-icon teal"><Pill size={21} /></div>
          <div>
            <span>Medicine Entries</span>
            <strong>
              {prescriptions.reduce(
                (total, item) => total + item.medicines.length,
                0
              )}
            </strong>
          </div>
        </div>
      </div>

      <div className="content-card">
        <div className="queue-toolbar">
          <div>
            <h2>Prescription Records</h2>
            <p>View and manage created prescriptions.</p>
          </div>

          <div className="prescription-search">
            <Search size={17} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search patient or doctor..."
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="queue-empty">
            <FileText size={36} />
            <h3>No prescriptions found</h3>
            <p>Create a prescription to see it listed here.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Date</th>
                  <th>Medicines</th>
                  <th>Signed Document</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td><strong>{item.patient}</strong></td>
                    <td>{item.doctor}</td>
                    <td>{item.date}</td>
                    <td>{item.medicines.length} medicine(s)</td>
                    <td>
                      {item.fileName ? (
                        <span className="prescription-file-label">
                          <FileText size={14} /> Attached
                        </span>
                      ) : (
                        <span className="queue-finished">Not uploaded</span>
                      )}
                    </td>
                    <td>
                      <button
                        className="view-all-button"
                        onClick={() => setSelected(item)}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div className="patient-modal-overlay">
          <div className="patient-modal prescription-modal">
            <div className="prescription-modal-heading">
              <div>
                <h2>Create Prescription</h2>
                <p>Enter the doctor's prescribed treatment details.</p>
              </div>
              <button className="modal-close" onClick={resetForm}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="patient-form-row">
                <label>
                  Patient
                  <select
                    value={patient}
                    onChange={(e) => handlePatientChange(e.target.value)}
                    required
                  >
                    <option value="">Select patient</option>
                    {[...new Set(patients.map((item) => item.patient))].map(
                      (name) => (
                        <option key={name} value={name}>{name}</option>
                      )
                    )}
                  </select>
                </label>

                <label>
                  Doctor
                  <select
                    value={doctor}
                    onChange={(e) => setDoctor(e.target.value)}
                    required
                  >
                    <option value="">Select doctor</option>
                    {[...new Set(patients.map((item) => item.doctor))].map(
                      (name) => (
                        <option key={name} value={name}>{name}</option>
                      )
                    )}
                  </select>
                </label>
              </div>

              <label className="prescription-full-label">
                Consultation notes / diagnosis
                <textarea
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder="Enter the doctor's documented consultation notes..."
                  rows={3}
                  required
                />
              </label>

              <div className="prescription-section-title">
                <Pill size={18} />
                Prescribed Medicines
              </div>

              {medicines.map((medicine, index) => (
                <div className="prescription-medicine" key={index}>
                  <div className="prescription-medicine-heading">
                    <strong>Medicine {index + 1}</strong>
                    {medicines.length > 1 && (
                      <button
                        type="button"
                        className="prescription-remove"
                        onClick={() => removeMedicine(index)}
                      >
                        <X size={15} /> Remove
                      </button>
                    )}
                  </div>

                  <div className="prescription-medicine-grid">
                    <label>
                      Medicine name
                      <input
                        value={medicine.name}
                        onChange={(e) =>
                          updateMedicine(index, 'name', e.target.value)
                        }
                        placeholder="Medicine name"
                        required
                      />
                    </label>

                    <label>
                      Dosage
                      <input
                        value={medicine.dosage}
                        onChange={(e) =>
                          updateMedicine(index, 'dosage', e.target.value)
                        }
                        placeholder="As prescribed"
                      />
                    </label>

                    <label>
                      Frequency
                      <input
                        value={medicine.frequency}
                        onChange={(e) =>
                          updateMedicine(index, 'frequency', e.target.value)
                        }
                        placeholder="As prescribed"
                      />
                    </label>

                    <label>
                      Duration
                      <input
                        value={medicine.duration}
                        onChange={(e) =>
                          updateMedicine(index, 'duration', e.target.value)
                        }
                        placeholder="As prescribed"
                      />
                    </label>
                  </div>
                </div>
              ))}

              <button
                type="button"
                className="prescription-add-medicine"
                onClick={addMedicine}
              >
                <Plus size={16} /> Add Another Medicine
              </button>

              <label className="prescription-full-label">
                Additional instructions
                <textarea
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Doctor's instructions for the patient..."
                  rows={3}
                />
              </label>

              <div className="patient-form-row">
                <label>
                  Follow-up date
                  <input
                    type="date"
                    value={followUp}
                    onChange={(e) => setFollowUp(e.target.value)}
                  />
                </label>

                <label>
                  Upload original signed prescription
                  <span className="prescription-upload">
                    <Upload size={17} />
                    {file ? file.name : 'Choose document'}
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => setFile(e.target.files?.[0] || null)}
                    />
                  </span>
                </label>
              </div>

              <div className="prescription-disclaimer">
                Prescription details must be entered and verified by an
                authorized doctor. This application does not generate
                diagnoses or recommend medicines.
              </div>

              <div className="patient-modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={resetForm}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-button">
                  <FileText size={17} /> Save Prescription
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selected && (
        <div className="patient-modal-overlay">
          <div className="patient-modal">
            <div className="prescription-modal-heading">
              <div>
                <h2>Prescription Details</h2>
                <p>Prescription record #{selected.id}</p>
              </div>
              <button
                className="modal-close"
                onClick={() => setSelected(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="prescription-detail">
              <p><User size={16} /> <strong>Patient:</strong> {selected.patient}</p>
              <p><User size={16} /> <strong>Doctor:</strong> {selected.doctor}</p>
              <p><CalendarDays size={16} /> <strong>Date:</strong> {selected.date}</p>
              <h3>Consultation Notes</h3>
              <p>{selected.diagnosis}</p>

              <h3>Prescribed Medicines</h3>
              {selected.medicines.map((medicine, index) => (
                <div className="prescription-detail-medicine" key={index}>
                  <strong>{index + 1}. {medicine.name}</strong>
                  <span>Dosage: {medicine.dosage || 'Not specified'}</span>
                  <span>Frequency: {medicine.frequency || 'Not specified'}</span>
                  <span>Duration: {medicine.duration || 'Not specified'}</span>
                </div>
              ))}

              <h3>Additional Instructions</h3>
              <p>{selected.instructions || 'No additional instructions.'}</p>

              <h3>Follow-up</h3>
              <p>{selected.followUp || 'Not scheduled'}</p>

              {selected.fileUrl && (
                <a
                  className="prescription-download"
                  href={selected.fileUrl}
                  download={selected.fileName}
                >
                  <Download size={17} />
                  Download signed prescription
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
