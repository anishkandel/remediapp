export default function Modal({ open, onClose, title, children, size='md' }){
  if(!open) return null;
  const sizeCls = size==='lg'?'max-w-lg': size==='xl'?'max-w-2xl':'max-w-md';
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className={`bg-white rounded-2xl p-6 w-full ${sizeCls} max-h-[80vh] overflow-y-auto relative`} onClick={(e)=>e.stopPropagation()}>
        <button onClick={onClose} className="absolute right-4 top-4 text-gray-500 hover:text-red-500 text-xl font-bold">×</button>
        {title && <h2 className="text-2xl font-bold text-gray-900 mb-6">{title}</h2>}
        {children}
      </div>
    </div>
  );
}