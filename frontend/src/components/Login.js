import React, { useState } from 'react'
import API from '../services/api'
import { useNavigate } from 'react-router-dom'

export default function Login() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState(null)
    const nav = useNavigate()

    const submit = async (e) => {
        e.preventDefault()
        try {
            const res = await API.post('/auth/token/', { email, password })
            localStorage.setItem('access', res.data.access)
            localStorage.setItem('refresh', res.data.refresh)
            localStorage.setItem('user_email', res.data.email || email)
            localStorage.setItem('user_role', res.data.role || '')
            localStorage.setItem('user_id', res.data.user_id || '')
            localStorage.setItem('must_change_password', res.data.must_change_password ? '1' : '0')
            if (res.data.must_change_password) {
                nav('/change-password')
            } else {
                nav('/guidelines')
            }
        } catch (err) {
            setError(err.response?.data || 'Login failed')
        }
    }

    return (
        <div style={{ maxWidth: 420, margin: '40px auto' }}>
            <h2>Sign in</h2>
            <form onSubmit={submit}>
                <div>
                    <label>Email</label>
                    <input value={email} onChange={e => setEmail(e.target.value)} />
                </div>
                <div>
                    <label>Password</label>
                    <input type="password" value={password} onChange={e => setPassword(e.target.value)} />
                </div>
                <button type="submit">Sign in</button>
                {error && <div style={{ color: 'red' }}>{JSON.stringify(error)}</div>}
            </form>
        </div>
    )
}
