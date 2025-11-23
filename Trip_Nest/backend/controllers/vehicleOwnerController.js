const User = require("../models/User");

// Get all vehicle owners with their profiles
exports.getVehicleOwners = async (req, res) => {
    try {
        const vehicleOwners = await User.find({
            roles: { $in: ['vehicle_owner'] },
            'profiles.vehicleOwner': { $exists: true }
        }).select('name email username profiles.vehicleOwner createdAt');

        return res.json({ vehicleOwners });
    } catch (err) {
        console.error("getVehicleOwners error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};

// Get pending vehicle owners
exports.getPendingVehicleOwners = async (req, res) => {
    try {
        const vehicleOwners = await User.find({
            roles: { $in: ['vehicle_owner'] },
            'profiles.vehicleOwner.status': 'pending'
        }).select('name email username profiles.vehicleOwner createdAt');

        return res.json({ vehicleOwners });
    } catch (err) {
        console.error("getPendingVehicleOwners error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};

// Approve or reject vehicle owner
exports.updateVehicleOwnerStatus = async (req, res) => {
    try {
        const { userId } = req.params;
        const { action } = req.params; // 'approve' or 'reject'
        
        if (!['approve', 'reject'].includes(action)) {
            return res.status(400).json({ message: "Invalid action. Use 'approve' or 'reject'" });
        }

        const status = action === 'approve' ? 'approved' : 'rejected';
        
        const user = await User.findByIdAndUpdate(
            userId,
            { 
                $set: { 
                    'profiles.vehicleOwner.status': status 
                } 
            },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({ message: "Vehicle owner not found" });
        }

        return res.json({ 
            message: `Vehicle owner ${action}d successfully`,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                status: user.profiles.vehicleOwner.status
            }
        });
    } catch (err) {
        console.error("updateVehicleOwnerStatus error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};

// Complete vehicle owner profile (called after signup)
exports.completeVehicleProfile = async (req, res) => {
    try {
        const { driverLicenseNo, vehicles } = req.body;
        const userId = req.user.sub;

        if (!driverLicenseNo || !vehicles || vehicles.length === 0) {
            return res.status(400).json({ message: "Driver license and at least one vehicle required" });
        }

        const user = await User.findByIdAndUpdate(
            userId,
            {
                $set: {
                    'profiles.vehicleOwner': {
                        driverLicenseNo,
                        vehicles,
                        status: 'pending'
                    }
                }
            },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.json({ 
            message: "Vehicle profile completed successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                profiles: user.profiles
            }
        });
    } catch (err) {
        console.error("completeVehicleProfile error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};
