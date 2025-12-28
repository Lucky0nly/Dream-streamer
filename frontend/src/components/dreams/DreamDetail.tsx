import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { dreams, type Dream } from '../../api/dreams';
import { ArrowLeft, Calendar, Lock, Globe, Clock, Play, Loader, AlertCircle, Film } from 'lucide-react';

export default function DreamDetail() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [dream, setDream] = useState<Dream | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchDream = async () => {
            if (!id) return;
            try {
                // ID is now UUID string
                const data = await dreams.getById(id);
                setDream(data);
            } catch (err) {
                setError('Failed to load dream details');
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchDream();
    }, [id]);

    useEffect(() => {
        let interval: ReturnType<typeof setInterval>;
        if (dream?.video_job?.status === 'pending' || dream?.video_job?.status === 'processing') {
            interval = setInterval(async () => {
                if (!id) return;
                try {
                    const updatedDream = await dreams.getById(id);
                    // Only update if status changed to avoid re-renders or if needed
                    if (updatedDream.video_job?.status !== dream.video_job?.status) {
                        setDream(updatedDream);
                    }
                } catch (e) {
                    console.error("Polling error", e);
                }
            }, 3000);
        }
        return () => clearInterval(interval);
    }, [dream?.video_job?.status, id]);

    if (isLoading) return <div className="text-center p-10 text-gray-400">Loading dream...</div>;

    if (error || !dream) return (
        <div className="text-center p-10">
            <div className="text-red-400 mb-4">{error || 'Dream not found'}</div>
            <Link to="/dashboard" className="text-purple-400 hover:text-purple-300">Return to Journal</Link>
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto">
            <button
                onClick={() => navigate('/dashboard')}
                className="flex items-center text-gray-400 hover:text-white mb-6 transition-colors"
            >
                <ArrowLeft size={20} className="mr-2" />
                Back to Journal
            </button>

            <div className="bg-gray-800/40 border border-gray-700 rounded-xl overflow-hidden shadow-2xl relative">
                {/* Header Background */}
                <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-r from-purple-900/50 to-pink-900/50 blur-xl opacity-50 pointer-events-none"></div>

                <div className="relative p-8">
                    <div className="flex justify-between items-start mb-6">
                        <h1 className="text-3xl md:text-4xl font-bold text-white bg-clip-text capitalize">
                            {dream.mood || 'Untitled Dream'}
                        </h1>
                        <div className="flex items-center gap-3 bg-gray-900/50 px-4 py-2 rounded-full border border-gray-700/50">
                            {dream.is_public ? (
                                <>
                                    <Globe size={18} className="text-green-400" />
                                    <span className="text-xs text-green-400 font-medium uppercase tracking-wider">Public</span>
                                </>
                            ) : (
                                <>
                                    <Lock size={18} className="text-purple-400" />
                                    <span className="text-xs text-purple-400 font-medium uppercase tracking-wider">Private</span>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-6 text-sm text-gray-400 mb-8 border-b border-gray-700 pb-6">
                        <div className="flex items-center gap-2">
                            <Calendar size={16} className="text-purple-500" />
                            <span>{new Date(dream.created_at).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Clock size={16} className="text-pink-500" />
                            <span>{new Date(dream.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                    </div>

                    {/* Video Generation Section */}
                    <div className="mb-8 p-6 bg-black/40 rounded-xl border border-gray-700/50 backdrop-blur-sm">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                <Film className="text-purple-400" />
                                Dream Video
                            </h3>
                            {(!dream.video_job || dream.video_job.status === 'failed') && (
                                <button
                                    onClick={async () => {
                                        if (!dream) return;
                                        try {
                                            const job = await dreams.generateVideo(dream.id);
                                            setDream({ ...dream, video_job: job });
                                        } catch (e) {
                                            console.error("Failed to start generation", e);
                                        }
                                    }}
                                    className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
                                >
                                    <Play size={16} />
                                    {dream.video_job?.status === 'failed' ? 'Retry Generation' : 'Generate Video'}
                                </button>
                            )}
                        </div>

                        {dream.video_job ? (
                            <div className="rounded-lg overflow-hidden bg-gray-900 border border-gray-800 min-h-[300px] flex flex-col items-center justify-center relative">
                                {dream.video_job.status === 'completed' && dream.video_job.video_url ? (
                                    <video
                                        src={dream.video_job.video_url}
                                        controls
                                        autoPlay
                                        loop
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="flex flex-col items-center p-8 text-center">
                                        {dream.video_job.status === 'failed' ? (
                                            <>
                                                <AlertCircle size={48} className="text-red-500 mb-4" />
                                                <p className="text-red-400 font-medium">Generation Failed</p>
                                                <p className="text-sm text-gray-500 mt-2">{dream.video_job.error_message || "Unknown error occurred"}</p>
                                            </>
                                        ) : (
                                            <>
                                                <div className="relative mb-4">
                                                    <div className="absolute inset-0 bg-purple-500/20 blur-xl rounded-full animate-pulse"></div>
                                                    <Loader size={48} className="text-purple-400 animate-spin relative z-10" />
                                                </div>
                                                <p className="text-purple-300 font-medium text-lg animate-pulse">Dreaming...</p>
                                                <p className="text-sm text-gray-500 mt-2">AI is visualizing your dream ({dream.video_job.status})</p>
                                            </>
                                        )}
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="text-center py-10 border-2 border-dashed border-gray-700 rounded-lg">
                                <p className="text-gray-400 mb-2">No video generated yet.</p>
                                <p className="text-sm text-gray-600">Click the button above to visualize this dream with AI.</p>
                            </div>
                        )}
                    </div>

                    <div className="prose prose-invert max-w-none">
                        <p className="text-lg text-gray-300 leading-relaxed whitespace-pre-wrap">
                            {dream.text_content}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
