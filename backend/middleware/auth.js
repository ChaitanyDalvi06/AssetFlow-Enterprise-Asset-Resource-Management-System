const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');

// Protect routes
exports.protect = async (req, res, next) => {
  let token;

  // Check for token in headers
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  // Make sure token exists
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route'
    });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = await User.findById(decoded.id);

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!req.user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'User account is deactivated'
      });
    }

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route'
    });
  }
};

// Grant access to specific roles
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role ${req.user.role} is not authorized to access this route`
      });
    }
    next();
  };
};

// Enforce department ownership and employee-only scope checks
exports.authorizeDepartment = (modelName, idParamName = 'id') => {
  return async (req, res, next) => {
    // Admins and Asset Managers bypass department limits
    if (['admin', 'asset_manager'].includes(req.user.role)) {
      return next();
    }

    try {
      const Model = mongoose.model(modelName);
      const doc = await Model.findById(req.params[idParamName]);

      if (!doc) {
        return res.status(404).json({ success: false, message: 'Resource not found' });
      }

      const docDept = doc.department ? doc.department.toString() : null;
      const userDept = req.user.department ? req.user.department.toString() : null;

      if (req.user.role === 'department_head') {
        if (docDept !== userDept && doc.fromDepartment?.toString() !== userDept && doc.toDepartment?.toString() !== userDept) {
          return res.status(403).json({
            success: false,
            message: 'Not authorized: Resource belongs to another department'
          });
        }
      } else if (req.user.role === 'employee') {
        // Employees can only view/modify their own documents
        const docUser = doc.user || doc.allocatedTo || doc.bookedBy || doc.raisedBy || doc.requestedFor || doc.requestedBy;
        if (docUser && docUser.toString() !== req.user.id) {
          return res.status(403).json({
            success: false,
            message: 'Not authorized: You do not own this resource'
          });
        }
      }

      next();
    } catch (error) {
      console.error('authorizeDepartment error:', error);
      return res.status(500).json({ success: false, message: 'Authorization check failed' });
    }
  };
};
