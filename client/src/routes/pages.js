// Each page is downloaded only when someone opens it, which saves data and energy.
import { lazy } from 'react';

export const Home = lazy(() => import('../pages/public/HomePage.jsx'));
export const FindDoctors = lazy(() => import('../pages/public/FindDoctorsPage.jsx'));
export const Login = lazy(() => import('../pages/public/LoginPage.jsx'));
export const Register = lazy(() => import('../pages/public/RegisterPage.jsx'));
export const NotFound = lazy(() => import('../pages/public/NotFoundPage.jsx'));

export const BookAppointment = lazy(() => import('../pages/patient/BookAppointmentPage.jsx'));
export const MyAppointments = lazy(() => import('../pages/patient/MyAppointmentsPage.jsx'));
export const LiveQueue = lazy(() => import('../pages/patient/LiveQueuePage.jsx'));
export const Prescriptions = lazy(() => import('../pages/patient/PrescriptionsPage.jsx'));

export const Today = lazy(() => import('../pages/doctor/TodayPage.jsx'));
export const Week = lazy(() => import('../pages/doctor/WeekPage.jsx'));
export const Consultation = lazy(() => import('../pages/doctor/ConsultationPage.jsx'));

export const Reports = lazy(() => import('../pages/admin/ReportsPage.jsx'));
export const ManageAppointments = lazy(() => import('../pages/admin/ManageAppointmentsPage.jsx'));
export const ManageDoctors = lazy(() => import('../pages/admin/ManageDoctorsPage.jsx'));
export const ManageDepartments = lazy(() => import('../pages/admin/ManageDepartmentsPage.jsx'));

export const Profile = lazy(() => import('../pages/shared/ProfilePage.jsx'));
