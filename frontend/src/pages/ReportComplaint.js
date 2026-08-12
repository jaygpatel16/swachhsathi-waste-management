import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from '../components/Common';

const COMPLAINT_TYPES = [
  { value: 'missed_collection', label: '🚛 Garbage Not Collected', desc: 'Collection vehicle did not come' },
  { value: 'overflowing_bin', label: '🗑️ Overflowing Dustbin', desc: 'Community bin is full and overflowing' },
  { value: 'illegal_dumping', label: '⚠️ Illegal Garbage Dumping', desc: 'Waste dumped in unauthorized area' },
  { value: 'mixed_waste_collection', label: '🔀 Mixed Waste Collection', desc: 'Collector mixing all types of waste' },
  { value: 'hazardous_waste', label: '☣️ Hazardous Waste Issue', desc: 'Chemical/medical/e-waste problem' },
  { value: 'vehicle_delay', label: '⏰ Vehicle Delay', desc: 'Collection vehicle is very late' },
  { value: 'stray_animals_waste', label: '🐕 Stray Animals & Waste', desc: 'Animals scattering garbage' },
  { value: 'other', label: '💬 Other Issue', desc: 'Any other waste management complaint' },
];

const LANGUAGES = ['English', 'Hindi', 'Gujarati'];

export default function ReportComplaint() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1=type, 2=details, 3=AI confirm, 4=success
  const [form, setForm] = useState({
    category: '', description: '', location: user?.address || '', language: user?.language || 'English',
  });
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(null);
  const [error, setError] = useState('');

  // AI-powered chat mode
  const [chatMode, setChatMode] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  const handleTypeSelect = (type) => {
    setForm(f => ({ ...f, category: type }));
    setStep(2);
  };

  const handleAnalyze = async () => {
    if (!form.description || form.description.trim().length < 15) {
      setError('Please describe your complaint in at least 15 characters.');
      return;
    }
    setError('');
    setAnalyzing(true);
    try {
      const resp = await api.post('/grievances/ai-analyze', { description: form.description, language: form.language });
      setAiAnalysis(resp.data.classification);
      setStep(3);
    } catch {
      setError('AI analysis failed. You can still submit the complaint.');
      setStep(3);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setError('');
    try {
      const resp = await api.post('/grievances', form);
      setSubmitted(resp.data);
      setStep(4);
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Chatbot complaint intake
  const handleChatSubmit = async () => {
    if (!chatInput.trim()) return;
    setChatLoading(true);
    try {
      const resp = await api.post('/grievances/ai-analyze', { description: chatInput, language: form.language });
      const analysis = resp.data.classification;
      setForm(f => ({ ...f, description: chatInput, category: analysis.category }));
      setAiAnalysis(analysis);
      setStep(3);
    } catch {
      setForm(f => ({ ...f, description: chatInput }));
      setStep(3);
    } finally {
      setChatLoading(false);
    }
  };

  if (step === 4 && submitted) {
    const g = submitted.grievance;
    return (
      <div style={{ maxWidth: 500, margin: '0 auto' }}>
        <div className="card" style={{ textAlign: 'center', padding: 36 }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>✅</div>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: '#16a34a', marginBottom: 8 }}>Complaint Submitted!</h2>
          <p style={{ color: '#6b7280', fontSize: 13.5, marginBottom: 24 }}>
            Your complaint has been received and assigned to the appropriate department using AI routing.
          </p>
          <div style={{ background: '#f0fdf4', borderRadius: 10, padding: '16px 20px', textAlign: 'left', marginBottom: 20 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 13 }}>
              <div><span style={{ color: '#9ca3af' }}>Complaint ID</span><br /><strong>{g.grievanceId}</strong></div>
              <div><span style={{ color: '#9ca3af' }}>Priority</span><br /><strong style={{ textTransform: 'capitalize', color: g.priority === 'critical' || g.priority === 'high' ? '#dc2626' : '#d97706' }}>{g.priority}</strong></div>
              <div><span style={{ color: '#9ca3af' }}>Department</span><br /><strong>{submitted.routing?.department || '—'}</strong></div>
              <div><span style={{ color: '#9ca3af' }}>SLA</span><br /><strong>{g.sla}</strong></div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
            <button className="btn btn-primary" onClick={() => navigate(`/complaint/${g.grievanceId}`)}>Track Status</button>
            <button className="btn btn-secondary" onClick={() => { setStep(1); setForm({ category: '', description: '', location: user?.address || '', language: user?.language || 'English' }); setAiAnalysis(null); setSubmitted(null); }}>
              Report Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 620, margin: '0 auto' }}>
      <div className="page-header">
        <h1>Report a Problem</h1>
        <p>File a complaint with AI-powered classification and automatic routing</p>
      </div>

      {/* Steps indicator */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24 }}>
        {['Type', 'Details', 'Confirm', 'Done'].map((s, i) => (
          <React.Fragment key={i}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 26, height: 26, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 600, background: step > i + 1 ? '#16a34a' : step === i + 1 ? '#15803d' : '#e5e7eb', color: step >= i + 1 ? 'white' : '#9ca3af' }}>
                {step > i + 1 ? '✓' : i + 1}
              </div>
              <span style={{ fontSize: 12, color: step === i + 1 ? '#16a34a' : '#9ca3af', fontWeight: step === i + 1 ? 600 : 400 }}>{s}</span>
            </div>
            {i < 3 && <div style={{ flex: 1, height: 2, background: step > i + 1 ? '#16a34a' : '#e5e7eb', borderRadius: 2 }} />}
          </React.Fragment>
        ))}
      </div>

      {error && <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#b91c1c', marginBottom: 16 }}>{error}</div>}

      {/* Step 1: Select Type */}
      {step === 1 && (
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">What is the problem?</div>
              <div className="card-subtitle">Select the complaint category</div>
            </div>
            <button className="btn btn-sm" style={{ background: '#eff6ff', color: '#2563eb' }} onClick={() => setChatMode(!chatMode)}>
              {chatMode ? '📋 Select Type' : '💬 Describe in Words'}
            </button>
          </div>

          {chatMode ? (
            <div>
              <div className="form-group">
                <label className="form-label">Language</label>
                <select className="form-select" value={form.language} onChange={e => setForm(f => ({ ...f, language: e.target.value }))}>
                  {LANGUAGES.map(l => <option key={l}>{l}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Describe your complaint</label>
                <textarea className="form-textarea" rows={4} placeholder="e.g. Garbage has not been collected for 3 days from our society..." value={chatInput} onChange={e => setChatInput(e.target.value)} />
              </div>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={handleChatSubmit} disabled={chatLoading || !chatInput.trim()}>
                {chatLoading ? 'Analyzing with AI…' : '🤖 Analyze & Continue'}
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {COMPLAINT_TYPES.map(type => (
                <button key={type.value} onClick={() => handleTypeSelect(type.value)} style={{
                  padding: '14px', background: form.category === type.value ? '#f0fdf4' : '#f9fafb',
                  border: `1.5px solid ${form.category === type.value ? '#16a34a' : '#e5e7eb'}`,
                  borderRadius: 10, cursor: 'pointer', textAlign: 'left', transition: 'all .15s', fontFamily: 'inherit',
                }}>
                  <div style={{ fontSize: 20, marginBottom: 4 }}>{type.label.split(' ')[0]}</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>{type.label.slice(2)}</div>
                  <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 3 }}>{type.desc}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Step 2: Details */}
      {step === 2 && (
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Complaint Details</div>
              <div className="card-subtitle">Tell us more about the problem</div>
            </div>
            <button className="btn btn-sm btn-secondary" onClick={() => setStep(1)}>← Back</button>
          </div>
          <div className="form-group">
            <label className="form-label">Language of Description</label>
            <select className="form-select" value={form.language} onChange={e => setForm(f => ({ ...f, language: e.target.value }))}>
              {LANGUAGES.map(l => <option key={l}>{l}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Describe the problem *</label>
            <textarea className="form-textarea" rows={5} placeholder="Describe the issue in detail. Include any relevant information like how many days the problem has persisted, number of households affected, etc." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
            <div className="form-hint">Minimum 15 characters. More detail helps faster resolution.</div>
          </div>
          <div className="form-group">
            <label className="form-label">Location / Address</label>
            <input className="form-input" type="text" placeholder="Street, Society, Landmark…" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} />
          </div>
          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={handleAnalyze} disabled={analyzing}>
            {analyzing ? 'AI Analyzing…' : '🤖 Analyze & Review'}
          </button>
        </div>
      )}

      {/* Step 3: AI Review & Confirm */}
      {step === 3 && (
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">AI Analysis Result</div>
              <div className="card-subtitle">Review before submitting</div>
            </div>
            <button className="btn btn-sm btn-secondary" onClick={() => setStep(2)}>← Edit</button>
          </div>

          {aiAnalysis && (
            <div style={{ background: '#f0fdf4', borderRadius: 10, padding: '16px', marginBottom: 20, border: '1px solid #bbf7d0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <span style={{ fontSize: 18 }}>🤖</span>
                <span style={{ fontSize: 14, fontWeight: 600, color: '#16a34a' }}>IBM Granite AI Analysis</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 13 }}>
                <div>
                  <span style={{ color: '#9ca3af' }}>Category</span>
                  <div style={{ fontWeight: 600, color: '#374151', textTransform: 'capitalize' }}>{(aiAnalysis.category || form.category || '').replace(/_/g, ' ')}</div>
                </div>
                <div>
                  <span style={{ color: '#9ca3af' }}>Priority</span>
                  <div style={{ fontWeight: 600, textTransform: 'capitalize', color: aiAnalysis.priority === 'critical' ? '#dc2626' : aiAnalysis.priority === 'high' ? '#d97706' : '#2563eb' }}>{aiAnalysis.priority}</div>
                </div>
                <div>
                  <span style={{ color: '#9ca3af' }}>Department</span>
                  <div style={{ fontWeight: 600, color: '#374151' }}>{aiAnalysis.department}</div>
                </div>
                <div>
                  <span style={{ color: '#9ca3af' }}>Target SLA</span>
                  <div style={{ fontWeight: 600, color: '#374151' }}>{aiAnalysis.suggested_sla}</div>
                </div>
              </div>
              <div style={{ marginTop: 12, padding: '8px 12px', background: 'white', borderRadius: 8, fontSize: 13, color: '#374151' }}>
                📝 <strong>Summary:</strong> {aiAnalysis.summary}
              </div>
            </div>
          )}

          <div style={{ padding: '12px', background: '#f9fafb', borderRadius: 10, marginBottom: 20 }}>
            <div style={{ fontSize: 12, color: '#9ca3af', marginBottom: 4 }}>Your complaint:</div>
            <div style={{ fontSize: 13.5, color: '#374151' }}>{form.description}</div>
            <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 6 }}>📍 {form.location}</div>
          </div>

          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '11px' }} onClick={handleSubmit} disabled={submitting}>
            {submitting ? 'Submitting…' : '✅ Submit Complaint'}
          </button>
        </div>
      )}
    </div>
  );
}
