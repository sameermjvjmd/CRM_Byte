import api from './api';

export interface Company {
    id: number;
    name: string;
}

export const companiesApi = {
    getCompanies: async (): Promise<Company[]> => {
        const response = await api.get<Company[]>('/companies');
        return response.data;
    }
};
