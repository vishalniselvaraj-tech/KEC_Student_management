import React, { useState } from 'react'

export default function StudentRow({ student, onUpdated, onDeleted }){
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
      const res = await fetch(`http://localhost:5000/students/${student.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
      if (!res.ok) throw new Error('Failed to save student')
      setEditing(false)
      onUpdated && onUpdated()
    }catch(e){ console.error(e) }
    setSaving(false)
  }

  async function del(){
    if(!confirm('Delete this student?')) return
    try{
      const res = await fetch(`http://localhost:5000/students/${student.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete student')
      onDeleted && onDeleted()
    }catch(e){ console.error(e) }
  }

  function viewStudent(){
    alert(`Student: ${student.name}\nAge: ${student.age}\nEmail: ${student.email}`)
  }

  return (
    <tr>
      <td className="cell-id">{student.id}</td>
      <td>
        {editing ? (
          <input name="name" value={form.name} onChange={onChange} />
        ) : (
          student.name
        )}
      </td>
      <td>
        {editing ? (
          <input name="age" type="number" value={form.age} onChange={onChange} />
        ) : (
          student.age
        )}
      </td>
      <td>
        {editing ? (
          <input name="email" value={form.email} onChange={onChange} />
        ) : (
          student.email
        )}
      </td>
      <td>
        {editing ? (
          <div className="row">
            <button className="btn" onClick={()=>setEditing(false)} disabled={saving}>Cancel</button>
            <button className="btn primary" onClick={save} disabled={saving}>Save</button>
          </div>
        ) : (
          <div className="row">
            <button className="btn secondary" onClick={viewStudent}>View</button>
            <button className="btn" onClick={()=>setEditing(true)}>Edit</button>
            <button className="btn danger" onClick={del}>Delete</button>
          </div>
        )}
      </td>
    </tr>
  )
}
