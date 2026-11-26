/**
 * MediCaps HireReady - Input Validation Middleware
 */

function validateSignup(req, res, next) {
  const { name, email, mobile, enrollment_no, branch, year, semester, section, password, confirmPassword } = req.body;

  if (!name || !email || !mobile || !enrollment_no || !branch || !year || !semester || !section || !password) {
    return res.status(400).json({
      success: false,
      message: 'All fields are required. Please complete the registration form.'
    });
  }

  // Email format validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid email address.'
    });
  }

  // Mobile validation
  const mobileClean = mobile.replace(/[^0-9]/g, '');
  if (mobileClean.length < 10) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid 10-digit mobile number.'
    });
  }

  // Password confirmation check
  if (confirmPassword && password !== confirmPassword) {
    return res.status(400).json({
      success: false,
      message: 'Password and Confirm Password do not match.'
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 6 characters long.'
    });
  }

  next();
}

function validateLogin(req, res, next) {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Email and password are required.'
    });
  }
  next();
}

module.exports = {
  validateSignup,
  validateLogin
};
