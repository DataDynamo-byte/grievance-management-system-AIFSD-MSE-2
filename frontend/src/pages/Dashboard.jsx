import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import {
  createGrievanceAPI,
  getAllGrievancesAPI,
  getGrievanceByIdAPI,
  updateGrievanceAPI,
  deleteGrievanceAPI,
  searchGrievancesAPI,
} from '../api/api';

// ─── Constants ─────────────────────────────────
const CATEGORIES = ['Academic', 'Hostel', 'Transport', 'Other'];
const STATUSES    = ['Pending', 'Resolved'];

const EMPTY_FORM = { title: '', description: '', category: 'Academic', status: 'Pending' };

// ─── Navbar ────────────────────────────────────
const Navbar = ({ student, onLogout }) => {
  const initials = student?.name
    ? student.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : 'ST';

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand">
          <div className="navbar-logo">🎓</div>
          <div className="navbar-title">
            <span>Grievance</span> Portal
          </div>
        </div>
        <div className="navbar-user">
          <div className="user-badge">
            <div className="user-avatar">{initials}</div>
            <span className="user-name">{student?.name || 'Student'}</span>
          </div>
          <button
            id="logout-btn"
            className="btn btn-secondary btn-sm"
            onClick={onLogout}
          >
            🚪 Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

// ─── Badge Helpers ─────────────────────────────
const CategoryBadge = ({ category }) => (
  <span className={`badge badge-${category?.toLowerCase()}`}>{category}</span>
);

const StatusBadge = ({ status }) => (
  <span className={`badge badge-${status?.toLowerCase()}`}>{status}</span>
);

// ─── Submit / Edit Form ─────────────────────────
const GrievanceForm = ({ onSubmit, loading, initial = EMPTY_FORM, isEdit = false }) => {
  const [form, setForm] = useState(initial);

  useEffect(() => setForm(initial), [initial]);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error('Title is required');
    if (!form.description.trim() || form.description.trim().length < 10)
      return toast.error('Description must be at least 10 characters');
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="form-group">
        <label className="form-label">Title *</label>
        <input
          name="title"
          className="form-input"
          placeholder="Brief title of your grievance"
          value={form.title}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <label className="form-label">Description *</label>
        <textarea
          name="description"
          className="form-textarea"
          placeholder="Describe your issue in detail (min. 10 characters)"
          value={form.description}
          onChange={handleChange}
          rows={4}
        />
      </div>

      <div className="form-group">
        <label className="form-label">Category *</label>
        <select name="category" className="form-select" value={form.category} onChange={handleChange}>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {isEdit && (
        <div className="form-group">
          <label className="form-label">Status</label>
          <select name="status" className="form-select" value={form.status} onChange={handleChange}>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      )}

      <button
        id={isEdit ? 'update-grievance-btn' : 'submit-grievance-btn'}
        type="submit"
        className="btn btn-primary btn-full"
        disabled={loading}
      >
        {loading ? <span className="spinner" /> : isEdit ? '💾 Update Grievance' : '📨 Submit Grievance'}
      </button>
    </form>
  );
};

// ─── Grievance Detail Modal ─────────────────────
const DetailModal = ({ grievance, onClose, onEdit, onDelete, deleting }) => {
  if (!grievance) return null;

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
    });

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">📋 Grievance Details</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="detail-row">
          <span className="detail-label">Title</span>
          <span className="detail-value" style={{ fontWeight: 600 }}>{grievance.title}</span>
        </div>

        <div className="detail-row">
          <span className="detail-label">Description</span>
          <span className="detail-value">{grievance.description}</span>
        </div>

        <div className="detail-row" style={{ flexDirection: 'row', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <span className="detail-label">Category</span>
            <div style={{ marginTop: '0.35rem' }}><CategoryBadge category={grievance.category} /></div>
          </div>
          <div>
            <span className="detail-label">Status</span>
            <div style={{ marginTop: '0.35rem' }}><StatusBadge status={grievance.status} /></div>
          </div>
          <div>
            <span className="detail-label">Submitted On</span>
            <span className="detail-value" style={{ display: 'block', marginTop: '0.35rem' }}>
              {formatDate(grievance.date || grievance.createdAt)}
            </span>
          </div>
        </div>

        <div className="modal-actions">
          <button
            id="delete-grievance-btn"
            className="btn btn-danger btn-sm"
            onClick={() => onDelete(grievance._id)}
            disabled={deleting}
          >
            {deleting ? <span className="spinner" /> : '🗑️ Delete'}
          </button>
          <button
            id="edit-grievance-btn"
            className="btn btn-primary btn-sm"
            onClick={() => onEdit(grievance)}
          >
            ✏️ Edit
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Edit Modal ─────────────────────────────────
const EditModal = ({ grievance, onClose, onSave, loading }) => {
  if (!grievance) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">✏️ Edit Grievance</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <GrievanceForm
          onSubmit={onSave}
          loading={loading}
          initial={{
            title: grievance.title,
            description: grievance.description,
            category: grievance.category,
            status: grievance.status,
          }}
          isEdit
        />
      </div>
    </div>
  );
};

// ─── Main Dashboard ─────────────────────────────
const Dashboard = () => {
  const navigate         = useNavigate();
  const { student, logout } = useAuth();

  const [grievances, setGrievances]     = useState([]);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [editLoading, setEditLoading]   = useState(false);

  const [selectedGrievance, setSelectedGrievance] = useState(null);
  const [editGrievance, setEditGrievance]         = useState(null);
  const [searchQuery, setSearchQuery]             = useState('');
  const [searching, setSearching]                 = useState(false);

  // ── Fetch all grievances ──
  const fetchGrievances = useCallback(async () => {
    setFetchLoading(true);
    try {
      const { data } = await getAllGrievancesAPI();
      setGrievances(data.grievances || []);
    } catch {
      toast.error('Failed to load grievances');
    } finally {
      setFetchLoading(false);
    }
  }, []);

  useEffect(() => { fetchGrievances(); }, [fetchGrievances]);

  // ── Submit new grievance ──
  const handleSubmit = async (form) => {
    setSubmitLoading(true);
    try {
      const { data } = await createGrievanceAPI(form);
      setGrievances((prev) => [data.grievance, ...prev]);
      toast.success('Grievance submitted successfully! 📨');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit grievance');
    } finally {
      setSubmitLoading(false);
    }
  };

  // ── View grievance detail ──
  const handleView = async (id) => {
    try {
      const { data } = await getGrievanceByIdAPI(id);
      setSelectedGrievance(data.grievance);
    } catch {
      toast.error('Failed to load grievance details');
    }
  };

  // ── Delete grievance ──
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this grievance?')) return;
    setDeleteLoading(true);
    try {
      await deleteGrievanceAPI(id);
      setGrievances((prev) => prev.filter((g) => g._id !== id));
      setSelectedGrievance(null);
      toast.success('Grievance deleted successfully');
    } catch {
      toast.error('Failed to delete grievance');
    } finally {
      setDeleteLoading(false);
    }
  };

  // ── Update grievance ──
  const handleUpdate = async (form) => {
    if (!editGrievance) return;
    setEditLoading(true);
    try {
      const { data } = await updateGrievanceAPI(editGrievance._id, form);
      setGrievances((prev) =>
        prev.map((g) => (g._id === editGrievance._id ? data.grievance : g))
      );
      setEditGrievance(null);
      setSelectedGrievance(null);
      toast.success('Grievance updated successfully! ✅');
    } catch {
      toast.error('Failed to update grievance');
    } finally {
      setEditLoading(false);
    }
  };

  // ── Search ──
  const handleSearch = async (e) => {
    const q = e.target.value;
    setSearchQuery(q);
    if (!q.trim()) { fetchGrievances(); return; }
    setSearching(true);
    try {
      const { data } = await searchGrievancesAPI(q.trim());
      setGrievances(data.grievances || []);
    } catch {
      // fallback: client-side filter
    } finally {
      setSearching(false);
    }
  };

  // ── Logout ──
  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully. Goodbye! 👋');
    navigate('/login');
  };

  // ── Stats ──
  const stats = {
    total:    grievances.length,
    pending:  grievances.filter((g) => g.status === 'Pending').length,
    resolved: grievances.filter((g) => g.status === 'Resolved').length,
  };

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  return (
    <div className="page-wrapper">
      <Navbar student={student} onLogout={handleLogout} />

      <main className="dashboard">
        {/* Header */}
        <div className="dashboard-header">
          <h2>📊 Dashboard</h2>
          <p>Manage and track your college grievances</p>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(99,102,241,0.15)' }}>📋</div>
            <div className="stat-info">
              <h3>{stats.total}</h3>
              <p>Total Grievances</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(245,158,11,0.15)' }}>⏳</div>
            <div className="stat-info">
              <h3 style={{ color: '#f59e0b' }}>{stats.pending}</h3>
              <p>Pending</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(16,185,129,0.15)' }}>✅</div>
            <div className="stat-info">
              <h3 style={{ color: '#10b981' }}>{stats.resolved}</h3>
              <p>Resolved</p>
            </div>
          </div>
        </div>

        {/* Main grid */}
        <div className="dashboard-grid">
          {/* Submit Form */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">📨 Submit Grievance</h3>
            </div>
            <GrievanceForm onSubmit={handleSubmit} loading={submitLoading} />
          </div>

          {/* Grievances List */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">📋 My Grievances</h3>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {stats.total} record{stats.total !== 1 ? 's' : ''}
              </span>
            </div>

            {/* Search */}
            <div className="search-bar" style={{ marginBottom: '1rem' }}>
              <span className="search-icon">🔍</span>
              <input
                id="search-input"
                type="text"
                className="form-input"
                placeholder="Search by title..."
                value={searchQuery}
                onChange={handleSearch}
                style={{ paddingLeft: '2.5rem' }}
              />
            </div>

            {/* List */}
            {fetchLoading ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                <div className="spinner" style={{
                  width: 32, height: 32,
                  border: '3px solid var(--border)',
                  borderTopColor: 'var(--primary)',
                  margin: '0 auto',
                }} />
                <p style={{ marginTop: '0.75rem', fontSize: '0.85rem' }}>Loading...</p>
              </div>
            ) : grievances.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📭</div>
                <h3>{searchQuery ? 'No results found' : 'No grievances yet'}</h3>
                <p>{searchQuery ? 'Try a different search term' : 'Submit your first grievance using the form'}</p>
              </div>
            ) : (
              <div className="grievances-list">
                {grievances.map((g) => (
                  <div
                    key={g._id}
                    className="grievance-item"
                    onClick={() => handleView(g._id)}
                    title="Click to view details"
                  >
                    <div className="grievance-item-header">
                      <p className="grievance-item-title">{g.title}</p>
                      <StatusBadge status={g.status} />
                    </div>
                    <p className="grievance-item-desc">{g.description}</p>
                    <div className="grievance-item-meta">
                      <CategoryBadge category={g.category} />
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: 'auto' }}>
                        {formatDate(g.date || g.createdAt)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Detail Modal */}
      {selectedGrievance && !editGrievance && (
        <DetailModal
          grievance={selectedGrievance}
          onClose={() => setSelectedGrievance(null)}
          onEdit={(g) => { setEditGrievance(g); }}
          onDelete={handleDelete}
          deleting={deleteLoading}
        />
      )}

      {/* Edit Modal */}
      {editGrievance && (
        <EditModal
          grievance={editGrievance}
          onClose={() => setEditGrievance(null)}
          onSave={handleUpdate}
          loading={editLoading}
        />
      )}
    </div>
  );
};

export default Dashboard;
