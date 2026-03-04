import React, { useState, useMemo, useEffect, useRef } from 'react';
import { PokemonCard, FilterState, CartItem } from './types';
import { RAW_CSV_DATA, SELLER_EMAIL, CSV_URL, CONTENT_CSV_URL } from './constants';
import { parseCardsCSV, generateOrderCSV, downloadCSV } from './utils/csvHelper';
import Filters from './components/Filters';
import CardItem from './components/CardItem';
import Cart from './components/Cart';
import SubscribeModal from './components/SubscribeModal';
import QualityInfoModal from './components/QualityInfoModal';

const App: React.FC = () => {
  const [cards, setCards] = useState<PokemonCard[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSubscribeOpen, setIsSubscribeOpen] = useState(false);
  const [isQualityModalOpen, setIsQualityModalOpen] = useState(false);
  const [qualityInfo, setQualityInfo] = useState<string>('Loading quality guide...');
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    setName: '',
    quality: '',
    onlyHolo: false,
    onlyFirstEdition: false,
  });

  const stickyFiltersRef = useRef<HTMLDivElement>(null);
  const [filterSectionHeight, setFilterSectionHeight] = useState(0);

  useEffect(() => {
    if (!stickyFiltersRef.current) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const height = entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height;
        setFilterSectionHeight(height);
      }
    });

    observer.observe(stickyFiltersRef.current);
    return () => observer.disconnect();
  }, []);

  const fetchInventory = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`${CSV_URL}&t=${Date.now()}`);
      if (!response.ok) throw new Error('Failed to fetch live spreadsheet data');
      const csvText = await response.text();
      const parsed = parseCardsCSV(csvText);
      setCards(parsed);
      setFetchError(null);
    } catch (err) {
      console.error('Fetch error:', err);
      setFetchError('Using cached inventory (Live update failed)');
      setCards(parseCardsCSV(RAW_CSV_DATA));
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Robust CSV Parser that handles newlines and commas within quoted cells.
   */
  const parseContentCSV = (csv: string): string[][] => {
    const rows: string[][] = [];
    let currentRow: string[] = [];
    let currentField = '';
    let inQuotes = false;

    for (let i = 0; i < csv.length; i++) {
      const char = csv[i];
      const nextChar = csv[i + 1];

      if (inQuotes) {
        if (char === '"' && nextChar === '"') {
          // Handle escaped quotes ("")
          currentField += '"';
          i++;
        } else if (char === '"') {
          inQuotes = false;
        } else {
          currentField += char;
        }
      } else {
        if (char === '"') {
          inQuotes = true;
        } else if (char === ',') {
          currentRow.push(currentField);
          currentField = '';
        } else if (char === '\n') {
          currentRow.push(currentField);
          rows.push(currentRow);
          currentRow = [];
          currentField = '';
        } else if (char !== '\r') {
          currentField += char;
        }
      }
    }
    
    // Push the final field/row if the file doesn't end with a newline
    if (currentField || currentRow.length > 0) {
      currentRow.push(currentField);
      rows.push(currentRow);
    }

    return rows;
  };

  const fetchContentInfo = async () => {
    try {
      const response = await fetch(`${CONTENT_CSV_URL}&t=${Date.now()}`);
      if (!response.ok) throw new Error('Failed to fetch content data');
      const csvRaw = await response.text();
      
      const rows = parseContentCSV(csvRaw);
      
      for (const row of rows) {
        const reference = row[0]?.trim();
        if (reference === 'Card Quality More Information') {
          // The text is the second column (index 1)
          const text = row[1]?.trim() || '';
          setQualityInfo(text);
          break;
        }
      }
    } catch (err) {
      console.error('Content fetch error:', err);
      setQualityInfo('Quality information is currently unavailable. Please contact the seller for details.');
    }
  };

  useEffect(() => {
    fetchInventory();
    fetchContentInfo();
  }, []);

  const availableSets = useMemo(() => {
    return Array.from(new Set(cards.map(c => c.setName))).sort();
  }, [cards]);

  const filteredCards = useMemo(() => {
    return cards.filter(card => {
      const matchesSearch = card.cardName.toLowerCase().includes(filters.search.toLowerCase()) ||
                          card.cardNumber.toLowerCase().includes(filters.search.toLowerCase());
      const matchesSet = filters.setName === '' || card.setName === filters.setName;
      const matchesHolo = !filters.onlyHolo || card.isHolo;
      const matchesFirstEdition = !filters.onlyFirstEdition || card.isFirstEdition;
      
      return matchesSearch && matchesSet && matchesHolo && matchesFirstEdition;
    });
  }, [cards, filters]);

  const handleAddToCart = (card: PokemonCard) => {
    setCart(prev => {
      const existing = prev.find(item => item.card.id === card.id);
      if (existing) return prev;
      return [...prev, { card, quantity: 1 }];
    });
  };

  const handleRemoveFromCart = (cardId: string) => {
    setCart(prev => prev.filter(item => item.card.id !== cardId));
  };

  const handleUpdateQuantity = (cardId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.card.id === cardId) {
        const newQty = Math.min(Math.max(1, item.quantity + delta), item.card.quantity);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const currentCartTotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + (item.card.cost !== null ? item.card.cost * item.quantity : 0), 0).toFixed(2);
  }, [cart]);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    const hasMissingPrices = cart.some(i => i.card.cost === null);
    const csvContent = generateOrderCSV(cart);
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    downloadCSV(csvContent, `poke-order-${timestamp}.csv`);

    const subject = encodeURIComponent("Pokémon Card Order Inquiry");
    const orderDetails = cart.map(item => {
      const priceText = item.card.cost !== null ? `$${(item.card.cost * item.quantity).toFixed(2)}` : 'N/A';
      return `- ${item.card.cardName} (${item.card.setName}) x${item.quantity} [${priceText}]`;
    }).join('\n');

    const totalDisplay = hasMissingPrices ? `$${currentCartTotal} + Inquiry for N/A items` : `$${currentCartTotal}`;
    const body = encodeURIComponent(`Hi,\n\nI am interested in purchasing the following cards from your marketplace:\n\n${orderDetails}\n\nTotal for priced items: ${totalDisplay}\n\nI have attached my order CSV file to this email.\n\nPlease let me know the final price and next steps.\n\nThank you!`);
    
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${SELLER_EMAIL}&su=${subject}&body=${body}`;
    window.open(gmailUrl, '_blank');
  };

  const [headerHeight, setHeaderHeight] = useState(0);

  useEffect(() => {
    const updateHeaderHeight = () => {
      setHeaderHeight(window.innerWidth < 640 ? 48 : 64);
    };
    updateHeaderHeight();
    window.addEventListener('resize', updateHeaderHeight);
    return () => window.removeEventListener('resize', updateHeaderHeight);
  }, []);

  const tableHeaderTopOffset = headerHeight + filterSectionHeight;

  return (
    <div className="min-h-screen pb-20 bg-slate-50 flex flex-col items-stretch">
      <header className="sticky top-0 z-50 w-full bg-white border-b border-slate-200 shadow-sm h-12 sm:h-16 shrink-0">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 h-full flex items-center justify-between">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="w-6 h-6 sm:w-8 sm:h-8 bg-red-500 rounded sm:rounded-lg flex items-center justify-center shadow-lg shadow-red-200">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 sm:h-5 sm:w-5 text-white" viewBox="0 0 20 20" fill="currentColor">
                 <path d="M11 17a1 1 0 001.447.894l4-2A1 1 0 0017 15V9.236a1 1 0 00-1.447-.894l-4 2a1 1 0 00-.553.894V17zM15.211 6.276a1 1 0 000-1.788l-4.764-2.382a1 1 0 00-.894 0L4.789 4.488a1 1 0 000 1.788l4.764 2.382a1 1 0 00-.894 0l4.764-2.382zM4.447 8.342A1 1 0 003 9.236V15a1 1 0 00.553.894l4 2A1 1 0 009 17v-5.764a1 1 0 00-.553-.894l-4-2z" />
               </svg>
            </div>
            <h1 className="text-base sm:text-xl font-extrabold text-slate-900 tracking-tight">Kenan's Poké<span className="text-red-500">Vault</span></h1>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <button 
              onClick={() => setIsSubscribeOpen(true)}
              className="flex items-center gap-1 px-2 py-1 sm:px-3 sm:py-1.5 bg-red-50 rounded-full border border-red-100 hover:bg-red-100 transition-all group"
            >
              <span className="text-red-500 group-hover:scale-110 transition-transform text-xs sm:text-base">🔔</span>
              <span className="hidden sm:inline text-[10px] font-black text-red-600 uppercase tracking-tight">Subscribe</span>
            </button>
            <button onClick={() => setIsCartOpen(true)} className="relative group flex items-center gap-1.5 sm:gap-2 p-1.5 sm:p-2 px-2 sm:px-3 rounded-lg sm:rounded-xl hover:bg-slate-50 transition-all">
              {cart.length > 0 && <span className="text-xs sm:text-sm font-black text-slate-900">${currentCartTotal}</span>}
              <div className="relative">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 sm:h-6 sm:w-6 text-slate-600 group-hover:text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                {cart.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[8px] sm:text-[10px] font-bold w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center border-2 border-white">{cart.length}</span>
                )}
              </div>
            </button>
          </div>
        </div>
      </header>

      <div 
        ref={stickyFiltersRef}
        className="sticky top-12 sm:top-16 z-40 w-full bg-slate-50"
      >
        <div className="max-w-7xl mx-auto px-2 sm:px-4 py-3 sm:py-6">
          <Filters 
            filters={filters} 
            onFilterChange={setFilters} 
            availableSets={availableSets} 
          />
        </div>
      </div>

      <div 
        className="sticky z-30 w-full bg-slate-50"
        style={{ top: `${tableHeaderTopOffset}px` }}
      >
        <div className="max-w-7xl mx-auto px-2 sm:px-4">
          <div className="flex bg-white border border-slate-200 border-b-0 px-2 sm:px-6 py-2 sm:py-4 items-center text-[8px] sm:text-[11px] font-black text-slate-400 uppercase tracking-widest gap-2 sm:gap-4 rounded-t-xl sm:rounded-t-2xl shadow-sm">
            <div className="hidden sm:block w-20 text-center">Number</div>
            <div className="flex-1 text-left">Card Name</div>
            <div className="hidden sm:block w-32 text-center">Preview</div>
            <div className="w-20 sm:w-40 text-left sm:text-center">Set</div>
            <div className="w-12 sm:w-20 text-center flex items-center justify-center gap-0.5 sm:gap-1 group/q">
              <span>Quality</span>
              <button 
                onClick={(e) => { e.stopPropagation(); setIsQualityModalOpen(true); }}
                title="View Quality Guide"
                className="hidden sm:block text-slate-300 hover:text-blue-500 transition-colors cursor-pointer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
            <div className="w-12 sm:w-24 text-right sm:text-center">Price</div>
            <div className="hidden sm:block w-16 text-center">Stock</div>
            <div className="w-10 sm:w-[120px] text-center">Purchase</div>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-2 sm:px-4 w-full flex-1">
        {fetchError && (
          <div className="mb-6 text-xs font-bold text-amber-600 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200 inline-block">
            {fetchError}
          </div>
        )}

        <div className="mt-0">
          {isLoading ? (
            <div className="bg-white rounded-b-2xl border border-slate-200 shadow-sm p-20 flex flex-col items-center justify-center gap-4">
              <div className="w-12 h-12 border-4 border-slate-100 border-t-red-500 rounded-full animate-spin"></div>
              <p className="text-slate-400 font-bold text-sm uppercase tracking-widest">Syncing with PokéVault...</p>
            </div>
          ) : filteredCards.length > 0 ? (
            <div className="bg-white rounded-b-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="divide-y divide-slate-100">
                {filteredCards.map(card => {
                  const cartItem = cart.find(item => item.card.id === card.id);
                  return (
                    <CardItem
                      key={card.id}
                      card={card}
                      onAddToCart={handleAddToCart}
                      onRemoveFromCart={handleRemoveFromCart}
                      onUpdateQuantity={handleUpdateQuantity}
                      cartQuantity={cartItem?.quantity || 0}
                      isInCart={!!cartItem}
                      disabled={false}
                    />
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="py-20 flex flex-col items-center justify-center text-center">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                 </svg>
              </div>
              <h3 className="text-lg font-bold text-slate-800">No cards found</h3>
              <p className="text-slate-500">Try adjusting your filters.</p>
            </div>
          )}
        </div>
      </main>

      {isCartOpen && <Cart items={cart} onRemove={handleRemoveFromCart} onUpdateQuantity={handleUpdateQuantity} onCheckout={handleCheckout} onClose={() => setIsCartOpen(false)} />}
      {isSubscribeOpen && <SubscribeModal onClose={() => setIsSubscribeOpen(false)} />}
      {isQualityModalOpen && <QualityInfoModal content={qualityInfo} onClose={() => setIsQualityModalOpen(false)} />}
      
      {cart.length > 0 && !isCartOpen && (
        <div className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-3rem)] max-w-sm z-[60]">
           <button onClick={() => setIsCartOpen(true)} className="w-full bg-slate-900 text-white p-4 rounded-2xl flex items-center justify-between shadow-xl">
             <span className="font-bold">Review Order (${currentCartTotal})</span>
             <div className="flex items-center gap-2">
               <span className="text-sm opacity-60">{cart.length} items</span>
               <div className="w-6 h-6 bg-red-500 rounded-lg flex items-center justify-center">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
               </div>
             </div>
           </button>
        </div>
      )}

      <footer className="mt-20 py-10 border-t border-slate-200 shrink-0">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-slate-400 text-sm font-medium">Kenan's PokéVault Marketplace &copy; 2024</p>
        </div>
      </footer>
    </div>
  );
};

export default App;