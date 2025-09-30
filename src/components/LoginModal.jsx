import { useState } from 'react';
import Modal from './Modal.jsx';
import { useApp } from '../context/AppContext.jsx';

export default function LoginModal({ open, onClose }){
  const { doLogin, loading } = useApp();
  const [errors, setErrors] = useState({});
  const [ok, setOk] = useState('');

  async function submit(e){
    e.preventDefault();
    setErrors({}); setOk('');
    const fd = new FormData(e.target);
    const email = fd.get('email'); const password = fd.get('password');
    const errs = {};
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email='Enter a valid email';
    if((password||'').length<6) errs.password='Min 6 chars';
    if(Object.keys(errs).length){ setErrors(errs); return; }
    const res = await doLogin({ email, password });
    if(res.ok){ setOk('Login successful'); setTimeout(onClose, 700); }
    else { setErrors({ general: res.error || 'Login failed' }); }
  }

  return (
    <Modal open={open} onClose={onClose} title="Login to ReMedi">
      <form onSubmit={submit}>
        <div className="mb-4">
          <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
          <input name="email" type="email" required className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 outline-none" />
          {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
        </div>
        <div className="mb-4">
          <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
          <input name="password" type="password" required className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 outline-none" />
          {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
        </div>
        {errors.general && <p className="text-red-500 text-sm mb-3">{errors.general}</p>}
        {ok && <p className="text-green-600 text-sm mb-3">{ok}</p>}
        <button disabled={loading} className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white p-3 rounded-lg font-semibold transition-all disabled:opacity-70">
          {loading ? 'Logging in...' : '🔑 Login'}
        </button>
      </form>
    </Modal>
  );
}