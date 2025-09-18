const appointmentsmodel = require("../models/Appointment");
const UserModel = require("../models/UserModel");

module.exports = async (req, res) => {
  try {
    const selectedDate =
      req.query.date || new Date().toISOString().split("T")[0];
    const testType = req.query.testType;

    // Fetch appointments for the selected date
    const appointments = await appointmentsmodel.find({
      date: selectedDate,
      ActivateUser: { $exists: true, $ne: null },
    });

    // Fetch user details for each appointment's ActivateUser ID
    const populatedAppointments = await Promise.all(
      appointments.map(async (appointment) => {
        if (appointment.ActivateUser) {
          const user = await UserModel.findById(
            appointment.ActivateUser
          ).lean();
          return {
            ...appointment.toObject(),
            ActivateUserDetails: user || null,
          };
        }
        return {
          ...appointment.toObject(),
          ActivateUserDetails: null,
        };
      })
    );

    const filteredAppointments = populatedAppointments.filter((appointment) => {
      const details = appointment.ActivateUserDetails;
      if (testType === "both")
        return (
          details &&
          (details.result === null ||
            details.result === "" ||
            details.gresult === null ||
            details.gresult === "")
        );
      else if (testType === "g2") {
        return (
          details &&
          details.testType === "G2" &&
          (details.result === null || details.result === "")
        );
      } else if (testType === "g") {
        return (
          details &&
          details.testType === "G" &&
          (details.gresult === null || details.gresult === "")
        );
      } else {
        return details && (details.result !== "" || details.gresult !== "");
      }
    });

    res.status(200).json(filteredAppointments);
  } catch (error) {
    console.error("Error fetching available time slots:", error);
    res.status(500).send("An error occurred.");
  }
};
