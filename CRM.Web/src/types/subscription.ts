import type { Contact } from './contact';
import type { Company } from './company';

export interface Subscription {
    id: number;
    contactId?: number;
    contact?: Contact;
    companyId?: number;
    company?: Company;
    productId: number;
    productName?: string;
    price: number;
    billingFrequency: 'Weekly' | 'Monthly' | 'Quarterly' | 'Yearly';
    startDate: string;
    endDate?: string;
    nextBillingDate: string;
    status: 'Active' | 'Overdue' | 'Cancelled' | 'Expired';
    createdAt: string;
    lastModifiedAt?: string;
}
