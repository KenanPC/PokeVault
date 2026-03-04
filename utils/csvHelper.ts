import { PokemonCard, CartItem } from '../types';

export const parseCardsCSV = (csv: string): PokemonCard[] => {
  const lines = csv.trim().split('\n');
  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map(h => h.trim());
  
  // Dynamic mapping based on header names
  const idx = {
    cardNumber: headers.indexOf('Card #'),
    setNumber: headers.indexOf('Set #'),
    setName: headers.indexOf('Set Name'),
    cardName: headers.indexOf('Card Name'),
    holo: headers.indexOf('Holo'),
    quality: headers.indexOf('Quality'),
    quantity: headers.indexOf('Quantity'),
    cost: headers.findIndex(h => h.toLowerCase() === 'cost' || h.toLowerCase() === 'price'),
    firstEd: headers.findIndex(h => h === '1st Ed.' || h === '1st Edition'),
    frontImg: headers.findIndex(h => h.toLowerCase().includes('front image')),
    backImg: headers.findIndex(h => h.toLowerCase().includes('back image'))
  };

  return lines.slice(1).map((line, lineIndex) => {
    const values = line.split(',').map(v => v.trim());
    
    // Clean cost value (remove $ or commas)
    const costStr = values[idx.cost]?.replace(/[$,]/g, '') || '';
    const cost = costStr === '' ? null : parseFloat(costStr);
    const finalCost = isNaN(cost as number) ? null : cost;

    return {
      id: `card-${lineIndex}-${values[idx.cardName] || 'unknown'}`,
      cardNumber: values[idx.cardNumber] || '',
      setNumber: values[idx.setNumber] || '',
      setName: values[idx.setName] || '',
      cardName: values[idx.cardName] || '',
      isHolo: values[idx.holo]?.toUpperCase() === 'TRUE',
      quality: values[idx.quality] || '',
      quantity: parseInt(values[idx.quantity], 10) || 0,
      cost: finalCost,
      isFirstEdition: values[idx.firstEd]?.toUpperCase() === 'TRUE',
      frontImage: idx.frontImg !== -1 ? values[idx.frontImg] || null : null,
      backImage: idx.backImg !== -1 ? values[idx.backImg] || null : null,
    };
  });
};

export const generateOrderCSV = (items: CartItem[]): string => {
  const headers = "Card #,Set #,Set Name,Card Name,Holo,1st Ed.,Quality,Price (ea),Quantity Requested,Line Total";
  const rows = items.map(item => {
    const { card, quantity } = item;
    const priceDisplay = card.cost !== null ? card.cost.toFixed(2) : 'N/A';
    const totalDisplay = card.cost !== null ? (card.cost * quantity).toFixed(2) : 'N/A';
    
    return `${card.cardNumber},${card.setNumber},${card.setName},${card.cardName},${card.isHolo ? 'TRUE' : 'FALSE'},${card.isFirstEdition ? 'TRUE' : 'FALSE'},${card.quality},${priceDisplay},${quantity},${totalDisplay}`;
  });

  const hasMissingPrices = items.some(i => i.card.cost === null);
  const grandTotal = items.reduce((sum, item) => sum + (item.card.cost !== null ? item.card.cost * item.quantity : 0), 0).toFixed(2);
  const totalLabel = hasMissingPrices ? `TOTAL (Est. + N/A)` : 'TOTAL';
  const footer = `\n,,,,,,,,${totalLabel},${hasMissingPrices ? 'Inquiry Required' : '$' + grandTotal}`;
  
  return [headers, ...rows].join('\n') + footer;
};

export const downloadCSV = (content: string, fileName: string): void => {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', fileName);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};