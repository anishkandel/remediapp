import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { isValidEmail, isValidNzPhone, normalizeNzPhone, isStrongPassword } from '../utils/validators.js';

export default function Profile(){
  const { currentUser, updateProfile, changePassword, addNotification } = useApp();

  const [form, setForm] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    age: currentUser?.age || '',
    smsOptIn: currentUser?.smsOptIn ?? true,
    emailOptIn: currentUser?.emailOptIn ?? true
  });

  const [pwd, setPwd] = useState({ current: '', next: '', confirm: '' });
  const [saving, setSaving] = useState(false);
  const [changing, setChanging] = useState(false);

  if (!currentUser) return <p>Please log in to view your profile.</p>;

  function onChange(e){
    const { name, value, type, checked } = e.target;
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  }

  async function saveProfile(e){
    e.preventDefault();
    // validate
    if (!isValidEmail(form.email)) return addNotification('Enter a valid email', 'error');
    if (form.phone && !isValidNzPhone(form.phone)) return addNotification('Enter a valid NZ phone (+64… or 0…)', 'error');
    if (form.age && (isNaN(form.age) || form.age < 1 || form.age > 120)) return addNotification('Enter a valid age (1–120)', 'error');

    setSaving(true);
    const res = await updateProfile({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: normalizeNzPhone(form.phone),
      age: form.age ? Number(form.age) : undefined,
      smsOptIn: !!form.smsOptIn,
      emailOptIn: !!form.emailOptIn
    });
    setSaving(false);
    if (!res.ok) return;

    // refresh local form from updated user (in case email normalized)
    setForm(f => ({
      ...f,
      phone: normalizeNzPhone(f.phone)
    }));
  }

  async function savePassword(e){
    e.preventDefault();
    if (!pwd.current) return addNotification('Enter current password', 'error');
    if (!isStrongPassword(pwd.next)) return addNotification('New password must be ≥6 chars and include a number', 'error');
    if (pwd.next !== pwd.confirm) return addNotification('Password confirmation does not match', 'error');

    setChanging(true);
    const res = await changePassword(pwd.current, pwd.next);
    setChanging(false);
    if (res.ok) setPwd({ current: '', next: '', confirm: '' });
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-4">Profile</h2>

      {/* Profile card */}
      <form onSubmit={saveProfile} className="bg-gray-50 rounded-xl border p-5 md:p-6 mb-6">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Name</label>
            <input name="name" value={form.name} onChange={onChange} className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 outline-none" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
            <input name="email" type="email" value={form.email} onChange={onChange} className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 outline-none" />
            <p className="text-xs text-gray-500 mt-1">Changing email usually requires re-verification (backend handles this).</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Phone (NZ)</label>
            <input name="phone" value={form.phone} onChange={onChange} placeholder="+64 21 234 5678 or 021…" className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 outline-none" />
            <p className="text-xs text-gray-500 mt-1">We’ll send SMS reminders to this number.</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Age</label>
            <input name="age" type="number" min="1" max="120" value={form.age} onChange={onChange} className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 outline-none" />
          </div>
        </div>

        <div className="mt-4 grid md:grid-cols-2 gap-4">
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" name="smsOptIn" checked={form.smsOptIn} onChange={onChange} className="w-4 h-4" />
            <span className="text-gray-700">Receive SMS reminders</span>
          </label>
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" name="emailOptIn" checked={form.emailOptIn} onChange={onChange} className="w-4 h-4" />
            <span className="text-gray-700">Receive Email reminders</span>
          </label>
        </div>

        <div className="mt-5">
          <button disabled={saving} className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold disabled:opacity-70">
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>

      {/* Password card */}
      <form onSubmit={savePassword} className="bg-gray-50 rounded-xl border p-5 md:p-6">
        <h3 className="text-lg font-semibold mb-3">Change Password</h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Current password</label>
            <input type="password" value={pwd.current} onChange={e=>setPwd({...pwd, current:e.target.value})} className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">New password</label>
            <input type="password" value={pwd.next} onChange={e=>setPwd({...pwd, next:e.target.value})} className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 outline-none" />
            <p className="text-xs text-gray-500 mt-1">Min 6 chars, must include a letter and a number.</p>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Confirm new</label>
            <input type="password" value={pwd.confirm} onChange={e=>setPwd({...pwd, confirm:e.target.value})} className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 outline-none" />
          </div>
        </div>
        <div className="mt-5">
          <button disabled={changing} className="px-5 py-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold disabled:opacity-70">
            {changing ? 'Updating…' : 'Update password'}
          </button>
        </div>
      </form>
    </div>
  );
}
