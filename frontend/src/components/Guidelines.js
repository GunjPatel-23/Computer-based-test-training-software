import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Guidelines() {
    const [accepted, setAccepted] = useState(false)
    const nav = useNavigate()

    const accept = () => {
        if (!accepted) return alert('Please accept guidelines to proceed')
        nav('/dashboard')
    }

    return (
        <div style={{ padding: 20 }}>
            <h2>Test Guidelines (Mandatory)</h2>
            <ul>
                <li>Test format, timing rules and navigation guidance.</li>
                <li>Highlight & notes tools available during test.</li>
                <li>Copy-paste restricted outside software; auto-submit on time end.</li>
                <li>You must accept to start the test.</li>
            </ul>
            <div>
                <label>
                    <input type="checkbox" onChange={e => setAccepted(e.target.checked)} /> I accept the guidelines
                </label>
            </div>
            <button onClick={accept}>Proceed</button>
        </div>
    )
}
