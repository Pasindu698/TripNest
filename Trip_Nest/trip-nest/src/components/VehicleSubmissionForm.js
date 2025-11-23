import React, { useState } from 'react';
import { api } from '../features/auth/Api';

export default function VehicleSubmissionForm({ onClose, onSuccess }) {
    const [form, setForm] = useState({
        numberPlate: "",
        vehicleType: "",
        vehicleModel: "",
        manufacturer: "",
        yearOfManufacture: "",
        registrationNumber: "",
        chassisNumber: "",
        engineNumber: "",
        insurancePolicyNumber: "",
        insuranceExpiry: "",
        revenueLicenseExpiry: "",
        fuelType: "",
        transmission: "",
        seatingCapacity: "",
        lastServiceDate: "",
        currentCondition: ""
    });

    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const currentYear = new Date().getFullYear();
    const todayStr = new Date().toISOString().split('T')[0];

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
        
        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: "" }));
        }
    };

    const validateForm = () => {
        const newErrors = {};
        
        if (!form.numberPlate.trim()) newErrors.numberPlate = "Required";
        if (!form.vehicleType) newErrors.vehicleType = "Required";
        if (!form.vehicleModel.trim()) newErrors.vehicleModel = "Required";
        if (!form.manufacturer.trim()) newErrors.manufacturer = "Required";
        if (!form.yearOfManufacture) newErrors.yearOfManufacture = "Required";
        if (!form.registrationNumber.trim()) newErrors.registrationNumber = "Required";
        if (!form.chassisNumber.trim()) newErrors.chassisNumber = "Required";
        if (!form.engineNumber.trim()) newErrors.engineNumber = "Required";
        if (!form.insurancePolicyNumber.trim()) newErrors.insurancePolicyNumber = "Required";
        if (!form.insuranceExpiry) newErrors.insuranceExpiry = "Required";
        if (!form.revenueLicenseExpiry) newErrors.revenueLicenseExpiry = "Required";
        if (!form.fuelType) newErrors.fuelType = "Required";
        if (!form.transmission) newErrors.transmission = "Required";
        if (!form.seatingCapacity) newErrors.seatingCapacity = "Required";
        if (!form.lastServiceDate) newErrors.lastServiceDate = "Required";
        if (!form.currentCondition) newErrors.currentCondition = "Required";

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) return;

        try {
            setLoading(true);
            console.log('Submitting vehicle data:', form);
            const response = await api.post('/vehicle-submissions/submit', form);
            console.log('Submission response:', response);
            alert('Vehicle submitted for approval!');
            onSuccess?.();
            onClose();
        } catch (error) {
            console.error('Submit vehicle failed:', error);
            console.error('Error response:', error.response);
            if (error.response?.data?.errors) {
                setErrors(error.response.data.errors);
            } else {
                alert(error.response?.data?.error || 'Failed to submit vehicle');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-gray-900">Submit Vehicle for Approval</h2>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-gray-600"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Vehicle Details */}
                        <div>
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Vehicle Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Number Plate *
                                    </label>
                                    <input
                                        type="text"
                                        name="numberPlate"
                                        value={form.numberPlate}
                                        onChange={handleChange}
                                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                                            errors.numberPlate ? 'border-red-500 focus:ring-red-300' : 'border-gray-300 focus:ring-blue-300'
                                        }`}
                                        placeholder="e.g., WP CAE 1234"
                                    />
                                    {errors.numberPlate && <p className="text-red-500 text-sm mt-1">{errors.numberPlate}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Vehicle Type *
                                    </label>
                                    <select
                                        name="vehicleType"
                                        value={form.vehicleType}
                                        onChange={handleChange}
                                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                                            errors.vehicleType ? 'border-red-500 focus:ring-red-300' : 'border-gray-300 focus:ring-blue-300'
                                        }`}
                                    >
                                        <option value="">Select Type</option>
                                        {["Car", "Van", "Bus", "Lorry", "Motorcycle", "SUV", "Pickup", "Three-Wheeler"].map(type => (
                                            <option key={type} value={type}>{type}</option>
                                        ))}
                                    </select>
                                    {errors.vehicleType && <p className="text-red-500 text-sm mt-1">{errors.vehicleType}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Vehicle Model *
                                    </label>
                                    <input
                                        type="text"
                                        name="vehicleModel"
                                        value={form.vehicleModel}
                                        onChange={handleChange}
                                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                                            errors.vehicleModel ? 'border-red-500 focus:ring-red-300' : 'border-gray-300 focus:ring-blue-300'
                                        }`}
                                        placeholder="e.g., Toyota Prius"
                                    />
                                    {errors.vehicleModel && <p className="text-red-500 text-sm mt-1">{errors.vehicleModel}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Manufacturer *
                                    </label>
                                    <input
                                        type="text"
                                        name="manufacturer"
                                        value={form.manufacturer}
                                        onChange={handleChange}
                                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                                            errors.manufacturer ? 'border-red-500 focus:ring-red-300' : 'border-gray-300 focus:ring-blue-300'
                                        }`}
                                        placeholder="e.g., Toyota"
                                    />
                                    {errors.manufacturer && <p className="text-red-500 text-sm mt-1">{errors.manufacturer}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Year of Manufacture *
                                    </label>
                                    <input
                                        type="number"
                                        name="yearOfManufacture"
                                        value={form.yearOfManufacture}
                                        onChange={handleChange}
                                        min="1950"
                                        max={currentYear}
                                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                                            errors.yearOfManufacture ? 'border-red-500 focus:ring-red-300' : 'border-gray-300 focus:ring-blue-300'
                                        }`}
                                    />
                                    {errors.yearOfManufacture && <p className="text-red-500 text-sm mt-1">{errors.yearOfManufacture}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Seating Capacity *
                                    </label>
                                    <input
                                        type="number"
                                        name="seatingCapacity"
                                        value={form.seatingCapacity}
                                        onChange={handleChange}
                                        min="1"
                                        max="100"
                                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                                            errors.seatingCapacity ? 'border-red-500 focus:ring-red-300' : 'border-gray-300 focus:ring-blue-300'
                                        }`}
                                    />
                                    {errors.seatingCapacity && <p className="text-red-500 text-sm mt-1">{errors.seatingCapacity}</p>}
                                </div>
                            </div>
                        </div>

                        {/* Registration & Legal */}
                        <div>
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Registration & Legal</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Registration Number *
                                    </label>
                                    <input
                                        type="text"
                                        name="registrationNumber"
                                        value={form.registrationNumber}
                                        onChange={handleChange}
                                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                                            errors.registrationNumber ? 'border-red-500 focus:ring-red-300' : 'border-gray-300 focus:ring-blue-300'
                                        }`}
                                        placeholder="e.g., ABC-1234"
                                    />
                                    {errors.registrationNumber && <p className="text-red-500 text-sm mt-1">{errors.registrationNumber}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Chassis Number *
                                    </label>
                                    <input
                                        type="text"
                                        name="chassisNumber"
                                        value={form.chassisNumber}
                                        onChange={handleChange}
                                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                                            errors.chassisNumber ? 'border-red-500 focus:ring-red-300' : 'border-gray-300 focus:ring-blue-300'
                                        }`}
                                    />
                                    {errors.chassisNumber && <p className="text-red-500 text-sm mt-1">{errors.chassisNumber}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Engine Number *
                                    </label>
                                    <input
                                        type="text"
                                        name="engineNumber"
                                        value={form.engineNumber}
                                        onChange={handleChange}
                                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                                            errors.engineNumber ? 'border-red-500 focus:ring-red-300' : 'border-gray-300 focus:ring-blue-300'
                                        }`}
                                    />
                                    {errors.engineNumber && <p className="text-red-500 text-sm mt-1">{errors.engineNumber}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Insurance Policy Number *
                                    </label>
                                    <input
                                        type="text"
                                        name="insurancePolicyNumber"
                                        value={form.insurancePolicyNumber}
                                        onChange={handleChange}
                                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                                            errors.insurancePolicyNumber ? 'border-red-500 focus:ring-red-300' : 'border-gray-300 focus:ring-blue-300'
                                        }`}
                                    />
                                    {errors.insurancePolicyNumber && <p className="text-red-500 text-sm mt-1">{errors.insurancePolicyNumber}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Insurance Expiry Date *
                                    </label>
                                    <input
                                        type="date"
                                        name="insuranceExpiry"
                                        value={form.insuranceExpiry}
                                        onChange={handleChange}
                                        min={todayStr}
                                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                                            errors.insuranceExpiry ? 'border-red-500 focus:ring-red-300' : 'border-gray-300 focus:ring-blue-300'
                                        }`}
                                    />
                                    {errors.insuranceExpiry && <p className="text-red-500 text-sm mt-1">{errors.insuranceExpiry}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Revenue License Expiry Date *
                                    </label>
                                    <input
                                        type="date"
                                        name="revenueLicenseExpiry"
                                        value={form.revenueLicenseExpiry}
                                        onChange={handleChange}
                                        min={todayStr}
                                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                                            errors.revenueLicenseExpiry ? 'border-red-500 focus:ring-red-300' : 'border-gray-300 focus:ring-blue-300'
                                        }`}
                                    />
                                    {errors.revenueLicenseExpiry && <p className="text-red-500 text-sm mt-1">{errors.revenueLicenseExpiry}</p>}
                                </div>
                            </div>
                        </div>

                        {/* Specifications */}
                        <div>
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Specifications</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Fuel Type *
                                    </label>
                                    <select
                                        name="fuelType"
                                        value={form.fuelType}
                                        onChange={handleChange}
                                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                                            errors.fuelType ? 'border-red-500 focus:ring-red-300' : 'border-gray-300 focus:ring-blue-300'
                                        }`}
                                    >
                                        <option value="">Select Fuel Type</option>
                                        {["Petrol", "Diesel", "Hybrid", "Electric"].map(type => (
                                            <option key={type} value={type}>{type}</option>
                                        ))}
                                    </select>
                                    {errors.fuelType && <p className="text-red-500 text-sm mt-1">{errors.fuelType}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Transmission *
                                    </label>
                                    <select
                                        name="transmission"
                                        value={form.transmission}
                                        onChange={handleChange}
                                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                                            errors.transmission ? 'border-red-500 focus:ring-red-300' : 'border-gray-300 focus:ring-blue-300'
                                        }`}
                                    >
                                        <option value="">Select Transmission</option>
                                        {["Manual", "Automatic"].map(type => (
                                            <option key={type} value={type}>{type}</option>
                                        ))}
                                    </select>
                                    {errors.transmission && <p className="text-red-500 text-sm mt-1">{errors.transmission}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Last Service Date *
                                    </label>
                                    <input
                                        type="date"
                                        name="lastServiceDate"
                                        value={form.lastServiceDate}
                                        onChange={handleChange}
                                        max={todayStr}
                                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                                            errors.lastServiceDate ? 'border-red-500 focus:ring-red-300' : 'border-gray-300 focus:ring-blue-300'
                                        }`}
                                    />
                                    {errors.lastServiceDate && <p className="text-red-500 text-sm mt-1">{errors.lastServiceDate}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Current Condition *
                                    </label>
                                    <select
                                        name="currentCondition"
                                        value={form.currentCondition}
                                        onChange={handleChange}
                                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                                            errors.currentCondition ? 'border-red-500 focus:ring-red-300' : 'border-gray-300 focus:ring-blue-300'
                                        }`}
                                    >
                                        <option value="">Select Condition</option>
                                        {["Good", "Needs Repair", "Inactive"].map(condition => (
                                            <option key={condition} value={condition}>{condition}</option>
                                        ))}
                                    </select>
                                    {errors.currentCondition && <p className="text-red-500 text-sm mt-1">{errors.currentCondition}</p>}
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex justify-end gap-4 pt-6 border-t">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                            >
                                {loading ? 'Submitting...' : 'Submit for Approval'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
