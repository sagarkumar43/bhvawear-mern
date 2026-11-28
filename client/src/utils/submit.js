import { api } from '../api/client';

/**
 * Send a website form to the API. Resolves to { ref, productName }.
 * Throws ApiError (with .errors = { field: message }) on validation problems.
 */
export const submitForm = (type, data) => api('/api/submissions', { method: 'POST', body: { type, ...data } });

/** Unit for a product's quantity field: knitted fabrics sell by kg */
export const unitForMoq = moq => (/kg/i.test(moq || '') ? 'kg' : 'metres');
