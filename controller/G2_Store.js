const UserModel = require('../models/UserModel.js');
const Appointment = require('../models/Appointment');
const bcrypt = require('bcrypt');

module.exports = async (req, res) => {
    try {
        const { firstname, lastname, age, licenseNo, make, model, year, plateNumber, selectedAppointment } = req.body;

        // Find the user by user ID stored in the session
        const user = await UserModel.findOne({ _id: req.session.userId });
        if (!user) {
            return res.render('G2_TEST', { 
                message: 'No User Found', 
                user: null,
                isDisabled: true, // Fields disabled if no user is found
                appointmentOptions: [] 
            });
        }

        // Fetch available appointments or those linked to the current user
        const availableAppointments = await Appointment.find({
            $or: [
                { isTimeSlotAvailable: true },
            ]
        });

        // Format appointments for dropdown
        const appointmentOptions = availableAppointments.map(appt => ({
            id: appt._id.toString(),
            display: `${appt.date} - ${appt.time}`
        }));

        // Logic to determine if fields should be disabled
        const isDisabled = (
            !user.firstname || user.firstname === 'default' ||
            !user.lastname || user.lastname === 'default' ||
            user.age === 0 ||
            !user.licenseNo || user.licenseNo === 'default'
        );

        // If no appointment is selected or available, send a warning
        if (!appointmentOptions.length) {
            return res.render('G2_TEST', {
                message: 'No available appointments.',
                user,
                isDisabled,
                appointmentOptions: []
            });
        }

        // Proceed with updating the user and appointment
        if (selectedAppointment && selectedAppointment !== 'default') {

            // Reset previously booked appointments
            await Appointment.updateMany(
                { ActivateUser: req.session.userId },
                { $set: { isTimeSlotAvailable: true, ActivateUser: null } }
            );            
         
            user.firstname = firstname;
            user.lastname = lastname;
            user.age = age;

            // Hash the license number
            const saltRounds = 10;
            user.licenseNo = await bcrypt.hash(licenseNo, saltRounds);

            user.car_details = { make, model, year, plateNumber };
           
            // Update each part of car details
            user.car_details.make = req.body.car_details.make;
            user.car_details.model = req.body.car_details.model;
            user.car_details.year = req.body.car_details.year;
            user.car_details.plateNumber = req.body.car_details.plateNumber;       
            user.appointments=selectedAppointment;

            // Save user updates
            await user.save();
               // Mark the selected appointment as booked
               const appointment2 = await Appointment.findOne({ _id: selectedAppointment });
               if (appointment2) {
                   appointment2.isTimeSlotAvailable = false;
                   appointment2.ActivateUser = req.session.userId;
                   await appointment2.save();
                   
               }
               console.log('finished userasave');
        // Render the updated view
        res.render('G2_TEST', {
            message: 'Car details updated successfully.',
            user,
            isDisabled,
            appointmentOptions
        });
    }

    } catch (error) {
        console.error('Error:', error);
        res.render('G2_TEST', {
            message: 'An error occurred while updating car details.',
            user: null,
            isDisabled: true,
            appointmentOptions: []
        });
    }
};
