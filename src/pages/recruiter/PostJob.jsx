import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { jobsAPI } from '../../api';
import { PlusCircle, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function PostJob() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [form, setForm] = useState({
    title: '', description: '', location: '', department: '',
    employmentType: 'Full-time', experienceLevel: 'Mid',
    requiredSkills: [], salaryRange: '',
  });

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const addSkill = (e) => {
    if (e.key === 'Enter' && skillInput.trim()) {
      e.preventDefault();
      if (!form.requiredSkills.includes(skillInput.trim())) {
        setForm({ ...form, requiredSkills: [...form.requiredSkills, skillInput.trim()] });
      }
      setSkillInput('');
    }
  };

  const removeSkill = (s) =>
    setForm({ ...form, requiredSkills: form.requiredSkills.filter((x) => x !== s) });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description) {
      toast.error('Title and description are required');
      return;
    }
    setLoading(true);
    try {
      await jobsAPI.create(form);
      toast.success('Job posted successfully!');
      navigate('/recruiter/jobs');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Post a Job</h1>
      <p className="text-gray-500 mb-8">Fill in the details — AI will use this to screen candidates</p>

      <form onSubmit={submit} className="card p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Job Title *</label>
            <input name="title" required value={form.title} onChange={handle}
              placeholder="e.g. Senior Node.js Engineer" className="input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
            <input name="location" value={form.location} onChange={handle}
              placeholder="e.g. Mumbai / Remote" className="input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
            <input name="department" value={form.department} onChange={handle}
              placeholder="e.g. Engineering" className="input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Employment Type</label>
            <select name="employmentType" value={form.employmentType} onChange={handle} className="input">
              {['Full-time', 'Part-time', 'Contract', 'Internship'].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Experience Level</label>
            <select name="experienceLevel" value={form.experienceLevel} onChange={handle} className="input">
              {['Junior', 'Mid', 'Senior', 'Lead', 'Manager'].map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Salary Range</label>
            <input name="salaryRange" value={form.salaryRange} onChange={handle}
              placeholder="e.g. ₹25–35 LPA" className="input" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Job Description *</label>
          <textarea name="description" required value={form.description} onChange={handle}
            rows={5} placeholder="Describe responsibilities, requirements and what success looks like…"
            className="input resize-none" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Required Skills
            <span className="text-gray-400 font-normal ml-1">(press Enter to add)</span>
          </label>
          <input
            value={skillInput} onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={addSkill}
            placeholder="e.g. Node.js, MongoDB, AWS…"
            className="input mb-2"
          />
          <div className="flex flex-wrap gap-2">
            {form.requiredSkills.map((s) => (
              <span key={s} className="badge-blue flex items-center gap-1 cursor-pointer"
                onClick={() => removeSkill(s)}>
                {s} <X size={11} />
              </span>
            ))}
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
            <PlusCircle size={16} />
            {loading ? 'Posting…' : 'Post Job'}
          </button>
          <button type="button" onClick={() => navigate('/recruiter/jobs')} className="btn-secondary">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
