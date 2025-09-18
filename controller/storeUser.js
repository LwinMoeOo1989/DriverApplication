const bcrypt = require('bcrypt');
const UserModel = require('../models/UserModel');

module.exports = async (req, res) => {
  const { username, password, confirmPassword, userType } = req.body;
 
  try {
    const validationErrors = [];
    // Input validation
    console.log(password);
    console.log(confirmPassword);
    if (!username) validationErrors.push('Username is required.');
    if (!password) validationErrors.push('Password is required.');
    if (!confirmPassword) validationErrors.push('Confirm password is required.');
    if (password !== confirmPassword) validationErrors.push('Passwords do not match.');
    if (!userType) validationErrors.push('User type is required.');
    console.log(validationErrors);
    // Return errors if validation fails
    if (validationErrors.length > 0) {
      req.flash('validationErrors', validationErrors);
      req.flash('data', req.body);
      return res.redirect('/auth/register');
    }
    console.log('123');
    // Check for existing user
    const existingUser = await UserModel.findOne({ username });
    if (existingUser) {
      req.flash('validationErrors', ['Username already exists.']);
      req.flash('data', req.body);
      return res.redirect('/auth/register');
    }

    // Create a new user
    const newUser = new UserModel({
      username,
      password,
      userType,
      firstname: 'default',
      lastname: 'default',
      age: 0,
      licenseNo: 'ABC123',
      car_details: { make: 'default', model: 'default', year: '0', plateNumber: 'default' },
      appointments:'default',
      testType:'G2',
    });

    await newUser.save();

    // Redirect on success
    res.redirect('/auth/login');
  } catch (error) {
    console.error(error);
    const validationErrors = Object.values(error.errors || {}).map(err => err.message);
    req.flash('validationErrors', validationErrors.length > 0 ? validationErrors : ['An unexpected error occurred.']);
    req.flash('data', req.body);
    return res.redirect('/auth/register');
  }
};