const Note = require('../models/Note');
const User = require('../models/User');

const hasManagerOrAdmin = (roles = []) =>
  roles.includes('Manager') || roles.includes('Admin');

// @desc Get all notes
// @route GET /notes
// @access Private
const getAllNotes = async (req, res) => {
  const notes = await Note.find().lean();
  if (!notes?.length) {
    return res.status(400).json({ message: 'No notes found' });
  }

  const notesWithUser = await Promise.all(
    notes.map(async (note) => {
      const user = await User.findById(note.user).lean().exec();
      return { ...note, username: user ? user.username : 'Unknown' };
    })
  );

  res.json(notesWithUser);
};

// @desc Create new note
// @route POST /notes
// @access Private
const createNewNote = async (req, res) => {
  const { user, title, text } = req.body;

  if (!user || !title || !text) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  const duplicate = await Note.findOne({ title })
    .collation({ locale: 'en', strength: 2 })
    .lean()
    .exec();

  if (duplicate) {
    return res.status(409).json({ message: 'Duplicate note title' });
  }

  const note = await Note.create({ user, title, text });

  if (note) {
    return res.status(201).json({ message: 'New note created' });
  }
  return res.status(400).json({ message: 'Invalid note data received' });
};

// @desc Update a note
// @route PATCH /notes
// @access Private
const updateNote = async (req, res) => {
  const { id, user, title, text, completed } = req.body;

  if (!id || !user || !title || !text || typeof completed !== 'boolean') {
    return res.status(400).json({ message: 'All fields are required' });
  }

  const note = await Note.findById(id).exec();
  if (!note) {
    return res.status(400).json({ message: 'Note not found' });
  }

  // Employees can only edit their own assigned tickets
  if (!hasManagerOrAdmin(req.roles)) {
    const assignedUser = await User.findById(note.user).lean().exec();
    if (!assignedUser || assignedUser.username !== req.user) {
      return res.status(403).json({ message: 'Forbidden: Employees can only edit their own assigned tickets' });
    }
  }

  const duplicate = await Note.findOne({ title })
    .collation({ locale: 'en', strength: 2 })
    .lean()
    .exec();

  if (duplicate && duplicate?._id.toString() !== id) {
    return res.status(409).json({ message: 'Duplicate note title' });
  }

  note.user = user;
  note.title = title;
  note.text = text;
  note.completed = completed;

  const updatedNote = await note.save();
  res.json(`'${updatedNote.title}' updated`);
};

// @desc Delete a note
// @route DELETE /notes
// @access Private (Manager/Admin)
const deleteNote = async (req, res) => {
  if (!hasManagerOrAdmin(req.roles)) {
    return res.status(403).json({ message: 'Forbidden: Manager or Admin access required to delete tickets' });
  }

  const { id } = req.body;
  if (!id) {
    return res.status(400).json({ message: 'Note ID required' });
  }

  const note = await Note.findById(id).exec();
  if (!note) {
    return res.status(400).json({ message: 'Note not found' });
  }

  await note.deleteOne();
  res.json(`Note '${note.title}' with ID ${note._id} deleted`);
};

module.exports = {
  getAllNotes,
  createNewNote,
  updateNote,
  deleteNote,
};
