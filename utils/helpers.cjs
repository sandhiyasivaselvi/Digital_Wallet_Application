const jwt = require('jsonwebtoken');

// Generate JWT signed token
const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || 'super_secret_digital_wallet_jwt_key_2026',
    { expiresIn: '30d' }
  );
};

// Generate unique Wallet ID based on name and a random code
const generateWalletId = (name) => {
  const prefix = name.replace(/\s+/g, '').substring(0, 4).toUpperCase();
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `W-${prefix}-${randomNum}`;
};

module.exports = { generateToken, generateWalletId };
