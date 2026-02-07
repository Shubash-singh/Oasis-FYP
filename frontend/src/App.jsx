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
import AdminLayout from "./components/AdminLayout";
import Rooms from "./pages/rooms";

function App() {

  return (
    <>
      <Provider store={store}>
        <PersistGate vloading={null} persistor={persistor}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />

            {/* Admin Routes */}
            {/* <Route path="/admin" element={<ProtectedRoute />}> */}
            {/* <Route element={<AdminLayout />}> */}
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="rooms" element={<Rooms />} />
            <Route path="users" element={<Users />} />
            {/* </Route> */}
            {/* </Route> */}
             {/* Admin Routes */}
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/hotels" element={<AdminHotels />} />
            {/* <Route path="/admin/rooms" element={<AdminRooms />} />
            <Route path="/admin/bookings" element={<AdminBookings />} />
            <Route path="/admin/guests" element={<AdminGuests />} />
            <Route path="/admin/reviews" element={<AdminReviews />} />
            <Route path="/admin/analytics" element={<AdminAnalytics />} />
            <Route path="/admin/settings" element={<AdminSettings />} />
             */}
            {/* Owner Routes */}
            {/* <Route path="/owner" element={<OwnerDashboard />} />
            <Route path="/owner/hotel" element={<OwnerHotel />} />
            <Route path="/owner/rooms" element={<OwnerRooms />} />
            <Route path="/owner/bookings" element={<OwnerBookings />} />
            <Route path="/owner/reviews" element={<OwnerReviews />} />
            <Route path="/owner/profile" element={<OwnerProfile />} />
            <Route path="/owner/settings" element={<OwnerSettings />} /> */}
          </Routes>

          <ToastContainer
            position="top-right"
            autoClose={3000} // auto close after 3 seconds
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