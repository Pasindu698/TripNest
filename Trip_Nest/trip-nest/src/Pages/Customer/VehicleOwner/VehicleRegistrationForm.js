import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../../features/auth/Api';

export default function VehicleRegistrationForm() {
    const [vehicles, setVehicles] = useState([{
        type: '',
        plateNo: '',
        seats: '',
        permitNo: '',
        model: '',
        year: '',
        color: ''
    }]);
    const [driverLicenseNo, setDriverLicenseNo] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const addVehicle = () => {
        setVehicles([...vehicles, {
            type: '',
            plateNo: '',
            seats: '',
            permitNo: '',
            model: '',
            year: '',
            color: ''
        }]);
    };

    const removeVehicle = (index) => {
        if (vehicles.length > 1) {
            setVehicles(vehicles.filter((_, i) => i !== index));
        }
    };

    const updateVehicle = (index, field, value) => {
        const updated = [...vehicles];
        updated[index][field] = value;
        setVehicles(updated);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await api.post('/auth/complete-vehicle-profile', {
                driverLicenseNo,
                vehicles: vehicles.filter(v => v.type && v.plateNo && v.seats)
            });
            
            navigate('/owner/dashboard');
        } catch (err) {
            setError(err?.response?.data?.message || 'Failed to submit vehicle information');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-4xl mx-auto px-4">
                <div className="bg-white rounded-lg shadow-md p-6">
                    <h1 className="text-2xl font-bold text-gray-900 mb-6">
                        Complete Your Vehicle Owner Profile
                    </h1>
                    <p className="text-gray-600 mb-6">
                        Please provide your vehicle information to complete your registration. 
                        Your profile will be reviewed by our transport admin team.
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Driver License */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Driver License Number *
                            </label>
                            <input
                                type="text"
                                value={driverLicenseNo}
                                onChange={(e) => setDriverLicenseNo(e.target.value)}
                                required
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Enter your driver license number"
                            />
                        </div>

                        {/* Vehicles */}
                        <div>
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-lg font-semibold text-gray-900">Your Vehicles</h2>
                                <button
                                    type="button"
                                    onClick={addVehicle}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                                >
                                    Add Vehicle
                                </button>
                            </div>

                            {vehicles.map((vehicle, index) => (
                                <div key={index} className="border border-gray-200 rounded-lg p-4 mb-4">
                                    <div className="flex justify-between items-center mb-4">
                                        <h3 className="text-md font-medium text-gray-700">Vehicle {index + 1}</h3>
                                        {vehicles.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => removeVehicle(index)}
                                                className="text-red-600 hover:text-red-800"
                                            >
                                                Remove
                                            </button>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Vehicle Type *
                                            </label>
                                            <select
                                                value={vehicle.type}
                                                onChange={(e) => updateVehicle(index, 'type', e.target.value)}
                                                required
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            >
                                                <option value="">Select Type</option>
                                                <option value="car">Car</option>
                                                <option value="van">Van</option>
                                                <option value="bus">Bus</option>
                                                <option value="truck">Truck</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Plate Number *
                                            </label>
                                            <input
                                                type="text"
                                                value={vehicle.plateNo}
                                                onChange={(e) => updateVehicle(index, 'plateNo', e.target.value)}
                                                required
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                placeholder="ABC-1234"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Number of Seats *
                                            </label>
                                            <input
                                                type="number"
                                                value={vehicle.seats}
                                                onChange={(e) => updateVehicle(index, 'seats', e.target.value)}
                                                required
                                                min="1"
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                placeholder="4"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Permit Number
                                            </label>
                                            <input
                                                type="text"
                                                value={vehicle.permitNo}
                                                onChange={(e) => updateVehicle(index, 'permitNo', e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                placeholder="Permit number if applicable"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Model
                                            </label>
                                            <input
                                                type="text"
                                                value={vehicle.model}
                                                onChange={(e) => updateVehicle(index, 'model', e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                placeholder="Toyota Camry"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Year
                                            </label>
                                            <input
                                                type="number"
                                                value={vehicle.year}
                                                onChange={(e) => updateVehicle(index, 'year', e.target.value)}
                                                min="1990"
                                                max="2024"
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                placeholder="2020"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Color
                                            </label>
                                            <input
                                                type="text"
                                                value={vehicle.color}
                                                onChange={(e) => updateVehicle(index, 'color', e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                placeholder="White"
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                                {error}
                            </div>
                        )}

                        <div className="flex justify-end space-x-4">
                            <button
                                type="button"
                                onClick={() => navigate('/home')}
                                className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                            >
                                Skip for Now
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                            >
                                {loading ? 'Submitting...' : 'Submit Profile'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
