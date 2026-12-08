import { useGetUsersQuery } from '../users/usersApiSlice';
import NewNoteForm from './NewNoteForm';
import useTitle from '../../hooks/useTitle';

const NewNote = () => {
  useTitle('techNotes: New Note');

  const { users } = useGetUsersQuery('usersList', {
    selectFromResult: ({ data }) => ({
      users: data?.ids.map((id) => data?.entities[id]),
    }),
  });

  if (!users?.length) {
    return <p className="loading-text" role="status">Loading...</p>;
  }

  return <NewNoteForm users={users} />;
};

export default NewNote;
