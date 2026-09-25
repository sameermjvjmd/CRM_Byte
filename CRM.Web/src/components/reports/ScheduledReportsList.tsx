import React, { useState, useEffect } from 'react';
import { Edit2, Trash2, Calendar, CheckCircle, XCircle } from 'lucide-react';
import { reportsApi } from '../../api/reportsApi';
import type { ScheduledReport } from '../../types/reporting';
import { toast } from 'react-hot-toast';
import ScheduleReportModal from './ScheduleReportModal';

const ScheduledReportsList = () => {
    const [reports, setReports] = useState<ScheduledReport[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingReport, setEditingReport] = useState<ScheduledReport | null>(null);
    const [isEditOpen, setIsEditOpen] = useState(false);

    useEffect(() => {
        fetchReports();
    }, []);

    const fetchReports = async () => {
        try {
            setLoading(true);
            const data = await reportsApi.getScheduledReports();
            setReports(data || []);
        } catch (error) {
            console.error('Failed to fetch scheduled reports', error);
            toast.error('Failed to load scheduled reports');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this schedule?')) return;
        try {
            await reportsApi.deleteScheduledReport(id);
            toast.success('Schedule deleted');
            fetchReports();
        } catch (error) {
            toast.error('Failed to delete schedule');
        }
    };

    const handleEdit = (report: ScheduledReport) => {
        setEditingReport(report);
        setIsEditOpen(true);
    };

    const getFrequencyText = (r: ScheduledReport) => {
        let text = `${r.frequency} at ${r.runAtHour}:00 UTC`;
        if (r.frequency === 'Weekly') text += ` on ${r.dayOfWeek}`;
        if (r.frequency === 'Monthly') text += ` on day ${r.dayOfMonth}`;
        return text;
    };

    if (loading) {
        return <div className="p-8 text-center text-gray-500">Loading schedules...</div>;
    }

    if (reports.length === 0) {
        return (
            <div className="p-12 text-center bg-gray-50 rounded-lg border border-dashed border-gray-300">
                <Calendar className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-semibold text-gray-900">No scheduled reports</h3>
                <p className="mt-1 text-sm text-gray-500">Get started by scheduling a standard or custom report.</p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Report Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Schedule</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Format</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {reports.map((report) => (
                        <tr key={report.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{report.name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {report.reportType === 'Standard' ? report.standardReportName : 'Custom Report'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {getFrequencyText(report)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">{report.format}</span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {report.isActive ?
                                    <span className="flex items-center text-green-600"><CheckCircle className="w-4 h-4 mr-1" /> Active</span>
                                    : <span className="flex items-center text-gray-400"><XCircle className="w-4 h-4 mr-1" /> Inactive</span>
                                }
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                <button onClick={() => handleEdit(report)} className="text-indigo-600 hover:text-indigo-900 mr-4">
                                    <Edit2 className="w-4 h-4" />
                                </button>
                                <button onClick={() => handleDelete(report.id)} className="text-red-600 hover:text-red-900">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <ScheduleReportModal
                isOpen={isEditOpen}
                onClose={() => setIsEditOpen(false)}
                initialData={editingReport}
                onSave={fetchReports}
            />
        </div>
    );
};

export default ScheduledReportsList;
