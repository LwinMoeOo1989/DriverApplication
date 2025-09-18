module.exports = (req, res, next) => {
    if (req.body.testType=="G2") {
        return res.redirect('/G2_TEST');
      }
    else if (req.body.testType=="G") {
    
      return res.redirect('/G_TEST');
    }  
    next();
  };
  