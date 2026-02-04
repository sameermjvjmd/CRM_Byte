import api from './api';
import type { UserDto } from '../types/auth';

export interface UpdateProfileRequest {
    fullName: string;
    jobTitle?: string;
    phone?: string;
}

export interface ChangePasswordRequest {
    currentPassword: string;
    newPassword: string;
}

export const profileApi = {
    getProfile: async (): Promise<UserDto> => {
        const response = await api.get<UserDto>('/profile');
        return response.data;
    },

    updateProfile: async (data: UpdateProfileRequest): Promise<{ message: string }> => {
        const response = await api.put<{ message: string }>('/profile', data);
        return response.data;
    },

    getLoginHistory: async () => {
        const response = await api.get<any[]>('/profile/login-history');
        return response.data;
    },

    changePassword: async (data: ChangePasswordRequest): Promise<{ message: string }> => {
        const response = await api.put<{ message: string }>('/profile/password', data);
        return response.data;
    }
};

export default profileApi;
