import React, { useState } from 'react'
import axios from 'axios'

export default function Login() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState(null)

    async function handleSubmit(e) {
        e.preventDefault()
        try {
            // POST to backend token endpoint
            const res = await axios.post('/api/auth/token/', { email, password })
            localStorage.setItem('access_token', res.data.access)
            localStorage.setItem('refresh_token', res.data.refresh)
            window.location.href = '/dashboard'
        } catch (err) {
            setError(err?.response?.data || 'Login failed')
        }
    }

    return (
        <div className="container">
            <h1>Login</h1>
            <form onSubmit={handleSubmit}>
                <div>
                    <label>Email</label><br />
                    <input value={email} onChange={e => setEmail(e.target.value)} />
                </div>
                <div>
                    <label>Password</label><br />
                    <input type="password" value={password} onChange={e => setPassword(e.target.value)} />
                </div>
                {error && <div style={{ color: 'red' }}>{JSON.stringify(error)}</div>}
                <button type="submit">Sign in</button>
            </form>
        </div>
    )
}
