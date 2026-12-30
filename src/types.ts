/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type SearchTab = 'flights' | 'hotels' | 'tours' | 'packages';

export interface Destination {
  id: string;
  name: string;
  location: string;
  price: number;
  tag: 'Bestseller' | 'Popular' | 'Trending';
  imageUrl: string;
  description: string;
  duration: string;
  rating: number;
  reviews: number;
  highlights: string[];
}

export interface Booking {
  id: string;
  destinationName: string;
  location: string;
  type: SearchTab;
  date: string;
  quantity: number;
  travelers: string;
  price: number;
  status: 'Confirmed' | 'Pending';
  createdAt: string;
}

export interface SearchResult {
  id: string;
  type: SearchTab;
  title: string;
  subtitle: string;
  price: number;
  rating: number;
  duration?: string;
  provider?: string;
  image?: string;
}
