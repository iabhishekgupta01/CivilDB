import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import '../../styles/Settings.css';

// --- INLINE SVG ICONS ---
const Icons = {
  User: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>,
  Bell: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>,
  EyeOff: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>,
  Palette: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"></circle><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"></circle><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"></circle><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"></circle><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125s.148-.836.438-1.125c.29-.289.438-.652.438-1.125s-.148-.836-.438-1.125c.29-.289-.438-.652-.438-1.125s.148-.836.438-1.125c.29-.289.438-.652.438-1.125s-.148-.836-.438-1.125C13.648 2.746 12.926 2 12 2z"></path><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2"></path></svg>,
  Shield: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>,
  Save: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>,
};

// --- HELPER COMPONENTS ---
const SettingsCard = ({ title, description, children, delay }) => (
    <motion.div
        className="settings-card"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ type: 'spring', stiffness: 100, damping: 20, delay: delay * 0.1 }}
    >
        <div className="card-header">
            <h3>{title}</h3>
            <p>{description}</p>
        </div>
        <div className="card-content">{children}</div>
    </motion.div>
);

const ToggleSwitch = ({ label, enabled, setEnabled }) => (
    <div className="toggle-group">
        <span>{label}</span>
        <label className="switch"><input type="checkbox" checked={enabled} onChange={() => setEnabled(!enabled)} /><span className="slider"></span></label>
    </div>
);

const ConfirmationModal = ({ onConfirm, onCancel }) => (
    <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <motion.div className="modal-content" initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}>
            <h4>Confirm Deletion</h4>
            <p>This action is irreversible. Are you sure you want to delete your account and all associated data?</p>
            <div className="modal-actions">
                <button className="btn-secondary" onClick={onCancel}>Cancel</button>
                <button className="btn-danger" onClick={onConfirm}>Yes, Delete Account</button>
            </div>
        </motion.div>
    </motion.div>
);

// --- MAIN SETTINGS COMPONENT ---
export default function Settings() {
  const [theme, setTheme] = useState('dark');
  const [profile, setProfile] = useState({
    name: 'Priya Sharma',
    username: 'priya_s',
    profilePic: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
  });
  const [privacy, setPrivacy] = useState({ showName: true, showPhoto: true, showEmail: false, showStats: true });
  const [isSaving, setIsSaving] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const profilePicInput = useRef(null);

  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
  }, [theme]);

  const handleProfileChange = (e) => setProfile(p => ({ ...p, [e.target.name]: e.target.value }));
  
  const handleProfilePicUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfile(p => ({ ...p, profilePic: URL.createObjectURL(file) }));
    }
  };

  const handleSaveChanges = () => {
    setIsSaving(true);
    // Simulate API call
    setTimeout(() => {
        setIsSaving(false);
        alert("Profile changes saved! (Demo)");
    }, 1500);
  };
  
  const handleDeleteAccount = () => {
      setShowDeleteModal(false);
      alert("Account has been deleted. (Demo)");
  };

  return (
    <>
      <div className="settings-page">
        <div className="settings-header">
          <h1>Settings</h1>
          <p>Manage your account, privacy, and application preferences.</p>
        </div>

        <main className="settings-main">
            <SettingsCard title="Public Profile" description="This information may be displayed publicly on the portal." delay={1}>
                <div className="profile-info">
                    <div className="profile-pic-container">
                        <img src={profile.profilePic} alt="Profile" className="profile-pic" />
                        <button className="change-pic-btn" onClick={() => profilePicInput.current.click()}>Upload Photo</button>
                        <input type="file" ref={profilePicInput} onChange={handleProfilePicUpload} style={{ display: 'none' }} accept="image/*" />
                    </div>
                    <div className="profile-fields">
                        <div className="form-group"><label>Full Name</label><input type="text" name="name" className="form-input" value={profile.name} onChange={handleProfileChange} /></div>
                        <div className="form-group"><label>Username</label><input type="text" name="username" className="form-input" value={profile.username} onChange={handleProfileChange} /></div>
                    </div>
                </div>
                <div className="card-footer">
                    <button className="btn-primary" onClick={handleSaveChanges} disabled={isSaving}>
                        {isSaving ? 'Saving...' : <><Icons.Save size={16}/> Save Changes</>}
                    </button>
                </div>
            </SettingsCard>

            <SettingsCard title="Privacy Controls" description="Control what is visible to others on the public portal." delay={2}>
                <ToggleSwitch label="Show my full name" enabled={privacy.showName} setEnabled={val => setPrivacy(p => ({...p, showName: val}))} />
                <ToggleSwitch label="Show my profile picture" enabled={privacy.showPhoto} setEnabled={val => setPrivacy(p => ({...p, showPhoto: val}))} />
                <ToggleSwitch label="Show my email address" enabled={privacy.showEmail} setEnabled={val => setPrivacy(p => ({...p, showEmail: val}))} />
                <ToggleSwitch label="Show my points & badges" enabled={privacy.showStats} setEnabled={val => setPrivacy(p => ({...p, showStats: val}))} />
            </SettingsCard>

            <SettingsCard title="Appearance" description="Customize the look and feel of the application." delay={3}>
                 <div className="theme-selector">
                     <button className={theme === 'light' ? 'active' : ''} onClick={() => setTheme('light')}>Light</button>
                     <button className={theme === 'dark' ? 'active' : ''} onClick={() => setTheme('dark')}>Dark</button>
                 </div>
            </SettingsCard>

            <SettingsCard title="Account" description="Manage your account data and security." delay={4}>
                 <div className="data-actions">
                     <button className="btn-secondary">Download My Data</button>
                     <button className="btn-danger" onClick={() => setShowDeleteModal(true)}>Delete Account</button>
                 </div>
            </SettingsCard>
        </main>
      </div>

      <AnimatePresence>
        {showDeleteModal && (
            <ConfirmationModal onConfirm={handleDeleteAccount} onCancel={() => setShowDeleteModal(false)} />
        )}
      </AnimatePresence>
    </>
  );
}