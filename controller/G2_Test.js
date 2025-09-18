const UserModel = require('../models/UserModel');
const Appointment = require('../models/Appointment');

module.exports = async (req, res) => {

  if (!req.session.userId) {
        // Redirect to login if user is not authenticated
        return res.redirect('/auth/login');
    }

    try {
      // Fetch user by session userId
      const user = await UserModel.findById(req.session.userId);

      // Fetch available appointments or appointments linked to the current user
      const availableAppointments = await Appointment.find({
        $or: [
          { isTimeSlotAvailable: true }, // Include available appointments
          { ActivateUser: req.session.userId } // Include appointments linked to the current user
        ]
      });

      if (user) {
        
        // Filter unique appointments based on date and time
        const uniqueAppointments = [];
        const uniqueCheck = new Set();

        availableAppointments.forEach(appt => {
          const key = `${appt.date}-${appt.time}`;
          if (!uniqueCheck.has(key)) {
            uniqueCheck.add(key);
            uniqueAppointments.push({
              id: appt._id.toString(), // Use appointment ID for value
              display: `${appt.date} - ${appt.time}`, // Display date and time
            });
          }
        });

        // Check if user fields are still set to default values
        const isDisabled = (
          user.firstname !== 'default' ||
          user.lastname !== 'default' ||
          user.age !== 0 ||
          user.licenseNo !== 'ABC123' ||
          user.appointments !== 'default'
        );


        // Render the G2_test page with user data and appointments
        return res.render('G2_test', {
          user,
          isDisabled,
          appointmentOptions: uniqueAppointments // Pass filtered appointment options
        });
      }

      // If user not found, redirect to login
      return res.redirect('/auth/login');
    } catch (error) {
      console.error('Error fetching user or appointments:', error);

      // Render an error page or redirect to login with error message
      return res.status(500).send('An error occurred while loading the page.');
    }
  }

  