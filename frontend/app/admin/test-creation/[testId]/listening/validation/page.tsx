// LISTENING SCREEN 6 — CONTINUE / VALIDATION
'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { adminTestCreationClient } from '@/lib/admin-test-creation-client';
import { useTestCreationStep } from '@/lib/test-creation-step-context';

export default function ListeningValidationPage() {
    const { testId } = useParams();
    const router = useRouter();
    const { isStepAllowed } = useTestCreationStep();

    useEffect(() => {
        // This is step 3, must check if allowed
        isStepAllowed(3).then(allowed => {
            if (!allowed) {
                router.replace('../questions');
            }
        });
    }, [isStepAllowed, router]);

    const [questionCount, setQuestionCount] = useState<number>(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        async function fetchCount() {
            setLoading(true);
            setError('');
            try {
                const res = await adminTestCreationClient.getModuleQuestionCount(testId, 'listening');
                setQuestionCount(res.count || 0);
            } catch (err: any) {
                setError('Failed to load question count');
            } finally {
                setLoading(false);
            }
        }
        fetchCount();
    }, [testId]);

    function handleAddGroup() {
        router.push(`/admin/test-creation/${testId}/listening/question-groups`);
    }
    function handleAddSection() {
        router.push(`/admin/test-creation/${testId}/listening/sections`);
    }
    async function handleComplete() {
        setError('');
        if (questionCount !== 40) {
            setError('Total questions must be exactly 40 to complete module');
            return;
        }
        try {
            const res = await fetch(`/api/tests/test/${testId}/listening/complete/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
            });
            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data.error || 'Failed to mark module complete');
            }
            router.push(`/admin/test-creation/${testId}/listening/complete`);
        } catch (err: any) {
            setError('Failed to mark module complete');
        }
    }

    return (
        <div className="max-w-lg mx-auto mt-12 p-6 bg-white rounded shadow">
            <h1 className="text-2xl font-bold mb-4">Listening Module Validation</h1>
            {loading ? (
                <div>Loading question count...</div>
            ) : (
                <>
                    <div className="mb-4">Live Question Count: <span className="font-semibold">{questionCount}</span></div>
                    <div className="flex gap-2 mb-6">
                        <button className="bg-blue-600 text-white px-3 py-1 rounded" onClick={handleAddGroup}>Add New Question Group</button>
                        <button className="bg-blue-600 text-white px-3 py-1 rounded" onClick={handleAddSection}>Add New Section</button>
                    </div>
                    {error && <div className="text-red-600 mb-2">{error}</div>}
                    <button
                        className="w-full bg-green-600 text-white py-2 rounded font-semibold"
                        onClick={handleComplete}
                        disabled={loading}
                    >
                        Mark Listening Module Complete
                    </button>
                </>
            )}
        </div>
    );
}
