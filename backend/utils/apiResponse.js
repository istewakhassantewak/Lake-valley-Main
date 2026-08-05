/** Standardized API response helpers */

function success(res, data, status = 200) {
  return res.status(status).json({ success: true, ...data });
}

function error(res, message, status = 500, details = undefined) {
  const body = { success: false, message: message || 'An error occurred' };
  if (details !== undefined && details !== null) {
    body.error = typeof details === 'object' ? (details.message || JSON.stringify(details)) : details;
  }
  return res.status(status).json(body);
}

module.exports = { success, error };
