import { Route, Routes } from 'react-router';
import { Layout } from './components/layout/Layout.jsx';
import { GuestOnly, RequireRole } from './routes/guards.jsx';
import * as pages from './routes/pages.js';
import { ROLES } from './utils/constants.js';

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<pages.Home />} />
        <Route path="doctors" element={<pages.FindDoctors />} />
        <Route path="doctors/:id" element={<pages.BookAppointment />} />

        <Route element={<GuestOnly />}>
          <Route path="login" element={<pages.Login />} />
          <Route path="register" element={<pages.Register />} />
        </Route>

        <Route element={<RequireRole roles={Object.values(ROLES)} />}>
          <Route path="profile" element={<pages.Profile />} />
        </Route>

        <Route element={<RequireRole roles={[ROLES.PATIENT]} />}>
          <Route path="appointments" element={<pages.MyAppointments />} />
          <Route path="appointments/:id/queue" element={<pages.LiveQueue />} />
          <Route path="prescriptions" element={<pages.Prescriptions />} />
        </Route>

        <Route path="doctor" element={<RequireRole roles={[ROLES.DOCTOR]} />}>
          <Route path="today" element={<pages.Today />} />
          <Route path="week" element={<pages.Week />} />
          <Route path="appointments/:id" element={<pages.Consultation />} />
        </Route>

        <Route path="admin" element={<RequireRole roles={[ROLES.ADMIN]} />}>
          <Route path="reports" element={<pages.Reports />} />
          <Route path="appointments" element={<pages.ManageAppointments />} />
          <Route path="doctors" element={<pages.ManageDoctors />} />
          <Route path="departments" element={<pages.ManageDepartments />} />
        </Route>

        <Route path="*" element={<pages.NotFound />} />
      </Route>
    </Routes>
  );
}
