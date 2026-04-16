import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import API from '../../api/axios';
import { FiArrowLeft, FiUser, FiPhone, FiMapPin, FiCalendar, FiCheck, FiX, FiTrash2, FiChevronRight } from 'react-icons/fi';

const statusConfig = {
  LEAD: { bg: 'bg-amber-500/10', text: 'text-amber-400', dot: 'bg-amber-400', border: 'border-amber-500/20' },
  APPROVED: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', dot: 'bg-emerald-400', border: 'border-emerald-500/20' },
  SITE_VISIT: { bg: 'bg-blue-500/10', text: 'text-blue-400', dot: 'bg-blue-400', border: 'border-blue-500/20' },
  MEASUREMENT: { bg: 'bg-violet-500/10', text: 'text-violet-400', dot: 'bg-violet-400', border: 'border-violet-500/20' },
  INSTALLATION: { bg: 'bg-orange-500/10', text: 'text-orange-400', dot: 'bg-orange-400', border: 'border-orange-500/20' },
  COMPLETED: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', dot: 'bg-emerald-400', border: 'border-emerald-500/20' },
  REJECTED: { bg: 'bg-red-500/10', text: 'text-red-400', dot: 'bg-red-400', border: 'border-red-500/20' },
};

const taskStatusConfig = {
  PENDING: { bg: 'bg-amber-500/10', text: 'text-amber-600', dot: 'bg-amber-400', border: 'border-amber-500/20', barColor: 'bg-amber-400', barWidth: 'w-[15%]' },
  IN_PROGRESS: { bg: 'bg-blue-500/10', text: 'text-blue-600', dot: 'bg-blue-400', border: 'border-blue-500/20', barColor: 'bg-blue-500', barWidth: 'w-1/2' },
  COMPLETED: { bg: 'bg-emerald-500/10', text: 'text-emerald-600', dot: 'bg-emerald-400', border: 'border-emerald-500/20', barColor: 'bg-emerald-500', barWidth: 'w-full' },
};

const stages = ['SITE_VISIT', 'MEASUREMENT', 'INSTALLATION', 'COMPLETED'];

export default function ProjectDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [districtHeads, setDistrictHeads] = useState([]);
  const [selectedDH, setSelectedDH] = useState('');
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ message: '', type: '' });

  useEffect(() => {
    fetchProject();
    fetchDistrictHeads();
    fetchTasks();
  }, [id]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: '', type: '' }), 3000);
  };

  const fetchProject = async () => {
    try {
      const res = await API.get(`/projects/${id}`);
      setProject(res.data);
    } catch {
      showToast('Failed to load project', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchDistrictHeads = async () => {
    try {
      const res = await API.get('/auth/district-heads');
      setDistrictHeads(res.data);
    } catch {
      // silent
    }
  };

  const fetchTasks = async () => {
    try {
      const res = await API.get(`/tasks/project/${id}`);
      setTasks(res.data);
    } catch {
      // silent
    }
  };

  const handleStatusChange = async (status) => {
    try {
      if (status === 'APPROVED' || status === 'REJECTED') {
        await API.put(`/projects/${id}/approve`, { action: status === 'APPROVED' ? 'approve' : 'reject' });
      } else {
        await API.put(`/projects/${id}/status`, { status });
      }
      showToast(`Project ${status.toLowerCase()} successfully`);
      fetchProject();
    } catch {
      showToast('Failed to update status', 'error');
    }
  };

  const handleAssignDH = async () => {
    if (!selectedDH) return;
    try {
      await API.put(`/projects/${id}/assign`, { districtHeadId: selectedDH });
      showToast('District Head assigned successfully');
      fetchProject();
    } catch {
      showToast('Failed to assign District Head', 'error');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this project? This action cannot be undone.')) return;
    try {
      await API.delete(`/projects/${id}`);
      showToast('Project deleted');
      setTimeout(() => navigate('/state-head/dashboard'), 1000);
    } catch {
      showToast('Failed to delete project', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="relative">
          <div className="w-14 h-14 rounded-full border-[3px] border-indigo-100"></div>
          <div className="absolute top-0 left-0 w-14 h-14 rounded-full border-[3px] border-transparent border-t-indigo-600 animate-spin"></div>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
        <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
          <FiX className="text-gray-400" size={24} />
        </div>
        <p className="text-gray-500 font-medium">Project not found</p>
        <Link to="/state-head/dashboard" className="mt-3 text-sm text-indigo-600 hover:text-indigo-700 font-medium">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const sc = statusConfig[project.status] || statusConfig.LEAD;

  return (
    <div className="animate-slide-up">
      {/* Toast */}
      {toast.message && (
        <div className={`fixed top-6 right-6 z-50 animate-slide-in-right`}>
          <div className={`flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-lg backdrop-blur-sm border text-sm font-medium ${
            toast.type === 'error'
              ? 'bg-red-500/90 border-red-400/30 text-white'
              : 'bg-emerald-500/90 border-emerald-400/30 text-white'
          }`}>
            <div className={`w-2 h-2 rounded-full ${toast.type === 'error' ? 'bg-red-200' : 'bg-emerald-200'} animate-pulse-soft`}></div>
            {toast.message}
          </div>
        </div>
      )}

      {/* Back Navigation */}
      <Link
        to="/state-head/dashboard"
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-indigo-600 font-medium mb-6 transition-colors group"
      >
        <FiArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
        Back to Dashboard
      </Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">{project.title}</h1>
          {project.description && (
            <p className="text-gray-500 mt-1.5 text-sm leading-relaxed max-w-2xl">{project.description}</p>
          )}
        </div>
        <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider border self-start ${sc.bg} ${sc.text} ${sc.border}`}>
          <span className={`w-2 h-2 rounded-full ${sc.dot} animate-pulse-soft`}></span>
          {project.status}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Project Info & Tasks */}
        <div className="lg:col-span-2 space-y-6">
          {/* Project Details Card */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-100/80 p-6 hover:shadow-md transition-shadow duration-300">
            <h2 className="text-lg font-semibold text-gray-900 mb-5 flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <FiUser className="text-white" size={14} />
              </div>
              Project Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <InfoRow icon={<FiUser size={15} />} label="Client Name" value={project.clientName} />
              <InfoRow icon={<FiPhone size={15} />} label="Client Phone" value={project.clientPhone} />
              <InfoRow icon={<FiMapPin size={15} />} label="Location" value={project.location} />
              <InfoRow icon={<FiUser size={15} />} label="Created By" value={project.createdBy?.name || 'N/A'} />
              <InfoRow icon={<FiUser size={15} />} label="Assigned DH" value={project.assignedDistrictHead?.name || 'Not assigned'} />
              <InfoRow icon={<FiCalendar size={15} />} label="Created" value={new Date(project.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} />
            </div>
          </div>

          {/* Stage Progression */}
          {project.status !== 'LEAD' && project.status !== 'REJECTED' && (
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-100/80 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-5 flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center">
                  <FiChevronRight className="text-white" size={14} />
                </div>
                Stage Progression
              </h2>
              <div className="flex flex-wrap gap-3">
                {stages.map((stage) => {
                  const stageConf = statusConfig[stage];
                  const isCurrent = project.status === stage;
                  return (
                    <button
                      key={stage}
                      onClick={() => handleStatusChange(stage)}
                      disabled={isCurrent}
                      className={`relative px-4 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider border transition-all duration-200 ${
                        isCurrent
                          ? `${stageConf.bg} ${stageConf.text} ${stageConf.border} ring-2 ring-offset-2 ring-${stage === 'COMPLETED' ? 'emerald' : stage === 'SITE_VISIT' ? 'blue' : stage === 'MEASUREMENT' ? 'violet' : 'orange'}-300 cursor-default`
                          : 'bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100 hover:border-gray-300 hover:text-gray-700'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {isCurrent && <span className={`w-1.5 h-1.5 rounded-full ${stageConf.dot} animate-pulse-soft`}></span>}
                        {stage.replace('_', ' ')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tasks Section */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-100/80 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-5 flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                <FiCheck className="text-white" size={14} />
              </div>
              Tasks
              <span className="ml-auto text-xs font-medium text-gray-400 bg-gray-100 px-2.5 py-1 rounded-full">{tasks.length}</span>
            </h2>
            {tasks.length === 0 ? (
              <div className="text-center py-10">
                <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-3">
                  <FiCheck className="text-gray-300" size={20} />
                </div>
                <p className="text-gray-400 text-sm">No tasks created yet</p>
              </div>
            ) : (
              <div className="space-y-3 stagger-children">
                {tasks.map((task) => {
                  const tc = taskStatusConfig[task.status] || taskStatusConfig.PENDING;
                  return (
                    <div key={task._id} className="flex items-center justify-between p-4 rounded-xl bg-gray-50/80 border border-gray-100 hover:bg-white hover:shadow-sm transition-all duration-200 group">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-800 group-hover:text-gray-900 transition-colors">{task.title}</p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          Assigned to: {task.assignedTo?.name || 'Unassigned'}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 ml-3">
                        <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border ${tc.bg} ${tc.text} ${tc.border}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${tc.dot}`}></span>
                          {task.status?.replace('_', ' ')}
                        </div>
                        <div className="w-16 bg-gray-200 rounded-full h-1.5 overflow-hidden">
                          <div className={`h-full rounded-full ${tc.barColor} ${tc.barWidth} transition-all duration-500`}></div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column - Actions */}
        <div className="space-y-6">
          {/* Approve / Reject */}
          {project.status === 'LEAD' && (
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-100/80 p-6 animate-scale-in">
              <h3 className="text-sm font-semibold text-gray-900 mb-4 uppercase tracking-wider">Approval</h3>
              <div className="flex gap-3">
                <button
                  onClick={() => handleStatusChange('APPROVED')}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-xl text-sm font-semibold hover:from-emerald-600 hover:to-green-700 transition-all duration-200 shadow-sm hover:shadow-md hover:shadow-emerald-200/50 active:scale-[0.98]"
                >
                  <FiCheck size={16} />
                  Approve
                </button>
                <button
                  onClick={() => handleStatusChange('REJECTED')}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-xl text-sm font-semibold hover:from-red-600 hover:to-rose-700 transition-all duration-200 shadow-sm hover:shadow-md hover:shadow-red-200/50 active:scale-[0.98]"
                >
                  <FiX size={16} />
                  Reject
                </button>
              </div>
            </div>
          )}

          {/* Assign District Head */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-100/80 p-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-4 uppercase tracking-wider">Assign District Head</h3>
            <select
              value={selectedDH}
              onChange={(e) => setSelectedDH(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 outline-none mb-3 text-gray-800 bg-white transition-all duration-200 hover:border-gray-300"
            >
              <option value="">Select District Head</option>
              {districtHeads.map((dh) => (
                <option key={dh._id} value={dh._id}>{dh.name}</option>
              ))}
            </select>
            <button
              onClick={handleAssignDH}
              disabled={!selectedDH}
              className="w-full py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl text-sm font-semibold hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm hover:shadow-md hover:shadow-indigo-200/50 active:scale-[0.98]"
            >
              Assign
            </button>
          </div>

          {/* Danger Zone */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-red-100/80 p-6">
            <h3 className="text-sm font-semibold text-red-600 mb-2 uppercase tracking-wider">Danger Zone</h3>
            <p className="text-xs text-gray-400 mb-4">This action is permanent and cannot be undone.</p>
            <button
              onClick={handleDelete}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-red-50 text-red-600 border border-red-200 rounded-xl text-sm font-semibold hover:bg-red-500 hover:text-white hover:border-red-500 transition-all duration-200 active:scale-[0.98]"
            >
              <FiTrash2 size={15} />
              Delete Project
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-xl bg-gray-50/60 hover:bg-gray-50 transition-colors">
      <div className="w-8 h-8 rounded-lg bg-white border border-gray-100 flex items-center justify-center text-gray-400 shrink-0 mt-0.5">
        {icon}
      </div>
      <div>
        <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">{label}</p>
        <p className="text-sm text-gray-800 font-medium mt-0.5">{value || 'N/A'}</p>
      </div>
    </div>
  );
}
