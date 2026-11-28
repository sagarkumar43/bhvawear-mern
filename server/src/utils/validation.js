/* Same rules as the website forms, enforced again on the server */
export const Validators = {
  required: v => String(v ?? '').trim().length > 0 || 'This field is required.',
  name: v => /^[A-Za-z][A-Za-z .'-]{1,59}$/.test(String(v).trim()) || 'Please enter a valid name (letters only, min 2 characters).',
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim()) || 'Please enter a valid email address.',
  mobile: v => /^(?:\+?91[\s-]?|0)?[6-9]\d{9}$/.test(String(v).replace(/[\s-]/g, '')) || 'Please enter a valid 10-digit mobile number.',
  quantity: v => (/^\d+(\.\d+)?$/.test(String(v).trim()) && parseFloat(v) > 0) || 'Please enter a quantity greater than 0.',
  minlen10: v => String(v).trim().length >= 10 || 'Please enter at least 10 characters.',
  maxlen: n => v => String(v ?? '').length <= n || `Maximum ${n} characters.`
};

/** rules: { field: 'required email' }. Returns { field: message } for invalid fields. */
export function validate(data, rules) {
  const errors = {};
  for (const [field, ruleStr] of Object.entries(rules)) {
    const value = data[field] ?? '';
    const list = ruleStr.split(/\s+/).filter(Boolean);
    if (!list.includes('required') && String(value).trim() === '') continue;
    for (const r of list) {
      const fn = Validators[r];
      const res = fn ? fn(value) : true;
      if (res !== true) { errors[field] = res; break; }
    }
  }
  return errors;
}
