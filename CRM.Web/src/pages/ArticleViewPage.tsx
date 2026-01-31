import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Edit, Clock, User, Tag } from 'lucide-react';
import api from '../api/api';
import { toast } from 'react-hot-toast';

interface Article {
    id: number;
    title: string;
    content: string;
    category: string;
    tags: string;
    updatedAt: string;
    author: {
        fullName: string;
    };
}

const ArticleViewPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [article, setArticle] = useState<Article | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchArticle();
    }, [id]);

    const fetchArticle = async () => {
        try {
            setLoading(true);

            const response = await api.get(`/knowledge-base/${id}`);
            setArticle(response.data);
        } catch (error) {
            console.error('Error fetching article:', error);
            toast.error('Failed to load article');
            navigate('/knowledge-base');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-500">Loading article...</div>;
    if (!article) return <div className="p-8 text-center text-slate-500">Article not found</div>;

    return (
        <div className="flex flex-col h-full bg-slate-50/50">
            {/* Header */}
            <div className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between sticky top-0 z-10">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/knowledge-base')}
                        className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <span className="text-sm font-medium text-slate-500">
                        {article.category}
                    </span>
                </div>
                <button
                    onClick={() => navigate(`/knowledge-base/${id}/edit`)}
                    className="flex items-center gap-2 px-4 py-2 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg text-sm font-medium transition-colors"
                >
                    <Edit className="w-4 h-4" />
                    Edit Article
                </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-auto p-8">
                <article className="max-w-3xl mx-auto bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-8 border-b border-slate-100">
                        <h1 className="text-3xl font-black text-slate-800 mb-4 leading-tight">
                            {article.title}
                        </h1>
                        <div className="flex items-center gap-6 text-sm text-slate-500">
                            <div className="flex items-center gap-2">
                                <User className="w-4 h-4" />
                                {article.author?.fullName || 'Unknown'}
                            </div>
                            <div className="flex items-center gap-2">
                                <Clock className="w-4 h-4" />
                                {new Date(article.updatedAt || new Date()).toLocaleDateString()}
                            </div>
                        </div>
                    </div>

                    <div
                        className="p-8 prose prose-slate max-w-none prose-headings:font-bold prose-headings:text-slate-800 prose-a:text-indigo-600"
                        dangerouslySetInnerHTML={{ __html: article.content }}
                    />

                    {article.tags && (
                        <div className="px-8 py-6 bg-slate-50 border-t border-slate-100">
                            <div className="flex items-center gap-2 flex-wrap">
                                <Tag className="w-4 h-4 text-slate-400" />
                                {article.tags.split(',').map(tag => (
                                    <span key={tag} className="px-2 py-1 bg-white border border-slate-200 rounded-md text-xs font-medium text-slate-600">
                                        {tag.trim()}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </article>
            </div>
        </div>
    );
};

export default ArticleViewPage;
