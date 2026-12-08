import { useGetNotesQuery } from './notesApiSlice';
import Note from './Note';
import useAuth from '../../hooks/useAuth';
import useTitle from '../../hooks/useTitle';

const NotesList = () => {
  useTitle('techNotes: Notes List');

  const { username, isManager, isAdmin } = useAuth();

  const {
    data: notes,
    isLoading,
    isSuccess,
    isError,
    error,
  } = useGetNotesQuery('notesList', {
    pollingInterval: 15000,
    refetchOnFocus: true,
    refetchOnMountOrArgChange: true,
  });

  if (isLoading) return <p className="loading-text" role="status">Loading tickets...</p>;

  if (isError) {
    return <p className="errmsg">{error?.data?.message || 'Error loading tickets'}</p>;
  }

  if (isSuccess) {
    const { ids, entities } = notes;

    const filteredIds =
      isManager || isAdmin
        ? [...ids]
        : ids.filter((noteId) => entities[noteId].username === username);

    const tableContent = filteredIds?.length
      ? filteredIds.map((noteId) => <Note key={noteId} noteId={noteId} />)
      : null;

    return (
      <table className="table table--notes">
        <thead className="table__thead">
          <tr>
            <th scope="col" className="table__th note__status">Status</th>
            <th scope="col" className="table__th note__created">Created</th>
            <th scope="col" className="table__th note__updated">Updated</th>
            <th scope="col" className="table__th note__title">Title</th>
            <th scope="col" className="table__th note__username">Owner</th>
            <th scope="col" className="table__th note__edit">Edit</th>
          </tr>
        </thead>
        <tbody>{tableContent}</tbody>
      </table>
    );
  }

  return null;
};

export default NotesList;
