import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api as selectedApi } from '../services/api.js';
import { normalizeNzPhone } from '../utils/validators.js';

const AppContext = createContext(null);
export const useApp = () => { const c = useContext(AppContext); if (!c) throw new Error('useApp within provider'); return c; };

export function AppProvider({ children }){
  const [currentUser, setCurrentUser] = useState(null);
  const [meds, setMeds] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [interactionResults, setInteractionResults] = useState([]);
  const usingLive = !!import.meta.env.VITE_API_BASE_URL;


  useEffect(()=>{
    const saved = localStorage.getItem('remedi_user');
    if (saved) setCurrentUser(JSON.parse(saved));
  },[]);

  useEffect(()=>{
    (async ()=>{
      if(!currentUser?.id){ setMeds([]); return; }
      try { const items = await selectedApi.listMeds(currentUser.id); setMeds(items); }
      catch (e) { console.error(e); }
    })();
  }, [currentUser]);

  function addNotification(message, type='info'){
    const n = { id: String(Date.now()+Math.random()), message, type };
    setNotifications(prev => [n, ...prev].slice(0,5));
    setTimeout(()=> removeNotification(n.id), 5000);
  }
  function removeNotification(id){ setNotifications(prev => prev.filter(x => x.id !== id)); }

  async function doSignup({ name, email, password, phone }){
    setLoading(true);
    try{
      const { user, token } = await selectedApi.signup({ name, email, password, phone });
      const payload = { ...user, token };
      localStorage.setItem('remedi_user', JSON.stringify(payload));
      setCurrentUser(payload);
      addNotification('Account created!', 'success');
      return { ok: true };
    }catch(e){
      addNotification(e.message || 'Signup failed', 'error');
      return { ok: false, error: e.message || 'Signup failed' };
    }finally{ setLoading(false); }
  }

  async function doLogin({ email, password }){
    setLoading(true);
    try{
      const { user, token } = await selectedApi.login({ email, password });
      const payload = { ...user, token };
      localStorage.setItem('remedi_user', JSON.stringify(payload));
      setCurrentUser(payload);
      addNotification('Logged in!', 'success');
      return { ok: true };
    }catch(e){
      addNotification('Invalid credentials', 'error');
      return { ok: false, error: 'Invalid credentials' };
    }finally{ setLoading(false); }
  }

  function doLogout(){
    localStorage.removeItem('remedi_user');
    setCurrentUser(null);
    setMeds([]);
    addNotification('Logged out', 'info');
  }
async function addMedication(form){
  console.log('addMedication called with:', form); // ← ADD THIS
  if(!currentUser?.email) return { ok:false };
  const payload = {
  action: "create",
  userId: currentUser.email,  // ✅ Use email as ID
  medicationName: form.name,
  dosage: form.dosage,
  frequency: form.frequency === "once" ? "Once daily" : 
             form.frequency === "twice" ? "Twice daily" :
             form.frequency === "thrice" ? "Three times daily" : form.frequency

  };
  console.log('Sending payload:', payload); // ← ADD THIS
  try{
    const created = await selectedApi.createMed(payload);
    console.log('API response:', created); // ← ADD THIS
    setMeds(prev => [created, ...prev]);
    addNotification(`${payload.medicationName} added`, 'success');
    return { ok: true };
  }catch(e){
    console.error('addMedication error:', e); // ← ADD THIS
    addNotification('Failed to add medication', 'error');
    return { ok: false };
  }
}

  async function removeMedication(med){
    try{
      await selectedApi.deleteMed(med.id);
      setMeds(prev => prev.filter(x => x.id !== med.id));
      addNotification('Medication removed', 'info');
    }catch(e){
      addNotification('Delete failed', 'error');
    }
  }

  async function updateProfile(partial) {
  if (!currentUser?.id) return { ok: false, error: 'Not signed in' };
  const payload = { ...currentUser, ...partial };
  if (payload.phone) payload.phone = normalizeNzPhone(payload.phone);

  try {
    const updated = await selectedApi.updateUser(payload); // mock implements this
    const merged = { ...currentUser, ...updated };
    localStorage.setItem('remedi_user', JSON.stringify(merged));
    setCurrentUser(merged);
    addNotification('Profile updated', 'success');
    return { ok: true, user: merged };
  } catch (e) {
    addNotification(e.message || 'Update failed', 'error');
    return { ok: false, error: e.message || 'Update failed' };
  }
}

async function changePassword(currentPassword, newPassword) {
  if (!currentUser?.id) return { ok: false, error: 'Not signed in' };
  try {
    await selectedApi.changePassword({
      userId: currentUser.id,
      currentPassword,
      newPassword
    });
    addNotification('Password changed', 'success');
    return { ok: true };
  } catch (e) {
    addNotification(e.message || 'Change failed', 'error');
    return { ok: false, error: e.message || 'Change failed' };
  }
}


  useEffect(()=>{
    (async()=>{
      const names = meds.map(m => m.name).filter(Boolean);
      if(!names.length){ setInteractionResults([]); return; }
      try { const res = await selectedApi.checkInteractions(names); setInteractionResults(Array.isArray(res)?res:[]); }
      catch { setInteractionResults([]); }
    })();
  }, [meds]);

  const stats = useMemo(()=>{
    const total = meds.length;
    const due = meds.filter(m => !['weekly','monthly'].includes((m.frequency||'').toLowerCase())).length;
    return { total, due };
  }, [meds]);

  const value = {
    currentUser, loading, notifications, usingLive,
    meds, stats, interactionResults,
    doSignup, doLogin, doLogout,
    addMedication, removeMedication,
    addNotification, removeNotification, updateProfile, changePassword
  };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}