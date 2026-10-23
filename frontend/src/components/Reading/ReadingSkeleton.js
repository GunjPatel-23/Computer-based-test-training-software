import React, { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import useAutoSave from '../../hooks/useAutoSave'
import AccessibilityControls from '../AccessibilityControls'

export default function ReadingSkeleton() {
    const [test, setTest] = useState(null)
    const [selectedPassage, setSelectedPassage] = useState(null)
    const [answers, setAnswers] = useState({})
    const autosave = useAutoSave()
    const selectionRef = useRef(null)

    useEffect(() => {
        const fetchTest = async () => {
            const path = window.location.pathname
            const parts = path.split('/')
            const testId = parts[parts.length - 1]
            try {
                const res = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/api/tests/${testId}/`, {
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('access')}` }
                })
                const data = await res.json()
                setTest(data)
                if (data.sections && data.sections.length && data.sections[0].passages && data.sections[0].passages.length) {
                    setSelectedPassage(data.sections[0].passages[0])
                }
            } catch (e) { console.debug(e) }
        }
        fetchTest()
    }, [])

    // Timer state
    const [secondsLeft, setSecondsLeft] = useState(null)
    const nav = useNavigate()

    useEffect(() => {
        if (!test) return
        const mins = test.total_time_minutes || 60
        setSecondsLeft(mins * 60)
    }, [test])

    useEffect(() => {
        if (secondsLeft === null) return
        if (secondsLeft <= 0) {
            const submit = async () => {
                try {
                    const path = window.location.pathname
                    const parts = path.split('/')
                    const testId = parts[parts.length - 1]
                    await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/api/tests/${testId}/submit/`, {
                        method: 'POST',
                        headers: { 'Authorization': `Bearer ${localStorage.getItem('access')}` }
                    })
                    alert('Time is up — test auto-submitted')
                    nav('/dashboard')
                } catch (e) { console.debug('submit failed', e); nav('/dashboard') }
            }
            submit()
            return
        }
        const id = setInterval(() => setSecondsLeft(s => s - 1), 1000)
        return () => clearInterval(id)
    }, [secondsLeft])

    const formatTime = (s) => {
        if (s === null) return '--:--'
        const m = Math.floor(s / 60).toString().padStart(2, '0')
        const sec = (s % 60).toString().padStart(2, '0')
        return `${m}:${sec}`
    }

    const handleOption = (question, option) => {
        const key = question.id
        const next = { ...answers }
        next[key] = { selected_option: option.id }
        setAnswers(next)
        autosave.saveDraft({ type: 'response', questionId: question.id, answer: '', selectedOption: option.id, responseId: next[key].responseId })
    }

    const handleTextAnswer = (question, text) => {
        const key = question.id
        const next = { ...answers }
        next[key] = { answer: text }
        setAnswers(next)
        autosave.saveDraft({ type: 'response', questionId: question.id, answer: text, selectedOption: null, responseId: next[key].responseId })
    }

    const handleMouseUp = async (e) => {
        const sel = window.getSelection()
        if (!sel || sel.isCollapsed) return
        const selectedText = sel.toString()
        const passage = selectedPassage
        if (!passage) return
        // determine start/end indices (best-effort)
        const containerText = passage.content || ''
        const start = containerText.indexOf(selectedText)
        const end = start >= 0 ? start + selectedText.length : -1
        // call API to save highlight
        try {
            const res = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/api/highlights/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('access')}` },
                body: JSON.stringify({ passage: passage.id, start_index: start, end_index: end, meta: { text: selectedText } })
            })
            // clear selection
            sel.removeAllRanges()
        } catch (err) {
            console.debug('highlight save failed', err)
        }
    }

    if (!test) return <div style={{ padding: 20 }}>Loading test...</div>

    // Highlights
    const [highlights, setHighlights] = useState([])
    useEffect(() => {
        if (!selectedPassage) return
        const load = async () => {
            try {
                const res = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/api/highlights/?passage=${selectedPassage.id}`, {
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('access')}` }
                })
                const data = await res.json()
                setHighlights(data)
            } catch (err) { console.debug('load highlights failed', err) }
        }
        load()
    }, [selectedPassage])

    const renderWithHighlights = (text, ranges) => {
        if (!text) return null
        if (!ranges || ranges.length === 0) return <span>{text}</span>
        const rs = ranges.map(r => ({ start: r.start_index, end: r.end_index })).filter(r => r.start >= 0 && r.end > r.start).sort((a, b) => a.start - b.start)
        const parts = []
        let idx = 0
        for (const r of rs) {
            if (r.start > idx) {
                parts.push({ text: text.slice(idx, r.start), highlight: false })
            }
            parts.push({ text: text.slice(r.start, r.end), highlight: true })
            idx = r.end
        }
        if (idx < text.length) parts.push({ text: text.slice(idx), highlight: false })
        return parts.map((p, i) => p.highlight ? <mark key={i}>{p.text}</mark> : <span key={i}>{p.text}</span>)
    }

    return (
        <div style={{ display: 'flex', height: '90vh' }}>
            <div style={{ flex: 1, padding: 16, overflow: 'auto' }} onMouseUp={handleMouseUp}>
                <h3>Passages</h3>
                <div style={{ display: 'flex', gap: 8 }}>
                    {test.sections.map(s => (
                        <div key={s.id} style={{ marginRight: 12 }}>
                            <strong>{s.title}</strong>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 }}>
                                {s.passages.map(p => (
                                    <button key={p.id} onClick={() => setSelectedPassage(p)} style={{ textAlign: 'left' }}>{p.title || `Passage ${p.id}`}</button>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                <hr />
                <div>
                    <h4>{selectedPassage?.title}</h4>
                    <div style={{ whiteSpace: 'pre-wrap' }}>{renderWithHighlights(selectedPassage?.content, highlights)}</div>
                </div>
            </div>

            <div style={{ width: 480, padding: 16, overflow: 'auto' }}>
                <h3>Questions</h3>
                {test.sections.flatMap(s => s.questions).map(q => (
                    <div key={q.id} style={{ marginBottom: 12 }}>
                        <div><strong>Q{q.order}</strong> {q.text}</div>
                        {q.options && q.options.length > 0 ? (
                            <div>
                                {q.options.map(opt => (
                                    <div key={opt.id}>
                                        <label>
                                            <input type="radio" name={`q_${q.id}`} checked={answers[q.id]?.selected_option === opt.id} onChange={() => handleOption(q, opt)} /> {opt.text}
                                        </label>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div>
                                <input value={answers[q.id]?.answer || ''} onChange={(e) => handleTextAnswer(q, e.target.value)} style={{ width: '100%' }} />
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    )
}
