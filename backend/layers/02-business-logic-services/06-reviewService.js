// KATMAN 2: İŞ MANTIĞI VE SERVİS KATMANI (Business Logic Layer - Service) -> 6. Değerlendirme, Yorum & Otomatik Kalite İhtar Motoru
const { db, exportReadableDatabaseFiles } = require('../../db');
const { reviewRepository } = require('../01-data-access-repositories/06-reviewRepository');
const { reservationRepository } = require('../01-data-access-repositories/04-reservationRepository');

const RATING_CRITERIA = [
  { col: 'cleanliness_rating', key: 'cleanlinessRating', label: 'Temizlik' },
  { col: 'location_rating', key: 'locationRating', label: 'Konum' },
  { col: 'communication_rating', key: 'communicationRating', label: 'İletişim' },
  { col: 'accuracy_rating', key: 'accuracyRating', label: 'Doğruluk' },
  { col: 'checkin_rating', key: 'checkinRating', label: 'Giriş Kolaylığı' },
  { col: 'value_rating', key: 'valueRating', label: 'Fiyat / Performans' },
  { col: 'safety_rating', key: 'safetyRating', label: 'Güvenlik' }
];

const QUALITY_THRESHOLD = 2.5;

function sendSystemWarningMessageToHost(listingId, hostId, content) {
  const adminId = 3;
  if (!hostId || Number(hostId) === adminId) return;
  const uMin = Math.min(adminId, Number(hostId));
  const uMax = Math.max(adminId, Number(hostId));
  const threadKey = `listing_${listingId}_u_${uMin}_${uMax}`;
  db.prepare(`
    INSERT INTO messages (
      thread_key, listing_id, sender_id, receiver_id, content,
      is_read, archived_by_sender, archived_by_receiver, created_at
    ) VALUES (?, ?, ?, ?, ?, 0, 0, 0, ?)
  `).run(threadKey, Number(listingId), adminId, Number(hostId), content, new Date().toISOString());
}

function pushHostAlert(hostId, alertPayload) {
  if (!hostId) return null;
  const userRow = db.prepare('SELECT id, host_alerts_json FROM users WHERE id = ?').get(Number(hostId));
  if (!userRow) return null;
  let alerts = [];
  try {
    alerts = JSON.parse(userRow.host_alerts_json || '[]');
    if (!Array.isArray(alerts)) alerts = [];
  } catch (_) {
    alerts = [];
  }
  const alertObj = {
    id: `ha_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    listingId: Number(alertPayload.listingId || 0),
    listingTitle: String(alertPayload.listingTitle || 'İlanınız'),
    action: alertPayload.action === 'removed' ? 'removed' : 'warning',
    warningNumber: Number(alertPayload.warningNumber || 1),
    reasons: Array.isArray(alertPayload.reasons) ? alertPayload.reasons.filter(Boolean) : [],
    customNote: String(alertPayload.customNote || '').trim(),
    summary: String(alertPayload.summary || '').trim(),
    createdAt: alertPayload.createdAt || new Date().toISOString(),
    acknowledged: false
  };
  alerts.unshift(alertObj);
  if (alerts.length > 30) alerts = alerts.slice(0, 30);
  db.prepare('UPDATE users SET host_alerts_json = ? WHERE id = ?').run(JSON.stringify(alerts), Number(hostId));
  return alertObj;
}

function evaluateListingQualityAndWarnings(listingId, triggerReview = null) {
  const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(Number(listingId));
  if (!listing) return { triggered: false };

  const reviews = reviewRepository.findByListingId(listingId);
  if (!reviews.length) return { triggered: false };

  const lowCriteria = [];
  for (const c of RATING_CRITERIA) {
    const avg = Number((reviews.reduce((s, r) => s + Number(r[c.col] || 5), 0) / reviews.length).toFixed(2));
    if (avg < QUALITY_THRESHOLD) {
      lowCriteria.push({ key: c.key, label: c.label, avg });
    }
  }
  const overallAvg = Number((reviews.reduce((s, r) => s + Number(r.overall_rating || 5), 0) / reviews.length).toFixed(2));

  // Yeni gelen/şikayet edilen yorumda 2.5'in altında kalan kriterler de varsa kontrol et
  const triggerLowCriteria = [];
  if (triggerReview) {
    for (const c of RATING_CRITERIA) {
      const val = Number(triggerReview[c.key] !== undefined ? triggerReview[c.key] : (triggerReview[c.col] !== undefined ? triggerReview[c.col] : 5));
      if (val < QUALITY_THRESHOLD) {
        triggerLowCriteria.push({ key: c.key, label: c.label, avg: val });
      }
    }
  }

  const effectiveLow = lowCriteria.length > 0
    ? lowCriteria
    : ((triggerReview && (Number(triggerReview.overallRating || triggerReview.overall_rating || 5) < QUALITY_THRESHOLD || triggerLowCriteria.length >= 2))
      ? triggerLowCriteria
      : []);

  if (effectiveLow.length === 0 && overallAvg >= QUALITY_THRESHOLD) {
    return { triggered: false, overallAvg };
  }

  const criteriaSummary = effectiveLow.length > 0
    ? effectiveLow.map(x => `${x.label} (${x.avg} ★)`).join(', ')
    : `Genel Ortalama (${overallAvg} ★)`;

  let history = [];
  try { history = JSON.parse(listing.warning_history_json || '[]'); } catch (_) {}
  const prevWarnings = Number(listing.warning_count || 0);
  const nextWarnings = prevWarnings + 1;
  const nowIso = new Date().toISOString();

  if (prevWarnings === 0) {
    const modNote = `⚠️ OTOMATİK KALİTE İHTARI (#1): ${criteriaSummary} puanı 2,5 yıldızın altında tespit edildi. Aynı düşük puan/şikayetlerin tekrarı halinde ilan otomatik olarak yayından kaldırılacaktır.`;
    history.unshift({
      date: nowIso,
      action: 'warning',
      warningNumber: nextWarnings,
      overallAvg,
      lowCriteria: effectiveLow,
      note: modNote
    });
    db.prepare(`
      UPDATE listings SET warning_count = ?, warning_history_json = ?, moderation_note = ? WHERE id = ?
    `).run(nextWarnings, JSON.stringify(history), modNote, Number(listingId));

    sendSystemWarningMessageToHost(
      listingId,
      listing.host_id,
      `⚠️ StayNova Otomatik Kalite İhtarı (#1): "${listing.title}" ilanınızda [${criteriaSummary}] puanları 2,5 yıldız eşiğinin altına düşmüştür. Lütfen eksiklikleri gideriniz; aynı şikayet ve düşük puanların tekrarlanması durumunda ilanınız sistem tarafından otomatik olarak yayından kaldırılacaktır.`
    );
    pushHostAlert(listing.host_id, {
      listingId: listing.id,
      listingTitle: listing.title,
      action: 'warning',
      warningNumber: nextWarnings,
      reasons: [`Düşük misafir değerlendirme puanı (< 2,5 ★): ${criteriaSummary}`],
      customNote: 'Lütfen belirtilen eksiklikleri gideriniz; benzer şikayetlerin tekrarlanması durumunda ilanınız yayından kaldırılacaktır.',
      summary: modNote,
      createdAt: nowIso
    });
    exportReadableDatabaseFiles();
    return { triggered: true, action: 'warning', warningCount: nextWarnings, criteriaSummary, message: modNote };
  }

  // Tekrarlanan düşük puanlı şikayet: İlanı otomatik olarak yayından kaldır!
  const removalNote = `🚫 OTOMATİK YAYINDAN KALDIRILDI (${nextWarnings}. İhlal): Tekrarlanan düşük puanlı şikayetler (< 2,5 ★ — ${criteriaSummary}) nedeniyle ilanınız sistem tarafından otomatik olarak yayından kaldırıldı.`;
  history.unshift({
    date: nowIso,
    action: 'auto_removed',
    warningNumber: nextWarnings,
    overallAvg,
    lowCriteria: effectiveLow,
    note: removalNote
  });
  db.prepare(`
    UPDATE listings SET status = 'rejected', warning_count = ?, warning_history_json = ?, moderation_note = ? WHERE id = ?
  `).run(nextWarnings, JSON.stringify(history), removalNote, Number(listingId));

  sendSystemWarningMessageToHost(
    listingId,
    listing.host_id,
    `🚫 StayNova Otomatik İlan Kaldırma Bildirimi: "${listing.title}" ilanınız daha önce kalite ihtarı almasına rağmen tekrar [${criteriaSummary}] kapsamında 2,5 yıldız altında şikayet aldığı için otomatik olarak yayından kaldırılmıştır. Gerekli iyileştirmeleri yaptıktan sonra ilanınızı düzenleyip yeniden moderasyon onayına gönderebilirsiniz.`
  );
  pushHostAlert(listing.host_id, {
    listingId: listing.id,
    listingTitle: listing.title,
    action: 'removed',
    warningNumber: nextWarnings,
    reasons: [`Tekrarlanan düşük misafir şikayetleri (< 2,5 ★): ${criteriaSummary}`],
    customNote: 'Gerekli iyileştirmeleri yaptıktan sonra ilanınızı düzenleyip yeniden moderasyon onayına gönderebilirsiniz.',
    summary: removalNote,
    createdAt: nowIso
  });
  exportReadableDatabaseFiles();
  return { triggered: true, action: 'auto_removed', warningCount: nextWarnings, criteriaSummary, message: removalNote };
}

function executeAdminListingQualityAction(listingId, { action = 'warn', reasons = [], customNote = '' } = {}) {
  const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(Number(listingId));
  if (!listing) {
    return { status: 404, data: { error: 'İlan bulunamadı.' } };
  }
  const cleanReasons = Array.isArray(reasons) ? reasons.map(r => String(r || '').trim()).filter(Boolean) : [];
  const cleanNote = String(customNote || '').trim();
  if (cleanReasons.length === 0 && !cleanNote) {
    return { status: 400, data: { error: 'Lütfen en az bir gerekçe işaretleyin veya açıklama yazın.' } };
  }

  let history = [];
  try { history = JSON.parse(listing.warning_history_json || '[]'); } catch (_) {}
  const prevWarnings = Number(listing.warning_count || 0);
  const nextWarnings = prevWarnings + 1;
  const nowIso = new Date().toISOString();
  const reasonText = [
    ...cleanReasons,
    ...(cleanNote ? [`Yönetici Notu: ${cleanNote}`] : [])
  ].join(' • ');

  if (action === 'remove') {
    const removalNote = `🚫 YÖNETİCİ KARARIYLA YAYINDAN KALDIRILDI: ${reasonText}`;
    history.unshift({
      date: nowIso,
      action: 'admin_removed',
      warningNumber: nextWarnings,
      reasons: cleanReasons,
      customNote: cleanNote,
      note: removalNote
    });
    db.prepare(`
      UPDATE listings SET status = 'rejected', warning_count = ?, warning_history_json = ?, moderation_note = ? WHERE id = ?
    `).run(nextWarnings, JSON.stringify(history), removalNote, Number(listingId));

    sendSystemWarningMessageToHost(
      listingId,
      listing.host_id,
      `🚫 StayNova İlan Kaldırma Bildirimi: "${listing.title}" ilanınız yönetici incelemesi sonucu yayından kaldırılmıştır. Gerekçe: ${reasonText}`
    );
    pushHostAlert(listing.host_id, {
      listingId: listing.id,
      listingTitle: listing.title,
      action: 'removed',
      warningNumber: nextWarnings,
      reasons: cleanReasons,
      customNote: cleanNote,
      summary: removalNote,
      createdAt: nowIso
    });
    exportReadableDatabaseFiles();
    return {
      status: 200,
      data: {
        message: `"${listing.title}" ilanı seçilen gerekçelerle yayından kaldırıldı ve ev sahibinin giriş ekranına bildirim gönderildi.`,
        action: 'removed',
        warningCount: nextWarnings
      }
    };
  }

  const modNote = `⚠️ RESMİ KALİTE İHTARI (#${nextWarnings}): ${reasonText}`;
  history.unshift({
    date: nowIso,
    action: 'admin_warning',
    warningNumber: nextWarnings,
    reasons: cleanReasons,
    customNote: cleanNote,
    note: modNote
  });
  db.prepare(`
    UPDATE listings SET warning_count = ?, warning_history_json = ?, moderation_note = ? WHERE id = ?
  `).run(nextWarnings, JSON.stringify(history), modNote, Number(listingId));

  sendSystemWarningMessageToHost(
    listingId,
    listing.host_id,
    `⚠️ StayNova Resmi Kalite İhtarı (#${nextWarnings}): "${listing.title}" ilanınız hakkında yönetici ihtarı düzenlenmiştir. Gerekçe: ${reasonText}. Lütfen eksiklikleri en kısa sürede gideriniz.`
  );
  pushHostAlert(listing.host_id, {
    listingId: listing.id,
    listingTitle: listing.title,
    action: 'warning',
    warningNumber: nextWarnings,
    reasons: cleanReasons,
    customNote: cleanNote,
    summary: modNote,
    createdAt: nowIso
  });
  exportReadableDatabaseFiles();
  return {
    status: 200,
    data: {
      message: `"${listing.title}" ilanı için #${nextWarnings} numaralı ihtar kaydedildi ve ev sahibinin giriş ekranına bildirim gönderildi.`,
      action: 'warning',
      warningCount: nextWarnings
    }
  };
}

const reviewService = {
  evaluateListingQualityAndWarnings,
  executeAdminListingQualityAction,
  pushHostAlert,

  submitReview(authUser, body) {
    const {
      reservationId,
      cleanlinessRating,
      locationRating,
      communicationRating,
      accuracyRating,
      checkinRating,
      valueRating,
      safetyRating,
      comment
    } = body;

    const resRow = reservationRepository.findById(reservationId);
    if (!resRow) {
      return { status: 404, data: { error: 'İlgili rezervasyon bulunamadı.' } };
    }
    if (resRow.guest_id !== authUser.id && authUser.role !== 'admin') {
      return { status: 403, data: { error: 'Yalnızca kendi rezervasyonunuz için değerlendirme yapabilirsiniz.' } };
    }
    if (resRow.status !== 'completed') {
      return { status: 400, data: { error: 'Yalnızca konaklaması TAMAMLANAN (completed) rezervasyonlar için puan ve yorum girilebilir.' } };
    }
    const existingRev = reviewRepository.findByReservationId(resRow.id, authUser.id);
    if (existingRev) {
      return { status: 409, data: { error: 'Bu konaklama için daha önce değerlendirme yaptınız.' } };
    }

    const clamp = (v) => Math.min(5, Math.max(1, Number(v) || 5));
    const cRate = clamp(cleanlinessRating);
    const lRate = clamp(locationRating);
    const comRate = clamp(communicationRating);
    const accRate = clamp(accuracyRating);
    const chkRate = clamp(checkinRating);
    const valRate = clamp(valueRating);
    const safRate = clamp(safetyRating);
    const overall = Number(((cRate + lRate + comRate + accRate + chkRate + valRate + safRate) / 7).toFixed(1));

    if (!comment || String(comment).trim().length < 5) {
      return { status: 400, data: { error: 'Lütfen konaklama deneyiminizi anlatan bir yorum metni giriniz.' } };
    }

    const reviewData = {
      reservationId: resRow.id,
      listingId: resRow.listing_id,
      guestId: authUser.id,
      cleanlinessRating: cRate,
      locationRating: lRate,
      communicationRating: comRate,
      accuracyRating: accRate,
      checkinRating: chkRate,
      valueRating: valRate,
      safetyRating: safRate,
      overallRating: overall,
      comment: comment.trim(),
      createdAt: new Date().toISOString()
    };

    reviewRepository.createReview(reviewData);
    const qualityResult = evaluateListingQualityAndWarnings(resRow.listing_id, reviewData);

    return {
      status: 201,
      data: {
        message: 'Değerlendirmeniz ve puanlarınız başarıyla yayınlandı!',
        qualityAction: qualityResult
      }
    };
  },

  replyToReview(reviewId, body) {
    reviewRepository.updateHostReply(reviewId, body.reply || '');
    return { status: 200, data: { message: 'Ev sahibi yanıtınız eklendi.' } };
  },

  reportReview(reviewId, body) {
    reviewRepository.flagReview(reviewId, body.reason);
    const rev = reviewRepository.findById(reviewId);
    let qualityResult = { triggered: false };
    if (rev && Number(rev.overall_rating || 5) < QUALITY_THRESHOLD) {
      qualityResult = evaluateListingQualityAndWarnings(rev.listing_id, rev);
    }
    return {
      status: 200,
      data: {
        message: 'Yorum incelenmek üzere Admin Moderasyon Paneline bildirildi.',
        qualityAction: qualityResult
      }
    };
  }
};

module.exports = { reviewService };
