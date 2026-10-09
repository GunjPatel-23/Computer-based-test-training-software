import React, { useEffect, useState } from 'react'
import API from '../services/api'
import { Link } from 'react-router-dom'

export default function Dashboard() {
    const [tests, setTests] = useState([])

    useEffect(() => {
        API.get('/tests/')
            .then(r => setTests(r.data))
            .catch(() => { })
    }, [])

    return (
        <div style={{ padding: 20 }}>
            <h2>Learner Dashboard</h2>
            <div>Total tests: {tests.length}</div>
            <ul>
                {tests.map(t => (
                    <li key={t.id}>{t.title} — <Link to={`/reading/${t.id}`}>Start Reading</Link> | <Link to={`/writing/${t.id}`}>Writing</Link></li>
                ))}
            </ul>
        </div>
    )
}
