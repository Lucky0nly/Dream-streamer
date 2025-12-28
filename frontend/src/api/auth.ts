import { client } from './client';

export interface User {
    id: string;
    email: string;
    full_name?: string;
    is_active: boolean;
    is_superuser: boolean;
}

export interface Token {
    access_token: string;
    token_type: string;
}

export const auth = {
    login: async (email: string, password: string): Promise<Token> => {
        // OAuth2PasswordRequestForm expects form data
        const formData = new URLSearchParams();
        formData.append('username', email);
        formData.append('password', password);

        const response = await client.post<Token>('/auth/login', formData, {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
        });
        return response.data;
    },

    register: async (email: string, password: string, full_name: string): Promise<User> => {
        const response = await client.post<User>('/auth/register', {
            email,
            password,
            full_name,
        });
        return response.data;
    },

    getMe: async (): Promise<User> => {
        const response = await client.get<User>('/auth/me');
        return response.data;
    }
};
