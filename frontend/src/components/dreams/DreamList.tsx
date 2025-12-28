import { useState, useEffect } from 'react';
import { dreams, type Dream } from '../../api/dreams';
import { PlusCircle, Calendar, Lock, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function DreamList() {
    const [dreamList, setDreamList] = useState<Dream[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchDreams = async () => {
            try {
                const data = await dreams.getAll();
                setDreamList(data);
            } catch (err) {
                setError('Failed to load dreams');
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchDreams();
    }, []);

    if (isLoading) return <div className="text-center p-10 text-gray-400">Loading dreams...</div>;

    if (error) return <div className="text-center p-10 text-red-400">{error}</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
                    Your Dream Journal
                </h2>
                <Link
                    to="/dreams/new"
                    className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors"
                >
                    <PlusCircle size={20} />
                    <span>Log Dream</span>
                </Link>
            </div>

            {dreamList.length === 0 ? (
                <div className="text-center py-20 bg-gray-800/50 rounded-xl border border-gray-700">
                    <p className="text-xl text-gray-400 mb-4">No dreams recorded ... yet.</p>
                    <p className="text-gray-500">Capture your first subconscious adventure!</p>
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {dreamList.map((dream) => (
                        <Link
                            key={dream.id}
                            to={`/dreams/${dream.id}`}
                            className="block p-6 bg-gray-800/40 border border-gray-700 hover:border-purple-500/50 rounded-xl transition-all hover:shadow-lg hover:shadow-purple-500/10 group"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-xl font-semibold text-gray-100 group-hover:text-purple-300 truncate capitalize">
                                    {dream.mood || 'Untitled Dream'}
                                </h3>
                                {dream.is_public ? (
                                    <Globe size={16} className="text-green-400" />
                                ) : (
                                    <Lock size={16} className="text-gray-500" />
                                )}
                            </div>
                            <p className="text-gray-400 line-clamp-3 text-sm mb-4">
                                {dream.text_content}
                            </p>
                            <div className="flex items-center text-xs text-gray-500 gap-2">
                                <Calendar size={14} />
                                <span>{new Date(dream.created_at).toLocaleDateString()}</span>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
