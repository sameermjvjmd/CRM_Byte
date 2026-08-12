export type Language = 'en' | 'ar';

export interface Translations {
    // TopNav & Header
    dashboard: string;
    opportunities: string;
    contacts: string;
    companies: string;
    groups: string;
    products: string;
    marketing: string;
    accounting: string;
    webhooks: string;
    aiIntelligence: string;
    userGuide: string;
    gccCompliance: string;
    settings: string;
    searchPlaceholder: string;
    newDeal: string;
    addWebhook: string;
    active: string;
    inactive: string;
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    actions: string;
    
    // GCC Tax & Regional
    vatRates: string;
    calculateVat: string;
    validateTrn: string;
    taxAuthority: string;
    taxRegistrationNumber: string;
    netAmount: string;
    vatAmount: string;
    grossAmount: string;
    saudiArabia: string;
    uae: string;
    bahrain: string;
    oman: string;
    qatar: string;
    kuwait: string;

    // AI Intelligence
    winProbability: string;
    smartActions: string;
    churnRisk: string;
    nominalPipeline: string;
    riskAdjustedPipeline: string;
}

export const translations: Record<Language, Translations> = {
    en: {
        dashboard: 'Dashboard',
        opportunities: 'Opportunities',
        contacts: 'Contacts',
        companies: 'Companies',
        groups: 'Groups',
        products: 'Products',
        marketing: 'Marketing',
        accounting: 'Accounting & Invoices',
        webhooks: 'Webhooks',
        aiIntelligence: 'AI Intelligence',
        userGuide: 'User Guide',
        gccCompliance: 'GCC & Tax Compliance',
        settings: 'Settings',
        searchPlaceholder: 'Search anything (Ctrl+K)...',
        newDeal: '+ New Deal',
        addWebhook: '+ Add Webhook',
        active: 'Active',
        inactive: 'Inactive',
        save: 'Save',
        cancel: 'Cancel',
        delete: 'Delete',
        edit: 'Edit',
        actions: 'Actions',
        
        vatRates: 'GCC VAT Rates',
        calculateVat: 'Calculate VAT',
        validateTrn: 'Validate TRN Number',
        taxAuthority: 'Tax Authority',
        taxRegistrationNumber: 'Tax Registration Number (TRN)',
        netAmount: 'Net Amount',
        vatAmount: 'VAT Amount',
        grossAmount: 'Gross Total',
        saudiArabia: 'Saudi Arabia (KSA)',
        uae: 'United Arab Emirates (UAE)',
        bahrain: 'Bahrain',
        oman: 'Oman',
        qatar: 'Qatar',
        kuwait: 'Kuwait',

        winProbability: 'AI Win Score',
        smartActions: 'AI Smart Actions',
        churnRisk: 'Churn Risk Warnings',
        nominalPipeline: 'Nominal Pipeline',
        riskAdjustedPipeline: 'Risk-Adjusted Pipeline'
    },
    ar: {
        dashboard: 'لوحة التحكم',
        opportunities: 'الفرص البيعية',
        contacts: 'جهات الاتصال',
        companies: 'الشركات',
        groups: 'المجموعات',
        products: 'المنتجات والخدمات',
        marketing: 'التسويق والحملات',
        accounting: 'المحاسبة والفواتير',
        webhooks: 'الربط البرمجي (Webhooks)',
        aiIntelligence: 'ذكاء المبيعات الإصطناعي',
        userGuide: 'دليل المستخدم',
        gccCompliance: 'الامتثال الضريبي الخليجي',
        settings: 'الإعدادات',
        searchPlaceholder: 'ابحث عن أي شيء (Ctrl+K)...',
        newDeal: '+ صفقة جديدة',
        addWebhook: '+ إضافة ربط برمجي',
        active: 'نشط',
        inactive: 'غير نشط',
        save: 'حفظ',
        cancel: 'إلغاء',
        delete: 'حذف',
        edit: 'تعديل',
        actions: 'الإجراءات',

        vatRates: 'نسب ضريبة القيمة المضافة بالخليج',
        calculateVat: 'حساب ضريبة القيمة المضافة',
        validateTrn: 'التحقق من الرقم الضريبي',
        taxAuthority: 'الهيئة الضريبية',
        taxRegistrationNumber: 'الرقم الضريبي (TRN)',
        netAmount: 'المبلغ الخاضع للضريبة',
        vatAmount: 'مبلغ ضريبة القيمة المضافة',
        grossAmount: 'المبلغ الإجمالي المالي',
        saudiArabia: 'المملكة العربية السعودية',
        uae: 'الإمارات العربية المتحدة',
        bahrain: 'مملكة البحرين',
        oman: 'سلطنة عمان',
        qatar: 'دولة قطر',
        kuwait: 'دولة الكويت',

        winProbability: 'احتمالية الفوز',
        smartActions: 'التوصيات الذكية',
        churnRisk: 'تحذيرات فقدان العملاء',
        nominalPipeline: 'إجمالي المبيعات الاسمي',
        riskAdjustedPipeline: 'إجمالي المبيعات المعدل ذكائياً'
    }
};
