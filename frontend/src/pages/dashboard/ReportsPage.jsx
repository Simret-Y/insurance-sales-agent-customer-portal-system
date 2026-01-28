import React, { useState, useEffect } from "react";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import {
    DocumentChartBarIcon,
    ArrowDownTrayIcon,
    PresentationChartLineIcon,
    TrashIcon
} from "@heroicons/react/24/outline";

const ReportsPage = () => {
    const { user } = useAuth();
    const isAdmin = ["admin", "claim_officer", "underwriter", "supervisor", "manager"].includes(user?.role);
    const canUpload = user?.role === "admin";

    const [loading, setLoading] = useState(true);
    const [publications, setPublications] = useState([]);
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [uploadData, setUploadData] = useState({ title: "", description: "", file: null });
    const [isUploading, setIsUploading] = useState(false);

    const fetchReportData = async () => {
        try {
            setLoading(true);

            // Fetch publications (accessible to all)
            try {
                const pubsRes = await api.get('/reports/publications');
                if (Array.isArray(pubsRes.data)) {
                    setPublications(pubsRes.data);
                }
            } catch (err) {
                console.error("Failed to fetch publications:", err);
            }
        } catch (error) {
            console.error("Critical failure in fetchReportData:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReportData();
    }, []);

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setUploadData({ ...uploadData, file: e.target.files[0] });
        }
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!uploadData.file || !uploadData.title || !uploadData.description) return;

        try {
            setIsUploading(true);
            const formData = new FormData();
            formData.append("title", uploadData.title);
            formData.append("description", uploadData.description);
            formData.append("file", uploadData.file);

            await api.post("/reports/upload", formData);

            setShowUploadModal(false);
            setUploadData({ title: "", description: "", file: null });
            fetchReportData(); // Refresh list
        } catch (error) {
            console.error("Upload failed:", error);
            const errMsg = error.response?.data?.message || error.message || "Failed to upload report.";
            alert(errMsg);
        } finally {
            setIsUploading(false);
        }
    };

    const formatBytes = (bytes, decimals = 2) => {
        if (!+bytes) return '0 Bytes';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
    };

    const handleDownload = async (id, fileName) => {
        try {
            const response = await api.get(`/reports/publications/${id}/download`, {
                responseType: 'blob',
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', fileName);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error("Download failed:", error);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this publication? This action cannot be undone.")) return;

        try {
            await api.delete(`/reports/publications/${id}`);
            fetchReportData(); // Refresh list
        } catch (error) {
            console.error("Delete failed:", error);
            alert("Failed to delete publication.");
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-12 relative">
            {/* Upload Modal */}
            {showUploadModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 animate-fade-in-up">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold text-gray-900">Upload Official Report</h3>
                            <button onClick={() => setShowUploadModal(false)} className="text-gray-400 hover:text-gray-600">
                                <span className="text-2xl">&times;</span>
                            </button>
                        </div>
                        <form onSubmit={handleUpload} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Report Title</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-primary-500 focus:border-primary-500"
                                    placeholder="e.g. Annual Report 2025"
                                    value={uploadData.title}
                                    onChange={(e) => setUploadData({ ...uploadData, title: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                <textarea
                                    required
                                    rows="2"
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-primary-500 focus:border-primary-500"
                                    placeholder="Brief summary..."
                                    value={uploadData.description}
                                    onChange={(e) => setUploadData({ ...uploadData, description: e.target.value })}
                                ></textarea>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">PDF File</label>
                                <input
                                    type="file"
                                    accept="application/pdf"
                                    required
                                    onChange={handleFileChange}
                                    className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
                                />
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <Button type="button" variant="outline" onClick={() => setShowUploadModal(false)}>Cancel</Button>
                                <Button type="submit" disabled={isUploading}>
                                    {isUploading ? "Uploading..." : "Upload Report"}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 font-heading">Performance & Insights</h1>
                    <p className="text-gray-500 mt-1">Access official reports and real-time business analytics.</p>
                </div>
                <div className="flex gap-2">
                    {canUpload && (
                        <Button onClick={() => setShowUploadModal(true)}>
                            <ArrowDownTrayIcon className="h-4 w-4 mr-2 rotate-180" />
                            Upload Report
                        </Button>
                    )}

                </div>
            </div>

            {/* Resources & Official Reports */}
            <div className="space-y-4">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                    <PresentationChartLineIcon className="h-6 w-6 text-primary-600" />
                    Official Publications & Downloads
                </h2>
                {publications.length === 0 ? (
                    <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                        <DocumentChartBarIcon className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500 font-medium">No publications available yet.</p>
                        {canUpload && (
                            <button onClick={() => setShowUploadModal(true)} className="text-primary-600 font-bold hover:underline mt-2 text-sm">
                                Upload your first report
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="grid md:grid-cols-3 gap-6">
                        {publications.map((report, idx) => (
                            <Card key={idx} className="group hover:ring-2 hover:ring-primary-500 transition-all overflow-hidden border-none shadow-md">
                                <div className="p-6">
                                    <div className={`h-12 w-12 rounded-xl text-blue-600 bg-blue-50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                                        <DocumentChartBarIcon className="h-6 w-6" />
                                    </div>
                                    <h3 className="font-bold text-gray-900 group-hover:text-primary-700 transition-colors uppercase tracking-tight truncate" title={report.title}>
                                        {report.title}
                                    </h3>
                                    <p className="text-xs text-gray-500 mt-2 leading-relaxed h-8 line-clamp-2" title={report.description}>
                                        {report.description}
                                    </p>
                                    <div className="mt-4 pt-4 border-t border-gray-50 flex items-center justify-between text-[10px] font-bold text-gray-400 uppercase">
                                        <span>{new Date(report.createdAt).toLocaleDateString()}</span>
                                        <span>{formatBytes(report.size)}</span>
                                    </div>
                                    <div className="mt-4 flex gap-2">
                                        <button
                                            onClick={() => handleDownload(report._id, report.originalName)}
                                            className="flex-1 flex items-center justify-center py-2.5 bg-gray-50 hover:bg-primary-900 hover:text-white rounded-lg text-sm font-bold transition-all text-gray-700 gap-2 border border-gray-100"
                                        >
                                            <ArrowDownTrayIcon className="h-4 w-4" />
                                            Download PDF
                                        </button>
                                        {canUpload && (
                                            <button
                                                onClick={() => handleDelete(report._id)}
                                                className="px-3 py-2.5 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white rounded-lg transition-all border border-red-100"
                                                title="Delete Publication"
                                            >
                                                <TrashIcon className="h-4 w-4" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ReportsPage;
