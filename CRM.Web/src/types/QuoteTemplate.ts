export interface QuoteTemplate {
    id: number;
    name: string;

    // Branding
    companyName: string;
    companyAddress: string;
    companyLogoUrl?: string;

    // Colors
    primaryColor: string;
    secondaryColor: string;
    textColor?: string;

    // Layout / Visibility Options
    showSku: boolean;
    showQuantity: boolean;
    showDiscountColumn: boolean;
    showTaxSummary: boolean;
    showShipping: boolean;
    showNotes: boolean;

    // Content
    defaultTerms?: string;
    defaultFooter?: string;

    isDefault: boolean;
    createdAt?: string;
}
