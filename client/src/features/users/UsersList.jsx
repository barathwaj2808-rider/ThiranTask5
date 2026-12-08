import { useGetUsersQuery } from './usersApiSlice';
import User from './User';
import useTitle from '../../hooks/useTitle';

const UsersList = () => {
  useTitle('techNotes: Users List');

  const {
    data: users,
    isLoading,
    isSuccess,
    isError,
    error,
  } = useGetUsersQuery('usersList', {
    pollingInterval: 60000,
    refetchOnFocus: true,
    refetchOnMountOrArgChange: true,
  });

  if (isLoading) return <p className="loading-text" role="status">Loading users...</p>;

  if (isError) {
    return <p className="errmsg">{error?.data?.message || 'Error loading users'}</p>;
  }

  if (isSuccess) {
    const { ids } = users;
    const tableContent = ids?.length
      ? ids.map((userId) => <User key={userId} userId={userId} />)
      : null;

    return (
      <table className="table table--users">
        <thead className="table__thead">
          <tr>
            <th scope="col" className="table__th user__username">Username</th>
            <th scope="col" className="table__th user__roles">Roles</th>
            <th scope="col" className="table__th user__edit">Edit</th>
          </tr>
        </thead>
        <tbody>{tableContent}</tbody>
      </table>
    );
  }

  return null;
};

export default UsersList;
