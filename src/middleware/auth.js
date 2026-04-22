
module.exports = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ 
      error: 'Unauthorized: No Bearer token provided',
      code: 'AUTH_REQUIRED' 
    });
  }

  const token = authHeader.split(' ')[1];
  if (token === 'popcard_dev_secret') {
    next();
  } else {
    res.status(401).json({ 
      error: 'Unauthorized: Invalid or expired token',
      code: 'INVALID_TOKEN' 
    });
  }
};