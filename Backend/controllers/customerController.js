
const asyncHandler = require('express-async-handler');
const Customer = require('../models/customer');

// Create customer
exports.createCustomer = asyncHandler(async (req, res) => {
  const { name, email, phone, company, notes } = req.body;
  if (!name) { res.status(400); throw new Error('Name is required'); }
  const customer = await Customer.create({ user: req.user._id, name, email, phone, company, notes });
  res.status(201).json(customer);
});

// Get all customers for user
exports.getCustomers = asyncHandler(async (req, res) => {
  const customers = await Customer.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(customers);
});

// Get single customer
exports.getCustomer = asyncHandler(async (req, res) => {
  const customer = await Customer.findOne({ _id: req.params.id, user: req.user._id });
  if (!customer) { res.status(404); throw new Error('Customer not found'); }
  res.json(customer);
});

// Update customer
exports.updateCustomer = asyncHandler(async (req, res) => {
  let customer = await Customer.findOne({ _id: req.params.id, user: req.user._id });
  if (!customer) { res.status(404); throw new Error('Customer not found'); }
  customer = await Customer.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  res.json(customer);
});

exports.deleteCustomer = asyncHandler(async (req, res) => {
  console.log("🗑️ Deleting customer:", req.params.id);

  // Ensure req.user exists
  if (!req.user?._id) {
    return res.status(401).json({ message: "Not authorized, user missing" });
  }

  const customer = await Customer.findOne({ _id: req.params.id, user: req.user._id });

  if (!customer) {
    return res.status(404).json({ message: "Customer not found or not owned by this user" });
  }

  await customer.deleteOne();

  res.json({ message: "Customer removed successfully" });
});
