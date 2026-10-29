// Writing module: Validation screen (admin review before marking complete)
'use client';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useTestCreationStep } from '@/lib/test-creation-step-context';

export default function WritingValidation() {
    const router = useRouter();
    const params = useParams();
    const testId = params.testId as string;
    const { isStepAllowed } = useTestCreationStep();
    const [error, setError] = useState('');

    useEffect(() => {
        isStepAllowed(3).then(allowed => {
            if (!allowed) {
                router.replace('../task2');
            }
        });
    }, [isStepAllowed, router]);

    const handleMarkComplete = async () => {
        try {
            let url = `/api/tests/test/${testId}/writing/complete/`;
            if (!url.endsWith('/')) url += '/';
            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
            });
            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data.error || 'Failed to mark complete');
            }
            let navUrl = '../complete/';
            if (!navUrl.endsWith('/')) navUrl += '/';
            router.push(navUrl);
        } catch (err: any) {
            setError(err.message || 'Error marking complete');
        }
    };

    return (
        <div className="max-w-lg mx-auto mt-20 p-6 bg-white rounded shadow text-center">
            <h1 className="text-2xl font-bold mb-4">Writing Module Validation</h1>
            <div className="mb-6">Review both tasks, answers, and settings before marking this module complete.</div>
            {error && <div className="text-red-600 mb-2">{error}</div>}
            <button className="bg-green-600 text-white px-4 py-2 rounded font-semibold" onClick={handleMarkComplete}>
                Mark Complete & Return
            </button>
        </div>
    );
}
