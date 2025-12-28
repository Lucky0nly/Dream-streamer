import { client } from './client';

export interface VideoJob {
    id: number;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    video_url?: string;
    error_message?: string;
    created_at: string;
}

export interface Dream {
    id: string; // UUID
    text_content: string;
    mood?: string;
    tags?: string[];
    gen_status?: string; // pending, image_ready, video_ready
    preview_img_url?: string;
    video_url?: string;
    is_public: boolean;
    created_at: string;
    updated_at?: string;
    video_job?: VideoJob;
    user_id: string; // UUID
}

export interface DreamCreate {
    text_content: string;
    is_public: boolean;
}

// Keeping this matching the usage if I didn't update all call sites, but mostly I updated CreateDream
export interface DreamCreateData {
    subtitle?: string;
    text_content: string;
    is_public?: boolean;
}

export const dreams = {
    getAll: async (): Promise<Dream[]> => {
        const response = await client.get<Dream[]>('/dreams/');
        return response.data;
    },

    getById: async (id: string): Promise<Dream> => {
        const response = await client.get<Dream>(`/dreams/${id}`);
        return response.data;
    },

    create: async (data: DreamCreate) => {
        // Backend expects text_content
        const response = await client.post<Dream>('/dreams/', data);
        return response.data;
    },
    generateVideo: async (id: string) => {
        // We don't need body, just the trigger
        const response = await client.post<VideoJob>(`/dreams/${id}/generate`);
        return response.data;
    }
};
