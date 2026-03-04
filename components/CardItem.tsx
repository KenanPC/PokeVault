import React, { useState } from 'react';
import { PokemonCard } from '../types';
import ImageMagnifier from './ImageMagnifier';

interface CardItemProps {
  card: PokemonCard;
  onAddToCart: (card: PokemonCard) => void;
  onRemoveFromCart: (cardId: string) => void;
  onUpdateQuantity: (cardId: string, delta: number) => void;
  cartQuantity: number;
  isInCart: boolean;
  disabled: boolean;
}

const NEO_GENESIS_LOGO = "https://archives.bulbagarden.net/media/upload/thumb/7/75/SetSymbolNeo_Genesis.png/80px-SetSymbolNeo_Genesis.png";
const NEO_DISCOVERY_LOGO = "https://archives.bulbagarden.net/media/upload/thumb/f/f8/SetSymbolNeo_Discovery.png/80px-SetSymbolNeo_Discovery.png";
const JUNGLE_LOGO = "https://archives.bulbagarden.net/media/upload/thumb/2/2f/SetSymbolJungle.png/80px-SetSymbolJungle.png";
const FIRST_EDITION_LOGO = "https://archives.bulbagarden.net/media/upload/thumb/0/0b/1st_edition_English.png/600px-1st_edition_English.png";

const CardItem: React.FC<CardItemProps> = ({ 
  card, 
  onAddToCart, 
  onRemoveFromCart, 
  onUpdateQuantity,
  cartQuantity,
  isInCart, 
  disabled 
}) => {
  const [previewImg, setPreviewImg] = useState<{ src: string, alt: string } | null>(null);

  const isNeoGenesis = card.setName.toLowerCase().includes('neo genesis');
  const isNeoDiscovery = card.setName.toLowerCase().includes('neo discovery');
  const isJungle = card.setName.toLowerCase().includes('jungle');

  const getQualityColor = (quality: string) => {
    const q = quality.toLowerCase().trim();
    if (q === 'great') return 'text-green-800';
    if (q === 'good') return 'text-green-500';
    if (q === 'poor') return 'text-orange-500';
    return 'text-slate-600';
  };

  const SetNameWithLogo = ({ className }: { className?: string }) => {
    let logoSrc = null;
    let logoAlt = "";
    
    if (isNeoGenesis) {
      logoSrc = NEO_GENESIS_LOGO;
      logoAlt = "Neo Genesis";
    } else if (isNeoDiscovery) {
      logoSrc = NEO_DISCOVERY_LOGO;
      logoAlt = "Neo Discovery";
    } else if (isJungle) {
      logoSrc = JUNGLE_LOGO;
      logoAlt = "Jungle";
    }

    return (
      <div className={`flex items-center gap-1 sm:gap-1.5 ${className}`}>
        {logoSrc && (
          <img 
            src={logoSrc} 
            alt={logoAlt} 
            className="w-3 h-3 sm:w-4 sm:h-4 object-contain shrink-0"
          />
        )}
        <span className="truncate">{card.setName}</span>
      </div>
    );
  };

  const costDisplay = card.cost !== null ? `$${card.cost.toFixed(2)}` : 'N/A';

  const handleDecrement = () => {
    if (cartQuantity > 1) {
      onUpdateQuantity(card.id, -1);
    } else {
      onRemoveFromCart(card.id);
    }
  };

  const handleIncrement = () => {
    if (cartQuantity < card.quantity) {
      onUpdateQuantity(card.id, 1);
    }
  };

  const Thumbnail = ({ src, side }: { src: string | null, side: 'Front' | 'Back' }) => {
    if (!src) return null;
    return (
      <button 
        onClick={() => setPreviewImg({ src, alt: `${card.cardName} (${side})` })}
        className="w-5 h-7.5 sm:w-8 sm:h-12 rounded border border-slate-200 overflow-hidden shadow-sm hover:ring-2 hover:ring-red-400 transition-all bg-slate-50 shrink-0"
      >
        <img src={src} alt={`${card.cardName} ${side}`} className="w-full h-full object-cover" />
      </button>
    );
  };

  return (
    <>
      <div className="bg-white hover:bg-slate-50 transition-colors duration-150 border-b border-slate-100 last:border-0 px-2 sm:px-6 py-1.5 sm:py-4 flex flex-row items-center gap-2 sm:gap-4 group">
        {/* 1. Number Column (Desktop only) */}
        <div className="hidden sm:block w-20 text-center">
          <span className="text-xs text-slate-400 font-medium whitespace-nowrap">
            <span className="font-bold text-slate-800">#{card.cardNumber}</span>
          </span>
        </div>

        {/* 2. Card Name Column */}
        <div className="flex-1 min-w-0 flex flex-col justify-center">
          <div className="flex items-center gap-1 sm:gap-2">
            <h3 className="font-bold text-slate-900 text-[11px] sm:text-base leading-tight truncate">
              {card.cardName}
            </h3>
            <span className="sm:hidden text-slate-400 text-[9px] font-medium shrink-0">
              #{card.cardNumber}
            </span>
            <div className="flex items-center gap-0.5 shrink-0">
              {card.isFirstEdition && (
                <img 
                  src={FIRST_EDITION_LOGO} 
                  alt="1st Edition" 
                  className="h-2.5 sm:h-4 w-auto object-contain"
                  title="First Edition"
                />
              )}
              {card.isHolo && (
                <span className="bg-yellow-400 text-[6px] sm:text-[9px] font-black px-0.5 sm:px-1.5 py-0.5 rounded text-yellow-900 shadow-sm uppercase tracking-tighter">
                  H
                </span>
              )}
            </div>
          </div>
        </div>

        {/* 3. Image Previews (Desktop only) */}
        <div className="hidden sm:flex items-center justify-center gap-1.5 w-32 shrink-0">
          <Thumbnail src={card.frontImage} side="Front" />
          <Thumbnail src={card.backImage} side="Back" />
          {(!card.frontImage && !card.backImage) && (
            <span className="text-[10px] text-slate-300 italic uppercase tracking-widest font-bold">None</span>
          )}
        </div>

        {/* 4. Set Name Column */}
        <div className="w-20 sm:w-40 shrink-0">
          <SetNameWithLogo className="text-[9px] sm:text-xs text-slate-500 font-medium justify-start sm:justify-center" />
        </div>

        {/* 5. Quality Column */}
        <div className="w-12 sm:w-20 text-center shrink-0">
          <span className={`text-[9px] sm:text-xs font-bold ${getQualityColor(card.quality)}`}>
            {card.quality}
          </span>
        </div>

        {/* 6. Cost Column */}
        <div className="w-12 sm:w-24 text-right sm:text-center shrink-0">
          <span className={`text-[11px] sm:text-sm font-black ${card.cost !== null ? 'text-slate-900' : 'text-slate-300 italic text-[8px] sm:text-[10px]'}`}>
            {costDisplay}
          </span>
        </div>
        
        {/* 7. Stock Column (Desktop only) */}
        <div className="hidden sm:block w-16 text-center">
          <span className={`text-xs font-bold ${card.quantity === 0 ? 'text-red-400' : 'text-slate-700'}`}>
            {card.quantity}
          </span>
        </div>

        {/* 8. Action Column */}
        <div className="w-10 sm:w-[120px] flex justify-end sm:block shrink-0">
          {isInCart ? (
            <div className="flex items-center justify-between border border-slate-200 bg-white rounded-lg overflow-hidden h-[26px] sm:h-[34px] w-10 sm:w-full shadow-sm">
              <button 
                onClick={handleDecrement}
                disabled={disabled}
                className="w-3 sm:w-10 flex items-center justify-center hover:bg-slate-50 text-slate-600 transition-colors"
                title={cartQuantity === 1 ? "Remove from cart" : "Decrease quantity"}
              >
                {cartQuantity === 1 ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-2 w-2 sm:h-3.5 sm:w-3.5 text-slate-400 hover:text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                ) : (
                  <span className="font-bold text-[10px] sm:text-lg leading-none">-</span>
                )}
              </button>
              <span className="flex-1 text-center text-[9px] sm:text-xs font-black text-slate-900 border-x border-slate-100">
                {cartQuantity}
              </span>
              <button 
                onClick={handleIncrement}
                disabled={disabled || cartQuantity >= card.quantity}
                className="w-3 sm:w-10 flex items-center justify-center hover:bg-slate-50 text-slate-600 transition-colors disabled:opacity-20"
                title={cartQuantity >= card.quantity ? "Stock limit reached" : "Increase quantity"}
              >
                <span className="font-bold text-[10px] sm:text-lg leading-none">+</span>
              </button>
            </div>
          ) : (
            <button
              onClick={() => onAddToCart(card)}
              disabled={disabled || card.quantity === 0}
              className={`w-10 sm:w-full h-[26px] sm:h-[34px] flex items-center justify-center rounded-lg font-bold text-[11px] sm:text-xs transition-all duration-200 shadow-sm ${
                card.quantity === 0
                  ? 'bg-slate-50 text-slate-300 cursor-not-allowed border border-slate-200'
                  : 'bg-red-500 text-white hover:bg-red-600 active:scale-[0.98]'
              }`}
            >
              {card.quantity === 0 ? (
                <span className="text-[8px] sm:text-xs">Sold</span>
              ) : (
                <span className="sm:hidden text-base">+</span>
              )}
              <span className="hidden sm:inline">Add</span>
            </button>
          )}
        </div>
      </div>

      {previewImg && (
        <ImageMagnifier 
          src={previewImg.src} 
          alt={previewImg.alt} 
          onClose={() => setPreviewImg(null)} 
        />
      )}
    </>
  );
};

export default CardItem;