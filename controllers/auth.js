const authService = require('../services/authService');

module.exports = {
  login: async function (req, res) {
    const { username, password } = req.body;
    const token = await authService.login(username, password);

    if (!token) {
      return res.status(404).send('thong tin dang nhap khong dung');
    }

    res.send(token);
  },

  changePassword: async function (req, res) {
    try {
      const { oldPassword, newPassword } = req.body;
      const result = await authService.changePassword(req.userId, oldPassword, newPassword);
      res.send(result);
    } catch (error) {
      if (error.code === 'OLD_PASSWORD_INCORRECT') {
        return res.status(400).send({ message: 'Old password is incorrect' });
      }

      if (error.code === 'USER_NOT_FOUND') {
        return res.status(404).send({ message: 'User not found' });
      }

      res.status(500).send({ message: 'Internal server error' });
    }
  }
};
