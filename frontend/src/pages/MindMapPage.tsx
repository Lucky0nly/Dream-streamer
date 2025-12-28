import { useState, useEffect } from 'react';
import MindMapGraph from '../components/mindmap/MindMapGraph';

export default function MindMapPage() {
    // Responsive dimensions
    const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

    useEffect(() => {
        const updateSize = () => {
            const container = document.getElementById('mindmap-container');
            if (container) {
                setDimensions({
                    width: container.clientWidth,
                    height: container.clientHeight
                });
            }
        };

        window.addEventListener('resize', updateSize);
        updateSize();

        // Small delay to ensure render
        setTimeout(updateSize, 100);

        return () => window.removeEventListener('resize', updateSize);
    }, []);

    return (
        <div className="h-[calc(100vh-6rem)] flex flex-col space-y-4">
            <header className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-600 bg-clip-text text-transparent">
                        Dream Constellation
                    </h1>
                    <p className="text-white/60">Visualize the connections between your dreams</p>
                </div>
            </header>

            <div id="mindmap-container" className="flex-1 relative">
                <div className="absolute inset-0">
                    <MindMapGraph width={dimensions.width} height={dimensions.height} />
                </div>
            </div>
        </div>
    );
}
