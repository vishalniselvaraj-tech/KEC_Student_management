import React, { useState } from 'react'
import axios from 'axios'

export default function StudentCard({ student, onUpdated, onDeleted }){
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ name: student.name, age: student.age, email: student.email })
  const [saving, setSaving] = useState(false)

  function onChange(e){
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: name==='age' ? Number(value) : value }))
  }

  async function save(){
    setSaving(true)
    try{
      await axios.put(`http://localhost:3000/students/${student.id}`, form)
      setEditing(false)
      onUpdated && onUpdated()
    }catch(e){ console.error(e) }
    setSaving(false)
  }

  async function del(){
    if(!confirm('Delete this student?')) return
    try{
      await axios.delete(`http://localhost:3000/students/${student.id}`)
      onDeleted && onDeleted()
    }catch(e){ console.error(e) }
  }

  return (
    <div className="card">
      {editing ? (
        <div className="form">
          <input name="name" value={form.name} onChange={onChange} />
          <input name="age" type="number" value={form.age} onChange={onChange} />
          <input name="email" value={form.email} onChange={onChange} />
          <div className="row">
            <button className="btn" onClick={()=>setEditing(false)} disabled={saving}>Cancel</button>
            <button className="btn primary" onClick={save} disabled={saving}>Save</button>
          </div>
        </div>
      ) : (
        <>
          <div className="name">{student.name}</div>
          <div className="meta">Age: {student.age}</div>
          <div className="meta">Email: {student.email}</div>
          <div className="row">
            <button className="btn" onClick={()=>setEditing(true)}>Edit</button>
            <button className="btn danger" onClick={del}>Delete</button>
          </div>
        </>
      )}
    </div>
  )
}
