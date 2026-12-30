/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Destination, SearchResult } from './types';

export const popularDestinations: Destination[] = [
  {
    id: 'dest-thailand',
    name: 'Thailand',
    location: 'Phuket',
    price: 699,
    tag: 'Bestseller',
    imageUrl: 'https://images.unsplash.com/photo-1528181304800-2f170249e240?w=800&auto=format&fit=crop&q=80',
    description: 'Experience the ultimate tropical paradise in Phuket, Thailand. Relax on spectacular white sandy beaches, explore scenic limestone karst cliffs rising majestically from clear emerald waters, and enjoy vibrant local markets and delicious authentic cuisine.',
    duration: '6 Days / 5 Nights',
    rating: 4.8,
    reviews: 1240,
    highlights: ['Roundtrip Flights Included', '4-Star Beachfront Resort', 'Islands Speedboat Tour', 'Daily Breakfast Buffet', 'Engaging Local Guide']
  },
  {
    id: 'dest-france',
    name: 'France',
    location: 'Paris',
    price: 799,
    tag: 'Popular',
    imageUrl: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&auto=format&fit=crop&q=80',
    description: 'Immerse yourself in the world capital of romance, art, and high fashion. Paris welcomes you with its historical boulevards, world-renowned museums, breathtaking views from the Eiffel Tower, and incredible French culinary secrets.',
    duration: '5 Days / 4 Nights',
    rating: 4.9,
    reviews: 980,
    highlights: ['Central Boutique Hotel Stay', 'Louvre Museum Priority Entry', 'Eiffel Tower Access at Sunset', 'Romantic Seine River Cruise', 'Fresh Croissants Baking Class']
  },
  {
    id: 'dest-bali',
    name: 'Bali, Indonesia',
    location: 'Ubud',
    price: 599,
    tag: 'Trending',
    imageUrl: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&auto=format&fit=crop&q=80',
    description: 'Escape to Ubud, the spiritual and cultural heart of Bali. Surrounded by cascading green rice terraces, sacred tropical forests, and ornate ancient temples on scenic lakes, it is the perfect sanctuary to rejuvenate body and soul.',
    duration: '7 Days / 6 Nights',
    rating: 4.7,
    reviews: 1510,
    highlights: ['Luxury Private Villa & Pool', 'Sacred Monkey Forest Safari', 'Traditional Herbal Spa Massage', 'Tegallalang Rice Terrace Swing', 'Yoga & Wellness Session']
  },
  {
    id: 'dest-dubai',
    name: 'Dubai, UAE',
    location: 'Dubai',
    price: 899,
    tag: 'Bestseller',
    imageUrl: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&auto=format&fit=crop&q=80',
    description: 'Uncover the dazzling crown jewel of the Middle East. Dubai blends futuristic architecture with rich desert traditions, offering luxurious shopping, sandboarding over massive dunes, and stunning vistas from structural landmarks.',
    duration: '5 Days / 4 Nights',
    rating: 4.9,
    reviews: 860,
    highlights: ['5-Star Luxury Resort Stay', 'Burj Khalifa Observation Deck', 'Desert Dunes 4x4 Jeep Safari', 'Mega Mall Shopping Voucher', 'Fountain Show Dinner Cruise']
  }
];

export const searchResultsMock: SearchResult[] = [
  // Flights
  {
    id: 'flight-1',
    type: 'flights',
    title: 'Qatar Airways QR-702',
    subtitle: 'NYC (JFK) to Phuket (HKT) • 1 Stop',
    price: 1120,
    rating: 4.8,
    duration: '18h 45m',
    provider: 'Qatar Airways',
    image: '✈'
  },
  {
    id: 'flight-2',
    type: 'flights',
    title: 'Air France AF-007',
    subtitle: 'NYC (JFK) to Paris (CDG) • Non-stop',
    price: 640,
    rating: 4.7,
    duration: '7h 25m',
    provider: 'Air France',
    image: '✈'
  },
  {
    id: 'flight-3',
    type: 'flights',
    title: 'Singapore Airlines SQ-21',
    subtitle: 'NYC (JFK) to Bali (DPS) • 1 Stop',
    price: 1250,
    rating: 4.9,
    duration: '21h 10m',
    provider: 'Singapore Airlines',
    image: '✈'
  },
  {
    id: 'flight-4',
    type: 'flights',
    title: 'Emirates EK-202',
    subtitle: 'NYC (JFK) to Dubai (DXB) • Non-stop',
    price: 950,
    rating: 4.9,
    duration: '12h 40m',
    provider: 'Emirates',
    image: '✈'
  },

  // Hotels
  {
    id: 'hotel-1',
    type: 'hotels',
    title: 'Ubud Hanging Gardens Eco-Resort',
    subtitle: 'Bali, Indonesia • Free Breakfast & Spa',
    price: 245,
    rating: 4.9,
    duration: 'per night',
    provider: '5-Star Luxury',
    image: '🏨'
  },
  {
    id: 'hotel-2',
    type: 'hotels',
    title: 'The Ritz-Carlton Waterfront Paris',
    subtitle: 'Paris, France • Near Seine River & cafes',
    price: 380,
    rating: 4.9,
    duration: 'per night',
    provider: 'Palace Collection',
    image: '🏨'
  },
  {
    id: 'hotel-3',
    type: 'hotels',
    title: 'Phuket Sunset Marina Lodge',
    subtitle: 'Phuket, Thailand • Waterfront view, infinity pool',
    price: 120,
    rating: 4.6,
    duration: 'per night',
    provider: '4-Star Beachfront',
    image: '🏨'
  },
  {
    id: 'hotel-4',
    type: 'hotels',
    title: 'Burj El Arab Crystal suites',
    subtitle: 'Dubai, UAE • Private beach, luxury butler service',
    price: 520,
    rating: 5.0,
    duration: 'per night',
    provider: '7-Star Premium',
    image: '🏨'
  },

  // Tours
  {
    id: 'tour-1',
    type: 'tours',
    title: 'Phi Phi Islands VIP Speedboat Tour',
    subtitle: 'Phuket, Thailand • Lunch & snorkeling gear included',
    price: 85,
    rating: 4.8,
    duration: 'Full Day (8h)',
    provider: 'Zoravia Selected',
    image: '🎟'
  },
  {
    id: 'tour-2',
    type: 'tours',
    title: 'Louvre Museum Guided Tour & Seine Sunset Cruise',
    subtitle: 'Paris, France • Skip-the-line ticket included',
    price: 110,
    rating: 4.9,
    duration: '5 Hours',
    provider: 'Local Historian Group',
    image: '🎟'
  },
  {
    id: 'tour-3',
    type: 'tours',
    title: 'Mount Batur Sunrise Volcano Trekking',
    subtitle: 'Bali, Indonesia • Hotel pickup & warm breakfast',
    price: 60,
    rating: 4.7,
    duration: '7 Hours',
    provider: 'Bali Native Guides',
    image: '🎟'
  },

  // Packages
  {
    id: 'pack-1',
    type: 'packages',
    title: 'Ultimate 6-Day Phuket Island Escape',
    subtitle: 'Includes 4-star resort + group tours + daily buffet',
    price: 699,
    rating: 4.8,
    duration: '6 Days',
    provider: 'Zoravia Exclusives',
    image: '📦'
  },
  {
    id: 'pack-2',
    type: 'packages',
    title: 'Romantic 5-Day Paris Escapade',
    subtitle: 'Central hotel staying + Eiffel ticket + River Dinner',
    price: 799,
    rating: 4.9,
    duration: '5 Days',
    provider: 'Zoravia Romance',
    image: '📦'
  }
];
