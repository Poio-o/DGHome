export type CurrencyType = 'FREE' | 'PREMIUM';

export interface BundleItemEntry {
  itemId: string;
  quantity: number;
  name?: string;
}

export interface ShopItem {
  itemId: string;
  name: string;
  category: string;
  description: string;
  iconUrl: string;
  isStackable: boolean;
  maxStack: number;
  usablePlatform: string;
  price: number;
  currencyType: CurrencyType;
  bundleItems: BundleItemEntry[] | null;
}

export interface UserBalance {
  freeCurrency: number;
  premiumCurrency: number;
}

export interface BuyItemRequest {
  itemId: string;
  quantity: number;
}

export interface GrantedInventoryItem {
  itemId: string;
  quantityAdded: number;
  newTotalQuantity: number;
}

export interface BuyItemResponse {
  purchasedItemId: string;
  quantity: number;
  currencyType: CurrencyType;
  totalCost: number;
  balance: UserBalance;
  grantedItems: GrantedInventoryItem[];
}
