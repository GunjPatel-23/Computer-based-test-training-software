import React, { useState } from 'react'
import API from '../services/api'
import { useNavigate } from 'react-router-dom'

export default function ChangePassword() {
    const [oldPassword, setOldPassword] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [error, setError] = useState(null)
    const nav = useNavigate()

    const submit = async (e) => {
        e.preventDefault()
        try {
            await API.put('/users/change-password/', { old_password: oldPassword || null, new_password: newPassword })
            // clear must_change flag locally
            localStorage.setItem('must_change_password', '0')
            nav('/dashboard')
        } catch (err) {
            setError(err.response?.data || 'Password change failed')
        }
    }

    return (
        <div style={{ maxWidth: 420, margin: '40px auto' }}>
            <h2>Change Password (required)</h2>
            <form onSubmit={submit}>
                <div>
                    <label>Old Password</label>
                    <input type="password" value={oldPassword} onChange={e => setOldPassword(e.target.value)} />
                </div>
                <div>
                    <label>New Password</label>
                    <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} />
                </div>
                <button type="submit">Set Password</button>
                {error && <div style={{ color: 'red' }}>{JSON.stringify(error)}</div>}
            </form>
        </div>
    )
}
