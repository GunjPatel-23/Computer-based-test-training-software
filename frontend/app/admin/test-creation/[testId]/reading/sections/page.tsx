// READING SCREEN 2 — SECTION CREATION (3 sections, heading + passage)
'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTestCreationStep } from '@/lib/test-creation-step-context';

const SECTION_COUNT = 3;

export default function ReadingSectionsPage() {
    const { testId } = useParams();
    const router = useRouter();
    const { isStepAllowed } = useTestCreationStep();

    useEffect(() => {
        // This is step 1, must check if allowed
        isStepAllowed(1).then(allowed => {
            if (!allowed) {
                router.replace('./instructions');
            }
        });
    }, [isStepAllowed, router]);

    const [sections, setSections] = useState([
        { heading: '', passage: '' },
        { heading: '', passage: '' },
        { heading: '', passage: '' },
    ]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    function handleChange(idx: number, field: 'heading' | 'passage', value: string) {
        setSections(prev => prev.map((s, i) => i === idx ? { ...s, [field]: value } : s));
    }

    async function handleSave(e: React.FormEvent) {
        e.preventDefault();
        setError('');
        for (let i = 0; i < SECTION_COUNT; ++i) {
            if (!sections[i].heading.trim() || !sections[i].passage.trim()) {
                setError('All sections must have heading and passage');
                return;
            }
        }
        setLoading(true);
        try {
            // API: Save all 3 sections (strict admin endpoint)
            const res = await fetch(`/api/tests/test/${testId}/reading/sections/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sections }),
            });
            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data.error || 'Failed to save sections');
            }
            router.push(`/admin/test-creation/${testId}/reading/question-groups`);
        } catch (err: any) {
            setError(err.message || 'Error saving sections');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="max-w-2xl mx-auto mt-12 p-6 bg-white rounded shadow">
            <h1 className="text-2xl font-bold mb-4">Reading Sections</h1>
            <form onSubmit={handleSave}>
                {sections.map((section, idx) => (
                    <div key={idx} className="mb-6 border-b pb-4">
                        <div className="font-semibold mb-2">Section {idx + 1}</div>
                        <label className="block mb-1">Section Heading</label>
                        <input
                            className="w-full border px-3 py-2 rounded mb-2"
                            value={section.heading}
                            onChange={e => handleChange(idx, 'heading', e.target.value)}
                            placeholder={`Section ${idx + 1} heading`}
                            disabled={loading}
                        />
                        <label className="block mb-1">Passage Text</label>
                        <textarea
                            className="w-full border px-3 py-2 rounded"
                            value={section.passage}
                            onChange={e => handleChange(idx, 'passage', e.target.value)}
                            placeholder={`Paste passage for Section ${idx + 1}`}
                            rows={6}
                            disabled={loading}
                        />
                        <div className="text-xs text-gray-500 mt-1">Paragraphs will be auto-labeled A, B, C...</div>
                    </div>
                ))}
                {error && <div className="text-red-600 mb-2">{error}</div>}
                <button
                    type="submit"
                    className="w-full bg-blue-600 text-white py-2 rounded font-semibold disabled:opacity-60"
                    disabled={loading}
                >
                    {loading ? 'Saving...' : 'Save & Continue'}
                </button>
            </form>
        </div>
    );
}
