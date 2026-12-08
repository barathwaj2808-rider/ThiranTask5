const User = require('../models/User');
const Note = require('../models/Note');
const bcrypt = require('bcrypt');

const hasManagerOrAdmin = (roles = []) =>
  roles.includes('Manager') || roles.includes('Admin');

// @desc Get all users
// @route GET /users
// @access Private (Manager/Admin)
const getAllUsers = async (req, res) => {
  if (!hasManagerOrAdmin(req.roles)) {
    return res.status(403).json({ message: 'Forbidden: Manager or Admin access required' });
  }

  const users = await User.find().select('-password').lean();
  if (!users?.length) {
    return res.status(400).json({ message: 'No users found' });
  }
  res.json(users);
};

// @desc Create new user
// @route POST /users
// @access Private (Manager/Admin)
const createNewUser = async (req, res) => {
  if (!hasManagerOrAdmin(req.roles)) {
    return res.status(403).json({ message: 'Forbidden: Manager or Admin access required' });
  }

  const { username, password, roles } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  const duplicate = await User.findOne({ username })
    .collation({ locale: 'en', strength: 2 })
    .lean()
    .exec();

  if (duplicate) {
    return res.status(409).json({ message: 'Duplicate username' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const userObject =
    !Array.isArray(roles) || !roles.length
      ? { username, password: hashedPassword }
      : { username, password: hashedPassword, roles };

  const user = await User.create(userObject);

  if (user) {
    res.status(201).json({ message: `New user ${username} created` });
  } else {
    res.status(400).json({ message: 'Invalid user data received' });
  }
};

// @desc Update a user
// @route PATCH /users
// @access Private (Manager/Admin)
const updateUser = async (req, res) => {
  if (!hasManagerOrAdmin(req.roles)) {
    return res.status(403).json({ message: 'Forbidden: Manager or Admin access required' });
  }

  const { id, username, roles, active, password } = req.body;

  if (!id || !username || !Array.isArray(roles) || !roles.length || typeof active !== 'boolean') {
    return res.status(400).json({ message: 'All fields except password are required' });
  }

  const user = await User.findById(id).exec();
  if (!user) {
    return res.status(400).json({ message: 'User not found' });
  }

  const duplicate = await User.findOne({ username })
    .collation({ locale: 'en', strength: 2 })
    .lean()
    .exec();

  if (duplicate && duplicate?._id.toString() !== id) {
    return res.status(409).json({ message: 'Duplicate username' });
  }

  user.username = username;
  user.roles = roles;
  user.active = active;

  if (password) {
    user.password = await bcrypt.hash(password, 10);
  }

  const updatedUser = await user.save();
  res.json({ message: `${updatedUser.username} updated` });
};

// @desc Delete a user
// @route DELETE /users
// @access Private (Manager/Admin)
const deleteUser = async (req, res) => {
  if (!hasManagerOrAdmin(req.roles)) {
    return res.status(403).json({ message: 'Forbidden: Manager or Admin access required' });
  }

  const { id } = req.body;
  if (!id) {
    return res.status(400).json({ message: 'User ID Required' });
  }

  const note = await Note.findOne({ user: id }).lean().exec();
  if (note) {
    return res.status(400).json({ message: 'User has assigned notes' });
  }

  const user = await User.findById(id).exec();
  if (!user) {
    return res.status(400).json({ message: 'User not found' });
  }

  const result = await user.deleteOne();
  res.json(`Username ${user.username} with ID ${result._id || id} deleted`);
};

module.exports = {
  getAllUsers,
  createNewUser,
  updateUser,
  deleteUser,
};
