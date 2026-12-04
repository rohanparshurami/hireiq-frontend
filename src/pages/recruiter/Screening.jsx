import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { jobsAPI, agentAPI } from '../../api';
import { Zap, ChevronDown, ChevronUp, CheckCircle, XCircle, Loader, Users } from 'lucide-react';
import ScoreRing from '../../components/ScoreRing';
import toast from 'react-hot-toast';

const PIPELINE_STEPS = [
  { key: 'fetch',    label: 'Fetching candidates via vector search' },
  { key: 'resume',   label: 'ResumeAnalyst Agent — extracting profiles' },
  { key: 'match',    label: 'JobMatcher Agent — scoring against job' },
  { key: 'decision', label: 'Conditional routing (LangGraph)' },
  { key: 'plan',     label: 'InterviewPlanner Agent — generating questions' },
];

function PipelineVisualiser({ activeStep, done }) {
  return (
    <div className="bg-gray-900 rounded-xl p-5 font-mono text-sm mb-6">
      <div className="text-gray-400 mb-3 text-xs">▶ LangGraph pipeline running…</div>
      {PIPELINE_STEPS.map((step, i) => {
        const isActive = step.key === activeStep;
        const isDone   = done.includes(step.key);
        return (
          <div key={step.key} className="flex items-center gap-3 py-1">
            <span className="text-gray-600 w-4 text-right text-xs">{i + 1}</span>
            {isDone   ? <CheckCircle size={14} className="text-green-400 flex-shrink-0" /> :
             isActive ? <Loader size={14} className="text-blue-400 animate-spin flex-shrink-0" /> :
                        <div className="w-3.5 h-3.5 rounded-full border border-gray-600 flex-shrink-0" />}
            <span className={
              isDone   ? 'text-green-400' :
              isActive ? 'text-blue-300' :
                         'text-gray-600'
            }>
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function CandidateCard({ result }) {
  const [open, setOpen] = useState(false);
  const match = result.matchResult || {};
  const plan  = result.interviewPlan;

  const scoreColor =
    (match.matchScore || 0) >= 75 ? 'text-green-700' :
    (match.matchScore || 0) >= 50 ? 'text-yellow-700' :
                                    'text-red-700';

  return (
    <div className="card overflow-hidden">
      <div className="p-5 flex items-center gap-4">
        {/* Score */}
        <ScoreRing score={match.matchScore || 0} size={72} />

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <h3 className="font-semibold text-gray-900">
              {result.candidateProfile?.candidateName || 'Candidate'}
            </h3>
            <span className={result.decision === 'shortlist' ? 'badge-green' : 'badge-red'}>
              {result.decision === 'shortlist' ? '✓ Shortlisted' : '✗ Rejected'}
            </span>
          </div>
          <p className="text-sm text-gray-500 mb-2">
            {result.candidateProfile?.currentRole || '—'} ·{' '}
            {result.candidateProfile?.totalExperienceYears || '?'} yrs exp
          </p>
          <div className="flex flex-wrap gap-1.5">
            {(result.candidateProfile?.skills || []).slice(0, 5).map((s) => (
              <span key={s} className="badge-gray text-xs">{s}</span>
            ))}
          </div>
        </div>

        {/* Match level + expand */}
        <div className="flex flex-col items-end gap-2 flex-shrink-0">
          <span className={`text-xs font-semibold ${scoreColor}`}>
            {match.matchLevel || '—'}
          </span>
          <button onClick={() => setOpen(!open)}
            className="text-gray-400 hover:text-gray-600 transition-colors">
            {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>
        </div>
      </div>

      {/* Expanded detail */}
      {open && (
        <div className="border-t border-gray-100 p-5 space-y-5 bg-gray-50">
          {/* Match summary */}
          {match.reasonSummary && (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">AI Summary</p>
              <p className="text-sm text-gray-700 italic">"{match.reasonSummary}"</p>
            </div>
          )}

          {/* Skills breakdown */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {match.matchedSkills?.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-green-700 mb-1.5 flex items-center gap-1">
                  <CheckCircle size={12} /> Matched Skills
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {match.matchedSkills.map((s) => <span key={s} className="badge-green text-xs">{s}</span>)}
                </div>
              </div>
            )}
            {match.missingSkills?.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-red-700 mb-1.5 flex items-center gap-1">
                  <XCircle size={12} /> Missing Skills
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {match.missingSkills.map((s) => <span key={s} className="badge-red text-xs">{s}</span>)}
                </div>
              </div>
            )}
          </div>

          {/* Interview plan */}
          {plan && (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                Interview Plan — {plan.interviewFocus}
              </p>
              {[
                { label: 'Technical',   questions: plan.technicalQuestions,  color: 'blue'   },
                { label: 'Behavioural', questions: plan.behavioralQuestions,  color: 'purple' },
                { label: 'Gap Probes',  questions: plan.gapProbeQuestions,    color: 'orange' },
              ].map(({ label, questions, color }) =>
                questions?.length > 0 ? (
                  <div key={label} className="mb-3">
                    <p className={`text-xs font-medium text-${color}-700 mb-1.5`}>{label}</p>
                    <ul className="space-y-1">
                      {questions.map((q, i) => (
                        <li key={i} className="text-sm text-gray-700 flex gap-2">
                          <span className="text-gray-400 flex-shrink-0">{i + 1}.</span>
                          <span>{q}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function Screening() {
  const [searchParams] = useSearchParams();
  const preselectedJob = searchParams.get('jobId');

  const [jobs, setJobs]           = useState([]);
  const [selectedJob, setSelectedJob] = useState(preselectedJob || '');
  const [topK, setTopK]           = useState(5);
  const [running, setRunning]     = useState(false);
  const [activeStep, setActiveStep] = useState(null);
  const [doneSteps, setDoneSteps] = useState([]);
  const [results, setResults]     = useState([]);

  useEffect(() => {
    jobsAPI.getAll()
      .then((res) => setJobs(res.data?.data || []))
      .catch(() => {});
  }, []);

  const simulateSteps = async () => {
    const steps = ['fetch', 'resume', 'match', 'decision', 'plan'];
    for (let i = 0; i < steps.length; i++) {
      setActiveStep(steps[i]);
      await new Promise((r) => setTimeout(r, 900));
      setDoneSteps((prev) => [...prev, steps[i]]);
    }
    setActiveStep(null);
  };

  const runScreening = async () => {
    if (!selectedJob) { toast.error('Select a job first'); return; }
    setRunning(true);
    setResults([]);
    setDoneSteps([]);
    setActiveStep(null);

    // Simulate pipeline visuals alongside real API call
    simulateSteps();

    try {
      const res = await agentAPI.screenAll({ jobId: selectedJob, topK });
      const candidates = res.data?.data?.results || res.data?.data || [];
      setResults(Array.isArray(candidates) ? candidates : []);
      toast.success(`Screened ${candidates.length} candidate${candidates.length !== 1 ? 's' : ''}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Screening failed');
    } finally {
      setRunning(false);
    }
  };

  const shortlisted = results.filter((r) => r.decision === 'shortlist');
  const rejected    = results.filter((r) => r.decision === 'reject');

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">AI Screening</h1>
        <p className="text-gray-500">
          Select a job → HireIQ runs LangGraph multi-agent pipeline across all candidates
        </p>
      </div>

      {/* Controls */}
      <div className="card p-5 mb-6">
        <div className="flex flex-col sm:flex-row gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Select Job</label>
            <select value={selectedJob} onChange={(e) => setSelectedJob(e.target.value)} className="input">
              <option value="">— Choose a job —</option>
              {jobs.map((j) => (
                <option key={j._id} value={j._id}>{j.title}</option>
              ))}
            </select>
          </div>
          <div className="w-32">
            <label className="block text-sm font-medium text-gray-700 mb-1">Top K</label>
            <select value={topK} onChange={(e) => setTopK(Number(e.target.value))} className="input">
              {[3,5,8,10].map((k) => <option key={k} value={k}>{k} candidates</option>)}
            </select>
          </div>
          <button
            onClick={runScreening}
            disabled={running || !selectedJob}
            className="btn-primary flex items-center gap-2 whitespace-nowrap"
          >
            {running
              ? <><Loader size={16} className="animate-spin" /> Running…</>
              : <><Zap size={16} /> Run AI Screening</>}
          </button>
        </div>
      </div>

      {/* Pipeline visualiser */}
      {(running || doneSteps.length > 0) && (
        <PipelineVisualiser activeStep={activeStep} done={doneSteps} />
      )}

      {/* Results */}
      {results.length > 0 && (
        <div>
          {/* Summary bar */}
          <div className="flex items-center gap-4 mb-5">
            <div className="flex items-center gap-2">
              <Users size={16} className="text-gray-500" />
              <span className="text-sm text-gray-600">{results.length} screened</span>
            </div>
            <span className="badge-green">{shortlisted.length} shortlisted</span>
            <span className="badge-red">{rejected.length} rejected</span>
          </div>

          {/* Shortlisted first */}
          {shortlisted.length > 0 && (
            <div className="mb-6">
              <h2 className="text-sm font-semibold text-green-700 uppercase tracking-wide mb-3">
                Shortlisted ({shortlisted.length})
              </h2>
              <div className="space-y-3">
                {shortlisted.map((r, i) => <CandidateCard key={i} result={r} />)}
              </div>
            </div>
          )}

          {rejected.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-red-700 uppercase tracking-wide mb-3">
                Not Selected ({rejected.length})
              </h2>
              <div className="space-y-3">
                {rejected.map((r, i) => <CandidateCard key={i} result={r} />)}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Empty state */}
      {!running && results.length === 0 && doneSteps.length === 0 && (
        <div className="text-center py-16">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Zap size={28} className="text-blue-600" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">Ready to screen</h3>
          <p className="text-sm text-gray-500 max-w-sm mx-auto">
            Select a job above and click <strong>Run AI Screening</strong>. The LangGraph pipeline
            will analyse candidates and show shortlisted ones with interview plans.
          </p>
        </div>
      )}
    </div>
  );
}
