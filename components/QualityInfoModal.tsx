import React from 'react';

interface QualityInfoModalProps {
  content: string;
  onClose: () => void;
}

const QualityInfoModal: React.FC<QualityInfoModalProps> = ({ content, onClose }) => {
  // Handle both literal string "\n" and real newline characters "\n"
  const formattedContent = content
    .replace(/\\n/g, '\n') // Replace any literal \n characters with actual newlines
    .split('\n')
    .map((line, i) => (
      <p key={i} className={`${line.trim() === '' ? 'h-4' : 'mb-3'} last:mb-0`}>
        {line}
      </p>
    ));

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300"
        onClick={onClose}
      />
      
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="bg-slate-50 px-8 py-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-100">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900 leading-tight">Quality Standards</h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Grading Guide</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-8 max-h-[70vh] overflow-y-auto">
          <div className="text-slate-600 text-sm leading-relaxed">
            {formattedContent}
          </div>
          
          <div className="mt-8 pt-6 border-t border-slate-100">
            <button
              onClick={onClose}
              className="w-full bg-slate-900 text-white py-3.5 rounded-2xl font-bold text-sm hover:bg-slate-800 transition-all active:scale-[0.98]"
            >
              Got it, thanks!
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QualityInfoModal;