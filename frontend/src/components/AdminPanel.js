import React, { useEffect, useState } from 'react'
import API from '../services/api'

export default function AdminPanel() {
  const [users, setUsers] = useState([])
  const [tests, setTests] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const [userRes, testRes] = await Promise.all([
          API.get('/users/'),
          API.get('/tests/')
        ])
        setUsers(userRes.data)
        setTests(testRes.data)
      } catch (e) { }
      setLoading(false)
    }
    load()
  }, [])

  return (
    <div style={{ padding: 20 }}>
      <h2>Admin Panel</h2>
      {loading ? <div>Loading...</div> : (
        <>
          <section style={{ marginBottom: 32 }}>
            <h3>Users</h3>
            <table border="1" cellPadding="6">
              <thead>
                <tr><th>ID</th><th>Email</th><th>Role</th><th>Must Change Password</th></tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td>{u.email}</td>
                    <td>{u.role}</td>
                    <td>{u.must_change_password ? 'Yes' : 'No'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <section>
            <h3>Tests</h3>
            <table border="1" cellPadding="6">
              <thead>
                <tr><th>ID</th><th>Title</th><th>Total Time (min)</th></tr>
              </thead>
              <tbody>
                {tests.map(t => (
                  <tr key={t.id}>
                    <td>{t.id}</td>
                    <td>{t.title}</td>
                    <td>{t.total_time_minutes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}
    </div>
  )
}
