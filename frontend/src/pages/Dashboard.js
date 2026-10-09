import React from 'react'

export default function Dashboard() {
    function logout() {
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        window.location.href = '/login'
    }

    return (
        <div className="container">
            <h1>Learner Dashboard</h1>
            <p>Welcome to the CBT IELTS practice platform.</p>
            <button onClick={logout}>Logout</button>
        </div>
    )
}
