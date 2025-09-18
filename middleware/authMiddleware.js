

const User = require('../models/UserModel');

module.exports = async (req, res, next) => {
  try {
    // Ensure user is logged in
    if (!req.session.userId) {
      return res.redirect('/auth/login'); // Redirect to login if not authenticated
    }

    // Fetch user from the database
    const user = await User.findById(req.session.userId);

    if (!user) {
      return res.redirect('/auth/login');
    }

    // Set userType in the session for consistency
    req.session.userType = user.userType;

    // Restrict access based on userType and requested URL
    const requestedUrl = req.originalUrl;
    if (requestedUrl.startsWith('/G2_TEST') || requestedUrl.startsWith('/G_TEST')) {
      if (req.session.userType !== 'Driver') { 
        return res.redirect('/'); // Redirect non-Driver users
      }
    }

    if(user.userType=="Driver")
    {  
      req.session.testType = user.testType;
      req.session.result = user.result;
    }
    else
    {   
      req.session.text = "";
      req.session.result ="";
    }

    if (requestedUrl.startsWith('/appointment')) {
      if (req.session.userType !== 'Admin') {
        return res.redirect('/'); // Redirect non-Admin users
      }
    }

    if (requestedUrl.startsWith('/examiner')) {
      if (req.session.userType !== 'Examiner') {
        return res.redirect('/'); // Redirect non-Admin users
      }
    }
  } catch (error) {
    console.error('Error in role-based access middleware:', error);
    return res.redirect('/');
  }

  next(); // Allow access if user role matches requirements
};