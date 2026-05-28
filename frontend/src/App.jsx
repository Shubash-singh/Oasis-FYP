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
import AdminGuests from "./pages/Admin/AdminGuests";
import AdminHotelOwners from "./pages/Admin/AdminHotelOwners";
import OwnerDashboard from "./pages/Owner/OwnerDashboard";
import OwnerRooms from "./pages/Owner/OwnerRooms";
import OwnerHotel from "./pages/Owner/OwnerHotel";
import OwnerBookings from "./pages/Owner/OwnerBooking";
import OwnerProfile from "./pages/Owner/OwnerProfile";
import OwnerChat from "./pages/Owner/OwnerChat";
import OwnerGuests from "./pages/Owner/OwnerGuests";
import Booking from "./pages/user/booking";
import UserMyBookings from "./pages/user/myBooking";
import { ChatProvider } from "./context/ChatContext";
import { NotificationProvider } from "./context/NotificationContext";
import HotelApplicationForm from "./pages/user/hotelApplication";
import OwnerReviews from "./pages/Owner/OwnerReview";
import { Toaster } from "sonner";
import CustomerProfile from "./pages/user/profile";
import PaymentVerification from "./pages/user/paymentVerification";


function App() {
  return (
    <>
      <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
          <ChatProvider>
            <NotificationProvider>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/auth" element={<Auth />} />
                <Route path="/rooms" element={<Rooms />} />

                {/* Admin Routes - Only admin can access */}
                <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/admin/rooms" element={<AdminRooms />} />
                  <Route path="/admin/guests" element={<AdminGuests />} />
                  <Route path="/admin/hotel-owners" element={<AdminHotelOwners />} />
                  <Route path="/users" element={<Users />} />
                </Route>

                {/* Owner Routes - Only owner can access */}
                <Route element={<ProtectedRoute allowedRoles={["owner"]} />}>
                  <Route path="/owner" element={<OwnerDashboard />} />
                  <Route path="/owner/rooms" element={<OwnerRooms />} />
                  <Route path="/owner/hotel" element={<OwnerHotel />} />
                  <Route path="/owner/bookings" element={<OwnerBookings />} />
                  <Route path="/owner/guests" element={<OwnerGuests />} />
                  <Route path="/owner/profile" element={<OwnerProfile />} />
                  <Route path="/owner/review" element={<OwnerReviews />} />
                  <Route path="/owner/chat" element={<OwnerChat />} />
                </Route>

                {/* User Routes - Any authenticated user can access */}
                <Route element={<ProtectedRoute allowedRoles={["user", "admin", "owner"]} />}>
                  <Route path="/profile" element={<CustomerProfile />} />
                  <Route path="/bookings" element={<UserMyBookings />} />
                  <Route path="/booking/:id" element={<Booking />} />
                  <Route path="/payment-verification" element={<PaymentVerification />} />
                  <Route path="/hotel-application" element={<HotelApplicationForm />} />


                </Route>
              </Routes>

              <Toaster position="top-center" richColors />
            </NotificationProvider>
          </ChatProvider>
        </PersistGate>
      </Provider>
    </>
  );
}

export default App;