import { useState } from "react"
import { 
  Users, 
  Home, 
  TrendingUp, 
  AlertCircle, 
  Calendar, 
  DollarSign,
  LayoutDashboard,
  Hotel,
  BookOpen,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  Search
} from "lucide-react"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"

const Dashboard = () => {

  const chartData = [
    { month: "Jan", revenue: 4000, bookings: 24 },
    { month: "Feb", revenue: 3000, bookings: 18 },
    { month: "Mar", revenue: 2000, bookings: 12 },
    { month: "Apr", revenue: 2780, bookings: 22 },
    { month: "May", revenue: 1890, bookings: 14 },
    { month: "Jun", revenue: 2390, bookings: 20 },
  ]

  const recentBookings = [
    { name: "John Doe", room: "Deluxe Ocean View", date: "2025-01-10", status: "Confirmed" },
    { name: "Sarah Smith", room: "Mountain Suite", date: "2025-01-09", status: "Confirmed" },
    { name: "Mike Johnson", room: "Urban Penthouse", date: "2025-01-08", status: "Pending" },
    { name: "Emma Wilson", room: "Tropical Bungalow", date: "2025-01-07", status: "Confirmed" },
  ]

  const sidebarItems = [
    { icon: LayoutDashboard, label: "Dashboard", active: true },
    { icon: Hotel, label: "Rooms", active: false },
    { icon: BookOpen, label: "Bookings", active: false },
    { icon: Users, label: "Guests", active: false },
    { icon: TrendingUp, label: "Analytics", active: false },
    { icon: Settings, label: "Settings", active: false },
  ]

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 transform transition-transform duration-300 translate-x-0`}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">
                Oasis <span className="text-amber-600">Gateway</span>
              </h2>
              <button 
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden p-2 hover:bg-slate-100 rounded-lg"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1">
            {sidebarItems.map((item, idx) => (
              <button
                key={idx}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  item.active
                    ? "bg-amber-50 text-amber-600"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <item.icon size={20} />
                {item.label}
              </button>
            ))}
          </nav>

          {/* User Profile */}
          <div className="p-4 border-t border-slate-200">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
              <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-amber-600 rounded-full flex items-center justify-center text-white font-semibold">
                AD
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-slate-900">Admin User</p>
                <p className="text-xs text-slate-600">admin@hotel.com</p>
              </div>
            </div>
            <button className="w-full mt-3 flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-all">
              <LogOut size={20} />
              Logout
            </button>
          </div>
        </div>
      </aside>


      {/* Main Content */}
      <div className="flex-1 ml-64 overflow-auto">
        {/* Top Bar */}
        <div className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 hover:bg-slate-100 rounded-lg"
              >
                <Menu size={24} />
              </button>
              <div className="relative hidden md:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input
                  type="text"
                  placeholder="Search..."
                  className="pl-10 pr-4 py-2 w-64 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button className="p-2 hover:bg-slate-100 rounded-lg relative">
                <Bell size={20} className="text-slate-600" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-amber-600 rounded-full flex items-center justify-center text-white font-semibold">
                AD
              </div>
            </div>
          </div>
        </div>

        {/* Dashboard Content */}
        <div className="p-6 md:p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
                Dashboard Overview
              </h1>
              <p className="text-slate-600">Welcome back! Here's what's happening today.</p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-4 gap-4 md:gap-6">
              {/* Total Users */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
                    <Users className="text-blue-600" size={24} />
                  </div>
                </div>
                <p className="text-slate-600 text-sm font-medium mb-1">Total Users</p>
                <p className="text-3xl font-bold text-slate-900 mb-2">1,248</p>
                <p className="text-green-600 text-sm font-medium">↑ 12% from last month</p>
              </div>

              {/* Active Rooms */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-cyan-50 rounded-xl flex items-center justify-center">
                    <Home className="text-cyan-600" size={24} />
                  </div>
                </div>
                <p className="text-slate-600 text-sm font-medium mb-1">Active Rooms</p>
                <p className="text-3xl font-bold text-slate-900 mb-2">86/120</p>
                <p className="text-slate-600 text-sm font-medium">71.7% occupancy</p>
              </div>

              {/* Total Revenue */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center">
                    <DollarSign className="text-green-600" size={24} />
                  </div>
                </div>
                <p className="text-slate-600 text-sm font-medium mb-1">Total Revenue</p>
                <p className="text-3xl font-bold text-slate-900 mb-2">$84,932</p>
                <p className="text-green-600 text-sm font-medium">↑ 8% from last month</p>
              </div>

              {/* Pending Issues */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center">
                    <AlertCircle className="text-amber-600" size={24} />
                  </div>
                </div>
                <p className="text-slate-600 text-sm font-medium mb-1">Pending Issues</p>
                <p className="text-3xl font-bold text-slate-900 mb-2">3</p>
                <p className="text-amber-600 text-sm font-medium">2 urgent</p>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-2 gap-4 md:gap-6">
              {/* Revenue Trend */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                    <TrendingUp className="text-blue-600" size={20} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">Revenue Trend</h3>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis 
                      dataKey="month" 
                      stroke="#64748b" 
                      style={{ fontSize: '12px' }}
                    />
                    <YAxis 
                      stroke="#64748b" 
                      style={{ fontSize: '12px' }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: "#ffffff", 
                        border: "1px solid #e2e8f0", 
                        borderRadius: "12px",
                        boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)"
                      }} 
                    />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="revenue" 
                      stroke="#3b82f6" 
                      strokeWidth={3} 
                      dot={{ fill: "#3b82f6", r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Bookings Overview */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-cyan-50 rounded-lg flex items-center justify-center">
                    <Calendar className="text-cyan-600" size={20} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">Bookings Overview</h3>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis 
                      dataKey="month" 
                      stroke="#64748b" 
                      style={{ fontSize: '12px' }}
                    />
                    <YAxis 
                      stroke="#64748b" 
                      style={{ fontSize: '12px' }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: "#ffffff", 
                        border: "1px solid #e2e8f0", 
                        borderRadius: "12px",
                        boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)"
                      }} 
                    />
                    <Legend />
                    <Bar 
                      dataKey="bookings" 
                      fill="#06b6d4" 
                      radius={[8, 8, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recent Bookings */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <h3 className="text-lg font-bold text-slate-900 mb-6">Recent Bookings</h3>
              <div className="space-y-3">
                {recentBookings.map((booking, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100 hover:bg-slate-100 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-semibold">
                        {booking.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <p className="text-slate-900 font-semibold">{booking.name}</p>
                        <p className="text-slate-600 text-sm">
                          {booking.room} • {booking.date}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`px-4 py-1.5 rounded-full text-xs font-semibold ${
                        booking.status === "Confirmed" 
                          ? "bg-green-100 text-green-700" 
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard