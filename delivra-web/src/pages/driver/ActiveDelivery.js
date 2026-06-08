import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FaArrowLeft, FaPhone, FaMapMarkerAlt, FaClock, FaMoneyBillWave,
  FaHome, FaClipboardList, FaUser, FaCheckCircle, FaTruck, FaBox
} from 'react-icons/fa';
import { showSuccess } from '../../components/common/ToastNotifications';
import DashboardShell from '../../components/layout/DashboardShell';
import GlobalBackButton from '../../components/common/GlobalBackButton';

const ActiveDelivery = () => {
  const navigate = useNavigate();
  const { deliveryId } = useParams();
  const [delivery, setDelivery] = useState(null);
  const [currentStatus, setCurrentStatus] = useState('accepted');
  const [loading, setLoading] = useState(true);

  const statusSteps = [
    { key: 'accepted', label: 'Accepted', icon: <FaCheckCircle size={14} />, color: '#3B82F6' },
    { key: 'pickedUp', label: 'Picked Up', icon: <FaBox size={14} />, color: '#F59E0B' },
    { key: 'onTheWay', label: 'On the Way', icon: <FaTruck size={14} />, color: '#FF6B35' },
    { key: 'delivered', label: 'Delivered', icon: <FaCheckCircle size={14} />, color: '#22C55E' }
  ];

  const deliveryData = {
    id: deliveryId || '1',
    customer: { name: 'Asma Bahlouli', phone: '+213 555 123 456', address: '123 Main Street, Algiers' },
    pickup: { address: '456 Oak Avenue, Oran', contact: '+213 555 789 012', instructions: 'Ring the bell, 3rd floor' },
    delivery: { address: '789 Pine Street, Constantine', contact: '+213 555 345 678', instructions: 'Leave at reception' },
    price: 150, distance: '3.5 km', estimatedTime: '15 min', category: 'Food', item: 'Pizza and drinks'
  };

  useEffect(() => {
    setTimeout(() => {
      setDelivery(deliveryData);
      setLoading(false);
    }, 800);
  }, [deliveryId]);

  const getCurrentStepIndex = () => statusSteps.findIndex(step => step.key === currentStatus);

  const handleUpdateStatus = () => {
    const currentIndex = getCurrentStepIndex();
    if (currentIndex < statusSteps.length - 1) {
      const nextStatus = statusSteps[currentIndex + 1].key;
      setCurrentStatus(nextStatus);
      showSuccess(`Status updated to: ${statusSteps[currentIndex + 1].label}`);
      if (nextStatus === 'delivered') {
        setTimeout(() => navigate('/driver'), 2000);
      }
    }
  };

  const handleCallCustomer = () => showSuccess(`Calling ${delivery?.customer.name}...`);

  if (loading) {
    return (
      <DashboardShell>
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p style={styles.loadingText}>Loading delivery...</p>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
      </DashboardShell>
    );
  }

  if (!delivery) {
    return (
      <DashboardShell>
      <div style={styles.container}>
        <div style={styles.header}><button onClick={() => navigate('/driver')} style={styles.backBtn}><FaArrowLeft size={18} /></button><h1 style={styles.title}>Not Found</h1><div style={styles.placeholder}></div></div>
        <div style={styles.errorCard}><p>Delivery not found.</p><button onClick={() => navigate('/driver')} style={styles.errorBtn}>Back</button></div>
      </div>
      </DashboardShell>
    );
  }

  const currentStep = getCurrentStepIndex();
  const isCompleted = currentStatus === 'delivered';

  return (
    <DashboardShell>
    <div style={styles.container}>
      <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }} style={styles.header}>
        <GlobalBackButton />
        <h1 style={styles.title}>Active Delivery</h1>
        <div style={styles.placeholder}></div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={styles.idCard}>
        <span>Delivery ID</span>
        <span style={styles.idValue}>#{delivery.id}</span>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} style={styles.sectionCard}>
        <h3 style={styles.sectionTitle}>Customer</h3>
        <div style={styles.customerRow}>
          <div style={styles.customerAvatar}>👤</div>
          <div><div style={styles.customerName}>{delivery.customer.name}</div><div style={styles.customerPhone}>{delivery.customer.phone}</div><div style={styles.customerAddress}>{delivery.customer.address}</div></div>
        </div>
        <button onClick={handleCallCustomer} style={styles.callBtn}><FaPhone size={12} /> Call Customer</button>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={styles.sectionCard}>
        <h3 style={styles.sectionTitle}>Delivery Details</h3>
        <div style={styles.locationItem}><FaMapMarkerAlt size={14} color="#FF6B35" /><div><div style={styles.locationLabel}>Pickup</div><div style={styles.locationAddress}>{delivery.pickup.address}</div><div style={styles.locationNote}>{delivery.pickup.instructions}</div></div></div>
        <div style={styles.divider}></div>
        <div style={styles.locationItem}><FaMapMarkerAlt size={14} color="#22C55E" /><div><div style={styles.locationLabel}>Delivery</div><div style={styles.locationAddress}>{delivery.delivery.address}</div><div style={styles.locationNote}>{delivery.delivery.instructions}</div></div></div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} style={styles.sectionCard}>
        <h3 style={styles.sectionTitle}>Status</h3>
        <div style={styles.progressBar}>
          {statusSteps.map((step, idx) => (
            <div key={step.key} style={styles.progressStep}>
              <div style={{...styles.stepCircle, background: idx <= currentStep ? step.color : '#E2E8F0', color: idx <= currentStep ? 'white' : '#94A3B8'}}>{step.icon}</div>
              <div style={{...styles.stepLabel, color: idx <= currentStep ? step.color : '#94A3B8'}}>{step.label}</div>
              {idx < statusSteps.length - 1 && <div style={{...styles.stepLine, background: idx < currentStep ? step.color : '#E2E8F0'}}></div>}
            </div>
          ))}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} style={styles.summaryCard}>
        <div style={styles.summaryRow}><span>Category</span><span>{delivery.category}</span></div>
        <div style={styles.summaryRow}><span>Item</span><span>{delivery.item}</span></div>
        <div style={styles.summaryRow}><span>Distance</span><span>{delivery.distance}</span></div>
        <div style={styles.summaryRow}><span>Est. Time</span><span>{delivery.estimatedTime}</span></div>
        <div style={styles.summaryTotal}><span>Earnings</span><span>{delivery.price} DA</span></div>
      </motion.div>

      {!isCompleted && (
        <motion.button initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} onClick={handleUpdateStatus} style={styles.updateBtn}>
          {currentStatus === 'accepted' && 'Mark as Picked Up →'}
          {currentStatus === 'pickedUp' && 'Mark as On the Way →'}
          {currentStatus === 'onTheWay' && 'Mark as Delivered →'}
        </motion.button>
      )}

      {isCompleted && (
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.35 }} style={styles.completedCard}>
          <div style={styles.completedIcon}>🎉</div>
          <h3 style={styles.completedTitle}>Delivered!</h3>
          <p>Thank you for your service</p>
        </motion.div>
      )}
    </div>
    </DashboardShell>
  );
};

const styles = {
  container: { minHeight: '100vh', background: 'linear-gradient(135deg, #FFF5F0, #FFE8E0)', padding: '20px', paddingBottom: '20px' },
  loadingContainer: { minHeight: '100vh', background: 'linear-gradient(135deg, #FFF5F0, #FFE8E0)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' },
  spinner: { width: '45px', height: '45px', border: '3px solid #E5E5E5', borderTopColor: '#FF6B35', borderRadius: '50%', animation: 'spin 1s linear infinite' },
  loadingText: { marginTop: '16px', color: '#FF6B35', fontSize: '14px' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' },
  backBtn: { background: 'white', border: 'none', width: '38px', height: '38px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', color: '#FF6B35' },
  title: { fontSize: '20px', fontWeight: 'bold', color: '#1E293B', margin: 0 },
  placeholder: { width: '38px' },
  idCard: { background: 'linear-gradient(135deg, #FF6B35, #E85D2E)', borderRadius: '16px', padding: '12px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', color: 'white', fontSize: '13px' },
  idValue: { fontWeight: 'bold', letterSpacing: '1px' },
  sectionCard: { background: 'white', borderRadius: '20px', padding: '16px', marginBottom: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  sectionTitle: { fontSize: '15px', fontWeight: '600', color: '#1E293B', marginBottom: '14px' },
  customerRow: { display: 'flex', gap: '12px', marginBottom: '14px' },
  customerAvatar: { width: '48px', height: '48px', background: '#F1F5F9', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' },
  customerName: { fontSize: '15px', fontWeight: '600', color: '#1E293B' },
  customerPhone: { fontSize: '12px', color: '#64748B', marginTop: '2px' },
  customerAddress: { fontSize: '11px', color: '#94A3B8', marginTop: '2px' },
  callBtn: { width: '100%', background: '#22C55E', color: 'white', border: 'none', padding: '8px', borderRadius: '30px', fontSize: '12px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' },
  locationItem: { display: 'flex', gap: '12px' },
  locationLabel: { fontSize: '11px', fontWeight: '600', color: '#FF6B35', marginBottom: '2px' },
  locationAddress: { fontSize: '13px', color: '#1E293B', marginBottom: '2px' },
  locationNote: { fontSize: '10px', color: '#94A3B8', fontStyle: 'italic' },
  divider: { height: '1px', background: '#F1F5F9', margin: '12px 0' },
  progressBar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  progressStep: { position: 'relative', flex: 1, textAlign: 'center' },
  stepCircle: { width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 6px' },
  stepLabel: { fontSize: '9px', fontWeight: '500' },
  stepLine: { position: 'absolute', top: '16px', left: 'calc(50% + 16px)', width: 'calc(100% - 32px)', height: '2px' },
  summaryCard: { background: 'white', borderRadius: '20px', padding: '16px', marginBottom: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  summaryRow: { display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontSize: '13px', color: '#64748B', borderBottom: '1px solid #F1F5F9' },
  summaryTotal: { display: 'flex', justifyContent: 'space-between', padding: '12px 0 0', fontSize: '15px', fontWeight: 'bold', color: '#FF6B35' },
  updateBtn: { width: '100%', background: 'linear-gradient(135deg, #FF6B35, #E85D2E)', color: 'white', border: 'none', padding: '14px', borderRadius: '40px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', marginBottom: '20px' },
  completedCard: { background: 'white', borderRadius: '20px', padding: '30px', textAlign: 'center', marginBottom: '20px' },
  completedIcon: { fontSize: '48px', marginBottom: '8px' },
  completedTitle: { fontSize: '20px', fontWeight: 'bold', color: '#22C55E', marginBottom: '4px' },
  errorCard: { background: 'white', borderRadius: '20px', padding: '40px', textAlign: 'center' },
  errorBtn: { marginTop: '16px', background: '#FF6B35', color: 'white', border: 'none', padding: '10px 24px', borderRadius: '30px', cursor: 'pointer' },
};

export default ActiveDelivery;