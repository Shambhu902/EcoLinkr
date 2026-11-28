export function validateRegistration(data: any): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!data.name || typeof data.name !== 'string' || !data.name.trim()) {
    errors.push('Full name is required.');
  }
  if (!data.email || typeof data.email !== 'string' || !data.email.includes('@')) {
    errors.push('A valid email address is required.');
  }
  if (!data.password || typeof data.password !== 'string' || data.password.length < 8) {
    errors.push('Password must be at least 8 characters long.');
  }
  if (data.role && !['COLLECTOR', 'RECYCLER'].includes(data.role)) {
    errors.push("Invalid role specified. Only 'COLLECTOR' or 'RECYCLER' are allowed.");
  }

  // Recycler specific requirements
  if (data.role === 'RECYCLER') {
    if (!data.companyName && !data.name) {
      errors.push('Organization/Company name is required for Recycler registration.');
    }
  }

  return { isValid: errors.length === 0, errors };
}

export function validateLogin(data: any): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!data.email || typeof data.email !== 'string' || !data.email.trim()) {
    errors.push('Email is required.');
  }
  if (!data.password || typeof data.password !== 'string') {
    errors.push('Password is required.');
  }
  return { isValid: errors.length === 0, errors };
}

export function validatePasswordReset(data: any): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!data.token) {
    errors.push('Reset token is required.');
  }
  if (!data.newPassword || data.newPassword.length < 8) {
    errors.push('New password must be at least 8 characters long.');
  }
  return { isValid: errors.length === 0, errors };
}
