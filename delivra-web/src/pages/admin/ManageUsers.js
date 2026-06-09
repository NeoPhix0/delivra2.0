import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaSearch, FaEnvelope, FaCalendarAlt, FaBan, FaEdit, FaCheck, FaTimes, FaPlus, FaUser, FaLock, FaUserTag } from 'react-icons/fa';
import { showSuccess, showError } from '../../components/common/ToastNotifications';
import AdminLayout from '../../components/layout/AdminLayout';
import GlobalBackButton from '../../components/common/GlobalBackButton';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { adminService } from '../../services/api';

const roleBadgeVariant = (role) => {
  if (role === 'admin') return 'error';
  if (role === 'driver') return 'warning';
  return 'info';
};

const statusVariant = (status) => {
  if (status === 'active') return 'success';
  return 'error';
};

const EMPTY_FORM = { name: '', email: '', role: 'client', password: '' };

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const response = await adminService.getUsers({ limit: 100 });
      const list = response?.data?.users || response?.users || response?.data || [];
      const mapped = (Array.isArray(list) ? list : []).map(u => ({
        id: u.id,
        name: u.fullName || u.full_name || u.email || '—',
        email: u.email || '—',
        role: (u.role || 'CLIENT').toLowerCase(),
        status: u.isBlocked ? 'suspended' : 'active',
        joined: u.createdAt ? u.createdAt.slice(0, 10) : '—',
      }));
      setUsers(mapped);
    } catch (err) {
      console.error('Failed to load users:', err);
      showError('Failed to load users');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const filteredUsers = users.filter(u =>
    (u.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (u.email || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const openModal = () => { setForm(EMPTY_FORM); setFormError(''); setShowModal(true); };
  const closeModal = () => setShowModal(false);

  const handleAddUser = (e) => {
    e.preventDefault();
    setFormError('');

    if (!form.name.trim()) return setFormError('Le nom est requis.');
    if (!form.email.trim() || !form.email.includes('@')) return setFormError('Email invalide.');
    if (users.some(u => u.email === form.email.trim())) return setFormError('Cet email existe déjà.');
    if (form.password.length < 6) return setFormError('Le mot de passe doit contenir au moins 6 caractères.');

    setSaving(true);
    setTimeout(() => {
      const newUser = {
        id: Date.now(),
        name: form.name.trim(),
        email: form.email.trim(),
        role: form.role,
        status: 'active',
        joined: new Date().toISOString().slice(0, 10),
      };
      setUsers(prev => [newUser, ...prev]);
      setSaving(false);
      setShowModal(false);
      showSuccess(`Utilisateur "${newUser.name}" ajouté avec succès`);
    }, 700);
  };

  const toggleStatus = async (id) => {
    const user = users.find(u => u.id === id);
    if (!user) return;
    try {
      if (user.status === 'active') {
        await adminService.blockUser(id);
        showSuccess('Utilisateur suspendu');
      } else {
        await adminService.unblockUser(id);
        showSuccess('Utilisateur activé');
      }
      setUsers(prev => prev.map(u =>
        u.id === id ? { ...u, status: u.status === 'active' ? 'suspended' : 'active' } : u
      ));
    } catch (err) {
      showError(err?.response?.data?.message || 'Impossible de modifier le statut');
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div style={styles.loadingContainer}>
          <div className="dash-spinner"></div>
          <p className="dash-loading-text">Chargement des utilisateurs...</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div style={{ padding: 20, background: 'var(--ds-bg)', minHeight: '100vh' }}>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--ds-space-xl)' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <GlobalBackButton />
            <h1 style={{ fontSize: 'var(--ds-font-xl)', fontWeight: 700, color: 'var(--ds-text)', margin: 0 }}>
              Utilisateurs
            </h1>
            <div style={{ background: 'var(--ds-primary)', color: 'white', minWidth: 28, height: 28, borderRadius: 'var(--ds-radius-full)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 'bold', padding: '0 8px' }}>
              {users.length}
            </div>
          </div>

          <button onClick={openModal} style={styles.addBtn}>
            <FaPlus size={12} />
            Ajouter un utilisateur
          </button>
        </motion.div>

        {/* Barre de recherche */}
        <div style={{ marginBottom: 'var(--ds-space-xl)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'var(--ds-surface)', padding: '12px 16px', borderRadius: 'var(--ds-radius-full)', boxShadow: 'var(--ds-shadow-sm)', border: '1px solid var(--ds-border)' }}>
            <FaSearch size={14} color="var(--ds-muted-light)" />
            <input
              type="text"
              placeholder="Rechercher un utilisateur..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ border: 'none', outline: 'none', fontSize: 14, flex: 1, color: 'var(--ds-text)', background: 'transparent' }}
            />
          </div>
        </div>

        {/* Liste */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--ds-space-md)' }}>
          <AnimatePresence>
            {filteredUsers.map((user, idx) => (
              <motion.div
                key={user.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: idx * 0.04 }}
              >
                <Card variant="outlined">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg, var(--ds-primary), var(--ds-primary-dark))', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 'bold', flexShrink: 0 }}>
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--ds-text)' }}>{user.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--ds-muted)', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                          <FaEnvelope size={10} /> {user.email}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
                          <Badge variant={roleBadgeVariant(user.role)}>{user.role}</Badge>
                          <span style={{ fontSize: 10, color: 'var(--ds-muted-light)', display: 'flex', alignItems: 'center', gap: 4 }}>
                            <FaCalendarAlt size={10} /> {user.joined}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <Badge variant={statusVariant(user.status)}>
                        {user.status === 'active' ? <FaCheck size={10} /> : <FaTimes size={10} />} {user.status}
                      </Badge>
                      <button
                        onClick={() => toggleStatus(user.id)}
                        title={user.status === 'active' ? 'Suspendre' : 'Activer'}
                        style={{ ...styles.iconBtn, color: user.status === 'active' ? 'var(--ds-error)' : 'var(--ds-success)' }}
                      >
                        <FaBan size={13} />
                      </button>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>

          {filteredUsers.length === 0 && (
            <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--ds-muted)' }}>
              Aucun utilisateur trouvé.
            </div>
          )}
        </div>
      </div>

      {/* Modale Ajouter un utilisateur */}
      <AnimatePresence>
        {showModal && (
          /* Backdrop = conteneur flex centré */
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={closeModal}
            style={styles.backdrop}
          >
            {/* Modale — stopPropagation pour ne pas fermer en cliquant dedans */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={e => e.stopPropagation()}
              style={styles.modal}
            >
              {/* En-tête modale */}
              <div style={styles.modalHeader}>
                <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: 'var(--ds-text)' }}>
                  Ajouter un utilisateur
                </h2>
                <button onClick={closeModal} style={styles.closeBtn}>
                  <FaTimes size={14} />
                </button>
              </div>

              {/* Formulaire */}
              <form onSubmit={handleAddUser} style={styles.modalForm}>

                {/* Nom complet */}
                <div style={styles.field}>
                  <label style={styles.label}>Nom complet</label>
                  <div className="input-with-icon">
                    <FaUser className="input-icon" />
                    <input
                      type="text"
                      placeholder="Ex : Amina Benali"
                      value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })}
                      required
                    />
                  </div>
                </div>

                {/* Email */}
                <div style={styles.field}>
                  <label style={styles.label}>Adresse e-mail</label>
                  <div className="input-with-icon">
                    <FaEnvelope className="input-icon" />
                    <input
                      type="email"
                      placeholder="exemple@delivra.com"
                      value={form.email}
                      onChange={e => setForm({ ...form, email: e.target.value })}
                      required
                    />
                  </div>
                </div>

                {/* Mot de passe */}
                <div style={styles.field}>
                  <label style={styles.label}>Mot de passe</label>
                  <div className="input-with-icon">
                    <FaLock className="input-icon" />
                    <input
                      type="password"
                      placeholder="Min. 6 caractères"
                      value={form.password}
                      onChange={e => setForm({ ...form, password: e.target.value })}
                      required
                    />
                  </div>
                </div>

                {/* Rôle */}
                <div style={styles.field}>
                  <label style={styles.label}>Rôle</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {['client', 'driver', 'admin'].map(role => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => setForm({ ...form, role })}
                        style={{
                          ...styles.roleBtn,
                          ...(form.role === role ? styles.roleBtnActive : {}),
                        }}
                      >
                        {role}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Erreur */}
                {formError && (
                  <div style={styles.errorBox}>{formError}</div>
                )}

                {/* Actions */}
                <div style={styles.modalActions}>
                  <button type="button" onClick={closeModal} style={styles.cancelBtn}>
                    Annuler
                  </button>
                  <button type="submit" style={styles.submitBtn} disabled={saving}>
                    {saving ? 'Création...' : <><FaPlus size={12} /> Créer l'utilisateur</>}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
};

const styles = {
  loadingContainer: {
    minHeight: '100vh',
    background: 'var(--ds-bg)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 'var(--ds-space-lg)',
  },
  addBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    padding: '10px 18px',
    borderRadius: '999px',
    background: 'linear-gradient(135deg, #FF6B35, #E85D2E)',
    color: '#fff',
    border: 'none',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
    boxShadow: '0 6px 18px rgba(255,107,53,0.25)',
    transition: 'transform 0.15s, box-shadow 0.15s',
    fontFamily: 'inherit',
  },
  iconBtn: {
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    padding: 6,
    borderRadius: 8,
    display: 'flex',
    alignItems: 'center',
    transition: 'opacity 0.15s',
  },
  backdrop: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.35)',
    backdropFilter: 'blur(4px)',
    zIndex: 1000,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '16px',
  },
  modal: {
    background: '#fff',
    borderRadius: 20,
    width: 'min(480px, 100%)',
    boxShadow: '0 24px 64px rgba(0,0,0,0.15)',
    overflow: 'hidden',
  },
  modalHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '20px 24px 16px',
    borderBottom: '1px solid #F1F5F9',
  },
  closeBtn: {
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    color: '#94A3B8',
    padding: 6,
    borderRadius: 8,
    display: 'flex',
    alignItems: 'center',
    transition: 'color 0.15s',
    fontFamily: 'inherit',
  },
  modalForm: {
    padding: '20px 24px 24px',
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: 600,
    color: '#475569',
  },
  roleBtn: {
    flex: 1,
    padding: '9px 12px',
    borderRadius: '999px',
    background: '#fff',
    border: '1.5px solid rgba(0,0,0,0.1)',
    fontSize: 13,
    fontWeight: 600,
    color: '#475569',
    cursor: 'pointer',
    textTransform: 'capitalize',
    transition: 'all 0.15s',
    fontFamily: 'inherit',
  },
  roleBtnActive: {
    background: 'linear-gradient(135deg, #FF6B35, #E85D2E)',
    borderColor: 'transparent',
    color: '#fff',
    boxShadow: '0 4px 12px rgba(255,107,53,0.25)',
  },
  errorBox: {
    background: '#FEE2E2',
    color: '#EF4444',
    padding: '10px 14px',
    borderRadius: 12,
    fontSize: 13,
    fontWeight: 500,
    border: '1px solid rgba(239,68,68,0.2)',
  },
  modalActions: {
    display: 'flex',
    gap: 10,
    marginTop: 4,
  },
  cancelBtn: {
    flex: 1,
    padding: '11px 16px',
    borderRadius: '999px',
    background: 'transparent',
    border: '1.5px solid rgba(0,0,0,0.1)',
    fontSize: 14,
    fontWeight: 600,
    color: '#475569',
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
  submitBtn: {
    flex: 2,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: '11px 20px',
    borderRadius: '999px',
    background: 'linear-gradient(135deg, #FF6B35, #E85D2E)',
    color: '#fff',
    border: 'none',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
    boxShadow: '0 6px 18px rgba(255,107,53,0.25)',
    fontFamily: 'inherit',
    transition: 'opacity 0.15s',
  },
};

export default ManageUsers;
