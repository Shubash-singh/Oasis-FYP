import { SidebarProvider, SidebarTrigger } from "../ui/sidebar";
import { AdminSidebar } from "./AdminSidebar";
import { useSelector, useDispatch } from "react-redux";
import { Navigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { logout } from "../../redux/slice/AuthSlice";

export function AdminLayout({ children }) {
  const dispatch = useDispatch();
  const { user, isAdmin, isLoading } = useSelector((state) => state.auth);

  // TEMPORARY: Comment out auth checks for testing
  // if (isLoading) {
  //   return (
  //     <div className="min-h-screen flex items-center justify-center bg-background">
  //       <Loader2 className="h-8 w-8 animate-spin text-primary" />
  //     </div>
  //   );
  // }

  // if (!user) {
  //   return <Navigate to="/auth" replace />;
  // }

  // if (!isAdmin) {
  //   return <Navigate to="/" replace />;
  // }

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AdminSidebar />
        <main className="flex-1 overflow-auto">
          <header className="sticky top-0 z-10 h-14 border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 flex items-center px-6">
            <SidebarTrigger className="lg:hidden" />
          </header>
          <div className="p-6">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}