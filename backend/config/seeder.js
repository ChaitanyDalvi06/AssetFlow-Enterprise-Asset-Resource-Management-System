const mongoose = require('mongoose');
const Department = require('../models/Department');
const AssetCategory = require('../models/AssetCategory');
const User = require('../models/User');
const Asset = require('../models/Asset');
const Allocation = require('../models/Allocation');
const MaintenanceRequest = require('../models/MaintenanceRequest');
const Booking = require('../models/Booking');
const AuditCycle = require('../models/AuditCycle');
const ActivityLog = require('../models/ActivityLog');

const seedData = async () => {
  try {
    console.log('🌱 Starting database clean and re-seed with safe unique indices...');
    
    // Clear collections (keep user's registered account if it exists)
    const userAccount = await User.findOne({ email: '2023.chaitanyad@isu.ac.in' });
    
    await Department.deleteMany({});
    await AssetCategory.deleteMany({});
    await Asset.deleteMany({});
    await Allocation.deleteMany({});
    await Booking.deleteMany({});
    await MaintenanceRequest.deleteMany({});
    await AuditCycle.deleteMany({});
    await User.deleteMany({ email: { $ne: '2023.chaitanyad@isu.ac.in' } });

    // 1. Seed Departments
    console.log('🌱 Seeding departments...');
    const engDept = await Department.create({ name: 'Engineering', code: 'ENG', description: 'Software Development & Systems engineering' });
    const itDept = await Department.create({ name: 'IT Support', code: 'IT', description: 'Internal Corporate IT Support & Services' });
    const salesDept = await Department.create({ name: 'Sales', code: 'SAL', description: 'Commercial Sales & Business development' });
    const financeDept = await Department.create({ name: 'Finance', code: 'FIN', description: 'Corporate accounting & payroll' });
    await Department.create({ name: 'Marketing', code: 'MKT', description: 'Product marketing & communications' });
    await Department.create({ name: 'Operations', code: 'OPS', description: 'Logistics and daily operational flow' });
    await Department.create({ name: 'Human Resources', code: 'HR', description: 'Personnel and recruiting management' });

    // 2. Seed Categories
    console.log('🌱 Seeding asset categories...');
    const laptopCat = await AssetCategory.create({
      name: 'Laptops',
      code: 'LAP',
      description: 'Employee workstation laptops',
      customFields: [
        { fieldName: 'RAM', fieldType: 'text', isRequired: true },
        { fieldName: 'Storage', fieldType: 'text', isRequired: true },
        { fieldName: 'OS', fieldType: 'text', isRequired: true }
      ]
    });
    const monitorCat = await AssetCategory.create({
      name: 'Monitors',
      code: 'MON',
      description: 'Desktop displays and monitors',
      customFields: [
        { fieldName: 'Size', fieldType: 'text', isRequired: false },
        { fieldName: 'Resolution', fieldType: 'text', isRequired: false }
      ]
    });
    const mobileCat = await AssetCategory.create({
      name: 'Mobile Devices',
      code: 'MOB',
      description: 'Corporate mobile phones & tablets',
      customFields: [
        { fieldName: 'IMEI', fieldType: 'text', isRequired: true }
      ]
    });
    const vehicleCat = await AssetCategory.create({
      name: 'Vehicles',
      code: 'VEH',
      description: 'Company transport cars and vans',
      customFields: [
        { fieldName: 'License Plate', fieldType: 'text', isRequired: true }
      ]
    });
    const machineryCat = await AssetCategory.create({ name: 'Machinery', code: 'MAC', description: 'Heavy machinery and operational equipment' });
    const furnitureCat = await AssetCategory.create({ name: 'Furniture', code: 'FUR', description: 'Office chairs, desks, conference tables' });

    // 3. Seed Users
    console.log('🌱 Seeding demo users...');
    
    // Check if user's custom account exists. If it does, update its department to ENG to be clean
    if (userAccount) {
      userAccount.department = engDept._id;
      await userAccount.save();
    }

    // Admin
    const adminUser = await User.create({
      name: 'System Admin',
      email: 'admin@assetflow.com',
      password: 'password123',
      role: 'admin',
      employeeId: 'AF-1001',
      department: itDept._id
    });

    // Manager
    const managerUser = await User.create({
      name: 'James Chen',
      email: 'manager@assetflow.com',
      password: 'password123',
      role: 'asset_manager',
      employeeId: 'AF-1002',
      department: itDept._id
    });

    // Dept Head
    const headUser = await User.create({
      name: 'Sarah Jenkins',
      email: 'head@assetflow.com',
      password: 'password123',
      role: 'department_head',
      employeeId: 'AF-1003',
      department: engDept._id
    });

    // Employee
    const employeeUser = await User.create({
      name: 'John Doe',
      email: 'employee@assetflow.com',
      password: 'password123',
      role: 'employee',
      employeeId: 'AF-1004',
      department: engDept._id
    });
    
    // Extra Employee
    const employeeUser2 = await User.create({
      name: 'Alice Smith',
      email: 'alice@assetflow.com',
      password: 'password123',
      role: 'employee',
      employeeId: 'AF-1005',
      department: salesDept._id
    });

    // Update Department Heads
    engDept.head = headUser._id;
    await engDept.save();
    itDept.head = adminUser._id;
    await itDept.save();

    // 4. Seed Assets
    console.log('🌱 Seeding demo hardware assets...');
    
    // Asset 1
    const asset1 = await Asset.create({
      name: 'MacBook Pro 16" M2 Max',
      assetTag: 'AST-2023-0891',
      serialNumber: 'C02H4128Q05D',
      category: laptopCat._id,
      acquisitionCost: 249999,
      condition: 'Excellent',
      location: 'NY Office - Floor 4',
      department: engDept._id,
      currentHolder: employeeUser._id,
      status: 'Allocated',
      customFieldValues: {
        OS: 'macOS Sonoma',
        RAM: '32GB',
        Storage: '1TB SSD'
      }
    });

    // Create allocation record for Asset 1
    await Allocation.create({
      asset: asset1._id,
      allocatedTo: employeeUser._id,
      allocatedBy: managerUser._id,
      department: engDept._id,
      expectedReturnDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      status: 'Active',
      conditionAtCheckout: 'Excellent'
    });

    // Asset 2
    const asset2 = await Asset.create({
      name: 'Dell UltraSharp 32" 4K',
      assetTag: 'AST-2023-0904',
      serialNumber: 'CN-0YT391-74445',
      category: monitorCat._id,
      acquisitionCost: 85000,
      condition: 'Good',
      location: 'SFO-FL3-Desk42',
      status: 'Available',
      customFieldValues: {
        Size: '32 inch',
        Resolution: '3840 x 2160'
      }
    });

    // Asset 3: Under Maintenance
    const asset3 = await Asset.create({
      name: 'ThinkPad X1 Carbon Gen 10',
      assetTag: 'AST-2022-1142',
      serialNumber: 'PF-289412',
      category: laptopCat._id,
      acquisitionCost: 185000,
      condition: 'Fair',
      location: 'Storage Cage 2',
      status: 'Under Maintenance',
      customFieldValues: {
        OS: 'Windows 11 Pro',
        RAM: '16GB',
        Storage: '512GB SSD'
      }
    });

    // Create maintenance request for Asset 3
    await MaintenanceRequest.create({
      asset: asset3._id,
      raisedBy: employeeUser._id,
      description: 'Keyboard keys stick and battery health is failing.',
      priority: 'High',
      status: 'In Progress',
      assignedTechnician: 'Alex Patel (IT Helpdesk)',
      estimatedCost: 12000
    });

    // Asset 4
    const asset4 = await Asset.create({
      name: 'iPad Pro 12.9" 6th Gen',
      assetTag: 'AST-2023-1502',
      serialNumber: 'DLXF29D1Q2D3',
      category: mobileCat._id,
      acquisitionCost: 119900,
      condition: 'Excellent',
      location: 'HQ Conference Suite',
      department: salesDept._id,
      currentHolder: employeeUser2._id,
      status: 'Allocated',
      customFieldValues: {
        IMEI: '359283741829381'
      }
    });

    // Create allocation record for Asset 4
    await Allocation.create({
      asset: asset4._id,
      allocatedTo: employeeUser2._id,
      allocatedBy: managerUser._id,
      department: salesDept._id,
      expectedReturnDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      status: 'Active',
      conditionAtCheckout: 'Excellent'
    });

    // Asset 5: Shared bookable projector
    const asset5 = await Asset.create({
      name: 'Epson Pro Conference Projector',
      assetTag: 'AST-2023-1994',
      serialNumber: 'EPS-9283-X',
      category: monitorCat._id,
      acquisitionCost: 45000,
      condition: 'Excellent',
      location: 'Room 304 (Meeting room)',
      status: 'Available',
      isBookable: true
    });

    // Asset 6: iPhone 14 Pro
    const asset6 = await Asset.create({
      name: 'iPhone 14 Pro 256GB',
      assetTag: 'AST-2023-1605',
      serialNumber: 'IPH14P-8293',
      category: mobileCat._id,
      acquisitionCost: 129000,
      condition: 'Excellent',
      location: 'NY Office - Floor 2',
      department: salesDept._id,
      status: 'Available',
      customFieldValues: {
        IMEI: '359283741829389'
      }
    });

    // Asset 7: Toyota HiAce Corporate Van
    const asset7 = await Asset.create({
      name: 'Toyota HiAce Corporate Van',
      assetTag: 'AST-2022-0056',
      serialNumber: 'TOY-HIACE-9912',
      category: vehicleCat._id,
      acquisitionCost: 2800000,
      condition: 'Good',
      location: 'Basement Parking B2',
      department: financeDept._id,
      currentHolder: adminUser._id,
      status: 'Allocated',
      customFieldValues: {
        'License Plate': 'MH-12-PQ-9912'
      }
    });

    // Create allocation record for Asset 7
    await Allocation.create({
      asset: asset7._id,
      allocatedTo: adminUser._id,
      allocatedBy: managerUser._id,
      department: financeDept._id,
      expectedReturnDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      status: 'Active',
      conditionAtCheckout: 'Good'
    });

    // Asset 8: HP EliteBook 840 G9
    const asset8 = await Asset.create({
      name: 'HP EliteBook 840 G9',
      assetTag: 'AST-2023-0104',
      serialNumber: 'HP-840G9-3928',
      category: laptopCat._id,
      acquisitionCost: 125000,
      condition: 'Excellent',
      location: 'IT Lab',
      department: itDept._id,
      status: 'Available',
      customFieldValues: {
        OS: 'Windows 11 Pro',
        RAM: '16GB',
        Storage: '512GB SSD'
      }
    });

    // Asset 9: Herman Miller Aeron Chair
    const asset9 = await Asset.create({
      name: 'Herman Miller Aeron Chair',
      assetTag: 'AST-2021-0023',
      serialNumber: 'HM-AERON-2831',
      category: furnitureCat._id,
      acquisitionCost: 140000,
      condition: 'Excellent',
      location: 'CEO Office',
      department: engDept._id,
      currentHolder: headUser._id,
      status: 'Allocated'
    });

    // Create allocation record for Asset 9
    await Allocation.create({
      asset: asset9._id,
      allocatedTo: headUser._id,
      allocatedBy: managerUser._id,
      department: engDept._id,
      expectedReturnDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
      status: 'Active',
      conditionAtCheckout: 'Excellent'
    });

    // Asset 10: Conference Room Speaker System
    const asset10 = await Asset.create({
      name: 'Logitech MeetUp Speaker System',
      assetTag: 'AST-2023-0492',
      serialNumber: 'LOG-MEETUP-8239',
      category: furnitureCat._id,
      acquisitionCost: 55000,
      condition: 'Good',
      location: 'Boardroom',
      department: itDept._id,
      status: 'Available'
    });

    // Seed sample bookings
    await Booking.create({
      asset: asset5._id,
      bookedBy: employeeUser._id,
      department: engDept._id,
      startTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      endTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000), // 2 hours duration
      purpose: 'Sprint Review Planning & Screen Share'
    });

    // 5. Seed Historical Maintenance Requests for Graph (Jan - Jul 2026)
    console.log('🌱 Seeding historical maintenance requests for trends graph...');
    const maintenanceData = [
      // Laptops Category (asset3)
      { asset: asset3._id, raisedBy: employeeUser._id, description: 'Jan Laptop screen flicker', priority: 'Medium', status: 'Resolved', estimatedCost: 5000, actualCost: 4800, createdAt: new Date('2026-01-10T10:00:00Z') },
      { asset: asset3._id, raisedBy: employeeUser._id, description: 'Jan OS crash issue', priority: 'High', status: 'Resolved', estimatedCost: 2000, actualCost: 2000, createdAt: new Date('2026-01-20T10:00:00Z') },
      { asset: asset3._id, raisedBy: employeeUser._id, description: 'Feb Keyboard key sticky', priority: 'Low', status: 'Resolved', estimatedCost: 1000, actualCost: 1000, createdAt: new Date('2026-02-05T10:00:00Z') },
      { asset: asset3._id, raisedBy: employeeUser._id, description: 'Feb OS crash issue', priority: 'High', status: 'Resolved', estimatedCost: 2000, actualCost: 1800, createdAt: new Date('2026-02-15T10:00:00Z') },
      
      // Monitors Category (asset2)
      { asset: asset2._id, raisedBy: employeeUser._id, description: 'Feb Monitor screen discoloration', priority: 'Critical', status: 'Resolved', estimatedCost: 8000, actualCost: 8500, createdAt: new Date('2026-02-25T10:00:00Z') },
      { asset: asset2._id, raisedBy: employeeUser._id, description: 'Mar Backlight bleeding', priority: 'Medium', status: 'Resolved', estimatedCost: 3000, actualCost: 3000, createdAt: new Date('2026-03-10T10:00:00Z') },
      
      // Mobile Devices Category (asset4 / asset6)
      { asset: asset4._id, raisedBy: employeeUser2._id, description: 'Mar Charger port broken', priority: 'High', status: 'Resolved', estimatedCost: 4000, actualCost: 4200, createdAt: new Date('2026-03-22T10:00:00Z') },
      { asset: asset6._id, raisedBy: employeeUser2._id, description: 'Apr iPhone screen replacement', priority: 'Medium', status: 'Resolved', estimatedCost: 15000, actualCost: 15500, createdAt: new Date('2026-04-12T10:00:00Z') },
      { asset: asset4._id, raisedBy: employeeUser2._id, description: 'Apr Battery draining too fast', priority: 'Low', status: 'Resolved', estimatedCost: 6000, actualCost: 6000, createdAt: new Date('2026-04-20T10:00:00Z') },
      
      // Vehicles Category (asset7)
      { asset: asset7._id, raisedBy: adminUser._id, description: 'May Periodic engine tuning', priority: 'Low', status: 'Resolved', estimatedCost: 25000, actualCost: 24500, createdAt: new Date('2026-05-08T10:00:00Z') },
      { asset: asset7._id, raisedBy: adminUser._id, description: 'May Brake pad replacement', priority: 'High', status: 'Resolved', estimatedCost: 12000, actualCost: 12000, createdAt: new Date('2026-05-18T10:00:00Z') },
      
      // Furniture Category (asset10)
      { asset: asset10._id, raisedBy: adminUser._id, description: 'Jun Conference room speaker static', priority: 'Medium', status: 'Resolved', estimatedCost: 4500, actualCost: 4500, createdAt: new Date('2026-06-05T10:00:00Z') },
      
      // Ongoing requests
      { asset: asset3._id, raisedBy: employeeUser._id, description: 'Jun Hard drive corrupted', priority: 'Critical', status: 'In Progress', estimatedCost: 9000, createdAt: new Date('2026-06-18T10:00:00Z') },
      { asset: asset3._id, raisedBy: employeeUser._id, description: 'Jul System slow performance', priority: 'Medium', status: 'Pending', estimatedCost: 1500, createdAt: new Date('2026-07-02T10:00:00Z') },
      { asset: asset2._id, raisedBy: employeeUser._id, description: 'Jul Screen flickering again', priority: 'High', status: 'Pending', estimatedCost: 3500, createdAt: new Date('2026-07-08T10:00:00Z') },
    ];
    await MaintenanceRequest.insertMany(maintenanceData);

    // Activity log
    await ActivityLog.create({
      user: managerUser._id,
      action: 'System Seeded',
      entityType: 'User',
      entityId: managerUser._id,
      details: 'Pristine AssetFlow EAM datasets generated'
    });

    console.log('✅ Clean seed process completed successfully');
  } catch (error) {
    console.error('❌ Seeder Error:', error);
  }
};

module.exports = seedData;
