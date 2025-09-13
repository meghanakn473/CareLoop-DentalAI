import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const ReportView = () => {
    const { reportId } = useParams();
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchReport = async () => {
            try {
                const res = await axios.get(`/api/report/${reportId}`);
                setReport(res.data.report);
            } catch (err) {
                setError('Report not found or access denied.');
            } finally {
                setLoading(false);
            }
        };
        fetchReport();
    }, [reportId]);

    if (loading) return <div>Loading...</div>;
    if (error) return <div>{error}</div>;
    if (!report) return <div>No report found.</div>;

    return (
        <div className="p-4 max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold mb-4">Patient Report</h2>
            <div className="mb-4">
                <strong>Patient ID:</strong> {report.patientId}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(report.structuredReport).map(([key, value]) => (
                    <div key={key} className="flex flex-col mb-2">
                        <span className="font-semibold">{key}</span>
                        <span>{String(value)}</span>
                    </div>
                ))}
            </div>
            <div className="mt-6 text-gray-500 text-sm">Created: {new Date(report.createdAt).toLocaleString()}</div>
        </div>
    );
};

export default ReportView;
