import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../../redux/slice/AuthSlice";
import { Menu, X, User, LogIn, LogOut, User2 } from "lucide-react";
import useLogout from "../../hooks/useLogout";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const handleLogout = useLogout();
  
  // Get auth state from Redux
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  
  const isHomePage = location.pathname === "/";

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Rooms", path: "/rooms" },
    // ...(!isAuthenticated ? [{ name: "Owner Panel", path: "/owner" }] : [])
  ];

  // Additional nav links for authenticated users
  const authNavLinks = [
    ...(user?.role === "admin" ? [{ name: "Dashboard", path: "/dashboard" }] : []),
    ...(user?.role === "owner" ? [{ name: "Owner Panel", path: "/owner" }] : []),
    { name: "My Bookings", path: "/bookings" },
    { name: "Profile", path: "/profile" },
  ];

  // Handle scroll effect - detect when hero section ends
  useEffect(() => {
    const handleScroll = () => {
      // Try to find hero section
      const heroSection = document.querySelector('.hero-section') || 
                          document.querySelector('[data-hero]') ||
                          document.querySelector('section:first-of-type');
      
      if (heroSection) {
        const heroBottom = heroSection.offsetTop + heroSection.offsetHeight;
        setIsScrolled(window.scrollY > heroBottom - 100);
      } else {
        // Fallback to viewport height if hero section not found
        setIsScrolled(window.scrollY > window.innerHeight - 100);
      }
    };

    // Initial check
    handleScroll();

    window.addEventListener("scroll", handleScroll);
    window.addEventListener("resize", handleScroll);
    
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [location.pathname]);

  const handleSignOut = () => {
    handleLogout();
    setIsMenuOpen(false);
  };

  return (
    <header 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? "bg-[#272d40] backdrop-blur-md shadow-lg" 
          : "bg-[#272d40]"
      }`}
    >
      <div className="container mx-auto px-6">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <span className="font-serif text-2xl font-bold text-white">
              Oasis <span className="text-[#C9A962]">Gateways</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className=" md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`font-sans text-sm font-medium transition-colors hover:text-primary ${
                  isHomePage 
                    ? "text-white/90 hover:text-[#cbab62]" 
                    : "text-white hover:text-foreground"
                } ${
                  location.pathname === link.path 
                    ? isHomePage ? "text-[#cbab62]" : "text-foreground" 
                    : ""
                }`}
              >
                {link.name}
              </Link>
            ))}
            
            {/* Show additional links for authenticated users */}
            {isAuthenticated && authNavLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`font-sans text-sm font-medium transition-colors hover:text-primary ${
                  isHomePage 
                    ? "text-white/90 hover:text-[#cbab62]" 
                    : "text-white hover:text-foreground"
                } ${
                  location.pathname === link.path 
                    ? isHomePage ? "text-[#cbab62]" : "text-foreground" 
                    : ""
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Auth Buttons - Show based on authentication status */}
          <div className=" md:flex items-center gap-4">
            {isAuthenticated ? (
              <>
                {/* User Name */}
                <div className="flex items-center gap-2 text-white">
                  <User className="w-4 h-4" />
                  <span className="text-sm font-medium">{user?.name}</span>
                </div>
                
                {/* Sign Out Button */}
                <button 
                  onClick={handleSignOut}
                  className="text-white flex items-center gap-2 border-2 border-white/30 hover:border-white/60 py-2 px-4 rounded-lg transition-all"
                >
                  <LogOut size={18} />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                {/* Sign In Button */}
                <Link to="/auth">
                  <button className="text-white flex items-center gap-2 border-2 border-white/30 hover:border-white/60 py-2 px-4 rounded-lg transition-all">
                    <LogIn size={18} />
                    Sign In
                  </button>
                </Link>
                
                {/* Register Button */}
                <Link to="/auth?mode=signup">
                  <button className="text-black bg-[#cbab62] hover:bg-[#b8984f] flex items-center gap-2 py-2 px-4 rounded-lg transition-all">
                    <User2 size={18} />
                    Register
                  </button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className={`md:hidden p-2 ${isHomePage ? "text-white" : "text-foreground"}`}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-slate-900/95 backdrop-blur-sm border-t border-white/10">
          <nav className="container mx-auto px-6 py-4 flex flex-col gap-4">
            {/* Main Nav Links */}
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="font-sans text-sm font-medium text-white py-2 hover:text-[#cbab62] transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                {link.name}
              </Link>
            ))}
            
            {/* Auth Nav Links (if authenticated) */}
            {isAuthenticated && authNavLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="font-sans text-sm font-medium text-white py-2 hover:text-[#cbab62] transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                {link.name}
              </Link>
            ))}

            {/* Mobile Auth Buttons */}
            <div className="flex flex-col gap-3 pt-4 border-t border-white/10">
              {isAuthenticated ? (
                <>
                  {/* User Info */}
                  <div className="flex items-center gap-2 text-white py-2">
                    <User className="w-4 h-4" />
                    <span className="text-sm font-medium">{user?.name}</span>
                  </div>
                  
                  {/* Sign Out */}
                  <button 
                    onClick={handleSignOut}
                    className="text-white flex items-center justify-center gap-2 border-2 border-white/30 py-2 px-4 rounded-lg"
                  >
                    <LogOut size={18} />
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  {/* Sign In */}
                  <Link to="/auth" className="w-full">
                    <button 
                      onClick={() => setIsMenuOpen(false)}
                      className="w-full text-white flex items-center justify-center gap-2 border-2 border-white/30 py-2 px-4 rounded-lg"
                    >
                      <LogIn size={18} />
                      Sign In
                    </button>
                  </Link>
                  
                  {/* Register */}
                  <Link to="/auth?mode=signup" className="w-full">
                    <button 
                      onClick={() => setIsMenuOpen(false)}
                      className="w-full text-black bg-[#cbab62] flex items-center justify-center gap-2 py-2 px-4 rounded-lg"
                    >
                      <User2 size={18} />
                      Register
                    </button>
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;