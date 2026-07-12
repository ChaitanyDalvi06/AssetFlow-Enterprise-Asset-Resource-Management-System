const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Department = require('../models/Department');
const ActivityLog = require('../models/ActivityLog');
const Notification = require('../models/Notification');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

// @desc    Register user (Employee only — no role selection)
// @route   POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { name, email, password, phone, department } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists with this email' });
    }

    // First user becomes admin, everyone else is employee
    const userCount = await User.countDocuments();
    const assignedRole = userCount === 0 ? 'admin' : 'employee';

    const user = await User.create({
      name, email, password, phone,
      role: assignedRole,
      department: department || undefined
    });

    if (userCount === 0) {
      console.log('👑 First user registered as admin');
    }

    await ActivityLog.create({
      user: user._id,
      action: 'User Registered',
      entityType: 'User',
      entityId: user._id,
      details: `${user.name} registered as ${assignedRole}`
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        employeeId: user.employeeId,
        department: user.department
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: error.message || 'Error in registration' });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email }).select('+password').populate('department', 'name code');

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (!user.isActive) {
      return res.status(401).json({ success: false, message: 'Your account has been deactivated' });
    }

    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        employeeId: user.employeeId,
        department: user.department
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Error in login' });
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('department', 'name code');
    res.status(200).json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error getting user data' });
  }
};

// @desc    Get employee directory
// @route   GET /api/auth/employees
exports.getEmployees = async (req, res) => {
  try {
    const { department, role, status, search, page = 1, limit = 20 } = req.query;
    const query = {};

    // Enforce role-based scoping
    if (req.user.role === 'department_head') {
      query.department = req.user.department;
    } else if (req.user.role === 'employee') {
      query._id = req.user.id;
    } else if (department) {
      query.department = department;
    }

    if (role) query.role = role;
    if (status === 'active') query.isActive = true;
    if (status === 'inactive') query.isActive = false;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { employeeId: { $regex: search, $options: 'i' } }
      ];
    }

    const total = await User.countDocuments(query);
    const employees = await User.find(query)
      .populate('department', 'name code')
      .select('-password')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      employees,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    console.error('Get employees error:', error);
    res.status(500).json({ success: false, message: 'Error fetching employees' });
  }
};

// @desc    Promote user role (Admin only)
// @route   PUT /api/auth/promote/:id
exports.promoteUser = async (req, res) => {
  try {
    const { role, department } = req.body;
    const validRoles = ['asset_manager', 'department_head', 'employee'];

    if (!validRoles.includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role. Valid roles: asset_manager, department_head, employee' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const oldRole = user.role;
    user.role = role;
    if (department) user.department = department;
    await user.save();

    // If promoted to department_head, update department record
    if (role === 'department_head' && department) {
      await Department.findByIdAndUpdate(department, { head: user._id });
    }

    await ActivityLog.create({
      user: req.user.id,
      action: 'User Role Updated',
      entityType: 'User',
      entityId: user._id,
      details: `${user.name} promoted from ${oldRole} to ${role}`
    });

    await Notification.create({
      user: user._id,
      type: 'role_promoted',
      title: 'Role Updated',
      message: `Your role has been updated to ${role.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}`,
      relatedEntityType: 'User',
      relatedEntityId: user._id
    });

    const updatedUser = await User.findById(user._id).populate('department', 'name code');

    res.status(200).json({
      success: true,
      message: `User promoted to ${role} successfully`,
      user: updatedUser
    });
  } catch (error) {
    console.error('Promote user error:', error);
    res.status(500).json({ success: false, message: 'Error promoting user' });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, phone, address } = req.body;
    const user = await User.findById(req.user.id);

    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (address) user.address = address;
    await user.save();

    const updatedUser = await User.findById(user._id).populate('department', 'name code');
    res.status(200).json({ success: true, message: 'Profile updated successfully', user: updatedUser });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating profile' });
  }
};

// @desc    Change password
// @route   PUT /api/auth/change-password
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id).select('+password');

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error changing password' });
  }
};

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found with this email' });
    }

    const otp = user.generateOTP();
    await user.save();
    console.log(`📧 OTP for ${user.email}: ${otp}`);

    res.status(200).json({ success: true, message: 'OTP sent to your email' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error processing request' });
  }
};

// @desc    Reset password with OTP
// @route   POST /api/auth/reset-password
exports.resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (!user.verifyOTP(otp)) {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
    }

    user.password = newPassword;
    user.otp = undefined;
    await user.save();

    res.status(200).json({ success: true, message: 'Password reset successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error resetting password' });
  }
};
