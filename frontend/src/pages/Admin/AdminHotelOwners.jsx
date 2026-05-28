import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { BedDouble, CalendarDays, Users, TrendingUp, User, LogOut, Search, CheckCircle, XCircle, Eye, Building2, Mail, Phone, MapPin, Clock, Image as ImageIcon } from "lucide-react";
import { format } from "date-fns";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { NotificationDropdown } from "@/components/admin/NotificationDropdown";
import { AdminSidebar } from "../../components/admin/AdminSidebar";
import useLogout from "../../hooks/useLogout";
import { getAllApplications, approveApplication, declineApplication } from "../../services/hotelApplicationService";
import { toast } from "react-toastify";
import Pagination from "@/components/ui/Pagination";

export default function AdminHotelOwners() {
  const { user } = useSelector((state) => state.auth);
  const [owners, setOwners] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOwner, setSelectedOwner] = useState(null);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    fetchOwners();
  }, []);

  // Refetch when filters change
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (!isLoading) {
        fetchOwners();
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, statusFilter]);

  const fetchOwners = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const filters = {
        status: statusFilter === 'all' ? undefined : statusFilter,
        search: searchQuery || undefined,
      };

      const response = await getAllApplications(filters);

      if (response.success && response.data) {
        setOwners(response.data.applications || []);
      } else {
        throw new Error(response.message || 'Failed to fetch applications');
      }
    } catch (error) {
      console.error('Error fetching applications:', error);
      setError(error.message || 'Failed to load applications');
      toast.error(error.message || 'Failed to load applications');
      setOwners([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async (ownerId) => {
    console.log('handleApprove called with:', ownerId);

    if (!confirm("Are you sure you want to approve this hotel owner application? This will create a hotel owner account and hotel record.")) {
      return;
    }

    try {
      const result = await approveApplication(ownerId, "Application approved by admin");

      if (result.success) {
        toast.success("Application approved successfully! Hotel owner account created.");
        // Refresh the list
        fetchOwners();
      } else {
        throw new Error(result.message || 'Failed to approve application');
      }
    } catch (error) {
      console.error('Error approving application:', error);
      toast.error(error.message || 'Failed to approve application');
    }
  };

  const handleDecline = async (ownerId) => {
    const reason = prompt("Please provide a reason for declining this application:");

    if (!reason || reason.trim() === '') {
      toast.error("Decline reason is required");
      return;
    }

    try {
      const result = await declineApplication(ownerId, reason);

      if (result.success) {
        toast.success("Application declined successfully.");
        // Refresh the list
        fetchOwners();
      } else {
        throw new Error(result.message || 'Failed to decline application');
      }
    } catch (error) {
      console.error('Error declining application:', error);
      toast.error(error.message || 'Failed to decline application');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "approved":
        return "bg-green-50 text-green-700 border-green-200";
      case "declined":
        return "bg-red-50 text-red-700 border-red-200";
      case "pending":
        return "bg-yellow-50 text-yellow-700 border-yellow-200";
      default:
        return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  // Helper function to get full image URL
  const getImageUrl = (imagePath) => {
    if (!imagePath) return null;
    // If it's already a full URL, return as is
    if (imagePath.startsWith('http')) return imagePath;
    // Otherwise prepend backend URL
    return `http://localhost:5000${imagePath}`;
  };

  const handleLogout = useLogout();

  const filteredOwners = owners.filter(owner => {
    const matchesSearch =
      owner.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      owner.hotel_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      owner.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      owner.hotel_location?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "all" || owner.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredOwners.length / itemsPerPage);
  const paginatedOwners = filteredOwners.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter]);
  // Calculate statistics
  const totalApplications = owners.length;
  const pendingApplications = owners.filter(o => o.status === "pending").length;
  const approvedApplications = owners.filter(o => o.status === "approved").length;
  const declinedApplications = owners.filter(o => o.status === "declined").length;

  return (
    <div className="flex h-screen bg-gray-50">

      <AdminSidebar activePage="hotel-owners" />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-gray-800">Hotel Owner Applications</h2>
              <p className="text-sm text-gray-500 mt-1">Review and approve hotel owner registrations</p>
            </div>

            <div className="flex items-center gap-4">
              <NotificationDropdown />
              <button className="flex items-center gap-3 px-4 py-2 hover:bg-gray-100 rounded-lg">
                <div className="w-8 h-8 bg-[#C9A962] rounded-full flex items-center justify-center">
                  <User size={16} className="text-white" />
                </div>
                <span className="text-sm font-medium text-gray-700">Admin</span>
              </button>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-8">
          {/* Statistics Cards */}
          <div className="grid grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Applications</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{totalApplications}</p>
                </div>
                <div className="p-3 bg-purple-50 rounded-lg">
                  <Building2 className="text-purple-600" size={24} />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Pending Review</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{pendingApplications}</p>
                </div>
                <div className="p-3 bg-yellow-50 rounded-lg">
                  <Clock className="text-yellow-600" size={24} />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Approved</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{approvedApplications}</p>
                </div>
                <div className="p-3 bg-green-50 rounded-lg">
                  <CheckCircle className="text-green-600" size={24} />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Declined</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{declinedApplications}</p>
                </div>
                <div className="p-3 bg-red-50 rounded-lg">
                  <XCircle className="text-red-600" size={24} />
                </div>
              </div>
            </div>
          </div>

          {/* Filters Bar */}
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by name, hotel, email, or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-white border-gray-200"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48 bg-white border-gray-200">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="declined">Declined</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Applications Table */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
            <div className="px-6 py-5 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                Applications ({filteredOwners.length})
              </h3>
            </div>

            <div className="p-6">
              {isLoading ? (
                <div className="text-center py-12">
                  <div className="inline-block w-8 h-8 border-4 border-[#C9A962] border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-gray-500 mt-4">Loading applications...</p>
                </div>
              ) : filteredOwners.length === 0 ? (
                <div className="text-center py-12">
                  <Building2 className="mx-auto h-12 w-12 text-gray-300" />
                  <p className="text-gray-500 mt-4">
                    {searchQuery || statusFilter !== "all"
                      ? "No applications found matching your filters."
                      : "No applications yet."}
                  </p>
                </div>
              ) : (
                <>
                  <div className="overflow-hidden">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Owner</th>
                          <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Hotel</th>
                          <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Location</th>
                          <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Type</th>
                          <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Rooms</th>
                          <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Applied</th>
                          <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                          <th className="text-right py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedOwners.map((owner) => (
                          <tr key={owner._id || owner.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                            <td className="py-4 px-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#C9A962] to-[#B8984E] flex items-center justify-center">
                                  <User className="h-5 w-5 text-white" />
                                </div>
                                <div>
                                  <p className="text-sm font-semibold text-gray-900">
                                    {owner.full_name}
                                  </p>
                                  <p className="text-xs text-gray-500">{owner.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-4 px-4">
                              <div className="flex items-center gap-2">
                                <Building2 className="h-4 w-4 text-gray-400" />
                                <span className="text-sm font-medium text-gray-900">
                                  {owner.hotel_name}
                                </span>
                              </div>
                            </td>
                            <td className="py-4 px-4">
                              <div className="flex items-center gap-2">
                                <MapPin className="h-4 w-4 text-gray-400" />
                                <span className="text-sm text-gray-700">
                                  {owner.hotel_location}
                                </span>
                              </div>
                            </td>
                            <td className="py-4 px-4">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                                {owner.hotel_type}
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              <span className="text-sm text-gray-700">{owner.number_of_rooms}</span>
                            </td>
                            <td className="py-4 px-4">
                              <span className="text-sm text-gray-700">
                                {owner.application_date ? format(new Date(owner.application_date), "MMM dd, yyyy") : "N/A"}
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${getStatusColor(owner.status)}`}>
                                {owner.status}
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  onClick={() => setSelectedOwner(owner)}
                                  className="p-2 text-gray-600 hover:text-[#C9A962] hover:bg-gray-100 rounded-lg transition-colors"
                                  title="View Details"
                                >
                                  <Eye className="h-4 w-4" />
                                </button>
                                {owner.status === "pending" && (
                                  <>
                                    <button
                                      onClick={() => handleApprove(owner._id || owner.id)}
                                      className="p-2 text-gray-600 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                      title="Approve Application"
                                    >
                                      <CheckCircle className="h-4 w-4" />
                                    </button>
                                    <button
                                      onClick={() => handleDecline(owner._id || owner.id)}
                                      className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                      title="Decline Application"
                                    >
                                      <XCircle className="h-4 w-4" />
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                    itemsPerPage={itemsPerPage}
                    totalItems={filteredOwners.length}
                    onItemsPerPageChange={setItemsPerPage}
                    showItemsPerPage={true}
                  />
                </>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Application Details Dialog */}
      <Dialog open={!!selectedOwner} onOpenChange={() => setSelectedOwner(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-white">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-gray-900">Hotel Owner Application Details</DialogTitle>
          </DialogHeader>
          {selectedOwner && (
            <div className="space-y-6 mt-4">
              {/* Hotel Image */}
              <div className="w-full h-64 rounded-xl overflow-hidden bg-gray-100 border-2 border-gray-200">
                {selectedOwner.hotel_image ? (
                  <img
                    src={getImageUrl(selectedOwner.hotel_image)}
                    alt={selectedOwner.hotel_name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://via.placeholder.com/800x600?text=Image+Not+Available';
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <ImageIcon className="h-16 w-16 text-gray-400" />
                  </div>
                )}
              </div>

              {/* Status Banner */}
              <div className={`rounded-lg p-4 border ${getStatusColor(selectedOwner.status)}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold capitalize">Application Status: {selectedOwner.status}</p>
                    {selectedOwner.approved_date && (
                      <p className="text-xs mt-1">Approved on {selectedOwner.approved_date ? format(new Date(selectedOwner.approved_date), "MMMM dd, yyyy 'at' h:mm a") : "N/A"}</p>
                    )}
                    {selectedOwner.declined_date && (
                      <p className="text-xs mt-1">Declined on {selectedOwner.declined_date ? format(new Date(selectedOwner.declined_date), "MMMM dd, yyyy 'at' h:mm a") : "N/A"}</p>
                    )}
                  </div>
                  {selectedOwner.status === "pending" && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          handleApprove(selectedOwner._id || selectedOwner.id);
                          setSelectedOwner(null);
                        }}
                        className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                      >
                        <CheckCircle className="h-4 w-4" />
                        Approve
                      </button>
                      <button
                        onClick={() => {
                          handleDecline(selectedOwner._id || selectedOwner.id);
                          setSelectedOwner(null);
                        }}
                        className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
                      >
                        <XCircle className="h-4 w-4" />
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Owner Information */}
              <div className="border-t border-gray-200 pt-6">
                <h4 className="text-base font-semibold text-gray-900 mb-4">Owner Information</h4>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">Full Name</p>
                    <p className="text-sm text-gray-900">{selectedOwner.full_name}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">Experience</p>
                    <p className="text-sm text-gray-900">{selectedOwner.experience_years} years in hospitality</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">Email</p>
                    <p className="text-sm text-gray-900">{selectedOwner.email}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">Phone</p>
                    <p className="text-sm text-gray-900">{selectedOwner.phone}</p>
                  </div>
                </div>
              </div>

              {/* Hotel Information */}
              <div className="border-t border-gray-200 pt-6">
                <h4 className="text-base font-semibold text-gray-900 mb-4">Hotel Information</h4>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">Hotel Name</p>
                    <p className="text-sm text-gray-900">{selectedOwner.hotel_name}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">Hotel Type</p>
                    <p className="text-sm text-gray-900">{selectedOwner.hotel_type}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">Location</p>
                    <p className="text-sm text-gray-900">{selectedOwner.hotel_location}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">Number of Rooms</p>
                    <p className="text-sm text-gray-900">{selectedOwner.number_of_rooms} rooms</p>
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-sm font-medium text-gray-500 mb-1">Description</p>
                  <p className="text-sm text-gray-700 bg-gray-50 p-4 rounded-lg">
                    {selectedOwner.description}
                  </p>
                </div>
              </div>

              {/* Business Documentation */}
              <div className="border-t border-gray-200 pt-6">
                <h4 className="text-base font-semibold text-gray-900 mb-4">Business Documentation</h4>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">Business License</p>
                    <p className="text-sm text-gray-900 font-mono">{selectedOwner.business_license}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">Tax ID</p>
                    <p className="text-sm text-gray-900 font-mono">{selectedOwner.tax_id}</p>
                  </div>
                </div>
              </div>

              {/* Decline Reason (if declined) */}
              {selectedOwner.status === "declined" && selectedOwner.decline_reason && (
                <div className="border-t border-gray-200 pt-6">
                  <h4 className="text-base font-semibold text-gray-900 mb-4">Decline Reason</h4>
                  <p className="text-sm text-gray-700 bg-red-50 p-4 rounded-lg border border-red-200">
                    {selectedOwner.decline_reason}
                  </p>
                </div>
              )}

              {/* Application Date */}
              <div className="border-t border-gray-200 pt-6">
                <p className="text-xs text-gray-500">
                  Application submitted on {selectedOwner.application_date ? format(new Date(selectedOwner.application_date), "MMMM dd, yyyy 'at' h:mm a") : "N/A"}
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}