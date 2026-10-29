import React, { useState, useEffect, useRef } from 'react'
import useAutoSave from '../../hooks/useAutoSave'

export default function WritingEditor() {
    const [content, setContent] = useState('')
    const [wordCount, setWordCount] = useState(0)
    const autosave = useAutoSave()
    const editorRef = useRef(null)

    useEffect(() => {
        const wc = content.trim().split(/\s+/).filter(Boolean).length
        setWordCount(wc)
    }, [content])

    useEffect(() => {
        const id = setInterval(() => autosave.saveDraft({ type: 'writing', testId: 1, task: 2, content, wordCount, submissionId: null }), 5000)
        return () => clearInterval(id)
    }, [content, wordCount])

    // basic in-app copy-paste allowed; block outside actions by preventing paste if clipboard contains markers (placeholder approach)
    const handlePaste = (e) => {
        // Allow paste but could validate source in a production implementation
    }

    return (
        <div style={{ display: 'flex', height: '90vh' }}>
            <div style={{ width: 480, padding: 16, borderRight: '1px solid #ccc' }}>
                <h3>Question</h3>
                <p>Write your essay here. Task 1 recommended 150+ words; Task 2 recommended 250+ words.</p>
            </div>
            <div style={{ flex: 1, padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <div>Word count: {wordCount}</div>
                </div>
                <textarea ref={editorRef} onPaste={handlePaste} value={content} onChange={e => setContent(e.target.value)} style={{ width: '100%', height: '80%' }} />
            </div>
        </div>
    )
}
