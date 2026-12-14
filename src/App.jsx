import { useEffect, useState } from 'react'
import './App.css'

const events = [
  { day: '18', month: 'DEC', title: 'Winter Concert', type: 'Arts & Culture' },
  { day: '22', month: 'DEC', title: 'Parent-Teacher Conference', type: 'Community' },
  { day: '09', month: 'JAN', title: 'Admissions Open House', type: 'Admissions' },
]

const news = [
  { label: 'ACHIEVEMENTS', title: 'Our students excel at regional science fair', date: 'December 3, 2026' },
  { label: 'CAMPUS NEWS', title: 'Melrose celebrates a new year of growth', date: 'November 28, 2026' },
  { label: 'COMMUNITY', title: 'Families come together for our annual food drive', date: 'November 15, 2026' },
]

const juniorSubjects = ['English', 'Urdu', 'Islamiyat', 'Tajweed-ul-Quran', 'Drawings', 'Poems']
const middleSubjects = ['English A', 'English B', 'Urdu A', 'Urdu B', 'Mathematics', 'Science', 'Islamiyat', 'Computer', 'Social Studies', 'General Knowledge']
const highSubjects = ['English', 'Urdu', 'Mathematics', 'Science', 'Islamiyat', 'Computer', 'Physics', 'Chemistry', 'Biology', 'Pakistan Studies']

const getGrade = (percentage) => {
  if (percentage >= 90) return { grade: 'A+', remarks: 'Outstanding' }
  if (percentage >= 75) return { grade: 'A', remarks: 'Excellent' }
  if (percentage >= 60) return { grade: 'B', remarks: 'Very Good' }
  if (percentage >= 50) return { grade: 'C', remarks: 'Good' }
  if (percentage >= 40) return { grade: 'D', remarks: 'Satisfactory' }
  if (percentage >= 35) return { grade: 'E', remarks: 'Needs Improvement' }
  return { grade: 'F', remarks: 'Fail' }
}

const getToday = () => new Date().toISOString().slice(0, 10)

const apiBase = window.location.protocol === 'file:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  ? 'http://localhost/melrose public school/api'
  : ''

const apiRequest = async (endpoint, method = 'GET', body = null) => {
  if (!apiBase) return null
  const response = await fetch(`${apiBase}/${endpoint}.php`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : null,
  })
  if (!response.ok) throw new Error(`API request failed: ${response.status}`)
  return response.json()
}

const getSectionConfig = (className) => {
  if (className === 'Nursery' || className === 'Prep') return { section: 'Junior Section', subjects: juniorSubjects, color: '#2f88b9', light: '#dcecf5' }
  if (['9th', '10th'].includes(className)) return { section: 'High Section', subjects: highSubjects, color: '#7b3f91', light: '#eee3f2' }
  return { section: 'Middle Section', subjects: middleSubjects, color: '#4f7d55', light: '#e2eee3' }
}

const createMarks = (subjects) => Object.fromEntries(subjects.map((subject) => {
  let total = 100
  if (subject === 'English A' || subject === 'Urdu A') total = 60
  if (subject === 'English B' || subject === 'Urdu B') total = 40
  return [subject, { mid: '', final: '', midTotal: total / 2, finalTotal: total / 2 }]
}))

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  const [offlineReady, setOfflineReady] = useState(false)
  const [updateReady, setUpdateReady] = useState(false)
  const [applyUpdate, setApplyUpdate] = useState(null)
  const [student, setStudent] = useState({ name: '', roll: '', father: '', className: '8th', session: '2026-27', term: 'Annual' })
  const [marks, setMarks] = useState(() => createMarks(middleSubjects))
  const [extraMarks, setExtraMarks] = useState({ learningObtained: '', learningTotal: 300, attendanceObtained: '', attendanceTotal: 138, activitiesObtained: '', activitiesTotal: 300, presentDays: '', absentDays: '', totalDays: '' })
  const [savedResults, setSavedResults] = useState(() => {
    try { return JSON.parse(localStorage.getItem('melrose-results') || '[]') } catch { return [] }
  })
  const [selectedResult, setSelectedResult] = useState(null)
  const [search, setSearch] = useState('')
  const [studentRecord, setStudentRecord] = useState({ name: '', roll: '', father: '', className: '8th', present: '', absent: '', totalDays: '', feeMonthly: '', feePaid: '', performance: 'Very Good' })
  const [studentRecords, setStudentRecords] = useState(() => {
    try { return JSON.parse(localStorage.getItem('melrose-student-records') || '[]') } catch { return [] }
  })
  const [studentSearch, setStudentSearch] = useState('')
  const [admission, setAdmission] = useState(() => ({ admissionNo: '', name: '', father: '', fatherCnic: '', studentBform: '', dob: '', phone: '', religion: '', caste: '', address: '', lastSchool: '', className: 'Nursery', admissionFee: '', paidFee: '', date: getToday(), status: 'Pending' }))
  const [selectedAdmission, setSelectedAdmission] = useState(null)
  const [admissions, setAdmissions] = useState(() => {
    try { return JSON.parse(localStorage.getItem('melrose-admissions') || '[]') } catch { return [] }
  })
  const [admissionSearch, setAdmissionSearch] = useState('')
  const [feeSearch, setFeeSearch] = useState('')
  const [feeVoucher, setFeeVoucher] = useState({ name: '', roll: '', className: '8th', month: 'December', year: '2026', feeAmount: '', discount: '', paidAmount: '', dueAmount: '', paymentMethod: 'Cash', date: getToday(), note: '' })
  const [feeRecords, setFeeRecords] = useState(() => {
    try { return JSON.parse(localStorage.getItem('melrose-fees') || '[]') } catch { return [] }
  })
  const [staff] = useState([
    { initials: 'AN', name: 'Aisha Noor', department: 'Principal', education: 'M.Ed. Educational Leadership' },
    { initials: 'RK', name: 'Raza Khan', department: 'Science Department', education: 'M.Sc. Physics' },
    { initials: 'SM', name: 'Sadia Malik', department: 'Mathematics', education: 'M.Phil. Mathematics' },
    { initials: 'HK', name: 'Hamza Khan', department: 'Computer Science', education: 'BS Computer Science' },
  ])

  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    const handleOfflineReady = () => setOfflineReady(true)
    const handleUpdateReady = (event) => {
      setUpdateReady(true)
      setApplyUpdate(() => event.detail?.updateSW)
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    window.addEventListener('melrose-offline-ready', handleOfflineReady)
    window.addEventListener('melrose-update-ready', handleUpdateReady)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      window.removeEventListener('melrose-offline-ready', handleOfflineReady)
      window.removeEventListener('melrose-update-ready', handleUpdateReady)
    }
  }, [])

  useEffect(() => {
    if (!apiBase) return

    const loadDatabase = async () => {
      try {
        const [students, admissionsData, fees, results] = await Promise.all([
          apiRequest('student_records'), apiRequest('admissions'), apiRequest('fees'), apiRequest('results'),
        ])

        if (students?.success) {
          const mapped = students.data.map((row) => ({ id: row.id, name: row.name, roll: row.roll, father: row.father, className: row.class_name, present: row.present_days, absent: row.absent_days, totalDays: row.total_days, feeMonthly: row.fee_monthly, feePaid: row.fee_paid, performance: row.performance }))
          setStudentRecords(mapped)
          localStorage.setItem('melrose-student-records', JSON.stringify(mapped))
        }
        if (admissionsData?.success) {
          const mapped = admissionsData.data.map((row) => ({ id: row.id, admissionNo: row.admission_no, name: row.name, father: row.father, fatherCnic: row.father_cnic, studentBform: row.student_bform, className: row.class_name, dob: row.dob, phone: row.phone, religion: row.religion, caste: row.caste, address: row.address, lastSchool: row.last_school, admissionFee: row.admission_fee, paidFee: row.paid_fee, date: row.admission_date, status: row.status }))
          setAdmissions(mapped)
          localStorage.setItem('melrose-admissions', JSON.stringify(mapped))
        }
        if (fees?.success) {
          const mapped = fees.data.map((row) => ({ id: row.id, name: row.name, roll: row.roll, className: row.class_name, month: row.month, year: row.year, feeAmount: row.fee_amount, discount: row.discount, netFee: row.net_fee, paidAmount: row.paid_amount, dueAmount: row.due_amount, paymentMethod: row.payment_method, date: row.payment_date, note: row.note }))
          setFeeRecords(mapped)
          localStorage.setItem('melrose-fees', JSON.stringify(mapped))
        }
        if (results?.success) {
          const mapped = results.data.map((row) => ({
            id: row.id, name: row.name, roll: row.roll, father: row.father, className: row.class_name, session: row.session, term: row.term,
            obtained: row.obtained, total: row.total, percentage: row.percentage, grade: row.grade, remarks: row.remarks, attendance: row.attendance,
            presentDays: row.present_days, absentDays: row.absent_days, totalDays: row.total_days,
            consolidated: { learning: { obtained: row.learning_obtained, total: row.learning_total }, attendance: { obtained: row.yearly_attendance_obtained, total: row.yearly_attendance_total }, activities: { obtained: row.activities_obtained, total: row.activities_total } },
            subjects: row.subjects.map((subject) => ({ name: subject.subject_name, mid: subject.mid_obtained, final: subject.final_obtained, midTotal: subject.mid_total, finalTotal: subject.final_total, obtained: Number(subject.mid_obtained) + Number(subject.final_obtained), total: Number(subject.mid_total) + Number(subject.final_total) }))
          }))
          setSavedResults(mapped)
          localStorage.setItem('melrose-results', JSON.stringify(mapped))
        }
      } catch (error) {
        console.warn('SQL backend unavailable; using offline local storage.', error)
      }
    }

    loadDatabase()
    const retry = window.setTimeout(loadDatabase, 3000)
    return () => window.clearTimeout(retry)
  }, [])

  const closeMenu = () => setMenuOpen(false)

  const updateMark = (subject, term, value, field = 'obtained') => {
    setMarks((current) => ({
      ...current,
      [subject]: {
        ...current[subject],
        [field === 'obtained' ? term : `${term}Total`]: value === '' ? '' : Math.max(0, Number(value)),
      },
    }))
  }

  const saveResult = (event) => {
    event.preventDefault()
    if (!student.name.trim() || !student.roll.trim()) return

    const sectionConfig = getSectionConfig(student.className)
    const subjects = sectionConfig.subjects.map((subject) => {
      const item = marks[subject]
      const mid = Number(item.mid || 0)
      const final = Number(item.final || 0)
      const midTotal = Number(item.midTotal || 100)
      const finalTotal = Number(item.finalTotal || 100)
      return { name: subject, mid, final, midTotal, finalTotal, obtained: mid + final, total: midTotal + finalTotal }
    })

    const obtained = subjects.reduce((sum, item) => sum + item.obtained, 0)
    const total = subjects.reduce((sum, item) => sum + item.total, 0)

    const present = Number(extraMarks.presentDays || 0)
    const absent = Number(extraMarks.absentDays || 0)
    const totalDays = Number(extraMarks.totalDays || present + absent)
    const attendance = totalDays ? `${((present / totalDays) * 100).toFixed(1)}%` : '0%'

    const consolidated = {
      learning: { obtained: Number(extraMarks.learningObtained || 0), total: Number(extraMarks.learningTotal || 300) },
      attendance: { obtained: Number(extraMarks.attendanceObtained || 0), total: Number(extraMarks.attendanceTotal || 138) },
      activities: { obtained: Number(extraMarks.activitiesObtained || 0), total: Number(extraMarks.activitiesTotal || 300) },
    }

    const learningPercent = consolidated.learning.total ? (consolidated.learning.obtained / consolidated.learning.total) * 100 : 0
    const attendancePercent = consolidated.attendance.total ? (consolidated.attendance.obtained / consolidated.attendance.total) * 100 : 0
    const activitiesPercent = consolidated.activities.total ? (consolidated.activities.obtained / consolidated.activities.total) * 100 : 0
    const midPercent = midTotal ? (midObtained / midTotal) * 100 : 0
    const finalPercent = finalTotal ? (finalObtained / finalTotal) * 100 : 0

    const percentage = (learningPercent * 0.10) + (attendancePercent * 0.10) + (activitiesPercent * 0.10) + (midPercent * 0.30) + (finalPercent * 0.40)
    const weightedObtained = Number(percentage.toFixed(2))
    const grade = getGrade(weightedObtained)

    const record = {
      id: `${Date.now()}-${student.roll}`,
      ...student,
      subjects,
      section: sectionConfig.section,
      sectionColor: sectionConfig.color,
      sectionLight: sectionConfig.light,
      consolidated,
      consolidatedBreakdown: {
        learning: { weight: 10, obtained: consolidated.learning.obtained, total: consolidated.learning.total, percentage: learningPercent, contribution: learningPercent * 0.10 },
        attendance: { weight: 10, obtained: consolidated.attendance.obtained, total: consolidated.attendance.total, percentage: attendancePercent, contribution: attendancePercent * 0.10 },
        activities: { weight: 10, obtained: consolidated.activities.obtained, total: consolidated.activities.total, percentage: activitiesPercent, contribution: activitiesPercent * 0.10 },
        mid: { weight: 30, obtained: midObtained, total: midTotal, percentage: midPercent, contribution: midPercent * 0.30 },
        final: { weight: 40, obtained: finalObtained, total: finalTotal, percentage: finalPercent, contribution: finalPercent * 0.40 },
      },
      obtained: weightedObtained,
      total: 100,
      percentage: weightedObtained,
      ...grade,
      attendance,
      presentDays: present,
      absentDays: absent,
      totalDays,
      savedAt: new Date().toISOString(),
    }

    const updated = [record, ...savedResults]
    setSavedResults(updated)
    localStorage.setItem('melrose-results', JSON.stringify(updated))
    setSelectedResult(record)

    void apiRequest('results', 'POST', record).catch(() => {})
  }

  const deleteResult = (id) => {
    const updated = savedResults.filter((record) => record.id !== id)
    setSavedResults(updated)
    localStorage.setItem('melrose-results', JSON.stringify(updated))
    if (selectedResult?.id === id) setSelectedResult(null)

    void apiRequest('results', 'DELETE', { id }).catch(() => {})
  }

  const filteredResults = savedResults.filter((record) =>
    `${record.name} ${record.roll} ${record.className}`.toLowerCase().includes(search.toLowerCase())
  )

  const saveStudentRecord = (event) => {
    event.preventDefault()
    if (!studentRecord.name.trim() || !studentRecord.roll.trim()) return

    const record = {
      id: `${Date.now()}-${studentRecord.roll}`,
      ...studentRecord,
      savedAt: new Date().toISOString(),
    }

    const updated = [record, ...studentRecords]
    setStudentRecords(updated)
    localStorage.setItem('melrose-student-records', JSON.stringify(updated))
    setStudentRecord({ name: '', roll: '', father: '', className: '8th', present: '', absent: '', totalDays: '', feeMonthly: '', feePaid: '', performance: 'Very Good' })

    void apiRequest('student_records', 'POST', record).catch(() => {})
  }

  const deleteStudentRecord = (id) => {
    const updated = studentRecords.filter((record) => record.id !== id)
    setStudentRecords(updated)
    localStorage.setItem('melrose-student-records', JSON.stringify(updated))
    if (selectedResult?.id === id) setSelectedResult(null)

    void apiRequest('student_records', 'DELETE', { id }).catch(() => {})
  }

  const filteredStudentRecords = studentRecords.filter((record) =>
    `${record.name} ${record.roll} ${record.className}`.toLowerCase().includes(studentSearch.toLowerCase())
  )

  const saveAdmission = (event) => {
    event.preventDefault()
    if (!admission.name.trim() || !admission.phone.trim()) return

    const record = {
      id: `${Date.now()}-${admission.phone}`,
      ...admission,
      savedAt: new Date().toISOString(),
    }

    const updated = [record, ...admissions]
    setAdmissions(updated)
    localStorage.setItem('melrose-admissions', JSON.stringify(updated))
    setAdmission({ admissionNo: '', name: '', father: '', fatherCnic: '', studentBform: '', dob: '', phone: '', religion: '', caste: '', address: '', lastSchool: '', className: 'Nursery', admissionFee: '', paidFee: '', date: getToday(), status: 'Pending' })

    void apiRequest('admissions', 'POST', record).catch(() => {})
  }

  const deleteAdmission = (id) => {
    const updated = admissions.filter((record) => record.id !== id)
    setAdmissions(updated)
    localStorage.setItem('melrose-admissions', JSON.stringify(updated))
    void apiRequest('admissions', 'DELETE', { id }).catch(() => {})
  }

  const filteredAdmissions = admissions.filter((record) =>
    `${record.name} ${record.phone} ${record.className}`.toLowerCase().includes(admissionSearch.toLowerCase())
  )

  const saveFeeVoucher = (event) => {
    event.preventDefault()
    if (!feeVoucher.name.trim() || !feeVoucher.roll.trim()) return

    const feeAmount = Number(feeVoucher.feeAmount || 0)
    const discount = Number(feeVoucher.discount || 0)
    const paidAmount = Number(feeVoucher.paidAmount || 0)
    const netFee = Math.max(0, feeAmount - discount)
    const dueAmount = Math.max(0, netFee - paidAmount)
    const record = {
      id: `${Date.now()}-${feeVoucher.roll}`,
      ...feeVoucher,
      feeAmount,
      discount,
      paidAmount,
      netFee,
      dueAmount,
      savedAt: new Date().toISOString(),
    }

    const updated = [record, ...feeRecords]
    setFeeRecords(updated)
    localStorage.setItem('melrose-fees', JSON.stringify(updated))
    setFeeVoucher({ name: '', roll: '', className: '8th', month: 'December', year: '2026', feeAmount: '', discount: '', paidAmount: '', dueAmount: '', paymentMethod: 'Cash', date: getToday(), note: '' })

    void apiRequest('fees', 'POST', record).catch(() => {})
  }

  const deleteFeeRecord = (id) => {
    const updated = feeRecords.filter((record) => record.id !== id)
    setFeeRecords(updated)
    localStorage.setItem('melrose-fees', JSON.stringify(updated))
    void apiRequest('fees', 'DELETE', { id }).catch(() => {})
  }

  const filteredFeeRecords = feeRecords.filter((record) =>
    `${record.name} ${record.roll} ${record.className} ${record.month}`.toLowerCase().includes(feeSearch.toLowerCase())
  )

  const feeTotals = feeRecords.reduce((totals, record) => ({
    net: totals.net + Number(record.netFee || 0),
    paid: totals.paid + Number(record.paidAmount || 0),
    due: totals.due + Number(record.dueAmount || 0),
  }), { net: 0, paid: 0, due: 0 })

  const activeSection = getSectionConfig(student.className)

  const getWeightedBreakdown = (record) => {
    if (record.consolidatedBreakdown) return record.consolidatedBreakdown
    const learning = record.consolidated?.learning || { obtained: 0, total: 300 }
    const attendance = record.consolidated?.attendance || { obtained: 0, total: 138 }
    const activities = record.consolidated?.activities || { obtained: 0, total: 300 }
    const mid = (record.subjects || []).reduce((sum, item) => sum + Number(item.mid || 0), 0)
    const midTotal = (record.subjects || []).reduce((sum, item) => sum + Number(item.midTotal || 0), 0)
    const final = (record.subjects || []).reduce((sum, item) => sum + Number(item.final || 0), 0)
    const finalTotal = (record.subjects || []).reduce((sum, item) => sum + Number(item.finalTotal || 0), 0)
    const make = (item, weight) => { const percentage = item.total ? (item.obtained / item.total) * 100 : 0; return { ...item, weight, percentage, contribution: percentage * weight / 100 } }
    return {
      learning: make(learning, 10), attendance: make(attendance, 10), activities: make(activities, 10),
      mid: make({ obtained: mid, total: midTotal }, 30), final: make({ obtained: final, total: finalTotal }, 40),
    }
  }

  return (
    <>
      {!isOnline && <div className="status-banner offline">Offline mode — Melrose content remains available.</div>}
      {updateReady && <div className="status-banner update">A new Melrose update is available.<button type="button" onClick={() => applyUpdate?.(true)}>Update now</button></div>}
      {offlineReady && isOnline && !updateReady && <div className="status-banner ready">App is ready to use offline.</div>}
      <header className="site-header">
        <div className="topbar">
          <div className="container topbar-inner">
            <span>Faisal Town, Quetta • Est. 1998</span>
            <div><a href="#news">News</a><a href="#contact">Contact</a></div>
          </div>
        </div>
        <nav className="navbar container" aria-label="Main navigation">
          <a className="brand" href="#top" onClick={closeMenu}>
            <img className="crest" src="/melrose-logo.svg" alt="Melrose Public School crest" />
            <span><strong>Melrose</strong><small>Public School</small></span>
          </a>
          <button className="menu-button" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>☰</button>
          <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
            <a href="#academics" onClick={closeMenu}>Student Records</a>
            <a href="#admissions" onClick={closeMenu}>Admissions</a>
            <a href="#student-life" onClick={closeMenu}>Staff Directory</a>
            <a href="#results" onClick={closeMenu}>Results</a>
            <a href="#news" onClick={closeMenu}>News & Events</a>
            <a href="#fees" onClick={closeMenu}>Fees</a>
            <a className="nav-cta" href="#contact" onClick={closeMenu}>Inquire Now</a>
          </div>
        </nav>
      </header>

      <main id="top">
        <section className="hero-section">
          <div className="hero-overlay"></div>
          <div className="container hero-content">
            <p className="eyebrow light">Welcome to Melrose Public School</p>
            <h1>Learn with purpose.<br /><em>Grow with confidence.</em></h1>
            <p className="hero-text">A caring learning community where curiosity is encouraged, character is strengthened, and every student is known.</p>
            <div className="hero-actions">
              <a className="button primary" href="#admissions">Explore Admissions</a>
              <a className="button ghost" href="#academics">Discover Our School</a>
            </div>
          </div>
          <div className="hero-stat"><strong>28</strong><span>years of<br />excellence</span></div>
        </section>

        <section className="announcements" aria-label="Announcements">
          <div className="container announcement-inner">
            <span className="announcement-label">Latest</span>
            <p><strong>Winter recess begins December 19.</strong> View the complete academic calendar and important dates.</p>
            <a href="#news">View Calendar →</a>
          </div>
        </section>

        <section className="section academics management-section" id="academics">
          <div className="container">
            <div className="section-heading"><div><p className="eyebrow">Student Information</p><h2>Student Records</h2></div></div>
            <div className="management-layout">
              <form className="management-form" onSubmit={saveStudentRecord}><h3>Add Student Record</h3><div className="management-fields">
                <label>Student Name<input required value={studentRecord.name} onChange={(e) => setStudentRecord({ ...studentRecord, name: e.target.value })} /></label>
                <label>Roll Number<input required value={studentRecord.roll} onChange={(e) => setStudentRecord({ ...studentRecord, roll: e.target.value })} /></label>
                <label>Father Name<input value={studentRecord.father} onChange={(e) => setStudentRecord({ ...studentRecord, father: e.target.value })} /></label>
                <label>Class<select value={studentRecord.className} onChange={(e) => setStudentRecord({ ...studentRecord, className: e.target.value })}>{['K.G','1st','2nd','3rd','4th','5th','6th','7th','8th','9th','10th'].map((item) => <option key={item}>{item}</option>)}</select></label>
                <label>Present Days<input type="number" min="0" value={studentRecord.present} onChange={(e) => setStudentRecord({ ...studentRecord, present: e.target.value })} /></label>
                <label>Absent Days<input type="number" min="0" value={studentRecord.absent} onChange={(e) => setStudentRecord({ ...studentRecord, absent: e.target.value })} /></label>
                <label>Total Days<input type="number" min="1" value={studentRecord.totalDays} onChange={(e) => setStudentRecord({ ...studentRecord, totalDays: e.target.value })} /></label>
                <label>Monthly Fee<input type="number" min="0" value={studentRecord.feeMonthly} onChange={(e) => setStudentRecord({ ...studentRecord, feeMonthly: e.target.value })} /></label>
                <label>Fee Paid<input type="number" min="0" value={studentRecord.feePaid} onChange={(e) => setStudentRecord({ ...studentRecord, feePaid: e.target.value })} /></label>
                <label>Performance<input value={studentRecord.performance} onChange={(e) => setStudentRecord({ ...studentRecord, performance: e.target.value })} /></label>
              </div><button className="button dark" type="submit">Save Student Record</button></form>

              <div className="management-list"><div className="saved-header"><h3>All Student Reports</h3><input value={studentSearch} onChange={(e) => setStudentSearch(e.target.value)} placeholder="Search name or roll" /></div>
                {filteredStudentRecords.length === 0 && <p className="empty-state">No student records saved.</p>}
                {filteredStudentRecords.map((record) => { const total = Number(record.totalDays || 0); const present = Number(record.present || 0); const attendance = total ? ((present / total) * 100).toFixed(1) : '0.0'; const feeDue = Math.max(0, Number(record.feeMonthly || 0) - Number(record.feePaid || 0)); return <article className="student-report" key={record.id}><div className="student-report-head"><div><strong>{record.name}</strong><span>Roll {record.roll} • Class {record.className}</span></div><button type="button" onClick={() => deleteStudentRecord(record.id)} aria-label="Delete record">×</button></div><div className="student-report-grid"><div><span>Attendance</span><strong>{attendance}%</strong><small>{present}/{total} days</small></div><div><span>Fee Paid</span><strong>{record.feePaid || 0}</strong><small>of {record.feeMonthly || 0}</small></div><div><span>Remaining</span><strong>{feeDue}</strong><small>fee due</small></div><div><span>Performance</span><strong>{record.performance}</strong><small>{record.father ? `S/O ${record.father}` : 'Student report'}</small></div></div></article> })}
              </div>
            </div>
          </div>
        </section>

        <section className="section welcome">
          <div className="container welcome-grid">
            <div className="campus-visual" role="img" aria-label="Illustration of the school campus">
              <div className="sun"></div><div className="building"><span>M</span></div><div className="ground"></div>
            </div>
            <div className="welcome-copy">
              <p className="eyebrow">A Place to Belong</p>
              <h2>Every child. Every chance. Every day.</h2>
              <p>From the first bell to the final classroom conversation, Melrose is built around meaningful relationships and high expectations.</p>
              <ul><li>Dedicated and experienced educators</li><li>Inclusive, joyful learning environment</li><li>Strong partnerships with families</li></ul>
              <a className="button dark" href="#contact">Meet Our Community</a>
            </div>
          </div>
        </section>

        <section className="section admissions management-section" id="admissions">
          <div className="container">
            <div className="section-heading"><div><p className="eyebrow">New & Previous Applications</p><h2>Admission Management</h2></div></div>
            <div className="management-layout">
              <form className="management-form admission-entry-form" onSubmit={saveAdmission}><h3>Admission Form</h3><div className="admission-form-grid">
                <label>Date<input type="date" value={admission.date} onChange={(e) => setAdmission({ ...admission, date: e.target.value })} /></label>
                <label>Class<select value={admission.className} onChange={(e) => setAdmission({ ...admission, className: e.target.value })}>{['Nursery','K.G','1st','2nd','3rd','4th','5th','6th','7th','8th','9th','10th'].map((item) => <option key={item}>{item}</option>)}</select></label>
                <label>Admission No.<input value={admission.admissionNo} onChange={(e) => setAdmission({ ...admission, admissionNo: e.target.value })} /></label>
                <label>Student Name<input required value={admission.name} onChange={(e) => setAdmission({ ...admission, name: e.target.value })} /></label>
                <label>Father's Name<input value={admission.father} onChange={(e) => setAdmission({ ...admission, father: e.target.value })} /></label>
                <label>Father's CNIC<input value={admission.fatherCnic} onChange={(e) => setAdmission({ ...admission, fatherCnic: e.target.value })} /></label>
                <label>Student B-Form / CNIC<input value={admission.studentBform} onChange={(e) => setAdmission({ ...admission, studentBform: e.target.value })} /></label>
                <label>Date of Birth<input type="date" value={admission.dob} onChange={(e) => setAdmission({ ...admission, dob: e.target.value })} /></label>
                <label>Cell / WhatsApp<input required value={admission.phone} onChange={(e) => setAdmission({ ...admission, phone: e.target.value })} /></label>
                <label>Religion<input value={admission.religion} onChange={(e) => setAdmission({ ...admission, religion: e.target.value })} /></label>
                <label>Caste<input value={admission.caste} onChange={(e) => setAdmission({ ...admission, caste: e.target.value })} /></label>
                <label>Admission Fee<input type="number" min="0" value={admission.admissionFee} onChange={(e) => setAdmission({ ...admission, admissionFee: e.target.value })} /></label>
                <label>Paid Fee<input type="number" min="0" value={admission.paidFee} onChange={(e) => setAdmission({ ...admission, paidFee: e.target.value })} /></label>
                <label>Status<input value={admission.status} onChange={(e) => setAdmission({ ...admission, status: e.target.value })} /></label>
                <label className="wide-field">Full Address<textarea value={admission.address} onChange={(e) => setAdmission({ ...admission, address: e.target.value })} /></label>
                <label className="wide-field">Name of Last Attended School<input value={admission.lastSchool} onChange={(e) => setAdmission({ ...admission, lastSchool: e.target.value })} /></label>
              </div><button className="button dark" type="submit">Save Admission & Prepare Print</button></form>

              <div className="management-list"><div className="saved-header"><h3>Admission Records</h3><input value={admissionSearch} onChange={(e) => setAdmissionSearch(e.target.value)} placeholder="Search name, phone or class" /></div>
                {filteredAdmissions.length === 0 && <p className="empty-state">No admission records saved.</p>}
                {filteredAdmissions.map((record) => { const remaining = Math.max(0, Number(record.admissionFee || 0) - Number(record.paidFee || 0)); return <article className="admission-record" key={record.id} onClick={() => { setSelectedAdmission(record); window.print() }} title="Preview and print"><div className="student-report-head"><div><strong>{record.name}</strong><span>Class {record.className} • {record.phone}</span></div><button type="button" onClick={() => deleteAdmission(record.id)} aria-label="Delete admission">×</button></div><div className="admission-record-grid"><div><span>Status</span><strong>{record.status}</strong></div><div><span>Date</span><strong>{record.date}</strong></div><div><span>Fee Paid</span><strong>{record.paidFee || 0}</strong></div><div><span>Remaining</span><strong>{remaining}</strong></div></div>{record.address && <p className="admission-address">{record.address}</p>}</article> })}
              </div>
            </div>
          </div>
        </section>

        {selectedAdmission && (<div className="admission-print-wrap"><div className="admission-print-form" id="admission-print-form">
              <header className="admission-print-header"><img src="/melrose-logo.png" alt="Melrose crest" /><div><h3>MELROSE</h3><strong>PUBLIC HIGH SCHOOL</strong></div><div className="admission-photo">Photo</div></header>
              <div className="admission-print-meta"><span>Date: {selectedAdmission.date || '________'}</span><span>Class: {selectedAdmission.className || '________'}</span><strong>Admission No: {selectedAdmission.admissionNo || '________'}</strong></div>
              <h2>ADMISSION FORM</h2><p className="admission-instruction">Please fill all fields in capital letters and attach the required documents.</p>
              <div className="admission-lines">
                <label>1. Admission No.<span>{selectedAdmission.admissionNo}</span></label><label>2. Name of Student<span>{selectedAdmission.name}</span></label><label>3. Father's Name<span>{selectedAdmission.father}</span></label>
                <label>4. Father's CNIC<span>{selectedAdmission.fatherCnic}</span></label><label>5. Student B-Form / CNIC<span>{selectedAdmission.studentBform}</span></label><label>6. Date of Birth<span>{selectedAdmission.dob}</span></label>
                <label>7. Religion / Caste<span>{selectedAdmission.religion} / {selectedAdmission.caste}</span></label><label>8. Cell / WhatsApp<span>{selectedAdmission.phone}</span></label><label>9. Full Address<span>{selectedAdmission.address}</span></label>
                <label>10. Last Attended School<span>{selectedAdmission.lastSchool}</span></label>
              </div>
              <div className="admission-under-taking"><strong>UNDER TAKING:</strong><p>I agree to the terms and regulations of the school and promise to pay all fees and other charges monthly in advance.</p></div>
              <footer className="admission-signatures"><span>Signature of the Principal</span><span>Signature of Guardian</span></footer>
            </div><button type="button" className="button primary print-button" onClick={() => window.print()}>Print Admission Form</button></div>)}

        <section className="section fee-section management-section" id="fees">
          <div className="container">
            <div className="section-heading"><div><p className="eyebrow">Fee Collection</p><h2>Fees & Dues</h2></div></div>
            <div className="fee-summary"><article><span>Total Net Fee</span><strong>{feeTotals.net}</strong></article><article><span>Fee Collected</span><strong>{feeTotals.paid}</strong></article><article className="due-summary"><span>Unpaid / Remaining</span><strong>{feeTotals.due}</strong></article></div>
            <div className="management-layout">
              <form className="management-form fee-form" onSubmit={saveFeeVoucher}><h3>New Fee Voucher</h3><div className="management-fields">
                <label>Student Name<input required value={feeVoucher.name} onChange={(e) => setFeeVoucher({ ...feeVoucher, name: e.target.value })} /></label>
                <label>Roll Number<input required value={feeVoucher.roll} onChange={(e) => setFeeVoucher({ ...feeVoucher, roll: e.target.value })} /></label>
                <label>Class<select value={feeVoucher.className} onChange={(e) => setFeeVoucher({ ...feeVoucher, className: e.target.value })}>{['Nursery','K.G','1st','2nd','3rd','4th','5th','6th','7th','8th','9th','10th'].map((item) => <option key={item}>{item}</option>)}</select></label>
                <label>Fee Month<select value={feeVoucher.month} onChange={(e) => setFeeVoucher({ ...feeVoucher, month: e.target.value })}>{['January','February','March','April','May','June','July','August','September','October','November','December'].map((item) => <option key={item}>{item}</option>)}</select></label>
                <label>Year<input value={feeVoucher.year} onChange={(e) => setFeeVoucher({ ...feeVoucher, year: e.target.value })} /></label>
                <label>Payment Date<input type="date" value={feeVoucher.date} onChange={(e) => setFeeVoucher({ ...feeVoucher, date: e.target.value })} /></label>
                <label>Fee Amount<input type="number" min="0" value={feeVoucher.feeAmount} onChange={(e) => setFeeVoucher({ ...feeVoucher, feeAmount: e.target.value })} /></label>
                <label>Discount<input type="number" min="0" value={feeVoucher.discount} onChange={(e) => setFeeVoucher({ ...feeVoucher, discount: e.target.value })} /></label>
                <label>Paid Amount<input type="number" min="0" value={feeVoucher.paidAmount} onChange={(e) => setFeeVoucher({ ...feeVoucher, paidAmount: e.target.value })} /></label>
                <label>Payment Method<input value={feeVoucher.paymentMethod} onChange={(e) => setFeeVoucher({ ...feeVoucher, paymentMethod: e.target.value })} /></label>
                <label className="wide-field">Note<textarea value={feeVoucher.note} onChange={(e) => setFeeVoucher({ ...feeVoucher, note: e.target.value })} /></label>
              </div><button className="button dark" type="submit">Save Fee Voucher</button></form>
              <div className="management-list"><div className="saved-header"><h3>Fee Records</h3><input value={feeSearch} onChange={(e) => setFeeSearch(e.target.value)} placeholder="Search name, roll or month" /></div>
                {filteredFeeRecords.length === 0 && <p className="empty-state">No fee records saved.</p>}
                {filteredFeeRecords.map((record) => <article className="fee-record" key={record.id}><div className="student-report-head"><div><strong>{record.name}</strong><span>Roll {record.roll} • Class {record.className} • {record.month} {record.year}</span></div><button type="button" onClick={() => deleteFeeRecord(record.id)} aria-label="Delete fee record">×</button></div><div className="fee-record-grid"><div><span>Net Fee</span><strong>{record.netFee}</strong></div><div><span>Paid</span><strong>{record.paidAmount}</strong></div><div className={record.dueAmount > 0 ? 'fee-due' : ''}><span>Remaining</span><strong>{record.dueAmount}</strong></div><div><span>Method</span><strong>{record.paymentMethod}</strong></div></div><p className="fee-meta">Voucher date: {record.date}{record.discount > 0 ? ` • Discount: ${record.discount}` : ''}{record.note ? ` • ${record.note}` : ''}</p></article>)}
              </div>
            </div>
          </div>
        </section>

        <section className="section student-life" id="student-life">
          <div className="container">
            <div className="section-heading"><div><p className="eyebrow">Meet Our Educators</p><h2>Staff Directory</h2></div><a className="text-link" href="#contact">Contact staff →</a></div>
            <div className="life-grid staff-grid">
              {staff.map((member) => <article className="staff-card" key={member.name}><div className="staff-avatar"><span>{member.initials}</span></div><div className="staff-info"><span>{member.department}</span><h3>{member.name}</h3><p>{member.education}</p></div></article>)}
            </div>
          </div>
        </section>

        <section className="section result-section" id="results">
          <div className="container">
            <div className="section-heading"><div><p className="eyebrow">Student Records</p><h2>Result Management</h2></div></div>
            <div className="result-layout">
              <form className="result-form" onSubmit={saveResult}>
                <h3>Enter Student Result</h3>
                <div className="result-section-badge" style={{ background: activeSection.light, color: activeSection.color, borderColor: activeSection.color }}><strong>{activeSection.section}</strong><span>{student.className}</span></div>
                <div className="student-fields">
                  <label>Student Name<input required value={student.name} onChange={(event) => setStudent({ ...student, name: event.target.value })} placeholder="Student full name" /></label>
                  <label>Roll Number<input required value={student.roll} onChange={(event) => setStudent({ ...student, roll: event.target.value })} placeholder="Example: 101" /></label>
                  <label>Father's Name<input value={student.father} onChange={(event) => setStudent({ ...student, father: event.target.value })} placeholder="Father or guardian name" /></label>
                  <label>Class<select value={student.className} onChange={(event) => { const nextClass = event.target.value; setStudent({ ...student, className: nextClass }); setMarks(createMarks(getSectionConfig(nextClass).subjects)) }}>{['Nursery','Prep','K.G','1st','2nd','3rd','4th','5th','6th','7th','8th','9th','10th'].map((item) => <option key={item}>{item}</option>)}</select></label>
                  <label>Session<input value={student.session} onChange={(event) => setStudent({ ...student, session: event.target.value })} /></label>
                  <label>Term<input value={student.term} onChange={(event) => setStudent({ ...student, term: event.target.value })} /></label>
                </div>
                <div className="consolidated-marks">
                  <h4>Consolidated Assessment</h4>
                  <div className="consolidated-grid">
                    <label>Learning Assessment<input type="number" min="0" value={extraMarks.learningObtained} onChange={(e) => setExtraMarks({ ...extraMarks, learningObtained: e.target.value })} placeholder="Obtained" /><input type="number" min="1" value={extraMarks.learningTotal} onChange={(e) => setExtraMarks({ ...extraMarks, learningTotal: e.target.value })} /></label>
                    <label>Yearly Attendance<input type="number" min="0" value={extraMarks.attendanceObtained} onChange={(e) => setExtraMarks({ ...extraMarks, attendanceObtained: e.target.value })} placeholder="Obtained" /><input type="number" min="1" value={extraMarks.attendanceTotal} onChange={(e) => setExtraMarks({ ...extraMarks, attendanceTotal: e.target.value })} /></label>
                    <label>Activities<input type="number" min="0" value={extraMarks.activitiesObtained} onChange={(e) => setExtraMarks({ ...extraMarks, activitiesObtained: e.target.value })} placeholder="Obtained" /><input type="number" min="1" value={extraMarks.activitiesTotal} onChange={(e) => setExtraMarks({ ...extraMarks, activitiesTotal: e.target.value })} /></label>
                  </div>
                  <h4>Attendance Days</h4>
                  <div className="attendance-grid"><label>Present Days<input type="number" min="0" value={extraMarks.presentDays} onChange={(e) => setExtraMarks({ ...extraMarks, presentDays: e.target.value })} /></label><label>Absent Days<input type="number" min="0" value={extraMarks.absentDays} onChange={(e) => setExtraMarks({ ...extraMarks, absentDays: e.target.value })} /></label><label>Total Days<input type="number" min="1" value={extraMarks.totalDays} onChange={(e) => setExtraMarks({ ...extraMarks, totalDays: e.target.value })} /></label></div>
                </div>
                <div className="marks-grid">
                  {getSectionConfig(student.className).subjects.map((subject) => <div className="subject-marks" key={subject}><strong>{subject}</strong><div><label>Mid Obtained<input type="number" min="0" value={marks[subject]?.mid || ''} onChange={(e) => updateMark(subject, 'mid', e.target.value)} /></label><label>Mid Total<input type="number" min="1" value={marks[subject]?.midTotal || 50} onChange={(e) => updateMark(subject, 'mid', e.target.value, 'total')} /></label><label>Final Obtained<input type="number" min="0" value={marks[subject]?.final || ''} onChange={(e) => updateMark(subject, 'final', e.target.value)} /></label><label>Final Total<input type="number" min="1" value={marks[subject]?.finalTotal || 50} onChange={(e) => updateMark(subject, 'final', e.target.value, 'total')} /></label></div></div>)}
                </div>
                <button className="button dark result-save" type="submit">Save & Generate Result</button>
              </form>

              <aside className="saved-results">
                <div className="saved-header"><h3>Saved Results</h3><input aria-label="Search saved results" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name or roll" /></div>
                <div className="result-list">
                  {filteredResults.length === 0 && <p className="empty-state">No saved result found.</p>}
                  {filteredResults.map((record) => <article className="saved-result" key={record.id}><button type="button" className="result-select" onClick={() => setSelectedResult(record)}><strong>{record.name}</strong><span>Roll {record.roll} • Class {record.className} • {record.section || getSectionConfig(record.className).section}</span><b>{record.percentage}% — {record.grade}</b></button><button type="button" className="result-delete" aria-label={`Delete ${record.name}`} onClick={() => deleteResult(record.id)}>×</button></article>)}
                </div>
              </aside>
            </div>

            {selectedResult && <div className="report-card-wrap">
              <div className="report-card" id="report-card" style={{ borderColor: selectedResult.sectionColor || getSectionConfig(selectedResult.className).color }}>
                <header className="report-header"><img src="/melrose-logo.png" alt="Melrose Public School crest" /><div><h3>Melrose Public School</h3><p>Innovating Education</p></div><div className="report-term"><span>{selectedResult.term}</span><strong>Result Card</strong></div></header>
                <div className="report-section-name" style={{ color: selectedResult.sectionColor || getSectionConfig(selectedResult.className).color }}>{selectedResult.section || getSectionConfig(selectedResult.className).section}</div>
                <div className="report-meta"><div><span>Student Name</span><strong>{selectedResult.name}</strong></div><div><span>Roll Number</span><strong>{selectedResult.roll}</strong></div><div><span>Father's Name</span><strong>{selectedResult.father || '—'}</strong></div><div><span>Class</span><strong>{selectedResult.className}</strong></div><div><span>Session</span><strong>{selectedResult.session}</strong></div></div>
                {(() => {
                  const breakdown = getWeightedBreakdown(selectedResult)
                  const rows = [['Learning Assessment', breakdown.learning], ['Yearly Attendance', breakdown.attendance], ['Activities', breakdown.activities], ['Mid Term Examination', breakdown.mid], ['Final Term Examination', breakdown.final]]
                  const weightedPercentage = rows.reduce((sum, [, value]) => sum + Number(value.contribution || 0), 0)
                  return <><table className="consolidated-table"><thead><tr><th>Assessment</th><th>Total</th><th>Obtained</th><th>Percentage</th><th>Weight</th><th>Weighted Marks</th></tr></thead><tbody>{rows.map(([label, value]) => <tr key={label}><td>{label}</td><td>{Number(value.total || 0).toFixed(2)}</td><td>{Number(value.obtained || 0).toFixed(2)}</td><td>{Number(value.percentage || 0).toFixed(2)}%</td><td>{value.weight}%</td><td>{Number(value.contribution || 0).toFixed(2)}</td></tr>)}</tbody></table><div className="weighted-grand-total"><span>Grand Total</span><strong>{weightedPercentage.toFixed(2)} / 100</strong><span>Percentage</span><strong>{weightedPercentage.toFixed(2)}%</strong><span>Grade</span><strong>{getGrade(weightedPercentage).grade}</strong></div></>
                })()}
                <div className="report-summary"><div><span>Mid Term</span><strong>{getWeightedBreakdown(selectedResult).mid.obtained} / {getWeightedBreakdown(selectedResult).mid.total}</strong></div><div><span>Final Term</span><strong>{getWeightedBreakdown(selectedResult).final.obtained} / {getWeightedBreakdown(selectedResult).final.total}</strong></div><div><span>Weighted Percentage</span><strong>{selectedResult.percentage}%</strong></div><div><span>Attendance</span><strong>{selectedResult.attendance}</strong></div></div>
                <table className="report-table"><thead><tr><th>Subject</th><th>Mid Term</th><th>Final Term</th><th>Obtained</th><th>Total</th><th>Percentage</th><th>Remarks</th></tr></thead><tbody>{selectedResult.subjects.map((item) => { const subjectPercent = item.total ? (item.obtained / item.total) * 100 : 0; return <tr key={item.name}><td>{item.name}</td><td>{item.mid}/{item.midTotal}</td><td>{item.final}/{item.finalTotal}</td><td>{item.obtained}</td><td>{item.total}</td><td>{subjectPercent.toFixed(1)}%</td><td>{getGrade(subjectPercent).remarks}</td></tr> })}</tbody></table>
                <footer className="report-footer"><span>Class Teacher's Sign</span><span>Principal's Sign</span></footer>
              </div>
              <button type="button" className="button primary print-button" onClick={() => window.print()}>Print Result Card</button>
            </div>}
          </div>
        </section>

        <section className="testimonial">
          <div className="container testimonial-inner">
            <span className="quote-mark">“</span>
            <blockquote>Melrose has given our children a place where they feel challenged, supported, and truly understood.</blockquote>
            <p><strong>MELROSE PUBLIC SCHOOL COMMUNITY</strong><br />Serving Faisal Town since 1998</p>
          </div>
        </section>

        <section className="section news" id="news">
          <div className="container">
            <div className="section-heading"><div><p className="eyebrow">Stay Connected</p><h2>News & Events</h2></div><a className="text-link" href="#contact">View calendar →</a></div>
            <div className="news-layout">
              <div className="event-list">
                {events.map((event) => <article className="event" key={event.title}><time><strong>{event.day}</strong><span>{event.month}</span></time><div><span>{event.type}</span><h3>{event.title}</h3></div></article>)}
              </div>
              <div className="news-list">
                {news.map((item) => <article key={item.title}><span>{item.label}</span><h3>{item.title}</h3><time>{item.date}</time></article>)}
              </div>
            </div>
          </div>
        </section>

        <section className="contact" id="contact">
          <div className="container contact-grid">
            <div><p className="eyebrow light">Get in Touch</p><h2>We’d love to hear from you.</h2></div>
            <div><strong>Melrose Public School</strong><p>Faisal Town<br />Quetta, Pakistan</p></div>
            <div><strong>Contact</strong><p>(555) 014-2200<br />hello@melroseps.org</p></div>
          </div>
        </section>
      </main>

      <footer><div className="container footer-inner"><p>© 2026 Melrose Public School</p><div><a href="#top">Privacy</a><a href="#top">Accessibility</a></div></div></footer>
    </>
  )
}

export default App
