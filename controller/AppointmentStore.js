const Appointment = require('../models/Appointment');

module.exports = async (req, res) => {
    const { date, timeSlots } = req.body;

    try {
        // Ensure at least one time slot is selected
        if (!timeSlots || timeSlots.length === 0) {
            req.flash('validationErrors', ['Please select at least one time slot.']);
            return res.redirect('/appointments/create');
        }

        // Check if any of the selected time slots are already booked
        const existingAppointments = await Appointment.find({
            date,
            time: { $in: timeSlots },
        });

        if (existingAppointments.length > 0) {
            const errorMessages = existingAppointments.map(
                (appt) => `Time slot ${appt.time} on ${appt.date} is already booked.`
            );
            req.flash('validationErrors', errorMessages);
            return res.redirect('/appointments/create');
        }

        // Create new appointments for selected time slots
        const appointments = timeSlots.map((time) => ({
            date,
            time,
            isTimeSlotAvailable: true,
        }));

        await Appointment.insertMany(appointments);

        console.log('Appointments created successfully:', appointments);
        res.redirect('/appointments');
    } catch (error) {
        console.error('Error creating appointments:', error);
        req.flash('validationErrors', ['An unexpected error occurred. Please try again.']);
        res.redirect('/appointments/create');
    }
};