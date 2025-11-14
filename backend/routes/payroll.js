const express = require('express');
const router = express.Router();
const Payroll = require('../models/Payroll');
const Employee = require('../models/Employee');

// Get all payroll records
router.get('/', async (req, res) => {
  try {
    const payrolls = await Payroll.find().sort({ createdAt: -1 });
    res.json(payrolls);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Generate payroll for a month
router.post('/generate', async (req, res) => {
  try {
    const { month, year } = req.body;
    
    const employees = await Employee.find({ status: 'active' });
    
    const payrollRecords = employees.map(emp => {
      const totalAllowances = emp.allowances.hra + emp.allowances.transport + emp.allowances.medical;
      const totalDeductions = emp.deductions.tax + emp.deductions.pf;
      const grossSalary = emp.baseSalary + totalAllowances;
      const netSalary = grossSalary - totalDeductions;
      
      return {
        employeeId: emp.employeeId,
        employeeName: emp.name,
        month,
        year,
        baseSalary: emp.baseSalary,
        allowances: emp.allowances,
        totalAllowances,
        deductions: emp.deductions,
        totalDeductions,
        grossSalary,
        netSalary,
        status: 'processed'
      };
    });
    
    const savedPayrolls = await Payroll.insertMany(payrollRecords);
    res.status(201).json({ message: 'Payroll generated successfully', data: savedPayrolls });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get payroll by employee
router.get('/employee/:employeeId', async (req, res) => {
  try {
    const payrolls = await Payroll.find({ employeeId: req.params.employeeId });
    res.json(payrolls);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;