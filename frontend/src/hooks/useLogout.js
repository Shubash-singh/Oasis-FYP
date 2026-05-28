import { useDispatch } from "react-redux";
import { logout } from "../redux/slice/AuthSlice";
import { persistor } from "../redux/store/store";

const useLogout = () => {
  const dispatch = useDispatch();

  const handleLogout = async () => {
    try {
      // 1. Clear Redux state
      dispatch(logout());

      // 2. Officially purge the persisted state from storage
      await persistor.purge();

      // 3. Clear all web storage for a total wipe
      localStorage.clear();
      sessionStorage.clear();

      // 4. Force a complete page reload to the home page to ensure 
      // all React states and memory are completely reset.
      window.location.href = "/";
    } catch (error) {
      console.error("Logout error:", error);
      // Fallback redirect if purge fails
      window.location.href = "/";
    }
  };

  return handleLogout;
};

export default useLogout;
