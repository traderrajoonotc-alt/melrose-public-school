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

const defaultSubjects = ['English', 'Urdu', 'Mathematics', 'Science', 'Islamiyat', 'Computer', 'Social Studies', 'General Knowledge']

const getGrade = (percentage) => {
  if (percentage >= 90) return { grade: 'A+', remarks: 'Outstanding' }
  if (percentage >= 75) return { grade: 'A', remarks: 'Excellent' }
  if (percentage >= 60) return { grade: 'B', remarks: 'Very Good' }
  if (percentage >= 50) return { grade: 'C', remarks: 'Good' }
  if (percentage >= 40) return { grade: 'D', remarks: 'Satisfactory' }
  if (percentage >= 35) return { grade: 'E', remarks: 'Needs Improvement' }
  return { grade: 'F', remarks: 'Fail' }
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  const [offlineReady, setOfflineReady] = useState(false)
  const [updateReady, setUpdateReady] = useState(false)
  const [applyUpdate, setApplyUpdate] = useState(null)
  const [student, setStudent] = useState({ name: '', roll: '', father: '', className: '8th', session: '2026-27', term: 'Annual' })
  const [marks, setMarks] = useState(() => Object.fromEntries(defaultSubjects.map((subject) => [subject, ''])))
  const [savedResults, setSavedResults] = useState(() => {
    try { return JSON.parse(localStorage.getItem('melrose-results') || '[]') } catch { return [] }
  })
  const [selectedResult, setSelectedResult] = useState(null)
  const [search, setSearch] = useState('')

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

  const closeMenu = () => setMenuOpen(false)

  const updateMark = (subject, value) => {
    const number = value === '' ? '' : Math.min(100, Math.max(0, Number(value)))
    setMarks((current) => ({ ...current, [subject]: number }))
  }

  const saveResult = (event) => {
    event.preventDefault()
    if (!student.name.trim() || !student.roll.trim()) return

    const subjects = defaultSubjects.map((subject) => ({
      name: subject,
      obtained: Number(marks[subject] || 0),
      total: 100,
    }))
    const obtained = subjects.reduce((sum, item) => sum + item.obtained, 0)
    const total = subjects.length * 100
    const percentage = (obtained / total) * 100
    const grade = getGrade(percentage)
    const record = {
      id: `${Date.now()}-${student.roll}`,
      ...student,
      subjects,
      obtained,
      total,
      percentage: Number(percentage.toFixed(2)),
      ...grade,
      attendance: '95%',
      savedAt: new Date().toISOString(),
    }

    const updated = [record, ...savedResults]
    setSavedResults(updated)
    localStorage.setItem('melrose-results', JSON.stringify(updated))
    setSelectedResult(record)
  }

  const deleteResult = (id) => {
    const updated = savedResults.filter((record) => record.id !== id)
    setSavedResults(updated)
    localStorage.setItem('melrose-results', JSON.stringify(updated))
    if (selectedResult?.id === id) setSelectedResult(null)
  }

  const filteredResults = savedResults.filter((record) =>
    `${record.name} ${record.roll} ${record.className}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <>
      {!isOnline && <div className="status-banner offline">Offline mode — Melrose content remains available.</div>}
      {updateReady && <div className="status-banner update">A new Melrose update is available.<button type="button" onClick={() => applyUpdate?.(true)}>Update now</button></div>}
      {offlineReady && isOnline && !updateReady && <div className="status-banner ready">App is ready to use offline.</div>}
      <header className="site-header">
        <div className="topbar">
          <div className="container topbar-inner">
            <span>Melrose, Illinois • Est. 1954</span>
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
            <a href="#academics" onClick={closeMenu}>Academics</a>
            <a href="#admissions" onClick={closeMenu}>Admissions</a>
            <a href="#student-life" onClick={closeMenu}>Student Life</a>
            <a href="#results" onClick={closeMenu}>Results</a>
            <a href="#news" onClick={closeMenu}>News & Events</a>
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
          <div className="hero-stat"><strong>72</strong><span>years of<br />excellence</span></div>
        </section>

        <section className="announcements" aria-label="Announcements">
          <div className="container announcement-inner">
            <span className="announcement-label">Latest</span>
            <p><strong>Winter recess begins December 19.</strong> View the complete academic calendar and important dates.</p>
            <a href="#news">View Calendar →</a>
          </div>
        </section>

        <section className="section academics" id="academics">
          <div className="container two-col">
            <div>
              <p className="eyebrow">Our Approach</p>
              <h2>Education that sees the whole student.</h2>
              <p className="lead">Our academic program combines rigorous learning with individual support, helping students discover strengths and develop a lifelong love of learning.</p>
              <a className="text-link" href="#student-life">Explore academics →</a>
            </div>
            <div className="program-grid">
              <article><span>01</span><h3>Elementary</h3><p>Kindergarten through Grade 5</p></article>
              <article><span>02</span><h3>Middle School</h3><p>Grades 6 through 8</p></article>
              <article><span>03</span><h3>Enrichment</h3><p>Arts, STEM, athletics & clubs</p></article>
              <article><span>04</span><h3>Student Support</h3><p>Individualized learning pathways</p></article>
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

        <section className="section admissions" id="admissions">
          <div className="container admissions-inner">
            <p className="eyebrow light">Admissions</p>
            <h2>Come see what makes Melrose special.</h2>
            <p>Applications for the 2027–28 school year are now open.</p>
            <div className="admission-actions"><a className="button primary" href="#contact">Start an Application</a><a className="button ghost" href="#contact">Schedule a Tour</a></div>
          </div>
        </section>

        <section className="section student-life" id="student-life">
          <div className="container">
            <div className="section-heading"><div><p className="eyebrow">Beyond the Classroom</p><h2>Life at Melrose</h2></div><a className="text-link" href="#news">View all activities →</a></div>
            <div className="life-grid">
              <article className="life-card sports"><div className="card-art">◆</div><div><span>ATHLETICS</span><h3>Teamwork on and off the field</h3></div></article>
              <article className="life-card arts"><div className="card-art">♪</div><div><span>PERFORMING ARTS</span><h3>Creative confidence takes center stage</h3></div></article>
              <article className="life-card clubs"><div className="card-art">✦</div><div><span>CLUBS & LEADERSHIP</span><h3>Follow passions. Build community.</h3></div></article>
            </div>
          </div>
        </section>

        <section className="section result-section" id="results">
          <div className="container">
            <div className="section-heading"><div><p className="eyebrow">Student Records</p><h2>Result Management</h2></div></div>
            <div className="result-layout">
              <form className="result-form" onSubmit={saveResult}>
                <h3>Enter Student Result</h3>
                <div className="student-fields">
                  <label>Student Name<input required value={student.name} onChange={(event) => setStudent({ ...student, name: event.target.value })} placeholder="Student full name" /></label>
                  <label>Roll Number<input required value={student.roll} onChange={(event) => setStudent({ ...student, roll: event.target.value })} placeholder="Example: 101" /></label>
                  <label>Father's Name<input value={student.father} onChange={(event) => setStudent({ ...student, father: event.target.value })} placeholder="Father or guardian name" /></label>
                  <label>Class<select value={student.className} onChange={(event) => setStudent({ ...student, className: event.target.value })}>{['K.G','1st','2nd','3rd','4th','5th','6th','7th','8th','9th','10th'].map((item) => <option key={item}>{item}</option>)}</select></label>
                  <label>Session<input value={student.session} onChange={(event) => setStudent({ ...student, session: event.target.value })} /></label>
                  <label>Term<select value={student.term} onChange={(event) => setStudent({ ...student, term: event.target.value })}><option>Mid Term</option><option>Annual</option><option>First Term</option><option>Second Term</option></select></label>
                </div>
                <div className="marks-grid">
                  {defaultSubjects.map((subject) => <label key={subject}>{subject}<input type="number" min="0" max="100" value={marks[subject]} onChange={(event) => updateMark(subject, event.target.value)} placeholder="0" /></label>)}
                </div>
                <button className="button dark result-save" type="submit">Save & Generate Result</button>
              </form>

              <aside className="saved-results">
                <div className="saved-header"><h3>Saved Results</h3><input aria-label="Search saved results" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name or roll" /></div>
                <div className="result-list">
                  {filteredResults.length === 0 && <p className="empty-state">No saved result found.</p>}
                  {filteredResults.map((record) => <article className="saved-result" key={record.id}><button type="button" className="result-select" onClick={() => setSelectedResult(record)}><strong>{record.name}</strong><span>Roll {record.roll} • Class {record.className}</span><b>{record.percentage}% — {record.grade}</b></button><button type="button" className="result-delete" aria-label={`Delete ${record.name}`} onClick={() => deleteResult(record.id)}>×</button></article>)}
                </div>
              </aside>
            </div>

            {selectedResult && <div className="report-card-wrap">
              <div className="report-card" id="report-card">
                <header className="report-header"><img src="/melrose-logo.svg" alt="Melrose Public School crest" /><div><h3>Melrose Public School</h3><p>Innovating Education</p></div><div className="report-term"><span>{selectedResult.term}</span><strong>Result Card</strong></div></header>
                <div className="report-meta"><div><span>Student Name</span><strong>{selectedResult.name}</strong></div><div><span>Roll Number</span><strong>{selectedResult.roll}</strong></div><div><span>Father's Name</span><strong>{selectedResult.father || '—'}</strong></div><div><span>Class</span><strong>{selectedResult.className}</strong></div><div><span>Session</span><strong>{selectedResult.session}</strong></div></div>
                <table className="report-table"><thead><tr><th>Subject</th><th>Obtained</th><th>Total</th><th>Percentage</th><th>Remarks</th></tr></thead><tbody>{selectedResult.subjects.map((item) => { const subjectPercent = (item.obtained / item.total) * 100; return <tr key={item.name}><td>{item.name}</td><td>{item.obtained}</td><td>{item.total}</td><td>{subjectPercent.toFixed(1)}%</td><td>{getGrade(subjectPercent).remarks}</td></tr> })}</tbody></table>
                <div className="report-summary"><div><span>Grand Total</span><strong>{selectedResult.obtained} / {selectedResult.total}</strong></div><div><span>Percentage</span><strong>{selectedResult.percentage}%</strong></div><div><span>Grade</span><strong>{selectedResult.grade}</strong></div><div><span>Attendance</span><strong>{selectedResult.attendance}</strong></div></div>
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
            <p><strong>THE MARTINEZ FAMILY</strong><br />Melrose families since 2018</p>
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
            <div><strong>Melrose Public School</strong><p>2400 Oakwood Avenue<br />Melrose, IL 60160</p></div>
            <div><strong>Contact</strong><p>(555) 014-2200<br />hello@melroseps.org</p></div>
          </div>
        </section>
      </main>

      <footer><div className="container footer-inner"><p>© 2026 Melrose Public School</p><div><a href="#top">Privacy</a><a href="#top">Accessibility</a></div></div></footer>
    </>
  )
}

export default App
