import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'

export default function EvaluateSubmission() {
    const { submissionId } = useParams()
    const [submission, setSubmission] = useState(null)
    const [grammar, setGrammar] = useState('')
    const [vocab, setVocab] = useState('')
    const [coherence, setCoherence] = useState('')
    const [taskAchievement, setTaskAchievement] = useState('')
    const [comments, setComments] = useState('')
    const nav = useNavigate()

    useEffect(() => {
        async function load() {
            try {
                const res = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/api/writing-submissions/${submissionId}/`, {
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('access')}` }
                })
                const data = await res.json()
                setSubmission(data)
            } catch (e) { console.debug(e) }
        }
        load()
    }, [submissionId])

    const submitEval = async () => {
        try {
            const body = { submission: submissionId, evaluator: localStorage.getItem('user_id'), grammar_marks: parseFloat(grammar), vocabulary_marks: parseFloat(vocab), coherence_marks: parseFloat(coherence), task_achievement_marks: parseFloat(taskAchievement), comments }
            const res = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/api/writing-evaluations/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('access')}` },
                body: JSON.stringify(body)
            })
            const data = await res.json()
            alert('Evaluation submitted')
            nav('/evaluator')
        } catch (e) { console.debug(e) }
    }

    if (!submission) return <div style={{ padding: 20 }}>Loading submission...</div>

    return (
        <div style={{ padding: 20 }}>
            <h2>Evaluate Submission #{submissionId}</h2>
            <h3>Content</h3>
            <pre style={{ whiteSpace: 'pre-wrap', background: '#f7f7f7', padding: 12 }}>{submission.content}</pre>
            <div>
                <label>Grammar (0-9): <input value={grammar} onChange={e => setGrammar(e.target.value)} /></label>
            </div>
            <div>
                <label>Vocabulary (0-9): <input value={vocab} onChange={e => setVocab(e.target.value)} /></label>
            </div>
            <div>
                <label>Coherence (0-9): <input value={coherence} onChange={e => setCoherence(e.target.value)} /></label>
            </div>
            <div>
                <label>Task Achievement (0-9): <input value={taskAchievement} onChange={e => setTaskAchievement(e.target.value)} /></label>
            </div>
            <div>
                <label>Comments</label>
                <textarea value={comments} onChange={e => setComments(e.target.value)} style={{ width: '100%', height: 120 }} />
            </div>
            <button onClick={submitEval}>Submit Evaluation</button>
        </div>
    )
}
