const mongoose = require("mongoose");

const VehicleSubmissionSchema = new mongoose.Schema(
    {
        // Vehicle Owner Information
        vehicleOwnerId: { 
            type: mongoose.Schema.Types.ObjectId, 
            ref: "User", 
            required: true 
        },
        
        // Vehicle Details
        numberPlate: { type: String, required: true, trim: true, uppercase: true },
        vehicleType: {
            type: String,
            required: true,
            enum: ["Car", "Van", "Bus", "Lorry", "Motorcycle", "SUV", "Pickup", "Three-Wheeler"],
        },
        vehicleModel: { type: String, required: true, trim: true },
        manufacturer: { type: String, required: true, trim: true },
        yearOfManufacture: { type: Number, required: true, min: 1950, max: new Date().getFullYear() },

        // Registration & Legal
        registrationNumber: { type: String, required: true, trim: true, uppercase: true },
        chassisNumber: { type: String, required: true, trim: true, uppercase: true },
        engineNumber: { type: String, required: true, trim: true, uppercase: true },
        insurancePolicyNumber: { type: String, required: true, trim: true },
        insuranceExpiry: { type: Date, required: true },
        revenueLicenseExpiry: { type: Date, required: true },

        // Specifications
        fuelType: { type: String, required: true, enum: ["Petrol", "Diesel", "Hybrid", "Electric"] },
        transmission: { type: String, required: true, enum: ["Manual", "Automatic"] },
        seatingCapacity: { type: Number, required: true, min: 1, max: 100 },

        // Maintenance & Status
        lastServiceDate: { type: Date, required: true },
        currentCondition: { type: String, required: true, enum: ["Good", "Needs Repair", "Inactive"] },

        // Submission Status
        status: { 
            type: String, 
            enum: ["pending", "approved", "rejected"], 
            default: "pending" 
        },
        
        // Admin Review
        reviewedBy: { 
            type: mongoose.Schema.Types.ObjectId, 
            ref: "User" 
        },
        reviewedAt: { type: Date },
        rejectionReason: { type: String, trim: true },
        
        // Additional Documents/Images (optional)
        documents: [{
            type: { type: String }, // insurance, license, etc.
            filename: { type: String },
            url: { type: String }
        }]
    },
    { timestamps: true }
);

module.exports = mongoose.model("VehicleSubmission", VehicleSubmissionSchema);
