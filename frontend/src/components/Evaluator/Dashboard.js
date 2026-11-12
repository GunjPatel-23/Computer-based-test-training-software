import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

export default function EvaluatorDashboard() {
    const [subs, setSubs] = useState([])
    const userId = localStorage.getItem('user_id')

    useEffect(() => {
        async function load() {
            try {
                const res = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/api/writing-submissions/`, {
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('access')}` }
                })
                const data = await res.json()
                // filter for assigned to current evaluator
                const assigned = data.filter(s => s.evaluator_assigned === parseInt(userId))
                setSubs(assigned)
            } catch (e) { console.debug(e) }
        }
        load()
    }, [])

    return (
        <div style={{ padding: 20 }}>
            <h2>Evaluator Dashboard</h2>
            <ul>
                {subs.map(s => (
                    <li key={s.id}>{s.user} - Task {s.task} - <Link to={`/evaluator/${s.id}`}>Evaluate</Link></li>
                ))}
            </ul>
        </div>
    )
}
