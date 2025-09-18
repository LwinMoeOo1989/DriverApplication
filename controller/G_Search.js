const UserModel = require('../models/UserModel.js');

module.exports = async (req, res) => {
    try {
        const licenseNo = req.query.licenseNo; // Fetch the license number from the query string

        // Find the user by license number
        const user =  await UserModel.findOne({ _id: req.session.userId });
        console.log(user);

        if (!user) {
            return res.render('G_TEST', { message: 'No User Found', user: null });
        }

        // Pass the found user data to the EJS template
        res.render('G_TEST', { user, message: null });
    } catch (error) {
        console.log('Error:', error);
        res.render('G_TEST', { message: 'An error occurred while fetching user details', user: null });
    }
};