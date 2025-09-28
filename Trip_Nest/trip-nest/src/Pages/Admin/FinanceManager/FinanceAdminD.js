import React, { useEffect, useMemo, useState } from "react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from "recharts";
import { 
  CreditCard, 
  Wallet, 
  TrendingUp, 
  TrendingDown, 
  ShoppingBag, 
  Plane, 
  Lightbulb, 
  Building, 
  Bus,
  Briefcase,
  Download,
  Plus,
  Grid3X3,
  Receipt,
  LogOut,
  ArrowRight
} from "lucide-react";
import { getFinanceSummary, listFinanceExpenses } from "../../../features/auth/payroll/api";
import { getAllBookings } from "../../../features/auth/bookings/api";
import { io } from "socket.io-client";

export default function FinanceAdminD() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [summary, setSummary] = useState({ totalBalance: 0, totalIncome: 0, totalExpenses: 0 });
  const [incomeSeries, setIncomeSeries] = useState([]);
  const [expenseSeries, setExpenseSeries] = useState([]);
  const [expenseItems, setExpenseItems] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const formatCurrency = (n) => {
    const num = Number(n || 0);
    return num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  // Function to calculate total income from all bookings
  const calculateTotalIncomeFromBookings = (bookings) => {
    if (!bookings || !Array.isArray(bookings)) {
      console.log("No bookings data available");
      return 0;
    }

    const totalIncome = bookings.reduce((sum, booking) => {
      // Try different possible fields for the booking amount
      const amount = booking.pricing?.total || 
                   booking.total || 
                   booking.amount || 
                   booking.price || 
                   0;
      
      const numericAmount = Number(amount) || 0;
      
      console.log(`Booking: ${booking.packageSnapshot?.name || booking.name || 'Unknown'} - Amount: $${numericAmount}`);
      
      return sum + numericAmount;
    }, 0);

    console.log(`Total bookings: ${bookings.length}`);
    console.log(`Total income calculated: $${totalIncome.toFixed(2)}`);
    
    return totalIncome;
  };

  const refresh = async () => {
    try {
      setLoading(true);
      setError("");
      
      // Fetch bookings data to calculate real income
      const bookingsData = await getAllBookings();
      setBookings(bookingsData || []);
      
      // Calculate total income using the dedicated function
      const totalIncomeFromBookings = calculateTotalIncomeFromBookings(bookingsData);
      
      // Always fetch all-time data
      const data = await getFinanceSummary({ from: "1970-01-01" });
      const summaryData = data?.summary || { totalBalance: 0, totalIncome: 0, totalExpenses: 0 };
      
      // Update summary with real booking income
      setSummary({
        ...summaryData,
        totalIncome: totalIncomeFromBookings,
        totalBalance: totalIncomeFromBookings - summaryData.totalExpenses
      });
      
      setIncomeSeries(data?.charts?.incomeSeries || []);
      setExpenseSeries(data?.charts?.expenseSeries || []);
      const expensesRes = await listFinanceExpenses({ from: "1970-01-01" });
      setExpenseItems(Array.isArray(expensesRes?.items) ? expensesRes.items : []);
      setLastUpdated(new Date());
    } catch (e) {
      setError(e?.message || "Failed to load summary");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let timerId;
    const start = () => {
      refresh();
      timerId = setInterval(refresh, 3000);
    };
    const stop = () => timerId && clearInterval(timerId);
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        start();
      } else {
        stop();
      }
    };
    start();
    document.addEventListener("visibilitychange", handleVisibility);

    // --- SOCKET.IO REAL-TIME ---
    const socket = io("http://localhost:4000"); // Change to your backend URL if needed
    socket.on("financeUpdate", () => {
      refresh();
    });
    return () => {
      stop();
      document.removeEventListener("visibilitychange", handleVisibility);
      socket.disconnect();
    };
  }, []);

  const recentTransactions = expenseItems.map((e) => ({
    id: e.id,
    name: e.type === "salary" ? `Salary - ${e.employeeName || "Employee"}` : (e.type || "Expense"),
    date: e.effectiveFrom ? new Date(e.effectiveFrom).toLocaleDateString() : "",
    amount: -Math.abs(Number(e.amount || 0)),
    icon: Briefcase,
    color: "text-red-500"
  }));

  const incomeChartData = useMemo(() => incomeSeries.map(d => ({ name: d.date, amount: d.amount })), [incomeSeries]);

  const expenseTrendData = useMemo(() => expenseSeries.map(d => ({ name: d.date, amount: d.amount })), [expenseSeries]);

  const financialOverviewData = [
    { name: "Total Balance", value: summary.totalBalance, color: "#8B5CF6" },
    { name: "Total Expenses", value: summary.totalExpenses, color: "#EF4444" },
    { name: "Total Income", value: summary.totalIncome, color: "#F97316" }
  ];

  const navigationItems = [
    { id: "dashboard", label: "Dashboard", icon: Grid3X3 },
    { id: "income", label: "Income", icon: Wallet },
    { id: "expense", label: "Expense", icon: Receipt },
    { id: "logout", label: "Logout", icon: LogOut }
  ];

  const renderDashboard = () => (
    <div className="space-y-6">
      {lastUpdated && (
        <div className="text-right text-xs text-gray-500">Last updated: {lastUpdated.toLocaleTimeString()}</div>
      )}
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Total Balance</p>
              <p className="text-2xl font-bold text-gray-900">${formatCurrency(summary.totalBalance)}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Total Income</p>
              <p className="text-2xl font-bold text-gray-900">${formatCurrency(summary.totalIncome)}</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
              <Wallet className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border">
        <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Total Expenses</p>
              <p className="text-2xl font-bold text-gray-900">${formatCurrency(summary.totalExpenses)}</p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
              <TrendingDown className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>
        </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Transactions */}
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Recent Transactions</h3>
            <button className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1">
              See All <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-4">
            {recentTransactions.map((transaction) => {
              const IconComponent = transaction.icon;
              return (
                <div key={transaction.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${transaction.color.replace('text-', 'bg-').replace('-500', '-100')}`}>
                      <IconComponent className={`w-5 h-5 ${transaction.color}`} />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{transaction.name}</p>
                      <p className="text-sm text-gray-500">{transaction.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`font-semibold ${transaction.amount < 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {transaction.amount < 0 ? '-' : '+'} ${Math.abs(transaction.amount).toLocaleString()}
                    </span>
                    {transaction.amount < 0 ? (
                      <TrendingDown className="w-4 h-4 text-red-500" />
                    ) : (
                      <TrendingUp className="w-4 h-4 text-green-500" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
                </div>

        {/* Financial Overview Chart */}
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Financial Overview</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={financialOverviewData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {financialOverviewData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, '']} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center mt-4">
            <div className="text-center">
              <p className="text-sm text-gray-600">Total Balance</p>
              <p className="text-2xl font-bold text-gray-900">${formatCurrency(summary.totalBalance)}</p>
            </div>
          </div>
          <div className="flex justify-center gap-6 mt-4">
            {financialOverviewData.map((item, index) => (
              <div key={index} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                <span className="text-sm text-gray-600">{item.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderIncome = () => (
    <div className="space-y-6">
      {/* Income Overview */}
      <div className="bg-white rounded-xl p-6 shadow-sm border">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Income Overview</h3>
            <p className="text-sm text-gray-600">Track your earnings over time and analyze your income trends.</p>
          </div>
          <button className="bg-[#042391] text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-[#042391]/90 transition-colors">
            <Plus className="w-4 h-4" />
            Add Income
          </button>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={incomeChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, 'Amount']} />
              <Bar dataKey="amount" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
            </div>
    </div>
  );

  const renderExpense = () => (
    <div className="space-y-6">
      {/* Expense Overview */}
      <div className="bg-white rounded-xl p-6 shadow-sm border">
        <div className="flex items-center justify-between mb-6">
            <div>
            <h3 className="text-lg font-semibold text-gray-900">Expense Overview</h3>
            <p className="text-sm text-gray-600">Track your spending trends over time and gain insights into where your money goes.</p>
          </div>
          <button className="bg-[#042391] text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-[#042391]/90 transition-colors">
            <Plus className="w-4 h-4" />
            Add Expense
                    </button>
                </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={expenseTrendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, 'Amount']} />
              <Bar dataKey="amount" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
                </div>

      {/* All Expenses */}
      <div className="bg-white rounded-xl p-6 shadow-sm border">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">All Expenses</h3>
          <button className="flex items-center gap-2 text-gray-600 hover:text-gray-800 border border-gray-300 px-3 py-2 rounded-lg">
            <Download className="w-4 h-4" />
            Download
                        </button>
                    </div>
        <div className="space-y-4">
          {recentTransactions.map((transaction) => {
            const IconComponent = transaction.icon;
            return (
              <div key={transaction.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${transaction.color.replace('text-', 'bg-').replace('-500', '-100')}`}>
                    <IconComponent className={`w-5 h-5 ${transaction.color}`} />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{transaction.name}</p>
                    <p className="text-sm text-gray-500">{transaction.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-red-600">
                    - ${Math.abs(transaction.amount).toLocaleString()}
                  </span>
                  <TrendingDown className="w-4 h-4 text-red-500" />
                </div>
              </div>
            );
          })}
        </div>
                </div>
            </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-white shadow-sm border-r min-h-screen">
          <div className="p-6">
            <h1 className="text-xl font-bold text-gray-900 mb-8">Expense Tracker</h1>
            
            {/* User Profile */}
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                  MW
                </div>
              </div>
              <div>
                <p className="font-medium text-gray-900">Mike William</p>
                </div>
            </div>

            {/* Navigation */}
            <nav className="space-y-2">
              {navigationItems.map((item) => {
                const IconComponent = item.icon;
                const isActive = activeTab === item.id;
                return (
                <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                      isActive
                        ? 'bg-[#042391] text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <IconComponent className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-8">
          {activeTab === "dashboard" && renderDashboard()}
          {activeTab === "income" && renderIncome()}
          {activeTab === "expense" && renderExpense()}
          {activeTab === "logout" && (
            <div className="flex items-center justify-center h-64">
              <p className="text-gray-500">Logout functionality would be implemented here</p>
            </div>
        )}
        </div>
      </div>
        </div>
    );
}
