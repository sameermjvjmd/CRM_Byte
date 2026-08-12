import React, { useState, useEffect } from 'react';
import { Plus, Settings, Webhook as WebhookIcon, Shield, Activity, RefreshCw, Trash2, Play } from 'lucide-react';
import { webhookApi } from '../../api/webhookApi';
import type { Webhook } from '../../api/webhookApi';
import WebhookModal from './WebhookModal';
import WebhookLogsModal from './WebhookLogsModal';
import { useConfirm } from '../../hooks/useConfirm';
import toast from 'react-hot-toast';

export default function WebhooksPage() {
    const [webhooks, setWebhooks] = useState<Webhook[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { confirm, ConfirmComponent, close, showLoading } = useConfirm();

    // State for Create/Edit Modal
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingWebhook, setEditingWebhook] = useState<Webhook | null>(null);

    // State for Logs Modal
    const [isLogsModalOpen, setIsLogsModalOpen] = useState(false);
    const [selectedLogsWebhook, setSelectedLogsWebhook] = useState<Webhook | null>(null);

    useEffect(() => {
        fetchWebhooks();
    }, []);

    const fetchWebhooks = async () => {
        try {
            setLoading(true);
            const data = await webhookApi.getWebhooks();
            setWebhooks(data);
        } catch (err: any) {
            setError(err.message || 'Failed to load webhooks');
        } finally {
            setLoading(false);
        }
    };

    const handleTestWebhook = async (id: number) => {
        const confirmed = await confirm({
            title: 'Test Webhook',
            message: 'Send a test payload to this webhook to verify its connectivity?',
            confirmText: 'Send Test',
            type: 'info'
        });

        if (confirmed) {
            try {
                showLoading();
                await webhookApi.testWebhook(id);
                toast.success('Test payload sent successfully');
                fetchWebhooks();
            } catch (err: any) {
                toast.error(`Test failed: ${err.message}`);
            } finally {
                close();
            }
        }
    };

    const handleDelete = async (id: number) => {
        const confirmed = await confirm({
            title: 'Delete Webhook',
            message: 'Are you sure you want to delete this webhook? This action cannot be undone.',
            confirmText: 'Delete Permanently',
            type: 'delete'
        });

        if (confirmed) {
            try {
                showLoading();
                await webhookApi.deleteWebhook(id);
                setWebhooks(prev => prev.filter(w => w.id !== id));
                toast.success('Webhook deleted');
            } catch (err: any) {
                toast.error(`Delete failed: ${err.message}`);
            } finally {
                close();
            }
        }
    };

    const getStatusColor = (webhook: Webhook) => {
        if (!webhook.isActive) return 'bg-slate-100 text-slate-800';
        if (webhook.failureCount > 0) return 'bg-red-100 text-red-800';
        return 'bg-green-100 text-green-800';
    };

    const getStatusText = (webhook: Webhook) => {
        if (!webhook.isActive) return 'Disabled';
        if (webhook.failureCount > 0) return 'Failing';
        return 'Active';
    };

    return (
        <div className="p-6 bg-[#F8FAFC] min-h-full flex flex-col gap-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center">
                        <WebhookIcon className="h-6 w-6 mr-2 text-indigo-600" />
                        Webhooks
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Configure external endpoints to receive real-time HTTP POST notifications when events occur in Relavo CRM.
                    </p>
                </div>
                <button
                    onClick={() => {
                        setEditingWebhook(null);
                        setIsModalOpen(true);
                    }}
                    className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                    <Plus className="h-5 w-5 mr-2" />
                    Add Webhook
                </button>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md flex items-center">
                    <Activity className="h-5 w-5 mr-2" />
                    {error}
                </div>
            )}

            {loading ? (
                <div className="flex justify-center items-center py-12">
                    <RefreshCw className="h-8 w-8 text-indigo-500 animate-spin" />
                </div>
            ) : webhooks.length === 0 ? (
                <div className="text-center bg-white rounded-lg shadow px-6 py-12 border border-gray-200">
                    <WebhookIcon className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No webhooks</h3>
                    <p className="mt-1 text-sm text-gray-500">
                        Get started by creating a new webhook to integrate with external systems.
                    </p>
                    <div className="mt-6">
                        <button
                            onClick={() => {
                                setEditingWebhook(null);
                                setIsModalOpen(true);
                            }}
                            className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                            <Plus className="h-5 w-5 mr-2" />
                            Add Webhook
                        </button>
                    </div>
                </div>
            ) : (
                <div className="bg-white shadow overflow-hidden sm:rounded-lg border border-gray-200">
                    <ul role="list" className="divide-y divide-gray-200">
                        {webhooks.map((webhook) => (
                            <li key={webhook.id}>
                                <div className="px-4 py-4 sm:px-6 hover:bg-gray-50 transition-colors duration-150">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center min-w-0">
                                            <div className="flex-shrink-0">
                                                <span className={`inline-flex items-center justify-center h-10 w-10 rounded-lg ${webhook.isActive ? 'bg-indigo-100' : 'bg-gray-100'}`}>
                                                    <WebhookIcon className={`h-6 w-6 ${webhook.isActive ? 'text-indigo-600' : 'text-gray-400'}`} />
                                                </span>
                                            </div>
                                            <div className="min-w-0 flex-1 px-4">
                                                <div>
                                                    <p className="text-sm font-medium text-indigo-600 truncate flex items-center">
                                                        {webhook.name}
                                                        <span className={`ml-2 px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(webhook)}`}>
                                                            {getStatusText(webhook)}
                                                        </span>
                                                    </p>
                                                    <p className="mt-1 flex items-center text-sm text-gray-500 font-mono text-xs truncate">
                                                        {webhook.url}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <button
                                                onClick={() => handleTestWebhook(webhook.id)}
                                                title="Send Test Payload"
                                                className="p-2 text-gray-400 hover:text-indigo-600 transition-colors duration-150 bg-white border border-gray-200 rounded-md shadow-sm"
                                            >
                                                <Play className="h-4 w-4" />
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setSelectedLogsWebhook(webhook);
                                                    setIsLogsModalOpen(true);
                                                }}
                                                title="View Logs"
                                                className="p-2 text-gray-400 hover:text-indigo-600 transition-colors duration-150 bg-white border border-gray-200 rounded-md shadow-sm"
                                            >
                                                <Activity className="h-4 w-4" />
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setEditingWebhook(webhook);
                                                    setIsModalOpen(true);
                                                }}
                                                title="Settings"
                                                className="p-2 text-gray-400 hover:text-gray-600 transition-colors duration-150 bg-white border border-gray-200 rounded-md shadow-sm"
                                            >
                                                <Settings className="h-4 w-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(webhook.id)}
                                                title="Delete"
                                                className="p-2 text-gray-400 hover:text-red-600 transition-colors duration-150 bg-white border border-gray-200 rounded-md shadow-sm ml-2"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="mt-2 sm:flex sm:justify-between">
                                        <div className="sm:flex">
                                            <p className="flex items-center text-sm text-gray-500">
                                                <Shield className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" />
                                                {webhook.events ? webhook.events.split(',').length : 0} event subscriptions
                                            </p>
                                            <p className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0 sm:ml-6">
                                                <Activity className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" />
                                                {webhook.triggerCount} triggers
                                                {webhook.lastTriggeredAt && (
                                                    <span className="ml-1 text-gray-400 text-xs">
                                                        (Last: {new Date(webhook.lastTriggeredAt).toLocaleString()})
                                                    </span>
                                                )}
                                            </p>
                                        </div>
                                        {webhook.failureCount > 0 && (
                                            <div className="mt-2 flex items-center text-sm text-red-600 sm:mt-0">
                                                Failing: {webhook.lastError}
                                            </div>
                                        )}
                                    </div>

                                    <div className="mt-3 flex flex-wrap gap-1">
                                        {webhook.events && webhook.events.split(',').map((event: string, idx: number) => (
                                            <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                                                {event.trim()}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            <WebhookModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                webhook={editingWebhook}
                onSaved={fetchWebhooks}
            />

            <WebhookLogsModal
                isOpen={isLogsModalOpen}
                onClose={() => setIsLogsModalOpen(false)}
                webhook={selectedLogsWebhook}
            />

            {ConfirmComponent}
        </div>
    );
}
