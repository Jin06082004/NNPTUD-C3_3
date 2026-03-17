const path = require('path');
const fs = require('fs');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('../schemas/users');

const privateKeyPath = path.join(__dirname, '..', 'keys', 'private.key');
const publicKeyPath = path.join(__dirname, '..', 'keys', 'public.key');

const privateKey = fs.readFileSync(privateKeyPath, 'utf8');
const publicKey = fs.readFileSync(publicKeyPath, 'utf8');

function generateToken(payload) {
  return jwt.sign(payload, privateKey, {
    algorithm: 'RS256',
    expiresIn: '1d'
  });
}

function verifyToken(token) {
  return jwt.verify(token, publicKey, {
    algorithms: ['RS256']
  });
}

async function login(username, password) {
  if (!username || !password) {
    return null;
  }

  const user = await userModel.findOne({
    username,
    isDeleted: false
  });

  if (!user) {
    return null;
  }

  const matched = await bcrypt.compare(password, user.password);
  if (!matched) {
    return null;
  }

  return generateToken({ id: user.id });
}

async function changePassword(userId, oldPassword, newPassword) {
  const user = await userModel.findOne({
    _id: userId,
    isDeleted: false
  });

  if (!user) {
    const notFoundError = new Error('User not found');
    notFoundError.code = 'USER_NOT_FOUND';
    throw notFoundError;
  }

  const matched = await bcrypt.compare(oldPassword, user.password);
  if (!matched) {
    const incorrectPasswordError = new Error('Old password is incorrect');
    incorrectPasswordError.code = 'OLD_PASSWORD_INCORRECT';
    throw incorrectPasswordError;
  }

  await userModel.findOneAndUpdate(
    { _id: userId, isDeleted: false },
    { password: newPassword },
    { new: true }
  );

  return { message: 'Password changed successfully' };
}

module.exports = {
  generateToken,
  verifyToken,
  login,
  changePassword
};
