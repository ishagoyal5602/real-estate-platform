export const validateEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());

export const validateRegisterInput = ({ name, email, password, phone }) => {
  const errors = [];
  const trimmedName = String(name || '').trim();
  if (trimmedName.length < 2 || trimmedName.length > 80) {
    errors.push('Full name must be between 2 and 80 characters.');
  }
  if (!validateEmail(email)) {
    errors.push('Please enter a valid email address.');
  }
  if (typeof password !== 'string' || password.trim().length < 6) {
    errors.push('Password must be at least 6 non-space characters long.');
  } else if (password.length > 128) {
    errors.push('Password cannot exceed 128 characters.');
  }
  if (phone && String(phone).trim().length > 20) {
    errors.push('Phone number cannot exceed 20 characters.');
  }
  return errors;
};

export const validateLoginInput = ({ email, password }) => {
  const errors = [];
  if (!validateEmail(email)) {
    errors.push('Please enter a valid email address.');
  }
  if (typeof password !== 'string' || password.length === 0) {
    errors.push('Password is required.');
  }
  return errors;
};

export const validatePropertyInput = (body, isUpdate = false) => {
  const errors = [];
  const requiredFields = ['title', 'description', 'price', 'location', 'address', 'type', 'status'];

  if (!isUpdate) {
    for (const field of requiredFields) {
      if (body[field] === undefined || body[field] === null || String(body[field]).trim() === '') {
        errors.push(`${field} is required.`);
      }
    }
  }

  if (body.price !== undefined && (Number.isNaN(Number(body.price)) || Number(body.price) < 100)) {
    errors.push('Price must be a valid number of at least 100.');
  }
  if (body.bedrooms !== undefined && (Number.isNaN(Number(body.bedrooms)) || Number(body.bedrooms) < 0)) {
    errors.push('Bedrooms must be 0 or greater.');
  }
  if (body.bathrooms !== undefined && (Number.isNaN(Number(body.bathrooms)) || Number(body.bathrooms) < 0)) {
    errors.push('Bathrooms must be 0 or greater.');
  }
  if (body.area !== undefined && (Number.isNaN(Number(body.area)) || Number(body.area) < 100)) {
    errors.push('Area must be at least 100 sq.ft.');
  }

  return errors;
};
