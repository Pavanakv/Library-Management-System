const express = require('express');
const router = express.Router();
const {
  addBook,
  getAllBooks,
  getBookById,
  updateBook,
  deleteBook,
  borrowBook,
  returnBook
} = require('../controllers/bookController');
const protect = require('../middleware/authMiddleware');
const authorize = require('../middleware/roleMiddleware');
const { addBookValidation, updateBookValidation, validate } = require('../validators/validationRules');

router.post('/', protect, authorize('librarian'), addBookValidation, validate, addBook);
router.get('/', protect, getAllBooks);
router.get('/:id', protect, getBookById);
router.put('/:id', protect, authorize('librarian'), updateBookValidation, validate, updateBook);
router.delete('/:id', protect, authorize('librarian'), deleteBook);
router.post('/:id/borrow', protect, authorize('member'), borrowBook);
router.post('/:id/return', protect, authorize('member'), returnBook);

module.exports = router;