import React, { useEffect, useState } from 'react'
import StudentRow from './StudentRow'

const tabs = ['Student Management', 'Dashboard', 'Students']

function parseTab(hash){
  const key = hash.replace('#','').toLowerCase()
  if(key === 'dashboard') return 'Dashboard'
  if(key === 'students') return 'Students'
  return 'Student Management'
}

export default function App(){
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [activeTab, setActiveTab] = useState(parseTab(window.location.hash))
  const [newStudent, setNewStudent] = useState({ name: '', age: '', email: '' })
  const [saving, setSaving] = useState(false)

  const fetchStudents = async ()=>{
    setLoading(true)
    try {
      const res = await fetch('http://localhost:5000/students')
      if (!res.ok) throw new Error('Failed to load students')
      const data = await res.json()
      setStudents(data)
    } catch(e){
      console.error(e)
    } finally { setLoading(false) }
  }

  useEffect(()=>{
    fetchStudents()
    const onHashChange = ()=>{
      const nextTab = parseTab(window.location.hash)
      setActiveTab(nextTab)
      if(nextTab !== 'Students') setShowAdd(false)
    }
    window.addEventListener('hashchange', onHashChange)
    return ()=> window.removeEventListener('hashchange', onHashChange)
  }, [])

  function goTo(tab){
    window.location.hash = tab === 'Student Management' ? '' : tab.toLowerCase().replace(/ /g, '-')
  }

  function onChange(e){
    const { name, value } = e.target
    setNewStudent(prev => ({ ...prev, [name]: value }))
  }

  async function addStudent(){
    if (!newStudent.name || !newStudent.email || !newStudent.age) return
    setSaving(true)
    try {
      const res = await fetch('http://localhost:5000/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newStudent.name,
          age: Number(newStudent.age),
          email: newStudent.email
        })
      })
      if (!res.ok) throw new Error('Failed to add student')
      setNewStudent({ name: '', age: '', email: '' })
      setShowAdd(false)
      fetchStudents()
    } catch(e){
      console.error(e)
    } finally { setSaving(false) }
  }

  return (
    <div className="app page-layout">
      <header className="topbar">
        <div className="topbar-brand"><h1>Student Management</h1></div>
        <div className="topbar-links">
          {tabs.map(tab => (
            <button
              key={tab}
              className={`topbar-link ${activeTab===tab ? 'active' : ''}`}
              onClick={()=>goTo(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
      </header>

      <div className="page-content">
        <main>
        {activeTab === 'Student Management' && (
          <div className="page-intro">
            <div className="page-intro-title">Student Management</div>
            <p className="page-intro-text">
              Manage your student roster from one place. Use this section to get a quick overview of the system's purpose and then navigate to the Students page when you want to add, edit, or remove records.
            </p>
            <p className="page-intro-text">
              The Dashboard provides analytics and trends, while the Students page lets you work directly with each student record. This module is designed to keep enrollment data clean, accurate, and easy to manage.
            </p>
            <p className="page-intro-text">
              Use the navigation above to switch pages, and return here anytime for a brief description of how the student management tools are organized.
            </p>
          </div>
        )}

        {loading ? (
          <div className="info">Loading...</div>
        ) : activeTab === 'Dashboard' ? (
          <>
            <div className="page-intro">
              <div className="page-intro-title">Dashboard</div>
              <p className="page-intro-text">
                View high-level student data and summary insights here. The dashboard gives you a snapshot of current enrollment and activity so you can act faster.
              </p>
              <p className="page-intro-text">
                Use these metrics to spot trends, understand classroom size, and track student engagement at a glance.
              </p>
            </div>
            <div className="dashboard-grid">
              <div className="dashboard-card">
                <div className="card-title">Total Students</div>
                <div className="card-value">{students.length}</div>
              </div>
            <div className="dashboard-card">
              <div className="card-title">Average Age</div>
              <div className="card-value">{students.length ? (students.reduce((sum, s) => sum + Number(s.age), 0) / students.length).toFixed(1) : 0}</div>
            </div>
            <div className="dashboard-card">
              <div className="card-title">Latest Student</div>
              <div className="card-value">{students.length ? students[students.length-1].name : 'None'}</div>
            </div>
            <div className="dashboard-card">
              <div className="card-title">Total Email Contacts</div>
              <div className="card-value">{students.filter(s => s.email).length}</div>
            </div>
          </div>
          </>
        ) : activeTab === 'Students' ? (
          <>
            <div className="page-intro">
              <div className="page-intro-title">Students</div>
              <p className="page-intro-text">
                Manage individual student records here. Add new students, update details, or remove records as needed.
              </p>
              <p className="page-intro-text">
                Use the table below to quickly see student names, ages, and email addresses. Edit inline or delete entries directly from the list.
              </p>
            </div>
            <div className="toolbar">
              <button className="btn primary" onClick={() => setShowAdd(!showAdd)}>
                {showAdd ? 'Cancel' : 'Add Student'}
              </button>
            </div>
            {showAdd && (
              <div className="add-form">
                <input name="name" value={newStudent.name} placeholder="Name" onChange={onChange} />
                <input name="age" type="number" value={newStudent.age} placeholder="Age" onChange={onChange} />
                <input name="email" value={newStudent.email} placeholder="Email" onChange={onChange} />
                <button className="btn primary" onClick={addStudent} disabled={saving}>
                  {saving ? 'Saving...' : 'Save Student'}
                </button>
              </div>
            )}
            <div className="table-wrap">
              {students.length===0 ? (
                <div className="info">No students found.</div>
              ) : (
                <table className="students-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Age</th>
                    <th>Email</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map(s => (
                    <StudentRow key={s.id} student={s} onUpdated={fetchStudents} onDeleted={fetchStudents} />
                  ))}
                </tbody>
              </table>
            )}
          </div>
          </>
        ) : (
          <div className="info">Select a page from the navigation above.</div>
        )}
    
      </main>
      </div>
    </div>
  )
}
