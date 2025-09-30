export default function MedicationItem({ med, onDelete }){
  return (
    <div className="flex items-center justify-between p-4 mb-2 bg-gray-50 rounded-lg border-l-4 border-indigo-500">
      <div className="flex-1">
        <h4 className="font-semibold text-gray-900">{med.name} {med.dosage}</h4>
        <p className="text-sm text-gray-600">{(med.purpose||'General')} {med.time?`• ${med.time}`:''}</p>
        {med.notes && <p className="text-xs text-gray-500 mt-1">{med.notes}</p>}
      </div>
      {onDelete && (
        <button onClick={()=>onDelete(med)} className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg">🗑️</button>
      )}
    </div>
  );
}