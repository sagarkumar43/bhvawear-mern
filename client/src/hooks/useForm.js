import { useCallback, useRef, useState } from 'react';
import { validateValue } from '../utils/validation';

/**
 * Small form hook mirroring the original data-validate behaviour:
 *  - validate all on submit, focus the first invalid field
 *  - re-validate live once a field is invalid, and on blur when it has a value
 *  - .is-valid shown only for validated, non-empty, valid fields
 *
 * rules:    { fieldName: 'required email', ... }
 * messages: { fieldName: 'Custom message' }   (optional)
 */
export default function useForm(initialValues, rules = {}, messages = {}) {
  const initial = useRef(initialValues);
  const formRef = useRef(null);
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [checked, setChecked] = useState({});

  const runValidation = useCallback((name, value) => {
    const msg = validateValue(value, rules[name], messages[name]);
    setErrors(e => ({ ...e, [name]: msg }));
    setChecked(c => ({ ...c, [name]: true }));
    return !msg;
  }, [rules, messages]);

  const setValue = useCallback((name, value) => {
    setValues(v => ({ ...v, [name]: value }));
  }, []);

  /** Props for an input/select/textarea */
  const field = (name, { transform } = {}) => {
    const err = errors[name];
    const value = values[name] ?? '';
    const valid = checked[name] && !err && String(value).trim() !== '';
    return {
      name,
      value,
      'aria-invalid': err ? true : undefined,
      className: err ? 'is-invalid' : valid ? 'is-valid' : '',
      onChange: e => {
        const v = transform ? transform(e.target.value) : e.target.value;
        setValue(name, v);
        if (err) runValidation(name, v);
      },
      onBlur: e => {
        if (!rules[name]) return;
        if (e.target.value || err) runValidation(name, e.target.value);
      }
    };
  };

  /** Validate every field that has rules. Returns true when the form is valid. */
  const validateAll = () => {
    const names = Object.keys(rules);
    const nextErrors = {};
    names.forEach(n => { nextErrors[n] = validateValue(values[n] ?? '', rules[n], messages[n]); });
    setErrors(nextErrors);
    setChecked(Object.fromEntries(names.map(n => [n, true])));
    const firstBad = names.find(n => nextErrors[n]);
    if (firstBad) formRef.current?.querySelector(`[name="${firstBad}"]`)?.focus();
    return !firstBad;
  };

  /** Show errors returned by the API ({ field: message }); focuses the first one */
  const applyServerErrors = (serverErrors = {}) => {
    const names = Object.keys(serverErrors).filter(n => n in values);
    if (!names.length) return false;
    setErrors(e => ({ ...e, ...Object.fromEntries(names.map(n => [n, serverErrors[n]])) }));
    setChecked(c => ({ ...c, ...Object.fromEntries(names.map(n => [n, true])) }));
    formRef.current?.querySelector(`[name="${names[0]}"]`)?.focus();
    return true;
  };

  const reset = (next = initial.current) => {
    setValues(next);
    setErrors({});
    setChecked({});
  };

  return { values, setValue, setValues, errors, field, validateAll, applyServerErrors, reset, formRef };
}
