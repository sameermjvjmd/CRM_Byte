import React, { useState, useEffect } from 'react';
import { X, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { webhookApi } from '../../api/webhookApi';
import type { Webhook } from '../../api/webhookApi';

interface WebhookModalProps {
    isOpen: boolean;
    onClose: () => void;
    webhook: Webhook | null;
    onSaved: () => void;
}

export default function WebhookModal({ isOpen, onClose, webhook, onSaved }: WebhookModalProps) {
    const [loading, setLoading] = useState(false);
    const [availableEvents, setAvailableEvents] = useState<string[]>([]);

    const [formData, setFormData] = useState({
        name: '',
        url: '',
        description: '',
        secret: '',
        isActive: true,
        events: [] as string[]
    });

    useEffect(() => {
        if (isOpen) {
            fetchEvents();
            if (webhook) {
                setFormData({
                    name: webhook.name,
                    url: webhook.url,
                    description: webhook.description || '',
                    secret: webhook.secret || '',
                    isActive: webhook.isActive,
                    events: webhook.events ? webhook.events.split(',').map(e => e.trim()) : []
                });
            } else {
                // Generate a random secret for new webhooks
                const randomSecret = Array.from(crypto.getRandomValues(new Uint8Array(24)))
                    .map(b => b.toString(16).padStart(2, '0')).join('');

                setFormData({
                    name: '',
                    url: '',
                    description: '',
                    secret: randomSecret,
                    isActive: true,
                    events: []
                });
            }
        }
    }, [isOpen, webhook]);

    const fetchEvents = async () => {
        try {
            const events = await webhookApi.getAvailableEvents();
            setAvailableEvents(events);
        } catch (err) {
            console.error("Failed to load events", err);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.events.length === 0) {
            toast.error("Please select at least one event type.");
            return;
        }

        try {
            setLoading(true);
            const payload = {
                name: formData.name,
                url: formData.url,
                description: formData.description,
                secret: formData.secret,
                isActive: formData.isActive,
                events: formData.events.join(',')
            };

            if (webhook) {
                await webhookApi.updateWebhook(webhook.id, payload);
            } else {
                await webhookApi.createWebhook(payload);
            }
            onSaved();
            onClose();
        } catch (err: any) {
            toast.error(`Failed to save webhook: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };

    const toggleEvent = (event: string) => {
        setFormData(prev => ({
            ...prev,
            events: prev.events.includes(event)
                ? prev.events.filter(e => e !== event)
                : [...prev.events, event]
        }));
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[95vh]">
                {/* Header */}
                <div className="px-8 py-5 border-b border-slate-100 flex justify-between items-center bg-white shrink-0">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">{webhook ? 'Edit Webhook' : 'Add New Webhook'}</h2>
                        <p className="text-xs text-slate-500 mt-1">Configure your webhook endpoint and event subscriptions.</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors">
                        <X size={24} />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-6">
                            <div>
                                <label htmlFor="name" className="text-xs font-bold uppercase text-slate-500 tracking-wider mb-1.5 block">Webhook Name</label>
                                <input
                                    type="text"
                                    id="name"
                                    required
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400 hover:border-slate-400"
                                    placeholder="e.g. Slack Notifications"
                                />
                            </div>

                            <div>
                                <label htmlFor="url" className="text-xs font-bold uppercase text-slate-500 tracking-wider mb-1.5 block">Payload URL</label>
                                <input
                                    type="url"
                                    id="url"
                                    required
                                    value={formData.url}
                                    onChange={e => setFormData({ ...formData, url: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400 hover:border-slate-400 font-mono"
                                    placeholder="https://api.example.com/webhook"
                                />
                                <p className="mt-2 text-xs text-slate-500">We will send a POST request to this URL when selected events occur.</p>
                            </div>

                            <div>
                                <label className="text-xs font-bold uppercase text-slate-500 tracking-wider mb-3 block">Event Subscriptions</label>
                                <div className="bg-slate-50 p-5 rounded-xl border border-slate-200">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {availableEvents.map(event => (
                                            <div key={event} className="relative flex items-start">
                                                <div className="flex items-center h-5">
                                                    <input
                                                        id={`event-${event}`}
                                                        name={`event-${event}`}
                                                        type="checkbox"
                                                        checked={formData.events.includes(event)}
                                                        onChange={() => toggleEvent(event)}
                                                        className="h-4 w-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 cursor-pointer"
                                                    />
                                                </div>
                                                <div className="ml-3 text-sm">
                                                    <label htmlFor={`event-${event}`} className="font-bold text-slate-700 cursor-pointer select-none">
                                                        {event}
                                                    </label>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label htmlFor="secret" className="text-xs font-bold uppercase text-slate-500 tracking-wider mb-1.5 block flex items-center">
                                    <ShieldCheck className="w-4 h-4 mr-1.5 text-green-600" />
                                    Signing Secret
                                </label>
                                <input
                                    type="text"
                                    id="secret"
                                    required
                                    value={formData.secret}
                                    onChange={e => setFormData({ ...formData, secret: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400 hover:border-slate-400 font-mono"
                                />
                                <p className="mt-2 text-xs text-slate-500">Secret token used to sign payloads so you can verify they came from Nexus CRM.</p>
                            </div>

                            <div className="flex items-center gap-3 p-4 bg-indigo-50/50 rounded-xl border border-indigo-100">
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        id="isActive"
                                        checked={formData.isActive}
                                        onChange={e => setFormData({ ...formData, isActive: e.target.checked })}
                                        className="sr-only peer"
                                    />
                                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                                </label>
                                <label htmlFor="isActive" className="text-sm font-bold text-indigo-900 cursor-pointer">
                                    Enable this webhook
                                </label>
                            </div>
                        </div>
                    </form>
                </div>

                {/* Footer */}
                <div className="px-8 py-5 bg-slate-50 border-t border-slate-100 flex flex-row-reverse gap-3 shrink-0">
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={loading}
                        className="px-6 py-2.5 bg-indigo-600 text-white text-sm font-bold rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all disabled:opacity-50"
                    >
                        {loading ? 'Saving...' : 'Save Webhook'}
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-6 py-2.5 bg-white text-slate-700 text-sm font-bold rounded-xl border border-slate-200 hover:bg-slate-50 transition-all"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
}
