import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../features/auth/AuthContext';
import { api } from '../../../features/auth/Api';
import { useNavigate } from 'react-router-dom';
import VehicleSubmissionForm from '../../../components/VehicleSubmissionForm';

export default function VehicleOwnerDashboard() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submissions, setSubmissions] = useState([]);
    const [showVehicleForm, setShowVehicleForm] = useState(false);

    useEffect(() => {
        fetchProfile();
        fetchSubmissions();
    }, []);

    const fetchProfile = async () => {
        try {
            const { data } = await api.get('/auth/me');
            setProfile(data.user);
        } catch (err) {
            console.error('Failed to fetch profile:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchSubmissions = async () => {
        try {
            const { data } = await api.get('/vehicle-submissions/my-submissions');
            setSubmissions(data.submissions || []);
        } catch (err) {
            console.error('Failed to fetch submissions:', err);
        }
    };

    const handleVehicleSubmissionSuccess = () => {
        fetchSubmissions();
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
            case 'pending': return 'Pending Review';
            default: return 'Unknown';
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading your profile...</p>
                </div>
            </div>
        );
    }

    const vehicleOwnerProfile = profile?.profiles?.vehicleOwner;
    const status = vehicleOwnerProfile?.status || 'pending';

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-6xl mx-auto px-4">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Vehicle Owner Dashboard</h1>
                    <p className="text-gray-600 mt-2">Manage your vehicle fleet and bookings</p>
                </div>


                {/* Profile Information */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Driver License Info */}
                    <div className="bg-white rounded-lg shadow-md p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Driver License</h3>
                        <div className="space-y-2">
                            <div>
                                <span className="text-sm font-medium text-gray-500">License Number:</span>
                                <p className="text-gray-900">{vehicleOwnerProfile?.driverLicenseNo || 'Not provided'}</p>
                            </div>
                        </div>
                    </div>

                    {/* Vehicles Summary */}
                    <div className="bg-white rounded-lg shadow-md p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Vehicles</h3>
                        <div className="space-y-3">
                            {vehicleOwnerProfile?.vehicles?.length > 0 ? (
                                vehicleOwnerProfile.vehicles.map((vehicle, index) => (
                                    <div key={index} className="border border-gray-200 rounded-md p-3">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="font-medium text-gray-900 capitalize">
                                                    {vehicle.type} - {vehicle.plateNo}
                                                </p>
                                                <p className="text-sm text-gray-600">
                                                    {vehicle.seats} seats
                                                    {vehicle.model && ` • ${vehicle.model}`}
                                                    {vehicle.year && ` • ${vehicle.year}`}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-gray-500">No vehicles registered</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Vehicle Submissions */}
                <div className="mt-6 bg-white rounded-lg shadow-md p-6">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-gray-900">Vehicle Submissions</h3>
                        <button 
                            onClick={() => setShowVehicleForm(true)}
                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                        >
                            Submit New Vehicle
                        </button>
                    </div>
                    
                    {submissions.length > 0 ? (
                        <div className="space-y-3">
                            {submissions.map((submission) => (
                                <div key={submission._id} className="border border-gray-200 rounded-md p-4">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="font-medium text-gray-900">
                                                {submission.vehicleType} - {submission.numberPlate}
                                            </p>
                                            <p className="text-sm text-gray-600">
                                                {submission.vehicleModel} • {submission.seatingCapacity} seats
                                            </p>
                                            <p className="text-xs text-gray-500 mt-1">
                                                Submitted: {new Date(submission.createdAt).toLocaleDateString()}
                                            </p>
                                            {submission.rejectionReason && (
                                                <p className="text-xs text-red-600 mt-1">
                                                    Rejection reason: {submission.rejectionReason}
                                                </p>
                                            )}
                                        </div>
                                        <div className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(submission.status)}`}>
                                            {getStatusText(submission.status)}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-gray-500">No vehicle submissions yet</p>
                    )}
                </div>

            </div>
            
            {/* Vehicle Submission Form Modal */}
            {showVehicleForm && (
                <VehicleSubmissionForm
                    onClose={() => setShowVehicleForm(false)}
                    onSuccess={handleVehicleSubmissionSuccess}
                />
            )}
        </div>
    );
}
