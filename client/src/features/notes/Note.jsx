import { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetNotesQuery } from './notesApiSlice';

const Note = ({ noteId }) => {
  const { note } = useGetNotesQuery('notesList', {
    selectFromResult: ({ data }) => ({
      note: data?.entities[noteId],
    }),
  });

  const navigate = useNavigate();

  if (!note) return null;

  const created = new Date(note.createdAt).toLocaleString('en-US', {
    day: 'numeric',
    month: 'short',
  });
  const updated = new Date(note.updatedAt).toLocaleString('en-US', {
    day: 'numeric',
    month: 'short',
  });

  const handleEdit = () => navigate(`/dash/notes/${noteId}`);

  return (
    <tr className="table__row">
      <td className="table__cell note__status">
        {note.completed ? (
          <span className="note__status--completed">Completed</span>
        ) : (
          <span className="note__status--open">Open</span>
        )}
      </td>
      <td className="table__cell note__created">{created}</td>
      <td className="table__cell note__updated">{updated}</td>
      <td className="table__cell note__title">{note.title}</td>
      <td className="table__cell note__username">{note.username}</td>
      <td className="table__cell">
        <button
          className="icon-button table__button"
          onClick={handleEdit}
          aria-label={`Edit ticket ${note.title}`}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
        </button>
      </td>
    </tr>
  );
};

export default memo(Note);
