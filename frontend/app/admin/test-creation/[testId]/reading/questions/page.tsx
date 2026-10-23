// READING SCREEN 5 — ADD QUESTIONS (one by one, correct answer required)
'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTestCreationStep } from '@/lib/test-creation-step-context';

export default function ReadingQuestionsPage() {
    const { testId } = useParams();
    const router = useRouter();
    const { isStepAllowed } = useTestCreationStep();

    useEffect(() => {
        // This is step 4, must check if allowed
        isStepAllowed(4).then(allowed => {
            if (!allowed) {
                router.replace('../options');
            }
        });
    }, [isStepAllowed, router]);

    const [questions, setQuestions] = useState<any[]>([]);
    const [newQ, setNewQ] = useState({ content: '', answer: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    function handleAdd() {
        setError('');
        if (!newQ.content.trim() || !newQ.answer.trim()) {
            setError('Question and correct answer required');
            return;
        }
        setQuestions([...questions, newQ]);
        setNewQ({ content: '', answer: '' });
    }

    async function handleSave() {
        if (questions.some(q => !q.answer.trim())) {
            setError('Every question must have a correct answer');
            return;
        }
        setLoading(true);
        try {
            const res = await fetch(`/api/tests/test/${testId}/reading/questions/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ questions }),
            });
            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data.error || 'Failed to save questions');
            }
            router.push(`/admin/test-creation/${testId}/reading/validation`);
        } catch (err: any) {
            setError(err.message || 'Error saving questions');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="max-w-2xl mx-auto mt-12 p-6 bg-white rounded shadow">
            <h1 className="text-2xl font-bold mb-4">Add Questions</h1>
            <ul className="mb-6">
                {questions.map((q, idx) => (
                    <li key={idx} className="mb-2 border-b pb-2">
                        <div className="font-semibold">Q{idx + 1}</div>
                        <div>{q.content}</div>
                        <div className="text-xs text-gray-500">Correct: {q.answer}</div>
                    </li>
                ))}
            </ul>
            <div className="mb-6 p-4 border rounded bg-gray-50">
                <label className="block mb-1 font-medium">Question Content</label>
                <textarea
                    className="w-full border px-3 py-2 rounded mb-2"
                    value={newQ.content}
                    onChange={e => setNewQ({ ...newQ, content: e.target.value })}
                    placeholder="Enter question text"
                    rows={2}
                />
                <label className="block mb-1 font-medium">Correct Answer</label>
                <input
                    className="w-full border px-3 py-2 rounded mb-2"
                    value={newQ.answer}
                    onChange={e => setNewQ({ ...newQ, answer: e.target.value })}
                    placeholder="Enter correct answer"
                />
                <button type="button" className="bg-blue-600 text-white px-3 py-1 rounded" onClick={handleAdd}>Add Question</button>
            </div>
            {error && <div className="text-red-600 mb-2">{error}</div>}
            <button
                className="w-full bg-green-600 text-white py-2 rounded font-semibold disabled:opacity-60"
                onClick={handleSave}
                disabled={!questions.length}
            >
                Save & Continue
            </button>
        </div>
    );
}
