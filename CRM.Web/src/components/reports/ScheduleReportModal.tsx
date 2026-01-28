import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, Mail, FileText } from 'lucide-react';
import { reportsApi } from '../../api/reportsApi';
import { toast } from 'react-hot-toast';
import type { ScheduledReport } from '../../types/reporting';

interface ScheduleReportModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave?: () => void;
    initialData?: ScheduledReport | null;
    reportType?: string;
    standardReportName?: string;
    savedReportId?: number;
}

const ScheduleReportModal: React.FC<ScheduleReportModalProps> = ({
    isOpen,
    onClose,
    onSave,
    initialData,
    reportType,
    standardReportName,
    savedReportId
}) => {
    const [name, setName] = useState('');
    const [frequency, setFrequency] = useState('Weekly');
    const [runAtHour, setRunAtHour] = useState(9);
    const [dayOfWeek, setDayOfWeek] = useState('Monday');
    const [dayOfMonth, setDayOfMonth] = useState(1);
    const [recipients, setRecipients] = useState('');
    const [format, setFormat] = useState('PDF');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (initialData) {
            setName(initialData.name);
            setFrequency(initialData.frequency);
            setRunAtHour(initialData.runAtHour);
            setDayOfWeek(initialData.dayOfWeek || 'Monday');
            setDayOfMonth(initialData.dayOfMonth || 1);
            setRecipients(initialData.recipients);
            setFormat(initialData.format);
        } else {
            setName(`${standardReportName || 'Custom'} Report Schedule`);
            setFrequency('Weekly');
            setRunAtHour(9);
            setDayOfWeek('Monday');
            setDayOfMonth(1);
            setRecipients('');
            setFormat('PDF');
        }
    }, [initialData, standardReportName, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const data: Partial<ScheduledReport> = {
                name,
                frequency,
                runAtHour,
                dayOfWeek: frequency === 'Weekly' ? dayOfWeek : undefined,
                dayOfMonth: frequency === 'Monthly' ? dayOfMonth : 1,
                recipients,
                format,
                reportType: reportType || initialData?.reportType || 'Standard',
                standardReportName: standardReportName || initialData?.standardReportName,
                savedReportId: savedReportId || initialData?.savedReportId,
                isActive: true
            };

            if (initialData?.id) {
                await reportsApi.updateScheduledReport(initialData.id, data);
                toast.success('Schedule updated');
            } else {
                await reportsApi.createScheduledReport(data);
                toast.success('Report scheduled successfully');
            }
            onSave?.();
            onClose();
        } catch (error) {
            console.error(error);
            toast.error('Failed to save schedule');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="w-full max-w-lg rounded-xl bg-white shadow-2xl">
                <div className="flex items-center justify-between border-b p-4">
                    <h2 className="text-lg font-semibold text-gray-900">
                        {initialData ? 'Edit Schedule' : 'Schedule Report'}
                    </h2>
                    <button onClick={onClose} className="rounded-full p-1 hover:bg-gray-100">
                        <X className="h-5 w-5 text-gray-500" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-4 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Schedule Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Frequency</label>
                            <select
                                value={frequency}
                                onChange={(e) => setFrequency(e.target.value)}
                                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            >
                                <option value="Daily">Daily</option>
                                <option value="Weekly">Weekly</option>
                                <option value="Monthly">Monthly</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Time (UTC Hour)</label>
                            <select
                                value={runAtHour}
                                onChange={(e) => setRunAtHour(parseInt(e.target.value))}
                                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            >
                                {Array.from({ length: 24 }).map((_, i) => (
                                    <option key={i} value={i}>{i.toString().padStart(2, '0')}:00</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {frequency === 'Weekly' && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Day of Week</label>
                            <select
                                value={dayOfWeek}
                                onChange={(e) => setDayOfWeek(e.target.value)}
                                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            >
                                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
                                    <option key={day} value={day}>{day}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {frequency === 'Monthly' && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Day of Month</label>
                            <select
                                value={dayOfMonth}
                                onChange={(e) => setDayOfMonth(parseInt(e.target.value))}
                                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            >
                                {Array.from({ length: 28 }).map((_, i) => (
                                    <option key={i + 1} value={i + 1}>{i + 1}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Format</label>
                        <div className="mt-2 flex space-x-4">
                            {['PDF', 'Excel', 'CSV'].map((f) => (
                                <label key={f} className="flex items-center space-x-2">
                                    <input
                                        type="radio"
                                        name="format"
                                        value={f}
                                        checked={format === f}
                                        onChange={(e) => setFormat(e.target.value)}
                                        className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                                    />
                                    <span className="text-sm text-gray-900">{f}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Recipients (comma separated)</label>
                        <textarea
                            value={recipients}
                            onChange={(e) => setRecipients(e.target.value)}
                            rows={2}
                            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            placeholder="email@example.com, boss@example.com"
                            required
                        />
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-md border border-gray-300"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-md disabled:opacity-50"
                        >
                            {loading ? 'Saving...' : 'Save Schedule'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ScheduleReportModal;
