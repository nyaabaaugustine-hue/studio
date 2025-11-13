

export type Property = {
  id: string;
  name: string;
  address: string;
  rent: number;
  bedrooms: number;
  bathrooms: number;
  imageUrl: string;
  imageHint: string;
  tenantId?: string;
  landlordId: string;
};

export type Tenant = {
  id: string;
  name: string;
  email: string;
  propertyId: string;
  status: 'active' | 'pending' | 'vacated';
  rentDueDate: string;
  avatarUrl: string;
  avatarHint: string;
  landlordId: string;
  role: 'Tenant';
  username: string;
};

export type Landlord = {
    id: string;
    name: string;
    email: string;
    avatarUrl: string;
    avatarHint: string;
    role: 'Landlord';
    username: string;
}

export type Admin = {
    id: string;
    name: string;
    email: string;
    avatarUrl: string;
    avatarHint: string;
    role: 'Admin';
    username: string;
}

export type User = Tenant | Landlord | Admin;

export type Payment = {
  id: string;
  tenantId: string;
  amount: number;
  date: string;
  status: 'paid' | 'due' | 'overdue';
  paymentMethod: 'Bank Transfer' | 'Paypal' | 'Mobile Money';
};

export type MaintenanceRequest = {
  id: string;
  propertyId: string;
  tenantId: string;
  issue: string;
  description: string;
  dateReported: string;
  updatedAt: string;
  status: 'pending' | 'in-progress' | 'resolved';
  resolution?: string;
};

export type Message = {
    id: string;
    senderId: string;
    receiverId: string;
    text: string;
    timestamp: string;
    read: boolean;
};

export type Complaint = {
  id: string;
  submittedById: string; // tenantId or landlordId
  propertyId: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'resolved';
  createdAt: string;
  updatedAt: string;
  resolution?: string;
};

export const admin: Admin = {
    id: 'admin',
    name: 'Admin User',
    email: 'admin@rentease.com',
    avatarUrl: 'https://picsum.photos/seed/admin/100/100',
    avatarHint: 'system administrator',
    role: 'Admin',
    username: 'admin',
}

export const landlords: Landlord[] = [
    {
        id: 'landlord1',
        name: 'Landlord A',
        email: 'landlord.a@rentease.com',
        avatarUrl: 'https://picsum.photos/seed/landlord1/100/100',
        avatarHint: 'professional man',
        role: 'Landlord',
        username: 'landlord_a'
    },
    {
        id: 'landlord2',
        name: 'Landlord B',
        email: 'landlord.b@rentease.com',
        avatarUrl: 'https://picsum.photos/seed/landlord2/100/100',
        avatarHint: 'professional woman',
        role: 'Landlord',
        username: 'landlord_b'
    }
];

export const properties: Property[] = [
  { id: 'p1', name: 'Sunnyvale Apartment', address: '123 Maple St, Springfield', rent: 1200, bedrooms: 2, bathrooms: 1, imageUrl: 'https://picsum.photos/seed/prop1/800/600', imageHint: "modern apartment", tenantId: 't1', landlordId: 'landlord1' },
  { id: 'p2', name: 'Oak Residence', address: '456 Oak Ave, Shelbyville', rent: 1550, bedrooms: 3, bathrooms: 2, imageUrl: 'https://picsum.photos/seed/prop2/800/600', imageHint: "suburban house", tenantId: 't2', landlordId: 'landlord1' },
  { id: 'p3', name: 'Downtown Loft', address: '789 Pine Ln, Capital City', rent: 950, bedrooms: 1, bathrooms: 1, imageUrl: 'https://picsum.photos/seed/prop3/800/600', imageHint: "studio loft", tenantId: 't3', landlordId: 'landlord2' },
  { id: 'p4', name: 'Elm Street Home', address: '101 Elm Ct, Ogdenville', rent: 2100, bedrooms: 4, bathrooms: 2.5, imageUrl: 'https://picsum.photos/seed/prop4/800/600', imageHint: "family home", landlordId: 'landlord2' },
];

export const tenants: Tenant[] = [
  { id: 't1', name: 'John Doe', email: 'john.doe@email.com', propertyId: 'p1', status: 'active', rentDueDate: '2024-07-01', avatarUrl: 'https://picsum.photos/seed/tenant1/100/100', avatarHint: "man portrait", landlordId: 'landlord1', role: 'Tenant', username: 'john_doe' },
  { id: 't2', name: 'Jane Smith', email: 'jane.smith@email.com', propertyId: 'p2', status: 'active', rentDueDate: '2024-07-01', avatarUrl: 'https://picsum.photos/seed/tenant2/100/100', avatarHint: "woman portrait", landlordId: 'landlord1', role: 'Tenant', username: 'jane_smith' },
  { id: 't3', name: 'Mike Johnson', email: 'mike.j@email.com', propertyId: 'p3', status: 'pending', rentDueDate: '2024-07-05', avatarUrl: 'https://picsum.photos/seed/tenant3/100/100', avatarHint: "man profile", landlordId: 'landlord2', role: 'Tenant', username: 'mike_j' },
  { id: 't4', name: 'Emily Davis', email: 'emily.d@email.com', propertyId: 'p4', status: 'active', rentDueDate: '2024-07-01', avatarUrl: 'https://picsum.photos/seed/tenant4/100/100', avatarHint: "woman profile", landlordId: 'landlord2', role: 'Tenant', username: 'emily_d' },
];

export const allUsers: User[] = [admin, ...landlords, ...tenants];

export const payments: Payment[] = [
  { id: 'pay1', tenantId: 't1', amount: 1200, date: '2024-06-01', status: 'paid', paymentMethod: 'Bank Transfer' },
  { id: 'pay2', tenantId: 't2', amount: 1550, date: '2024-06-01', status: 'paid', paymentMethod: 'Paypal' },
  { id: 'pay3', tenantId: 't1', amount: 1200, date: '2024-07-01', status: 'due', paymentMethod: 'Bank Transfer' },
  { id: 'pay4', tenantId: 't3', amount: 950, date: '2024-06-05', status: 'overdue', paymentMethod: 'Mobile Money' },
];

export const maintenanceRequests: MaintenanceRequest[] = [
  { id: 'm1', propertyId: 'p1', tenantId: 't1', issue: 'Leaky Faucet', description: 'The kitchen faucet has been dripping for two days.', dateReported: '2024-06-15', status: 'pending', updatedAt: '2024-06-15' },
  { id: 'm2', propertyId: 'p2', tenantId: 't2', issue: 'Broken AC', description: 'The air conditioning unit is not turning on.', dateReported: '2024-06-20', status: 'in-progress', updatedAt: '2024-06-20' },
  { id: 'm3', propertyId: 'p2', tenantId: 't2', issue: 'Window latch broken', description: 'The latch on the living room window is broken and it wont close properly.', dateReported: '2024-05-10', status: 'resolved', resolution: 'Replaced the broken latch.', updatedAt: '2024-05-10' },
];

export const complaints: Complaint[] = [
  { id: 'c1', submittedById: 't1', propertyId: 'p1', title: 'Noise Complaint', description: 'Loud parties from upstairs neighbor every weekend.', status: 'pending', createdAt: '2024-06-28T10:00:00Z', updatedAt: '2024-06-28T10:00:00Z' },
  { id: 'c2', submittedById: 'landlord1', propertyId: 'p2', title: 'Late Rent Payment', description: 'Rent for June has not been paid yet. Please submit payment as soon as possible.', status: 'in-progress', createdAt: '2024-06-10T11:30:00Z', updatedAt: '2024-06-12T14:00:00Z' },
  { id: 'c3', submittedById: 't2', propertyId: 'p2', title: 'Leaking Roof', description: 'There is a water stain on the ceiling in the living room and it is dripping when it rains.', status: 'resolved', createdAt: '2024-05-01T15:00:00Z', updatedAt: '2024-05-05T18:00:00Z', resolution: 'Hired a roofer to patch the leak and repainted the ceiling.' },
];

export const messages: Message[] = [
    { id: 'msg1', senderId: 't1', receiverId: 'landlord1', text: 'Hi, I reported a leaky faucet a few days ago, any update on when it can be fixed?', timestamp: '2024-06-18T10:00:00Z', read: true },
    { id: 'msg2', senderId: 'landlord1', receiverId: 't1', text: 'Hi John, yes, the plumber is scheduled to come tomorrow morning at 10 AM. Will that work for you?', timestamp: '2024-06-18T10:05:00Z', read: true },
    { id: 'msg3', senderId: 't1', receiverId: 'landlord1', text: 'Yes, that works perfectly. Thank you!', timestamp: '2024-06-18T10:06:00Z', read: false },
    { id: 'msg4', senderId: 't2', receiverId: 'landlord1', text: 'The AC is still not working, it is getting very hot.', timestamp: '2024-06-22T14:00:00Z', read: true },
    { id: 'msg5', senderId: 'landlord1', receiverId: 't2', text: 'Hi Jane, I apologize for the delay. The technician is waiting for a part that should arrive today. I will let you know as soon as I have an update.', timestamp: '2024-06-22T14:10:00Z', read: false },
]

export const landlord = landlords[0]; // Legacy fallback
