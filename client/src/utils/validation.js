/* Validation rules. Each returns true or an error message. */
export const Validators = {
  required: v => v.trim().length > 0 || 'This field is required.',
  name: v => /^[A-Za-z][A-Za-z .'-]{1,59}$/.test(v.trim()) || 'Please enter a valid name (letters only, min 2 characters).',
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Please enter a valid email address.',
  // Indian mobile: optional +91 / 91 / 0 prefix, then 10 digits starting 6-9
  mobile: v => /^(?:\+?91[\s-]?|0)?[6-9]\d{9}$/.test(v.replace(/[\s-]/g, '')) || 'Please enter a valid 10-digit mobile number.',
  quantity: v => (/^\d+(\.\d+)?$/.test(v.trim()) && parseFloat(v) > 0) || 'Please enter a quantity greater than 0.',
  minlen10: v => v.trim().length >= 10 || 'Please enter at least 10 characters.',
  select: v => v !== '' || 'Please make a selection.'
};

/**
 * Validate a value against a rule string like "required email".
 * Optional fields (no "required") are only validated when non-empty.
 * Returns '' when valid, otherwise the error message.
 */
export function validateValue(value, ruleString = '', customMessage) {
  const rules = ruleString.split(/\s+/).filter(Boolean);
  if (!rules.length) return '';
  const v = String(value ?? '');
  if (!rules.includes('required') && v.trim() === '') return '';
  for (const r of rules) {
    const res = Validators[r] ? Validators[r](v) : true;
    if (res !== true) return customMessage || res;
  }
  return '';
}

/** Restrict an input to phone characters */
export const phoneOnly = v => v.replace(/[^\d+\s-]/g, '').slice(0, 16);

export const isValidEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
