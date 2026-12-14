// KATMAN 2: İŞ MANTIĞI VE SERVİS KATMANI (Business Logic Layer - Service) -> 1. Kullanıcı Yönetimi
const { userRepository } = require('../01-data-access-repositories/01-userRepository');
const { hashPassword, verifyPassword, signJwt, verifyJwt } = require('../../auth');
const { formatUser } = require('../../middleware/authMiddleware');

const userService = {
  registerUser(body) {
    const { name, email, password, role, phone, city } = body;
    if (!name || !email || !password) {
      return { status: 400, data: { error: 'Ad Soyad, E-posta ve Şifre alanları zorunludur.' } };
    }
    if (String(password).length < 6) {
      return { status: 400, data: { error: 'Şifre en az 6 karakter olmalıdır.' } };
    }
    const normalizedEmail = String(email).trim().toLowerCase();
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
    if (expectedRole && user.role !== expectedRole) {
      const roleNames = {
        guest: 'Misafir (Konuk)',
        host: 'Ev Sahibi / Otel İşletmesi',
        admin: 'Sistem Yöneticisi (Admin)'
      };
      return {
        status: 403,
        data: {
          error: `Bu giriş bölümü yalnızca ${roleNames[expectedRole] || expectedRole} hesapları içindir. Hesabınızın rolü (${roleNames[user.role] || user.role}) bu giriş kapısıyla uyuşmuyor.`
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
    return {
      status: 200,
      data: {
        message: 'Profil bilgileriniz ve tercihleriniz güncellendi.',
        user: formatUser(updatedUser),
        token: newToken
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
  }
};

module.exports = { userService };

