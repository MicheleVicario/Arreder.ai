export type Language = 'IT' | 'EN';
export type Theme = 'light' | 'dark' | 'deepBlue';
export type AppPhase = 'landing' | 'app';

export interface ShoppingItem {
  name: string;
  description: string;
  estimatedPrice: string;
  simulatedLink: string;
}

export interface DesignResult {
  generatedImage: string;
  designStyle: string;
  shoppingList: ShoppingItem[];
}

export interface UserPreferences {
  email: string;
  marketingConsent: boolean;
}

export interface DesignRequest {
  description: string;
  roomType: string;
  budget: string;
  dimensions?: string;
  image?: string;
}

export interface ChatStateProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  triggerHelp: number;
}