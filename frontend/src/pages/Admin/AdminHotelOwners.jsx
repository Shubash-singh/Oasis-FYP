import { useEffect, useState } from "react";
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

export default function AdminHotelOwners() {
  const [owners, setOwners] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOwner, setSelectedOwner] = useState(null);

  useEffect(() => {
    fetchOwners();
  }, []);

  const fetchOwners = async () => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const mockOwners = [
      {
        id: "owner-1",
        full_name: "Marcus Wellington",
        email: "marcus.wellington@hotels.com",
        phone: "+1 (555) 111-2222",
        hotel_name: "Grand Plaza Hotel",
        hotel_location: "New York, NY",
        hotel_type: "Luxury",
        number_of_rooms: 150,
        business_license: "BL-2024-001234",
        tax_id: "TAX-987654321",
        status: "pending",
        application_date: "2025-02-05T10:30:00",
        description: "Luxury 5-star hotel in the heart of Manhattan with premium amenities and services.",
        experience_years: 15,
        hotel_image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800",
      },
      {
        id: "owner-2",
        full_name: "Sarah Chen",
        email: "sarah.chen@beachresort.com",
        phone: "+1 (555) 222-3333",
        hotel_name: "Sunset Beach Resort",
        hotel_location: "Miami, FL",
        hotel_type: "Resort",
        number_of_rooms: 200,
        business_license: "BL-2024-002345",
        tax_id: "TAX-876543210",
        status: "approved",
        application_date: "2025-01-28T14:20:00",
        approved_date: "2025-02-01T09:15:00",
        description: "Beachfront resort with ocean views, water sports, and family-friendly activities.",
        experience_years: 10,
        hotel_image: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800",
      },
      {
        id: "owner-3",
        full_name: "David Thompson",
        email: "david.thompson@mountainlodge.com",
        phone: "+1 (555) 333-4444",
        hotel_name: "Alpine Mountain Lodge",
        hotel_location: "Aspen, CO",
        hotel_type: "Lodge",
        number_of_rooms: 80,
        business_license: "BL-2024-003456",
        tax_id: "TAX-765432109",
        status: "pending",
        application_date: "2025-02-07T11:00:00",
        description: "Cozy mountain lodge with ski-in/ski-out access and rustic charm.",
        experience_years: 8,
        hotel_image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800",
      },
      {
        id: "owner-4",
        full_name: "Isabella Rodriguez",
        email: "isabella.rodriguez@citysuites.com",
        phone: "+1 (555) 444-5555",
        hotel_name: "Downtown City Suites",
        hotel_location: "Chicago, IL",
        hotel_type: "Business",
        number_of_rooms: 120,
        business_license: "BL-2024-004567",
        tax_id: "TAX-654321098",
        status: "approved",
        application_date: "2025-01-20T16:45:00",
        approved_date: "2025-01-25T10:30:00",
        description: "Modern business hotel with conference facilities and executive services.",
        experience_years: 12,
        hotel_image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800",
      },
      {
        id: "owner-5",
        full_name: "James Wilson",
        email: "james.wilson@boutiqueinn.com",
        phone: "+1 (555) 555-6666",
        hotel_name: "Heritage Boutique Inn",
        hotel_location: "Charleston, SC",
        hotel_type: "Boutique",
        number_of_rooms: 45,
        business_license: "BL-2024-005678",
        tax_id: "TAX-543210987",
        status: "declined",
        application_date: "2025-01-15T09:15:00",
        declined_date: "2025-01-18T14:20:00",
        decline_reason: "Insufficient documentation provided. Business license verification failed.",
        description: "Historic boutique inn with antique furnishings and southern hospitality.",
        experience_years: 5,
        hotel_image: "https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800",
      },
      {
        id: "owner-6",
        full_name: "Olivia Martinez",
        email: "olivia.martinez@familyinn.com",
        phone: "+1 (555) 666-7777",
        hotel_name: "Sunshine Family Inn",
        hotel_location: "Orlando, FL",
        hotel_type: "Family",
        number_of_rooms: 100,
        business_license: "BL-2024-006789",
        tax_id: "TAX-432109876",
        status: "pending",
        application_date: "2025-02-06T13:30:00",
        description: "Family-friendly hotel near theme parks with kids' activities and suites.",
        experience_years: 7,
        hotel_image: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800",
      },
      {
        id: "owner-7",
        full_name: "Robert Kim",
        email: "robert.kim@exechotel.com",
        phone: "+1 (555) 777-8888",
        hotel_name: "Executive Business Hotel",
        hotel_location: "San Francisco, CA",
        hotel_type: "Business",
        number_of_rooms: 180,
        business_license: "BL-2024-007890",
        tax_id: "TAX-321098765",
        status: "approved",
        application_date: "2025-01-10T08:20:00",
        approved_date: "2025-01-15T11:45:00",
        description: "Premium business hotel in financial district with meeting rooms and tech amenities.",
        experience_years: 20,
        hotel_image: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800",
      },
      {
        id: "owner-8",
        full_name: "Emma Johnson",
        email: "emma.johnson@countryfarm.com",
        phone: "+1 (555) 888-9999",
        hotel_name: "Countryside Farm Stay",
        hotel_location: "Nashville, TN",
        hotel_type: "Inn",
        number_of_rooms: 30,
        business_license: "BL-2024-008901",
        tax_id: "TAX-210987654",
        status: "pending",
        application_date: "2025-02-08T15:10:00",
        description: "Rustic farm stay with organic dining and nature activities.",
        experience_years: 3,
        hotel_image: "https://images.unsplash.com/photo-1587061949409-02df41d5e562?w=800",
      },
    ];
    
    setOwners(mockOwners);
    setIsLoading(false);
  };

  const updateOwnerStatus = async (ownerId, newStatus, declineReason = null) => {
    const updateData = {
      status: newStatus,
      ...(newStatus === "approved" && { approved_date: new Date().toISOString() }),
      ...(newStatus === "declined" && { 
        declined_date: new Date().toISOString(),
        decline_reason: declineReason || "Application does not meet requirements."
      }),
    };

    setOwners(owners.map(owner => 
      owner.id === ownerId 
        ? { ...owner, ...updateData }
        : owner
    ));
    
    alert(`Hotel owner application ${newStatus} successfully!`);
  };

  const handleApprove = (ownerId) => {
    if (confirm("Are you sure you want to approve this hotel owner application?")) {
      updateOwnerStatus(ownerId, "approved");
    }
  };

  const handleDecline = (ownerId) => {
    const reason = prompt("Please provide a reason for declining this application:");
    if (reason) {
      updateOwnerStatus(ownerId, "declined", reason);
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

  const handleLogout = () => {
    console.log("Logging out...");
    window.location.href = "/auth";
  };

  const filteredOwners = owners.filter(owner => {
    const matchesSearch = 
      owner.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      owner.hotel_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      owner.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      owner.hotel_location?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || owner.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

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
                      {filteredOwners.map((owner) => (
                        <tr key={owner.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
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
                              {format(new Date(owner.application_date), "MMM dd, yyyy")}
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
                                    onClick={() => handleApprove(owner.id)}
                                    className="p-2 text-gray-600 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                    title="Approve Application"
                                  >
                                    <CheckCircle className="h-4 w-4" />
                                  </button>
                                  <button
                                    onClick={() => handleDecline(owner.id)}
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
                    src={selectedOwner.hotel_image}
                    alt={selectedOwner.hotel_name}
                    className="w-full h-full object-cover"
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
                      <p className="text-xs mt-1">Approved on {format(new Date(selectedOwner.approved_date), "MMMM dd, yyyy 'at' h:mm a")}</p>
                    )}
                    {selectedOwner.declined_date && (
                      <p className="text-xs mt-1">Declined on {format(new Date(selectedOwner.declined_date), "MMMM dd, yyyy 'at' h:mm a")}</p>
                    )}
                  </div>
                  {selectedOwner.status === "pending" && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          handleApprove(selectedOwner.id);
                          setSelectedOwner(null);
                        }}
                        className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                      >
                        <CheckCircle className="h-4 w-4" />
                        Approve
                      </button>
                      <button
                        onClick={() => {
                          handleDecline(selectedOwner.id);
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
                  Application submitted on {format(new Date(selectedOwner.application_date), "MMMM dd, yyyy 'at' h:mm a")}
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}