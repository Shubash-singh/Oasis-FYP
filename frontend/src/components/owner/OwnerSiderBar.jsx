import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarHeader,
    SidebarFooter,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import {
    LayoutDashboard,
    Building2,
    DoorOpen,
    CalendarCheck,
    Star,
    Settings,
    LogOut,
    User,
    Users,
} from "lucide-react";
import { logout } from "../../redux/slice/AuthSlice";
import useLogout from "../../hooks/useLogout";


const menuItems = [
    { title: "Dashboard", icon: LayoutDashboard, path: "/owner" },
    { title: "Rooms", icon: DoorOpen, path: "/owner/rooms" },
    { title: "Bookings", icon: CalendarCheck, path: "/owner/bookings" },
    { title: "Guests", icon: Users, path: "/owner/guests" },
    { title: "My Hotel", icon: Building2, path: "/owner/hotel" },
    { title: "Reviews", icon: Star, path: "/owner/review" },
    { title: "Profile", icon: User, path: "/owner/profile" },
    { title: "Settings", icon: Settings, path: "/owner/settings" },
];

export function OwnerSidebar() {
    const location = useLocation();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const handleLogout = useLogout();
    const { user } = useSelector((state) => state.auth);




    return (
        <Sidebar className="border-r border-border/50">
            <SidebarHeader className="border-b border-border/50 p-4">
                <Link to="/owner" className="flex items-center gap-2">
                    <Building2 className="h-8 w-8 text-primary" />
                    <div>
                        <h1 className="text-lg font-serif font-bold text-foreground">Hotel Owner</h1>
                        <p className="text-xs text-muted-foreground">Management Portal</p>
                    </div>
                </Link>
            </SidebarHeader>

            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>Management</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {menuItems.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton
                                        asChild
                                        isActive={location.pathname === item.path}
                                        className="hover:bg-accent"
                                    >
                                        <Link to={item.path}>
                                            <item.icon className="h-4 w-4" />
                                            <span>{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="border-t border-border/50 p-4">
                <div className="flex items-center gap-3 mb-4">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                            {user?.name || "Hotel Owner"}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                            {user?.email}
                        </p>
                    </div>
                </div>
                <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => {
                        handleLogout();
                    }}
                >
                    <LogOut className="h-4 w-4 mr-2" />
                    Sign Out
                </Button>
            </SidebarFooter>
        </Sidebar>
    );
}
