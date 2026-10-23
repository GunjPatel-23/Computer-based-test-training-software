// READING SCREEN 3 — QUESTION GROUP CREATION
'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTestCreationStep } from '@/lib/test-creation-step-context';

const QUESTION_TYPES = [
    { value: 'MCQ_SINGLE', label: 'Multiple Choice' },
    { value: 'TRUE_FALSE_NG', label: 'True / False / Not Given' },
    { value: 'YES_NO_NG', label: 'Yes / No / Not Given' },
    { value: 'MATCHING_HEADINGS', label: 'Matching Headings' },
    { value: 'MATCHING_FOLLOWING', label: 'Matching Information' },
    { value: 'MATCHING_FEATURES', label: 'Matching Features' },
    { value: 'SENTENCE_COMPLETION', label: 'Sentence Completion' },
    { value: 'SUMMARY_COMPLETION', label: 'Summary / Note / Table / Flow-chart Completion' },
    { value: 'DIAGRAM_LABEL', label: 'Diagram Label Completion' },
    { value: 'SHORT_ANSWER', label: 'Short Answer' },
];

const WORD_LIMITS = [
    { value: 1, label: 'No more than 1 word' },
    { value: 2, label: 'No more than 2 words' },
    { value: 3, label: 'No more than 3 words' },
    { value: 0, label: 'Word and/or Number allowed' },
];

export default function ReadingQuestionGroupsPage() {
    const { testId } = useParams();
    const router = useRouter();
    const { isStepAllowed } = useTestCreationStep();

    useEffect(() => {
        // This is step 2, must check if allowed
        isStepAllowed(2).then(allowed => {
            if (!allowed) {
                router.replace('../sections');
            }
        });
    }, [isStepAllowed, router]);

    const [groups, setGroups] = useState<any[]>([]);
    const [adding, setAdding] = useState(false);
    const [newGroup, setNewGroup] = useState<any>({
        heading: '',
        instructions: '',
        question_type: '',
        word_limit: '',
    });
    const [error, setError] = useState('');

    function handleAddGroup() {
        setError('');
        if (!newGroup.heading.trim() || !newGroup.instructions.trim() || !newGroup.question_type) {
            setError('All fields are required');
            return;
        }
        setGroups([...groups, newGroup]);
        setNewGroup({ heading: '', instructions: '', question_type: '', word_limit: '' });
        setAdding(false);
    }

    async function handleSave() {
        if (!groups.length) {
            setError('Add at least one question group');
            return;
        }
        setError('');
        try {
            const res = await fetch(`/api/tests/test/${testId}/reading/groups/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ groups }),
            });
            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data.error || 'Failed to save groups');
            }
            router.push(`/admin/test-creation/${testId}/reading/options`);
        } catch (err: any) {
            setError(err.message || 'Error saving groups');
        }
    }

    return (
        <div className="max-w-2xl mx-auto mt-12 p-6 bg-white rounded shadow">
            <h1 className="text-2xl font-bold mb-4">Add Question Groups</h1>
            <ul className="mb-6">
                {groups.map((g, idx) => (
                    <li key={idx} className="mb-2 border-b pb-2">
                        <div className="font-semibold">{g.heading}</div>
                        <div className="text-sm text-gray-600">{g.instructions}</div>
                        <div className="text-xs text-gray-500">Type: {QUESTION_TYPES.find(t => t.value === g.question_type)?.label}</div>
                        {['SENTENCE_COMPLETION', 'SUMMARY_COMPLETION', 'DIAGRAM_LABEL', 'SHORT_ANSWER'].includes(g.question_type) && (
                            <div className="text-xs text-gray-500">Word Limit: {WORD_LIMITS.find(w => w.value == g.word_limit)?.label}</div>
                        )}
                    </li>
                ))}
            </ul>
            {adding ? (
                <div className="mb-6 p-4 border rounded bg-gray-50">
                    <label className="block mb-1 font-medium">Question Heading</label>
                    <input
                        className="w-full border px-3 py-2 rounded mb-2"
                        value={newGroup.heading}
                        onChange={e => setNewGroup({ ...newGroup, heading: e.target.value })}
                        placeholder="e.g. Questions 1–5"
                    />
                    <label className="block mb-1 font-medium">Instruction Text</label>
                    <textarea
                        className="w-full border px-3 py-2 rounded mb-2"
                        value={newGroup.instructions}
                        onChange={e => setNewGroup({ ...newGroup, instructions: e.target.value })}
                        placeholder="Instruction for this group"
                        rows={2}
                    />
                    <label className="block mb-1 font-medium">Question Type</label>
                    <select
                        className="w-full border px-3 py-2 rounded mb-2"
                        value={newGroup.question_type}
                        onChange={e => setNewGroup({ ...newGroup, question_type: e.target.value })}
                    >
                        <option value="">Select type</option>
                        {QUESTION_TYPES.map(t => (
                            <option key={t.value} value={t.value}>{t.label}</option>
                        ))}
                    </select>
                    {['SENTENCE_COMPLETION', 'SUMMARY_COMPLETION', 'DIAGRAM_LABEL', 'SHORT_ANSWER'].includes(newGroup.question_type) && (
                        <>
                            <label className="block mb-1 font-medium">Word Limit</label>
                            <select
                                className="w-full border px-3 py-2 rounded mb-2"
                                value={newGroup.word_limit}
                                onChange={e => setNewGroup({ ...newGroup, word_limit: e.target.value })}
                            >
                                <option value="">Select limit</option>
                                {WORD_LIMITS.map(w => (
                                    <option key={w.value} value={w.value}>{w.label}</option>
                                ))}
                            </select>
                        </>
                    )}
                    <div className="flex gap-2 mt-2">
                        <button type="button" className="bg-blue-600 text-white px-3 py-1 rounded" onClick={handleAddGroup}>Add</button>
                        <button type="button" className="bg-gray-300 px-3 py-1 rounded" onClick={() => setAdding(false)}>Cancel</button>
                    </div>
                </div>
            ) : (
                <button className="bg-blue-600 text-white px-4 py-2 rounded mb-4" onClick={() => setAdding(true)}>Add Question Group</button>
            )}
            {error && <div className="text-red-600 mb-2">{error}</div>}
            <button
                className="w-full bg-green-600 text-white py-2 rounded font-semibold disabled:opacity-60"
                onClick={handleSave}
                disabled={!groups.length}
            >
                Save & Continue
            </button>
        </div>
    );
}
