import { useEffect } from 'react'

export default function useAccessibility() {
    useEffect(() => {
        const size = localStorage.getItem('font_size') || '16px'
        document.body.style.fontSize = size
    }, [])
}
import { useState, useEffect } from 'react'
import API from '../services/api'

export default function useAccessibility(userId) {
    const [fontSize, setFontSize] = useState(() => {
        const stored = localStorage.getItem('font_size')
        return stored ? parseInt(stored) : 14
    })

    // Sync font size to localStorage and document.body
    useEffect(() => {
        localStorage.setItem('font_size', fontSize)
        document.body.style.fontSize = fontSize + 'px'
    }, [fontSize])

    // Load from backend if userId changes
    useEffect(() => {
        async function load() {
            try {
                const res = await API.get(`/users/${userId}/`)
                if (res.data.preference?.font_size) {
                    setFontSize(res.data.preference.font_size)
                }
            } catch (e) { }
        }
        if (userId) load()
    }, [userId])

    const save = async (userId) => {
        try {
            await API.post(`/users/${userId}/set_preference/`, { font_size: fontSize })
        } catch (e) { }
    }

    return { fontSize, setFontSize, save }
}
