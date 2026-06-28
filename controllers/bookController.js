const Book = require('../models/Book');
const Borrow = require('../models/Borrow'); 

// Add Book - Librarian only
const addBook = async (req, res) => {
  try {
    const { title, author, isbn, category, quantity } = req.body;

    if (!title || !author || !isbn) {
      return res.status(400).json({
        success: false,
        message: 'Title, author, and ISBN are required'
      });
    }

    if (quantity < 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity cannot be negative'
      });
    }

    const existingBook = await Book.findOne({ isbn });
    if (existingBook) {
      return res.status(400).json({
        success: false,
        message: 'Book with this ISBN already exists'
      });
    }

    const book = await Book.create({
      title,
      author,
      isbn,
      category,
      quantity,
      availableQuantity: quantity
    });

    res.status(201).json({
      success: true,
      message: 'Book added successfully',
      book
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get All Books - Any authenticated user
const getAllBooks = async (req, res) => {
  try {
    const books = await Book.find();
    res.status(200).json({
      success: true,
      count: books.length,
      books
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get Book Details - Any authenticated user
const getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    res.status(200).json({
      success: true,
      book
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Invalid book ID'
    });
  }
};

// Update Book - Librarian only
const updateBook = async (req, res) => {
  try {
    const { title, author, isbn, category, quantity } = req.body;

    if (quantity !== undefined && quantity < 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity cannot be negative'
      });
    }

    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    book.title = title ?? book.title;
    book.author = author ?? book.author;
    book.isbn = isbn ?? book.isbn;
    book.category = category ?? book.category;

    if (quantity !== undefined) {
      const borrowedCount = book.quantity - book.availableQuantity;
      book.quantity = quantity;
      book.availableQuantity = quantity - borrowedCount;
    }

    await book.save();

    res.status(200).json({
      success: true,
      message: 'Book updated successfully',
      book
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Invalid book ID'
    });
  }
};

// Delete Book - Librarian only
const deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    await Book.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Book deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Invalid book ID'
    });
  }
};

// Borrow Book - Member only
const borrowBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    if (book.availableQuantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Book is currently unavailable'
      });
    }

    const existingBorrow = await Borrow.findOne({
      memberId: req.user._id,
      bookId: book._id,
      status: 'borrowed'
    });

    if (existingBorrow) {
      return res.status(400).json({
        success: false,
        message: 'You have already borrowed this book'
      });
    }

    await Borrow.create({
      memberId: req.user._id,
      bookId: book._id
    });

    book.availableQuantity -= 1;
    await book.save();

    res.status(200).json({
      success: true,
      message: 'Book borrowed successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Return Book - Member only
const returnBook = async (req, res) => {
  try {
    const borrowRecord = await Borrow.findOne({
      memberId: req.user._id,
      bookId: req.params.id,
      status: 'borrowed'
    });

    if (!borrowRecord) {
      return res.status(400).json({
        success: false,
        message: 'You have not borrowed this book'
      });
    }

    borrowRecord.status = 'returned';
    borrowRecord.returnDate = new Date();
    await borrowRecord.save();

    const book = await Book.findById(req.params.id);
    book.availableQuantity += 1;
    await book.save();

    res.status(200).json({
      success: true,
      message: 'Book returned successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = { addBook, getAllBooks, getBookById, updateBook, deleteBook, borrowBook, returnBook };