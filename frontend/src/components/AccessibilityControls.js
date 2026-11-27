import React, { useState, useEffect } from 'react'
import useAccessibility from '../hooks/useAccessibility'

export default function AccessibilityControls() {
  const userId = localStorage.getItem('user_id')
  const { fontSize, setFontSize, save } = useAccessibility(userId)
  const [localSize, setLocalSize] = useState(fontSize)

  useEffect(() => {
    // On mount, prefer localStorage if available
    const stored = localStorage.getItem('font_size')
    if (stored) setLocalSize(parseInt(stored))
    else setLocalSize(fontSize)
  }, [])

  useEffect(() => {
    setLocalSize(fontSize)
  }, [fontSize])

  const increase = () => setLocalSize(s => Math.min(28, s + 1))
  const decrease = () => setLocalSize(s => Math.max(10, s - 1))
  const apply = async () => {
    setFontSize(localSize)
    await save(userId)
  }

  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <label>Font size:</label>
      <button onClick={decrease}>-</button>
      <div style={{ minWidth: 40, textAlign: 'center' }}>{localSize}px</div>
      <button onClick={increase}>+</button>
      <button onClick={apply}>Save</button>
    </div>
  )
}
