import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Eye, Layout } from 'lucide-react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import api from '../api/api';
import { toast } from 'react-hot-toast';

const ArticleEditorPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditing = !!id;

    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [category, setCategory] = useState('General');
    const [tags, setTags] = useState('');
    const [isPublished, setIsPublished] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (isEditing) {
            fetchArticle();
        }
    }, [id]);

    const fetchArticle = async () => {
        try {

            const response = await api.get(`/knowledge-base/${id}`);
            const data = response.data;
            setTitle(data.title);
            setContent(data.content);
            setCategory(data.category);
            setTags(data.tags || '');
            setIsPublished(data.isPublished);
        } catch (error) {
            console.error('Error fetching article:', error);
            toast.error('Failed to load article');
            navigate('/knowledge-base');
        }
    };

    const handleSave = async () => {
        if (!title.trim()) {
            toast.error('Article title is required');
            return;
        }

        try {
            setSaving(true);

            const payload = {
                id: isEditing ? parseInt(id!) : 0,
                title,
                content,
                category,
                tags,
                isPublished
            };

            if (isEditing) {
                await api.put(`/knowledge-base/${id}`, payload);
                toast.success('Article updated successfully');
            } else {
                const response = await api.post('/knowledge-base', payload);
                navigate(`/knowledge-base/${response.data.id}/edit`);
                toast.success('Article created successfully');
            }
        } catch (error) {
            console.error('Error saving article:', error);
            toast.error('Failed to save article');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-slate-50">
            {/* Header */}
            <div className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between sticky top-0 z-10">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/knowledge-base')}
                        className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <h1 className="text-xl font-bold text-slate-800">
                            {isEditing ? 'Edit Article' : 'New Article'}
                        </h1>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 mr-4 bg-slate-100 p-1 rounded-lg">
                        <button
                            onClick={() => setIsPublished(false)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${!isPublished ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                                }`}
                        >
                            Draft
                        </button>
                        <button
                            onClick={() => setIsPublished(true)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${isPublished ? 'bg-emerald-500 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'
                                }`}
                        >
                            Published
                        </button>
                    </div>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium disabled:opacity-50"
                    >
                        {saving ? <Layout className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        Save
                    </button>
                </div>
            </div>

            {/* Editor Area */}
            <div className="flex-1 overflow-auto p-8">
                <div className="max-w-4xl mx-auto space-y-6">
                    <input
                        type="text"
                        placeholder="Article Title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full text-4xl font-black text-slate-800 placeholder-slate-300 border-none bg-transparent focus:outline-none focus:ring-0 px-0"
                    />

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                                Category
                            </label>
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                            >
                                <option value="General">General</option>
                                <option value="Troubleshooting">Troubleshooting</option>
                                <option value="How-to Guides">How-to Guides</option>
                                <option value="FAQ">FAQ</option>
                                <option value="Announcements">Announcements</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                                Tags (comma separated)
                            </label>
                            <input
                                type="text"
                                value={tags}
                                onChange={(e) => setTags(e.target.value)}
                                className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                placeholder="e.g. email, setup, billing"
                            />
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden min-h-[500px] flex flex-col">
                        <ReactQuill
                            theme="snow"
                            value={content}
                            onChange={setContent}
                            className="flex-1 flex flex-col h-full"
                            modules={{
                                toolbar: [
                                    [{ 'header': [1, 2, 3, false] }],
                                    ['bold', 'italic', 'underline', 'strike', 'blockquote'],
                                    [{ 'list': 'ordered' }, { 'list': 'bullet' }],
                                    ['link', 'image', 'code-block'],
                                    ['clean']
                                ],
                            }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ArticleEditorPage;
