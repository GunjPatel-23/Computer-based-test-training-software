'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, ArrowLeft, User, TrendingUp, FileText, ChevronDown, ChevronRight } from 'lucide-react';
import { ProgressGraph } from '@/components/shared/ProgressGraph';
import { ReportCard } from '@/components/shared/ReportCard';
import { apiClient } from '@/lib/api-client';

interface UserProfileViewProps {
    userId: number;
    apiSource: 'evaluator' | 'admin';
}

const STATUS_COLORS: Record<string, string> = {
    EVALUATED: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
    SUBMITTED: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
    IN_PROGRESS: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
    EXPIRED: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
};

export function UserProfileView({ userId, apiSource }: UserProfileViewProps) {
    const router = useRouter();
    const [loadingProfile, setLoadingProfile] = useState(true);
    const [loadingProgress, setLoadingProgress] = useState(true);
    const [profile, setProfile] = useState<any>(null);
    const [progressData, setProgressData] = useState<any[]>([]);
    const [period, setPeriod] = useState('month');
    const [expandedAttempt, setExpandedAttempt] = useState<number | null>(null);
    const initialLoadRef = useRef(false);

    const fetchProfile = useCallback(async () => {
        try {
            const data: any = apiSource === 'evaluator'
                ? await apiClient.getEvaluatorUserProfile(userId)
                : await apiClient.getAdminUserProfile(userId);
            setProfile(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoadingProfile(false);
        }
    }, [userId, apiSource]);

    const fetchProgress = useCallback(async (p: string, start?: string, end?: string) => {
        setLoadingProgress(true);
        try {
            const data: any = apiSource === 'evaluator'
                ? await apiClient.getEvaluatorUserProgress(userId, p, start, end)
                : await apiClient.getAdminUserProgress(userId, p, start, end);
            setProgressData((data as any).data_points || []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoadingProgress(false);
        }
    }, [userId, apiSource]);

    useEffect(() => {
        if (initialLoadRef.current) return;
        initialLoadRef.current = true;
        fetchProfile();
        fetchProgress('month');
    }, [fetchProfile, fetchProgress]);

    const handlePeriodChange = (p: string, start?: string, end?: string) => {
        setPeriod(p);
        fetchProgress(p, start, end);
    };

    if (loadingProfile) {
        return (
            <div className="min-h-screen bg-background p-6">
                <div className="max-w-5xl mx-auto space-y-6">
                    {/* Header Skeleton */}
                    <div className="animate-pulse flex items-center gap-4">
                        <div className="w-10 h-10 bg-muted rounded"></div>
                        <div className="space-y-2">
                            <div className="h-8 bg-muted rounded w-64"></div>
                            <div className="h-4 bg-muted rounded w-32"></div>
                        </div>
                    </div>

                    {/* Stats Skeleton */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="p-4 rounded-lg border bg-muted/50 animate-pulse">
                                <div className="h-4 bg-muted rounded w-24 mb-2"></div>
                                <div className="h-8 bg-muted rounded w-12"></div>
                            </div>
                        ))}
                    </div>

                    {/* Attempts Skeleton */}
                    <div className="space-y-3">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="p-4 rounded-lg border bg-muted/50 animate-pulse">
                                <div className="h-4 bg-muted rounded w-64 mb-2"></div>
                                <div className="h-3 bg-muted rounded w-48"></div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="flex items-center justify-center min-h-screen text-muted-foreground">
                User not found.
            </div>
        );
    }

    const { user, attempts, stats } = profile;

    return (
        <div className="min-h-screen bg-background p-6">
            <div className="max-w-5xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Button variant="ghost" onClick={() => router.back()}>
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back
                    </Button>
                    <div className="flex items-center gap-3 flex-1">
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                            <User className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold">{user.full_name}</h1>
                            <p className="text-muted-foreground text-sm">{user.email}</p>
                        </div>
                        <span className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${user.role === 'LEARNER' ? 'bg-blue-100 text-blue-800' :
                            user.role === 'EVALUATOR' ? 'bg-purple-100 text-purple-800' :
                                'bg-gray-100 text-gray-800'
                            }`}>
                            {user.role}
                        </span>
                        {!user.is_active && <Badge variant="destructive">Inactive</Badge>}
                    </div>
                </div>

                {/* Stats row */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    {[
                        { label: 'Total Tests', value: stats.total_attempts },
                        { label: 'Evaluated', value: stats.evaluated_attempts },
                        { label: 'Latest Band', value: stats.latest_overall?.toFixed(1) ?? '—' },
                        { label: 'Highest Band', value: stats.highest_overall?.toFixed(1) ?? '—' },
                        { label: 'Average Band', value: stats.average_overall?.toFixed(1) ?? '—' },
                    ].map(s => (
                        <Card key={s.label}>
                            <CardContent className="pt-4 text-center">
                                <p className="text-2xl font-bold text-primary">{s.value}</p>
                                <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Progress Graph */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <TrendingUp className="w-4 h-4" />
                            Band Score Progress
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ProgressGraph
                            dataPoints={progressData}
                            period={period}
                            onPeriodChange={handlePeriodChange}
                            loading={loadingProgress}
                        />
                    </CardContent>
                </Card>

                {/* Test History */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <FileText className="w-4 h-4" />
                            Test History ({attempts.length})
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        {attempts.length === 0 ? (
                            <p className="text-muted-foreground text-center py-8">No test attempts yet.</p>
                        ) : (
                            <div className="divide-y">
                                {attempts.map((attempt: any) => {
                                    const sc = attempt.scorecard;
                                    const attemptId = Number(attempt.id);
                                    const isExpanded = expandedAttempt === attemptId;
                                    return (
                                        <div key={attemptId}>
                                            <button
                                                type="button"
                                                className="w-full flex items-center justify-between p-4 hover:bg-muted/40 transition-colors text-left"
                                                onClick={() => setExpandedAttempt(isExpanded ? null : attemptId)}
                                            >
                                                <div className="space-y-0.5">
                                                    <p className="font-medium text-sm">
                                                        {attempt.test_title}
                                                        {attempt.is_practice && (
                                                            <span className="ml-2 text-xs bg-muted text-muted-foreground px-1.5 py-0.5 rounded">Practice</span>
                                                        )}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {new Date(attempt.started_at).toLocaleDateString()} ·{' '}
                                                        {attempt.selected_modules.join(', ')}
                                                    </p>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    {(() => {
                                                        // For full tests, show overall band
                                                        if (sc?.overall_band !== null && sc?.overall_band !== undefined && sc.overall_band > 0) {
                                                            return (
                                                                <span className="text-sm font-bold text-primary">
                                                                    Band {sc.overall_band.toFixed(1)}
                                                                </span>
                                                            );
                                                        }
                                                        // For single module tests, show the module's band
                                                        const moduleBand = sc?.reading_band || sc?.listening_band || sc?.writing_band || sc?.speaking_band;
                                                        if (moduleBand !== null && moduleBand !== undefined) {
                                                            return (
                                                                <span className="text-sm font-bold text-primary">
                                                                    Band {Number(moduleBand).toFixed(1)}
                                                                </span>
                                                            );
                                                        }
                                                        return <span className="text-xs text-muted-foreground">No band yet</span>;
                                                    })()}
                                                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${STATUS_COLORS[attempt.status] || 'bg-muted text-muted-foreground'}`}>
                                                        {attempt.status}
                                                    </span>
                                                    {isExpanded ? <ChevronDown className="w-4 h-4 text-muted-foreground" /> : <ChevronRight className="w-4 h-4 text-muted-foreground" />}
                                                </div>
                                            </button>

                                            {isExpanded && sc && (
                                                <div className="px-4 pb-4 bg-muted/20">
                                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-3">
                                                        {[
                                                            { label: 'Reading', value: sc.reading_band },
                                                            { label: 'Listening', value: sc.listening_band },
                                                            { label: 'Writing', value: sc.writing_band },
                                                            { label: 'Speaking', value: sc.speaking_band },
                                                        ].map(m => (
                                                            m.value !== null && m.value !== undefined ? (
                                                                <div key={m.label} className="bg-background rounded p-3 text-center border">
                                                                    <p className="text-lg font-bold text-primary">{Number(m.value).toFixed(1)}</p>
                                                                    <p className="text-xs text-muted-foreground">{m.label}</p>
                                                                </div>
                                                            ) : null
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                            {isExpanded && !sc && (
                                                <div className="px-4 pb-4 text-sm text-muted-foreground italic">
                                                    No scorecard available yet.
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Report Card Download */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Report Card</CardTitle>
                        <p className="text-sm text-muted-foreground">
                            Download a full PDF report card including all test results and progress overview.
                        </p>
                    </CardHeader>
                    <CardContent>
                        <ReportCard user={user} attempts={attempts} stats={stats} />
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
