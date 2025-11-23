import React, { useState, useEffect } from 'react';
import { api } from '../../../features/auth/Api';

export default function VehicleRequestsAdmin() {
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [selectedSubmission, setSelectedSubmission] = useState(null);
    const [rejectionReason, setRejectionReason] = useState('');

    useEffect(() => {
        fetchSubmissions();
    }, []);

    const fetchSubmissions = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/vehicle-submissions');
            setSubmissions(data.submissions || []);
        } catch (error) {
            console.error('Failed to fetch submissions:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (submissionId) => {
        if (!window.confirm('Are you sure you want to approve this vehicle submission?')) {
            return;
        }

        try {
            await api.patch(`/vehicle-submissions/${submissionId}/approve`);
            alert('Vehicle approved successfully!');
            fetchSubmissions();
            setSelectedSubmission(null);
        } catch (error) {
            console.error('Failed to approve submission:', error);
            alert(error.response?.data?.error || 'Failed to approve submission');
        }
    };

    const handleReject = async (submissionId) => {
        if (!rejectionReason.trim()) {
            alert('Please provide a reason for rejection');
            return;
        }

        if (!window.confirm('Are you sure you want to reject this vehicle submission?')) {
            return;
        }

        try {
            await api.patch(`/vehicle-submissions/${submissionId}/reject`, {
                rejectionReason: rejectionReason.trim()
            });
            alert('Vehicle submission rejected');
            fetchSubmissions();
            setSelectedSubmission(null);
            setRejectionReason('');
        } catch (error) {
            console.error('Failed to reject submission:', error);
            alert(error.response?.data?.error || 'Failed to reject submission');
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'approved': return 'text-green-600 bg-green-100';
            case 'rejected': return 'text-red-600 bg-red-100';
            case 'pending': return 'text-yellow-600 bg-yellow-100';
            default: return 'text-gray-600 bg-gray-100';
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case 'approved': return 'Approved';
            case 'rejected': return 'Rejected';
            case 'pending': return 'Pending';
            default: return 'Unknown';
        }
    };

    const filteredSubmissions = submissions.filter(submission => {
        if (filter === 'all') return true;
        return submission.status === filter;
    });

    const getSubmissionDetails = async (submissionId) => {
        try {
            const { data } = await api.get(`/vehicle-submissions/${submissionId}`);
            setSelectedSubmission(data.submission);
        } catch (error) {
            console.error('Failed to fetch submission details:', error);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading vehicle requests...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-7xl mx-auto px-4">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Vehicle Requests</h1>
                    <p className="text-gray-600 mt-2">Review and approve vehicle submissions from vehicle owners</p>
                </div>

                {/* Filter Tabs */}
                <div className="mb-6">
                    <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
                        {[
                            { key: 'all', label: 'All', count: submissions.length },
                            { key: 'pending', label: 'Pending', count: submissions.filter(s => s.status === 'pending').length },
                            { key: 'approved', label: 'Approved', count: submissions.filter(s => s.status === 'approved').length },
                            { key: 'rejected', label: 'Rejected', count: submissions.filter(s => s.status === 'rejected').length }
                        ].map(tab => (
                            <button
                                key={tab.key}
                                onClick={() => setFilter(tab.key)}
                                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                                    filter === tab.key
                                        ? 'bg-white text-blue-600 shadow-sm'
                                        : 'text-gray-600 hover:text-gray-900'
                                }`}
                            >
                                {tab.label} ({tab.count})
                            </button>
                        ))}
                    </div>
                </div>

                {/* Submissions List */}
                <div className="bg-white rounded-lg shadow-md">
                    {filteredSubmissions.length === 0 ? (
                        <div className="p-8 text-center">
                            <p className="text-gray-500">No vehicle submissions found</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-200">
                            {filteredSubmissions.map((submission) => (
                                <div key={submission._id} className="p-6 hover:bg-gray-50">
                                    <div className="flex items-center justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center space-x-4">
                                                <div>
                                                    <h3 className="text-lg font-semibold text-gray-900">
                                                        {submission.vehicleType} - {submission.numberPlate}
                                                    </h3>
                                                    <p className="text-sm text-gray-600">
                                                        {submission.vehicleModel} • {submission.seatingCapacity} seats • {submission.manufacturer}
                                                    </p>
                                                    <p className="text-xs text-gray-500 mt-1">
                                                        Submitted by: {submission.vehicleOwnerId?.name} ({submission.vehicleOwnerId?.email})
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                        Submitted: {new Date(submission.createdAt).toLocaleDateString()}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="flex items-center space-x-4">
                                            <div className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(submission.status)}`}>
                                                {getStatusText(submission.status)}
                                            </div>
                                            
                                            <div className="flex space-x-2">
                                                <button
                                                    onClick={() => getSubmissionDetails(submission._id)}
                                                    className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200"
                                                >
                                                    View Details
                                                </button>
                                                
                                                {submission.status === 'pending' && (
                                                    <>
                                                        <button
                                                            onClick={() => handleApprove(submission._id)}
                                                            className="px-3 py-1 text-sm bg-green-100 text-green-700 rounded-md hover:bg-green-200"
                                                        >
                                                            Approve
                                                        </button>
                                                        <button
                                                            onClick={() => {
                                                                setSelectedSubmission(submission);
                                                                setRejectionReason('');
                                                            }}
                                                            className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded-md hover:bg-red-200"
                                                        >
                                                            Reject
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Submission Details Modal */}
                {selectedSubmission && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                            <div className="p-6">
                                <div className="flex justify-between items-center mb-6">
                                    <h2 className="text-2xl font-bold text-gray-900">Vehicle Submission Details</h2>
                                    <button
                                        onClick={() => setSelectedSubmission(null)}
                                        className="text-gray-400 hover:text-gray-600"
                                    >
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Vehicle Details */}
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-800 mb-4">Vehicle Details</h3>
                                        <div className="space-y-3">
                                            <div>
                                                <span className="text-sm font-medium text-gray-500">Number Plate:</span>
                                                <p className="text-gray-900">{selectedSubmission.numberPlate}</p>
                                            </div>
                                            <div>
                                                <span className="text-sm font-medium text-gray-500">Type:</span>
                                                <p className="text-gray-900">{selectedSubmission.vehicleType}</p>
                                            </div>
                                            <div>
                                                <span className="text-sm font-medium text-gray-500">Model:</span>
                                                <p className="text-gray-900">{selectedSubmission.vehicleModel}</p>
                                            </div>
                                            <div>
                                                <span className="text-sm font-medium text-gray-500">Manufacturer:</span>
                                                <p className="text-gray-900">{selectedSubmission.manufacturer}</p>
                                            </div>
                                            <div>
                                                <span className="text-sm font-medium text-gray-500">Year:</span>
                                                <p className="text-gray-900">{selectedSubmission.yearOfManufacture}</p>
                                            </div>
                                            <div>
                                                <span className="text-sm font-medium text-gray-500">Seating Capacity:</span>
                                                <p className="text-gray-900">{selectedSubmission.seatingCapacity}</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Registration & Legal */}
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-800 mb-4">Registration & Legal</h3>
                                        <div className="space-y-3">
                                            <div>
                                                <span className="text-sm font-medium text-gray-500">Registration Number:</span>
                                                <p className="text-gray-900">{selectedSubmission.registrationNumber}</p>
                                            </div>
                                            <div>
                                                <span className="text-sm font-medium text-gray-500">Chassis Number:</span>
                                                <p className="text-gray-900">{selectedSubmission.chassisNumber}</p>
                                            </div>
                                            <div>
                                                <span className="text-sm font-medium text-gray-500">Engine Number:</span>
                                                <p className="text-gray-900">{selectedSubmission.engineNumber}</p>
                                            </div>
                                            <div>
                                                <span className="text-sm font-medium text-gray-500">Insurance Policy:</span>
                                                <p className="text-gray-900">{selectedSubmission.insurancePolicyNumber}</p>
                                            </div>
                                            <div>
                                                <span className="text-sm font-medium text-gray-500">Insurance Expiry:</span>
                                                <p className="text-gray-900">{new Date(selectedSubmission.insuranceExpiry).toLocaleDateString()}</p>
                                            </div>
                                            <div>
                                                <span className="text-sm font-medium text-gray-500">Revenue License Expiry:</span>
                                                <p className="text-gray-900">{new Date(selectedSubmission.revenueLicenseExpiry).toLocaleDateString()}</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Specifications */}
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-800 mb-4">Specifications</h3>
                                        <div className="space-y-3">
                                            <div>
                                                <span className="text-sm font-medium text-gray-500">Fuel Type:</span>
                                                <p className="text-gray-900">{selectedSubmission.fuelType}</p>
                                            </div>
                                            <div>
                                                <span className="text-sm font-medium text-gray-500">Transmission:</span>
                                                <p className="text-gray-900">{selectedSubmission.transmission}</p>
                                            </div>
                                            <div>
                                                <span className="text-sm font-medium text-gray-500">Last Service Date:</span>
                                                <p className="text-gray-900">{new Date(selectedSubmission.lastServiceDate).toLocaleDateString()}</p>
                                            </div>
                                            <div>
                                                <span className="text-sm font-medium text-gray-500">Current Condition:</span>
                                                <p className="text-gray-900">{selectedSubmission.currentCondition}</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Owner Information */}
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-800 mb-4">Owner Information</h3>
                                        <div className="space-y-3">
                                            <div>
                                                <span className="text-sm font-medium text-gray-500">Name:</span>
                                                <p className="text-gray-900">{selectedSubmission.vehicleOwnerId?.name}</p>
                                            </div>
                                            <div>
                                                <span className="text-sm font-medium text-gray-500">Email:</span>
                                                <p className="text-gray-900">{selectedSubmission.vehicleOwnerId?.email}</p>
                                            </div>
                                            <div>
                                                <span className="text-sm font-medium text-gray-500">Submitted:</span>
                                                <p className="text-gray-900">{new Date(selectedSubmission.createdAt).toLocaleDateString()}</p>
                                            </div>
                                            <div>
                                                <span className="text-sm font-medium text-gray-500">Status:</span>
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedSubmission.status)}`}>
                                                    {getStatusText(selectedSubmission.status)}
                                                </span>
                                            </div>
                                            {selectedSubmission.rejectionReason && (
                                                <div>
                                                    <span className="text-sm font-medium text-gray-500">Rejection Reason:</span>
                                                    <p className="text-red-600">{selectedSubmission.rejectionReason}</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Actions */}
                                {selectedSubmission.status === 'pending' && (
                                    <div className="mt-8 pt-6 border-t">
                                        <div className="flex justify-end space-x-4">
                                            <button
                                                onClick={() => setSelectedSubmission(null)}
                                                className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                                            >
                                                Close
                                            </button>
                                            <button
                                                onClick={() => handleApprove(selectedSubmission._id)}
                                                className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                                            >
                                                Approve Vehicle
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* Rejection Modal */}
                                {selectedSubmission && selectedSubmission.status === 'pending' && (
                                    <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-md">
                                        <h4 className="text-sm font-medium text-red-800 mb-2">Reject Vehicle Submission</h4>
                                        <textarea
                                            value={rejectionReason}
                                            onChange={(e) => setRejectionReason(e.target.value)}
                                            placeholder="Please provide a reason for rejection..."
                                            className="w-full px-3 py-2 border border-red-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-300"
                                            rows="3"
                                        />
                                        <div className="mt-3 flex justify-end space-x-2">
                                            <button
                                                onClick={() => setRejectionReason('')}
                                                className="px-4 py-1 text-sm border border-red-300 text-red-700 rounded-md hover:bg-red-100"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                onClick={() => handleReject(selectedSubmission._id)}
                                                className="px-4 py-1 text-sm bg-red-600 text-white rounded-md hover:bg-red-700"
                                            >
                                                Reject
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
