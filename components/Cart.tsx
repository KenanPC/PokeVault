import React from 'react';
import { CartItem } from '../types';

interface CartProps {
  items: CartItem[];
  onRemove: (cardId: string) => void;
  onUpdateQuantity: (cardId: string, delta: number) => void;
  onCheckout: () => void;
  onClose: () => void;
}

const NEO_GENESIS_LOGO = "https://archives.bulbagarden.net/media/upload/thumb/7/75/SetSymbolNeo_Genesis.png/80px-SetSymbolNeo_Genesis.png";
const NEO_DISCOVERY_LOGO = "https://archives.bulbagarden.net/media/upload/thumb/f/f8/SetSymbolNeo_Discovery.png/80px-SetSymbolNeo_Discovery.png";
const JUNGLE_LOGO = "https://archives.bulbagarden.net/media/upload/thumb/2/2f/SetSymbolJungle.png/80px-SetSymbolJungle.png";
const FIRST_EDITION_LOGO = "https://archives.bulbagarden.net/media/upload/thumb/0/0b/1st_edition_English.png/600px-1st_edition_English.png";

const Cart: React.FC<CartProps> = ({ items, onRemove, onUpdateQuantity, onCheckout, onClose }) => {
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalCost = items.reduce((sum, item) => sum + (item.card.cost !== null ? item.card.cost * item.quantity : 0), 0);
  const hasMissingPrices = items.some(item => item.card.cost === null);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" 
        onClick={onClose}
      />
      
      {/* Panel */}
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-slide-in-right">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-slate-800">Your Cart</h2>
            <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
              {totalItems}
            </span>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                 </svg>
              </div>
              <p className="text-slate-500 font-medium">Your cart is empty</p>
              <button 
                onClick={onClose}
                className="mt-4 text-red-500 font-semibold hover:underline"
              >
                Start Browsing
              </button>
            </div>
          ) : (
            items.map((item) => {
              const isNeoGenesis = item.card.setName.toLowerCase().includes('neo genesis');
              const isNeoDiscovery = item.card.setName.toLowerCase().includes('neo discovery');
              const isJungle = item.card.setName.toLowerCase().includes('jungle');
              
              let logoSrc = null;
              if (isNeoGenesis) logoSrc = NEO_GENESIS_LOGO;
              else if (isNeoDiscovery) logoSrc = NEO_DISCOVERY_LOGO;
              else if (isJungle) logoSrc = JUNGLE_LOGO;

              return (
                <div key={item.card.id} className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <div className="flex flex-col flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-slate-800 text-sm truncate pr-1">{item.card.cardName}</h4>
                          {item.card.isFirstEdition && (
                            <img src={FIRST_EDITION_LOGO} alt="1st Edition" className="h-3 w-auto object-contain" />
                          )}
                        </div>
                        <div className="flex items-center gap-1 mt-0.5">
                          {logoSrc && (
                            <img 
                              src={logoSrc} 
                              alt="Set Symbol" 
                              className="w-3 h-3 object-contain shrink-0"
                            />
                          )}
                          <p className="text-xs text-slate-500 truncate">{item.card.setName}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end shrink-0 ml-4">
                        {item.card.cost !== null ? (
                          <>
                            <span className="text-sm font-black text-slate-900">${(item.card.cost * item.quantity).toFixed(2)}</span>
                            <span className="text-[10px] text-slate-400">${item.card.cost.toFixed(2)} ea</span>
                          </>
                        ) : (
                          <span className="text-sm font-bold text-slate-400 italic">N/A</span>
                        )}
                        <button 
                          onClick={() => onRemove(item.card.id)}
                          className="text-slate-400 hover:text-red-500 transition-colors mt-2"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border border-slate-200 bg-white rounded-lg overflow-hidden h-8">
                        <button 
                          onClick={() => onUpdateQuantity(item.card.id, -1)}
                          className="px-2 hover:bg-slate-50 text-slate-600 disabled:opacity-30"
                          disabled={item.quantity <= 1}
                        >
                          -
                        </button>
                        <span className="w-8 text-center text-xs font-bold text-slate-700">
                          {item.quantity}
                        </span>
                        <button 
                          onClick={() => onUpdateQuantity(item.card.id, 1)}
                          className="px-2 hover:bg-slate-50 text-slate-600 disabled:opacity-30"
                          disabled={item.quantity >= item.card.quantity}
                        >
                          +
                        </button>
                      </div>
                      <span className="text-[10px] text-slate-400 font-medium">Available: {item.card.quantity}</span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="p-6 border-t border-slate-100 bg-slate-50/50">
          <div className="flex items-center justify-between mb-4">
            <span className="text-slate-500 font-bold uppercase text-xs tracking-widest">
              {hasMissingPrices ? 'Estimated Total*' : 'Grand Total'}
            </span>
            <span className="text-2xl font-black text-slate-900">${totalCost.toFixed(2)}</span>
          </div>
          {hasMissingPrices && (
            <p className="mb-4 text-[10px] text-slate-500 italic bg-amber-50 p-2 rounded border border-amber-100">
              * Some items in your cart do not have a set price yet. Kenan will provide a total for those via email.
            </p>
          )}
          <button
            onClick={onCheckout}
            disabled={items.length === 0}
            className="w-full bg-red-500 text-white py-4 rounded-xl font-bold text-lg hover:bg-red-600 active:scale-[0.99] transition-all shadow-lg shadow-red-200 disabled:bg-slate-300 disabled:shadow-none disabled:cursor-not-allowed"
          >
            Checkout with Gmail
          </button>
          <p className="mt-4 text-center text-xs text-slate-400 px-4">
            Opens Gmail compose with your order of <strong>${totalCost.toFixed(2)}</strong> plus any N/A items.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Cart;