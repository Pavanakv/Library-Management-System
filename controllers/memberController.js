const User = require('../models/User');
const Borrow = require('../models/Borrow');

const getAllMembers = async (req, res) => {
  try {
    const members = await User.find({ role: 'member' }).select('-password');
    res.status(200).json({
      success: true,
      count: members.length,
      members
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const deleteMember = async (req, res) => {
  try {
    const member = await User.findById(req.params.id);

    if (!member || member.role !== 'member') {
      return res.status(404).json({
        success: false,
        message: 'Member not found'
      });
    }

    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Member deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Invalid member ID'
    });
  }
};

const getMyBorrowedBooks = async (req, res) => {
  try {
    const borrowRecords = await Borrow.find({
      memberId: req.user._id,
      status: 'borrowed'
    }).populate('bookId', 'title author isbn category');

    res.status(200).json({
      success: true,
      count: borrowRecords.length,
      borrowedBooks: borrowRecords
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = { getAllMembers, deleteMember, getMyBorrowedBooks };