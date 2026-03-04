export interface PokemonCard {
  id: string; // Generated unique ID
  cardNumber: string;
  setNumber: string;
  setName: string;
  cardName: string;
  isHolo: boolean;
  isFirstEdition: boolean;
  quality: string;
  quantity: number;
  cost: number | null;
  frontImage: string | null;
  backImage: string | null;
}

export interface CartItem {
  card: PokemonCard;
  quantity: number;
}

export interface FilterState {
  search: string;
  setName: string;
  quality: string;
  onlyHolo: boolean;
  onlyFirstEdition: boolean;
}