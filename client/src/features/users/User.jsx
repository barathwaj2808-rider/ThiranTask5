import { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetUsersQuery } from './usersApiSlice';

const User = ({ userId }) => {
  const { user } = useGetUsersQuery('usersList', {
    selectFromResult: ({ data }) => ({
      user: data?.entities[userId],
    }),
  });

  const navigate = useNavigate();

  if (!user) return null;

  const handleEdit = () => navigate(`/dash/users/${userId}`);
  const userRolesString = user.roles.toString().replaceAll(',', ', ');
  const cellStatus = user.active ? '' : 'table__cell--inactive';

  return (
    <tr className="table__row user">
      <td className={`table__cell ${cellStatus}`}>{user.username}</td>
      <td className={`table__cell ${cellStatus}`}>{userRolesString}</td>
      <td className={`table__cell ${cellStatus}`}>
        <button
          className="icon-button table__button"
          onClick={handleEdit}
          aria-label={`Edit user ${user.username}`}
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

export default memo(User);
