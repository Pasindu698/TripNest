import React, { useState, useEffect } from 'react';
import { api } from '../../../features/auth/Api';

export default function VehicleOwnerApproval() {
    const [vehicleOwners, setVehicleOwners] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, pending, approved, rejected
    const [actionLoading, setActionLoading] = useState(null);

    useEffect(() => {
        fetchVehicleOwners();
    }, []);

    const fetchVehicleOwners = async () => {
        try {
            const { data } = await api.get('/api/vehicle-owners/pending');
            setVehicleOwners(data.vehicleOwners || []);
        } catch (err) {
            console.error('Failed to fetch vehicle owners:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleApproval = async (userId, action) => {
        setActionLoading(userId);
        try {
            await api.patch(`/api/vehicle-owners/${userId}/${action}`);
            await fetchVehicleOwners(); // Refresh the list
        } catch (err) {
            console.error(`Failed to ${action} vehicle owner:`, err);
            alert(`Failed to ${action} vehicle owner`);
        } finally {
            setActionLoading(null);
        }
    };

    const filteredOwners = vehicleOwners.filter(owner => {
        const status = owner.profiles?.vehicleOwner?.status || 'pending';
        if (filter === 'all') return true;
        return status === filter;
    });

    const getStatusColor = (status) => {
        switch (status) {
            case 'approved': return 'text-green-600 bg-green-100';
            case 'rejected': return 'text-red-600 bg-red-100';
            case 'pending': return 'text-yellow-600 bg-yellow-100';
            default: return 'text-gray-600 bg-gray-100';
        }
    };

    if (loading) {
        return (
            <div className="p-6">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            </div>
        );
    }

    return (
        <div className="p-6">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Vehicle Owner Approvals</h1>
                <p className="text-gray-600">Review and approve vehicle owner registrations</p>
            </div>

            {/* Filter Tabs */}
            <div className="mb-6">
                <div className="border-b border-gray-200">
                    <nav className="-mb-px flex space-x-8">
                        {[
                            { key: 'all', label: 'All', count: vehicleOwners.length },
                            { key: 'pending', label: 'Pending', count: vehicleOwners.filter(o => (o.profiles?.vehicleOwner?.status || 'pending') === 'pending').length },
                            { key: 'approved', label: 'Approved', count: vehicleOwners.filter(o => o.profiles?.vehicleOwner?.status === 'approved').length },
                            { key: 'rejected', label: 'Rejected', count: vehicleOwners.filter(o => o.profiles?.vehicleOwner?.status === 'rejected').length }
                        ].map(tab => (
                            <button
                                key={tab.key}
                                onClick={() => setFilter(tab.key)}
                                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                                    filter === tab.key
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                            >
                                {tab.label} ({tab.count})
                            </button>
                        ))}
                    </nav>
                </div>
            </div>

            {/* Vehicle Owners List */}
            <div className="space-y-4">
                {filteredOwners.length === 0 ? (
                    <div className="text-center py-12">
                        <p className="text-gray-500">No vehicle owners found</p>
                    </div>
                ) : (
                    filteredOwners.map(owner => {
                        const vehicleOwnerProfile = owner.profiles?.vehicleOwner;
                        const status = vehicleOwnerProfile?.status || 'pending';
                        const vehicles = vehicleOwnerProfile?.vehicles || [];

                        return (
                            <div key={owner._id} className="bg-white rounded-lg shadow-md p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-900">{owner.name}</h3>
                                        <p className="text-gray-600">{owner.email}</p>
                                        <p className="text-sm text-gray-500">Username: {owner.username}</p>
                                    </div>
                                    <div className="flex items-center space-x-3">
                                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(status)}`}>
                                            {status.charAt(0).toUpperCase() + status.slice(1)}
                                        </span>
                                        {status === 'pending' && (
                                            <div className="flex space-x-2">
                                                <button
                                                    onClick={() => handleApproval(owner._id, 'approve')}
                                                    disabled={actionLoading === owner._id}
                                                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
                                                >
                                                    {actionLoading === owner._id ? 'Processing...' : 'Approve'}
                                                </button>
                                                <button
                                                    onClick={() => handleApproval(owner._id, 'reject')}
                                                    disabled={actionLoading === owner._id}
                                                    className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
                                                >
                                                    {actionLoading === owner._id ? 'Processing...' : 'Reject'}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Driver License */}
                                <div className="mb-4">
                                    <h4 className="text-md font-medium text-gray-900 mb-2">Driver License</h4>
                                    <p className="text-gray-700">{vehicleOwnerProfile?.driverLicenseNo || 'Not provided'}</p>
                                </div>

                                {/* Vehicles */}
                                <div>
                                    <h4 className="text-md font-medium text-gray-900 mb-2">Vehicles ({vehicles.length})</h4>
                                    {vehicles.length > 0 ? (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {vehicles.map((vehicle, index) => (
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
                                                                {vehicle.color && ` • ${vehicle.color}`}
                                                            </p>
                                                            {vehicle.permitNo && (
                                                                <p className="text-sm text-gray-500">
                                                                    Permit: {vehicle.permitNo}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-gray-500">No vehicles registered</p>
                                    )}
                                </div>

                                {/* Registration Date */}
                                <div className="mt-4 pt-4 border-t border-gray-200">
                                    <p className="text-sm text-gray-500">
                                        Registered: {new Date(owner.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
