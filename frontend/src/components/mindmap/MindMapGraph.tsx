import { useEffect, useState, useRef } from "react";
import ForceGraph2D from "react-force-graph-2d";
import { mindmap, type MindMapData } from "../../api/mindmap";
import { useNavigate } from "react-router-dom";

// Define prop types for the wrapper (usually just size)
interface MindMapGraphProps {
    width?: number;
    height?: number;
}

export default function MindMapGraph({ width, height }: MindMapGraphProps) {
    const [data, setData] = useState<MindMapData>({ nodes: [], links: [] });
    const navigate = useNavigate();
    const fgRef = useRef<any>();

    useEffect(() => {
        // Fetch graph data
        mindmap.get()
            .then((graphData) => {
                setData(graphData);
            })
            .catch((err) => console.error("Failed to load mindmap", err));
    }, []);

    const handleNodeClick = (node: any) => {
        navigate(`/dreams/${node.id}`);
    };

    return (
        <div className="border border-white/10 rounded-xl overflow-hidden bg-black/40 backdrop-blur-md">
            {data.nodes.length === 0 ? (
                <div className="flex items-center justify-center p-10 text-white/50">
                    Loading Mind Map...
                </div>
            ) : (
                <ForceGraph2D
                    ref={fgRef}
                    width={width || 800}
                    height={height || 600}
                    graphData={data}
                    nodeLabel="label"
                    nodeColor={(node: any) => {
                        // Color by mood (simple hash)
                        const mood = node.group || "default";
                        if (mood.toLowerCase().includes("happy")) return "#10b981";
                        if (mood.toLowerCase().includes("scary")) return "#ef4444";
                        if (mood.toLowerCase().includes("weird")) return "#8b5cf6";
                        return "#3b82f6";
                    }}
                    linkColor={() => "rgba(255,255,255,0.2)"}
                    backgroundColor="rgba(0,0,0,0)"
                    onNodeClick={handleNodeClick}
                    enableNodeDrag={false}
                    cooldownTicks={100}
                />
            )}
        </div>
    );
}
