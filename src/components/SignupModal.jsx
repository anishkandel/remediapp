import { useState } from 'react';
import Modal from './Modal.jsx';
import { useApp } from '../context/AppContext.jsx';

export default function SignupModal({ open, onClose }){
  const { doSignup, loading } = useApp();
  const [errors, setErrors] = useState({});
  const [ok, setOk] = useState('');

  function validatePhone(phone){
    if(!phone) return true;
    return /^[+]?\d[\d\s-]{5,}$/.test(phone);
  }

  async function submit(e){
    e.preventDefault();
    setErrors({}); setOk('');
    const fd = new FormData(e.target);
    const name = fd.get('name');
    const email = fd.get('email');
    const password = fd.get('password');
    const phone = fd.get('phone');
    const errs = {};
    if((name||'').length<2) errs.name='Name must be at least 2 chars';
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email='Enter a valid email';
    if((password||'').length<6) errs.password='Min 6 chars';
    if(!validatePhone(phone)) errs.phone='Enter a valid phone number';
    if(Object.keys(errs).length){ setErrors(errs); return; }
    const res = await doSignup({ name, email, password, phone });
    if(res.ok){ setOk('Account created'); setTimeout(onClose, 700); }
    else { setErrors({ general: res.error || 'Signup failed' }); }
  }

  return (
    <Modal open={open} onClose={onClose} title="Join ReMedi" size="lg">
      <form onSubmit={submit}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
            <input name="name" required className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 outline-none" />
            {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
          </div>
          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
            <input name="email" type="email" required className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 outline-none" />
            {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Phone (for SMS reminders)</label>
            <input name="phone"  className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 outline-none" />
            {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
          </div>
          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
            <input name="password" type="password" required minLength={6} className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 outline-none" />
            {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
          </div>
        </div>
        {errors.general && <p className="text-red-500 text-sm mb-3">{errors.general}</p>}
        {ok && <p className="text-green-600 text-sm mb-3">{ok}</p>}
        <button disabled={loading} className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white p-3 rounded-lg font-semibold transition-all disabled:opacity-70">
          {loading ? 'Creating Account...' : '👤 Create Account'}
        </button>
      </form>
    </Modal>
  );
}