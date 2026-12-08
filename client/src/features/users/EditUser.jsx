import { useParams } from 'react-router-dom';
import { useGetUsersQuery } from './usersApiSlice';
import EditUserForm from './EditUserForm';
import useTitle from '../../hooks/useTitle';

const EditUser = () => {
  useTitle('techNotes: Edit User');

  const { id } = useParams();

  const { user } = useGetUsersQuery('usersList', {
    selectFromResult: ({ data }) => ({
      user: data?.entities[id],
    }),
  });

  if (!user) return <p className="loading-text" role="status">Loading...</p>;

  return <EditUserForm user={user} />;
};

export default EditUser;
