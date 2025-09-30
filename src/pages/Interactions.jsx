// pages/Interactions.jsx
import { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import catalog from '../assets/meds_catalog.json';
import { api as selectedApi } from '../services/api.js';

export default function Interactions(){
  const { meds, addNotification } = useApp();
  const [manualInput, setManualInput] = useState('');
  const [customInteractions, setCustomInteractions] = useState([]);
  const [loading, setLoading] = useState(false);
  const savedMeds = useMemo(()=> meds.map(m=>m.name), [meds]);

  // Check interactions using backend API
  const checkInteractions = async (drugList) => {
    if (!drugList.length) return [];
    
    try {
      setLoading(true);
      const results = await selectedApi.checkInteractions(drugList);
      return Array.isArray(results) ? results : [];
    } catch (error) {
      console.error('Interaction check failed:', error);
      addNotification('Failed to check interactions', 'error');
      return [];
    } finally {
      setLoading(false);
    }
  };

  // Check saved medications (already handled in AppContext)
  const fromSaved = useMemo(() => {
    // This will use the interactionResults from AppContext
    // which already calls checkInteractions when meds change
    return [];
  }, [meds]);

  // Check manual input
  const checkManualInteractions = async () => {
    const drugList = manualInput.split(/[\s,]+/).filter(drug => drug.trim() !== '');
    if (drugList.length === 0) {
      addNotification('Please enter at least one drug', 'error');
      return;
    }

    const results = await checkInteractions(drugList);
    setCustomInteractions(results);
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-4">Drug Interaction Checker</h2>
      
      {loading && (
        <div className="bg-blue-50 border border-blue-200 text-blue-800 p-4 rounded-lg mb-4">
          Checking interactions...
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {/* Saved Medications */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border">
          <h3 className="text-lg font-semibold mb-2">Your Current Medications</h3>
          {savedMeds.length === 0 ? (
            <p className="text-gray-500">No saved medications.</p>
          ) : (
            <>
              <ul className="list-disc pl-5 text-gray-700 mb-4">
                {savedMeds.map((n,i) => <li key={i}>{n}</li>)}
              </ul>
              <p className="text-sm text-gray-600">
                Interactions for your current medications are automatically checked and shown on your Dashboard.
              </p>
            </>
          )}
        </div>

        {/* Manual Check */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border">
          <h3 className="text-lg font-semibold mb-2">Manual Interaction Check</h3>
          <p className="text-sm text-gray-600 mb-2">Enter drug names (comma-separated) or pick from list:</p>
          
          <div className="flex gap-2 mb-3">
            <input 
              list="medcat" 
              value={manualInput} 
              onChange={e => setManualInput(e.target.value)} 
              placeholder="e.g., Aspirin, Warfarin, Ibuprofen" 
              className="flex-1 p-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 outline-none" 
            />
            <datalist id="medcat">
              {catalog.map(m => <option key={m} value={m} />)}
            </datalist>
            <button 
              onClick={checkManualInteractions}
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-semibold disabled:opacity-50"
            >
              Check
            </button>
          </div>

          <div className="mt-4">
            <h4 className="font-semibold mb-2">Detected Interactions</h4>
            {customInteractions.length === 0 ? (
              <p className="text-gray-600">No interactions detected yet.</p>
            ) : (
              customInteractions.map((interaction, i) => (
                <div key={i} className={`p-3 rounded-lg mt-2 border ${
                  interaction.severity === 'high' ? 'bg-red-50 border-red-200 text-red-800' :
                  interaction.severity === 'medium' ? 'bg-yellow-50 border-yellow-200 text-yellow-800' :
                  'bg-blue-50 border-blue-200 text-blue-800'
                }`}>
                  <strong>{interaction.pair?.[0]} × {interaction.pair?.[1]}</strong>
                  <div className="text-sm mt-1">
                    Severity: <span className="capitalize font-semibold">{interaction.severity}</span>
                  </div>
                  <div className="text-sm mt-1">{interaction.note || interaction.description}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}