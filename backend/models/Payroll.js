const mongoose = require('mongoose');

const payrollSchema = new mongoose.Schema({
  employeeId: {
    type: String,
    required: true
  },
  employeeName: String,
  month: {
    type: Number,
    required: true,
    min: 1,
    max: 12
  },
  year: {
    type: Number,
    required: true
  },
  baseSalary: Number,
  allowances: {
    hra: Number,
    transport: Number,
    medical: Number
  },
  totalAllowances: Number,
  deductions: {
    tax: Number,
    pf: Number
  },
  totalDeductions: Number,
  grossSalary: Number,
  netSalary: Number,
  status: {
    type: String,
    enum: ['pending', 'processed', 'paid'],
    default: 'processed'
  },
  generatedDate: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Payroll', payrollSchema);