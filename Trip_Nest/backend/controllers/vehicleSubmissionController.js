const VehicleSubmission = require("../models/VehicleSubmission");
const Vehicle = require("../models/Vehicle");
const mongoose = require("mongoose");

// Submit a vehicle for approval (vehicle owner)
exports.submitVehicle = async (req, res) => {
    try {
        const userId = req.user.sub;
        console.log('Vehicle submission request from user:', userId);
        console.log('Request body:', req.body);
        const {
            numberPlate,
            vehicleType,
            vehicleModel,
            manufacturer,
            yearOfManufacture,
            registrationNumber,
            chassisNumber,
            engineNumber,
            insurancePolicyNumber,
            insuranceExpiry,
            revenueLicenseExpiry,
            fuelType,
            transmission,
            seatingCapacity,
            lastServiceDate,
            currentCondition
        } = req.body;

        // Validation
        const errors = {};
        if (!numberPlate?.trim()) errors.numberPlate = "Required";
        if (!vehicleType) errors.vehicleType = "Required";
        if (!vehicleModel?.trim()) errors.vehicleModel = "Required";
        if (!manufacturer?.trim()) errors.manufacturer = "Required";
        if (!yearOfManufacture) errors.yearOfManufacture = "Required";
        if (!registrationNumber?.trim()) errors.registrationNumber = "Required";
        if (!chassisNumber?.trim()) errors.chassisNumber = "Required";
        if (!engineNumber?.trim()) errors.engineNumber = "Required";
        if (!insurancePolicyNumber?.trim()) errors.insurancePolicyNumber = "Required";
        if (!insuranceExpiry) errors.insuranceExpiry = "Required";
        if (!revenueLicenseExpiry) errors.revenueLicenseExpiry = "Required";
        if (!fuelType) errors.fuelType = "Required";
        if (!transmission) errors.transmission = "Required";
        if (!seatingCapacity) errors.seatingCapacity = "Required";
        if (!lastServiceDate) errors.lastServiceDate = "Required";
        if (!currentCondition) errors.currentCondition = "Required";

        if (Object.keys(errors).length) {
            return res.status(400).json({ errors });
        }

        // Check if vehicle owner already has a pending submission for this plate
        const existingSubmission = await VehicleSubmission.findOne({
            vehicleOwnerId: userId,
            numberPlate: numberPlate.toUpperCase().trim(),
            status: "pending"
        });

        if (existingSubmission) {
            return res.status(400).json({ 
                error: "You already have a pending submission for this vehicle plate number" 
            });
        }

        // Check if vehicle already exists in main database
        const existingVehicle = await Vehicle.findOne({
            numberPlate: numberPlate.toUpperCase().trim()
        });

        if (existingVehicle) {
            return res.status(400).json({ 
                error: "A vehicle with this plate number already exists in the system" 
            });
        }

        const submission = await VehicleSubmission.create({
            vehicleOwnerId: userId,
            numberPlate: numberPlate.toUpperCase().trim(),
            vehicleType,
            vehicleModel: vehicleModel.trim(),
            manufacturer: manufacturer.trim(),
            yearOfManufacture: Number(yearOfManufacture),
            registrationNumber: registrationNumber.toUpperCase().trim(),
            chassisNumber: chassisNumber.toUpperCase().trim(),
            engineNumber: engineNumber.toUpperCase().trim(),
            insurancePolicyNumber: insurancePolicyNumber.trim(),
            insuranceExpiry: new Date(insuranceExpiry),
            revenueLicenseExpiry: new Date(revenueLicenseExpiry),
            fuelType,
            transmission,
            seatingCapacity: Number(seatingCapacity),
            lastServiceDate: new Date(lastServiceDate),
            currentCondition,
            status: "pending"
        });

        res.status(201).json({ 
            message: "Vehicle submitted for approval",
            submissionId: submission._id 
        });

    } catch (error) {
        console.error("Submit vehicle failed:", error);
        console.error("Error details:", error.message);
        res.status(500).json({ error: "Server error" });
    }
};

// Get vehicle submissions for admin
exports.getVehicleSubmissions = async (req, res) => {
    try {
        const { status } = req.query;
        
        let query = {};
        if (status && status !== 'all') {
            query.status = status;
        }

        const submissions = await VehicleSubmission.find(query)
            .populate('vehicleOwnerId', 'name email')
            .populate('reviewedBy', 'name')
            .sort({ createdAt: -1 })
            .lean();

        res.json({ submissions });
    } catch (error) {
        console.error("Get vehicle submissions failed:", error);
        res.status(500).json({ error: "Server error" });
    }
};

// Get vehicle submissions for vehicle owner
exports.getMyVehicleSubmissions = async (req, res) => {
    try {
        const userId = req.user.sub;
        
        const submissions = await VehicleSubmission.find({ vehicleOwnerId: userId })
            .populate('reviewedBy', 'name')
            .sort({ createdAt: -1 })
            .lean();

        res.json({ submissions });
    } catch (error) {
        console.error("Get my vehicle submissions failed:", error);
        res.status(500).json({ error: "Server error" });
    }
};

// Approve vehicle submission (admin)
exports.approveVehicleSubmission = async (req, res) => {
    try {
        const { submissionId } = req.params;
        const adminId = req.user.sub;

        if (!mongoose.isValidObjectId(submissionId)) {
            return res.status(400).json({ error: "Invalid submission ID" });
        }

        const submission = await VehicleSubmission.findById(submissionId);
        if (!submission) {
            return res.status(404).json({ error: "Submission not found" });
        }

        if (submission.status !== "pending") {
            return res.status(400).json({ error: "Submission has already been processed" });
        }

        // Check if vehicle already exists in main database
        const existingVehicle = await Vehicle.findOne({
            numberPlate: submission.numberPlate
        });

        if (existingVehicle) {
            return res.status(400).json({ 
                error: "A vehicle with this plate number already exists in the system" 
            });
        }

        // Create vehicle in main database
        const vehicle = await Vehicle.create({
            numberPlate: submission.numberPlate,
            vehicleType: submission.vehicleType,
            vehicleModel: submission.vehicleModel,
            manufacturer: submission.manufacturer,
            yearOfManufacture: submission.yearOfManufacture,
            registrationNumber: submission.registrationNumber,
            chassisNumber: submission.chassisNumber,
            engineNumber: submission.engineNumber,
            insurancePolicyNumber: submission.insurancePolicyNumber,
            insuranceExpiry: submission.insuranceExpiry,
            revenueLicenseExpiry: submission.revenueLicenseExpiry,
            fuelType: submission.fuelType,
            transmission: submission.transmission,
            seatingCapacity: submission.seatingCapacity,
            lastServiceDate: submission.lastServiceDate,
            currentCondition: submission.currentCondition,
            assignedDriverId: submission.vehicleOwnerId // Temporary assignment to vehicle owner
        });

        // Update submission status
        submission.status = "approved";
        submission.reviewedBy = adminId;
        submission.reviewedAt = new Date();
        await submission.save();

        res.json({ 
            message: "Vehicle approved and added to system",
            vehicleId: vehicle._id 
        });

    } catch (error) {
        console.error("Approve vehicle submission failed:", error);
        res.status(500).json({ error: "Server error" });
    }
};

// Reject vehicle submission (admin)
exports.rejectVehicleSubmission = async (req, res) => {
    try {
        const { submissionId } = req.params;
        const adminId = req.user.sub;
        const { rejectionReason } = req.body;

        if (!mongoose.isValidObjectId(submissionId)) {
            return res.status(400).json({ error: "Invalid submission ID" });
        }

        const submission = await VehicleSubmission.findById(submissionId);
        if (!submission) {
            return res.status(404).json({ error: "Submission not found" });
        }

        if (submission.status !== "pending") {
            return res.status(400).json({ error: "Submission has already been processed" });
        }

        // Update submission status
        submission.status = "rejected";
        submission.reviewedBy = adminId;
        submission.reviewedAt = new Date();
        submission.rejectionReason = rejectionReason || "No reason provided";
        await submission.save();

        res.json({ message: "Vehicle submission rejected" });

    } catch (error) {
        console.error("Reject vehicle submission failed:", error);
        res.status(500).json({ error: "Server error" });
    }
};

// Get single vehicle submission details
exports.getVehicleSubmission = async (req, res) => {
    try {
        const { submissionId } = req.params;

        if (!mongoose.isValidObjectId(submissionId)) {
            return res.status(400).json({ error: "Invalid submission ID" });
        }

        const submission = await VehicleSubmission.findById(submissionId)
            .populate('vehicleOwnerId', 'name email phone')
            .populate('reviewedBy', 'name')
            .lean();

        if (!submission) {
            return res.status(404).json({ error: "Submission not found" });
        }

        res.json({ submission });
    } catch (error) {
        console.error("Get vehicle submission failed:", error);
        res.status(500).json({ error: "Server error" });
    }
};
