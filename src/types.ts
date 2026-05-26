/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  price: number;
  imageUrl: string;
  category: 'traditional' | 'knefeh' | 'gifts' | 'maamoul' | 'all';
  tag?: string;
  isBestSeller?: boolean;
  isChefSpecial?: boolean;
  ingredients?: string[];
  allergens?: string[];
  pairsWithIds?: string[];
}

export interface PairProduct {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedOption?: string; // e.g. "Gift Box", "Standard Box"
}

export interface Boutique {
  id: string;
  name: string;
  address: string;
  phone: string;
  hours: string;
  image: string;
  lat: number;
  lng: number;
}

export type ActiveScreen = 'home' | 'menu' | 'locations' | 'profile' | 'detail' | 'heritage' | 'api' | 'owner';
