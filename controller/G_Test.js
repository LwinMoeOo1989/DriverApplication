const UserModel = require('../models/UserModel');
const Appointment = require('../models/Appointment');

module.exports = async (req, res) => {
    if (!req.session.userId) {
        // Redirect to login if user is not authenticated
        return res.redirect('/auth/login');
    }

    try {
        // Fetch the user by session ID
        const user = await UserModel.findById(req.session.userId);

        if (!user) {
            return res.render('G_TEST', {
                message: 'No User Found',
                user: null,
                appointmentOptions: []
            });
        }

        // Fetch updated appointments
        const availableAppointments = await Appointment.find({
            $or: [
                { isTimeSlotAvailable: true }
            ]
        });

       
        // Format appointments for dropdown
        const appointmentOptions = availableAppointments.map(appt => ({
            id: appt._id.toString(),
            display: `${appt.date} - ${appt.time}`
        }));


        // Render the view with user data and appointment options
        res.render('G_TEST', {
            user,
            message: 'Appointment data updated successfully!',
            appointmentOptions
        });
    } catch (error) {
        console.error('Error fetching user or appointments:', error);
        res.render('G_TEST', {
            message: 'An error occurred while retrieving user data.',
            user: null,
            appointmentOptions: []
        });
    }
};
