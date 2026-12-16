// KATMAN 2: İŞ MANTIĞI VE SERVİS KATMANI (Business Logic Layer - Service) -> 1. Kullanıcı Yönetimi
const crypto = require('node:crypto');
const { userRepository } = require('../01-data-access-repositories/01-userRepository');
const { hashPassword, verifyPassword, signJwt, verifyJwt } = require('../../auth');
const { formatUser } = require('../../middleware/authMiddleware');
const { exportReadableDatabaseFiles } = require('../../db');

const pendingRegisterOtps = new Map();

function maskEmail(email) {
  const [local, domain] = String(email || '').split('@');
  if (!domain) return email;
  const visible = local.length <= 2 ? local.charAt(0) : `${local.slice(0, 2)}***${local.slice(-1)}`;
  return `${visible}@${domain}`;
}

function maskPhone(phone) {
  const digits = String(phone || '').replace(/\D+/g, '');
  if (digits.length < 6) return phone;
  return `${digits.slice(0, 4)} *** ** ${digits.slice(-2)}`;
}

const userService = {
  sendRegisterVerificationCode(body) {
    const { name, email, phone, password, channel } = body || {};
    if (!name || !String(name).trim() || !email || !String(email).trim() || !password) {
      return { status: 400, data: { error: 'Ad Soyad, E-posta ve Şifre alanları zorunludur.' } };
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return { status: 400, data: { error: 'Lütfen geçerli bir e-posta adresi giriniz.' } };
    }
    if (String(password).length < 6) {
      return { status: 400, data: { error: 'Şifre en az 6 karakter olmalıdır.' } };
    }
    const safeChannel = channel === 'sms' ? 'sms' : 'email';
    const phoneDigits = String(phone || '').replace(/\D+/g, '');
    if (safeChannel === 'sms' && phoneDigits.length < 10) {
      return { status: 400, data: { error: 'SMS doğrulaması için en az 10 haneli geçerli bir telefon numarası giriniz.' } };
    }
    const existing = userRepository.findByEmail(normalizedEmail);
    if (existing && existing.status !== 'banned') {
      return { status: 409, data: { error: 'Bu e-posta adresi ile kayıtlı bir hesap zaten mevcut.' } };
    }

    const code = String(crypto.randomInt(100000, 999999));
    const expiresInSeconds = 300;
    const destinationMasked = safeChannel === 'sms' ? maskPhone(phone) : maskEmail(normalizedEmail);

    pendingRegisterOtps.set(normalizedEmail, {
      code,
      channel: safeChannel,
      destinationMasked,
      phone: String(phone || '').trim(),
      expiresAt: Date.now() + expiresInSeconds * 1000,
      attempts: 0
    });

    return {
      status: 200,
      data: {
        message: safeChannel === 'sms'
          ? `6 haneli doğrulama kodu ${destinationMasked} numaralı telefonunuza gönderildi.`
          : `6 haneli doğrulama kodu ${destinationMasked} e-posta adresinize gönderildi.`,
        channel: safeChannel,
        destinationMasked,
        expiresInSeconds,
        demoCode: code
      }
    };
  },

  registerUser(body) {
    const { name, email, password, role, phone, city, verificationCode } = body;
    if (!name || !email || !password) {
      return { status: 400, data: { error: 'Ad Soyad, E-posta ve Şifre alanları zorunludur.' } };
    }
    if (String(password).length < 6) {
      return { status: 400, data: { error: 'Şifre en az 6 karakter olmalıdır.' } };
    }
    const normalizedEmail = String(email).trim().toLowerCase();

    const otpRecord = pendingRegisterOtps.get(normalizedEmail);
    if (!otpRecord) {
      return { status: 400, data: { error: 'Kayıt olmak için önce e-posta veya telefonunuza doğrulama kodu göndermelisiniz.' } };
    }
    if (Date.now() > otpRecord.expiresAt) {
      pendingRegisterOtps.delete(normalizedEmail);
      return { status: 400, data: { error: 'Doğrulama kodunun süresi doldu. Lütfen yeni kod isteyiniz.' } };
    }
    if (!verificationCode || String(verificationCode).trim() !== otpRecord.code) {
      otpRecord.attempts += 1;
      if (otpRecord.attempts >= 5) {
        pendingRegisterOtps.delete(normalizedEmail);
        return { status: 429, data: { error: 'Çok fazla hatalı kod denemesi yapıldı. Lütfen yeni doğrulama kodu isteyiniz.' } };
      }
      return { status: 400, data: { error: 'Girdiğiniz 6 haneli doğrulama kodu hatalı. Lütfen kontrol edip tekrar deneyiniz.' } };
    }
    pendingRegisterOtps.delete(normalizedEmail);

    const existing = userRepository.findByEmail(normalizedEmail);
    if (existing) {
      if (existing.status === 'banned') {
        userRepository.deleteById(existing.id);
      } else {
        return { status: 409, data: { error: 'Bu e-posta adresi ile kayıtlı bir hesap zaten mevcut.' } };
      }
    }

    const safeRole = ['guest', 'host'].includes(role) ? role : 'guest';
    const passwordHash = hashPassword(password);
    const now = new Date().toISOString();
    const defaultPrefs = JSON.stringify({
      currency: 'TRY',
      language: 'tr-TR',
      emailNotifications: true,
      smsNotifications: true,
      marketingNotifications: false
    });
    const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=FF385C&color=fff`;

    const newUser = userRepository.createUser({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: safeRole,
      phone: phone || '',
      avatar: avatarUrl,
      bio: '',
      city: city || 'İstanbul',
      preferencesJson: defaultPrefs,
      createdAt: now
    });

    const token = signJwt({ sub: newUser.id, email: newUser.email, role: newUser.role, name: newUser.name });
    const verified = verifyJwt(token);

    return {
      status: 201,
      data: {
        message: 'Kayıt başarılı! JWT oturumu başlatıldı.',
        token,
        jwtInfo: { header: verified.header, payload: verified.payload },
        user: formatUser(newUser)
      }
    };
  },

  loginUser(body) {
    const { email, password, reactivate, expectedRole } = body;
    if (!email || !password) {
      return { status: 400, data: { error: 'E-posta ve şifre giriniz.' } };
    }
    const user = userRepository.findByEmail(email);
    if (!user || !verifyPassword(password, user.password_hash)) {
      return { status: 401, data: { error: 'E-posta adresi veya şifre hatalı.' } };
    }
    if (expectedRole === 'admin' && user.role !== 'admin') {
      return {
        status: 403,
        data: {
          error: 'Bu giriş bölümü yalnızca Sistem Yöneticisi (Admin) hesapları içindir.'
        }
      };
    }
    if (expectedRole !== 'admin' && user.role === 'admin') {
      return {
        status: 403,
        data: {
          error: 'Yönetici hesapları yalnızca Gizli Yönetim Portalı (/yonetim-paneli) üzerinden giriş yapabilir.'
        }
      };
    }
    if (user.status === 'banned') {
      return {
        status: 403,
        data: {
          banned: true,
          error: 'Hesabınız sistem yöneticisi tarafından kalıcı olarak engellenmiştir. Bu hesapla giriş yapılamaz; devam etmek için lütfen yeniden kayıt olunuz.'
        }
      };
    }
    if (user.status === 'suspended') {
      const reason = user.status_reason || 'Güvenlik ve topluluk kuralları incelemesi nedeniyle geçici olarak askıya alındı.';
      return {
        status: 403,
        data: {
          suspended: true,
          reason,
          error: `Hesabınız askıya alınmıştır. Gerekçe: ${reason}`
        }
      };
    }
    if (user.status === 'frozen') {
      if (reactivate) {
        userRepository.updateStatus(user.id, 'active');
        user.status = 'active';
      } else {
        return {
          status: 403,
          data: {
            frozen: true,
            error: 'Hesabınız dondurulmuş durumda. Giriş yaparak hesabınızı yeniden aktifleştirmek ister misiniz?'
          }
        };
      }
    }

    const token = signJwt({ sub: user.id, email: user.email, role: user.role, name: user.name });
    const verified = verifyJwt(token);

    return {
      status: 200,
      data: {
        message: 'Giriş başarılı.',
        token,
        jwtInfo: { header: verified.header, payload: verified.payload },
        user: formatUser(user)
      }
    };
  },

  demoLogin(body) {
    const roleMap = {
      guest: 'misafir@staynova.com',
      host: 'evsahibi@staynova.com',
      admin: 'admin@staynova.com'
    };
    const targetEmail = body.email || roleMap[body.role] || roleMap.guest;
    const user = userRepository.findByEmail(targetEmail);
    if (!user) {
      return { status: 404, data: { error: 'Kullanıcı bulunamadı.' } };
    }
    if (user.status === 'frozen') {
      userRepository.updateStatus(user.id, 'active');
      user.status = 'active';
    }
    const token = signJwt({ sub: user.id, email: user.email, role: user.role, name: user.name });
    const verified = verifyJwt(token);

    return {
      status: 200,
      data: {
        message: `${user.name} (${user.role.toUpperCase()}) olarak geçiş yapıldı.`,
        token,
        jwtInfo: { header: verified.header, payload: verified.payload },
        user: formatUser(user)
      }
    };
  },

  forgotPassword(body) {
    const user = userRepository.findByEmail(body.email);
    if (!user) {
      return { status: 404, data: { error: 'Bu e-posta adresine ait kullanıcı bulunamadı.' } };
    }
    const resetCode = String(Math.floor(100000 + Math.random() * 900000));
    userRepository.updateResetCode(user.id, resetCode);
    return {
      status: 200,
      data: {
        message: 'Şifre sıfırlama doğrulama kodu oluşturuldu.',
        simulatedEmailCode: resetCode
      }
    };
  },

  resetPassword(body) {
    const { email, code, newPassword } = body;
    const user = userRepository.findByEmail(email);
    if (!user || !user.reset_code || String(user.reset_code) !== String(code).trim()) {
      return { status: 400, data: { error: 'Doğrulama kodu geçersiz.' } };
    }
    if (!newPassword || String(newPassword).length < 6) {
      return { status: 400, data: { error: 'Yeni şifre en az 6 karakter olmalıdır.' } };
    }
    const newHash = hashPassword(newPassword);
    userRepository.updatePasswordAndClearReset(user.id, newHash);
    return {
      status: 200,
      data: { message: 'Şifreniz başarıyla sıfırlandı. Yeni şifrenizle giriş yapabilirsiniz.' }
    };
  },

  updateProfile(authUser, body) {
    const current = userRepository.findById(authUser.id);
    const updatedPrefs = {
      ...authUser.preferences,
      ...(body.preferences || {})
    };
    const allowedRoleSwitch = body.role && ['guest', 'host'].includes(body.role) && current.role !== 'admin'
      ? body.role
      : current.role;

    const updatedUser = userRepository.updateProfile(authUser.id, {
      name: body.name || current.name,
      phone: body.phone !== undefined ? body.phone : current.phone,
      avatar: body.avatar || current.avatar,
      bio: body.bio !== undefined ? body.bio : current.bio,
      city: body.city || current.city,
      preferencesJson: JSON.stringify(updatedPrefs),
      role: allowedRoleSwitch
    });

    const newToken = signJwt({ sub: updatedUser.id, email: updatedUser.email, role: updatedUser.role, name: updatedUser.name });
    const verified = verifyJwt(newToken);
    if (typeof exportReadableDatabaseFiles === 'function') {
      exportReadableDatabaseFiles();
    }
    const roleChanged = body.role && updatedUser.role !== current.role;
    return {
      status: 200,
      data: {
        message: roleChanged
          ? (updatedUser.role === 'host'
            ? 'Ev Sahibi moduna geçildi! İlan Yönetimi sekmesi aktif edildi.'
            : 'Misafir moduna geçildi!')
          : 'Profil bilgileriniz ve tercihleriniz güncellendi.',
        user: formatUser(updatedUser),
        token: newToken,
        jwtInfo: { header: verified.header, payload: verified.payload }
      }
    };
  },

  updatePassword(authUser, body) {
    const { currentPassword, newPassword } = body;
    const userRow = userRepository.findById(authUser.id);
    if (!verifyPassword(currentPassword, userRow.password_hash)) {
      return { status: 400, data: { error: 'Mevcut şifreniz hatalı.' } };
    }
    if (!newPassword || String(newPassword).length < 6) {
      return { status: 400, data: { error: 'Yeni şifre en az 6 karakter olmalıdır.' } };
    }
    userRepository.updatePasswordAndClearReset(authUser.id, hashPassword(newPassword));
    return {
      status: 200,
      data: { message: 'Şifreniz güvenli bir şekilde (scrypt + salt) güncellendi.' }
    };
  },

  changeAccountStatus(authUser, body) {
    const { action } = body;
    if (action === 'freeze') {
      userRepository.updateStatus(authUser.id, 'frozen');
      return {
        status: 200,
        data: { message: 'Hesabınız donduruldu. Tekrar giriş yaptığınızda yeniden aktifleştirebilirsiniz.' }
      };
    }
    if (action === 'delete') {
      if (authUser.role === 'admin') {
        return { status: 400, data: { error: 'Ana sistem yöneticisi hesabı silinemez.' } };
      }
      userRepository.deleteById(authUser.id);
      return {
        status: 200,
        data: { message: 'Hesabınız ve ilişkili verileriniz kalıcı olarak silindi.' }
      };
    }
    return { status: 400, data: { error: 'Geçersiz hesap işlemi.' } };
  },

  acknowledgeHostAlerts(authUser, body = {}) {
    const { db, exportReadableDatabaseFiles } = require('../../db');
    const row = db.prepare('SELECT id, host_alerts_json FROM users WHERE id = ?').get(Number(authUser.id));
    if (!row) {
      return { status: 404, data: { error: 'Kullanıcı bulunamadı.' } };
    }
    let alerts = [];
    try {
      alerts = JSON.parse(row.host_alerts_json || '[]');
      if (!Array.isArray(alerts)) alerts = [];
    } catch (_) {
      alerts = [];
    }
    const targetIds = Array.isArray(body.alertIds) && body.alertIds.length > 0 ? new Set(body.alertIds) : null;
    const nowIso = new Date().toISOString();
    alerts = alerts.map(a => {
      if (!targetIds || targetIds.has(a.id)) {
        return { ...a, acknowledged: true, acknowledgedAt: nowIso };
      }
      return a;
    });
    db.prepare('UPDATE users SET host_alerts_json = ? WHERE id = ?').run(JSON.stringify(alerts), Number(authUser.id));
    if (typeof exportReadableDatabaseFiles === 'function') {
      exportReadableDatabaseFiles();
    }
    const fresh = userRepository.findById(authUser.id);
    return {
      status: 200,
      data: { message: 'Uyarı bildirimi okundu olarak işaretlendi.', user: formatUser(fresh) }
    };
  }
};

module.exports = { userService };

