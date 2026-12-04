import { useEffect, useState } from 'react';
import { jobsAPI, resumeAPI, agentAPI } from '../../api';
import { MapPin, Briefcase, Search, Loader, CheckCircle, XCircle } from 'lucide-react';
import ScoreRing from '../../components/ScoreRing';
import toast from 'react-hot-toast';

export default function CandidateJobs() {
  const [jobs, setJobs]           = useState([]);
  const [resumes, setResumes]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [query, setQuery]         = useState('');
  const [scoring, setScoring]     = useState(null); // jobId being scored
  const [scoreResults, setScoreResults] = useState({}); // jobId → result

  useEffect(() => {
    Promise.all([
      jobsAPI.getAll(),
      resumeAPI.myResumes().catch(() => ({ data: { data: [] } })),
    ]).then(([jRes, rRes]) => {
      setJobs(jRes.data?.data || []);
      setResumes(rRes.data?.data || []);
      setLoading(false);
    });
  }, []);

  const checkFit = async (jobId) => {
    if (!resumes.length) {
      toast.error('Please upload your resume first');
      return;
    }
    setScoring(jobId);
    try {
      const res = await agentAPI.screenLangGraph({ jobId, resumeId: resumes[0]._id });
      setScoreResults((prev) => ({ ...prev, [jobId]: res.data.data }));
      toast.success('AI fit analysis complete!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Analysis failed');
    } finally {
      setScoring(null);
    }
  };

  const filtered = jobs.filter((j) =>
    !query || j.title?.toLowerCase().includes(query.toLowerCase()) ||
    j.location?.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Browse Jobs</h1>
        <p className="text-gray-500">Find your next opportunity — get an instant AI fit score</p>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by title or location…"
          className="input pl-9"
        />
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1,2,3].map((i) => (
            <div key={i} className="card p-6 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-1/3 mb-3" />
              <div className="h-3 bg-gray-100 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <Briefcase size={40} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No jobs found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((job) => {
            const result = scoreResults[job._id];
            const isScoring = scoring === job._id;

            return (
              <div key={job._id} className="card p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="font-semibold text-gray-900">{job.title}</h3>
                      <span className="badge-blue">{job.employmentType || 'Full-time'}</span>
                      {job.status === 'active' && <span className="badge-green">Active</span>}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                      {job.location && (
                        <span className="flex items-center gap-1">
                          <MapPin size={13} /> {job.location}
                        </span>
                      )}
                      {job.department && (
                        <span className="flex items-center gap-1">
                          <Briefcase size={13} /> {job.department}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-2">{job.description}</p>

                    {/* Skills */}
                    {job.requiredSkills?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {job.requiredSkills.slice(0, 6).map((s) => (
                          <span key={s} className="badge-gray">{s}</span>
                        ))}
                        {job.requiredSkills.length > 6 && (
                          <span className="badge-gray">+{job.requiredSkills.length - 6}</span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Score ring or button */}
                  <div className="flex-shrink-0 flex flex-col items-center gap-2">
                    {result ? (
                      <>
                        <ScoreRing score={result.matchResult?.matchScore || 0} size={80} />
                        <span className={result.decision === 'shortlist' ? 'badge-green' : 'badge-red'}>
                          {result.decision === 'shortlist' ? '✓ Good Fit' : '✗ Low Match'}
                        </span>
                      </>
                    ) : (
                      <button
                        onClick={() => checkFit(job._id)}
                        disabled={isScoring}
                        className="btn-primary text-sm flex items-center gap-2 whitespace-nowrap"
                      >
                        {isScoring ? (
                          <><Loader size={14} className="animate-spin" /> Analysing…</>
                        ) : (
                          'Check Fit'
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {/* Expanded result */}
                {result && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {result.matchResult?.matchedSkills?.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-green-700 mb-1.5 flex items-center gap-1">
                            <CheckCircle size={12} /> Matched Skills
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {result.matchResult.matchedSkills.map((s) => (
                              <span key={s} className="badge-green text-xs">{s}</span>
                            ))}
                          </div>
                        </div>
                      )}
                      {result.matchResult?.missingSkills?.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-red-700 mb-1.5 flex items-center gap-1">
                            <XCircle size={12} /> Skills to Develop
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {result.matchResult.missingSkills.map((s) => (
                              <span key={s} className="badge-red text-xs">{s}</span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    {result.matchResult?.reasonSummary && (
                      <p className="text-sm text-gray-600 mt-3 italic">
                        "{result.matchResult.reasonSummary}"
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
