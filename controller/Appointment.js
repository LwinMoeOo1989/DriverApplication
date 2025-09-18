const Appointment = require('../models/Appointment');

module.exports = async (req, res) => {
    try {
        const selectedDate = req.query.date || new Date().toISOString().split('T')[0];
        const allTimeSlots = [
            "9:00", "9:30", "10:00", "10:30", "11:00", "11:30",
            "12:00", "12:30", "13:00", "13:30", "14:00", "14:30",
            "15:00", "15:30", "16:00", "16:30", "17:00", "17:30"
        ];

        const existingAppointments = await Appointment.find({ date: selectedDate });
        const bookedSlots = existingAppointments.map(appt => appt.time);

        const availableTimeSlots = allTimeSlots.filter(slot => !bookedSlots.includes(slot));

        res.render('AdminAppointment', { availableTimeSlots, selectedDate });
    } catch (error) {
        console.error('Error fetching available time slots:', error);
        res.status(500).send('An error occurred.');
    }
};