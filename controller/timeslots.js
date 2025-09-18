const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');

// API route to fetch available time slots
router.get('/api/appointments/available-slots', async (req, res) => {
    try {
        const selectedDate = req.query.date;
        if (!selectedDate) {
            return res.status(400).json({ error: 'Date is required' });
        }

        const allTimeSlots = [
            "9:00", "9:30", "10:00", "10:30", "11:00", "11:30",
            "12:00", "12:30", "13:00", "13:30", "14:00", "14:30",
            "15:00", "15:30", "16:00", "16:30", "17:00", "17:30"
        ];

        const existingAppointments = await Appointment.find({ date: selectedDate });
        const bookedSlots = existingAppointments.map(appt => appt.time);

        const availableTimeSlots = allTimeSlots.filter(slot => !bookedSlots.includes(slot));

        res.json({ availableTimeSlots });
    } catch (error) {
        console.error('Error fetching available slots:', error);
        res.status(500).json({ error: 'An error occurred while fetching slots' });
    }
});

module.exports = router;