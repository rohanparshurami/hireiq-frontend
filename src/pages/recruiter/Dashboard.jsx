import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { jobsAPI } from '../../api';
import { Briefcase, Users, Zap, ChevronRight, PlusCircle } from 'lucide-react';

export default function RecruiterDashboard() {
  const { user } = useAuth();
  const [jobs, setJobs]     = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    jobsAPI.getAll()
      .then((res) => setJobs(res.data?.data || []))
      .catch(() => setJobs([]))
      .finally(() => setLoading(false));
  }, []);

  const activeJobs = jobs.filter((j) => j.status === 'active');

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome, {user?.name?.split(' ')[0] || 'Recruiter'} 👋
          </h1>
          <p className="text-gray-500 mt-1">Manage your jobs and screen candidates with AI</p>
        </div>
        <Link to="/recruiter/jobs/new" className="btn-primary flex items-center gap-2">
          <PlusCircle size={16} /> Post Job
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          { icon: Briefcase, label: 'Total Jobs',    value: jobs.length,        color: 'blue'   },
          { icon: Briefcase, label: 'Active Jobs',   value: activeJobs.length,  color: 'green'  },
          { icon: Zap,       label: 'AI Screenings', value: '—',                color: 'purple' },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="card p-5 flex items-center gap-4">
            <div className={`w-10 h-10 rounded-lg bg-${color}-100 flex items-center justify-center`}>
              <Icon size={18} className={`text-${color}-600`} />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{loading ? '…' : value}</div>
              <div className="text-sm text-gray-500">{label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent jobs */}
        <div className="lg:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Recent Jobs</h2>
            <Link to="/recruiter/jobs" className="text-sm text-blue-600 hover:underline flex items-center gap-1">
              View all <ChevronRight size={14} />
            </Link>
          </div>
          {loading ? (
            <div className="space-y-3">
              {[1,2,3].map((i) => <div key={i} className="h-14 bg-gray-100 rounded-lg animate-pulse" />)}
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-8">
              <Briefcase size={32} className="text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-500 mb-3">No jobs posted yet</p>
              <Link to="/recruiter/jobs/new" className="btn-primary text-sm">Post your first job</Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {jobs.slice(0, 5).map((job) => (
                <div key={job._id} className="py-3 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{job.title}</p>
                    <p className="text-xs text-gray-400">{job.location} · {job.department}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={job.status === 'active' ? 'badge-green' : 'badge-gray'}>
                      {job.status}
                    </span>
                    <Link to={`/recruiter/screening?jobId=${job._id}`}
                      className="btn-secondary text-xs py-1 px-2.5 flex items-center gap-1">
                      <Zap size={12} /> Screen
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            {[
              { to: '/recruiter/jobs/new',  icon: PlusCircle, label: 'Post a new job',       color: 'blue'   },
              { to: '/recruiter/screening', icon: Zap,        label: 'Run AI screening',      color: 'purple' },
              { to: '/recruiter/jobs',      icon: Briefcase,  label: 'Manage all jobs',       color: 'gray'   },
            ].map(({ to, icon: Icon, label, color }) => (
              <Link key={to} to={to}
                className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                <div className="flex items-center gap-3">
                  <Icon size={16} className={`text-${color}-600`} />
                  <span className="text-sm font-medium text-gray-800">{label}</span>
                </div>
                <ChevronRight size={14} className="text-gray-400" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
