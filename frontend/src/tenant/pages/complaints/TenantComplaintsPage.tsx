import React, { useState, useEffect } from 'react';
import { MessageSquareWarning, Plus, CheckCircle2, AlertCircle } from 'lucide-react';
import { tenantApi } from '@/tenant/api/tenantApi';
import { MaintenanceComplaint } from '@/shared/types';

export const TenantComplaintsPage: React.FC = () => {
  const [complaints, setComplaints] = useState<MaintenanceComplaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('MEDIUM');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadComplaints();
  }, []);

  const loadComplaints = async () => {
    setLoading(true);
    try {
      const data = await tenantApi.getComplaints();
      setComplaints(data || []);
    } catch {
      setComplaints([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setFeedback('');
    try {
      await tenantApi.submitComplaint({ title, description, priority });
      setTitle('');
      setDescription('');
      setShowForm(false);
      setFeedback('Maintenance ticket submitted successfully.');
      await loadComplaints();
    } catch (err: any) {
      setError(err.message || 'Failed to submit complaint');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#1c2b25]">Complaints &amp; Support</h1>
          <p className="text-sm text-[#5c7167]">Raise maintenance requests and track resolution status</p>
        </div>
        <button type="button" onClick={() => setShowForm((p) => !p)} className="btn-primary gap-2">
          <Plus className="w-4 h-4" />
          <span>{showForm ? 'Cancel' : 'Raise Complaint'}</span>
        </button>
      </div>

      {feedback && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2 font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{feedback}</span>
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="hod-card p-5 space-y-4">
          <h2 className="text-base font-bold text-[#1c2b25]">New Maintenance Request</h2>
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-[#5c7167] mb-1">Issue Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Bathroom tap leaking"
              className="hod-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5c7167] mb-1">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as any)}
              className="hod-input"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High (Urgent)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5c7167] mb-1">Description *</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the issue..."
              className="hod-input"
            />
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Submitting...' : 'Submit Ticket'}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {loading ? (
          <div className="hod-card p-8 text-center text-sm text-[#5c7167]">Loading complaints...</div>
        ) : complaints.length === 0 ? (
          <div className="hod-card p-10 text-center">
            <MessageSquareWarning className="w-10 h-10 text-[#5c7167]/50 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-[#1c2b25]">No complaints raised</h3>
            <p className="text-xs text-[#5c7167] mt-1">Click &quot;Raise Complaint&quot; if you need any maintenance help.</p>
          </div>
        ) : (
          complaints.map((c) => (
            <div key={c.id} className="hod-card p-4 sm:p-5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-bold text-[#1c2b25]">{c.title}</h3>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                    c.status === 'RESOLVED'
                      ? 'bg-emerald-50 text-emerald-700'
                      : c.status === 'IN_PROGRESS'
                      ? 'bg-amber-50 text-amber-700'
                      : 'bg-red-50 text-red-700'
                  }`}
                >
                  {c.status}
                </span>
              </div>
              <p className="text-xs text-[#5c7167]">{c.description}</p>
              <p className="text-[11px] text-[#5c7167]">
                Priority: <strong>{c.priority}</strong> • Room {c.roomNumber}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
