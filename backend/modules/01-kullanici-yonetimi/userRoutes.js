// KATMAN 4: YÖNLENDİRME KATMANI (Routing Layer) -> 1. Kullanıcı Yönetimi Modülü
const { userController } = require('../../layers/03-presentation-controllers/01-userController');

async function handleUserRoutes(req, res, pathname) {
  if (pathname === '/api/auth/register/send-code' && req.method === 'POST') {
    await userController.sendRegisterCode(req, res);
    return true;
  }
  if (pathname === '/api/auth/register' && req.method === 'POST') {
    await userController.register(req, res);
    return true;
  }
  if (pathname === '/api/auth/login' && req.method === 'POST') {
    await userController.login(req, res);
    return true;
  }
  if (pathname === '/api/auth/demo-login' && req.method === 'POST') {
    await userController.demoLogin(req, res);
    return true;
  }
  if (pathname === '/api/auth/me' && req.method === 'GET') {
    await userController.getMe(req, res);
    return true;
  }
  if (pathname === '/api/auth/forgot-password' && req.method === 'POST') {
    await userController.forgotPassword(req, res);
    return true;
  }
  if (pathname === '/api/auth/reset-password' && req.method === 'POST') {
    await userController.resetPassword(req, res);
    return true;
  }
  if (pathname === '/api/users/profile' && req.method === 'PUT') {
    await userController.updateProfile(req, res);
    return true;
  }
  if (pathname === '/api/users/password' && req.method === 'PUT') {
    await userController.updatePassword(req, res);
    return true;
  }
  if (pathname === '/api/users/account-status' && req.method === 'POST') {
    await userController.changeAccountStatus(req, res);
    return true;
  }
  if (pathname === '/api/users/me/alerts/acknowledge' && req.method === 'POST') {
    await userController.acknowledgeHostAlerts(req, res);
    return true;
  }
  return false;
}

module.exports = { handleUserRoutes };
