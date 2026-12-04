import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { resumeAPI, searchAPI } from '../../api';
import { FileText, Search, TrendingUp, ChevronRight } from 'lucide-react';
import ScoreRing from '../../components/ScoreRing';

export default function CandidateDashboard() {
  const { user } = useAuth();
  const [resumes, setResumes] = useState([]);
  const [jobs, setJobs]       = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      resumeAPI.myResumes().catch(() => ({ data: { data: [] } })),
    ]).then(([rRes]) => {
      setResumes(rRes.data?.data || []);
      setLoading(false);
    });
  }, []);

  const latestResume = resumes[0];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Welcome */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {user?.name?.split(' ')[0] || 'there'} 👋
        </h1>
        <p className="text-gray-500 mt-1">Here's your job search overview</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          { icon: FileText,   label: 'Resumes Uploaded', value: resumes.length, color: 'blue'   },
          { icon: Search,     label: 'Jobs Browsed',      value: '—',           color: 'purple' },
          { icon: TrendingUp, label: 'Best Match Score',  value: latestResume?.matchScore ? `${latestResume.matchScore}%` : '—', color: 'green' },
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Resume status */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Your Resume</h2>
            <Link to="/candidate/resume" className="text-sm text-blue-600 hover:underline flex items-center gap-1">
              Manage <ChevronRight size={14} />
            </Link>
          </div>
          {loading ? (
            <div className="h-20 bg-gray-100 rounded-lg animate-pulse" />
          ) : latestResume ? (
            <div className="flex items-center gap-4">
              <div className="w-10 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
                <FileText size={20} className="text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 truncate">{latestResume.fileName || 'Resume'}</p>
                <p className="text-sm text-gray-500">
                  Uploaded {new Date(latestResume.createdAt).toLocaleDateString()}
                </p>
              </div>
              <span className="badge-green">Active</span>
            </div>
          ) : (
            <div className="text-center py-6">
              <FileText size={32} className="text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-500 mb-3">No resume uploaded yet</p>
              <Link to="/candidate/resume" className="btn-primary text-sm">Upload Resume</Link>
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link to="/candidate/jobs"
              className="flex items-center justify-between p-3 rounded-lg bg-blue-50 hover:bg-blue-100 transition-colors">
              <div className="flex items-center gap-3">
                <Search size={18} className="text-blue-600" />
                <span className="text-sm font-medium text-blue-900">Browse open jobs</span>
              </div>
              <ChevronRight size={16} className="text-blue-500" />
            </Link>
            <Link to="/candidate/resume"
              className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
              <div className="flex items-center gap-3">
                <FileText size={18} className="text-gray-600" />
                <span className="text-sm font-medium text-gray-900">Upload / update resume</span>
              </div>
              <ChevronRight size={16} className="text-gray-400" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
