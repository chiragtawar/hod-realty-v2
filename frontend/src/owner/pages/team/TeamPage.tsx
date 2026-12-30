import React, { useState, useEffect } from 'react';
import { UserCheck, Plus, Shield, Mail, Phone, Key, ToggleLeft, ToggleRight, Trash2, CheckCircle, AlertCircle, X, RefreshCw, Lock, Eye, EyeOff } from 'lucide-react';
import { ownerApi as api } from '@/owner/api/ownerApi';
import { TeamMember } from '@/owner/types';

export const TeamPage: React.FC = () => {
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<'MANAGER' | 'CARETAKER' | 'ACCOUNTANT' | 'OWNER'>('MANAGER');
  const [active, setActive] = useState(true);
  const [authMode, setAuthMode] = useState<'PASSWORD' | 'INVITE'>('PASSWORD');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([
    'PROPERTIES_READ_WRITE',
    'TENANTS_READ_WRITE',
    'COLLECTIONS_RECORD',
  ]);
  const [submitting, setSubmitting] = useState(false);

  // Password Reset Modal State
  const [resetModalUser, setResetModalUser] = useState<TeamMember | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [resetting, setResetting] = useState(false);

  const loadTeam = async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      const data = await api.getTeam();
      setTeam(data || []);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to load team directory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeam();
  }, []);

  const handleTogglePermission = (perm: string) => {
    if (selectedPermissions.includes(perm)) {
      setSelectedPermissions(selectedPermissions.filter((p) => p !== perm));
    } else {
      setSelectedPermissions([...selectedPermissions, perm]);
    }
  };

  const handleCreateMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    try {
      if (authMode === 'PASSWORD' && (!password || password.length < 6)) {
        throw new Error('Password must be at least 6 characters long.');
      }

      await api.createTeamMember({
        fullName,
        email,
        phone: phone || undefined,
        role,
        password: authMode === 'PASSWORD' ? password : undefined,
        sendInvite: authMode === 'INVITE',
        permissions: selectedPermissions,
        active,
      });

      setToastMsg(`Team member ${fullName} created successfully with ${role} login access.`);
      setShowAddModal(false);
      // Reset form
      setFullName('');
      setEmail('');
      setPhone('');
      setPassword('');
      await loadTeam();
      setTimeout(() => setToastMsg(null), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create team member');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (member: TeamMember) => {
    try {
      const updatedActive = !member.active;
      await api.updateTeamMemberStatus(member.id, updatedActive);
      setToastMsg(`Status for ${member.fullName} updated to ${updatedActive ? 'Active' : 'Inactive'}.`);
      await loadTeam();
      setTimeout(() => setToastMsg(null), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update member status');
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetModalUser) return;
    if (!newPassword || newPassword.length < 6) {
      setErrorMsg('New password must be at least 6 characters.');
      return;
    }
    setResetting(true);
    setErrorMsg(null);
    try {
      await api.resetTeamMemberPassword(resetModalUser.id, newPassword);
      setToastMsg(`Password successfully reset for ${resetModalUser.fullName}.`);
      setResetModalUser(null);
      setNewPassword('');
      setTimeout(() => setToastMsg(null), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to reset password');
    } finally {
      setResetting(false);
    }
  };

  const handleDeleteMember = async (member: TeamMember) => {
    if (!window.confirm(`Are you sure you want to remove ${member.fullName}? They will lose access immediately.`)) {
      return;
    }
    try {
      await api.deleteTeamMember(member.id);
      setToastMsg(`${member.fullName} removed successfully.`);
      await loadTeam();
      setTimeout(() => setToastMsg(null), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to remove team member');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1c2b25]">Team & Role-Based Access</h1>
          <p className="text-sm text-[#5c7167]">
            Configure staff members, delegate access scopes, and manage secure login credentials
          </p>
        </div>
        <button
          onClick={() => {
            setShowAddModal(true);
            setErrorMsg(null);
          }}
          className="btn-primary flex items-center space-x-1.5"
        >
          <Plus className="w-4 h-4 mr-1" />
          <span>Add Team Member</span>
        </button>
      </div>

      {/* Notifications */}
      {toastMsg && (
        <div className="p-4 rounded-xl bg-[#e8f4ec] border border-[#d1ebd9] text-[#1e6b42] flex items-center space-x-2 text-sm font-semibold animate-fadeIn">
          <CheckCircle className="w-5 h-5 text-[#165b33]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-center space-x-2 text-sm font-semibold animate-fadeIn">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Team Table */}
      <div className="hod-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#f7faf8] border-b border-[#e5ece8] text-xs font-semibold text-[#5c7167]">
                <th className="py-2.5 px-3">Member Name</th>
                <th className="py-2.5 px-3">Role</th>
                <th className="py-2.5 px-3">Login Identifier</th>
                <th className="py-2.5 px-3">Phone</th>
                <th className="py-2.5 px-3 text-center">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5ece8]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-[#5c7167]">
                    <div className="flex items-center justify-center space-x-2">
                      <RefreshCw className="w-4 h-4 animate-spin text-[#165b33]" />
                      <span>Loading team directory...</span>
                    </div>
                  </td>
                </tr>
              ) : team.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-[#5c7167]">
                    No staff members created yet. Click "Add Team Member" above.
                  </td>
                </tr>
              ) : (
                team.map((member) => (
                  <tr key={member.id} className="hover:bg-[#fafcfb] transition-colors">
                    <td className="py-3 px-3">
                      <span className="font-semibold text-[#1c2b25] block">{member.fullName}</span>
                      <span className="text-[10px] text-[#5c7167]">ID: {member.id}</span>
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
                        member.role === 'OWNER'
                          ? 'bg-purple-100 text-purple-800'
                          : member.role === 'MANAGER'
                          ? 'bg-[#e8f4ec] text-[#165b33]'
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {member.role}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-xs text-[#5c7167]">{member.email}</td>
                    <td className="py-3 px-3 text-xs text-[#5c7167]">{member.phone || '-'}</td>
                    <td className="py-3 px-3 text-center">
                      <button
                        onClick={() => handleToggleStatus(member)}
                        title={member.active ? 'Click to deactivate' : 'Click to activate'}
                        className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-xs font-bold transition-colors ${
                          member.active ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        <span>{member.active ? 'Active' : 'Inactive'}</span>
                      </button>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => {
                            setResetModalUser(member);
                            setNewPassword('');
                            setErrorMsg(null);
                          }}
                          className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-[#1c2b25] text-xs font-semibold rounded-lg flex items-center space-x-1"
                          title="Reset Password"
                        >
                          <Key className="w-3 h-3 text-[#5c7167]" />
                          <span>Reset Pwd</span>
                        </button>
                        <button
                          onClick={() => handleDeleteMember(member)}
                          className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                          title="Remove Member"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Team Member Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#e5ece8] relative my-auto max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#e5ece8] mb-4">
              <div className="flex items-center space-x-2">
                <Shield className="w-5 h-5 text-[#165b33]" />
                <h3 className="text-base font-bold text-[#1c2b25]">Add Team Member & Configure Access</h3>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-[#5c7167] hover:text-[#1c2b25] p-1.5 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateMember} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#1c2b25] mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Rahul Verma"
                  className="hod-input"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1c2b25] mb-1">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. rahul@hodrealty.in"
                    className="hod-input"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1c2b25] mb-1">
                    Mobile Phone (for OTP & SMS)
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. +91 98765 43210"
                    className="hod-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1c2b25] mb-1">
                    Assigned Role <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as any)}
                    className="hod-input"
                  >
                    <option value="MANAGER">MANAGER — Full Operations & Billing</option>
                    <option value="CARETAKER">CARETAKER — Meter Readings & Handover</option>
                    <option value="ACCOUNTANT">ACCOUNTANT — Financials & Collections</option>
                    <option value="OWNER">CO-OWNER — Administrative Superuser</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1c2b25] mb-1">
                    Activation Status
                  </label>
                  <div className="flex items-center space-x-2 pt-2">
                    <input
                      type="checkbox"
                      id="activeToggle"
                      checked={active}
                      onChange={(e) => setActive(e.target.checked)}
                      className="w-4 h-4 text-[#165b33] rounded"
                    />
                    <label htmlFor="activeToggle" className="text-xs font-semibold text-[#1c2b25]">
                      Enable Login Immediately
                    </label>
                  </div>
                </div>
              </div>

              {/* Password Setup Flow */}
              <div className="p-3 bg-[#f7faf8] border border-[#e5ece8] rounded-xl space-y-3">
                <label className="block text-xs font-bold text-[#1c2b25]">
                  Login Credentials Setup
                </label>
                <div className="flex space-x-4 text-xs">
                  <label className="flex items-center space-x-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="authMode"
                      checked={authMode === 'PASSWORD'}
                      onChange={() => setAuthMode('PASSWORD')}
                      className="text-[#165b33]"
                    />
                    <span>Set Initial Password</span>
                  </label>
                  <label className="flex items-center space-x-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="authMode"
                      checked={authMode === 'INVITE'}
                      onChange={() => setAuthMode('INVITE')}
                      className="text-[#165b33]"
                    />
                    <span>Send Invite Link (User sets password)</span>
                  </label>
                </div>

                {authMode === 'PASSWORD' ? (
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter minimum 6-character secure password"
                      className="hod-input pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2.5 text-[#5c7167]"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                    <span className="text-[10px] text-[#5c7167] mt-1 block">
                      Member will be prompted to change password upon first login.
                    </span>
                  </div>
                ) : (
                  <div className="p-2.5 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-800">
                    A secure, single-use invitation token will be generated for {email || 'this email'}.
                  </div>
                )}
              </div>

              {/* Permissions Scope */}
              <div>
                <label className="block text-xs font-semibold text-[#1c2b25] mb-2">
                  Access Permissions & Delegated Scopes
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {[
                    { id: 'PROPERTIES_READ_WRITE', label: 'Manage Properties & Rooms' },
                    { id: 'TENANTS_READ_WRITE', label: 'Onboard & Manage Tenants' },
                    { id: 'COLLECTIONS_RECORD', label: 'Record Collections & Payments' },
                    { id: 'BILLS_MANAGE', label: 'Generate & Edit Invoices' },
                    { id: 'METERS_LOG', label: 'Log Meter Readings' },
                    { id: 'VACATE_PERFORM', label: 'Execute Move-Out / Vacating' },
                  ].map((perm) => (
                    <label
                      key={perm.id}
                      className="flex items-center space-x-2 p-2 bg-[#f7faf8] border border-[#e5ece8] rounded-lg cursor-pointer hover:bg-gray-100"
                    >
                      <input
                        type="checkbox"
                        checked={selectedPermissions.includes(perm.id)}
                        onChange={() => handleTogglePermission(perm.id)}
                        className="w-3.5 h-3.5 text-[#165b33] rounded"
                      />
                      <span className="text-[#1c2b25] font-medium">{perm.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[#e5ece8] flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  disabled={submitting}
                  className="btn-secondary py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary py-2 text-xs flex items-center space-x-1.5"
                >
                  {submitting ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Creating Member...</span>
                    </>
                  ) : (
                    <span>Create & Save Member</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Password Reset Modal */}
      {resetModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-[#e5ece8]">
            <div className="flex items-center justify-between pb-3 border-b border-[#e5ece8] mb-4">
              <h3 className="text-sm font-bold text-[#1c2b25]">
                Reset Password for {resetModalUser.fullName}
              </h3>
              <button onClick={() => setResetModalUser(null)} className="text-[#5c7167]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleResetPassword} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#1c2b25] mb-1">
                  New Secure Password <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  required
                  placeholder="Min 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="hod-input"
                />
              </div>
              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setResetModalUser(null)}
                  disabled={resetting}
                  className="btn-secondary py-1.5 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resetting}
                  className="btn-primary py-1.5 text-xs"
                >
                  {resetting ? 'Resetting...' : 'Save New Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
