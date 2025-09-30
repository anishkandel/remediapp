import { useApp } from '../context/AppContext.jsx';

export default function NotificationSystem(){
  const { notifications, removeNotification } = useApp();
  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {notifications.map(n => (
        <div key={n.id} className={
          'p-4 rounded-lg shadow-lg border max-w-sm backdrop-blur-sm animate-in ' +
          (n.type==='success'?'bg-green-50 border-green-200 text-green-800':
           n.type==='error'?'bg-red-50 border-red-200 text-red-800':
           n.type==='warning'?'bg-yellow-50 border-yellow-200 text-yellow-800':
           'bg-blue-50 border-blue-200 text-blue-800')
        }>
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2">
              <div>{n.type==='success'?'✅':n.type==='error'?'❌':n.type==='warning'?'⚠️':'ℹ️'}</div>
              <p className="text-sm font-medium">{n.message}</p>
            </div>
            <button onClick={()=>removeNotification(n.id)} className="text-gray-400 hover:text-gray-600 ml-2">×</button>
          </div>
        </div>
      ))}
    </div>
  );
}