const UserModel = require('../models/UserModel.js');
const AppointmentModel = require('../models/Appointment.js');
const mongoose = require('mongoose'); // Import mongoose for ObjectId validation

module.exports = async (req, res) => {
    try {
        const { userId, result, comment } = req.body;
        const selectedDate = req.body.date || new Date().toISOString().split('T')[0];

        // Validate that userId exists
        if (!userId) {
            return res.render('examiner', { 
                message: 'User ID is missing.', 
                appointments: [], 
                selectedDate
            });
        }

        // Find the user by userId
        const user = await UserModel.findById(userId);
        if (!user) {
            return res.render('examiner', { 
                message: 'User Not Found.', 
                appointments: [], 
                selectedDate
            });
        }

        if(user.testType=="G2")
        {
        // Update user details
        if (result) user.result = result;
        if (comment) user.comment = comment;
        user.examiner = req.session.userId; // Set the examiner field to the current login user ID
        }
        else{
            if (result) user.gresult = result;
            if (comment) user.gcomment = comment;
            user.gexaminer = req.session.userId;
        }
        // Save the updates
        await user.save();

        // Fetch appointments for the selected date
        const appointments = await AppointmentModel.find({ 
            date: selectedDate, 
            ActivateUser: { $exists: true, $ne: null } 
        });

        // Fetch user details for each appointment's ActivateUser ID
        const populatedAppointments = await Promise.all(
            appointments.map(async (appointment) => {
                if (mongoose.Types.ObjectId.isValid(appointment.ActivateUser)) {
                    const activateUser = await UserModel.findById(appointment.ActivateUser).lean();
                    return {
                        ...appointment.toObject(),
                        ActivateUserDetails: activateUser || null,
                    };
                }
                return {
                    ...appointment.toObject(),
                    ActivateUserDetails: null,
                };
            })
        );

        res.render('examiner', {
            message: 'User Data Successfully Updated.',
            appointments: populatedAppointments,
            selectedDate
        });

    } catch (error) {
        console.error('Error:', error);
        res.render('examiner', {
            message: 'An error occurred while updating user data.',
            appointments: [], // Fallback to an empty array on error
            selectedDate: new Date().toISOString().split('T')[0]
        });
    }
};
