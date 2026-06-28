const { body, validationResult } = require('express-validator');

// Validation rules for register
const registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
];

// Validation rules for login
const loginValidation = [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required')
];

// Validation rules for adding a book
const addBookValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('author').trim().notEmpty().withMessage('Author is required'),
  body('isbn').trim().notEmpty().withMessage('ISBN is required'),
  body('quantity').isInt({ min: 0 }).withMessage('Quantity must be a non-negative number')
];

// Validation rules for updating a book
const updateBookValidation = [
  body('quantity').optional().isInt({ min: 0 }).withMessage('Quantity must be a non-negative number')
];

// Middleware to check validation results and return errors
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg
    });
  }
  next();
};

module.exports = {
  registerValidation,
  loginValidation,
  addBookValidation,
  updateBookValidation,
  validate
};