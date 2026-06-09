import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaSearch, FaTimes } from 'react-icons/fa';
import { showSuccess, showError } from '../../components/common/ToastNotifications';
import { adminService } from '../../services/api';
import AdminLayout from '../../components/layout/AdminLayout';
import GlobalBackButton from '../../components/common/GlobalBackButton';
import Button from '../../components/ui/Button';

const ManageOrders = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [newStatus, setNewStatus] = useState('');

  const statusOptions = [
    { value: 'pending', label: 'Pending', color: '#F59E0B', icon: '⏳', bg: '#FEF3C7' },
    { value: 'accepted', label: 'Accepted', color: '#3B82F6', icon: '✅', bg: '#DBEAFE' },
    { value: 'onTheWay', label: 'On the Way', color: '#FF6B35', icon: '🚗', bg: '#FFEDD5' },
    { value: 'delivered', label: 'Delivered', color: '#22C55E', icon: '🎉', bg: '#D1FAE5' },
    { value: 'cancelled', label: 'Cancelled', color: '#EF4444', icon: '❌', bg: '#FEE2E2' }
  ];

  const normalizeStatus = (s) => {
    const map = {
      PENDING:    'pending',
      ACCEPTED:   'accepted',
      ASSIGNED:   'accepted',
      PICKED_UP:  'onTheWay',
      ON_THE_WAY: 'onTheWay',
      IN_TRANSIT: 'onTheWay',
      DELIVERED:  'delivered',
      CANCELLED:  'cancelled',
    };
    return map[s] || s?.toLowerCase() || 'pending';
  };

  const toBackendStatus = (s) => {
    const map = { pending: 'PENDING', accepted: 'ACCEPTED', onTheWay: 'ON_THE_WAY', delivered: 'DELIVERED', cancelled: 'CANCELLED' };
    return map[s] || s?.toUpperCase();
  };

  const loadOrders = async () => {
    try {
      setLoading(true);
      const response = await adminService.getOrders({ limit: 100 });
      const list = response?.data?.orders || response?.orders || response?.data || [];
      const mapped = (Array.isArray(list) ? list : []).map((d) => ({
        id: d.id,
        deliveryRequest: {
          category: d.category?.name || d.category_name || 'other',
          pickupAddress: d.pickupAddress || d.pickup_address || '',
          deliveryAddress: d.deliveryAddress || d.delivery_address || '',
        },
        driver: { name: d.driver?.fullName || d.driver?.full_name || d.driver_name || 'Unassigned' },
        clientName: d.client?.fullName || d.client?.full_name || d.client_name || '—',
        totalPrice: d.totalPrice ?? d.total_price,
        status: normalizeStatus(d.status),
        date: d.createdAt || d.created_at,
      }));
      setOrders(mapped);
    } catch (err) {
      showError(err?.response?.data?.message || 'Failed to load orders');
    } finally { setLoading(false); }
  };

  useEffect(() => { loadOrders(); }, []);

  const getFilteredOrders = () => {
    let filtered = orders;
    if (searchTerm) filtered = filtered.filter(order => String(order.id).toLowerCase().includes(searchTerm.toLowerCase()) || order.driver?.name?.toLowerCase().includes(searchTerm.toLowerCase()) || order.deliveryRequest?.pickupAddress?.toLowerCase().includes(searchTerm.toLowerCase()));
    if (filterStatus !== 'all') filtered = filtered.filter(order => order.status === filterStatus);
    return filtered;
  };

  const getCategoryIcon = (category) => { const icons = { food: '🍕', documents: '📄', electronics: '📱', clothing: '👕', other: '📦' }; return icons[category] || '📦'; };
  const getCategoryName = (category) => { const names = { food: 'Food', documents: 'Documents', electronics: 'Electronics', clothing: 'Clothing', other: 'Other' }; return names[category] || category; };
  const getStatusInfo = (status) => { const statusMap = { pending: { label: 'Pending', color: '#F59E0B', icon: '⏳', bg: '#FEF3C7' }, accepted: { label: 'Accepted', color: '#3B82F6', icon: '✅', bg: '#DBEAFE' }, onTheWay: { label: 'On the Way', color: '#FF6B35', icon: '🚗', bg: '#FFEDD5' }, delivered: { label: 'Delivered', color: '#22C55E', icon: '🎉', bg: '#D1FAE5' }, cancelled: { label: 'Cancelled', color: '#EF4444', icon: '❌', bg: '#FEE2E2' } }; return statusMap[status] || { label: status, color: '#666', icon: '📦', bg: '#F3F4F6' }; };
  const formatDate = (dateString) => { const date = new Date(dateString); return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); };
  const handleChangeStatus = (order) => { setSelectedOrder(order); setNewStatus(order.status); setShowStatusModal(true); };
  const handleUpdateStatus = async () => { try { await adminService.updateOrderStatus(selectedOrder.id, toBackendStatus(newStatus)); setShowStatusModal(false); showSuccess(`Order status updated to ${getStatusInfo(newStatus).label}`); loadOrders(); } catch (err) { showError(err?.response?.data?.message || 'Failed to update order status'); } };

  const filteredOrders = getFilteredOrders();
  const stats = { total: orders.length, pending: orders.filter(o => o.status === 'pending').length, accepted: orders.filter(o => o.status === 'accepted').length, onTheWay: orders.filter(o => o.status === 'on_the_way' || o.status === 'onTheWay').length, delivered: orders.filter(o => o.status === 'delivered').length, cancelled: orders.filter(o => o.status === 'cancelled').length };

  const statColor = (key) => {
    const map = { pending: '#F59E0B', accepted: '#3B82F6', onTheWay: '#FF6B35', delivered: '#22C55E', cancelled: '#EF4444' };
    return map[key] || 'var(--ds-primary)';
  };

  if (loading) {
    return (
      <AdminLayout>
      <div style={{ minHeight: '100vh', background: 'var(--ds-bg)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 'var(--ds-space-xl)' }}>
        <div className="dash-spinner"></div>
        <p className="dash-loading-text">Loading orders...</p>
      </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
    <div style={{ minHeight: '100vh', background: 'var(--ds-bg)', padding: 'var(--ds-space-xl)', paddingBottom: '90px' }}>
      <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--ds-space-2xl)' }}>
        <GlobalBackButton />
        <h1 style={{ fontSize: 'var(--ds-font-xl)', color: 'var(--ds-text)', margin: 0, fontWeight: 700 }}>Manage Orders</h1>
        <div style={{ width: 45 }}></div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 'var(--ds-space-sm)', marginBottom: 'var(--ds-space-xl)' }}>
        {['total', 'pending', 'accepted', 'onTheWay', 'delivered', 'cancelled'].map(key => (
          <div key={key} style={{ background: 'var(--ds-surface)', borderRadius: 'var(--ds-radius-sm)', padding: 'var(--ds-space-md) var(--ds-space-sm)', textAlign: 'center', borderBottom: '3px solid ' + (key === 'total' ? 'var(--ds-primary)' : statColor(key)), boxShadow: 'var(--ds-shadow-sm)' }}>
            <span style={{ display: 'block', fontSize: 'var(--ds-font-xl)', fontWeight: 700, color: 'var(--ds-text)', marginBottom: 'var(--ds-space-xs)' }}>{stats[key]}</span>
            <span style={{ fontSize: 'var(--ds-font-xs)', color: 'var(--ds-muted-light)', textTransform: 'capitalize' }}>{key === 'onTheWay' ? 'On Way' : key}</span>
          </div>
        ))}
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} style={{ marginBottom: 'var(--ds-space-xl)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--ds-space-md)', background: 'var(--ds-surface)', borderRadius: 'var(--ds-radius-sm)', padding: 'var(--ds-space-md) var(--ds-space-lg)', marginBottom: 'var(--ds-space-lg)', boxShadow: 'var(--ds-shadow-sm)' }}>
          <FaSearch size={16} color="var(--ds-muted-light)" />
          <input type="text" placeholder="Search by order ID, driver, or address..." style={{ flex: 1, border: 'none', outline: 'none', fontSize: 'var(--ds-font-md)', background: 'transparent', color: 'var(--ds-text)', fontFamily: 'inherit' }} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>
        <div style={{ display: 'flex', gap: 'var(--ds-space-md)', overflowX: 'auto', paddingBottom: 'var(--ds-space-sm)' }}>
          {['all', 'pending', 'accepted', 'onTheWay', 'delivered', 'cancelled'].map(status => (
            <button key={status} onClick={() => setFilterStatus(status)} style={{ padding: '8px 16px', background: filterStatus === status ? 'linear-gradient(135deg, var(--ds-primary), var(--ds-primary-dark))' : 'var(--ds-surface)', border: filterStatus === status ? 'none' : '1px solid var(--ds-border)', borderRadius: 'var(--ds-radius-full)', fontSize: 'var(--ds-font-base)', cursor: 'pointer', color: filterStatus === status ? 'white' : 'var(--ds-text-secondary)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'inherit', transition: 'all var(--ds-transition)' }}>
              {status === 'all' ? 'All' : <><span>{getStatusInfo(status).icon}</span> {getStatusInfo(status).label}</>}
            </button>
          ))}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={{ background: 'var(--ds-surface)', borderRadius: 'var(--ds-radius-lg)', overflow: 'hidden', boxShadow: 'var(--ds-shadow-md)', marginBottom: 'var(--ds-space-xl)' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '1000px' }}>
            <thead><tr style={{ borderBottom: '2px solid var(--ds-border-light)' }}>
              {['Order ID', 'Category', 'Pickup', 'Delivery', 'Driver', 'Amount', 'Date', 'Status', 'Actions'].map(h => (
                <th key={h} style={{ textAlign: 'left', padding: 'var(--ds-space-lg) var(--ds-space-md)', fontSize: 'var(--ds-font-base)', fontWeight: 600, color: 'var(--ds-muted)' }}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr><td colSpan="9" style={{ textAlign: 'center', padding: 40, color: 'var(--ds-muted-light)' }}>No orders found</td></tr>
              ) : (
                filteredOrders.map((order, idx) => {
                  const si = getStatusInfo(order.status);
                  return (
                    <motion.tr key={order.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.03 }} style={{ borderBottom: '1px solid var(--ds-border-light)' }}>
                      <td style={{ padding: 'var(--ds-space-lg) var(--ds-space-md)', fontSize: 'var(--ds-font-base)', color: 'var(--ds-text)', fontWeight: 600, color: 'var(--ds-primary)' }}>{order.id}</td>
                      <td style={{ padding: 'var(--ds-space-lg) var(--ds-space-md)', fontSize: 'var(--ds-font-base)', color: 'var(--ds-text)' }}><span style={{ background: 'var(--ds-bg)', padding: '4px 10px', borderRadius: 'var(--ds-radius-full)', fontSize: 'var(--ds-font-sm)', display: 'inline-block' }}>{getCategoryIcon(order.deliveryRequest?.category)} {getCategoryName(order.deliveryRequest?.category)}</span></td>
                      <td style={{ padding: 'var(--ds-space-lg) var(--ds-space-md)', fontSize: 'var(--ds-font-base)', color: 'var(--ds-text)' }}><span style={{ fontSize: 'var(--ds-font-sm)', color: 'var(--ds-text-secondary)' }}>{order.deliveryRequest?.pickupAddress?.substring(0, 20)}...</span></td>
                      <td style={{ padding: 'var(--ds-space-lg) var(--ds-space-md)', fontSize: 'var(--ds-font-base)', color: 'var(--ds-text)' }}><span style={{ fontSize: 'var(--ds-font-sm)', color: 'var(--ds-text-secondary)' }}>{order.deliveryRequest?.deliveryAddress?.substring(0, 20)}...</span></td>
                      <td style={{ padding: 'var(--ds-space-lg) var(--ds-space-md)', fontSize: 'var(--ds-font-base)', color: 'var(--ds-text)' }}>{order.driver?.name || 'Not assigned'}</td>
                      <td style={{ padding: 'var(--ds-space-lg) var(--ds-space-md)', fontSize: 'var(--ds-font-base)', color: 'var(--ds-text)', fontWeight: 600, color: 'var(--ds-success)' }}>{order.totalPrice} DA</td>
                      <td style={{ padding: 'var(--ds-space-lg) var(--ds-space-md)', fontSize: 'var(--ds-font-base)', color: 'var(--ds-text)' }}>{formatDate(order.date)}</td>
                      <td style={{ padding: 'var(--ds-space-lg) var(--ds-space-md)', fontSize: 'var(--ds-font-base)', color: 'var(--ds-text)' }}><span style={{ padding: '6px 12px', borderRadius: 'var(--ds-radius-full)', fontSize: 'var(--ds-font-sm)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4, backgroundColor: si.bg, color: si.color }}>{si.icon} {si.label}</span></td>
                      <td style={{ padding: 'var(--ds-space-lg) var(--ds-space-md)', fontSize: 'var(--ds-font-base)', color: 'var(--ds-text)' }}><Button variant="ghost" size="sm" onClick={() => handleChangeStatus(order)}>Change</Button></td>
                    </motion.tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      <AnimatePresence>{showStatusModal && selectedOrder && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} style={{ background: 'var(--ds-surface)', borderRadius: 'var(--ds-radius-lg)', maxWidth: 400, width: '90%', boxShadow: 'var(--ds-shadow-xl)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--ds-space-xl) var(--ds-space-2xl)', borderBottom: '1px solid var(--ds-border-light)' }}>
              <h3 style={{ fontSize: 'var(--ds-font-xl)', color: 'var(--ds-text)', margin: 0, fontWeight: 600 }}>Change Order Status</h3>
              <button onClick={() => setShowStatusModal(false)} style={{ background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', color: 'var(--ds-muted-light)' }}><FaTimes /></button>
            </div>
            <div style={{ padding: 'var(--ds-space-xl) var(--ds-space-2xl)' }}>
              <p style={{ fontSize: 'var(--ds-font-md)', color: 'var(--ds-text-secondary)', marginBottom: 'var(--ds-space-lg)' }}>Order ID: <strong>{selectedOrder.id}</strong></p>
              <div className="ds-input-group" style={{ marginBottom: 0 }}>
                <label className="ds-input-label">Select New Status</label>
                <select className="ds-select" value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
                  {statusOptions.map(option => (<option key={option.value} value={option.value}>{option.icon} {option.label}</option>))}
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 'var(--ds-space-md)', padding: 'var(--ds-space-lg) var(--ds-space-2xl)', borderTop: '1px solid var(--ds-border-light)' }}>
              <Button variant="secondary" onClick={() => setShowStatusModal(false)} style={{ flex: 1 }}>Cancel</Button>
              <Button variant="primary" onClick={handleUpdateStatus} style={{ flex: 1 }}>Update Status</Button>
            </div>
          </motion.div>
        </motion.div>
      )}</AnimatePresence>
    </div>
    </AdminLayout>
  );
};

export default ManageOrders;