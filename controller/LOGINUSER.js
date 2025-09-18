const bcrypt = require('bcrypt');
const UserModel = require('../models/UserModel');

module.exports = async (req, res) => {
    const { username, password } = req.body;
    console.log(username,password);

    try {
      const user = await UserModel.findOne({ username });
      if (!user) {
        return res.render('login', { error: 'User not found' });
      }
      const isMatch = await bcrypt.compare(password, user.password);
      console.log(isMatch);
      console.log('123213123123login');
      if (!isMatch) {
        return res.render('login', { error: 'Invalid credentials' });
      }  
      // Save user session data
      req.session.userId = user._id;
      req.session.userType = user.userType;

      // Check if the user has default values (First-Time Login Scenario)
      const isFirstTimeLogin = (
        user.firstname === 'default' ||
        user.lastname === 'default' ||
        user.age === 0 ||
        user.licenseNo=='ABC123'||
        user.car_details.make === 'default'
      );

      
      if(user.userType=="Driver")
      {  
        req.session.testType = user.testType;
        req.session.result = user.result;
      }

      if (isFirstTimeLogin) {
        // Redirect to G2_page where user can fill in their details
        return res.redirect('/G2_TEST');
      }
  
      // If this is not the first time, redirect to the G_page with their details
      res.redirect('/G_TEST');
    } catch (error) {
      console.log(error);
      res.render('login', { error: 'Login failed. Try again.' });
    }
  };