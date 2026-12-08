import { useParams } from 'react-router-dom';
import { useGetNotesQuery } from './notesApiSlice';
import { useGetUsersQuery } from '../users/usersApiSlice';
import EditNoteForm from './EditNoteForm';
import useAuth from '../../hooks/useAuth';
import useTitle from '../../hooks/useTitle';

const EditNote = () => {
  useTitle('techNotes: Edit Note');

  const { id } = useParams();
  const { username, isManager, isAdmin } = useAuth();

  const { note } = useGetNotesQuery('notesList', {
    selectFromResult: ({ data }) => ({
      note: data?.entities[id],
    }),
  });

  const { users } = useGetUsersQuery('usersList', {
    selectFromResult: ({ data }) => ({
      users: data?.ids.map((userId) => data?.entities[userId]),
    }),
  });

  if (!note || !users?.length) {
    return <p className="loading-text" role="status">Loading...</p>;
  }

  if (!isManager && !isAdmin) {
    if (note.username !== username) {
      return <p className="errmsg">No access</p>;
    }
  }

  return <EditNoteForm note={note} users={users} />;
};

export default EditNote;
