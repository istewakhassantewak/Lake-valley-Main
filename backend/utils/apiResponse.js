/** Standardized API response helpers */

function success(res, data, status = 200) {
  return res.status(status).json({ success: true, ...data });
}

function error(res, message, status = 500, details = undefined) {
  const body = { success: false, message };
  if (details && process.env.NODE_ENV !== 'production') {
    body.error = details;
  }
  return res.status(status).json(body);
}

module.exports = { success, error };
