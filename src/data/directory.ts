export type ServiceCategory = 'chefs' | 'events-party' | 'dentists';

export interface LocalPro {
  id: string;
  name: string;
  category: ServiceCategory;
  specialty: string;
  barangay: string;
  priceLabel: string;
  phone: string;
  fbUrl?: string;
  igUrl?: string;
  verified: boolean;
  lat?: number;
  lng?: number;
}


export const LOCAL_PROS: LocalPro[] = [
  {
    id: 'pro-1',
    name: "Chef Roman's Fiesta & Catering",
    category: 'chefs',
    specialty: 'Private Chef & Catering',
    barangay: 'Ibabang Dupay, Lucena City',
    priceLabel: 'From ₱4,500',
    phone: '09171234567',
    fbUrl: 'https://facebook.com',
    verified: true,
  },
  {
    id: 'pro-2',
    name: 'Quezon Moments Photography',
    category: 'events-party',
    specialty: 'Photographer & Video',
    barangay: 'Gulang-Gulang, Lucena City',
    priceLabel: 'Packages from ₱8,000',
    phone: '09181234567',
    fbUrl: 'https://facebook.com',
    verified: true,
  },
  {
    id: 'pro-3',
    name: 'Lucena Party Needs & Event Styling',
    category: 'events-party',
    specialty: 'Party Needs & Organizer',
    barangay: 'Isabang, Lucena City',
    priceLabel: 'From ₱2,500',
    phone: '09191234567',
    verified: true,
  },

];

export const EMERGENCY_HOTLINES = [

  {
    name: 'Lucena City CDRRMO (Rescue / Command Center)',
    number: '0970-128-5078 / (042) 731-6009',
  },
  {
    name: 'Lucena City Police Station (PNP)',
    number: '0997-065-8944 / (042) 373-7294',
  },
  {
    name: 'Lucena City Fire Station (BFP)',
    number: '0999-675-6455 / (042) 797-2320',
  },
  {
    name: 'Quezon Medical Center (QPHN-QMC)',
    number: '(042) 717-6323',
  },
  {
    name: 'Quezon Provincial DRRMO (PDRRMO)',
    number: '0946-274-8706 / (042) 710-3933',
  },
];

