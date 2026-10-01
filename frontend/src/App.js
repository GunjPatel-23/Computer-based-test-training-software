import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import useAccessibility from './hooks/useAccessibility'

function App() {
    useAccessibility()

    const isAuthenticated = !!localStorage.getItem('access_token')

    return (
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />} />
            <Route path="/" element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} />} />
        </Routes>
    )
}

export default App
