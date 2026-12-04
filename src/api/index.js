import client from './client';

// ── Auth ──────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => client.post('/auth/register', data),
  login:    (data) => client.post('/auth/login', data),
  profile:  ()     => client.get('/auth/profile'),
};

// ── Jobs ──────────────────────────────────────────────────────────────────
export const jobsAPI = {
  create:  (data)   => client.post('/jobs/create', data),
  getAll:  (data)   => client.post('/jobs/getAllJobs', data || {}),
  getOne:  (jobId)  => client.post('/jobs/getJob', { jobId }),
  update:  (data)   => client.post('/jobs/updateJob', data),
  delete:  (jobId)  => client.post('/jobs/deleteJob', { jobId }),
};

// ── Resume ────────────────────────────────────────────────────────────────
export const resumeAPI = {
  upload:   (formData) => client.post('/resume/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  myResumes: ()        => client.post('/resume/myResumes'),
  match:     (data)    => client.post('/resume/match', data),
  feedback:  (data)    => client.post('/resume/feedback', data),
};

// ── Search ────────────────────────────────────────────────────────────────
export const searchAPI = {
  findJobs:       (data) => client.post('/search/jobs', data),
  findCandidates: (data) => client.post('/search/candidates', data),
};

// ── Multi-agent pipeline ──────────────────────────────────────────────────
export const agentAPI = {
  analyseCandidate: (data) => client.post('/agent/analyse-candidate', data),
  screenAll:        (data) => client.post('/agent/screen-all', data),
  screenLangGraph:  (data) => client.post('/agent/screen-langgraph', data),
};
