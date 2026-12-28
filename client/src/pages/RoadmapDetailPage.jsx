import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Clock,
  ExternalLink,
  RotateCcw,
  Save,
  Trophy,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function RoadmapDetailPage() {
  const { slug } = useParams();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  const loadRoadmap = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/roadmaps/${slug}`);
      setRoadmap(data.roadmap);
      setNotes(data.roadmap.notes || '');
    } catch {
      setRoadmap(null);
      showToast('Roadmap not found.', 'error');
    } finally {
      setLoading(false);
    }
  }, [slug, showToast]);

  useEffect(() => {
    loadRoadmap();
  }, [loadRoadmap]);

  const handleToggleStep = async (stepId) => {
    if (!isAuthenticated) {
      showToast('Please sign in to save your roadmap progress.', 'info');
      return;
    }
    setTogglingId(stepId);
    try {
      const { data } = await api.post(`/roadmaps/${roadmap._id}/toggle-step`, { stepId });
      setRoadmap((prev) => ({
        ...prev,
        completedSteps: data.completedSteps,
        completedCount: data.completedCount,
        totalSteps: data.totalSteps,
        progressPercent: data.progressPercent,
        isCompleted: data.isCompleted,
        nextStep: data.nextStep,
      }));
      if (data.isCompleted && data.completed) {
        showToast('Congratulations! You completed this entire roadmap!', 'success');
      } else if (data.completed) {
        showToast('Milestone completed!', 'success');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update progress', 'error');
    } finally {
      setTogglingId(null);
    }
  };

  const handleSaveNotes = async () => {
    if (!isAuthenticated) {
      showToast('Sign in to save personal study notes.', 'info');
      return;
    }
    setSavingNotes(true);
    try {
      await api.put(`/roadmaps/${roadmap._id}/notes`, { notes });
      showToast('Study notes saved!', 'success');
    } catch {
      showToast('Failed to save notes.', 'error');
    } finally {
      setSavingNotes(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Reset all completed steps for this roadmap?')) return;
    try {
      const { data } = await api.post(`/roadmaps/${roadmap._id}/reset`);
      setRoadmap((prev) => ({
        ...prev,
        ...data,
      }));
      showToast('Roadmap progress reset.', 'info');
    } catch {
      showToast('Could not reset progress.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-5">
        <div className="h-48 bg-white border border-stone-200 rounded-3xl animate-pulse" />
        <div className="h-80 bg-white border border-stone-200 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (!roadmap) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Roadmap not found</h1>
        <Link to="/roadmaps" className="text-sm font-semibold text-indigo-600 mt-3 inline-block">
          ← Back to all Roadmaps
        </Link>
      </div>
    );
  }

  const doneSet = new Set(roadmap.completedSteps || []);

  // Group steps by phase preserving order
  const phases = [];
  const phaseMap = new Map();
  for (const step of roadmap.steps || []) {
    const key = step.phase || 'Milestones';
    if (!phaseMap.has(key)) {
      const group = { name: key, steps: [] };
      phaseMap.set(key, group);
      phases.push(group);
    }
    phaseMap.get(key).steps.push(step);
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <Link
        to="/roadmaps"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-5"
      >
        <ArrowLeft className="w-4 h-4" /> All Learning Roadmaps
      </Link>

      {/* Header Card */}
      <div className="bg-white border border-stone-200 rounded-3xl overflow-hidden shadow-soft mb-6">
        <div className="h-2.5" style={{ backgroundColor: roadmap.accentColor || '#4f46e5' }} />
        <div className="p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 flex-wrap mb-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">
                  {roadmap.level}
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <Clock className="w-3.5 h-3.5" /> {roadmap.estimatedWeeks} weeks
                </span>
                {roadmap.sector && (
                  <Link
                    to={`/portals/${roadmap.sector.slug}`}
                    className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-stone-100 text-slate-700 hover:bg-stone-200/70"
                  >
                    {roadmap.sector.name} Portal →
                  </Link>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {roadmap.title}
              </h1>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">{roadmap.description}</p>
            </div>

            {isAuthenticated && roadmap.completedCount > 0 && (
              <button
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-200 hover:bg-stone-50 text-xs font-semibold text-slate-600 shrink-0 self-start"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            )}
          </div>

          {/* Progress Bar */}
          <div className="mt-6 pt-5 border-t border-stone-100">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="font-semibold text-slate-700 inline-flex items-center gap-1.5">
                {roadmap.isCompleted ? (
                  <>
                    <Trophy className="w-4 h-4 text-emerald-600" />
                    Roadmap completed!
                  </>
                ) : (
                  <>
                    <BookOpen className="w-4 h-4 text-indigo-600" />
                    {roadmap.completedCount} of {roadmap.totalSteps} milestones completed
                  </>
                )}
              </span>
              <span
                className={`font-extrabold ${
                  roadmap.isCompleted ? 'text-emerald-600' : 'text-indigo-600'
                }`}
              >
                {roadmap.progressPercent}%
              </span>
            </div>
            <div className="w-full h-3 bg-stone-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${roadmap.progressPercent}%`,
                  backgroundColor: roadmap.isCompleted
                    ? '#10b981'
                    : roadmap.accentColor || '#4f46e5',
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Recommended Next Step */}
      {roadmap.nextStep && (
        <div className="bg-indigo-50 border border-indigo-200/70 rounded-2xl p-4 sm:p-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5">
              <Sparkles className="w-4 h-4" />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                Up Next · {roadmap.nextStep.phase}
              </p>
              <p className="font-bold text-slate-900 text-sm">{roadmap.nextStep.title}</p>
            </div>
          </div>
          <button
            onClick={() => handleToggleStep(roadmap.nextStep._id)}
            disabled={togglingId === roadmap.nextStep._id}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shrink-0 self-start sm:self-center"
          >
            Mark Complete
          </button>
        </div>
      )}

      {/* Main Layout: Timeline + Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6">
        <div className="space-y-6">
          {phases.map((phase) => {
            const phaseDone = phase.steps.filter((s) => doneSet.has(s._id.toString())).length;
            return (
              <div
                key={phase.name}
                className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-soft"
              >
                <div className="px-5 py-3.5 bg-stone-50 border-b border-stone-100 flex items-center justify-between">
                  <h2 className="font-bold text-sm text-slate-900">{phase.name}</h2>
                  <span className="text-xs font-semibold text-slate-500">
                    {phaseDone} / {phase.steps.length} done
                  </span>
                </div>
                <div className="divide-y divide-stone-100">
                  {phase.steps.map((step) => {
                    const isDone = doneSet.has(step._id.toString());
                    return (
                      <div
                        key={step._id}
                        className={`p-5 flex items-start gap-3.5 transition-colors ${
                          isDone ? 'bg-emerald-50/30' : ''
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleToggleStep(step._id)}
                          disabled={togglingId === step._id}
                          aria-label={isDone ? `Unmark ${step.title}` : `Complete ${step.title}`}
                          className={`mt-0.5 w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all ${
                            isDone
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'border-stone-300 hover:border-indigo-500'
                          }`}
                        >
                          {isDone && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </button>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 flex-wrap">
                            <h3
                              className={`font-bold text-sm ${
                                isDone ? 'text-slate-500 line-through' : 'text-slate-900'
                              }`}
                            >
                              {step.title}
                            </h3>
                            <span className="text-[11px] font-medium text-slate-500 shrink-0">
                              {step.duration}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            {step.description}
                          </p>
                          {step.resourceUrl && (
                            <a
                              href={step.resourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 mt-2.5 text-xs font-semibold text-indigo-600 hover:underline"
                            >
                              {step.resourceTitle || 'Open resource'}
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Study Notes Sidebar */}
        <aside className="space-y-4">
          <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-soft sticky top-20">
            <h3 className="font-bold text-sm text-slate-900 mb-1">Personal Study Notes</h3>
            <p className="text-xs text-slate-500 mb-3">
              Save takeaways, links, or questions while progressing through this track.
            </p>
            <textarea
              rows={8}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                isAuthenticated
                  ? 'Jot down key lessons, practice ideas, or links...'
                  : 'Sign in to save personal notes...'
              }
              className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <button
              onClick={handleSaveNotes}
              disabled={savingNotes}
              className="mt-3 w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold"
            >
              <Save className="w-3.5 h-3.5" />
              {savingNotes ? 'Saving...' : 'Save Notes'}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
