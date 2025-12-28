import { client } from './client';

export interface GraphNode {
    id: string;
    label: string;
    group: string;
    val: number;
}

export interface GraphLink {
    source: string;
    target: string;
    value: number;
}

export interface MindMapData {
    nodes: GraphNode[];
    links: GraphLink[];
}

export const mindmap = {
    get: async (): Promise<MindMapData> => {
        const response = await client.get('/mindmap/');
        return response.data;
    },
};
