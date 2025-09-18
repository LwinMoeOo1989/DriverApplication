const UserModel = require('../models/UserModel');

module.exports = async (req, res) => {
    try {
        const users = await UserModel.find( { userType: 'Driver' },     'username car_details result gresult');
        res.render('ResultList', { users });
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};
