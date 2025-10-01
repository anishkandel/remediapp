import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import MedicationItem from '../components/MedicationItem.jsx';
import medsCatalog from '../assets/meds_catalog.json';

export default function Dashboard(){
  const { currentUser, meds, interactionResults, addMedication, removeMedication } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name:'', dosage:'', frequency:'once', time:'08:00', purpose:'', notes:'' });

  function onChange(e){ setForm({ ...form, [e.target.name]: e.target.value }); }

 async function submit(e){
  e.preventDefault();
  console.log('Submit function called!');
  if(!currentUser){ alert('Please login first'); return; }
  try {
    const ok = await addMedication(form);
    console.log('addMedication result:', ok);
    if(ok && ok.ok){ 
      setForm({ name:'', dosage:'', frequency:'once', time:'08:00', purpose:'', notes:'' }); 
      setShowForm(false); 
    }
  } catch (error) {
    console.error('Submit error:', error);
  }
}

  return (
    <div>
      {!currentUser ? (
        <div className="text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Smart Medication Management
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
            Sign up or log in to start tracking your medications and get safety alerts powered by interaction checks.
          </p>
        </div>
      ):(
        <>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Your Health Dashboard</h2>
            <button onClick={()=>setShowForm(v=>!v)} className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-4 py-2 rounded-xl font-semibold">
              {showForm?'Close':'➕ Add Medication'}
            </button>
          </div>

          {showForm && (
            <form onSubmit={submit} className="grid md:grid-cols-2 gap-4 mb-6 bg-gray-50 p-4 rounded-xl border">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Medication</label>
                <input list="meds" name="name" value={form.name} onChange={onChange} required className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 outline-none" />
                <datalist id="meds">
                  {medsCatalog.map(m => <option key={m} value={m} />)}
                </datalist>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Dosage</label>
                <input name="dosage" value={form.dosage} onChange={onChange} placeholder="e.g., 10mg" required className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Frequency</label>
                <select name="frequency" value={form.frequency} onChange={onChange} className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 outline-none">
                  <option value="once">Once daily</option>
                  <option value="twice">Twice daily</option>
                  <option value="thrice">Three times daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Primary Time</label>
                <input name="time" type="time" value={form.time} onChange={onChange} className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 outline-none" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Notes</label>
                <input name="notes" value={form.notes} onChange={onChange} placeholder="Take with food, avoid alcohol" className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 outline-none" />
              </div>
              <div className="md:col-span-2">
                <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-3 rounded-xl font-semibold">Add</button>
              </div>
            </form>
          )}

          <div className="grid lg:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl p-6 shadow-lg border">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900">Today's Medications</h3>
                <div className="text-2xl">📅</div>
              </div>
              {meds.filter(m=>!['weekly','monthly'].includes((m.frequency||'').toLowerCase())).length===0 ? (
                <p className="text-gray-500 text-center py-8">No medications for today.</p>
              ) : (
                meds.filter(m=>!['weekly','monthly'].includes((m.frequency||'').toLowerCase()))
                    .map(m => <MedicationItem key={m.id} med={m} />)
              )}
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg border">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900">Safety Alerts</h3>
                <div className="text-2xl">⚠️</div>
              </div>
              {interactionResults.length===0 ? (
                <div className="bg-green-50 border border-green-200 text-green-800 p-4 rounded-lg flex items-center gap-2">
                  <div className="text-xl">✅</div>
                  <div>
                    <strong>All Clear:</strong>
                    <p className="text-sm">No drug interactions detected in your current medications.</p>
                  </div>
                </div>
              ) : (
                interactionResults.map((interaction, idx) => (
                  <div key={idx} className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-lg mb-2">
                    <strong>{interaction.pair[0]} × {interaction.pair[1]}</strong>
                    <p className="text-sm mt-1">Severity: <span className="font-semibold capitalize">{interaction.severity}</span> — {interaction.note}</p>
                  </div>
                ))
              )}
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg border">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900">All Medications</h3>
                <div className="text-2xl">💊</div>
              </div>
              {meds.length===0 ? (
                <p className="text-gray-500 text-center py-8">No medications added yet.</p>
              ) : (
                meds.map(m => <MedicationItem key={m.id} med={m} onDelete={removeMedication} />)
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}