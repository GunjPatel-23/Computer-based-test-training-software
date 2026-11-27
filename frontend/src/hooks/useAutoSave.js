import { useRef } from 'react'

export default function useAutoSave() {
    const last = useRef(null)

    const saveDraft = async (payload) => {
        try {
            // persist writing draft if present
            if (payload.type === 'writing') {
                const body = { test: payload.testId, task: payload.task || 2, content: payload.content, word_count: payload.wordCount }
                if (payload.submissionId) {
                    await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/api/writing-submissions/${payload.submissionId}/`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('access')}` },
                        body: JSON.stringify(body)
                    })
                } else {
                    const res = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/api/writing-submissions/`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('access')}` },
                        body: JSON.stringify(body)
                    })
                    const data = await res.json()
                    payload.submissionId = data.id
                }
            }

            // persist reading/listening answers
            if (payload.type === 'response') {
                const body = { question: payload.questionId, answer: payload.answer, selected_option: payload.selectedOption || null }
                if (payload.responseId) {
                    await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/api/user-responses/${payload.responseId}/`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('access')}` },
                        body: JSON.stringify(body)
                    })
                } else {
                    const res = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/api/user-responses/`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('access')}` },
                        body: JSON.stringify(body)
                    })
                    const data = await res.json()
                    payload.responseId = data.id
                }
            }

            last.current = { payload, savedAt: new Date() }
            console.debug('Auto-saved draft', last.current)
        } catch (e) {
            console.debug('Auto-save failed', e)
        }
    }

    return { saveDraft, getLast: () => last.current }
}
