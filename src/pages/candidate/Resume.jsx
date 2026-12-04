import { useEffect, useState, useRef } from 'react';
import { resumeAPI } from '../../api';
import { Upload, FileText, CheckCircle, Loader } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CandidateResume() {
  const [resumes, setResumes]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef();

  const load = () => {
    resumeAPI.myResumes()
      .then((res) => setResumes(res.data?.data || []))
      .catch(() => setResumes([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const uploadFile = async (file) => {
    if (!file) return;
    if (file.type !== 'application/pdf') {
      toast.error('Only PDF files are supported');
      return;
    }
    setUploading(true);
    const fd = new FormData();
    fd.append('resume', file);
    try {
      await resumeAPI.upload(fd);
      toast.success('Resume uploaded successfully!');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    uploadFile(e.dataTransfer.files[0]);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">My Resume</h1>
      <p className="text-gray-500 mb-8">Upload your resume to get AI-powered match scores for jobs</p>

      {/* Upload zone */}
      <div
        onClick={() => fileRef.current.click()}
        onDrop={onDrop}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        className={`card p-10 text-center cursor-pointer transition-all ${
          dragOver ? 'border-blue-400 bg-blue-50' : 'hover:border-blue-300 hover:bg-gray-50'
        } border-2 border-dashed`}
      >
        {uploading ? (
          <div className="flex flex-col items-center gap-3">
            <Loader size={36} className="text-blue-600 animate-spin" />
            <p className="text-gray-600 font-medium">Uploading and processing…</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center">
              <Upload size={24} className="text-blue-600" />
            </div>
            <div>
              <p className="font-medium text-gray-900">Drop your resume here</p>
              <p className="text-sm text-gray-500">or click to browse — PDF only</p>
            </div>
          </div>
        )}
        <input
          ref={fileRef} type="file" accept=".pdf" className="hidden"
          onChange={(e) => uploadFile(e.target.files[0])}
        />
      </div>

      {/* Resume list */}
      <div className="mt-8">
        <h2 className="font-semibold text-gray-900 mb-4">Uploaded Resumes</h2>
        {loading ? (
          <div className="space-y-3">
            {[1,2].map((i) => <div key={i} className="card p-4 animate-pulse h-16" />)}
          </div>
        ) : resumes.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <FileText size={32} className="mx-auto mb-2" />
            <p className="text-sm">No resumes uploaded yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {resumes.map((r, idx) => (
              <div key={r._id} className="card p-4 flex items-center gap-4">
                <div className="w-10 h-12 bg-red-50 rounded flex items-center justify-center flex-shrink-0">
                  <FileText size={18} className="text-red-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">{r.fileName || `Resume ${idx + 1}`}</p>
                  <p className="text-sm text-gray-400">
                    Uploaded {new Date(r.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric', month: 'short', year: 'numeric'
                    })}
                  </p>
                </div>
                {idx === 0 && (
                  <span className="badge-green flex items-center gap-1">
                    <CheckCircle size={11} /> Active
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
