import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, BookOpen, AlertCircle, Loader2 } from 'lucide-react';
import api from '../api/api';
import { toast } from 'react-hot-toast';

interface Article {
    id: number;
    title: string;
    category: string;
    isPublished: boolean;
    updatedAt: string;
    author?: {
        fullName: string;
    };
}

const KnowledgeBasePage = () => {
    const navigate = useNavigate();
    const [articles, setArticles] = useState<Article[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [categories, setCategories] = useState<string[]>([]);

    useEffect(() => {
        fetchArticles();
        fetchCategories();
    }, [search, selectedCategory]);

    const fetchArticles = async () => {
        try {
            setLoading(true);

            const params: any = {};
            if (search) params.search = search;
            if (selectedCategory) params.category = selectedCategory;

            const response = await api.get('/knowledge-base', {
                params
            });
            setArticles(response.data);
        } catch (error) {
            console.error('Error fetching articles:', error);
            toast.error('Failed to load knowledge base articles');
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await api.get('/knowledge-base/categories');
            setCategories(response.data);
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    return (
        <div className="p-8 bg-slate-50/50 min-h-full">
            <div className="max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Knowledge Base</h1>
                        <p className="text-sm text-slate-500 mt-1">Manage support articles and documentation</p>
                    </div>
                    <button
                        onClick={() => navigate('/knowledge-base/new')}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium shadow-sm shadow-indigo-200"
                    >
                        <Plus className="w-4 h-4" />
                        New Article
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Sidebar Filters */}
                    <div className="space-y-6">
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
                            <h3 className="font-bold text-slate-800 mb-4 px-2">Search</h3>
                            <div className="relative">
                                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search articles..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                />
                            </div>
                        </div>

                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
                            <h3 className="font-bold text-slate-800 mb-2 px-2">Categories</h3>
                            <div className="space-y-1">
                                <button
                                    onClick={() => setSelectedCategory(null)}
                                    className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${selectedCategory === null
                                        ? 'bg-indigo-50 text-indigo-700'
                                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                        }`}
                                >
                                    All Categories
                                </button>
                                {categories.map(category => (
                                    <button
                                        key={category}
                                        onClick={() => setSelectedCategory(category)}
                                        className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${selectedCategory === category
                                            ? 'bg-indigo-50 text-indigo-700'
                                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                            }`}
                                    >
                                        {category}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Articles Feed */}
                    <div className="lg:col-span-3">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-20">
                                <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mb-2" />
                                <p className="text-slate-500 text-sm">Loading articles...</p>
                            </div>
                        ) : articles.length === 0 ? (
                            <div className="text-center py-20 bg-white rounded-xl border border-slate-200 border-dashed">
                                <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-3">
                                    <BookOpen className="w-6 h-6 text-slate-400" />
                                </div>
                                <h3 className="text-slate-900 font-medium mb-1">No articles found</h3>
                                <p className="text-slate-500 text-sm mb-4">Try adjusting your search or create a new article.</p>
                                <button
                                    onClick={() => navigate('/knowledge-base/new')}
                                    className="inline-flex items-center gap-2 px-4 py-2 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg text-sm font-medium transition-colors"
                                >
                                    <Plus className="w-4 h-4" />
                                    Write Article
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {articles.map((article) => (
                                    <div
                                        key={article.id}
                                        onClick={() => navigate(`/knowledge-base/${article.id}`)}
                                        className="group bg-white rounded-xl border border-slate-200 shadow-sm p-6 cursor-pointer hover:border-indigo-300 hover:shadow-md transition-all"
                                    >
                                        <div className="flex justify-between items-start mb-2">
                                            <div className="flex gap-2 mb-1">
                                                <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                                                    {article.category}
                                                </span>
                                                {!article.isPublished && (
                                                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-600 border border-amber-100">
                                                        Draft
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <h3 className="text-lg font-bold text-slate-800 group-hover:text-indigo-600 transition-colors mb-2">
                                            {article.title}
                                        </h3>
                                        <div className="flex items-center gap-4 text-xs text-slate-500">
                                            <span>Updated {new Date(article.updatedAt || new Date()).toLocaleDateString()}</span>
                                            <span>•</span>
                                            <span>By {article.author?.fullName || 'Unknown'}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default KnowledgeBasePage;
