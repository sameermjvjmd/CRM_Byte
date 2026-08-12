import api from './api';

export interface AIDealRecommendation {
    opportunityId: number;
    title: string;
    customerName: string;
    amount: number;
    currency: string;
    stage: string;
    winProbability: number;
    priority: 'High' | 'Medium' | 'Low';
    recommendationText: string;
    actionType: 'Call' | 'Email' | 'Discount' | 'Meeting';
    inactiveDays: number;
}

export interface AIDealRisk {
    id: number;
    title: string;
    customerName: string;
    value: number;
    currency: string;
    stage: string;
    winProbability: number;
    riskAdjustedValue: number;
    riskLevel: 'High' | 'Medium' | 'Low';
    expectedCloseDate?: string;
    stagnantDays: number;
}

export interface AIChurnRisk {
    contactId: number;
    contactName: string;
    companyName: string;
    email: string;
    sentimentScore: number;
    riskLevel: 'Critical Risk' | 'Moderate Risk' | 'Low Risk';
    openTicketsCount: number;
    primaryConcern: string;
    suggestedAction: string;
}

export interface AIDashboardData {
    nominalPipelineTotal: number;
    riskAdjustedPipelineTotal: number;
    totalOpenDeals: number;
    highProbabilityDealsCount: number;
    atRiskDealsCount: number;
    flaggedChurnRiskAccountsCount: number;
    recommendations: AIDealRecommendation[];
    scoredDeals: AIDealRisk[];
    churnRisks: AIChurnRisk[];
}

export const aiIntelligenceApi = {
    getDashboard: async (): Promise<AIDashboardData> => {
        const response = await api.get('/aiintelligence/dashboard');
        return response.data;
    },
    getRecommendations: async (): Promise<AIDealRecommendation[]> => {
        const response = await api.get('/aiintelligence/recommendations');
        return response.data;
    },
    getChurnRisk: async (): Promise<AIChurnRisk[]> => {
        const response = await api.get('/aiintelligence/churn-risk');
        return response.data;
    }
};

export default aiIntelligenceApi;
