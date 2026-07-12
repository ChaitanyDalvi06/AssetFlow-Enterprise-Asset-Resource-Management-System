// Role-based permissions utility for AssetFlow EAM

export const ROLES = {
  ADMIN: 'admin',
  ASSET_MANAGER: 'asset_manager',
  DEPARTMENT_HEAD: 'department_head',
  EMPLOYEE: 'employee',
};

// Check if user has any of the required roles
export const hasRole = (user, roles) => {
  if (!user || !user.role) return false;
  if (Array.isArray(roles)) {
    return roles.includes(user.role);
  }
  return user.role === roles;
};

// Specific permission checks
export const canManageOrganization = (user) => {
  return hasRole(user, ROLES.ADMIN);
};

export const canRegisterAsset = (user) => {
  return hasRole(user, ROLES.ASSET_MANAGER); // Strict separation: Admin cannot register
};

export const canAllocateAsset = (user) => {
  return hasRole(user, ROLES.ASSET_MANAGER); // Strict separation: Admin cannot allocate
};

export const canApproveTransfer = (user) => {
  return hasRole(user, [ROLES.ASSET_MANAGER, ROLES.DEPARTMENT_HEAD]); // Admin & Employee cannot approve
};

export const canApproveMaintenance = (user) => {
  return hasRole(user, ROLES.ASSET_MANAGER); // Strict separation: Admin cannot approve maintenance
};

export const canCreateAudit = (user) => {
  return hasRole(user, ROLES.ADMIN); // Only Admin creates/closes audits
};

export const canResolveAudit = (user) => {
  return hasRole(user, ROLES.ASSET_MANAGER); // Only Asset Manager resolves discrepancy
};

export const canViewReports = (user) => {
  return hasRole(user, [ROLES.ADMIN, ROLES.ASSET_MANAGER, ROLES.DEPARTMENT_HEAD]);
};

export const canViewEmployeeDirectory = (user) => {
  return hasRole(user, [ROLES.ADMIN, ROLES.ASSET_MANAGER, ROLES.DEPARTMENT_HEAD]);
};

// Get role display information
export const getRoleInfo = (role) => {
  const roleInfo = {
    admin: {
      label: 'Admin',
      color: 'error',
      description: 'System setup & user roles management',
      icon: '👑',
    },
    asset_manager: {
      label: 'Asset Manager',
      color: 'primary',
      description: 'Registers, allocates & audits assets',
      icon: '👔',
    },
    department_head: {
      label: 'Dept Head',
      color: 'warning',
      description: 'Manages department assets & requests',
      icon: '👥',
    },
    employee: {
      label: 'Employee',
      color: 'success',
      description: 'Views own assets & requests bookings',
      icon: '👤',
    },
  };
  return roleInfo[role] || roleInfo.employee;
};

// Get permissions list for display in profile
export const getRolePermissions = (role) => {
  const permissions = {
    admin: [
      'Manage organization departments & categories',
      'Promote/demote employees & assign departments',
      'Create & close asset audit cycles',
      'View organization-wide analytics & audit logs',
    ],
    asset_manager: [
      'Register, edit & assign hardware assets',
      'Approve transfer & maintenance requests',
      'Create & run audit cycles, resolve discrepancies',
      'View asset directory & lifecycle reports',
    ],
    department_head: [
      'View assets allocated to department',
      'Approve transfer requests within department',
      'Book shared resources on behalf of department',
      'Request maintenance & view reports',
    ],
    employee: [
      'View assets allocated to me',
      'Book shared rooms & equipment',
      'Raise repair/maintenance requests',
      'Initiate return & transfer requests',
    ],
  };
  return permissions[role] || permissions.employee;
};
