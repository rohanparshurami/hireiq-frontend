import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { jobsAPI } from '../../api';
import { Briefcase, PlusCircle, MapPin, Zap, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function RecruiterJobs() {
  const [jobs, setJobs]     = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const load = () => {
    jobsAPI.getAll()
      .then((res) => setJobs(res.data?.data || []))
      .catch(() => setJobs([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const deleteJob = async (jobId) => {
    if (!confirm('Delete this job?')) return;
    try {
      await jobsAPI.delete(jobId);
      toast.success('Job deleted');
      load();
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Jobs</h1>
          <p className="text-gray-500 text-sm mt-1">{jobs.length} job{jobs.length !== 1 ? 's' : ''} posted</p>
        </div>
        <Link to="/recruiter/jobs/new" className="btn-primary flex items-center gap-2">
          <PlusCircle size={16} /> Post Job
        </Link>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1,2,3].map((i) => <div key={i} className="card p-6 animate-pulse h-24" />)}
        </div>
      ) : jobs.length === 0 ? (
        <div className="text-center py-16">
          <Briefcase size={40} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 mb-4">No jobs posted yet</p>
          <Link to="/recruiter/jobs/new" className="btn-primary">Post your first job</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => (
            <div key={job._id} className="card p-5 flex items-center gap-4">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Briefcase size={18} className="text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-0.5">
                  <h3 className="font-semibold text-gray-900">{job.title}</h3>
                  <span className={job.status === 'active' ? 'badge-green' : 'badge-gray'}>
                    {job.status}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-400">
                  {job.location && <span className="flex items-center gap-1"><MapPin size={11}/>{job.location}</span>}
                  {job.department && <span>{job.department}</span>}
                  <span>Posted {new Date(job.createdAt).toLocaleDateString('en-IN')}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <Link
                  to={`/recruiter/screening?jobId=${job._id}`}
                  className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1"
                >
                  <Zap size={13} /> Screen
                </Link>
                <button
                  onClick={() => deleteJob(job._id)}
                  className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
