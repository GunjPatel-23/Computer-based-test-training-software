// LISTENING SCREEN 1 — MODULE SETTINGS
'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTestCreationStep } from '@/lib/test-creation-step-context';

export default function ListeningSettingsPage() {
    const { testId } = useParams();
    const router = useRouter();
    const { isStepAllowed } = useTestCreationStep();

    useEffect(() => {
        // This is step 0, always allowed, but check anyway for future-proofing
        isStepAllowed(0).then(allowed => {
            if (!allowed) {
                router.replace('/admin/test-creation');
            }
        });
    }, [isStepAllowed, router]);

    const [instructions, setInstructions] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function handleSave(e: React.FormEvent) {
        e.preventDefault();
        setError('');
        if (!instructions.trim()) {
            setError('Instructions are required');
            return;
        }
        setLoading(true);
        try {
            // API: Save listening module settings (instructions)
            const res = await fetch(`/api/admin/tests/${testId}/listening/settings`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ instructions }),
            });
            if (!res.ok) throw new Error('Failed to save settings');
            router.push(`/admin/test-creation/${testId}/listening/sections`);
        } catch (err: any) {
            setError(err.message || 'Error saving settings');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="max-w-lg mx-auto mt-12 p-6 bg-white rounded shadow">
            <h1 className="text-2xl font-bold mb-4">Listening Module Settings</h1>
            <form onSubmit={handleSave}>
                <label className="block mb-2 font-medium">Instructions / Guidelines</label>
                <textarea
                    className="w-full border px-3 py-2 rounded mb-4"
                    value={instructions}
                    onChange={e => setInstructions(e.target.value)}
                    placeholder="Enter instructions for Listening module"
                    rows={5}
                    disabled={loading}
                />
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
