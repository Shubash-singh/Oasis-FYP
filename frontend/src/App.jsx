import "./App.css";
import { Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { Provider } from "react-redux";
import store, { persistor } from "./redux/store/store";
import { PersistGate } from "redux-persist/integration/react";
import Index from "./pages/index";
import Auth from "./pages/auth/auth";
import Dashboard from "./pages/Admin/Dashboard";
import Users from "./pages/Admin/Users";
import ProtectedRoute from "./components/ProtectedRoute";
import Rooms from "./pages/user/rooms";
import AdminRooms from "./pages/Admin/AdminRooms";
import AdminBooking from "./pages/Admin/AdminBooking";
import AdminGuests from "./pages/Admin/AdminGuests";
import AdminHotelOwners from "./pages/Admin/AdminHotelOwners";
import OwnerDashboard from "./pages/Owner/OwnerDashboard";
import OwnerRooms from "./pages/Owner/OwnerRooms";
import OwnerHotel from "./pages/Owner/OwnerHotel";
import OwnerBookings from "./pages/Owner/OwnerBooking";
import OwnerProfile from "./pages/Owner/OwnerProfile";
import Booking from "./pages/user/booking";
import UserMyBookings from "./pages/user/myBooking";
import HotelApplicationForm from "./pages/user/hotelApplication";

function App() {
  return (
    <>
      <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />

            {/* Admin Routes */}
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/admin/rooms" element={<AdminRooms />} />
            <Route path="/admin/booking" element={<AdminBooking />} />
            <Route path="/admin/guests" element={<AdminGuests />} />
            <Route path="/admin/hotel-owners" element={<AdminHotelOwners />} />


            {/* Owner Routes */}
            <Route path="/owner" element={<OwnerDashboard />} />
            <Route path="/owner/rooms" element={<OwnerRooms />} />
            <Route path="/owner/hotel" element={<OwnerHotel />} />
            <Route path="/owner/bookings" element={<OwnerBookings />} />
            <Route path="/owner/profile" element={<OwnerProfile />} />
            {/*  <Route path="/owner/reviews" element={<OwnerReviews />} />
            <Route path="/owner/settings" element={<OwnerSettings />} /> */}

            <Route path="/rooms" element={<Rooms />} />
            <Route path="/bookings" element={<UserMyBookings />} />
            <Route path="/users" element={<Users />} />
            <Route path="/booking/:id" element={<Booking />} />
            <Route path="/hotel-application" element={<HotelApplicationForm />} />
          </Routes>

          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="light"
          />
        </PersistGate>
      </Provider>
    </>
  );
}

export default App;