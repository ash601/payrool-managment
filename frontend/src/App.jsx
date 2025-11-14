import { useState, useEffect } from 'react';
import { Users, DollarSign, TrendingUp, Building2, Plus, Search, Edit2, Trash2, FileText, Calendar, X } from 'lucide-react';
import * as api from './api';

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [employees, setEmployees] = useState([]);
  const [payrolls, setPayrolls] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showEmployeeForm, setShowEmployeeForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPayroll, setSelectedPayroll] = useState(null);

  // Fetch employees
  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const data = await api.getAllEmployees();
      setEmployees(data);
    } catch (error) {
      console.error('Error fetching employees:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch payrolls
  const fetchPayrolls = async () => {
    try {
      const data = await api.getAllPayroll();
      setPayrolls(data);
    } catch (error) {
      console.error('Error fetching payroll:', error);
    }
  };

  useEffect(() => {
    fetchEmployees();
    fetchPayrolls();
  }, []);

  // Calculate statistics
  const stats = {
    totalEmployees: employees.length,
    activeEmployees: employees.filter(e => e.status === 'active').length,
    monthlyPayroll: employees.reduce((sum, emp) => {
      const gross = emp.baseSalary + (emp.allowances?.hra || 0) + (emp.allowances?.transport || 0) + (emp.allowances?.medical || 0);
      const deductions = (emp.deductions?.tax || 0) + (emp.deductions?.pf || 0);
      return sum + (gross - deductions);
    }, 0),
    avgSalary: employees.length > 0 ? employees.reduce((sum, emp) => sum + emp.baseSalary, 0) / employees.length : 0
  };

  const departmentCounts = employees.reduce((acc, emp) => {
    acc[emp.department] = (acc[emp.department] || 0) + 1;
    return acc;
  }, {});

  // Filtered employees for search
  const filteredEmployees = employees.filter(emp =>
    emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="app-root">
      <div className="app-backdrop" aria-hidden="true">
        <span className="pulse pulse-one"></span>
        <span className="pulse pulse-two"></span>
        <span className="grid-overlay"></span>
      </div>

      <div className="app-content flex h-screen relative overflow-hidden">
        {/* Sidebar */}
        <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} />

        {/* Main Content */}
        <div className="flex-1 overflow-auto relative z-10">
          <Header />
          
          <main className="p-6">
            {currentPage === 'dashboard' && <Dashboard stats={stats} departmentCounts={departmentCounts} employees={employees} />}
            {currentPage === 'employees' && (
              <EmployeesPage
                employees={filteredEmployees}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                setShowEmployeeForm={setShowEmployeeForm}
                setEditingEmployee={setEditingEmployee}
                fetchEmployees={fetchEmployees}
              />
            )}
            {currentPage === 'payroll' && (
              <PayrollPage
                payrolls={payrolls}
                fetchPayrolls={fetchPayrolls}
                setSelectedPayroll={setSelectedPayroll}
              />
            )}
          </main>
        </div>

        {/* Employee Form Modal */}
        {showEmployeeForm && (
          <EmployeeFormModal
            editingEmployee={editingEmployee}
            setShowEmployeeForm={setShowEmployeeForm}
            setEditingEmployee={setEditingEmployee}
            fetchEmployees={fetchEmployees}
          />
        )}

        {/* Salary Slip Modal */}
        {selectedPayroll && (
          <SalarySlipModal
            payroll={selectedPayroll}
            setSelectedPayroll={setSelectedPayroll}
          />
        )}
      </div>
    </div>
  );
}

// Sidebar Component - Glass morphism design
function Sidebar({ currentPage, setCurrentPage }) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: TrendingUp },
    { id: 'employees', label: 'Employees', icon: Users },
    { id: 'payroll', label: 'Payroll', icon: DollarSign },
  ];

  return (
    <div className="w-64 glass-dark text-white flex flex-col relative z-20 border-r border-white/10">
      <div className="p-6 border-b border-white/10">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">PayrollPro</h1>
        <p className="text-white/70 text-sm mt-1">Management System</p>
      </div>

      <nav className="flex-1 px-4 py-6">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentPage(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-3 transition-all duration-300 ${
                currentPage === item.id
                  ? 'bg-white/20 text-white shadow-lg backdrop-blur-md border border-white/30'
                  : 'text-white/80 hover:bg-white/10 hover:text-white hover:backdrop-blur-sm border border-transparent'
              }`}
            >
              <Icon size={20} />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10">
        <p className="text-white/60 text-sm">© 2024 PayrollPro</p>
      </div>
    </div>
  );
}

// Header Component - Glass morphism design
function Header() {
  return (
    <header className="glass border-b border-white/20 px-6 py-4 sticky top-0 z-10">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white drop-shadow-lg">Payroll Management System</h2>
        <div className="flex items-center gap-4">
          <span className="text-white/90 font-medium">Admin User</span>
          <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-semibold shadow-lg border-2 border-white/30">
            A
          </div>
        </div>
      </div>
    </header>
  );
}

// Dashboard Component - Glass morphism design
function Dashboard({ stats, departmentCounts, employees }) {
  return (
    <div>
      <h3 className="text-3xl font-bold text-white mb-8 drop-shadow-lg">Dashboard Overview</h3>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Employees"
          value={stats.totalEmployees}
          icon={Users}
          color="blue"
        />
        <StatCard
          title="Active Employees"
          value={stats.activeEmployees}
          icon={TrendingUp}
          color="green"
        />
        <StatCard
          title="Monthly Payroll"
          value={`₹${stats.monthlyPayroll.toLocaleString()}`}
          icon={DollarSign}
          color="purple"
        />
        <StatCard
          title="Avg Salary"
          value={`₹${Math.round(stats.avgSalary).toLocaleString()}`}
          icon={Building2}
          color="orange"
        />
      </div>

      {/* Department Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-6 hover:scale-[1.02] transition-transform duration-300">
          <h4 className="text-lg font-bold mb-6 text-white">Department Distribution</h4>
          <div className="space-y-4">
            {Object.entries(departmentCounts).map(([dept, count]) => (
              <div key={dept}>
                <div className="flex justify-between mb-2">
                  <span className="text-white/90 font-medium">{dept}</span>
                  <span className="font-bold text-white">{count}</span>
                </div>
                <div className="w-full bg-white/20 rounded-full h-3 overflow-hidden backdrop-blur-sm">
                  <div
                    className="h-3 rounded-full bg-gradient-to-r from-purple-400 to-pink-400 transition-all duration-500"
                    style={{ width: `${(count / stats.totalEmployees) * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Employees */}
        <div className="glass-card rounded-2xl p-6 hover:scale-[1.02] transition-transform duration-300">
          <h4 className="text-lg font-bold mb-6 text-white">Recent Employees</h4>
          <div className="space-y-3">
            {employees.slice(0, 5).map((emp) => (
              <div key={emp._id} className="flex items-center justify-between py-3 border-b border-white/20 last:border-0">
                <div>
                  <p className="font-semibold text-white">{emp.name}</p>
                  <p className="text-sm text-white/70">{emp.designation}</p>
                </div>
                <span className="text-sm bg-green-400/30 backdrop-blur-sm text-green-100 px-3 py-1 rounded-full border border-green-300/30">
                  {emp.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Stat Card Component - Glass morphism design
function StatCard({ title, value, icon: Icon, color }) {
  const gradientClasses = {
    blue: 'from-blue-400 to-cyan-400',
    green: 'from-green-400 to-emerald-400',
    purple: 'from-purple-400 to-pink-400',
    orange: 'from-orange-400 to-red-400',
  };

  return (
    <div className="glass-card rounded-2xl p-6 hover:scale-105 transition-all duration-300 hover:shadow-2xl border border-white/30">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-white/80 text-sm mb-2 font-medium">{title}</p>
          <p className="text-3xl font-bold text-white drop-shadow-md">{value}</p>
        </div>
        <div className={`bg-gradient-to-br ${gradientClasses[color]} p-4 rounded-xl shadow-lg border border-white/30`}>
          <Icon size={28} className="text-white" />
        </div>
      </div>
    </div>
  );
}

// Employees Page Component - Glass morphism design
function EmployeesPage({ employees, searchTerm, setSearchTerm, setShowEmployeeForm, setEditingEmployee, fetchEmployees }) {
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        await api.deleteEmployee(id);
        fetchEmployees();
        alert('Employee deleted successfully!');
      } catch (error) {
        alert('Failed to delete employee');
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-3xl font-bold text-white drop-shadow-lg">Employee Management</h3>
        <button
          onClick={() => {
            setEditingEmployee(null);
            setShowEmployeeForm(true);
          }}
          className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-xl flex items-center gap-2 hover:from-purple-600 hover:to-pink-600 shadow-lg hover:scale-105 transition-all duration-300 border border-white/30 backdrop-blur-sm"
        >
          <Plus size={20} />
          Add Employee
        </button>
      </div>

      {/* Search Bar */}
      <div className="glass-card rounded-2xl p-4 mb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/70" size={20} />
          <input
            type="text"
            placeholder="Search by name, ID, or department..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/40 text-white placeholder-white/50"
          />
        </div>
      </div>

      {/* Employee Table */}
      <div className="glass-card rounded-2xl overflow-hidden border border-white/30">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-white/10 backdrop-blur-sm border-b border-white/20">
                <th className="px-6 py-4 text-left text-xs font-bold text-white/90 uppercase tracking-wider">ID</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-white/90 uppercase tracking-wider">Name</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-white/90 uppercase tracking-wider">Department</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-white/90 uppercase tracking-wider">Designation</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-white/90 uppercase tracking-wider">Salary</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-white/90 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-white/90 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {employees.map((emp) => (
                <tr key={emp._id} className="hover:bg-white/10 transition-colors duration-200">
                  <td className="px-6 py-4 text-sm text-white font-medium">{emp.employeeId}</td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-semibold text-white">{emp.name}</p>
                      <p className="text-sm text-white/70">{emp.email}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-white/90">{emp.department}</td>
                  <td className="px-6 py-4 text-sm text-white/90">{emp.designation}</td>
                  <td className="px-6 py-4 text-sm font-bold text-white">₹{emp.baseSalary.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium backdrop-blur-sm border ${
                      emp.status === 'active' 
                        ? 'bg-green-400/30 text-green-100 border-green-300/30' 
                        : 'bg-red-400/30 text-red-100 border-red-300/30'
                    }`}>
                      {emp.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-3">
                      <button
                        onClick={() => {
                          setEditingEmployee(emp);
                          setShowEmployeeForm(true);
                        }}
                        className="text-blue-300 hover:text-blue-200 hover:scale-110 transition-transform"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(emp._id)}
                        className="text-red-300 hover:text-red-200 hover:scale-110 transition-transform"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {employees.length === 0 && (
          <div className="text-center py-12 text-white/70">
            No employees found. Add your first employee to get started!
          </div>
        )}
      </div>
    </div>
  );
}

// Employee Form Modal
function EmployeeFormModal({ editingEmployee, setShowEmployeeForm, setEditingEmployee, fetchEmployees }) {
  const [formData, setFormData] = useState(editingEmployee || {
    employeeId: '',
    name: '',
    email: '',
    phone: '',
    designation: '',
    department: 'IT',
    joiningDate: '',
    baseSalary: '',
    allowances: { hra: '', transport: '', medical: '' },
    deductions: { tax: '', pf: '' },
    status: 'active'
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const employeeData = {
        ...formData,
        baseSalary: Number(formData.baseSalary),
        allowances: {
          hra: Number(formData.allowances.hra) || 0,
          transport: Number(formData.allowances.transport) || 0,
          medical: Number(formData.allowances.medical) || 0,
        },
        deductions: {
          tax: Number(formData.deductions.tax) || 0,
          pf: Number(formData.deductions.pf) || 0,
        }
      };

      if (editingEmployee) {
        await api.updateEmployee(editingEmployee._id, employeeData);
        alert('Employee updated successfully!');
      } else {
        await api.createEmployee(employeeData);
        alert('Employee created successfully!');
      }
      
      fetchEmployees();
      setShowEmployeeForm(false);
      setEditingEmployee(null);
    } catch (error) {
      alert('Failed to save employee: ' + error.message);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="glass-modal rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-white/30">
        <div className="p-6 border-b border-white/20 flex justify-between items-center sticky top-0 glass backdrop-blur-md">
          <h3 className="text-2xl font-bold text-white">{editingEmployee ? 'Edit Employee' : 'Add New Employee'}</h3>
          <button onClick={() => setShowEmployeeForm(false)} className="text-white/80 hover:text-white hover:scale-110 transition-transform">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-2 text-white">Employee ID *</label>
              <input
                type="text"
                required
                value={formData.employeeId}
                onChange={(e) => setFormData({...formData, employeeId: e.target.value})}
                className="w-full bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/40 text-white placeholder-white/50"
                placeholder="EMP001"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2 text-white">Full Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/40 text-white placeholder-white/50"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-2 text-white">Email *</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/40 text-white placeholder-white/50"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2 text-white">Phone</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                className="w-full bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/40 text-white placeholder-white/50"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-2 text-white">Department *</label>
              <select
                required
                value={formData.department}
                onChange={(e) => setFormData({...formData, department: e.target.value})}
                className="w-full bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/40 text-white"
              >
                <option value="IT" className="bg-purple-600">IT</option>
                <option value="HR" className="bg-purple-600">HR</option>
                <option value="Marketing" className="bg-purple-600">Marketing</option>
                <option value="Finance" className="bg-purple-600">Finance</option>
                <option value="Operations" className="bg-purple-600">Operations</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2 text-white">Designation</label>
              <input
                type="text"
                value={formData.designation}
                onChange={(e) => setFormData({...formData, designation: e.target.value})}
                className="w-full bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/40 text-white placeholder-white/50"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-2 text-white">Joining Date</label>
              <input
                type="date"
                value={formData.joiningDate}
                onChange={(e) => setFormData({...formData, joiningDate: e.target.value})}
                className="w-full bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/40 text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2 text-white">Base Salary *</label>
              <input
                type="number"
                required
                value={formData.baseSalary}
                onChange={(e) => setFormData({...formData, baseSalary: e.target.value})}
                className="w-full bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/40 text-white placeholder-white/50"
              />
            </div>
          </div>

          <div className="border-t border-white/20 pt-4 mt-4">
            <h4 className="font-bold mb-4 text-white text-lg">Allowances</h4>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm mb-2 text-white/90">HRA</label>
                <input
                  type="number"
                  value={formData.allowances.hra}
                  onChange={(e) => setFormData({...formData, allowances: {...formData.allowances, hra: e.target.value}})}
                  className="w-full bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/40 text-white placeholder-white/50"
                />
              </div>
              <div>
                <label className="block text-sm mb-2 text-white/90">Transport</label>
                <input
                  type="number"
                  value={formData.allowances.transport}
                  onChange={(e) => setFormData({...formData, allowances: {...formData.allowances, transport: e.target.value}})}
                  className="w-full bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/40 text-white placeholder-white/50"
                />
              </div>
              <div>
                <label className="block text-sm mb-2 text-white/90">Medical</label>
                <input
                  type="number"
                  value={formData.allowances.medical}
                  onChange={(e) => setFormData({...formData, allowances: {...formData.allowances, medical: e.target.value}})}
                  className="w-full bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/40 text-white placeholder-white/50"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-white/20 pt-4">
            <h4 className="font-bold mb-4 text-white text-lg">Deductions</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm mb-2 text-white/90">Tax</label>
                <input
                  type="number"
                  value={formData.deductions.tax}
                  onChange={(e) => setFormData({...formData, deductions: {...formData.deductions, tax: e.target.value}})}
                  className="w-full bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/40 text-white placeholder-white/50"
                />
              </div>
              <div>
                <label className="block text-sm mb-2 text-white/90">PF</label>
                <input
                  type="number"
                  value={formData.deductions.pf}
                  onChange={(e) => setFormData({...formData, deductions: {...formData.deductions, pf: e.target.value}})}
                  className="w-full bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/40 text-white placeholder-white/50"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-6">
            <button
              type="submit"
              className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-xl hover:from-purple-600 hover:to-pink-600 font-semibold shadow-lg hover:scale-105 transition-all duration-300 border border-white/30"
            >
              {editingEmployee ? 'Update Employee' : 'Add Employee'}
            </button>
            <button
              type="button"
              onClick={() => setShowEmployeeForm(false)}
              className="flex-1 bg-white/10 backdrop-blur-sm text-white py-3 rounded-xl hover:bg-white/20 font-semibold border border-white/20 transition-all duration-300"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Payroll Page Component - Glass morphism design
function PayrollPage({ payrolls, fetchPayrolls, setSelectedPayroll }) {
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [generating, setGenerating] = useState(false);

  const handleGeneratePayroll = async () => {
    if (window.confirm(`Generate payroll for ${month}/${year}?`)) {
      try {
        setGenerating(true);
        await api.generatePayroll(month, year);
        fetchPayrolls();
        alert('Payroll generated successfully!');
      } catch (error) {
        alert('Failed to generate payroll');
      } finally {
        setGenerating(false);
      }
    }
  };

  return (
    <div>
      <h3 className="text-3xl font-bold text-white mb-8 drop-shadow-lg">Payroll Management</h3>

      {/* Generate Payroll */}
      <div className="glass-card rounded-2xl p-6 mb-6 border border-white/30">
        <h4 className="font-bold mb-6 text-white text-lg">Generate Monthly Payroll</h4>
        <div className="flex gap-4 items-end">
          <div>
            <label className="block text-sm font-semibold mb-2 text-white">Month</label>
            <select
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/40 text-white min-w-[150px]"
            >
              {[...Array(12)].map((_, i) => (
                <option key={i} value={i + 1} className="bg-purple-600">{new Date(2000, i).toLocaleString('default', { month: 'long' })}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2 text-white">Year</label>
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/40 text-white w-32"
              min="2020"
              max="2100"
            />
          </div>
          <button
            onClick={handleGeneratePayroll}
            disabled={generating}
            className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-3 rounded-xl hover:from-green-600 hover:to-emerald-600 flex items-center gap-2 disabled:opacity-50 shadow-lg hover:scale-105 transition-all duration-300 border border-white/30"
          >
            <Calendar size={20} />
            {generating ? 'Generating...' : 'Generate Payroll'}
          </button>
        </div>
      </div>

      {/* Payroll Records */}
      <div className="glass-card rounded-2xl overflow-hidden border border-white/30">
        <div className="p-4 border-b border-white/20 bg-white/10 backdrop-blur-sm">
          <h4 className="font-bold text-white">Payroll Records</h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-white/10 backdrop-blur-sm border-b border-white/20">
                <th className="px-6 py-4 text-left text-xs font-bold text-white/90 uppercase tracking-wider">Employee</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-white/90 uppercase tracking-wider">Period</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-white/90 uppercase tracking-wider">Base Salary</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-white/90 uppercase tracking-wider">Allowances</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-white/90 uppercase tracking-wider">Deductions</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-white/90 uppercase tracking-wider">Net Salary</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-white/90 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {payrolls.map((payroll) => (
                <tr key={payroll._id} className="hover:bg-white/10 transition-colors duration-200">
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-semibold text-white">{payroll.employeeName}</p>
                      <p className="text-sm text-white/70">{payroll.employeeId}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-white/90">
                    {new Date(2000, payroll.month - 1).toLocaleString('default', { month: 'long' })} {payroll.year}
                  </td>
                  <td className="px-6 py-4 text-sm text-white font-medium">₹{payroll.baseSalary.toLocaleString()}</td>
                  <td className="px-6 py-4 text-sm text-green-300 font-medium">+₹{payroll.totalAllowances.toLocaleString()}</td>
                  <td className="px-6 py-4 text-sm text-red-300 font-medium">-₹{payroll.totalDeductions.toLocaleString()}</td>
                  <td className="px-6 py-4 text-sm font-bold text-white">₹{payroll.netSalary.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => setSelectedPayroll(payroll)}
                      className="text-blue-300 hover:text-blue-200 flex items-center gap-1 hover:scale-110 transition-transform"
                    >
                      <FileText size={18} />
                      View Slip
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {payrolls.length === 0 && (
          <div className="text-center py-12 text-white/70">
            No payroll records found. Generate payroll to get started!
          </div>
        )}
      </div>
    </div>
  );
}

// Salary Slip Modal - Glass morphism design
function SalarySlipModal({ payroll, setSelectedPayroll }) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="glass-modal rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-white/30">
        <div className="p-6 border-b border-white/20 flex justify-between items-center sticky top-0 glass backdrop-blur-md">
          <h3 className="text-2xl font-bold text-white">Salary Slip</h3>
          <button onClick={() => setSelectedPayroll(null)} className="text-white/80 hover:text-white hover:scale-110 transition-transform">
            <X size={24} />
          </button>
        </div>

        <div className="p-8">
          {/* Header */}
          <div className="text-center mb-8 border-b border-white/20 pb-6">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent mb-2">PayrollPro Company</h2>
            <p className="text-white/80">Salary Slip for {new Date(2000, payroll.month - 1).toLocaleString('default', { month: 'long' })} {payroll.year}</p>
          </div>

          {/* Employee Details */}
          <div className="grid grid-cols-2 gap-6 mb-8">
            <div className="glass-card p-4 rounded-xl border border-white/20">
              <p className="text-sm text-white/70 mb-1">Employee Name</p>
              <p className="font-bold text-lg text-white">{payroll.employeeName}</p>
            </div>
            <div className="glass-card p-4 rounded-xl border border-white/20">
              <p className="text-sm text-white/70 mb-1">Employee ID</p>
              <p className="font-bold text-lg text-white">{payroll.employeeId}</p>
            </div>
            <div className="glass-card p-4 rounded-xl border border-white/20">
              <p className="text-sm text-white/70 mb-1">Pay Period</p>
              <p className="font-bold text-white">{new Date(2000, payroll.month - 1).toLocaleString('default', { month: 'long' })} {payroll.year}</p>
            </div>
            <div className="glass-card p-4 rounded-xl border border-white/20">
              <p className="text-sm text-white/70 mb-1">Payment Date</p>
              <p className="font-bold text-white">{new Date(payroll.generatedDate).toLocaleDateString()}</p>
            </div>
          </div>

          {/* Earnings and Deductions */}
          <div className="grid grid-cols-2 gap-6 mb-8">
            {/* Earnings */}
            <div className="glass-card p-6 rounded-xl border border-green-300/30">
              <h4 className="font-bold text-lg mb-4 text-green-300 border-b border-green-300/30 pb-2">Earnings</h4>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-white/80">Base Salary</span>
                  <span className="font-semibold text-white">₹{payroll.baseSalary.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/80">HRA</span>
                  <span className="font-semibold text-white">₹{payroll.allowances.hra.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/80">Transport</span>
                  <span className="font-semibold text-white">₹{payroll.allowances.transport.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/80">Medical</span>
                  <span className="font-semibold text-white">₹{payroll.allowances.medical.toLocaleString()}</span>
                </div>
                <div className="flex justify-between border-t border-white/20 pt-3 font-bold text-green-300">
                  <span>Gross Salary</span>
                  <span>₹{payroll.grossSalary.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Deductions */}
            <div className="glass-card p-6 rounded-xl border border-red-300/30">
              <h4 className="font-bold text-lg mb-4 text-red-300 border-b border-red-300/30 pb-2">Deductions</h4>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-white/80">Tax (TDS)</span>
                  <span className="font-semibold text-white">₹{payroll.deductions.tax.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/80">Provident Fund</span>
                  <span className="font-semibold text-white">₹{payroll.deductions.pf.toLocaleString()}</span>
                </div>
                <div className="flex justify-between border-t border-white/20 pt-3 font-bold text-red-300">
                  <span>Total Deductions</span>
                  <span>₹{payroll.totalDeductions.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Net Salary */}
          <div className="bg-gradient-to-r from-purple-500/30 to-pink-500/30 backdrop-blur-md p-6 rounded-2xl border-2 border-white/30 shadow-xl">
            <div className="flex justify-between items-center">
              <span className="text-2xl font-bold text-white">Net Salary</span>
              <span className="text-4xl font-bold bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">₹{payroll.netSalary.toLocaleString()}</span>
            </div>
            <p className="text-sm text-white/80 mt-3">
              In words: {numberToWords(payroll.netSalary)} Rupees Only
            </p>
          </div>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-white/20 text-center text-sm text-white/70">
            <p>This is a system-generated salary slip and does not require a signature.</p>
            <p className="mt-2">For queries, contact HR department.</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-6 border-t border-white/20 bg-white/5 backdrop-blur-sm flex gap-3">
          <button
            onClick={handlePrint}
            className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-3 rounded-xl hover:from-blue-600 hover:to-cyan-600 font-semibold shadow-lg hover:scale-105 transition-all duration-300 border border-white/30"
          >
            Print / Download
          </button>
          <button
            onClick={() => setSelectedPayroll(null)}
            className="flex-1 bg-white/10 backdrop-blur-sm text-white py-3 rounded-xl hover:bg-white/20 font-semibold border border-white/20 transition-all duration-300"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// Helper function to convert number to words
function numberToWords(num) {
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];

  if (num === 0) return 'Zero';
  if (num < 10) return ones[num];
  if (num < 20) return teens[num - 10];
  if (num < 100) return tens[Math.floor(num / 10)] + ' ' + ones[num % 10];
  if (num < 1000) return ones[Math.floor(num / 100)] + ' Hundred ' + numberToWords(num % 100);
  if (num < 100000) return numberToWords(Math.floor(num / 1000)) + ' Thousand ' + numberToWords(num % 1000);
  if (num < 10000000) return numberToWords(Math.floor(num / 100000)) + ' Lakh ' + numberToWords(num % 100000);
  return 'Number too large';
}

export default App;
