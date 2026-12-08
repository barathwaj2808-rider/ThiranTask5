import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Public from './components/Public';
import DashLayout from './components/DashLayout';
import PersistLogin from './features/auth/PersistLogin';
import RequireAuth from './features/auth/RequireAuth';
import Prefetch from './features/auth/Prefetch';
import { ROLES } from './config/roles';
import useTitle from './hooks/useTitle';

const Login = lazy(() => import('./features/auth/Login'));
const Welcome = lazy(() => import('./features/auth/Welcome'));
const NotesList = lazy(() => import('./features/notes/NotesList'));
const EditNote = lazy(() => import('./features/notes/EditNote'));
const NewNote = lazy(() => import('./features/notes/NewNote'));
const UsersList = lazy(() => import('./features/users/UsersList'));
const EditUser = lazy(() => import('./features/users/EditUser'));
const NewUserForm = lazy(() => import('./features/users/NewUserForm'));

function App() {
  useTitle('Dan D. Repairs');

  return (
    <Suspense fallback={<p className="loading-text" role="status">Loading...</p>}>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Public />} />
          <Route path="login" element={<Login />} />

          <Route element={<PersistLogin />}>
            <Route element={<RequireAuth allowedRoles={[...Object.values(ROLES)]} />}>
              <Route element={<Prefetch />}>
                <Route path="dash" element={<DashLayout />}>
                  <Route index element={<Welcome />} />

                  <Route element={<RequireAuth allowedRoles={[ROLES.Manager, ROLES.Admin]} />}>
                    <Route path="users">
                      <Route index element={<UsersList />} />
                      <Route path=":id" element={<EditUser />} />
                      <Route path="new" element={<NewUserForm />} />
                    </Route>
                  </Route>

                  <Route path="notes">
                    <Route index element={<NotesList />} />
                    <Route path=":id" element={<EditNote />} />
                    <Route path="new" element={<NewNote />} />
                  </Route>
                </Route>
              </Route>
            </Route>
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}

export default App;
