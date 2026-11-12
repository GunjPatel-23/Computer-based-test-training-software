import React, { useEffect, useState } from 'react'

export default function ParentPortal() {
  const [children, setChildren] = useState([])

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/api/users/children_scores/`, {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('access')}` }
        })
        const data = await res.json()
        setChildren(data)
      } catch (e) { console.debug(e) }
    }
    load()
  }, [])

  return (
    <div style={{ padding: 20 }}>
      <h2>Parent Portal</h2>
      {children.map(c => (
        <div key={c.learner.id} style={{ border: '1px solid #ddd', padding: 12, marginBottom: 8 }}>
          <div><strong>{c.learner.full_name || c.learner.email}</strong></div>
          <div>Recent attempts:</div>
          <ul>
            {c.bands.map((b, i) => (
              <li key={i}>Overall: {b.overall} (L:{b.listening} R:{b.reading} W:{b.writing}) — {new Date(b.created_at).toLocaleString()}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
