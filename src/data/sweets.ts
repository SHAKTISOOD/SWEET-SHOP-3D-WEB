export type WeightGrams = 250 | 500 | 1000 | 2000;

export interface SweetItem {
  id: string;
  name: string;
  hindiName: string;
  description: string;
  pricePerKg: number;
  trayIndex: number; // 0-4 for main counter trays, -1 for live kadhai special
  trayX: number;
  accentColor: string;
  tagNote: string;
}

export const WEIGHT_OPTIONS: { grams: WeightGrams; label: string; shortLabel: string }[] = [
  { grams: 250, label: '250g', shortLabel: '250g' },
  { grams: 500, label: '500g', shortLabel: '500g' },
  { grams: 1000, label: '1 kg', shortLabel: '1 kg' },
  { grams: 2000, label: '2 kg', shortLabel: '2 kg' },
];

export const SHOWCASE_SWEETS: SweetItem[] = [
  {
    id: 'motichoor-laddoo',
    name: 'Motichoor Laddoo',
    hindiName: 'मोतीचूर लड्डू',
    description: 'Fine saffron-infused boondi pearls bound in desi ghee with melon seeds and cardamom.',
    pricePerKg: 640,
    trayIndex: 0,
    trayX: -1.02,
    accentColor: '#F26E16',
    tagNote: 'Desi Ghee · Kesar',
  },
  {
    id: 'kaju-katli',
    name: 'Kaju Katli',
    hindiName: 'काजू कतली',
    description: 'Silky Goan cashew fudge rolled thin, diamond-cut, and finished with pure edible silver varq.',
    pricePerKg: 1280,
    trayIndex: 1,
    trayX: -0.16,
    accentColor: '#E8E3D9',
    tagNote: 'Pure Silver Varq',
  },
  {
    id: 'besan-barfi',
    name: 'Besan Barfi',
    hindiName: 'बेसन बर्फी',
    description: 'Slow-roasted coarse gram flour cooked in clarified butter, topped with green pistachio slivers.',
    pricePerKg: 680,
    trayIndex: 2,
    trayX: 0.70,
    accentColor: '#D99426',
    tagNote: 'Roasted Pistachio',
  },
  {
    id: 'gulab-jamun',
    name: 'Gulab Jamun',
    hindiName: 'गुलाब जामुन',
    description: 'Melt-in-mouth khoya dumplings fried to deep caramel and steeped in warm rose-cardamom syrup.',
    pricePerKg: 520,
    trayIndex: 3,
    trayX: 1.56,
    accentColor: '#6D2C11',
    tagNote: 'Warm Rose Chashni',
  },
  {
    id: 'kalakand',
    name: 'Kalakand',
    hindiName: 'कलाकंद',
    description: 'Soft, granular slow-reduced milk cake delicately perfumed with green elaichi and saffron.',
    pricePerKg: 760,
    trayIndex: 4,
    trayX: 2.42,
    accentColor: '#F5E9D0',
    tagNote: 'Fresh Morning Milk',
  },
];

export const JALEBI_ITEM: SweetItem = {
  id: 'garam-jalebi',
  name: 'Garam Jalebi',
  hindiName: 'गरम जलेबी',
  description: 'Crisp hand-piped kesar spirals fried fresh in pure ghee and dipped straight into hot chashni.',
  pricePerKg: 480, // 250g = ₹120
  trayIndex: -1,
  trayX: -3.55,
  accentColor: '#FF7B14',
  tagNote: 'Live Kadhai Batch',
};

export const ALL_SWEETS: SweetItem[] = [...SHOWCASE_SWEETS, JALEBI_ITEM];

export interface UpperShelfSweet {
  hindiName: string;
  priceLabel: string;
  trayX: number;
  color: string;
  shape: 'disc' | 'cube' | 'oval' | 'spiral';
}

export const UPPER_SHELF_SWEETS: UpperShelfSweet[] = [
  { hindiName: 'केसर पेड़ा', priceLabel: '₹840/kg', trayX: -1.02, color: '#E8A838', shape: 'disc' },
  { hindiName: 'नारियल बर्फी', priceLabel: '₹620/kg', trayX: -0.16, color: '#F4F1EA', shape: 'cube' },
  { hindiName: 'चमचम', priceLabel: '₹720/kg', trayX: 0.70, color: '#E8A2B0', shape: 'oval' },
  { hindiName: 'रसमलाई', priceLabel: '₹900/kg', trayX: 1.56, color: '#F7DF9C', shape: 'disc' },
  { hindiName: 'इमरती', priceLabel: '₹580/kg', trayX: 2.42, color: '#EA5814', shape: 'spiral' },
];

export const RATE_BOARD_ITEMS: { hindi: string; price: string }[] = [
  { hindi: 'मोतीचूर लड्डू', price: '₹640' },
  { hindi: 'काजू कतली', price: '₹1,280' },
  { hindi: 'बेसन बर्फी', price: '₹680' },
  { hindi: 'गुलाब जामुन', price: '₹520' },
  { hindi: 'कलाकंद', price: '₹760' },
  { hindi: 'देसी घी जलेबी', price: '₹480' },
  { hindi: 'केसर पेड़ा', price: '₹840' },
  { hindi: 'रसमलाई', price: '₹900' },
];

export const SHOP_INFO = {
  brandName: 'SWEET SHOP',
  monogram: 'SS',
  subtitle: 'MITHAI & NAMKEEN',
  established: '1965',
  addressLine1: 'Shop No. 14, Johari Bazaar',
  addressLine2: 'Main Market, Heritage Chowk',
  hours: '7:00 AM – 10:30 PM · Daily',
  phone: '+91 141 256 1965',
  upiId: 'sweetshop1965@upi',
  coordinates: '26.9182° N, 75.8266° E',
};
