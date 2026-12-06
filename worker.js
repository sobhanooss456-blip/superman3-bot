const BOT_BUILD_ID = "superman-2026-12-06-review-captions-colors-v2";
const UPDATE_NOTICE_TEXT = "🎉 SUPER MAN has been updated!\n\nThank you for being with us. To explore the latest improvements and features, please send /start to the bot. We hope you enjoy the updated experience.";
// Use "users" when a release changes user-facing features; use "admins" for admin-only releases.
// This release changes the movie captions and visible links, so users should be notified.
const UPDATE_NOTICE_AUDIENCE = "users";
const USER_LAST_ACTIVE_WRITE_INTERVAL = 15 * 60 * 1000;
const MOVIE_COOLDOWN = 0;
const AUTO_DELETE_TIME = 40_000;
const PHOTO_AUTO_DELETE_TIME = 10_000;
const MOVIE_RECEIVE_LIMIT = 50;
const MOVIE_PAGE_SIZE = 15;
const USER_PAGE_SIZE = 15;
const HISTORY_TTL = 24 * 60 * 60 * 1000;
const REFERRAL_REWARD = 3;

const CHANNEL_ID = "@Super_Pump2";
const CHANNEL_LINK = "https://t.me/Super_Pump2";

/* =========================================================
   Telegram API
========================================================= */

function keyboardButtonStyle(button) {
  if (!button || typeof button !== "object" || typeof button.text !== "string") return button;
  if (button.style) return button;

  const callbackAction = String(button.callback_data || "").toLowerCase();
  const label = String(button.text || "").toLowerCase();
  const labelTokens = new Set(label.replace(/[^\p{L}\p{N}_]+/gu, " ").trim().split(/\s+/));
  const hasToken = tokens => tokens.some(token => labelTokens.has(token));

  if (/(delete|reject|remove|block|ban|report|cancel)/i.test(callbackAction) ||
      hasToken(["delete", "reject", "remove", "block", "ban", "report", "cancel", "حذف", "رد", "مسدود", "بلاک", "گزارش", "لغو", "پاک"])) {
    return { ...button, style: "danger" };
  }
  if (/(approve|confirm|submit|send|save|join|accept)/i.test(callbackAction) ||
      hasToken(["approve", "confirm", "submit", "send", "save", "join", "accept", "yes", "ارسال", "إرسال", "ثبت", "تأیید", "تایید", "عضویت", "بررسی", "بله", "ذخیره", "فعال"])) {
    return { ...button, style: "success" };
  }
  const action = `${callbackAction} ${label}`;
  const rating = action.match(/(?:rate:[^:]+:|⭐\s*)([1-5])(?:\b|$)/);
  if (rating && Number(rating[1]) <= 2) return { ...button, style: "danger" };
  if (rating && Number(rating[1]) >= 4) return { ...button, style: "success" };
  return { ...button, style: "primary" };
}

const BUTTON_COLOR_KEY = "settings:button_color";
const BUTTON_COLOR_OVERRIDES_KEY = "settings:button_colors";
const BUTTON_COLOR_STYLE = { blue: "primary", green: "success", red: "danger" };
const BUTTON_COLOR_LABEL = { auto: "خودکار / رنگ پیش‌فرض", blue: "🔵 آبی", green: "🟢 سبز", red: "🔴 قرمز" };
const BUTTON_COLOR_TARGETS = [
  { key: "get_movie", label: "🎬 دریافت ویدیو" },
  { key: "submit_movie", label: "📤 ارسال ویدیو" },
  { key: "change_language", label: "🌐 تغییر زبان" },
  { key: "other_features", label: "✨ سایر امکانات" },
  { key: "favorites", label: "❤️ علاقه‌مندی‌ها" },
  { key: "request_movie", label: "📝 درخواست فیلم" },
  { key: "invite", label: "👥 دعوت دوستان" },
  { key: "advertise", label: "📢 تبلیغ" },
  { key: "help", label: "🆘 راهنما" },
  { key: "admin_panel", label: "👑 پنل مدیریت" },
  { key: "menu_open", label: "☰ باز کردن منو" },
  { key: "menu_close", label: "✖ بستن منو" },
  { key: "back_main", label: "🔙 بازگشت به منوی اصلی" },
  { key: "movie_again", label: "🔄 دریافت دوباره رسانه" },
  { key: "movie_favorite_add", label: "➕ افزودن به علاقه‌مندی‌ها" },
  { key: "movie_favorite_remove", label: "➖ حذف از علاقه‌مندی‌ها" },
  { key: "movie_report", label: "🚫 گزارش رسانه" },
  { key: "movie_category", label: "🎞 تغییر دسته‌بندی رسانه" },
  { key: "movie_rating", label: "⭐ امتیازدهی" },
  { key: "admin_movies", label: "🎞 مدیریت ویدیوها و عکس‌ها" },
  { key: "admin_pending", label: "📥 رسانه‌های در انتظار" },
  { key: "admin_movie_requests", label: "📝 درخواست‌های فیلم" },
  { key: "admin_users", label: "👥 مدیریت کاربران" },
  { key: "admin_stats", label: "📊 آمار" },
  { key: "admin_backup", label: "💾 پشتیبان‌گیری" },
  { key: "admin_health", label: "🩺 سلامت ربات" },
  { key: "admin_categories", label: "📂 مدیریت دسته‌بندی‌ها" },
  { key: "admin_ads", label: "📢 مدیریت تبلیغات" },
  { key: "admin_announcement", label: "📣 ارسال اعلان" },
  { key: "admin_requests", label: "🛡 درخواست‌های مدیریت" },
  { key: "admin_manage_admins", label: "👤 مدیریت مدیران" },
  { key: "admin_edit_help", label: "✏️ ویرایش راهنما" },
  { key: "admin_group_commands", label: "👥 دستورات گروه" },
  { key: "admin_stickers", label: "🎨 مدیریت استیکرها" },
  { key: "admin_button_colors", label: "🎨 تنظیم رنگ دکمه‌ها" },
  { key: "admin_update_image", label: "🖼 اطلاعیه تصویری" },
  { key: "admin_other", label: "⚙️ سایر دکمه‌های مدیریت" },
  { key: "pending_approve", label: "✅ تأیید رسانه" },
  { key: "pending_reject", label: "❌ رد رسانه" },
  { key: "pending_view", label: "👀 مشاهده رسانه ارسالی" },
  { key: "membership_join", label: "📢 عضویت در کانال" },
  { key: "membership_check", label: "✅ بررسی عضویت" },
  { key: "archive_restart", label: "🔁 شروع دوباره آرشیو" },
  { key: "favorite_view", label: "❤️ مشاهده علاقه‌مندی" },
  { key: "admin_movie_list", label: "📚 فهرست رسانه‌ها" },
  { key: "admin_movie_edit", label: "✏️ ویرایش رسانه" },
  { key: "admin_movie_delete", label: "🗑 حذف رسانه" },
  { key: "admin_movie_feature", label: "⭐ ویژه‌کردن رسانه" },
  { key: "admin_movie_category", label: "📂 دسته‌بندی رسانه در مدیریت" },
  { key: "admin_ad_approve", label: "✅ تأیید تبلیغ" },
  { key: "admin_ad_reject", label: "❌ رد تبلیغ" },
  { key: "admin_ad_edit", label: "✏️ ویرایش تبلیغ" },
  { key: "admin_ad_delete", label: "🗑 حذف تبلیغ" },
  { key: "admin_user_action", label: "👤 اقدامات مدیریت کاربر" },
  { key: "admin_request_review", label: "🛡 بررسی درخواست مدیریت" },
  { key: "group_get", label: "🎬 دریافت در گروه" },
  { key: "group_submit", label: "📤 ارسال در گروه" },
  { key: "group_help", label: "🆘 راهنمای گروه" },
  { key: "request_vote", label: "🔥 رأی به درخواست فیلم" },
  { key: "generic_back", label: "↩️ بازگشت در پنل‌ها" }
];
let buttonColorCache = { value: "auto", loadedAt: 0, pending: null };
let buttonColorOverridesCache = { value: {}, loadedAt: 0, pending: null };

function getButtonColorKey(button) {
  const callback = String(button?.callback_data || "");
  const callbackRules = [
    [/^movie:again:/, "movie_again"],
    [/^movie:fav:add:/, "movie_favorite_add"],
    [/^movie:fav:remove:/, "movie_favorite_remove"],
    [/^movie:report:/, "movie_report"],
    [/^movie:rate:/, "movie_rating"],
    [/^moviecat:/, "movie_category"],
    [/^archive:restart$/, "archive_restart"],
    [/^archive:/, "movie_again"],
    [/^pending:approve:/, "pending_approve"],
    [/^pending:reject:/, "pending_reject"],
    [/^pending:view:/, "pending_view"],
    [/^check_membership$/, "membership_check"],
    [/^lang:/, "change_language"],
    [/^favorite:view:/, "favorite_view"],
    [/^adminmovie:list:/, "admin_movie_list"],
    [/^adminmovie:view:/, "admin_movie_edit"],
    [/^adminmovie:edit:/, "admin_movie_edit"],
    [/^adminmovie:delete/, "admin_movie_delete"],
    [/^adminmovie:featured:/, "admin_movie_feature"],
    [/^adminmovie:(?:category|cats|togglecat):/, "admin_movie_category"],
    [/^adminuser:/, "admin_user_action"],
    [/^adminrequest:/, "admin_request_review"],
    [/^ad:approve:/, "admin_ad_approve"],
    [/^ad:reject:/, "admin_ad_reject"],
    [/^ad:edit:/, "admin_ad_edit"],
    [/^ad:delete:/, "admin_ad_delete"],
    [/^ad:(?:resend|detail|list):/, "admin_ads"],
    [/^group:get$/, "group_get"],
    [/^group:submit$/, "group_submit"],
    [/^group:help$/, "group_help"],
    [/^request:vote:/, "request_vote"],
    [/^menu:get$/, "get_movie"],
    [/^menu:submit$/, "submit_movie"],
    [/^menu:request$/, "request_movie"],
    [/^menu:favorites$/, "favorites"],
    [/^menu:invite$/, "invite"],
    [/^menu:language$/, "change_language"],
    [/^menu:other_features$/, "other_features"],
    [/^menu:advertise$/, "advertise"],
    [/^menu:help$/, "help"],
    [/^menu:admin$/, "admin_panel"],
    [/^admin:movies(?:$|:)/, "admin_movies"],
    [/^admin:pending(?:$|:)/, "admin_pending"],
    [/^admin:movie_requests(?:$|:)/, "admin_movie_requests"],
    [/^admin:users(?:$|:)/, "admin_users"],
    [/^admin:stats(?:$|:)/, "admin_stats"],
    [/^admin:backup(?:$|:)/, "admin_backup"],
    [/^admin:health(?:$|:)/, "admin_health"],
    [/^admin:categories(?:$|:)/, "admin_categories"],
    [/^admin:cat:/, "admin_categories"],
    [/^admin:ads(?:$|:)/, "admin_ads"],
    [/^admin:announcement(?:$|:)/, "admin_announcement"],
    [/^admin:announcement_lang:/, "admin_announcement"],
    [/^admin:requests(?:$|:)/, "admin_requests"],
    [/^admin:manage_admins(?:$|:)/, "admin_manage_admins"],
    [/^admin:(?:add_admin|remove_admin|cancel_pending_username)(?:$|:)/, "admin_manage_admins"],
    [/^admin:edit_help(?:$|:)/, "admin_edit_help"],
    [/^admin:group_commands(?:$|:)/, "admin_group_commands"],
    [/^admin:stickers(?:$|:)/, "admin_stickers"],
    [/^admin:sticker_set:/, "admin_stickers"],
    [/^admin:button_colors(?:$|:)/, "admin_button_colors"],
    [/^admin:button_color_(?:target|set):/, "admin_button_colors"],
    [/^admin:update_image(?:$|:)/, "admin_update_image"],
    [/^admin:panel:refresh$/, "admin_other"],
    [/^admin:panel$|^admin:back$/, "admin_panel"],
    [/^menu:open$/, "menu_open"]
  ];
  for (const [pattern, key] of callbackRules) if (pattern.test(callback)) return key;
  if (callback) {
    if (/^(?:back|cancel|close|admin:)/.test(callback)) return "admin_other";
  }

  const text = String(button?.text || "").trim();
  // The channel join URL is also a 📢 button, but it is distinct from advertising.
  if (button?.url && /t\.me\//i.test(String(button.url))) return "membership_join";
  if (text.startsWith("🎬")) return "get_movie";
  if (text.startsWith("📤")) return "submit_movie";
  if (text.startsWith("🌐")) return "change_language";
  if (text.startsWith("✨")) return "other_features";
  if (text.startsWith("❤️")) return "favorites";
  if (text.startsWith("📝")) return "request_movie";
  if (text.startsWith("👥")) return "invite";
  if (text.startsWith("📢")) return "advertise";
  if (text.startsWith("🆘")) return "help";
  if (text.startsWith("👑")) return "admin_panel";
  if (/^(?:☰|📋)/u.test(text)) return "menu_open";
  if (/^(?:✖|⚫)/u.test(text)) return "menu_close";
  if (/^(?:🔙|⬅️|↩️)/u.test(text) || /(?:Back to Main Menu|بازگشت به منوی اصلی)/i.test(text)) return "back_main";
  return null;
}

async function getGlobalButtonColor(env) {
  if (Date.now() - buttonColorCache.loadedAt < 15_000) return buttonColorCache.value;
  if (buttonColorCache.pending) return await buttonColorCache.pending;
  buttonColorCache.pending = (async () => {
    const stored = await env.BOT_DATA.get(BUTTON_COLOR_KEY).catch(() => null);
    const value = ["auto", "blue", "green", "red"].includes(String(stored)) ? String(stored) : "auto";
    buttonColorCache.value = value;
    buttonColorCache.loadedAt = Date.now();
    return value;
  })();
  try {
    return await buttonColorCache.pending;
  } finally {
    buttonColorCache.pending = null;
  }
}

async function getButtonColorOverrides(env) {
  if (Date.now() - buttonColorOverridesCache.loadedAt < 15_000) return buttonColorOverridesCache.value;
  if (buttonColorOverridesCache.pending) return await buttonColorOverridesCache.pending;
  buttonColorOverridesCache.pending = (async () => {
    const stored = await env.BOT_DATA.get(BUTTON_COLOR_OVERRIDES_KEY).catch(() => null);
    let parsed = {};
    try { parsed = stored ? JSON.parse(stored) : {}; } catch { parsed = {}; }
    const allowedKeys = new Set(BUTTON_COLOR_TARGETS.map(item => item.key));
    const clean = {};
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      for (const [key, color] of Object.entries(parsed)) {
        if (allowedKeys.has(key) && ["blue", "green", "red"].includes(color)) clean[key] = color;
      }
    }
    buttonColorOverridesCache.value = clean;
    buttonColorOverridesCache.loadedAt = Date.now();
    return clean;
  })();
  try {
    return await buttonColorOverridesCache.pending;
  } finally {
    buttonColorOverridesCache.pending = null;
  }
}

function setCachedButtonColorOverrides(value) {
  buttonColorOverridesCache.value = value && typeof value === "object" ? value : {};
  buttonColorOverridesCache.loadedAt = Date.now();
  buttonColorOverridesCache.pending = null;
}

function setCachedGlobalButtonColor(value) {
  buttonColorCache.value = ["auto", "blue", "green", "red"].includes(value) ? value : "auto";
  buttonColorCache.loadedAt = Date.now();
  buttonColorCache.pending = null;
}

function colorizeKeyboardRows(rows, globalColor = "auto", overrides = {}) {
  if (!Array.isArray(rows)) return rows;
  return rows.map(row => Array.isArray(row) ? row.map(button => {
    const styled = keyboardButtonStyle(button);
    const key = getButtonColorKey(button);
    const selected = (key && overrides[key]) || globalColor;
    if (!selected || selected === "auto" || !BUTTON_COLOR_STYLE[selected]) return styled;
    return { ...styled, style: BUTTON_COLOR_STYLE[selected] };
  }) : row);
}

function colorizeReplyMarkup(markup, globalColor = "auto", overrides = {}) {
  if (!markup || typeof markup !== "object") return markup;
  const result = { ...markup };
  if (Array.isArray(result.inline_keyboard)) {
    result.inline_keyboard = colorizeKeyboardRows(result.inline_keyboard, globalColor, overrides);
  }
  if (Array.isArray(result.keyboard)) {
    result.keyboard = colorizeKeyboardRows(result.keyboard, globalColor, overrides);
  }
  return result;
}

async function telegram(env, method, data = {}) {
  const token = env?.BOT_TOKEN;
  if (!token) throw new Error("BOT_TOKEN is missing");

  // Telegram Bot API 9.4+ supports primary (blue), success (green), and danger (red)
  // styles for both inline and custom reply keyboard buttons.
  const globalButtonColor = data.reply_markup
    ? await getGlobalButtonColor(env).catch(() => "auto")
    : "auto";
  const buttonOverrides = data.reply_markup
    ? await getButtonColorOverrides(env).catch(() => ({}))
    : {};
  const payload = data.reply_markup
    ? { ...data, reply_markup: colorizeReplyMarkup(data.reply_markup, globalButtonColor, buttonOverrides) }
    : data;

  const response = await fetch(
    `https://api.telegram.org/bot${token}/${method}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }
  );

  let result;
  try {
    result = await response.json();
  } catch {
    const body = await response.text().catch(() => "");
    result = {
      ok: false,
      error_code: response.status,
      description: body || `Telegram returned a non-JSON response (HTTP ${response.status}).`
    };
  }
  if (!response.ok || !result?.ok) {
    console.error("Telegram API error:", method, result);
  }
  return result;
}

const STICKER_KEYS = [
  "menu", "other_features", "get_movie", "submit_movie", "request_movie", "favorites", "invite",
  "language", "admin", "movies", "pending", "users", "stats", "admin_requests",
  "backup", "health", "advertisements", "admin_management", "membership",
  "report", "rating", "moderation", "blocked", "help", "group_commands", "stickers"
];

async function sendSectionSticker(env, chatId, section) {
  if (!section || !STICKER_KEYS.includes(section)) return false;
  const fileId = await env.BOT_DATA.get(`section_sticker:${section}`).catch(() => null);
  if (!fileId) return false;
  const result = await telegram(env, "sendSticker", { chat_id: chatId, sticker: fileId }).catch(error => {
    console.error("Section sticker error:", section, error);
    return null;
  });
  return Boolean(result?.ok);
}

function stickerKeyForCallback(data) {
  const value = String(data || "");
  if (value === "menu:open") return "menu";
  if (value === "menu:other_features") return "other_features";
  if (value === "menu:help" || value === "group:help") return null;
  if (value.startsWith("group:")) return value === "group:submit" ? "submit_movie" : "get_movie";
  if (value.startsWith("admin:group_commands")) return "group_commands";
  if (value.startsWith("admin:sticker")) return "stickers";
  if (value.startsWith("lang:")) return "language";
  if (value === "check_membership") return "membership";
  if (value.startsWith("menu:get") || value.startsWith("movie:again:") || value.startsWith("moviecat:")) return "get_movie";
  if (value.startsWith("menu:submit")) return "submit_movie";
  if (value.startsWith("menu:request") || value.startsWith("request:")) return "request_movie";
  if (value.startsWith("menu:favorites") || value.startsWith("favorite:view:") || value.startsWith("movie:fav:")) return "favorites";
  if (value.startsWith("menu:invite")) return "invite";
  if (value.startsWith("menu:language")) return "language";
  if (value.startsWith("movie:report:")) return "report";
  if (value.startsWith("movie:rate:")) return "rating";
  if (value.startsWith("pending:")) return "moderation";
  if (value.startsWith("adminrequest:")) return "admin_requests";
  if (value.startsWith("adminuser:")) return "users";
  if (value.startsWith("adminmovie:")) return "movies";
  if (value.startsWith("ad:")) return "advertisements";
  if (value.startsWith("admin:movies")) return "movies";
  if (value.startsWith("admin:pending")) return "pending";
  if (value.startsWith("admin:users")) return "users";
  if (value.startsWith("admin:stats")) return "stats";
  if (value.startsWith("admin:backup")) return "backup";
  if (value.startsWith("admin:health")) return "health";
  if (value.startsWith("admin:requests")) return "admin_requests";
  if (value.startsWith("admin:ads")) return "advertisements";
  if (value.startsWith("admin:manage_admins") || value.startsWith("admin:remove_admin")) return "admin_management";
  if (value.startsWith("admin:") || value.startsWith("menu:")) return "admin";
  return null;
}

/* =========================================================
   Basic helpers / KV
========================================================= */

function now() {
  return Date.now();
}

function randomId() {
  return `${now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

const BUILTIN_MAIN_ADMIN_IDS = ["7317243304"];

// Configure OWNER_ID in Cloudflare Worker Variables with the owner's numeric
// Telegram user ID. The aliases below keep older deployments compatible.
// Supported variables: OWNER_ID, OWNER_TELEGRAM_ID, PRIMARY_OWNER_ID,
// PRIMARY_ADMIN_ID, MAIN_ADMIN_ID, ADMIN_ID, MAIN_ADMIN_IDS,
// SUPER_MANVIEW_BOT_ID (legacy typo alias), SUPER_MNAVIEW_BOT_ID.
function normalizeTelegramAdminId(value) {
  const id = String(value ?? "").trim();
  return /^\d{5,15}$/.test(id) && Number.isSafeInteger(Number(id)) && Number(id) > 0
    ? id
    : null;
}

function getMainAdminIds(env = {}) {
  const configured = [
    env.OWNER_ID,
    env.OWNER_TELEGRAM_ID,
    env.PRIMARY_OWNER_ID,
    env.PRIMARY_ADMIN_ID,
    env.MAIN_ADMIN_ID,
    env.ADMIN_ID,
    env.MAIN_ADMIN_IDS,
    env.SUPER_MANVIEW_BOT_ID,
    env.SUPER_MNAVIEW_BOT_ID
  ];
  const ids = new Set(BUILTIN_MAIN_ADMIN_IDS);
  for (const value of configured) {
    for (const candidate of String(value ?? "").split(/[\s,;]+/)) {
      const id = normalizeTelegramAdminId(candidate);
      if (id) ids.add(id);
    }
  }
  return [...ids];
}

function isMainAdmin(env, userId) {
  const id = normalizeTelegramAdminId(userId);
  return Boolean(id && getMainAdminIds(env).includes(id));
}

async function notifyMainAdmins(env, text) {
  const ids = getMainAdminIds(env);
  await Promise.all(ids.map(chatId => telegram(env, "sendMessage", {
    chat_id: chatId,
    text
  }).catch(error => {
    console.error("Main admin notification error:", chatId, error);
    return null;
  })));
}

async function getAllAdminIds(env) {
  return [...new Set([...getMainAdminIds(env), ...(await approvedAdmins(env)).map(String)])];
}

async function notifyAllAdmins(env, text) {
  const ids = await getAllAdminIds(env);
  await Promise.all(ids.map(chatId => telegram(env, "sendMessage", {
    chat_id: chatId,
    text
  }).catch(error => {
    console.error("Admin notification error:", chatId, error);
    return null;
  })));
}

async function getJSON(env, key, fallback = null) {
  const value = await env.BOT_DATA.get(key);
  if (!value) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

async function putJSON(env, key, value) {
  await env.BOT_DATA.put(key, JSON.stringify(value));
}

async function deleteKey(env, key) {
  await env.BOT_DATA.delete(key).catch(() => {});
}

/* =========================================================
   Language
========================================================= */

const LANGUAGE_OPTIONS = [
  { code: "fa", label: "🇮🇷 فارسی" },
  { code: "en", label: "🇬🇧 English" },
  { code: "es", label: "🇪🇸 Español" },
  { code: "tr", label: "🇹🇷 Türkçe" },
  { code: "ar", label: "🇸🇦 العربية" },
  { code: "ru", label: "🇷🇺 Русский" },
  { code: "fr", label: "🇫🇷 Français" },
  { code: "de", label: "🇩🇪 Deutsch" },
  { code: "nl", label: "🇳🇱 Nederlands" },
  { code: "zh", label: "🇨🇳 中文" },
  { code: "ko", label: "🇰🇷 한국어" },
  { code: "ja", label: "🇯🇵 日本語" },
  { code: "hi", label: "🇮🇳 हिन्दी" },
  { code: "ur", label: "🇵🇰 اردو" },
  { code: "id", label: "🇮🇩 Bahasa Indonesia" },
  { code: "pt", label: "🇵🇹 Português" },
  { code: "it", label: "🇮🇹 Italiano" },
  { code: "sw", label: "🇰🇪 Kiswahili" },
  { code: "am", label: "🇪🇹 አማርኛ" },
  { code: "af", label: "🇿🇦 Afrikaans" },
  { code: "he", label: "🇮🇱 עברית" },
  { code: "uk", label: "🇺🇦 Українська" },
  { code: "uz", label: "🇺🇿 Oʻzbekcha" },
  { code: "az", label: "🇦🇿 Azərbaycanca" }
];
const LANGUAGE_CODES = new Set(LANGUAGE_OPTIONS.map(item => item.code));

const TEXT = {
  fa: {
    welcome: "🎬 به ربات فیلم خوش آمدید.",
    groupPrivatePrompt: "🎬 برای استفاده از امکانات ربات، دکمه زیر را بزنید و وارد گفت‌وگوی خصوصی شوید.",
    menuHint: "برای دیدن گزینه‌ها روی «☰ منو» بزنید.",
    menuTitle: "📋 منوی اصلی",
    menuButton: "☰ منو",
    closeMenu: "✖ بستن",
    getMovie: "🎬 فیلم",
    submitMovie: "📤 ارسال",
    requestMovie: "📝 درخواست",
    favorites: "❤️ علاقه‌مندی",
    invite: "👥 دعوت",
    changeLanguage: "🌐 زبان",
    admin: "👑 مدیریت",
    chooseLanguage: "🌐 زبان خود را انتخاب کنید / Choose your language:",
    languageSaved: "✅ زبان با موفقیت انتخاب شد.",
    joinText: "🔒 برای استفاده از ربات ابتدا باید در کانال ما عضو شوید.",
    join: "📢 عضویت در کانال",
    check: "✅ بررسی عضویت",
    notMember: "❌ هنوز عضو کانال نشده‌اید.",
    movieEmpty: "📭 فعلاً هیچ فیلمی در آرشیو وجود ندارد.",
    movieDeliveryFailed: "⚠️ ارسال این رسانه از آرشیو انجام نشد. لطفاً دوباره تلاش کنید؛ اگر مشکل ادامه داشت، مدیر باید فایل ذخیره‌شده را بررسی کند.",
    wait: "⏳ لطفاً {n} ثانیه صبر کنید.",
    sendPrompt: "📤 عکس یا ویدیو را اینجا ارسال کنید. می‌توانید چند فایل را پشت‌سرهم بفرستید.\n\n🛡️ هر فایل پیش از انتشار بررسی می‌شود. برای پایان /cancel را بفرستید.",
    movieReceived: "✅ فیلم شما دریافت شد و برای بررسی ارسال شد.",
    requestPrompt: "📝 نام فیلم موردنظر را ارسال کنید.",
    requestSaved: "✅ درخواست فیلم ثبت شد.",
    requestInvalid: "❌ درخواست نامعتبر است.",
    favoritesEmpty: "❤️ هنوز فیلمی به موردعلاقه‌ها اضافه نکرده‌اید.",
    favoritesTitle: "❤️ فیلم‌های موردعلاقه",
    movieNumber: "فیلم شماره",
    addedFavorite: "❤️ به موردعلاقه‌ها اضافه شد.",
    removedFavorite: "💔 از موردعلاقه‌ها حذف شد.",
    addFavorite: "❤️ افزودن به موردعلاقه‌ها",
    removeFavorite: "💔 حذف از موردعلاقه‌ها",
    again: "🔄 ارسال دوباره",
    report: "🚫 گزارش",
    reportTitle: "🚫 دلیل گزارش را انتخاب کنید:",
    reportBroken: "خراب",
    reportWrong: "اطلاعات نادرست",
    reportDuplicate: "تکراری",
    reportOther: "سایر",
    reportSaved: "✅ گزارش شما ثبت شد.",
    rateSaved: "⭐ امتیاز شما ثبت شد.",
    alreadyRated: "⚠️ شما قبلاً برای این فیلم امتیاز ثبت کرده‌اید.",
    deleteNotice: "⏱ این فیلم بعد از ۴۰ ثانیه حذف می‌شود.",
    deleted: "🗑 فیلم حذف شد. برای دریافت دوباره روی دکمه زیر بزنید.",
    resend: "🔄 ارسال مجدد فیلم",
    inviteTitle: "👥 دعوت از دوستان",
    inviteCount: "✅ دعوت‌های موفق: {n}",
    inviteReward: "🎁 با ۳ دعوت موفق، محدودیت دریافت فیلم برداشته می‌شود.",
    inviteUnavailable: "❌ لینک اختصاصی فعلاً قابل دریافت نیست.",
    adminRequestSent: "⏳ درخواست Admin شما برای مدیر اصلی ارسال شد.",
    adminPending: "⏳ درخواست Admin شما قبلاً در حال بررسی است.",
    alreadyAdmin: "✅ شما هم‌اکنون Admin هستید.",
    adminApproved: "👑 درخواست Admin شما تأیید شد.",
    adminRejected: "❌ درخواست Admin شما رد شد.",
    denied: "⛔ دسترسی ندارید.",
    useMenu: "☰ برای مشاهده گزینه‌ها، دکمه منو را بزنید.",
    blocked: "🚫 دسترسی شما به ربات مسدود شده است.",
    menuClosed: "✅ منو بسته شد.",
    alreadyVoted: "⚠️ قبلاً رأی داده‌اید.",
    pendingApproved: "✅ فیلم شما تأیید شد و به آرشیو اضافه شد.",
    pendingRejected: "❌ فیلم شما توسط مدیر رد شد.",
    noMovieRequests: "📭 درخواستی ثبت نشده است.",
    movieRequestsTitle: "📝 درخواست‌های فیلم",
    adminPanelStats: "👑 پنل مدیریت\n\n👥 کاربران: {users}\n🎬 فیلم‌ها: {movies}\n👁 بازدید یکتا: {views}\n⭐ امتیازها: {ratings}\n❤️ موردعلاقه‌ها: {favorites}\n🔥 فعال ۲۴ساعته: {active}\n📥 در انتظار تأیید: {pending}\n👥 دعوت موفق: {invites}",
    adminMoviesButton: "🎬 لیست فیلم‌ها",
    adminPendingButton: "📥 صف فیلم‌ها",
    adminUsersButton: "👥 لیست کاربران",
    adminStatsButton: "📊 آمار",
    adminRequestsButton: "🔐 درخواست‌های Admin",
    adminBackupButton: "💾 Backup",
    adminHealthButton: "🏥 Health",
    adminMovieRequestsButton: "📝 درخواست‌های فیلم",
    backButton: "🔙 بازگشت",
    announcementButton: "📢 ارسال اطلاعیه",
    announcementPrompt: "📢 حالا متن اطلاعیه را به همان زبان انتخاب‌شده بفرستید. اطلاعیه فقط برای کاربرانی ارسال می‌شود که همین زبان را انتخاب کرده‌اند.\nبرای لغو، /cancel را بفرستید.",
    announcementLanguagePrompt: "🌐 زبان مقصد اطلاعیه را انتخاب کنید:",
    announcementTooLong: "❌ متن خیلی طولانی است. لطفاً متن را به ۳۵۰۰ نویسه یا کمتر محدود کنید.",
    announcementTextRequired: "لطفاً متن اطلاعیه را به‌صورت پیام متنی بفرستید؛ برای لغو /cancel را ارسال کنید.",
    announcementCancelled: "✅ ارسال اطلاعیه لغو شد.",
    announcementWorking: "⏳ اطلاعیه در حال ارسال به کاربران زبان انتخاب‌شده است…",
    announcementResult: "✅ ارسال اطلاعیه تمام شد.\n\n🌐 زبان: {language}\n📨 موفق: {success}\n❌ ناموفق: {failed}\n⏭ ردشده (مسدود/غیرفعال یا زبان دیگر): {skipped}"
  },
  en: {
    welcome: "🎬 Welcome to the movie bot.",
    groupPrivatePrompt: "🎬 To use the bot, tap the button below and open the private chat.",
    menuHint: "Tap «☰ Menu» to see the options.",
    menuTitle: "📋 Main Menu",
    menuButton: "☰ Menu",
    closeMenu: "✖ Hide",
    getMovie: "🎬 Movie",
    submitMovie: "📤 Send",
    requestMovie: "📝 Request",
    favorites: "❤️ Saved",
    invite: "👥 Invite",
    changeLanguage: "🌐 Language",
    admin: "👑 Admin",
    chooseLanguage: "🌐 Choose your language / زبان خود را انتخاب کنید:",
    languageSaved: "✅ Language saved.",
    joinText: "🔒 Please join our channel first to use the bot.",
    join: "📢 Join Channel",
    check: "✅ Check Membership",
    notMember: "❌ You are not a channel member yet.",
    movieEmpty: "📭 No movies are available right now.",
    movieDeliveryFailed: "⚠️ The archived media could not be sent. Please try again; if the problem continues, an admin should check the stored file.",
    wait: "⏳ Please wait {n} seconds.",
    sendPrompt: "📤 Send a photo or video here. You can send several items one after another.\n\n🛡️ Each item will be reviewed before publication. Send /cancel to finish.",
    movieReceived: "✅ Your movie was received and sent for review.",
    requestPrompt: "📝 Send the movie name you want.",
    requestSaved: "✅ Movie request saved.",
    requestInvalid: "❌ Invalid request.",
    favoritesEmpty: "❤️ Your favorites list is empty.",
    favoritesTitle: "❤️ Favorite Movies",
    movieNumber: "Movie #",
    addedFavorite: "❤️ Added to favorites.",
    removedFavorite: "💔 Removed from favorites.",
    addFavorite: "❤️ Add to Favorites",
    removeFavorite: "💔 Remove from Favorites",
    again: "🔄 Send Again",
    report: "🚫 Report",
    reportTitle: "🚫 Choose a report reason:",
    reportBroken: "Broken",
    reportWrong: "Wrong information",
    reportDuplicate: "Duplicate",
    reportOther: "Other",
    reportSaved: "✅ Report saved.",
    rateSaved: "⭐ Your rating was saved.",
    alreadyRated: "⚠️ You already rated this movie.",
    deleteNotice: "⏱ This movie will be deleted after 40 seconds.",
    deleted: "🗑 Movie deleted. Tap below to receive it again.",
    resend: "🔄 Send Movie Again",
    inviteTitle: "👥 Invite Friends",
    inviteCount: "✅ Successful invites: {n}",
    inviteReward: "🎁 3 successful invites remove the movie cooldown.",
    inviteUnavailable: "❌ Your personal invite link is unavailable right now.",
    adminRequestSent: "⏳ Your Admin request was sent to the main manager.",
    adminPending: "⏳ Your Admin request is already pending.",
    alreadyAdmin: "✅ You are already an Admin.",
    adminApproved: "👑 Your Admin request was approved.",
    adminRejected: "❌ Your Admin request was rejected.",
    denied: "⛔ Access denied.",
    useMenu: "☰ Tap the menu button to see the options.",
    blocked: "🚫 Your access to the bot is blocked.",
    menuClosed: "✅ Menu closed.",
    alreadyVoted: "⚠️ You have already voted.",
    pendingApproved: "✅ Your movie was approved and added to the archive.",
    pendingRejected: "❌ Your movie was rejected by the moderator.",
    noMovieRequests: "📭 No movie requests have been submitted.",
    movieRequestsTitle: "📝 Movie Requests",
    adminPanelStats: "👑 Admin Panel\n\n👥 Users: {users}\n🎬 Movies: {movies}\n👁 Unique views: {views}\n⭐ Ratings: {ratings}\n❤️ Favorites: {favorites}\n🔥 Active 24h: {active}\n📥 Pending: {pending}\n👥 Successful invites: {invites}",
    adminMoviesButton: "🎬 Movies",
    adminPendingButton: "📥 Pending queue",
    adminUsersButton: "👥 Users",
    adminStatsButton: "📊 Stats",
    adminRequestsButton: "🔐 Admin Requests",
    adminBackupButton: "💾 Backup",
    adminHealthButton: "🏥 Health",
    adminMovieRequestsButton: "📝 Movie Requests",
    backButton: "🔙 Back",
    announcementButton: "📢 Send Announcement",
    announcementPrompt: "📢 Now send the announcement text in the selected language. It will only be sent to users who selected that same language.\nSend /cancel to cancel.",
    announcementLanguagePrompt: "🌐 Choose the announcement target language:",
    announcementTooLong: "❌ The text is too long. Please keep it to 3,500 characters or fewer.",
    announcementTextRequired: "Please send the announcement as text. Send /cancel to cancel.",
    announcementCancelled: "✅ Announcement cancelled.",
    announcementWorking: "⏳ Sending the announcement to users of the selected language…",
    announcementResult: "✅ Announcement delivery finished.\n\n🌐 Language: {language}\n📨 Sent: {success}\n❌ Failed: {failed}\n⏭ Skipped (blocked/disabled or another language): {skipped}"
  }
 };
// Static, manually maintained dictionaries. No translation API or external translator is used.
// The common user flow and menu are localized; rare admin-only labels fall back to English.
Object.assign(TEXT, {
  ar: {
    ...TEXT.en,
    welcome: "🎬 أهلاً بك في بوت الأفلام.", menuHint: "اضغط «☰ القائمة» لعرض الخيارات.", menuTitle: "📋 القائمة الرئيسية",
    menuButton: "☰ القائمة", closeMenu: "✖ إخفاء", getMovie: "🎬 فيلم", submitMovie: "📤 إرسال", requestMovie: "📝 طلب",
    favorites: "❤️ المفضلة", invite: "👥 دعوة", changeLanguage: "🌐 اللغة", admin: "👑 الإدارة",
    chooseLanguage: "🌐 اختر لغتك / Choose your language:", languageSaved: "✅ تم حفظ اللغة.",
    joinText: "🔒 يرجى الانضمام إلى قناتنا أولاً لاستخدام البوت.", join: "📢 انضم إلى القناة", check: "✅ تحقق من العضوية",
    notMember: "❌ لم تنضم إلى القناة بعد.", movieEmpty: "📭 لا توجد أفلام حالياً.", wait: "⏳ يرجى الانتظار {n} ثانية.",
    sendPrompt: "📤 أرسل الفيلم هنا.\n\n🛡️ ستتم مراجعته قبل النشر.", movieReceived: "✅ تم استلام الفيلم وإرساله للمراجعة.",
    requestPrompt: "📝 أرسل اسم الفيلم الذي تريده.", requestSaved: "✅ تم حفظ طلب الفيلم.", requestInvalid: "❌ الطلب غير صالح.",
    favoritesEmpty: "❤️ قائمة المفضلة فارغة.", favoritesTitle: "❤️ الأفلام المفضلة", movieNumber: "الفيلم رقم",
    addedFavorite: "❤️ تمت الإضافة إلى المفضلة.", removedFavorite: "💔 تمت الإزالة من المفضلة.",
    addFavorite: "❤️ أضف إلى المفضلة", removeFavorite: "💔 احذف من المفضلة", again: "🔄 إرسال مرة أخرى",
    report: "🚫 إبلاغ", reportTitle: "🚫 اختر سبب الإبلاغ:", reportBroken: "معطّل", reportWrong: "معلومات خاطئة",
    reportDuplicate: "مكرر", reportOther: "أخرى", reportSaved: "✅ تم حفظ البلاغ.", rateSaved: "⭐ تم حفظ تقييمك.",
    alreadyRated: "⚠️ لقد قيّمت هذا الفيلم من قبل.", deleteNotice: "⏱ سيتم حذف هذا الفيلم بعد 40 ثانية.",
    deleted: "🗑 تم حذف الفيلم. اضغط أدناه لاستلامه مجدداً.", resend: "🔄 إعادة إرسال الفيلم", inviteTitle: "👥 دعوة الأصدقاء",
    inviteCount: "✅ الدعوات الناجحة: {n}", inviteReward: "🎁 بعد 3 دعوات ناجحة، يُزال حد انتظار الأفلام.",
    inviteUnavailable: "❌ رابط الدعوة الشخصي غير متاح حالياً.", denied: "⛔ ليس لديك صلاحية.",
    useMenu: "☰ اضغط زر القائمة لعرض الخيارات.", blocked: "🚫 تم حظر وصولك إلى البوت.", menuClosed: "✅ تم إخفاء القائمة.",
    alreadyVoted: "⚠️ لقد صوّت من قبل.", pendingApproved: "✅ تمت الموافقة على فيلمك وإضافته إلى الأرشيف.",
    pendingRejected: "❌ رفض المشرف فيلمك.", noMovieRequests: "📭 لا توجد طلبات أفلام.", movieRequestsTitle: "📝 طلبات الأفلام",
    adminPanelStats: "👑 لوحة الإدارة\n\n👥 المستخدمون: {users}\n🎬 الأفلام: {movies}\n👁 المشاهدات الفريدة: {views}\n⭐ التقييمات: {ratings}\n❤️ المفضلة: {favorites}\n🔥 النشطون خلال 24 ساعة: {active}\n📥 بانتظار المراجعة: {pending}\n👥 الدعوات الناجحة: {invites}",
    announcementButton: "📢 إرسال إعلان", announcementPrompt: "📢 أرسل نص الإعلان باللغة المحددة. سيُرسل فقط للمستخدمين الذين اختاروا اللغة نفسها.\nللإلغاء أرسل /cancel.",
    announcementLanguagePrompt: "🌐 اختر لغة الإعلان:", announcementTooLong: "❌ النص طويل جداً. اجعله 3500 حرف أو أقل.",
    announcementTextRequired: "أرسل الإعلان كنص. للإلغاء أرسل /cancel.",
    announcementCancelled: "✅ تم إلغاء الإعلان.",
    announcementWorking: "⏳ جارٍ إرسال الإعلان لمستخدمي اللغة المحددة…",
    announcementResult: "✅ انتهى إرسال الإعلان.\n\n🌐 اللغة: {language}\n📨 تم الإرسال: {success}\n❌ فشل: {failed}\n⏭ تم التخطي: {skipped}"
  },
  tr: {
    ...TEXT.en,
    welcome: "🎬 Film botuna hoş geldin.", menuHint: "Seçenekleri görmek için «☰ Menü» düğmesine bas.", menuTitle: "📋 Ana Menü",
    menuButton: "☰ Menü", closeMenu: "✖ Gizle", getMovie: "🎬 Film", submitMovie: "📤 Gönder", requestMovie: "📝 İstek",
    favorites: "❤️ Favori", invite: "👥 Davet", changeLanguage: "🌐 Dil", admin: "👑 Yönetim",
    chooseLanguage: "🌐 Dilini seç / Choose your language:", languageSaved: "✅ Dil kaydedildi.",
    joinText: "🔒 Botu kullanmak için önce kanalımıza katılmalısın.", join: "📢 Kanala katıl", check: "✅ Üyeliği kontrol et",
    notMember: "❌ Henüz kanala katılmadın.", movieEmpty: "📭 Şu anda film yok.", wait: "⏳ Lütfen {n} saniye bekle.",
    sendPrompt: "📤 Filmini buraya gönder.\n\n🛡️ Yayınlanmadan önce incelenecek.", movieReceived: "✅ Filmin alındı ve incelemeye gönderildi.",
    requestPrompt: "📝 İstediğin filmin adını gönder.", requestSaved: "✅ Film isteği kaydedildi.", requestInvalid: "❌ Geçersiz istek.",
    favoritesEmpty: "❤️ Favori listen boş.", favoritesTitle: "❤️ Favori Filmler", movieNumber: "Film #",
    addedFavorite: "❤️ Favorilere eklendi.", removedFavorite: "💔 Favorilerden kaldırıldı.", addFavorite: "❤️ Favorilere ekle", removeFavorite: "💔 Favorilerden kaldır",
    again: "🔄 Tekrar gönder", report: "🚫 Bildir", reportTitle: "🚫 Bildirim nedenini seç:", reportBroken: "Çalışmıyor", reportWrong: "Yanlış bilgi",
    reportDuplicate: "Tekrar", reportOther: "Diğer", reportSaved: "✅ Bildirim kaydedildi.", rateSaved: "⭐ Puanın kaydedildi.",
    alreadyRated: "⚠️ Bu filme zaten puan verdin.", deleteNotice: "⏱ Bu film 40 saniye sonra silinecek.", deleted: "🗑 Film silindi. Yeniden almak için aşağıya bas.",
    resend: "🔄 Filmi tekrar gönder", inviteTitle: "👥 Arkadaşlarını Davet Et", inviteCount: "✅ Başarılı davetler: {n}",
    inviteReward: "🎁 3 başarılı davetten sonra film bekleme sınırı kaldırılır.", inviteUnavailable: "❌ Kişisel davet bağlantın şu anda kullanılamıyor.",
    denied: "⛔ Erişim iznin yok.", useMenu: "☰ Seçenekleri görmek için menü düğmesine bas.", blocked: "🚫 Bot erişimin engellendi.",
    menuClosed: "✅ Menü gizlendi.", alreadyVoted: "⚠️ Zaten oy kullandın.", pendingApproved: "✅ Filmin onaylandı ve arşive eklendi.",
    pendingRejected: "❌ Filmin moderatör tarafından reddedildi.", noMovieRequests: "📭 Film isteği yok.", movieRequestsTitle: "📝 Film İstekleri",
    adminPanelStats: "👑 Yönetim Paneli\n\n👥 Kullanıcılar: {users}\n🎬 Filmler: {movies}\n👁 Tekil görüntüleme: {views}\n⭐ Puanlar: {ratings}\n❤️ Favoriler: {favorites}\n🔥 Son 24 saatte aktif: {active}\n📥 Bekleyen: {pending}\n👥 Başarılı davetler: {invites}",
    announcementButton: "📢 Duyuru Gönder", announcementPrompt: "📢 Duyuru metnini seçilen dilde gönder. Yalnızca aynı dili seçen kullanıcılara gönderilir.\nİptal için /cancel gönder.",
    announcementLanguagePrompt: "🌐 Duyuru dilini seç:", announcementTooLong: "❌ Metin çok uzun. Lütfen 3500 karakter veya daha kısa tut.",
    announcementTextRequired: "Duyuruyu metin olarak gönder. İptal için /cancel gönder.", announcementCancelled: "✅ Duyuru iptal edildi.",
    announcementWorking: "⏳ Duyuru seçilen dildeki kullanıcılara gönderiliyor…",
    announcementResult: "✅ Duyuru gönderimi tamamlandı.\n\n🌐 Dil: {language}\n📨 Gönderildi: {success}\n❌ Başarısız: {failed}\n⏭ Atlandı: {skipped}"
  },
  ru: {
    ...TEXT.en,
    welcome: "🎬 Добро пожаловать в кинобот.", menuHint: "Нажмите «☰ Меню», чтобы увидеть варианты.", menuTitle: "📋 Главное меню",
    menuButton: "☰ Меню", closeMenu: "✖ Скрыть", getMovie: "🎬 Фильм", submitMovie: "📤 Отправить", requestMovie: "📝 Запрос",
    favorites: "❤️ Избранное", invite: "👥 Пригласить", changeLanguage: "🌐 Язык", admin: "👑 Админ",
    chooseLanguage: "🌐 Выберите язык / Choose your language:", languageSaved: "✅ Язык сохранён.",
    joinText: "🔒 Сначала подпишитесь на наш канал, чтобы пользоваться ботом.", join: "📢 Подписаться", check: "✅ Проверить подписку",
    notMember: "❌ Вы ещё не подписаны на канал.", movieEmpty: "📭 Сейчас фильмов нет.", wait: "⏳ Подождите {n} секунд.",
    sendPrompt: "📤 Отправьте сюда фильм.\n\n🛡️ Перед публикацией он будет проверен.", movieReceived: "✅ Фильм получен и отправлен на проверку.",
    requestPrompt: "📝 Отправьте название нужного фильма.", requestSaved: "✅ Запрос фильма сохранён.", requestInvalid: "❌ Неверный запрос.",
    favoritesEmpty: "❤️ Список избранного пуст.", favoritesTitle: "❤️ Избранные фильмы", movieNumber: "Фильм №",
    addedFavorite: "❤️ Добавлено в избранное.", removedFavorite: "💔 Удалено из избранного.", addFavorite: "❤️ В избранное", removeFavorite: "💔 Удалить из избранного",
    again: "🔄 Отправить снова", report: "🚫 Пожаловаться", reportTitle: "🚫 Выберите причину жалобы:", reportBroken: "Не работает", reportWrong: "Неверная информация",
    reportDuplicate: "Дубликат", reportOther: "Другое", reportSaved: "✅ Жалоба сохранена.", rateSaved: "⭐ Ваша оценка сохранена.",
    alreadyRated: "⚠️ Вы уже оценивали этот фильм.", deleteNotice: "⏱ Фильм будет удалён через 40 секунд.", deleted: "🗑 Фильм удалён. Нажмите ниже, чтобы получить его снова.",
    resend: "🔄 Отправить фильм снова", inviteTitle: "👥 Пригласить друзей", inviteCount: "✅ Успешные приглашения: {n}",
    inviteReward: "🎁 После 3 успешных приглашений ограничение ожидания снимается.", inviteUnavailable: "❌ Личная ссылка приглашения сейчас недоступна.",
    denied: "⛔ Нет доступа.", useMenu: "☰ Нажмите кнопку меню, чтобы увидеть варианты.", blocked: "🚫 Ваш доступ к боту заблокирован.",
    menuClosed: "✅ Меню скрыто.", alreadyVoted: "⚠️ Вы уже голосовали.", pendingApproved: "✅ Ваш фильм одобрен и добавлен в архив.",
    pendingRejected: "❌ Модератор отклонил ваш фильм.", noMovieRequests: "📭 Запросов фильмов пока нет.", movieRequestsTitle: "📝 Запросы фильмов",
    adminPanelStats: "👑 Панель администратора\n\n👥 Пользователи: {users}\n🎬 Фильмы: {movies}\n👁 Уникальные просмотры: {views}\n⭐ Оценки: {ratings}\n❤️ Избранное: {favorites}\n🔥 Активны за 24 ч: {active}\n📥 Ожидают: {pending}\n👥 Успешные приглашения: {invites}",
    announcementButton: "📢 Отправить объявление", announcementPrompt: "📢 Отправьте текст объявления на выбранном языке. Оно будет отправлено только пользователям, выбравшим тот же язык.\nДля отмены отправьте /cancel.",
    announcementLanguagePrompt: "🌐 Выберите язык объявления:", announcementTooLong: "❌ Текст слишком длинный. Максимум 3500 символов.",
    announcementTextRequired: "Отправьте объявление текстом. Для отмены отправьте /cancel.", announcementCancelled: "✅ Отправка отменена.",
    announcementWorking: "⏳ Отправка объявления пользователям выбранного языка…",
    announcementResult: "✅ Рассылка завершена.\n\n🌐 Язык: {language}\n📨 Отправлено: {success}\n❌ Ошибки: {failed}\n⏭ Пропущено: {skipped}"
  },
  es: {
    ...TEXT.en,
    welcome: "🎬 Bienvenido al bot de películas.", menuHint: "Pulsa «☰ Menú» para ver las opciones.", menuTitle: "📋 Menú principal",
    menuButton: "☰ Menú", closeMenu: "✖ Ocultar", getMovie: "🎬 Película", submitMovie: "📤 Enviar", requestMovie: "📝 Pedir",
    favorites: "❤️ Favoritos", invite: "👥 Invitar", changeLanguage: "🌐 Idioma", admin: "👑 Admin",
    chooseLanguage: "🌐 Elige tu idioma / Choose your language:", languageSaved: "✅ Idioma guardado.",
    joinText: "🔒 Únete primero a nuestro canal para usar el bot.", join: "📢 Unirse al canal", check: "✅ Comprobar membresía",
    notMember: "❌ Aún no te has unido al canal.", movieEmpty: "📭 No hay películas disponibles ahora.", wait: "⏳ Espera {n} segundos.",
    sendPrompt: "📤 Envía tu película aquí.\n\n🛡️ Se revisará antes de publicarla.", movieReceived: "✅ Película recibida y enviada para revisión.",
    requestPrompt: "📝 Envía el nombre de la película que buscas.", requestSaved: "✅ Solicitud guardada.", requestInvalid: "❌ Solicitud no válida.",
    favoritesEmpty: "❤️ Tu lista de favoritos está vacía.", favoritesTitle: "❤️ Películas favoritas", movieNumber: "Película n.º",
    addedFavorite: "❤️ Añadida a favoritos.", removedFavorite: "💔 Eliminada de favoritos.", addFavorite: "❤️ Añadir a favoritos", removeFavorite: "💔 Quitar de favoritos",
    again: "🔄 Enviar de nuevo", report: "🚫 Reportar", reportTitle: "🚫 Elige el motivo del reporte:", reportBroken: "No funciona", reportWrong: "Información incorrecta",
    reportDuplicate: "Duplicada", reportOther: "Otro", reportSaved: "✅ Reporte guardado.", rateSaved: "⭐ Tu valoración se guardó.",
    alreadyRated: "⚠️ Ya has valorado esta película.", deleteNotice: "⏱ Esta película se eliminará en 40 segundos.", deleted: "🗑 Película eliminada. Pulsa abajo para recibirla otra vez.",
    resend: "🔄 Enviar película otra vez", inviteTitle: "👥 Invitar amigos", inviteCount: "✅ Invitaciones válidas: {n}",
    inviteReward: "🎁 Con 3 invitaciones válidas se elimina la espera para recibir películas.", inviteUnavailable: "❌ Tu enlace personal de invitación no está disponible.",
    denied: "⛔ No tienes permiso.", useMenu: "☰ Pulsa el botón de menú para ver las opciones.", blocked: "🚫 Tu acceso al bot está bloqueado.",
    menuClosed: "✅ Menú oculto.", alreadyVoted: "⚠️ Ya has votado.", pendingApproved: "✅ Tu película fue aprobada y añadida al archivo.",
    pendingRejected: "❌ El moderador rechazó tu película.", noMovieRequests: "📭 No hay solicitudes de películas.", movieRequestsTitle: "📝 Solicitudes de películas",
    adminPanelStats: "👑 Panel de administración\n\n👥 Usuarios: {users}\n🎬 Películas: {movies}\n👁 Vistas únicas: {views}\n⭐ Valoraciones: {ratings}\n❤️ Favoritos: {favorites}\n🔥 Activos en 24 h: {active}\n📥 Pendientes: {pending}\n👥 Invitaciones válidas: {invites}",
    announcementButton: "📢 Enviar anuncio", announcementPrompt: "📢 Envía el texto del anuncio en el idioma seleccionado. Solo se enviará a usuarios que hayan elegido ese mismo idioma.\nEnvía /cancel para cancelar.",
    announcementLanguagePrompt: "🌐 Elige el idioma del anuncio:", announcementTooLong: "❌ El texto es demasiado largo. Máximo 3500 caracteres.",
    announcementTextRequired: "Envía el anuncio como texto. Envía /cancel para cancelar.", announcementCancelled: "✅ Anuncio cancelado.",
    announcementWorking: "⏳ Enviando el anuncio a los usuarios del idioma seleccionado…",
    announcementResult: "✅ Envío del anuncio finalizado.\n\n🌐 Idioma: {language}\n📨 Enviados: {success}\n❌ Fallidos: {failed}\n⏭ Omitidos: {skipped}"
  }
});


// Additional labels and messages for the compact, nested menu and advertisement workflow.
const EXTRA_TEXT = {
  fa: {
    menuOpen: "📋 باز کردن منو", menuHint: "برای نمایش گزینه‌ها دکمه «📋 باز کردن منو» را بزنید.",
    closeMenu: "⚫ بستن منو", backMain: "⚫ بازگشت به منوی اصلی",
    getMovie: "دریافت فیلم", submitMovie: "ارسال فیلم", changeLanguage: "تغییر زبان",
    otherFeatures: "سایر امکانات ربات", otherFeaturesTitle: "سایر امکانات ربات",
    favorites: "علاقه‌مندی‌ها", invite: "دعوت دوستان", requestMovie: "درخواست فیلم", advertise: "تبلیغ", help: "🆘 راهنما",
    adminGroupCommandsButton: "⚙️ تنظیم دستورات گروه", adminStickersButton: "🎨 تنظیم استیکرها", adminAdsButton: "📢 مدیریت تبلیغات", adminManageAdminsButton: "👑 مدیریت ادمین‌ها",
    adminMoviesButton: "🎬 فیلم‌ها", adminPendingButton: "📥 صف فیلم‌ها", adminUsersButton: "👥 کاربران", adminStatsButton: "📊 آمار", adminRequestsButton: "🔐 درخواست‌های ادمین", adminBackupButton: "💾 پشتیبان", adminHealthButton: "🏥 وضعیت سیستم", adminMovieRequestsButton: "📝 درخواست‌های فیلم", backButton: "🔙 بازگشت",
    movieViewsLabel: "بازدید", movieRatingLabel: "امتیاز", movieVotesLabel: "رأی", movieDefaultTitle: "فیلم",
    adminMovieEditPrompt: "✏️ متن جدیدی که باید زیر فیلم نمایش داده شود ارسال کن. برای لغو /cancel را بفرست.", adminMovieEditSaved: "✅ متن زیر فیلم با موفقیت ویرایش شد.", adminMovieEditTooLong: "❌ متن زیر فیلم باید حداکثر ۱۰۰۰ نویسه باشد.",
    welcome: "🎬 سلام {name} عزیز! به ربات فیلم خوش آمدی.",
    advertisePrompt: "📢 پیام تبلیغاتی خود را همین‌جا ارسال کنید. متن، عکس، ویدئو یا فایل قابل قبول است. پس از بررسی مدیر، در صورت تأیید برای کاربران ربات ارسال می‌شود. برای لغو /cancel را بفرستید.",
    advertiseReceived: "✅ تبلیغ شما برای بررسی مدیر ارسال شد. پس از تأیید، برای کاربران ربات منتشر می‌شود.",
    advertiseInvalid: "❌ لطفاً یک پیام متنی، عکس، ویدئو یا فایل برای تبلیغ ارسال کنید.",
    advertiseCancelled: "✅ ارسال تبلیغ لغو شد.", advertiseApproved: "✅ تبلیغ شما تأیید و برای کاربران ربات ارسال شد.", advertiseRejected: "❌ تبلیغ شما توسط مدیریت تأیید نشد.",
    adOwnerLabel: "🆔 شناسه تبلیغ‌دهنده: {id}",
    adminAdsTitle: "📢 مدیریت تبلیغات", adminAdsStats: "📊 آمار تبلیغات\n\n⏳ در انتظار: {pending}\n✅ تأییدشده: {approved}\n❌ ردشده: {rejected}\n🗑 حذف‌شده: {deleted}\n📨 مجموع ارسال موفق: {sent}\n⚠️ مجموع ارسال ناموفق: {failed}",
    adminAdsPending: "⏳ تبلیغات در انتظار", adminAdsAll: "📚 همه تبلیغات", adminAdsEmpty: "📭 تبلیغی در این بخش وجود ندارد.",
    adminAdApprove: "✅ تأیید و انتشار", adminAdReject: "❌ رد", adminAdEdit: "✏️ ویرایش", adminAdDelete: "🗑 حذف", adminAdResend: "🔄 ارسال مجدد", adminAdView: "👁 مشاهده",
    adminAdEditPrompt: "✏️ پیام جدید تبلیغ را ارسال کنید. پس از ویرایش، برای انتشار دوباره از دکمه «ارسال مجدد» استفاده کنید. برای لغو /cancel را بفرستید.",
    adminAdUpdated: "✅ محتوای تبلیغ ویرایش شد. برای انتشار نسخه جدید، «ارسال مجدد» را بزنید.", adminAdDeleted: "🗑 تبلیغ حذف شد.",
    adminAdWorking: "⏳ تبلیغ در حال ارسال است…", adminAdSent: "✅ ارسال تبلیغ تمام شد.\n📨 موفق: {success}\n❌ ناموفق: {failed}", adminAdNotFound: "❌ تبلیغ پیدا نشد.",
    adminAdminsTitle: "👑 مدیریت ادمین‌ها\n\nمالک اصلی قابل حذف نیست. برای حذف دسترسی یک ادمین، دکمه کنار نام او را بزنید.", adminAdminsEmpty: "📭 ادمین تأییدشده‌ای وجود ندارد.", adminRemoveAdmin: "🗑 حذف ادمین", adminAdminRemoved: "✅ دسترسی ادمین حذف شد.", adminOwnerOnly: "⛔ این بخش فقط برای مالک اصلی است."
  },
  en: {
    menuOpen: "📋 Open Menu", menuHint: "Tap «📋 Open Menu» to show the options.",
    closeMenu: "⚫ Close Menu", backMain: "⚫ Back to Main Menu",
         getMovie: "Get Movie", submitMovie: "Send Movie", changeLanguage: "Change Language",
    otherFeatures: "Other Features", otherFeaturesTitle: "Other Features",
    favorites: "Favorites", invite: "Invite Friends", requestMovie: "Request Movie", advertise: "Advertise", help: "🆘 Help",
    adminGroupCommandsButton: "⚙️ Group Commands", adminStickersButton: "🎨 Section Stickers", adminAdsButton: "📢 Advertisement Management", adminManageAdminsButton: "👑 Manage Admins",
    adminMoviesButton: "🎬 Movies", adminPendingButton: "📥 Pending queue", adminUsersButton: "👥 Users", adminStatsButton: "📊 Stats", adminRequestsButton: "🔐 Admin Requests", adminBackupButton: "💾 Backup", adminHealthButton: "🏥 Health", adminMovieRequestsButton: "📝 Movie Requests", backButton: "🔙 Back",
    movieViewsLabel: "Views", movieRatingLabel: "Rating", movieVotesLabel: "Votes", movieDefaultTitle: "Movie",
    adminMovieEditPrompt: "✏️ Send the new caption text for this movie. Send /cancel to cancel.", adminMovieEditSaved: "✅ Movie caption updated successfully.", adminMovieEditTooLong: "❌ The movie caption must be 1,000 characters or fewer.",
    welcome: "🎬 Hello {name}! Welcome to the movie bot.",
    advertisePrompt: "📢 Send your advertisement here. Text, photo, video or a file is accepted. It will be published to bot users if an admin approves it. Send /cancel to cancel.",
    advertiseReceived: "✅ Your advertisement was submitted for admin review. It will be published to bot users after approval.",
    advertiseInvalid: "❌ Please send an advertisement as text, photo, video or file.", advertiseCancelled: "✅ Advertisement submission cancelled.", advertiseApproved: "✅ Your advertisement was approved and sent to bot users.", advertiseRejected: "❌ Your advertisement was not approved by the admins.",
    adOwnerLabel: "🆔 Advertiser ID: {id}",
    adminAdsTitle: "📢 Advertisement Management", adminAdsStats: "📊 Advertisement statistics\n\n⏳ Pending: {pending}\n✅ Approved: {approved}\n❌ Rejected: {rejected}\n🗑 Deleted: {deleted}\n📨 Total successful deliveries: {sent}\n⚠️ Total failed deliveries: {failed}",
    adminAdsPending: "⏳ Pending Ads", adminAdsAll: "📚 All Ads", adminAdsEmpty: "📭 There are no ads in this section.",
    adminAdApprove: "✅ Approve & Publish", adminAdReject: "❌ Reject", adminAdEdit: "✏️ Edit", adminAdDelete: "🗑 Delete", adminAdResend: "🔄 Resend", adminAdView: "👁 View",
    adminAdEditPrompt: "✏️ Send the replacement advertisement message. After editing, use «Resend» to publish the new version. Send /cancel to cancel.",
    adminAdUpdated: "✅ Advertisement updated. Press «Resend» to publish the new version.", adminAdDeleted: "🗑 Advertisement deleted.",
    adminAdWorking: "⏳ Sending advertisement…", adminAdSent: "✅ Advertisement delivery finished.\n📨 Successful: {success}\n❌ Failed: {failed}", adminAdNotFound: "❌ Advertisement not found.",
    adminAdminsTitle: "👑 Admin Management\n\nThe owner cannot be removed. Use the button beside an admin to revoke their access.", adminAdminsEmpty: "📭 There are no approved admins.", adminRemoveAdmin: "🗑 Remove Admin", adminAdminRemoved: "✅ Admin access removed.", adminOwnerOnly: "⛔ This section is for the owner only."
  },
  ar: {
    menuOpen: "📋 فتح القائمة", menuHint: "اضغط «📋 فتح القائمة» لعرض الخيارات.", closeMenu: "⚫ إغلاق القائمة", backMain: "⚫ العودة إلى القائمة الرئيسية",
    getMovie: "الحصول على فيلم", submitMovie: "إرسال فيلم", changeLanguage: "تغيير اللغة", otherFeatures: "ميزات أخرى", otherFeaturesTitle: "ميزات أخرى",
    favorites: "المفضلة", invite: "دعوة الأصدقاء", requestMovie: "طلب فيلم", advertise: "إعلان", adminAdsButton: "📢 إدارة الإعلانات", adminManageAdminsButton: "👑 إدارة المشرفين",
    adminMoviesButton: "🎬 الأفلام", adminPendingButton: "📥 قيد المراجعة", adminUsersButton: "👥 المستخدمون", adminStatsButton: "📊 الإحصاءات", adminRequestsButton: "🔐 طلبات المشرفين", adminBackupButton: "💾 نسخة احتياطية", adminHealthButton: "🏥 حالة النظام", adminMovieRequestsButton: "📝 طلبات الأفلام", backButton: "🔙 رجوع",
    movieViewsLabel: "المشاهدات", movieRatingLabel: "التقييم", movieVotesLabel: "الأصوات", movieDefaultTitle: "فيلم",
    adminMovieEditPrompt: "✏️ أرسل النص الجديد الذي سيظهر أسفل الفيلم. للإلغاء أرسل /cancel.", adminMovieEditSaved: "✅ تم تعديل نص الفيلم بنجاح.", adminMovieEditTooLong: "❌ يجب ألا يتجاوز النص 1000 حرف.", adminRequestSent: "⏳ تم إرسال طلب الإدارة إلى المالك الرئيسي.", adminPending: "⏳ طلب الإدارة قيد المراجعة بالفعل.", alreadyAdmin: "✅ أنت مشرف بالفعل.", adminApproved: "👑 تمت الموافقة على طلب الإدارة.", adminRejected: "❌ تم رفض طلب الإدارة.", alreadyVoted: "⚠️ لقد صوّت من قبل.",
    welcome: "🎬 مرحباً {name}! أهلاً بك في بوت الأفلام.", advertisePrompt: "📢 أرسل إعلانك هنا. يُقبل النص أو الصورة أو الفيديو أو الملف. سينشر لمستخدمي البوت بعد موافقة المشرف. للإلغاء أرسل /cancel.",
    advertiseReceived: "✅ تم إرسال إعلانك للمراجعة. سينشر بعد الموافقة.", advertiseInvalid: "❌ أرسل إعلاناً كنص أو صورة أو فيديو أو ملف.", advertiseCancelled: "✅ تم إلغاء إرسال الإعلان.", advertiseApproved: "✅ تمت الموافقة على إعلانك وإرساله للمستخدمين.", advertiseRejected: "❌ لم تتم الموافقة على إعلانك.", adOwnerLabel: "🆔 معرّف المعلن: {id}",
    adminAdsTitle: "📢 إدارة الإعلانات", adminAdsStats: "📊 إحصائيات الإعلانات\n\n⏳ قيد الانتظار: {pending}\n✅ تمت الموافقة: {approved}\n❌ مرفوضة: {rejected}\n🗑 محذوفة: {deleted}\n📨 الإرسالات الناجحة: {sent}\n⚠️ الإرسالات الفاشلة: {failed}",
    adminAdsPending: "⏳ الإعلانات المعلقة", adminAdsAll: "📚 كل الإعلانات", adminAdsEmpty: "📭 لا توجد إعلانات في هذا القسم.", adminAdApprove: "✅ موافقة ونشر", adminAdReject: "❌ رفض", adminAdEdit: "✏️ تعديل", adminAdDelete: "🗑 حذف", adminAdResend: "🔄 إعادة الإرسال", adminAdView: "👁 عرض",
    adminAdEditPrompt: "✏️ أرسل رسالة الإعلان البديلة. بعد التعديل اضغط إعادة الإرسال لنشر النسخة الجديدة. للإلغاء أرسل /cancel.", adminAdUpdated: "✅ تم تعديل الإعلان. اضغط إعادة الإرسال لنشر النسخة الجديدة.", adminAdDeleted: "🗑 تم حذف الإعلان.", adminAdWorking: "⏳ جارٍ إرسال الإعلان…", adminAdSent: "✅ انتهى الإرسال.\n📨 ناجح: {success}\n❌ فاشل: {failed}", adminAdNotFound: "❌ لم يتم العثور على الإعلان.",
    adminAdminsTitle: "👑 إدارة المشرفين\n\nلا يمكن حذف المالك. استخدم الزر بجانب اسم المشرف لإلغاء صلاحياته.", adminAdminsEmpty: "📭 لا يوجد مشرفون معتمدون.", adminRemoveAdmin: "🗑 إزالة المشرف", adminAdminRemoved: "✅ تمت إزالة صلاحية المشرف.", adminOwnerOnly: "⛔ هذا القسم للمالك فقط."
  },
  tr: {
    menuOpen: "📋 Menüyü Aç", menuHint: "Seçenekleri görmek için «📋 Menüyü Aç» düğmesine bas.", closeMenu: "⚫ Menüyü Kapat", backMain: "⚫ Ana Menüye Dön",
    getMovie: "Film Al", submitMovie: "Film Gönder", changeLanguage: "Dili Değiştir", otherFeatures: "Diğer Özellikler", otherFeaturesTitle: "Diğer Özellikler",
    favorites: "Favoriler", invite: "Arkadaşlarını Davet Et", requestMovie: "Film İste", advertise: "Reklam", adminAdsButton: "📢 Reklamları Yönet", adminManageAdminsButton: "👑 Adminleri Yönet",
    adminMoviesButton: "🎬 Filmler", adminPendingButton: "📥 Bekleyenler", adminUsersButton: "👥 Kullanıcılar", adminStatsButton: "📊 İstatistikler", adminRequestsButton: "🔐 Yönetici İstekleri", adminBackupButton: "💾 Yedek", adminHealthButton: "🏥 Sistem Durumu", adminMovieRequestsButton: "📝 Film İstekleri", backButton: "🔙 Geri",
    movieViewsLabel: "Görüntüleme", movieRatingLabel: "Puan", movieVotesLabel: "Oy", movieDefaultTitle: "Film",
    adminMovieEditPrompt: "✏️ Filmin altında görünecek yeni açıklamayı gönder. İptal için /cancel gönder.", adminMovieEditSaved: "✅ Film açıklaması güncellendi.", adminMovieEditTooLong: "❌ Film açıklaması en fazla 1000 karakter  olmalı.", adminRequestSent: "⏳ Yönetici isteğin ana sahibine gönderildi.", adminPending: "⏳ Yönetici isteğin zaten inceleniyor.", alreadyAdmin: "✅ Zaten yöneticisin.", adminApproved: "👑 Yönetici isteğin onaylandı.", adminRejected: "❌ Yönetici isteğin reddedildi.", alreadyVoted: "⚠️ Zaten oy kullandın.",
    welcome: "🎬 Merhaba {name}! Film botuna hoş geldin.", advertisePrompt: "📢 Reklamını buraya gönder. Metin, fotoğraf, video veya dosya kabul edilir. Yönetici onaylarsa bot kullanıcılarına yayınlanır. İptal için /cancel gönder.",
    advertiseReceived: "✅ Reklamın yönetici incelemesine gönderildi. Onaylanırsa yayınlanacak.", advertiseInvalid: "❌ Lütfen reklamını metin, fotoğraf, video veya dosya olarak gönder.", advertiseCancelled: "✅ Reklam gönderimi iptal edildi.", advertiseApproved: "✅ Reklamın onaylandı ve bot kullanıcılarına gönderildi.", advertiseRejected: "❌ Reklamın yönetici tarafından onaylanmadı.", adOwnerLabel: "🆔 Reklamveren ID: {id}",
    adminAdsTitle: "📢 Reklam Yönetimi", adminAdsStats: "📊 Reklam istatistikleri\n\n⏳ Bekleyen: {pending}\n✅ Onaylanan: {approved}\n❌ Reddedilen: {rejected}\n🗑 Silinen: {deleted}\n📨 Başarılı gönderimler: {sent}\n⚠️ Başarısız gönderimler: {failed}",
    adminAdsPending: "⏳ Bekleyen Reklamlar", adminAdsAll: "📚 Tüm Reklamlar", adminAdsEmpty: "📭 Bu bölümde reklam yok.", adminAdApprove: "✅ Onayla ve Yayınla", adminAdReject: "❌ Reddet", adminAdEdit: "✏️ Düzenle", adminAdDelete: "🗑 Sil", adminAdResend: "🔄 Yeniden Gönder", adminAdView: "👁 Görüntüle",
    adminAdEditPrompt: "✏️ Yeni reklam mesajını gönder. Düzenledikten sonra yayınlamak için Yeniden Gönder'e bas. İptal için /cancel gönder.", adminAdUpdated: "✅ Reklam düzenlendi. Yeni sürümü yayınlamak için Yeniden Gönder'e bas.", adminAdDeleted: "🗑 Reklam silindi.", adminAdWorking: "⏳ Reklam gönderiliyor…", adminAdSent: "✅ Reklam gönderimi tamamlandı.\n📨 Başarılı: {success}\n❌ Başarısız: {failed}", adminAdNotFound: "❌ Reklam bulunamadı.",
    adminAdminsTitle: "👑 Admin Yönetimi\n\nSahip kaldırılamaz. Yetkisini kaldırmak için adminin yanındaki düğmeye bas.", adminAdminsEmpty: "📭 Onaylanmış admin yok.", adminRemoveAdmin: "🗑 Admini Kaldır", adminAdminRemoved: "✅ Admin yetkisi kaldırıldı.", adminOwnerOnly: "⛔ Bu bölüm yalnızca sahibine açıktır."
  },
  ru: {
    menuOpen: "📋 Открыть меню", menuHint: "Нажмите «📋 Открыть меню», чтобы увидеть варианты.", closeMenu: "⚫ Закрыть меню", backMain: "⚫ В главное меню",
    getMovie: "Получить фильм", submitMovie: "Отправить фильм", changeLanguage: "Изменить язык", otherFeatures: "Другие функции", otherFeaturesTitle: "Другие функции",
    favorites: "Избранное", invite: "Пригласить друзей", requestMovie: "Запросить фильм", advertise: "Реклама", adminAdsButton: "📢 Управление рекламой", adminManageAdminsButton: "👑 Управление админами",
    adminMoviesButton: "🎬 Фильмы", adminPendingButton: "📥 Ожидают", adminUsersButton: "👥 Пользователи", adminStatsButton: "📊 Статистика", adminRequestsButton: "🔐 Запросы админов", adminBackupButton: "💾 Резервная копия", adminHealthButton: "🏥 Состояние", adminMovieRequestsButton: "📝 Запросы фильмов", backButton: "🔙 Назад",
    movieViewsLabel: "Просмотры", movieRatingLabel: "Оценка", movieVotesLabel: "Голоса", movieDefaultTitle: "Фильм",
    adminMovieEditPrompt: "✏️ Отправьте новый текст подписи под фильмом. Для отмены отправьте /cancel.", adminMovieEditSaved: "✅ Подпись фильма обновлена.", adminMovieEditTooLong: "❌ Подпись фильма должна содержать не более 1000 символов.", adminRequestSent: "⏳ Запрос администратора отправлен владельцу.", adminPending: "⏳ Ваш запрос администратора уже рассматривается.", alreadyAdmin: "✅ Вы уже администратор.", adminApproved: "👑 Ваш запрос администратора одобрен.", adminRejected: "❌ Ваш запрос администратора отклонён.", alreadyVoted: "⚠️ Вы уже голосовали.",
    welcome: "🎬 Здравствуйте, {name}! Добро пожаловать в кинобот.", advertisePrompt: "📢 Отправьте сюда рекламу. Можно отправить текст, фото, видео или файл. После одобрения администратором реклама будет опубликована для пользователей бота. Для отмены отправьте /cancel.",
    advertiseReceived: "✅ Реклама отправлена на проверку. После одобрения она будет опубликована.", advertiseInvalid: "❌ Отправьте рекламу текстом, фото, видео или файлом.", advertiseCancelled: "✅ Отправка рекламы отменена.", advertiseApproved: "✅ Ваша реклама одобрена и отправлена пользователям бота.", advertiseRejected: "❌ Ваша реклама не была одобрена.", adOwnerLabel: "🆔 ID рекламодателя: {id}",
    adminAdsTitle: "📢 Управление рекламой", adminAdsStats: "📊 Статистика рекламы\n\n⏳ Ожидают: {pending}\n✅ Одобрено: {approved}\n❌ Отклонено: {rejected}\n🗑 Удалено: {deleted}\n📨 Успешные отправки: {sent}\n⚠️ Неудачные отправки: {failed}",
    adminAdsPending: "⏳ Ожидающая реклама", adminAdsAll: "📚 Вся реклама", adminAdsEmpty: "📭 В этом разделе нет рекламы.", adminAdApprove: "✅ Одобрить и опубликовать", adminAdReject: "❌ Отклонить", adminAdEdit: "✏️ Изменить", adminAdDelete: "🗑 Удалить", adminAdResend: "🔄 Отправить снова", adminAdView: "👁 Просмотр",
    adminAdEditPrompt: "✏️ Отправьте новое рекламное сообщение. После изменения нажмите «Отправить снова», чтобы опубликовать новую версию. Для отмены отправьте /cancel.", adminAdUpdated: "✅ Реклама изменена. Нажмите «Отправить снова», чтобы опубликовать новую версию.", adminAdDeleted: "🗑 Реклама удалена.", adminAdWorking: "⏳ Отправка рекламы…", adminAdSent: "✅ Отправка завершена.\n📨 Успешно: {success}\n❌ Ошибки: {failed}", adminAdNotFound: "❌ Реклама не найдена.",
    adminAdminsTitle: "👑 Управление администраторами\n\nВладельца удалить нельзя. Нажмите кнопку рядом с администратором, чтобы отозвать доступ.", adminAdminsEmpty: "📭 Нет одобренных администраторов.", adminRemoveAdmin: "🗑 Удалить администратора", adminAdminRemoved: "✅ Доступ администратора удалён.", adminOwnerOnly: "⛔ Этот раздел доступен только владельцу."
  },
  es: {
    menuOpen: "📋 Abrir menú", menuHint: "Pulsa «📋 Abrir menú» para ver las opciones.", closeMenu: "⚫ Cerrar menú", backMain: "⚫ Volver al menú principal",
    getMovie: "Obtener película", submitMovie: "Enviar película", changeLanguage: "Cambiar idioma", otherFeatures: "Otras funciones", otherFeaturesTitle: "Otras funciones",
    favorites: "Favoritos", invite: "Invitar amigos", requestMovie: "Solicitar película", advertise: "Anunciar", adminAdsButton: "📢 Gestionar anuncios", adminManageAdminsButton: "👑 Gestionar administradores",
    adminMoviesButton: "🎬 Películas", adminPendingButton: "📥 Pendientes", adminUsersButton: "👥 Usuarios", adminStatsButton: "📊 Estadísticas", adminRequestsButton: "🔐 Solicitudes de admin", adminBackupButton: "💾 Copia de seguridad", adminHealthButton: "🏥 Estado del sistema", adminMovieRequestsButton: "📝 Solicitudes de películas", backButton: "🔙 Volver",
    movieViewsLabel: "Vistas", movieRatingLabel: "Valoración", movieVotesLabel: "Votos", movieDefaultTitle: "Película",
    adminMovieEditPrompt: "✏️ Envía el nuevo texto que aparecerá debajo de la película. Envía /cancel para cancelar.", adminMovieEditSaved: "✅ Texto de la película actualizado.", adminMovieEditTooLong: "❌ El texto de la película debe tener 1000 caracteres o menos.", adminRequestSent: "⏳ Tu solicitud de administrador se envió al propietario.", adminPending: "⏳ Tu solicitud de administrador ya está pendiente.", alreadyAdmin: "✅ Ya eres administrador.", adminApproved: "👑 Tu solicitud de administrador fue aprobada.", adminRejected: "❌ Tu solicitud de administrador fue rechazada.", alreadyVoted: "⚠️ Ya has votado.",
    welcome: "🎬 ¡Hola {name}! Bienvenido al bot de películas.", advertisePrompt: "📢 Envía aquí tu anuncio. Se acepta texto, foto, vídeo o archivo. Si un administrador lo aprueba, se publicará a los usuarios del bot. Envía /cancel para cancelar.",
    advertiseReceived: "✅ Tu anuncio se envió para revisión. Se publicará cuando sea aprobado.", advertiseInvalid: "❌ Envía un anuncio como texto, foto, vídeo o archivo.", advertiseCancelled: "✅ Envío del anuncio cancelado.", advertiseApproved: "✅ Tu anuncio fue aprobado y enviado a los usuarios del bot.", advertiseRejected: "❌ Tu anuncio no fue aprobado por la administración.", adOwnerLabel: "🆔 ID del anunciante: {id}",
    adminAdsTitle: "📢 Gestión de anuncios", adminAdsStats: "📊 Estadísticas de anuncios\n\n⏳ Pendientes: {pending}\n✅ Aprobados: {approved}\n❌ Rechazados: {rejected}\n🗑 Eliminados: {deleted}\n📨 Envíos correctos: {sent}\n⚠️ Envíos fallidos: {failed}",
    adminAdsPending: "⏳ Anuncios pendientes", adminAdsAll: "📚 Todos los anuncios", adminAdsEmpty: "📭 No hay anuncios en esta sección.", adminAdApprove: "✅ Aprobar y publicar", adminAdReject: "❌ Rechazar", adminAdEdit: "✏️ Editar", adminAdDelete: "🗑 Eliminar", adminAdResend: "🔄 Reenviar", adminAdView: "👁 Ver",
    adminAdEditPrompt: "✏️ Envía el nuevo mensaje del anuncio. Después de editarlo, pulsa «Reenviar» para publicar la nueva versión. Envía /cancel para cancelar.", adminAdUpdated: "✅ Anuncio editado. Pulsa «Reenviar» para publicar la nueva versión.", adminAdDeleted: "🗑 Anuncio eliminado.", adminAdWorking: "⏳ Enviando anuncio…", adminAdSent: "✅ Envío finalizado.\n📨 Correctos: {success}\n❌ Fallidos: {failed}", adminAdNotFound: "❌ No se encontró el anuncio.",
    adminAdminsTitle: "👑 Gestión de administradores\n\nEl propietario no se puede eliminar. Usa el botón junto al administrador para quitar su acceso.", adminAdminsEmpty: "📭 No hay administradores aprobados.", adminRemoveAdmin: "🗑 Eliminar administrador", adminAdminRemoved: "✅ Se eliminó el acceso de administrador.", adminOwnerOnly: "⛔ Esta sección es solo para el propietario."
  }
};
for (const [language, values] of Object.entries(EXTRA_TEXT)) Object.assign(TEXT[language], values);

// The original six dictionaries remain unchanged. The additional 18 languages
// localize the main menus and common user actions; less common/legacy admin copy
// falls back to English so no feature key becomes undefined.
const NEW_LANGUAGE_TEXT = {
  fr: {
    menuOpen:"📋 Ouvrir le menu", menuHint:"Appuyez sur « Ouvrir le menu » pour voir les options.", menuTitle:"📋 Menu principal", closeMenu:"✖ Fermer", backMain:"🔙 Menu principal",
    getMovie:"🎬 Recevoir un film", submitMovie:"📤 Envoyer un film", requestMovie:"📝 Demander un film", favorites:"❤️ Favoris", invite:"👥 Inviter des amis", changeLanguage:"🌐 Langue", admin:"👑 Administration", otherFeatures:"Autres fonctions", otherFeaturesTitle:"Autres fonctions", advertise:"📢 Publicité",
    welcome:"🎬 Bonjour {name} ! Bienvenue sur le bot de films.", sendPrompt:"📤 Envoyez votre film ici. Il sera vérifié avant sa publication.", movieReceived:"✅ Votre film a été reçu et envoyé pour vérification.", requestPrompt:"📝 Envoyez le titre du film souhaité.", requestSaved:"✅ Votre demande a été enregistrée.", movieEmpty:"📭 Aucun film n’est disponible pour le moment.", favoritesEmpty:"❤️ Votre liste de favoris est vide.", languageSaved:"✅ Langue enregistrée.", joinText:"🔒 Rejoignez d’abord notre chaîne pour utiliser le bot.", join:"📢 Rejoindre la chaîne", check:"✅ Vérifier l’adhésion", notMember:"❌ Vous n’avez pas encore rejoint la chaîne.", backButton:"🔙 Retour"
  },
  de: {
    menuOpen:"📋 Menü öffnen", menuHint:"Tippe auf „Menü öffnen“, um die Optionen zu sehen.", menuTitle:"📋 Hauptmenü", closeMenu:"✖ Schließen", backMain:"🔙 Hauptmenü",
    getMovie:"🎬 Film erhalten", submitMovie:"📤 Film senden", requestMovie:"📝 Film anfragen", favorites:"❤️ Favoriten", invite:"👥 Freunde einladen", changeLanguage:"🌐 Sprache", admin:"👑 Verwaltung", otherFeatures:"Weitere Funktionen", otherFeaturesTitle:"Weitere Funktionen", advertise:"📢 Werbung",
    welcome:"🎬 Hallo {name}! Willkommen beim Film-Bot.", sendPrompt:"📤 Sende deinen Film hier. Vor der Veröffentlichung wird er geprüft.", movieReceived:"✅ Dein Film wurde empfangen und zur Prüfung gesendet.", requestPrompt:"📝 Sende den Namen des gewünschten Films.", requestSaved:"✅ Deine Filmanfrage wurde gespeichert.", movieEmpty:"📭 Zurzeit sind keine Filme verfügbar.", favoritesEmpty:"❤️ Deine Favoritenliste ist leer.", languageSaved:"✅ Sprache gespeichert.", joinText:"🔒 Bitte tritt zuerst unserem Kanal bei, um den Bot zu verwenden.", join:"📢 Kanal beitreten", check:"✅ Mitgliedschaft prüfen", notMember:"❌ Du bist dem Kanal noch nicht beigetreten.", backButton:"🔙 Zurück"
  },
  nl: {
    menuOpen:"📋 Menu openen", menuHint:"Tik op ‘Menu openen’ om de opties te zien.", menuTitle:"📋 Hoofdmenu", closeMenu:"✖ Sluiten", backMain:"🔙 Hoofdmenu",
    getMovie:"🎬 Film ontvangen", submitMovie:"📤 Film sturen", requestMovie:"📝 Film aanvragen", favorites:"❤️ Favorieten", invite:"👥 Vrienden uitnodigen", changeLanguage:"🌐 Taal", admin:"👑 Beheer", otherFeatures:"Meer functies", otherFeaturesTitle:"Meer functies", advertise:"📢 Advertentie",
    welcome:"🎬 Hallo {name}! Welkom bij de filmbot.", sendPrompt:"📤 Stuur je film hier. Deze wordt gecontroleerd voordat hij wordt gepubliceerd.", movieReceived:"✅ Je film is ontvangen en ter controle doorgestuurd.", requestPrompt:"📝 Stuur de titel van de gewenste film.", requestSaved:"✅ Je filmaanvraag is opgeslagen.", movieEmpty:"📭 Er zijn momenteel geen films beschikbaar.", favoritesEmpty:"❤️ Je favorietenlijst is leeg.", languageSaved:"✅ Taal opgeslagen.", joinText:"🔒 Word eerst lid van ons kanaal om de bot te gebruiken.", join:"📢 Lid worden van kanaal", check:"✅ Lidmaatschap controleren", notMember:"❌ Je bent nog geen lid van het kanaal.", backButton:"🔙 Terug"
  },
  zh: {
    menuOpen:"📋 打开菜单", menuHint:"点击“打开菜单”查看功能。", menuTitle:"📋 主菜单", closeMenu:"✖ 关闭", backMain:"🔙 返回主菜单",
    getMovie:"🎬 获取电影", submitMovie:"📤 提交电影", requestMovie:"📝 请求电影", favorites:"❤️ 收藏", invite:"👥 邀请朋友", changeLanguage:"🌐 语言", admin:"👑 管理", otherFeatures:"更多功能", otherFeaturesTitle:"更多功能", advertise:"📢 广告",
    welcome:"🎬 你好，{name}！欢迎使用电影机器人。", sendPrompt:"📤 请在这里发送电影。发布前将进行审核。", movieReceived:"✅ 已收到你的电影并提交审核。", requestPrompt:"📝 请发送你想要的电影名称。", requestSaved:"✅ 电影请求已保存。", movieEmpty:"📭 目前没有可用电影。", favoritesEmpty:"❤️ 收藏列表为空。", languageSaved:"✅ 语言已保存。", joinText:"🔒 请先加入我们的频道，然后使用机器人。", join:"📢 加入频道", check:"✅ 检查加入状态", notMember:"❌ 你尚未加入频道。", backButton:"🔙 返回"
  },
  ko: {
    menuOpen:"📋 메뉴 열기", menuHint:"옵션을 보려면 ‘메뉴 열기’를 누르세요.", menuTitle:"📋 메인 메뉴", closeMenu:"✖ 닫기", backMain:"🔙 메인 메뉴",
    getMovie:"🎬 영화 받기", submitMovie:"📤 영화 보내기", requestMovie:"📝 영화 요청", favorites:"❤️ 즐겨찾기", invite:"👥 친구 초대", changeLanguage:"🌐 언어", admin:"👑 관리", otherFeatures:"기타 기능", otherFeaturesTitle:"기타 기능", advertise:"📢 광고",
    welcome:"🎬 {name}님, 영화 봇에 오신 것을 환영합니다.", sendPrompt:"📤 여기에 영화를 보내세요. 게시 전에 검토됩니다.", movieReceived:"✅ 영화가 접수되어 검토 대기열로 전송되었습니다.", requestPrompt:"📝 원하는 영화 제목을 보내세요.", requestSaved:"✅ 영화 요청이 저장되었습니다.", movieEmpty:"📭 현재 이용 가능한 영화가 없습니다.", favoritesEmpty:"❤️ 즐겨찾기 목록이 비어 있습니다.", languageSaved:"✅ 언어가 저장되었습니다.", joinText:"🔒 봇을 이용하려면 먼저 채널에 가입하세요.", join:"📢 채널 가입", check:"✅ 가입 확인", notMember:"❌ 아직 채널에 가입하지 않았습니다.", backButton:"🔙 뒤로"
  },
  ja: {
    menuOpen:"📋 メニューを開く", menuHint:"「メニューを開く」を押して選択肢を表示してください。", menuTitle:"📋 メインメニュー", closeMenu:"✖ 閉じる", backMain:"🔙 メインメニューに戻る",
    getMovie:"🎬 映画を受け取る", submitMovie:"📤 映画を送信", requestMovie:"📝 映画をリクエスト", favorites:"❤️ お気に入り", invite:"👥 友達を招待", changeLanguage:"🌐 言語", admin:"👑 管理", otherFeatures:"その他の機能", otherFeaturesTitle:"その他の機能", advertise:"📢 広告",
    welcome:"🎬 {name}さん、映画ボットへようこそ。", sendPrompt:"📤 ここに映画を送信してください。公開前に確認します。", movieReceived:"✅ 映画を受け取り、確認に送信しました。", requestPrompt:"📝 希望する映画のタイトルを送信してください。", requestSaved:"✅ 映画のリクエストを保存しました。", movieEmpty:"📭 現在、利用できる映画はありません。", favoritesEmpty:"❤️ お気に入りはまだありません。", languageSaved:"✅ 言語を保存しました。", joinText:"🔒 ボットを使う前にチャンネルへ参加してください。", join:"📢 チャンネルに参加", check:"✅ 参加状況を確認", notMember:"❌ まだチャンネルに参加していません。", backButton:"🔙 戻る"
  },
  hi: {
    menuOpen:"📋 मेनू खोलें", menuHint:"विकल्प देखने के लिए ‘मेनू खोलें’ दबाएँ।", menuTitle:"📋 मुख्य मेनू", closeMenu:"✖ बंद करें", backMain:"🔙 मुख्य मेनू",
    getMovie:"🎬 फ़िल्म प्राप्त करें", submitMovie:"📤 फ़िल्म भेजें", requestMovie:"📝 फ़िल्म का अनुरोध", favorites:"❤️ पसंदीदा", invite:"👥 मित्रों को आमंत्रित करें", changeLanguage:"🌐 भाषा", admin:"👑 प्रबंधन", otherFeatures:"अन्य सुविधाएँ", otherFeaturesTitle:"अन्य सुविधाएँ", advertise:"📢 विज्ञापन",
    welcome:"🎬 नमस्ते {name}! फ़िल्म बॉट में आपका स्वागत है।", sendPrompt:"📤 अपनी फ़िल्म यहाँ भेजें। प्रकाशित होने से पहले इसकी जाँच होगी।", movieReceived:"✅ आपकी फ़िल्म मिल गई है और समीक्षा के लिए भेज दी गई है।", requestPrompt:"📝 इच्छित फ़िल्म का नाम भेजें।", requestSaved:"✅ फ़िल्म अनुरोध सहेज लिया गया।", movieEmpty:"📭 अभी कोई फ़िल्म उपलब्ध नहीं है।", favoritesEmpty:"❤️ आपकी पसंदीदा सूची खाली है।", languageSaved:"✅ भाषा सहेज ली गई।", joinText:"🔒 बॉट इस्तेमाल करने से पहले हमारे चैनल से जुड़ें।", join:"📢 चैनल से जुड़ें", check:"✅ सदस्यता जाँचें", notMember:"❌ आप अभी चैनल के सदस्य नहीं हैं।", backButton:"🔙 वापस"
  },
  ur: {
    menuOpen:"📋 مینو کھولیں", menuHint:"اختیارات دیکھنے کے لیے مینو کھولیں دبائیں۔", menuTitle:"📋 مرکزی مینو", closeMenu:"✖ بند کریں", backMain:"🔙 مرکزی مینو",
    getMovie:"🎬 فلم حاصل کریں", submitMovie:"📤 فلم بھیجیں", requestMovie:"📝 فلم کی درخواست", favorites:"❤️ پسندیدہ", invite:"👥 دوستوں کو مدعو کریں", changeLanguage:"🌐 زبان", admin:"👑 انتظام", otherFeatures:"مزید سہولیات", otherFeaturesTitle:"مزید سہولیات", advertise:"📢 اشتہار",
    welcome:"🎬 {name}! فلم بوٹ میں خوش آمدید۔", sendPrompt:"📤 اپنی فلم یہاں بھیجیں۔ شائع ہونے سے پہلے اس کا جائزہ لیا جائے گا۔", movieReceived:"✅ آپ کی فلم موصول ہو گئی اور جائزے کے لیے بھیج دی گئی ہے۔", requestPrompt:"📝 مطلوبہ فلم کا نام بھیجیں۔", requestSaved:"✅ فلم کی درخواست محفوظ ہو گئی۔", movieEmpty:"📭 فی الحال کوئی فلم دستیاب نہیں۔", favoritesEmpty:"❤️ آپ کی پسندیدہ فہرست خالی ہے۔", languageSaved:"✅ زبان محفوظ ہو گئی۔", joinText:"🔒 بوٹ استعمال کرنے سے پہلے ہمارے چینل میں شامل ہوں۔", join:"📢 چینل میں شامل ہوں", check:"✅ رکنیت چیک کریں", notMember:"❌ آپ ابھی چینل کے رکن نہیں ہیں۔", backButton:"🔙 واپس"
  },
  id: {
    menuOpen:"📋 Buka Menu", menuHint:"Ketuk ‘Buka Menu’ untuk melihat pilihan.", menuTitle:"📋 Menu Utama", closeMenu:"✖ Tutup", backMain:"🔙 Menu Utama",
    getMovie:"🎬 Dapatkan Film", submitMovie:"📤 Kirim Film", requestMovie:"📝 Minta Film", favorites:"❤️ Favorit", invite:"👥 Undang Teman", changeLanguage:"🌐 Bahasa", admin:"👑 Admin", otherFeatures:"Fitur Lainnya", otherFeaturesTitle:"Fitur Lainnya", advertise:"📢 Iklan",
    welcome:"🎬 Halo {name}! Selamat datang di bot film.", sendPrompt:"📤 Kirim film Anda di sini. Film akan ditinjau sebelum dipublikasikan.", movieReceived:"✅ Film Anda telah diterima dan dikirim untuk ditinjau.", requestPrompt:"📝 Kirim judul film yang Anda inginkan.", requestSaved:"✅ Permintaan film tersimpan.", movieEmpty:"📭 Belum ada film yang tersedia.", favoritesEmpty:"❤️ Daftar favorit Anda masih kosong.", languageSaved:"✅ Bahasa tersimpan.", joinText:"🔒 Bergabunglah dengan kanal kami terlebih dahulu untuk menggunakan bot.", join:"📢 Gabung Kanal", check:"✅ Periksa Keanggotaan", notMember:"❌ Anda belum bergabung dengan kanal.", backButton:"🔙 Kembali"
  },
  pt: {
    menuOpen:"📋 Abrir menu", menuHint:"Toque em ‘Abrir menu’ para ver as opções.", menuTitle:"📋 Menu principal", closeMenu:"✖ Fechar", backMain:"🔙 Menu principal",
    getMovie:"🎬 Receber filme", submitMovie:"📤 Enviar filme", requestMovie:"📝 Pedir filme", favorites:"❤️ Favoritos", invite:"👥 Convidar amigos", changeLanguage:"🌐 Idioma", admin:"👑 Administração", otherFeatures:"Outros recursos", otherFeaturesTitle:"Outros recursos", advertise:"📢 Anúncio",
    welcome:"🎬 Olá, {name}! Bem-vindo ao bot de filmes.", sendPrompt:"📤 Envie seu filme aqui. Ele será analisado antes da publicação.", movieReceived:"✅ Seu filme foi recebido e enviado para análise.", requestPrompt:"📝 Envie o nome do filme desejado.", requestSaved:"✅ Pedido de filme salvo.", movieEmpty:"📭 Nenhum filme disponível no momento.", favoritesEmpty:"❤️ Sua lista de favoritos está vazia.", languageSaved:"✅ Idioma salvo.", joinText:"🔒 Entre primeiro no nosso canal para usar o bot.", join:"📢 Entrar no canal", check:"✅ Verificar inscrição", notMember:"❌ Você ainda não entrou no canal.", backButton:"🔙 Voltar"
  },
  it: {
    menuOpen:"📋 Apri menu", menuHint:"Tocca ‘Apri menu’ per vedere le opzioni.", menuTitle:"📋 Menu principale", closeMenu:"✖ Chiudi", backMain:"🔙 Menu principale",
    getMovie:"🎬 Ricevi un film", submitMovie:"📤 Invia un film", requestMovie:"📝 Richiedi un film", favorites:"❤️ Preferiti", invite:"👥 Invita amici", changeLanguage:"🌐 Lingua", admin:"👑 Gestione", otherFeatures:"Altre funzioni", otherFeaturesTitle:"Altre funzioni", advertise:"📢 Pubblicità",
    welcome:"🎬 Ciao {name}! Benvenuto nel bot dei film.", sendPrompt:"📤 Invia qui il tuo film. Sarà controllato prima della pubblicazione.", movieReceived:"✅ Il tuo film è stato ricevuto e inviato per la revisione.", requestPrompt:"📝 Invia il titolo del film desiderato.", requestSaved:"✅ Richiesta del film salvata.", movieEmpty:"📭 Al momento non ci sono film disponibili.", favoritesEmpty:"❤️ La tua lista dei preferiti è vuota.", languageSaved:"✅ Lingua salvata.", joinText:"🔒 Unisciti prima al nostro canale per usare il bot.", join:"📢 Unisciti al canale", check:"✅ Verifica iscrizione", notMember:"❌ Non hai ancora aderito al canale.", backButton:"🔙 Indietro"
  },
  sw: {
    menuOpen:"📋 Fungua menyu", menuHint:"Bonyeza ‘Fungua menyu’ kuona chaguo.", menuTitle:"📋 Menyu kuu", closeMenu:"✖ Funga", backMain:"🔙 Menyu kuu",
    getMovie:"🎬 Pokea filamu", submitMovie:"📤 Tuma filamu", requestMovie:"📝 Omba filamu", favorites:"❤️ Vipendwa", invite:"👥 Alika marafiki", changeLanguage:"🌐 Lugha", admin:"👑 Usimamizi", otherFeatures:"Vipengele vingine", otherFeaturesTitle:"Vipengele vingine", advertise:"📢 Tangazo",
    welcome:"🎬 Habari {name}! Karibu kwenye roboti ya filamu.", sendPrompt:"📤 Tuma filamu yako hapa. Itakaguliwa kabla ya kuchapishwa.", movieReceived:"✅ Filamu yako imepokelewa na kutumwa ikaguliwe.", requestPrompt:"📝 Tuma jina la filamu unayotaka.", requestSaved:"✅ Ombi la filamu limehifadhiwa.", movieEmpty:"📭 Hakuna filamu zinazopatikana kwa sasa.", favoritesEmpty:"❤️ Orodha yako ya vipendwa haina kitu.", languageSaved:"✅ Lugha imehifadhiwa.", joinText:"🔒 Jiunge na chaneli yetu kwanza ili kutumia roboti.", join:"📢 Jiunge na chaneli", check:"✅ Angalia uanachama", notMember:"❌ Bado hujajiunga na chaneli.", backButton:"🔙 Rudi"
  },
  am: {
    menuOpen:"📋 ምናሌ ክፈት", menuHint:"አማራጮችን ለማየት ምናሌ ክፈትን ይጫኑ።", menuTitle:"📋 ዋና ምናሌ", closeMenu:"✖ ዝጋ", backMain:"🔙 ዋና ምናሌ",
    getMovie:"🎬 ፊልም ተቀበል", submitMovie:"📤 ፊልም ላክ", requestMovie:"📝 ፊልም ጠይቅ", favorites:"❤️ ተወዳጆች", invite:"👥 ጓደኞችን ጋብዝ", changeLanguage:"🌐 ቋንቋ", admin:"👑 አስተዳደር", otherFeatures:"ተጨማሪ ባህሪያት", otherFeaturesTitle:"ተጨማሪ ባህሪያት", advertise:"📢 ማስታወቂያ",
    welcome:"🎬 ሰላም {name}! ወደ ፊልም ቦቱ እንኳን በደህና መጡ።", sendPrompt:"📤 ፊልምዎን እዚህ ይላኩ። ከመታተሙ በፊት ይመረመራል።", movieReceived:"✅ ፊልምዎ ተቀብሏል እና ለግምገማ ተልኳል።", requestPrompt:"📝 የሚፈልጉትን ፊልም ስም ይላኩ።", requestSaved:"✅ የፊልም ጥያቄዎ ተመዝግቧል።", movieEmpty:"📭 በአሁኑ ጊዜ ፊልም የለም።", favoritesEmpty:"❤️ የተወዳጆች ዝርዝርዎ ባዶ ነው።", languageSaved:"✅ ቋንቋው ተቀምጧል።", joinText:"🔒 ቦቱን ለመጠቀም መጀመሪያ ወደ ቻናላችን ይቀላቀሉ።", join:"📢 ቻናሉን ይቀላቀሉ", check:"✅ አባልነትን ያረጋግጡ", notMember:"❌ ገና ወደ ቻናሉ አልተቀላቀሉም።", backButton:"🔙 ተመለስ"
  },
  af: {
    menuOpen:"📋 Maak spyskaart oop", menuHint:"Tik op ‘Maak spyskaart oop’ om die opsies te sien.", menuTitle:"📋 Hoofkieslys", closeMenu:"✖ Maak toe", backMain:"🔙 Hoofkieslys",
    getMovie:"🎬 Kry film", submitMovie:"📤 Stuur film", requestMovie:"📝 Versoek film", favorites:"❤️ Gunstelinge", invite:"👥 Nooi vriende", changeLanguage:"🌐 Taal", admin:"👑 Bestuur", otherFeatures:"Ander funksies", otherFeaturesTitle:"Ander funksies", advertise:"📢 Advertensie",
    welcome:"🎬 Hallo {name}! Welkom by die filmbot.", sendPrompt:"📤 Stuur jou film hier. Dit sal nagegaan word voordat dit gepubliseer word.", movieReceived:"✅ Jou film is ontvang en vir hersiening gestuur.", requestPrompt:"📝 Stuur die naam van die film wat jy soek.", requestSaved:"✅ Jou filmversoek is gestoor.", movieEmpty:"📭 Geen films is tans beskikbaar nie.", favoritesEmpty:"❤️ Jou gunstelinglys is leeg.", languageSaved:"✅ Taal gestoor.", joinText:"🔒 Sluit eers by ons kanaal aan om die bot te gebruik.", join:"📢 Sluit by kanaal aan", check:"✅ Kontroleer lidmaatskap", notMember:"❌ Jy is nog nie by die kanaal aangesluit nie.", backButton:"🔙 Terug"
  },
  he: {
    menuOpen:"📋 פתח תפריט", menuHint:"לחצו על ‘פתח תפריט’ כדי לראות את האפשרויות.", menuTitle:"📋 תפריט ראשי", closeMenu:"✖ סגור", backMain:"🔙 תפריט ראשי",
    getMovie:"🎬 קבלת סרט", submitMovie:"📤 שליחת סרט", requestMovie:"📝 בקשת סרט", favorites:"❤️ מועדפים", invite:"👥 הזמנת חברים", changeLanguage:"🌐 שפה", admin:"👑 ניהול", otherFeatures:"אפשרויות נוספות", otherFeaturesTitle:"אפשרויות נוספות", advertise:"📢 פרסום",
    welcome:"🎬 שלום {name}! ברוכים הבאים לבוט הסרטים.", sendPrompt:"📤 שלחו כאן את הסרט. הוא ייבדק לפני הפרסום.", movieReceived:"✅ הסרט התקבל ונשלח לבדיקה.", requestPrompt:"📝 שלחו את שם הסרט המבוקש.", requestSaved:"✅ בקשת הסרט נשמרה.", movieEmpty:"📭 כרגע אין סרטים זמינים.", favoritesEmpty:"❤️ רשימת המועדפים ריקה.", languageSaved:"✅ השפה נשמרה.", joinText:"🔒 הצטרפו תחילה לערוץ שלנו כדי להשתמש בבוט.", join:"📢 הצטרפות לערוץ", check:"✅ בדיקת חברות", notMember:"❌ עדיין לא הצטרפתם לערוץ.", backButton:"🔙 חזרה"
  },
  uk: {
    menuOpen:"📋 Відкрити меню", menuHint:"Натисніть «Відкрити меню», щоб побачити параметри.", menuTitle:"📋 Головне меню", closeMenu:"✖ Закрити", backMain:"🔙 Головне меню",
    getMovie:"🎬 Отримати фільм", submitMovie:"📤 Надіслати фільм", requestMovie:"📝 Замовити фільм", favorites:"❤️ Обране", invite:"👥 Запросити друзів", changeLanguage:"🌐 Мова", admin:"👑 Керування", otherFeatures:"Інші функції", otherFeaturesTitle:"Інші функції", advertise:"📢 Реклама",
    welcome:"🎬 Вітаємо, {name}! Ласкаво просимо до кінобота.", sendPrompt:"📤 Надішліть сюди фільм. Перед публікацією його буде перевірено.", movieReceived:"✅ Фільм отримано та надіслано на перевірку.", requestPrompt:"📝 Надішліть назву бажаного фільму.", requestSaved:"✅ Запит на фільм збережено.", movieEmpty:"📭 Наразі немає доступних фільмів.", favoritesEmpty:"❤️ Ваш список обраного порожній.", languageSaved:"✅ Мову збережено.", joinText:"🔒 Спочатку приєднайтеся до нашого каналу, щоб користуватися ботом.", join:"📢 Приєднатися до каналу", check:"✅ Перевірити підписку", notMember:"❌ Ви ще не приєдналися до каналу.", backButton:"🔙 Назад"
  },
  uz: {
    menuOpen:"📋 Menyuni ochish", menuHint:"Variantlarni ko‘rish uchun «Menyuni ochish» tugmasini bosing.", menuTitle:"📋 Asosiy menyu", closeMenu:"✖ Yopish", backMain:"🔙 Asosiy menyu",
    getMovie:"🎬 Film olish", submitMovie:"📤 Film yuborish", requestMovie:"📝 Film so‘rash", favorites:"❤️ Sevimlilar", invite:"👥 Do‘stlarni taklif qilish", changeLanguage:"🌐 Til", admin:"👑 Boshqaruv", otherFeatures:"Boshqa imkoniyatlar", otherFeaturesTitle:"Boshqa imkoniyatlar", advertise:"📢 Reklama",
    welcome:"🎬 Salom, {name}! Kino botiga xush kelibsiz.", sendPrompt:"📤 Filmingizni shu yerga yuboring. E’lon qilinishidan oldin tekshiriladi.", movieReceived:"✅ Filmingiz qabul qilindi va tekshiruvga yuborildi.", requestPrompt:"📝 Kerakli film nomini yuboring.", requestSaved:"✅ Film so‘rovi saqlandi.", movieEmpty:"📭 Hozircha filmlar mavjud emas.", favoritesEmpty:"❤️ Sevimlilar ro‘yxati bo‘sh.", languageSaved:"✅ Til saqlandi.", joinText:"🔒 Botdan foydalanish uchun avval kanalimizga qo‘shiling.", join:"📢 Kanalga qo‘shilish", check:"✅ A’zolikni tekshirish", notMember:"❌ Siz hali kanalga qo‘shilmagansiz.", backButton:"🔙 Orqaga"
  },
  az: {
    menuOpen:"📋 Menyunu aç", menuHint:"Seçimləri görmək üçün «Menyunu aç» düyməsinə toxunun.", menuTitle:"📋 Əsas menyu", closeMenu:"✖ Bağla", backMain:"🔙 Əsas menyu",
    getMovie:"🎬 Film al", submitMovie:"📤 Film göndər", requestMovie:"📝 Film istə", favorites:"❤️ Sevimlilər", invite:"👥 Dostları dəvət et", changeLanguage:"🌐 Dil", admin:"👑 İdarəetmə", otherFeatures:"Digər imkanlar", otherFeaturesTitle:"Digər imkanlar", advertise:"📢 Reklam",
    welcome:"🎬 Salam, {name}! Film botuna xoş gəlmisiniz.", sendPrompt:"📤 Filminizi buraya göndərin. Yayımlanmadan əvvəl yoxlanılacaq.", movieReceived:"✅ Filminiz qəbul edildi və yoxlanışa göndərildi.", requestPrompt:"📝 İstədiyiniz filmin adını göndərin.", requestSaved:"✅ Film sorğusu yadda saxlanıldı.", movieEmpty:"📭 Hazırda film yoxdur.", favoritesEmpty:"❤️ Sevimlilər siyahınız boşdur.", languageSaved:"✅ Dil yadda saxlanıldı.", joinText:"🔒 Botdan istifadə etmək üçün əvvəlcə kanalımıza qoşulun.", join:"📢 Kanala qoşul", check:"✅ Üzvlüyü yoxla", notMember:"❌ Hələ kanala qoşulmamısınız.", backButton:"🔙 Geri"
  }
};
for (const [code, translations] of Object.entries(NEW_LANGUAGE_TEXT)) {
  TEXT[code] = { ...TEXT.en, ...translations };
}

// Movie archive category controls and empty-archive messages for all 24 languages.
const MOVIE_CATEGORY_TEXT = {
  fa: { movieCategoryPrompt: "🎬 نوع فیلم موردنظر را انتخاب کنید:", movieCategoryAmateur: "🎞 فیلم آماتور", movieCategoryProfessional: "🎬 فیلم حرفه‌ای", changeMovieCategory: "🔄 تغییر نوع فیلم", movieEmpty: "📭 فیلمِ دیده‌نشده‌ای برای ارسال در این بخش از آرشیو باقی نمانده است." },
  en: { movieCategoryPrompt: "🎬 Choose the type of movie you want:", movieCategoryAmateur: "🎞 Amateur Movie", movieCategoryProfessional: "🎬 Professional Movie", changeMovieCategory: "🔄 Change movie type", movieEmpty: "📭 No unseen movies are left in this archive section." },
  es: { movieCategoryPrompt: "🎬 Elige el tipo de película que deseas:", movieCategoryAmateur: "🎞 Película amateur", movieCategoryProfessional: "🎬 Película profesional", changeMovieCategory: "🔄 Cambiar tipo de película", movieEmpty: "📭 No quedan películas sin ver en esta sección del archivo." },
  tr: { movieCategoryPrompt: "🎬 Almak istediğiniz film türünü seçin:", movieCategoryAmateur: "🎞 Amatör Film", movieCategoryProfessional: "🎬 Profesyonel Film", changeMovieCategory: "🔄 Film türünü değiştir", movieEmpty: "📭 Arşivin bu bölümünde izlenmemiş film kalmadı." },
  ar: { movieCategoryPrompt: "🎬 اختر نوع الفيلم الذي تريده:", movieCategoryAmateur: "🎞 فيلم هاوٍ", movieCategoryProfessional: "🎬 فيلم احترافي", changeMovieCategory: "🔄 تغيير نوع الفيلم", movieEmpty: "📭 لم يتبقَّ أي فيلم غير مُشاهَد في هذا القسم من الأرشيف." },
  ru: { movieCategoryPrompt: "🎬 Выберите тип фильма:", movieCategoryAmateur: "🎞 Любительский фильм", movieCategoryProfessional: "🎬 Профессиональный фильм", changeMovieCategory: "🔄 Изменить тип фильма", movieEmpty: "📭 В этом разделе архива не осталось непросмотренных фильмов." },
  fr: { movieCategoryPrompt: "🎬 Choisissez le type de film souhaité :", movieCategoryAmateur: "🎞 Film amateur", movieCategoryProfessional: "🎬 Film professionnel", changeMovieCategory: "🔄 Changer le type de film", movieEmpty: "📭 Il ne reste aucun film non visionné dans cette section de l’archive." },
  de: { movieCategoryPrompt: "🎬 Wähle die gewünschte Filmkategorie:", movieCategoryAmateur: "🎞 Amateurfilm", movieCategoryProfessional: "🎬 Professioneller Film", changeMovieCategory: "🔄 Filmkategorie ändern", movieEmpty: "📭 In diesem Archivbereich sind keine ungesehenen Filme mehr verfügbar." },
  nl: { movieCategoryPrompt: "🎬 Kies het soort film dat je wilt:", movieCategoryAmateur: "🎞 Amateurfilm", movieCategoryProfessional: "🎬 Professionele film", changeMovieCategory: "🔄 Filmsoort wijzigen", movieEmpty: "📭 Er zijn geen ongeziene films meer in dit deel van het archief." },
  zh: { movieCategoryPrompt: "🎬 请选择你想要的电影类型：", movieCategoryAmateur: "🎞 业余电影", movieCategoryProfessional: "🎬 专业电影", changeMovieCategory: "🔄 更改电影类型", movieEmpty: "📭 此档案分类中已没有未看过的电影。" },
  ko: { movieCategoryPrompt: "🎬 원하는 영화 유형을 선택하세요:", movieCategoryAmateur: "🎞 아마추어 영화", movieCategoryProfessional: "🎬 전문 영화", changeMovieCategory: "🔄 영화 유형 변경", movieEmpty: "📭 이 보관함 분류에는 아직 보지 않은 영화가 더 이상 없습니다." },
  ja: { movieCategoryPrompt: "🎬 希望する映画の種類を選択してください：", movieCategoryAmateur: "🎞 アマチュア映画", movieCategoryProfessional: "🎬 プロ向け映画", changeMovieCategory: "🔄 映画の種類を変更", movieEmpty: "📭 このアーカイブ区分には未視聴の映画がもうありません。" },
  hi: { movieCategoryPrompt: "🎬 अपनी पसंद की फ़िल्म का प्रकार चुनें:", movieCategoryAmateur: "🎞 शौकिया फ़िल्म", movieCategoryProfessional: "🎬 पेशेवर फ़िल्म", changeMovieCategory: "🔄 फ़िल्म का प्रकार बदलें", movieEmpty: "📭 इस संग्रह श्रेणी में अब कोई अनदेखी फ़िल्म नहीं बची है।" },
  ur: { movieCategoryPrompt: "🎬 اپنی پسند کی فلم کی قسم منتخب کریں:", movieCategoryAmateur: "🎞 شوقیہ فلم", movieCategoryProfessional: "🎬 پیشہ ورانہ فلم", changeMovieCategory: "🔄 فلم کی قسم تبدیل کریں", movieEmpty: "📭 اس آرکائیو حصے میں اب کوئی نہ دیکھی گئی فلم باقی نہیں۔" },
  id: { movieCategoryPrompt: "🎬 Pilih jenis film yang Anda inginkan:", movieCategoryAmateur: "🎞 Film Amatir", movieCategoryProfessional: "🎬 Film Profesional", changeMovieCategory: "🔄 Ubah jenis film", movieEmpty: "📭 Tidak ada film yang belum ditonton tersisa di bagian arsip ini." },
  pt: { movieCategoryPrompt: "🎬 Escolha o tipo de filme que deseja:", movieCategoryAmateur: "🎞 Filme amador", movieCategoryProfessional: "🎬 Filme profissional", changeMovieCategory: "🔄 Alterar tipo de filme", movieEmpty: "📭 Não restam filmes não vistos nesta seção do arquivo." },
  it: { movieCategoryPrompt: "🎬 Scegli il tipo di film desiderato:", movieCategoryAmateur: "🎞 Film amatoriale", movieCategoryProfessional: "🎬 Film professionale", changeMovieCategory: "🔄 Cambia tipo di film", movieEmpty: "📭 Non restano film da vedere in questa sezione dell’archivio." },
  sw: { movieCategoryPrompt: "🎬 Chagua aina ya filamu unayotaka:", movieCategoryAmateur: "🎞 Filamu ya Amatari", movieCategoryProfessional: "🎬 Filamu ya Kitaalamu", changeMovieCategory: "🔄 Badilisha aina ya filamu", movieEmpty: "📭 Hakuna filamu ambazo bado hazijatazamwa katika sehemu hii." },
  am: { movieCategoryPrompt: "🎬 የሚፈልጉትን የፊልም አይነት ይምረጡ፦", movieCategoryAmateur: "🎞 አማተር ፊልም", movieCategoryProfessional: "🎬 ፕሮፌሽናል ፊልም", changeMovieCategory: "🔄 የፊልም አይነት ቀይር", movieEmpty: "📭 በዚህ የማህደር ክፍል ያልታዩ ፊልሞች አልቀሩም።" },
  af: { movieCategoryPrompt: "🎬 Kies die soort film wat jy wil ontvang:", movieCategoryAmateur: "🎞 Amateurfilm", movieCategoryProfessional: "🎬 Professionele film", changeMovieCategory: "🔄 Verander filmsoort", movieEmpty: "📭 Daar is geen ongekykte films meer in hierdie argiefafdeling nie." },
  he: { movieCategoryPrompt: "🎬 בחרו את סוג הסרט הרצוי:", movieCategoryAmateur: "🎞 סרט חובבים", movieCategoryProfessional: "🎬 סרט מקצועי", changeMovieCategory: "🔄 שינוי סוג הסרט", movieEmpty: "📭 לא נותרו סרטים שלא נצפו בחלק זה של הארכיון." },
  uk: { movieCategoryPrompt: "🎬 Виберіть потрібний тип фільму:", movieCategoryAmateur: "🎞 Аматорський фільм", movieCategoryProfessional: "🎬 Професійний фільм", changeMovieCategory: "🔄 Змінити тип фільму", movieEmpty: "📭 У цьому розділі архіву більше не залишилося непроглянутих фільмів." },
  uz: { movieCategoryPrompt: "🎬 Kerakli film turini tanlang:", movieCategoryAmateur: "🎞 Havaskor film", movieCategoryProfessional: "🎬 Professional film", changeMovieCategory: "🔄 Film turini o‘zgartirish", movieEmpty: "📭 Arxivning bu bo‘limida ko‘rilmagan filmlar qolmadi." },
  az: { movieCategoryPrompt: "🎬 İstədiyiniz film növünü seçin:", movieCategoryAmateur: "🎞 Həvəskar film", movieCategoryProfessional: "🎬 Peşəkar film", changeMovieCategory: "🔄 Film növünü dəyiş", movieEmpty: "📭 Arxivin bu bölməsində baxılmamış film qalmayıb." }
};
for (const [code, translations] of Object.entries(MOVIE_CATEGORY_TEXT)) {
  Object.assign(TEXT[code], translations);
}

// Automatic deletion and the 50-movie review gate, localized for all 24 languages.
const ACCESS_LIMIT_TEXT = {
  fa: {
    deleteNotice: "⏳ با توجه به محدودیت‌های تلگرام، این فیلم پس از ۴۰ ثانیه به‌طور خودکار از این گفت‌وگو حذف می‌شود.",
    deleted: "🛡️ این فیلم از گفت‌وگو حذف شد.\n\n📌 برای نگه‌داشتن فیلم‌های بعدی، آن‌ها را پیش از پایان مهلت به دوستانتان ارسال کنید یا در «پیام‌های ذخیره‌شده» تلگرام نگه دارید.",
    movieLimitReached: "🎬 شما تا این لحظه در مجموع {count} فیلم دریافت کرده‌اید و به سقف این مرحله رسیده‌اید.\n\n🔓 برای ادامه، یک ویدیو برای ربات بفرستید. دسترسی شما پس از بررسی و تأیید مدیران دوباره فعال می‌شود.",
    limitWaitingApproval: "⏳ ویدیوی شما در انتظار بررسی مدیران است. تا زمان تأیید، امکان استفاده از ربات برای شما فعال نیست. به‌محض تأیید ویدیو، دسترسی شما دوباره فعال می‌شود.",
    limitVideoSubmitted: "✅ ویدیوی شما دریافت شد و برای بررسی به مدیران ارسال شد. تا زمان تأیید آن، دسترسی شما به ربات متوقف می‌ماند؛ پس از تأیید، ربات دوباره برایتان فعال می‌شود.",
    limitUnlocked: "🎉 ویدیوی شما تأیید شد و دسترسی ربات برایتان دوباره فعال شد. اکنون می‌توانید ۵۰ فیلم بعدی را دریافت کنید.",
    limitVideoRejected: "❌ ویدیوی شما تأیید نشد؛ بنابراین محدودیت همچنان فعال است. برای بررسی دوباره، می‌توانید ویدیوی دیگری ارسال کنید.",
    restartMovies: "🔄 فیلم‌ها را از ابتدا ببین",
    guideLimitInfo: "📥 محدودیت دریافت فیلم\nپس از هر ۵۰ فیلم (۵۰، ۱۰۰، ۱۵۰ و ...)، برای ادامه باید یک ویدیو به ربات ارسال کنید. تا زمان تأیید ویدیو توسط مدیران، دسترسی شما به ربات متوقف می‌شود. بلافاصله پس از تأیید، دسترسی دوباره فعال خواهد شد."  },
  en: {
    deleteNotice: "⏳ Due to Telegram restrictions, this movie will be automatically removed from this chat after 40 seconds.",
    deleted: "🛡️ This movie has been removed from the chat.\n\n📌 To keep future movies, send them to your friends or save them to Telegram’s Saved Messages before the timer runs out.",
    movieLimitReached: "🎬 You have received {count} movies in total and reached this download checkpoint.\n\n🔓 To continue, send the bot a video. Your access will be restored as soon as the admins review and approve it.",
    limitWaitingApproval: "⏳ Your video is waiting for admin review. You cannot use the bot while it is under review. Your access will be restored as soon as the video is approved.",
    limitVideoSubmitted: "✅ Your video has been received and sent to the admins for review. Your bot access is paused until it is approved; the bot will become available to you again immediately after approval.",
    limitUnlocked: "🎉 Your video has been approved and your bot access is restored. You can now receive the next 50 movies.",
    limitVideoRejected: "❌ Your video was not approved, so the restriction remains active. You may send another video for review.",
    restartMovies: "🔄 Watch movies from the beginning",
    guideLimitInfo: "📥 MOVIE DOWNLOAD LIMIT\nAfter every 50 movies (50, 100, 150, and so on), send the bot a video to continue. You cannot use the bot while your video is waiting for admin approval. Access is restored immediately after approval."  },
  es: {
    deleteNotice: "⏳ Debido a las restricciones de Telegram, esta película se eliminará automáticamente de este chat después de 40 segundos.",
    deleted: "🛡️ Esta película se ha eliminado del chat.\n\n📌 Para conservar las próximas películas, envíalas a tus amigos o guárdalas en Mensajes guardados de Telegram antes de que termine el tiempo.",
    movieLimitReached: "🎬 Has recibido {count} películas en total y has alcanzado este límite de descarga.\n\n🔓 Para continuar, envía un vídeo al bot. Tu acceso se restablecerá en cuanto los administradores lo revisen y aprueben.",
    limitWaitingApproval: "⏳ Tu vídeo está pendiente de revisión por los administradores. No puedes usar el bot mientras se revisa. Tu acceso se restablecerá en cuanto se apruebe.",
    limitVideoSubmitted: "✅ Hemos recibido tu vídeo y lo hemos enviado a los administradores para su revisión. Tu acceso al bot queda pausado hasta que se apruebe; se reactivará inmediatamente después.",
    limitUnlocked: "🎉 Tu vídeo ha sido aprobado y se ha restablecido tu acceso al bot. Ya puedes recibir las siguientes 50 películas.",
    limitVideoRejected: "❌ Tu vídeo no ha sido aprobado, por lo que la restricción sigue activa. Puedes enviar otro vídeo para que lo revisen.",
    restartMovies: "🔄 Ver las películas desde el principio",
    guideLimitInfo: "📥 LÍMITE DE DESCARGAS\nDespués de cada 50 películas (50, 100, 150, etc.), envía un vídeo al bot para continuar. No podrás usar el bot mientras los administradores revisan tu vídeo. El acceso se restablecerá inmediatamente después de la aprobación."  },
  tr: {
    deleteNotice: "⏳ Telegram kısıtlamaları nedeniyle bu film 40 saniye sonra bu sohbetten otomatik olarak silinecektir.",
    deleted: "🛡️ Bu film sohbetten kaldırıldı.\n\n📌 Sonraki filmleri saklamak için süre dolmadan önce arkadaşlarınıza gönderin veya Telegram’daki Kayıtlı Mesajlar’a kaydedin.",
    movieLimitReached: "🎬 Toplam {count} film aldınız ve bu indirme aşamasının sınırına ulaştınız.\n\n🔓 Devam etmek için bota bir video gönderin. Erişiminiz yöneticiler videoyu inceleyip onaylar onaylamaz yeniden açılır.",
    limitWaitingApproval: "⏳ Videonuz yöneticilerin incelemesini bekliyor. İnceleme tamamlanana kadar botu kullanamazsınız. Video onaylanır onaylanmaz erişiminiz yeniden açılır.",
    limitVideoSubmitted: "✅ Videonuz alındı ve incelenmek üzere yöneticilere gönderildi. Onaylanana kadar bot erişiminiz duraklatılır; onaydan hemen sonra yeniden etkinleşir.",
    limitUnlocked: "🎉 Videonuz onaylandı ve bot erişiminiz yeniden açıldı. Şimdi sonraki 50 filmi alabilirsiniz.",
    limitVideoRejected: "❌ Videonuz onaylanmadı; bu nedenle kısıtlama devam ediyor. İnceleme için başka bir video gönderebilirsiniz.",
    restartMovies: "🔄 Filmleri baştan gör",
    guideLimitInfo: "📥 FİLM ALMA SINIRI\nHer 50 filmden sonra (50, 100, 150 vb.) devam etmek için bota bir video gönderin. Videonuz yöneticiler tarafından incelenirken botu kullanamazsınız. Onaydan hemen sonra erişiminiz yeniden açılır."  },
  ar: {
    deleteNotice: "⏳ بسبب قيود تيليجرام، سيُحذف هذا الفيلم تلقائياً من هذه المحادثة بعد 40 ثانية.",
    deleted: "🛡️ تمت إزالة هذا الفيلم من المحادثة.\n\n📌 للاحتفاظ بالأفلام القادمة، أرسلها إلى أصدقائك أو احفظها في «الرسائل المحفوظة» في تيليجرام قبل انتهاء الوقت.",
    movieLimitReached: "🎬 لقد استلمت {count} فيلماً إجمالاً ووصلت إلى حد هذه المرحلة.\n\n🔓 للمتابعة، أرسل فيديو إلى البوت. ستُعاد صلاحية استخدامك فور مراجعة المشرفين للفيديو والموافقة عليه.",
    limitWaitingApproval: "⏳ الفيديو الذي أرسلته بانتظار مراجعة المشرفين. لا يمكنك استخدام البوت أثناء المراجعة. ستُعاد صلاحية الوصول فور الموافقة على الفيديو.",
    limitVideoSubmitted: "✅ تم استلام الفيديو وإرساله إلى المشرفين للمراجعة. سيتوقف وصولك إلى البوت حتى تتم الموافقة عليه، ثم سيُفعّل فوراً.",
    limitUnlocked: "🎉 تمت الموافقة على الفيديو وعادت إمكانية استخدام البوت. يمكنك الآن استلام الأفلام الخمسين التالية.",
    limitVideoRejected: "❌ لم تتم الموافقة على الفيديو، لذلك لا يزال التقييد سارياً. يمكنك إرسال فيديو آخر للمراجعة.",
    restartMovies: "🔄 شاهد الأفلام من البداية",
    guideLimitInfo: "📥 حد استلام الأفلام\nبعد كل 50 فيلماً (50 و100 و150 وهكذا)، أرسل فيديو إلى البوت للمتابعة. لن تتمكن من استخدام البوت أثناء مراجعة المشرفين للفيديو. ستعود إمكانية الوصول فور الموافقة."  },
  ru: {
    deleteNotice: "⏳ Из-за ограничений Telegram этот фильм будет автоматически удалён из чата через 40 секунд.",
    deleted: "🛡️ Этот фильм удалён из чата.\n\n📌 Чтобы сохранить следующие фильмы, отправляйте их друзьям или сохраняйте в «Избранном» Telegram до окончания таймера.",
    movieLimitReached: "🎬 Всего вы получили {count} фильмов и достигли лимита этого этапа.\n\n🔓 Чтобы продолжить, отправьте боту видео. Доступ восстановится сразу после проверки и одобрения видео администраторами.",
    limitWaitingApproval: "⏳ Ваше видео ожидает проверки администраторами. Пока идёт проверка, пользоваться ботом нельзя. Доступ восстановится сразу после одобрения видео.",
    limitVideoSubmitted: "✅ Видео получено и отправлено администраторам на проверку. Доступ к боту приостановлен до одобрения и будет восстановлен сразу после него.",
    limitUnlocked: "🎉 Ваше видео одобрено, доступ к боту восстановлен. Теперь вы можете получить следующие 50 фильмов.",
    limitVideoRejected: "❌ Видео не одобрено, поэтому ограничение остаётся. Вы можете отправить другое видео на проверку.",
    restartMovies: "🔄 Смотреть фильмы сначала",
    guideLimitInfo: "📥 ЛИМИТ ПОЛУЧЕНИЯ ФИЛЬМОВ\nПосле каждых 50 фильмов (50, 100, 150 и т. д.) отправьте боту видео, чтобы продолжить. Во время проверки видео администраторами пользоваться ботом нельзя. Доступ восстановится сразу после одобрения."  },
  fr: {
    deleteNotice: "⏳ En raison des restrictions de Telegram, ce film sera automatiquement supprimé de cette conversation après 40 secondes.",
    deleted: "🛡️ Ce film a été supprimé de la conversation.\n\n📌 Pour conserver les prochains films, envoyez-les à vos amis ou enregistrez-les dans les Messages enregistrés de Telegram avant la fin du délai.",
    movieLimitReached: "🎬 Vous avez reçu {count} films au total et atteint la limite de cette étape.\n\n🔓 Pour continuer, envoyez une vidéo au bot. Votre accès sera rétabli dès que les administrateurs l’auront vérifiée et approuvée.",
    limitWaitingApproval: "⏳ Votre vidéo est en attente de vérification par les administrateurs. Vous ne pouvez pas utiliser le bot pendant cette vérification. Votre accès sera rétabli dès son approbation.",
    limitVideoSubmitted: "✅ Votre vidéo a été reçue et envoyée aux administrateurs pour vérification. Votre accès au bot est suspendu jusqu’à son approbation, puis sera réactivé immédiatement.",
    limitUnlocked: "🎉 Votre vidéo a été approuvée et votre accès au bot est rétabli. Vous pouvez maintenant recevoir les 50 films suivants.",
    limitVideoRejected: "❌ Votre vidéo n’a pas été approuvée ; la restriction reste donc active. Vous pouvez envoyer une autre vidéo pour examen.",
    restartMovies: "🔄 Revoir les films depuis le début",
    guideLimitInfo: "📥 LIMITE DE RÉCEPTION\nAprès chaque tranche de 50 films (50, 100, 150, etc.), envoyez une vidéo au bot pour continuer. Vous ne pourrez pas utiliser le bot pendant l’examen de votre vidéo. L’accès sera rétabli dès son approbation."  },
  de: {
    deleteNotice: "⏳ Aufgrund von Telegram-Beschränkungen wird dieser Film nach 40 Sekunden automatisch aus diesem Chat entfernt.",
    deleted: "🛡️ Dieser Film wurde aus dem Chat entfernt.\n\n📌 Um kommende Filme zu behalten, leite sie vor Ablauf der Zeit an Freunde weiter oder speichere sie in Telegram unter „Gespeicherte Nachrichten“.",
    movieLimitReached: "🎬 Du hast insgesamt {count} Filme erhalten und das Limit dieses Abschnitts erreicht.\n\n🔓 Sende dem Bot ein Video, um fortzufahren. Dein Zugriff wird wiederhergestellt, sobald die Administratoren es geprüft und genehmigt haben.",
    limitWaitingApproval: "⏳ Dein Video wartet auf die Prüfung durch die Administratoren. Während der Prüfung kannst du den Bot nicht verwenden. Dein Zugriff wird sofort nach der Genehmigung wiederhergestellt.",
    limitVideoSubmitted: "✅ Dein Video wurde empfangen und zur Prüfung an die Administratoren gesendet. Dein Bot-Zugriff bleibt bis zur Genehmigung pausiert und wird danach sofort wieder aktiviert.",
    limitUnlocked: "🎉 Dein Video wurde genehmigt und dein Bot-Zugriff ist wieder aktiviert. Du kannst jetzt die nächsten 50 Filme erhalten.",
    limitVideoRejected: "❌ Dein Video wurde nicht genehmigt; die Beschränkung bleibt bestehen. Du kannst ein weiteres Video zur Prüfung senden.",
    restartMovies: "🔄 Filme von Anfang an ansehen",
    guideLimitInfo: "📥 EMPFANGSLIMIT\nNach jeweils 50 Filmen (50, 100, 150 usw.) sende ein Video an den Bot, um fortzufahren. Während der Prüfung deines Videos kannst du den Bot nicht verwenden. Nach der Genehmigung wird dein Zugriff sofort wiederhergestellt."  },
  nl: {
    deleteNotice: "⏳ Vanwege de beperkingen van Telegram wordt deze film na 40 seconden automatisch uit dit gesprek verwijderd.",
    deleted: "🛡️ Deze film is uit het gesprek verwijderd.\n\n📌 Bewaar toekomstige films door ze vóór het einde van de timer naar vrienden te sturen of op te slaan in Telegram-berichten die je hebt opgeslagen.",
    movieLimitReached: "🎬 Je hebt in totaal {count} films ontvangen en de limiet van deze ronde bereikt.\n\n🔓 Stuur de bot een video om verder te gaan. Je toegang wordt hersteld zodra de beheerders de video hebben gecontroleerd en goedgekeurd.",
    limitWaitingApproval: "⏳ Je video wacht op beoordeling door de beheerders. Je kunt de bot niet gebruiken zolang de beoordeling loopt. Je toegang wordt direct na goedkeuring hersteld.",
    limitVideoSubmitted: "✅ Je video is ontvangen en naar de beheerders gestuurd voor beoordeling. Je toegang tot de bot blijft gepauzeerd tot de video is goedgekeurd en wordt daarna direct hersteld.",
    limitUnlocked: "🎉 Je video is goedgekeurd en je toegang tot de bot is hersteld. Je kunt nu de volgende 50 films ontvangen.",
    limitVideoRejected: "❌ Je video is niet goedgekeurd, dus de beperking blijft actief. Je kunt een andere video ter beoordeling sturen.",
    restartMovies: "🔄 Bekijk films vanaf het begin",
    guideLimitInfo: "📥 FILMONTVANGSTLIMIET\nNa elke 50 films (50, 100, 150 enzovoort) stuur je een video naar de bot om verder te gaan. Je kunt de bot niet gebruiken terwijl de beheerders je video beoordelen. Na goedkeuring wordt je toegang direct hersteld."  },
  zh: {
    deleteNotice: "⏳ 由于 Telegram 的限制，这部影片将在 40 秒后自动从此聊天中删除。",
    deleted: "🛡️ 这部影片已从聊天中删除。\n\n📌 如需保留之后收到的影片，请在倒计时结束前转发给朋友，或保存到 Telegram 的“已保存消息”。",
    movieLimitReached: "🎬 你总共已接收 {count} 部影片，达到本轮接收上限。\n\n🔓 如需继续，请向机器人发送一个视频。管理员审核并批准后，你的使用权限会立即恢复。",
    limitWaitingApproval: "⏳ 你提交的视频正在等待管理员审核。审核期间你无法使用机器人；视频获批后，使用权限会立即恢复。",
    limitVideoSubmitted: "✅ 已收到你的视频，并已提交管理员审核。在视频获批前，你将暂时无法使用机器人；批准后会立即恢复。",
    limitUnlocked: "🎉 你提交的视频已获批准，机器人使用权限已恢复。现在可以继续接收接下来的 50 部影片。",
    limitVideoRejected: "❌ 你的视频未获批准，因此限制仍然有效。你可以再发送一个视频供管理员审核。",
    restartMovies: "🔄 从头开始看影片",
    guideLimitInfo: "📥 影片接收限制\n每接收 50 部影片（50、100、150……）后，需要向机器人发送一个视频才能继续。管理员审核视频期间，你无法使用机器人；审核通过后，权限会立即恢复。"  },
  ko: {
    deleteNotice: "⏳ Telegram 제한으로 인해 이 영화는 40초 후 이 대화에서 자동으로 삭제됩니다.",
    deleted: "🛡️ 이 영화는 대화에서 삭제되었습니다.\n\n📌 다음 영화를 보관하려면 시간이 끝나기 전에 친구에게 전달하거나 Telegram의 저장된 메시지에 보관하세요.",
    movieLimitReached: "🎬 지금까지 총 {count}편의 영화를 받았으며 이번 수신 한도에 도달했습니다.\n\n🔓 계속 이용하려면 봇에 동영상을 보내세요. 관리자가 검토하고 승인하는 즉시 이용 권한이 복구됩니다.",
    limitWaitingApproval: "⏳ 보내신 동영상은 관리자 검토를 기다리고 있습니다. 검토가 끝날 때까지 봇을 이용할 수 없습니다. 승인되는 즉시 이용 권한이 복구됩니다.",
    limitVideoSubmitted: "✅ 동영상을 받았으며 관리자 검토를 위해 전달했습니다. 승인될 때까지 봇 이용이 일시 중지되며, 승인 직후 다시 이용할 수 있습니다.",
    limitUnlocked: "🎉 동영상이 승인되어 봇 이용 권한이 복구되었습니다. 이제 다음 50편의 영화를 받을 수 있습니다.",
    limitVideoRejected: "❌ 동영상이 승인되지 않아 제한이 계속됩니다. 검토를 위해 다른 동영상을 보낼 수 있습니다.",
    restartMovies: "🔄 영화 처음부터 다시 보기",
    guideLimitInfo: "📥 영화 수신 한도\n영화 50편을 받을 때마다(50, 100, 150편 등) 계속 이용하려면 봇에 동영상을 보내야 합니다. 관리자가 동영상을 검토하는 동안에는 봇을 사용할 수 없으며, 승인 즉시 이용 권한이 복구됩니다."  },
  ja: {
    deleteNotice: "⏳ Telegramの制限により、この映画は40秒後にこのチャットから自動的に削除されます。",
    deleted: "🛡️ この映画はチャットから削除されました。\n\n📌 次の映画を保存するには、時間切れになる前に友だちへ転送するか、Telegramの「保存したメッセージ」に保存してください。",
    movieLimitReached: "🎬 これまでに合計 {count} 本の映画を受け取り、この段階の上限に達しました。\n\n🔓 続けるには、ボットに動画を送信してください。管理者が確認して承認すると、すぐに利用を再開できます。",
    limitWaitingApproval: "⏳ 送信された動画は管理者の確認待ちです。確認中はボットを利用できません。動画が承認されると、すぐに利用が再開されます。",
    limitVideoSubmitted: "✅ 動画を受け取り、管理者へ確認を依頼しました。承認されるまでボットの利用は停止され、承認後すぐに再開されます。",
    limitUnlocked: "🎉 動画が承認され、ボットを再び利用できるようになりました。次の50本の映画を受け取れます。",
    limitVideoRejected: "❌ 動画は承認されなかったため、制限は継続しています。別の動画を送って再審査を依頼できます。",
    restartMovies: "🔄 最初から映画を見る",
    guideLimitInfo: "📥 映画の受信制限\n映画を50本受け取るごとに（50、100、150本など）、続けるには動画をボットへ送信してください。管理者の確認中はボットを利用できません。承認されるとすぐに利用が再開されます。"  },
  hi: {
    deleteNotice: "⏳ Telegram की पाबंदियों के कारण यह फ़िल्म 40 सेकंड बाद इस चैट से अपने-आप हटा दी जाएगी।",
    deleted: "🛡️ यह फ़िल्म चैट से हटा दी गई है।\n\n📌 आगे की फ़िल्में संभालकर रखने के लिए समय समाप्त होने से पहले उन्हें दोस्तों को भेजें या Telegram के Saved Messages में सहेजें।",
    movieLimitReached: "🎬 आपको अब तक कुल {count} फ़िल्में मिल चुकी हैं और इस चरण की सीमा पूरी हो गई है।\n\n🔓 जारी रखने के लिए बॉट को एक वीडियो भेजें। एडमिन की जाँच और मंज़ूरी मिलते ही आपकी पहुँच फिर से चालू हो जाएगी।",
    limitWaitingApproval: "⏳ आपका वीडियो एडमिन की जाँच के इंतज़ार में है। जाँच पूरी होने तक आप बॉट का उपयोग नहीं कर सकते। मंज़ूरी मिलते ही आपकी पहुँच बहाल हो जाएगी।",
    limitVideoSubmitted: "✅ आपका वीडियो मिल गया है और एडमिन की जाँच के लिए भेज दिया गया है। मंज़ूरी मिलने तक बॉट का उपयोग रुका रहेगा; मंज़ूरी के तुरंत बाद फिर से चालू हो जाएगा।",
    limitUnlocked: "🎉 आपका वीडियो मंज़ूर हो गया है और बॉट तक आपकी पहुँच बहाल हो गई है। अब आप अगली 50 फ़िल्में प्राप्त कर सकते हैं।",
    limitVideoRejected: "❌ आपका वीडियो मंज़ूर नहीं हुआ, इसलिए पाबंदी जारी है। आप जाँच के लिए दूसरा वीडियो भेज सकते हैं।",
    restartMovies: "🔄 फ़िल्में शुरू से देखें",
    guideLimitInfo: "📥 फ़िल्म प्राप्त करने की सीमा\nहर 50 फ़िल्मों (50, 100, 150 आदि) के बाद जारी रखने के लिए बॉट को एक वीडियो भेजें। एडमिन की जाँच के दौरान आप बॉट का उपयोग नहीं कर पाएँगे। मंज़ूरी मिलते ही पहुँच बहाल हो जाएगी।"  },
  ur: {
    deleteNotice: "⏳ ٹیلیگرام کی پابندیوں کے باعث یہ فلم ۴۰ سیکنڈ بعد اس گفتگو سے خودکار طور پر حذف ہو جائے گی۔",
    deleted: "🛡️ یہ فلم گفتگو سے حذف کر دی گئی ہے۔\n\n📌 آئندہ فلمیں محفوظ رکھنے کے لیے وقت ختم ہونے سے پہلے انہیں دوستوں کو بھیجیں یا ٹیلیگرام کے Saved Messages میں محفوظ کریں۔",
    movieLimitReached: "🎬 آپ اب تک مجموعی طور پر {count} فلمیں حاصل کر چکے ہیں اور اس مرحلے کی حد پوری ہو گئی ہے۔\n\n🔓 جاری رکھنے کے لیے بوٹ کو ایک ویڈیو بھیجیں۔ منتظمین کی جانچ اور منظوری کے فوراً بعد آپ کی رسائی بحال ہو جائے گی۔",
    limitWaitingApproval: "⏳ آپ کی ویڈیو منتظمین کی جانچ کے انتظار میں ہے۔ جانچ مکمل ہونے تک آپ بوٹ استعمال نہیں کر سکتے۔ منظوری ملتے ہی آپ کی رسائی بحال ہو جائے گی۔",
    limitVideoSubmitted: "✅ آپ کی ویڈیو موصول ہو گئی ہے اور منتظمین کو جانچ کے لیے بھیج دی گئی ہے۔ منظوری تک بوٹ کا استعمال بند رہے گا اور منظوری کے فوراً بعد دوبارہ فعال ہو جائے گا۔",
    limitUnlocked: "🎉 آپ کی ویڈیو منظور ہو گئی ہے اور بوٹ تک آپ کی رسائی بحال کر دی گئی ہے۔ اب آپ اگلی ۵۰ فلمیں حاصل کر سکتے ہیں۔",
    limitVideoRejected: "❌ آپ کی ویڈیو منظور نہیں ہوئی، اس لیے پابندی برقرار ہے۔ آپ جانچ کے لیے ایک اور ویڈیو بھیج سکتے ہیں۔",
    restartMovies: "🔄 فلمیں ابتدا سے دیکھیں",
    guideLimitInfo: "📥 فلمیں وصول کرنے کی حد\nہر ۵۰ فلموں (۵۰، ۱۰۰، ۱۵۰ وغیرہ) کے بعد جاری رکھنے کے لیے بوٹ کو ایک ویڈیو بھیجیں۔ منتظمین کی جانچ کے دوران آپ بوٹ استعمال نہیں کر سکیں گے۔ منظوری کے فوراً بعد رسائی بحال ہو جائے گی۔"  },
  id: {
    deleteNotice: "⏳ Karena pembatasan Telegram, film ini akan dihapus otomatis dari percakapan ini setelah 40 detik.",
    deleted: "🛡️ Film ini telah dihapus dari percakapan.\n\n📌 Untuk menyimpan film berikutnya, kirimkan kepada teman atau simpan ke Pesan Tersimpan Telegram sebelum waktunya habis.",
    movieLimitReached: "🎬 Anda telah menerima total {count} film dan mencapai batas pada tahap ini.\n\n🔓 Untuk melanjutkan, kirim sebuah video ke bot. Akses Anda akan dipulihkan segera setelah admin meninjau dan menyetujuinya.",
    limitWaitingApproval: "⏳ Video Anda sedang menunggu peninjauan admin. Anda tidak dapat menggunakan bot selama proses peninjauan. Akses akan dipulihkan segera setelah video disetujui.",
    limitVideoSubmitted: "✅ Video Anda telah diterima dan dikirim kepada admin untuk ditinjau. Akses bot Anda dijeda sampai video disetujui, lalu akan langsung diaktifkan kembali.",
    limitUnlocked: "🎉 Video Anda telah disetujui dan akses bot Anda telah dipulihkan. Sekarang Anda dapat menerima 50 film berikutnya.",
    limitVideoRejected: "❌ Video Anda tidak disetujui sehingga pembatasan tetap berlaku. Anda dapat mengirim video lain untuk ditinjau.",
    restartMovies: "🔄 Lihat film dari awal",
    guideLimitInfo: "📥 BATAS PENERIMAAN FILM\nSetiap menerima 50 film (50, 100, 150, dan seterusnya), kirim video ke bot untuk melanjutkan. Anda tidak dapat menggunakan bot selama video ditinjau admin. Akses dipulihkan segera setelah disetujui."  },
  pt: {
    deleteNotice: "⏳ Devido às restrições do Telegram, este filme será removido automaticamente desta conversa após 40 segundos.",
    deleted: "🛡️ Este filme foi removido da conversa.\n\n📌 Para guardar os próximos filmes, envie-os aos seus amigos ou salve-os nas Mensagens Salvas do Telegram antes que o tempo termine.",
    movieLimitReached: "🎬 Você recebeu {count} filmes no total e atingiu o limite desta etapa.\n\n🔓 Para continuar, envie um vídeo ao bot. Seu acesso será restaurado assim que os administra dores analisarem e aprovarem o vídeo.",
    limitWaitingApproval: "⏳ Seu vídeo está aguardando a análise dos administradores. Você não pode usar o bot enquanto a análise estiver em andamento. Seu acesso será restaurado assim que ele for aprovado.",
    limitVideoSubmitted: "✅ Seu vídeo foi recebido e enviado aos administradores para análise. Seu acesso ao bot ficará pausado até a aprovação e será reativado imediatamente depois.",
    limitUnlocked: "🎉 Seu vídeo foi aprovado e seu acesso ao bot foi restaurado. Agora você pode receber os próximos 50 filmes.",
    limitVideoRejected: "❌ Seu vídeo não foi aprovado, então a restrição continua ativa. Você pode enviar outro vídeo para análise.",
    restartMovies: "🔄 Ver filmes desde o início",
    guideLimitInfo: "📥 LIMITE DE RECEBIMENTO\nA cada 50 filmes recebidos (50, 100, 150 etc.), envie um vídeo ao bot para continuar. Você não poderá usar o bot enquanto os administradores analisam seu vídeo. O acesso será restaurado assim que ele for aprovado."  },
  it: {
    deleteNotice: "⏳ A causa delle limitazioni di Telegram, questo filmato verrà eliminato automaticamente da questa chat dopo 40 secondi.",
    deleted: "🛡️ Questo filmato è stato rimosso dalla chat.\n\n📌 Per conservare i prossimi filmati, inviali ai tuoi amici o salvali nei Messaggi salvati di Telegram prima che scada il tempo.",
    movieLimitReached: "🎬 Hai ricevuto in totale {count} film e hai raggiunto il limite di questa fase.\n\n🔓 Per continuare, invia un video al bot. L’accesso verrà ripristinato non appena gli amministratori lo avranno esaminato e approvato.",
    limitWaitingApproval: "⏳ Il tuo video è in attesa di revisione da parte degli amministratori. Durante la revisione non puoi usare il bot. L’accesso verrà ripristinato subito dopo l’approvazione.",
    limitVideoSubmitted: "✅ Il tuo video è stato ricevuto e inviato agli amministratori per la revisione. L’accesso al bot resta sospeso fino all’approvazione e verrà riattivato subito dopo.",
    limitUnlocked: "🎉 Il tuo video è stato approvato e l’accesso al bot è stato ripristinato. Ora puoi ricevere i prossimi 50 film.",
    limitVideoRejected: "❌ Il tuo video non è stato approvato, quindi la limitazione resta attiva. Puoi inviare un altro video per la revisione.",
    restartMovies: "🔄 Guarda i film dall’inizio",
    guideLimitInfo: "📥 LIMITE DI RICEZIONE\nDopo ogni 50 film ricevuti (50, 100, 150 e così via), invia un video al bot per continuare. Non potrai usare il bot mentre gli amministratori esaminano il video. L’accesso verrà ripristinato subito dopo l’approvazione."  },
  sw: {
    deleteNotice: "⏳ Kwa sababu ya vizuizi vya Telegram, filamu hii itafutwa kiotomatiki kwenye gumzo hili baada ya sekunde 40.",
    deleted: "🛡️ Filamu hii imeondolewa kwenye gumzo.\n\n📌 Ili kuhifadhi filamu zijazo, zitumie kwa marafiki zako au zihifadhi kwenye Saved Messages za Telegram kabla muda haujaisha.",
    movieLimitReached: "🎬 Kwa jumla umepokea filamu {count} na umefikia kikomo cha hatua hii.\n\n🔓 Ili kuendelea, tuma video kwa roboti. Ufikiaji wako utarejeshwa mara tu wasimamizi watakapokagua na kuidhinisha video hiyo.",
    limitWaitingApproval: "⏳ Video yako inasubiri ukaguzi wa wasimamizi. Huwezi kutumia roboti wakati ukaguzi unaendelea. Ufikiaji wako utarejeshwa mara tu video itakapoidhinishwa.",
    limitVideoSubmitted: "✅ Video yako imepokelewa na kutumwa kwa wasimamizi wakague. Matumizi ya roboti yamesitishwa hadi video iidhinishwe; yatarejeshwa mara moja baada ya idhini.",
    limitUnlocked: "🎉 Video yako imeidhinishwa na ufikiaji wa roboti umerejeshwa. Sasa unaweza kupokea filamu 50 zinazofuata.",
    limitVideoRejected: "❌ Video yako haijaidhinishwa, kwa hiyo kizuizi bado kinaendelea. Unaweza kutuma video nyingine ikaguliwe.",
    restartMovies: "🔄 Tazama filamu kuanzia mwanzo",
    guideLimitInfo: "📥 KIKOMO CHA KUPOKEA FILAMU\nBaada ya kila filamu 50 (50, 100, 150, n.k.), tuma video kwa roboti ili kuendelea. Huwezi kutumia roboti wakati wasimamizi wanakagua video yako. Ufikiaji utarejeshwa mara tu itakapoidhinishwa."  },
  am: {
    deleteNotice: "⏳ በቴሌግራም ገደቦች ምክንያት ይህ ፊልም ከ40 ሰከንድ በኋላ ከዚህ ውይይት በራስ-ሰር ይወገዳል።",
    deleted: "🛡️ ይህ ፊልም ከውይይቱ ተወግዷል።\n\n📌 ቀጣይ ፊልሞችን ለማስቀመጥ፣ ጊዜው ከማለቁ በፊት ለጓደኞችዎ ይላኩ ወይም በTelegram Saved Messages ውስጥ ያስቀምጡ።",
    movieLimitReached: "🎬 በአጠቃላይ {count} ፊልሞችን ተቀብለዋል እና የዚህ ዙር ገደብ ላይ ደርሰዋል።\n\n🔓 ለመቀጠል ቪዲዮ ወደ ቦቱ ይላኩ። አስተዳዳሪዎች ከመረመሩና ካጸደቁት በኋላ መዳረሻዎ ወዲያውኑ ይመለሳል።",
    limitWaitingApproval: "⏳ ቪዲዮዎ የአስተዳዳሪዎችን ግምገማ እየጠበቀ ነው። ግምገማው እስኪጠናቀቅ ድረስ ቦቱን መጠቀም አይችሉም። ከተፈቀደ በኋላ መዳረሻዎ ወዲያውኑ ይመለሳል።",
    limitVideoSubmitted: "✅ ቪዲዮዎ ተቀብሏል እና ለአስተዳዳሪዎች ግምገማ ተልኳል። እስኪፀድቅ ድረስ ቦቱን መጠቀም አይችሉም፤ ከፀደቀ ወዲያውኑ ይነቃል።",
    limitUnlocked: "🎉 ቪዲዮዎ ጸድቋል እና የቦቱ መዳረሻዎ ተመልሷል። አሁን ቀጣዮቹን 50 ፊልሞች መቀበል ይችላሉ።",
    limitVideoRejected: "❌ ቪዲዮዎ አልጸደቀም፣ ስለዚህ ገደቡ እንደቀጠለ ነው። ሌላ ቪዲዮ ለግምገማ መላክ ይችላሉ።",
    restartMovies: "🔄 ፊልሞችን ከመጀመሪያ ይመልከቱ",
    guideLimitInfo: "📥 የፊልም መቀበያ ገደብ\nከእያንዳንዱ 50 ፊልሞች በኋላ (50፣ 100፣ 150 ወዘተ) ለመቀጠል ቪዲዮ ወደ ቦቱ ይላኩ። አስተዳዳሪዎች ቪዲዮዎን እየመረመሩ ሳሉ ቦቱን መጠቀም አይችሉም። ከተፈቀደ ወዲያውኑ መዳረሻዎ ይመለሳል።"  },
  af: {
    deleteNotice: "⏳ Weens Telegram se beperkings sal hierdie fliek ná 40 sekondes outomaties uit hierdie gesprek verwyder word.",
    deleted: "🛡️ Hierdie fliek is uit die gesprek verwyder.\n\n📌 Om toekomstige flieks te behou, stuur dit aan jou vriende of stoor dit in Telegram se Saved Messages voordat die tyd verstryk.",
    movieLimitReached: "🎬 Jy het altesaam {count} flieks ontvang en die limiet vir hierdie rondte bereik.\n\n🔓 Stuur ’n video aan die bot om voort te gaan. Jou toegang word herstel sodra die administrateurs dit nagegaan en goedgekeur het.",
    limitWaitingApproval: "⏳ Jou video wag op hersiening deur die administrateurs. Jy kan nie die bot gebruik terwyl dit nagegaan word nie. Jou toegang word onmiddellik ná goedkeuring herstel.",
    limitVideoSubmitted: "✅ Jou video is ontvang en aan die administrateurs gestuur vir hersiening. Jou bottoegang bly opgeskort totdat dit goedgekeur word en word dan onmiddellik herstel.",
    limitUnlocked: "🎉 Jou video is goedgekeur en jou bottoegang is herstel. Jy kan nou die volgende 50 flieks ontvang.",
    limitVideoRejected: "❌ Jou video is nie goedgekeur nie, dus bly die beperking aktief. Jy kan nog ’n video vir hersiening stuur.",
    restartMovies: "🔄 Kyk flieks van voor af",
    guideLimitInfo: "📥 FLIEKONTVANGSLIMIET\nNá elke 50 flieks (50, 100, 150, ens.) stuur ’n video aan die bot om voort te gaan. Jy kan nie die bot gebruik terwyl die administrateurs jou video hersien nie. Toegang word onmiddellik ná goedkeuring herstel."  },
  he: {
    deleteNotice: "⏳ בשל המגבלות של Telegram, הסרט יימחק אוטומטית מהשיחה הזו לאחר 40 שניות.",
    deleted: "🛡️ הסרט הזה הוסר מהשיחה.\n\n📌 כדי לשמור סרטים עתידיים, שלחו אותם לחברים או שמרו אותם ב״הודעות שמורות״ של Telegram לפני תום הזמן.",
    movieLimitReached: "🎬 קיבלתם בסך הכול {count} סרטים והגעתם למכסה של שלב זה.\n\n🔓 כדי להמשיך, שלחו סרטון לבוט. הגישה תחודש מיד לאחר שהמנהלים יבדקו ויאשרו אותו.",
    limitWaitingApproval: "⏳ הסרטון שלכם ממתין לבדיקה של המנהלים. לא תוכלו להשתמש בבוט בזמן הבדיקה. הגישה תחודש מיד לאחר אישור הסרטון.",
    limitVideoSubmitted: "✅ הסרטון התקבל ונשלח למנהלים לבדיקה. הגישה לבוט תושהה עד לאישור, ותופעל מחדש מיד לאחריו.",
    limitUnlocked: "🎉 הסרטון אושר והגישה שלכם לבוט חודשה. כעת תוכלו לקבל את 50 הסרטים הבאים.",
    limitVideoRejected: "❌ הסרטון לא אושר ולכן ההגבלה עדיין פעילה. תוכלו לשלוח סרטון נוסף לבדיקה.",
    restartMovies: "🔄 לצפות בסרטים מההתחלה",
    guideLimitInfo: "📥 מגבלת קבלת סרטים\nלאחר כל 50 סרטים (50, 100, 150 וכן הלאה), שלחו סרטון לבוט כדי להמשיך. לא תוכלו להשתמש בבוט בזמן שהמנהלים בודקים את הסרטון. הגישה תחודש מיד לאחר האישור."  },
  uk: {
    deleteNotice: "⏳ Через обмеження Telegram цей фільм буде автоматично видалено з цього чату через 40 секунд.",
    deleted: "🛡️ Цей фільм видалено з чату.\n\n📌 Щоб зберегти наступні фільми, надішліть їх друзям або збережіть у «Збережених повідомленнях» Telegram до завершення часу.",
    movieLimitReached: "🎬 Загалом ви отримали {count} фільмів і досягли ліміту цього етапу.\n\n🔓 Щоб продовжити, надішліть боту відео. Доступ відновиться одразу після перевірки та схвалення адміністраторами.",
    limitWaitingApproval: "⏳ Ваше відео очікує на перевірку адміністраторами. Поки триває перевірка, ви не можете користуватися ботом. Доступ відновиться одразу після схвалення.",
    limitVideoSubmitted: "✅ Ваше відео отримано та надіслано адміністраторам на перевірку. Доступ до бота призупинено до схвалення й буде відновлено відразу після нього.",
    limitUnlocked: "🎉 Ваше відео схвалено, доступ до бота відновлено. Тепер ви можете отримати наступні 50 фільмів.",
    limitVideoRejected: "❌ Ваше відео не схвалено, тому обмеження залишається активним. Ви можете надіслати інше відео на перевірку.",
    restartMovies: "🔄 Переглянути фільми спочатку",
    guideLimitInfo: "📥 ЛІМІТ ОТРИМАННЯ ФІЛЬМІВ\nПісля кожних 50 фільмів (50, 100, 150 тощо) надішліть боту відео, щоб продовжити. Під час перевірки відео адміністраторами ви не зможете користуватися ботом. Доступ відновиться одразу після схвалення."  },
  uz: {
    deleteNotice: "⏳ Telegram cheklovlari sababli bu film 40 soniyadan so‘ng ushbu suhbatdan avtomatik o‘chiriladi.",
    deleted: "🛡️ Bu film suhbatdan o‘chirildi.\n\n📌 Keyingi filmlarni saqlash uchun vaqt tugashidan oldin ularni do‘stlaringizga yuboring yoki Telegram Saved Messages bo‘limiga saqlang.",
    movieLimitReached: "🎬 Siz jami {count} ta film oldingiz va ushbu bosqich limitiga yetdingiz.\n\n🔓 Davom etish uchun botga video yuboring. Administratorlar tekshirib tasdiqlashi bilan kirish huquqingiz tiklanadi.",
    limitWaitingApproval: "⏳ Videongiz administratorlar tekshiruvini kutmoqda. Tekshiruv davomida botdan foydalana olmaysiz. Video tasdiqlanishi bilan kirish huquqingiz tiklanadi.",
    limitVideoSubmitted: "✅ Videongiz qabul qilindi va tekshiruv uchun administratorlarga yuborildi. Tasdiqlanguncha botdan foydalanish to‘xtatiladi; tasdiqlangach darhol qayta yoqiladi.",
    limitUnlocked: "🎉 Videongiz tasdiqlandi va botdan foydalanish huquqingiz tiklandi. Endi keyingi 50 ta filmni olishingiz mumkin.",
    limitVideoRejected: "❌ Videongiz tasdiqlanmadi, shuning uchun cheklov saqlanib qoladi. Tekshiruv uchun boshqa video yuborishingiz mumkin.",
    restartMovies: "🔄 Filmlarni boshidan ko‘rish",
    guideLimitInfo: "📥 FILM OLISH CHEKLOVI\nHar 50 ta filmdan keyin (50, 100, 150 va hokazo) davom etish uchun botga video yuboring. Administratorlar videongizni tekshirayotgan paytda botdan foydalana olmaysiz. Tasdiqlangach kirish huquqi darhol tiklanadi."  },
  az: {
    deleteNotice: "⏳ Telegram məhdudiyyətlərinə görə bu film 40 saniyədən sonra bu söhbətdən avtomatik silinəcək.",
    deleted: "🛡️ Bu film söhbətdən silindi.\n\n📌 Növbəti filmləri saxlamaq üçün vaxt bitməzdən əvvəl onları dostlarınıza göndərin və ya Telegram Saved Messages bölməsində saxlayın.",
    movieLimitReached: "🎬 Siz ümumilikdə {count} film qəbul etmisiniz və bu mərhələnin limitinə çatmısınız.\n\n🔓 Davam etmək üçün bota video göndərin. Adminlər videonu yoxlayıb təsdiqləyən kimi girişiniz bərpa olunacaq.",
    limitWaitingApproval: "⏳ Videonuz adminlərin yoxlamasını gözləyir. Yoxlama tamamlanana qədər botdan istifadə edə bilməzsiniz. Video təsdiqlənən kimi girişiniz bərpa olunacaq.",
    limitVideoSubmitted: "✅ Videonuz qəbul edildi və yoxlanış üçün adminlərə göndərildi. Təsdiqlənənədək botdan istifadəniz dayandırılır və təsdiqdən dərhal sonra yenidən aktivləşir.",
    limitUnlocked: "🎉 Videonuz təsdiqləndi və botdan istifadə girişiniz bərpa olundu. İndi növbəti 50 filmi qəbul edə bilərsiniz.",
    limitVideoRejected: "❌ Videonuz təsdiqlənmədi, buna görə məhdudiyyət qüvvədə qalır. Yoxlama üçün başqa video göndərə bilərsiniz.",
    restartMovies: "🔄 Filmlərə əvvəldən bax",
    guideLimitInfo: "📥 FİLM QƏBULU LİMİTİ\nHər 50 filmdən sonra (50, 100, 150 və s.) davam etmək üçün bota video göndərin. Adminlər videonuzu yoxlayarkən botdan istifadə edə bilməzsiniz. Təsdiqdən dərhal sonra girişiniz bərpa olunacaq."  }
};
for (const [code, translations] of Object.entries(ACCESS_LIMIT_TEXT)) {
  Object.assign(TEXT[code], translations);
}

function normalizeLanguage(language) {
  const code = String(language || "fa").toLowerCase();
  return LANGUAGE_CODES.has(code) ? code : "fa";
}

function langOf(user) {
  return normalizeLanguage(user?.language);
}

const MEDIA_SUBMIT_PROMPTS = {
  fa: "📤 عکس یا ویدیو را اینجا ارسال کنید. می‌توانید چند فایل را پشت‌سرهم بفرستید.\n\n🛡️ هر فایل پیش از انتشار بررسی می‌شود. برای پایان /cancel را بفرستید.",
  en: "📤 Send a photo or video here. You can send several items one after another.\n\n🛡️ Each item will be reviewed before publication. Send /cancel when finished.",
  es: "📤 Envía una foto o un video aquí. Puedes enviar varios elementos seguidos.\n\n🛡️ Cada elemento se revisará antes de publicarse. Envía /cancel al terminar.",
  tr: "📤 Buraya fotoğraf veya video gönderin. Birden fazla dosyayı art arda gönderebilirsiniz.\n\n🛡️ Her dosya yayınlanmadan önce incelenir. Bitirmek için /cancel gönderin.",
  ar: "📤 أرسل صورة أو فيديو هنا. يمكنك إرسال عدة ملفات واحداً تلو الآخر.\n\n🛡️ ستتم مراجعة كل ملف قبل النشر. أرسل /cancel عند الانتهاء.",
  ru: "📤 Отправьте сюда фото или видео. Можно отправить несколько файлов подряд.\n\n🛡️ Каждый файл будет проверен перед публикацией. Отправьте /cancel, когда закончите.",
  fr: "📤 Envoyez une photo ou une vidéo ici. Vous pouvez envoyer plusieurs fichiers à la suite.\n\n🛡️ Chaque fichier sera vérifié avant publication. Envoyez /cancel pour terminer.",
  de: "📤 Sende hier ein Foto oder Video. Du kannst mehrere Dateien nacheinander senden.\n\n🛡️ Jede Datei wird vor der Veröffentlichung geprüft. Sende /cancel, wenn du fertig bist.",
  nl: "📤 Stuur hier een foto of video. Je kunt meerdere bestanden achter elkaar sturen.\n\n🛡️ Elk bestand wordt gecontroleerd voordat het wordt gepubliceerd. Stuur /cancel wanneer je klaar bent.",
  zh: "📤 请在这里发送照片或视频。你可以连续发送多个文件。\n\n🛡️ 每个文件都会在发布前审核。完成后发送 /cancel。",
  ko: "📤 여기에 사진이나 동영상을 보내세요. 여러 파일을 연속으로 보낼 수 있습니다.\n\n🛡️ 각 파일은 게시 전에 검토됩니다. 완료되면 /cancel을 보내세요.",
  ja: "📤 ここに写真または動画を送信してください。複数のファイルを続けて送信できます。\n\n🛡️ 各ファイルは公開前に確認されます。終了したら /cancel を送信してください。",
  hi: "📤 यहाँ फ़ोटो या वीडियो भेजें। आप लगातार कई फ़ाइलें भेज सकते हैं।\n\n🛡️ हर फ़ाइल प्रकाशित होने से पहले जाँची जाएगी। पूरा होने पर /cancel भेजें।",
  ur: "📤 یہاں تصویر یا ویڈیو بھیجیں۔ آپ ایک کے بعد ایک کئی فائلیں بھیج سکتے ہیں۔\n\n🛡️ ہر فائل شائع ہونے سے پہلے جانچی جائے گی۔ مکمل ہونے پر /cancel بھیجیں۔",
  id: "📤 Kirim foto atau video di sini. Anda dapat mengirim beberapa file secara berurutan.\n\n🛡️ Setiap file akan ditinjau sebelum dipublikasikan. Kirim /cancel jika selesai.",
  pt: "📤 Envie uma foto ou vídeo aqui. Você pode enviar vários arquivos seguidos.\n\n🛡️ Cada arquivo será analisado antes da publicação. Envie /cancel quando terminar.",
  it: "📤 Invia qui una foto o un video. Puoi inviare più file uno dopo l'altro.\n\n🛡️ Ogni file sarà controllato prima della pubblicazione. Invia /cancel quando hai finito.",
  sw: "📤 Tuma picha au video hapa. Unaweza kutuma faili kadhaa mfululizo.\n\n🛡️ Kila faili litakaguliwa kabla ya kuchapishwa. Tuma /cancel ukimaliza.",
  am: "📤 እዚህ ፎቶ ወይም ቪዲዮ ይላኩ። ብዙ ፋይሎችን ተከታትለው መላክ ይችላሉ።\n\n🛡️ እያንዳንዱ ፋይል ከመታተሙ በፊት ይመረመራል። ሲጨርሱ /cancel ይላኩ።",
  af: "📤 Stuur hier 'n foto of video. Jy kan verskeie lêers agtereenvolgens stuur.\n\n🛡️ Elke lêer word nagegaan voordat dit gepubliseer word. Stuur /cancel wanneer jy klaar is.",
  he: "📤 שלחו כאן תמונה או סרטון. ניתן לשלוח כמה קבצים ברצף.\n\n🛡️ כל קובץ ייבדק לפני הפרסום. שלחו /cancel לסיום.",
  uk: "📤 Надішліть сюди фото або відео. Можна надсилати кілька файлів поспіль.\n\n🛡️ Кожен файл буде перевірено перед публікацією. Надішліть /cancel після завершення.",
  uz: "📤 Bu yerga rasm yoki video yuboring. Bir nechta faylni ketma-ket yuborishingiz mumkin.\n\n🛡️ Har bir fayl e’lon qilinishidan oldin tekshiriladi. Tugatgach /cancel yuboring.",
  az: "📤 Buraya şəkil və ya video göndərin. Ardıcıl bir neçə fayl göndərə bilərsiniz.\n\n🛡️ Hər fayl yayımlanmadan əvvəl yoxlanılır. Bitirdikdə /cancel göndərin."
};

function mediaSendPrompt(user) {
  return MEDIA_SUBMIT_PROMPTS[langOf(user)] || MEDIA_SUBMIT_PROMPTS.en;
}

function tr(userOrLang, key) {
  const language = normalizeLanguage(typeof userOrLang === "string" ? userOrLang : langOf(userOrLang));
  return (TEXT[language] && TEXT[language][key]) || TEXT.en[key] || TEXT.fa[key] || key;
}

// Replace {placeholders} in localized messages, for example {n} or {users}.
function replaceText(template, values = {}) {
  return String(template ?? "").replace(/\{([a-zA-Z0-9_]+)\}/g, (match, key) => {
    return Object.prototype.hasOwnProperty.call(values, key) ? String(values[key]) : match;
  });
}

const MENU_BUTTON_ICONS = {
  getMovie: "🎬",
  submitMovie: "📤",
  changeLanguage: "🌐",
  favorites: "❤️",
  invite: "👥",
  requestMovie: "📝",
  advertise: "📢",
  help: "🆘",
  admin: "👑",
  otherFeatures: "✨"
};

function menuButtonText(language, key) {
  const label = String(tr(language, key));
  if (/^\p{Extended_Pictographic}/u.test(label.trimStart())) return label;
  return `${MENU_BUTTON_ICONS[key] || "🔹"} ${label}`;
}

// Telegram reply-keyboard labels can be visually reordered in RTL chats.
// Normalize emoji, punctuation and Persian/Arabic letter variants before matching.
function normalizeMenuLabel(value) {
  return String(value || "")
    .normalize("NFKC")
    .replace(/[\u200c\u200d\u200e\u200f\ufe0f]/g, "")
    .replace(/\p{Extended_Pictographic}/gu, " ")
    .replace(/[ك]/g, "ک")
    .replace(/[يى]/g, "ی")
    .replace(/[\p{P}\p{S}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function sameMenuLabel(actual, ...expected) {
  const normalized = normalizeMenuLabel(actual);
  return Boolean(normalized) && expected.some(item => normalizeMenuLabel(item) === normalized);
}

// Persistent reply keyboard shown at the bottom of Telegram chats.
function bottomMenu(language) {
  return {
    keyboard: [[{ text: tr(language, "menuOpen") }]],
    resize_keyboard: true,
    one_time_keyboard: false,
    is_persistent: true
  };
}

// Main menu: Favorites are grouped under Other Features.
function expandedMenu(language) {
  return {
    keyboard: [
      [
        { text: menuButtonText(language, "getMovie"), style: "success" },
        { text: menuButtonText(language, "submitMovie"), style: "success" }
      ],
      [
        { text: menuButtonText(language, "changeLanguage"), style: "success" },
        { text: menuButtonText(language, "otherFeatures"), style: "danger" }
      ]
    ],
    resize_keyboard: true,
    one_time_keyboard: false,
        is_persistent: true
  };
}

function otherFeaturesMenu(language, isAdmin = false) {
  const rows = [
    [
      { text: menuButtonText(language, "favorites") },
      { text: menuButtonText(language, "requestMovie") }
    ],
    [
      { text: menuButtonText(language, "advertise") },
      { text: menuButtonText(language, "invite") }
    ],
    [
      { text: tr(language, "backMain"), style: "primary" },
      { text: menuButtonText(language, "help") }
    ]
  ];
  if (isAdmin) rows.push([{ text: menuButtonText(language, "admin") }]);
  rows.push([{ text: tr(language, "closeMenu"), style: "danger" }]);
  return { keyboard: rows, resize_keyboard: true, one_time_keyboard: false, is_persistent: true };
}

// Automatic translation has been removed. Language dictionaries are maintained manually.
async function ensureLanguageDictionary(_env, _requestedLanguage) {
  return;
}

async function getUser(env, userId) {
  return await getJSON(env, `user:${userId}`, {
    id: String(userId),
    language: "fa",
    language_selected: false,
    blocked: false,
    joined: false,
    created_at: now()
  });
}

async function saveUser(env, user) {
  await putJSON(env, `user:${user.id}`, user);
}

async function ensureUser(env, from) {
  const user = await getUser(env, from.id);
  const originalUserJson = JSON.stringify(user);
  user.id = String(from.id);
   if (from.username) user.username = from.username;
  if (from.first_name) user.first_name = from.first_name;
  if (from.language_code) user.telegram_language_code = from.language_code;
  if (typeof from.is_bot === "boolean") user.is_bot = from.is_bot;
  user.language = normalizeLanguage(user.language);
  await ensureLanguageDictionary(env, user.language);
  if (!Array.isArray(user.favorites)) user.favorites = [];
  if (!Array.isArray(user.history)) user.history = [];
  if (!Array.isArray(user.invited_users)) user.invited_users = [];
  if (user.movies_received === undefined) user.movies_received = 0;
  if (user.movie_limit_announced_through === undefined) user.movie_limit_announced_through = 0;
  if (user.movie_limit_approved_through === undefined) {
    user.movie_limit_approved_through = user.movie_limit_unlocked
      ? Math.floor(Number(user.movies_received || 0) / MOVIE_RECEIVE_LIMIT) * MOVIE_RECEIVE_LIMIT
      : 0;
  }
  delete user.movie_limit_unlocked;
  if (user.unique_views === undefined) user.unique_views = 0;
  if (user.ratings === undefined) user.ratings = 0;
  if (user.valid_invites === undefined) user.valid_invites = 0;
  if (user.notifications === undefined) user.notifications = true;
  if (!user.created_at) user.created_at = now();
  if (!user.last_active) user.last_active = now();
  if (JSON.stringify(user) !== originalUserJson) await saveUser(env, user);
  await activatePendingAdminUsername(env, user);
  return user;
}

async function getAllUsers(env) {
     const users = [];
  let cursor;
  do {
    const result = await env.BOT_DATA.list({
      prefix: "user:",
      limit: 1000,
      ...(cursor ? { cursor } : {})
    });
    for (const key of result.keys || []) {
      const user = await getJSON(env, key.name, null);
      if (user) users.push(user);
    }
    cursor = result.list_complete ? undefined : result.cursor;
  } while (cursor);
  return users;
}

/* =========================================================
   Membership
========================================================= */

async function checkMembership(env, userId) {
  try {
    const result = await telegram(env, "getChatMember", {
      chat_id: CHANNEL_ID,
      user_id: Number(userId)
    });
    if (!result.ok) return false;
    return ["creator", "administrator", "member"].includes(result.result.status);
  } catch {
    return false;
  }
}

async function sendMembershipMessage(env, chatId, language) {
  const languageSafe = normalizeLanguage(language);
  await ensureLanguageDictionary(env, languageSafe);
  await telegram(env, "sendMessage", {
    chat_id: chatId,
    text: tr(languageSafe, "joinText"),
    reply_markup: {
      inline_keyboard: [
        [{ text: tr(languageSafe, "join"), url: CHANNEL_LINK }],
        [{ text: tr(languageSafe, "check"), callback_data: "check_membership" }]
      ]
    }
  });
}

/* =========================================================
   Admin access
========================================================= */

async function approvedAdmins(env) {
  const list = await getJSON(env, "admin:approved", []);
  return Array.isArray(list) ? list.map(String) : [];
}

async function isAnyAdmin(env, userId) {
  if (isMainAdmin(env, userId)) return true;
  const list = await approvedAdmins(env);
  return list.includes(String(userId));
}

// Admins do not need to join the public channel to use management or archive tools.
async function hasMembershipOrAdminAccess(env, userId) {
  if (await isAnyAdmin(env, userId)) return true;
  return await checkMembership(env, userId);
}

async function activatePendingAdminUsername(env, user) {
  const username = String(user?.username || "").replace(/^@/, "").toLowerCase();
  if (!username || isMainAdmin(env, user.id)) return false;
  const pending = await getJSON(env, "admin:pending_usernames", []);
  if (!Array.isArray(pending) || !pending.length) return false;
  const pendingLifetime = 24 * 60 * 60 * 1000;
  const alive = pending.filter(item => now() - Number(item.created_at || 0) <= pendingLifetime);
  if (alive.length !== pending.length) await putJSON(env, "admin:pending_usernames", alive);
  const matching = alive.filter(item => String(item.username || "").toLowerCase() === username);
  if (!matching.length) return false;

  const admins = await approvedAdmins(env);
  if (!admins.includes(String(user.id))) admins.push(String(user.id));
  await putJSON(env, "admin:approved", admins);
  await putJSON(env, "admin:pending_usernames", pending.filter(item => String(item.username || "").toLowerCase() !== username));

  user.blocked = false;
  user.admin_added_at = now();
  user.admin_added_by = String(matching[0].added_by || "main_admin");
  await saveUser(env, user);
  await logAction(env, matching[0].added_by || "main_admin", "admin_added_by_username", {
    target: String(user.id), username
  });
  await notifyMainAdmins(env, `✅ مدیر جدید از طریق نام کاربری فعال شد.\n👤 @${username}\n🆔 ${user.id}`);
  await telegram(env, "sendMessage", {
    chat_id: user.id,
    text: "✅ دسترسی مدیر ربات SUPER MAN برای شما فعال شد. برای ورود به پنل، /start را بفرستید."
  }).catch(() => {});
  return true;
}

/* =========================================================
   Menu / start / language
========================================================= */

async function sendWelcomeIfNeeded(env, chatId, user) {
  if (user.welcome_sent_at) return;
  const name = String(user.first_name || (langOf(user) === "fa" ? "دوست" : "Friend"))
    .replace(/[\r\n]+/g, " ").slice(0, 80);
  const result = await telegram(env, "sendMessage", {
    chat_id: chatId,
    text: replaceText(tr(user, "welcome"), { name })
  });
  if (result?.ok) {
    user.welcome_sent_at = now();
    await saveUser(env, user);
  }
}

async function sendMainMenu(env, chatId, user) {
  const language = langOf(user);
  const admin = await isAnyAdmin(env, user.id);
  await sendSectionSticker(env, chatId, "menu");
  await telegram(env, "sendMessage", {
    chat_id: chatId,
    text: tr(user, "menuHint"),
    reply_markup: bottomMenu(language)
  });
  return admin;
}

async function showLanguagePicker(env, chatId) {
  const rows = [];
  for (let index = 0; index < LANGUAGE_OPTIONS.length; index += 3) {
    rows.push(LANGUAGE_OPTIONS.slice(index, index + 3).map((item, column) => ({
      text: item.label,
      callback_data: `lang:${item.code}`,
      style: ["danger", "primary", "success"][column]
    })));
  }
  await telegram(env, "sendMessage", {
    chat_id: chatId,
    text: "🌐 Please choose your language:",
    reply_markup: { inline_keyboard: rows }
  });
}

/* =========================================================
   Referral
========================================================= */

async function registerPendingReferral(env, user, parameter, firstStart) {
  if (!firstStart) return;
  const value = String(parameter || "");
  if (!value.startsWith("ref_")) return;
  const inviterId = value.slice(4).trim();
  if (!inviterId || inviterId === String(user.id)) return;
  if (user.pending_referrer || user.referral_completed) return;
  const raw = await env.BOT_DATA.get(`user:${inviterId}`);
  if (!raw) return;
  let inviter;
  try {
    inviter = JSON.parse(raw);
  } catch {
    return;
  }
  if (!inviter || inviter.blocked) return;
  user.pending_referrer = String(inviterId);
  await saveUser(env, user);
}

async function completeReferral(env, user) {
  if (user.referral_completed || !user.pending_referrer) return false;
  const inviterId = String(user.pending_referrer);
  if (inviterId === String(user.id)) return false;

  const creditKey = `ref:credited:${user.id}`;
  if (await env.BOT_DATA.get(creditKey)) {
    user.referral_completed = true;
    user.referrer_id = inviterId;
    delete user.pending_referrer;
    await saveUser(env, user);
    return false;
  }

  const raw = await env.BOT_DATA.get(`user:${inviterId}`);
  if (!raw) return false;
  let inviter;
  try {
    inviter = JSON.parse(raw);
  } catch {
    return false;
  }
  if (!inviter || inviter.blocked) return false;

  inviter.valid_invites = Number(inviter.valid_invites || 0) + 1;
  inviter.invited_users = Array.isArray(inviter.invited_users) ? inviter.invited_users : [];
  if (!inviter.invited_users.includes(String(user.id))) inviter.invited_users.push(String(user.id));
  if (inviter.valid_invites >= REFERRAL_REWARD) inviter.no_cooldown = true;
  await saveUser(env, inviter);

  await env.BOT_DATA.put(creditKey, inviterId);
  user.referral_completed = true;
  user.referrer_id = inviterId;
  delete user.pending_referrer;
  await saveUser(env, user);

  await ensureLanguageDictionary(env, inviter.language);
  const text = `${tr(inviter, "inviteTitle")}\n\n${replaceText(tr(inviter, "inviteCount"), { n: inviter.valid_invites })}`;
  if (inviter.notifications !== false) await telegram(env, "sendMessage", { chat_id: inviter.id, text }).catch(() => {});
  return true;
}

async function showInvite(env, chatId, user) {
  let username = "";
  try {
    const result = await telegram(env, "getMe", {});
    if (result.ok && result.result?.username) username = String(result.result.username);
  } catch {}

  if (!username) {
    await telegram(env, "sendMessage", { chat_id: chatId, text: tr(user, "inviteUnavailable") });
    return;
  }

  const link = `https://t.me/${username}?start=ref_${user.id}`;
  await telegram(env, "sendMessage", {
    chat_id: chatId,
    text: `${tr(user, "inviteTitle")}\n\n🔗 ${link}\n\n${replaceText(tr(user, "inviteCount"), { n: user.valid_invites || 0 })}\n${tr(user, "inviteReward")}`
  });
}

/* =========================================================
   Movies
========================================================= */

const MOVIE_CATEGORIES = new Set(["amateur", "professional"]);

function normalizeMovieCategory(category) {
  const value = String(category || "").toLowerCase();
  return MOVIE_CATEGORIES.has(value) ? value : "uncategorized";
}

function adminMovieCategoryLabel(category) {
  return category === "amateur" ? "🎞 آماتور" : category === "professional" ? "🎬 حرفه‌ای" : "⚪ دسته‌بندی‌نشده";
}


const CUSTOM_CATEGORY_KEY = "custom:categories";
const CATEGORY_COLORS = {
  blue: { style: "primary", label: "🔵 آبی" },
  green: { style: "success", label: "🟢 سبز" },
  red: { style: "danger", label: "🔴 قرمز" }
};

async function getCustomCategories(env) {
  const value = await getJSON(env, CUSTOM_CATEGORY_KEY, []);
  return Array.isArray(value) ? value.filter(item => item && /^c[a-z0-9]{5,24}$/.test(String(item.id || ""))) : [];
}

async function saveCustomCategories(env, categories) {
  await putJSON(env, CUSTOM_CATEGORY_KEY, Array.isArray(categories) ? categories : []);
}

function customCategoryVisibleTo(category, language) {
  if (!category) return false;
  return category.scope === "all" || normalizeLanguage(category.language) === normalizeLanguage(language);
}

function customCategoryLabel(category, language) {
  const lang = normalizeLanguage(language);
  return String(category?.labels?.[lang] || category?.name || "دسته‌بندی").slice(0, 60);
}

async function getVisibleCustomCategories(env, language) {
  const categories = await getCustomCategories(env);
  return categories.filter(category => customCategoryVisibleTo(category, language));
}

async function findCustomCategory(env, categoryId) {
  const categories = await getCustomCategories(env);
  return categories.find(item => String(item.id) === String(categoryId)) || null;
}

function isCustomCategoryId(value) {
  return /^c[a-z0-9]{5,24}$/.test(String(value || ""));
}

function movieHasCategory(movie, categoryId) {
  const id = String(categoryId || "");
  return String(movie?.category || "") === id ||
    (Array.isArray(movie?.categories) && movie.categories.map(String).includes(id));
}

function toggleMovieCategory(movie, categoryId) {
  const id = String(categoryId || "");
  const list = Array.isArray(movie.categories) ? movie.categories.map(String) : [];
  const assigned = movieHasCategory(movie, id);
  if (assigned) {
    movie.categories = list.filter(item => item !== id);
    if (String(movie.category || "") === id) {
      movie.category = movie.categories.find(item => MOVIE_CATEGORIES.has(item)) || "uncategorized";
    }
  } else {
    movie.categories = [...new Set([...list, id])];
  }
  if (!movie.categories.length) delete movie.categories;
  return !assigned;
}

function categoryColorStyle(color) {
  return CATEGORY_COLORS[String(color || "blue")]?.style || "primary";
}

function visibleCategoryIds(categories) {
  return new Set(categories.map(item => String(item.id)));
}

async function getSeenMovieIds(env, userId, movies = []) {
  const key = `seen_movies:${userId}`;
  const raw = await env.BOT_DATA.get(key);
  if (raw !== null && raw !== undefined) {
    try {
      const value = JSON.parse(raw);
      return new Set(Array.isArray(value) ? value.map(String) : []);
    } catch {
      return new Set();
    }
  }

  // One-time migration: the previous version stored permanent unique-view keys.
  // Migrate both movie IDs and file fingerprints to avoid duplicate archive entries.
  const migrated = [];
  for (const movie of movies) {
    if (await env.BOT_DATA.get(`view:${movie.id}:${userId}`)) {
      migrated.push(String(movie.id));
      if (movie.file_id) migrated.push(`file:${movie.file_id}`);
      if (movie.file_unique_id) migrated.push(`unique:${movie.file_unique_id}`);
    }
  }
  if (migrated.length) await putJSON(env, key, migrated);
  return new Set(migrated);
}

async function markMovieSeen(env, userId, movie) {
  const key = `seen_movies:${userId}`;
  const seen = await getJSON(env, key, []);
  const ids = Array.isArray(seen) ? seen.map(String) : [];
  const fingerprints = [String(movie.id)];
  if (movie.file_id) fingerprints.push(`file:${movie.file_id}`);
  if (movie.file_unique_id) fingerprints.push(`unique:${movie.file_unique_id}`);
  let changed = false;
  for (const fingerprint of fingerprints) {
    if (!ids.includes(fingerprint)) {
      ids.push(fingerprint);
      changed = true;
    }
  }
  if (changed) await putJSON(env, key, ids);
}

async function getMovies(env) {
  return await getJSON(env, "movies", []);
}

async function saveMovies(env, movies) {
  await putJSON(env, "movies", movies);
}

async function findMovie(env, movieId) {
  const movies = await getMovies(env);
  return movies.find(movie => String(movie.id) === String(movieId)) || null;
}

async function addMovie(env, movie) {
  const movies = await getMovies(env);
  movie.featured = Boolean(movie.featured);
  movie.views = Number(movie.views || 0);
  movies.push(movie);
  await saveMovies(env, movies);
  return movie;
}

async function deletePrefixKeys(env, prefix) {
  let cursor;
  do {
    const page = await env.BOT_DATA.list({ prefix, limit: 1000, ...(cursor ? { cursor } : {}) });
    const names = (page.keys || []).map(item => item.name);
    if (names.length) await Promise.all(names.map(name => env.BOT_DATA.delete(name)));
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
}

async function deleteMovie(env, movieId) {
  const movies = await getMovies(env);
  await saveMovies(env, movies.filter(movie => String(movie.id) !== String(movieId)));
  await deleteKey(env, `ratings:${movieId}`);
  await deletePrefixKeys(env, `rating:${movieId}:`);
}

async function movieRatingInfo(env, movieId) {
  // Each user's vote is stored under its own KV key. This avoids overwriting
  // another user's vote when several people rate a movie at nearly the same time.
  const ratings = [];
  let cursor;
  do {
    const page = await env.BOT_DATA.list({
      prefix: `rating:${movieId}:`,
      limit: 1000,
      ...(cursor ? { cursor } : {})
    });
    const names = (page.keys || []).map(item => item.name);
    for (let i = 0; i < names.length; i += 50) {
      const batch = await Promise.all(names.slice(i, i + 50).map(name => env.BOT_DATA.get(name)));
      for (const raw of batch) {
        const value = Number(raw);
        if (Number.isInteger(value) && value >= 1 && value <= 5) ratings.push(value);
      }
    }
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);

  // Backward compatibility for old movie records created before per-user vote keys.
  if (!ratings.length) {
    const legacy = await getJSON(env, `ratings:${movieId}`, []);
    if (Array.isArray(legacy)) {
      for (const raw of legacy) {
        const value = Number(raw);
        if (Number.isInteger(value) && value >= 1 && value <= 5) ratings.push(value);
      }
    }
  }
  const count = ratings.length;
  const average = count ? ratings.reduce((sum, value) => sum + value, 0) / count : 0;
  return { count, average };
}

async function hasRated(env, movieId, userId) {
  return Boolean(await env.BOT_DATA.get(`rating:${movieId}:${userId}`));
}

async function recordUniqueView(env, user, movieId) {
  const key = `view:${movieId}:${user.id}`;
  if (await env.BOT_DATA.get(key)) return false;
  await env.BOT_DATA.put(key, String(now()));

  const movies = await getMovies(env);
  const index = movies.findIndex(movie => String(movie.id) === String(movieId));
  if (index !== -1) {
    movies[index].views = Number(movies[index].views || 0) + 1;
    await saveMovies(env, movies);
  }

  user.unique_views = Number(user.unique_views || 0) + 1;
  await saveUser(env, user);
  return true;
}

function isPhotoMedia(media) {
  return String(media?.type || "") === "photo";
}

function mediaDeleteDelay(media) {
  return isPhotoMedia(media) ? PHOTO_AUTO_DELETE_TIME : AUTO_DELETE_TIME;
}

const PHOTO_DELETE_NOTICE = {
  fa: "⏱ این عکس پس از ۱۰ ثانیه حذف می‌شود.", en: "⏱ This photo will be deleted after 10 seconds.",
  es: "⏱ Esta foto se eliminará en 10 segundos.", tr: "⏱ Bu fotoğraf 10 saniye sonra silinecek.",
  ar: "⏱ سيتم حذف هذه الصورة بعد 10 ثوانٍ.", ru: "⏱ Это фото будет удалено через 10 секунд.",
  fr: "⏱ Cette photo sera supprimée dans 10 secondes.", de: "⏱ Dieses Foto wird nach 10 Sekunden gelöscht.",
  nl: "⏱ Deze foto wordt na 10 seconden verwijderd.", zh: "⏱ 此照片将在 10 秒后删除。",
  ko: "⏱ 이 사진은 10초 후 삭제됩니다.", ja: "⏱ この写真は10秒後に削除されます。",
  hi: "⏱ यह फ़ोटो 10 सेकंड बाद हटा दी जाएगी।", ur: "⏱ یہ تصویر 10 سیکنڈ بعد حذف ہو جائے گی۔",
  id: "⏱ Foto ini akan dihapus setelah 10 detik.", pt: "⏱ Esta foto será apagada após 10 segundos.",
  it: "⏱ Questa foto verrà eliminata dopo 10 secondi.", sw: "⏱ Picha hii itafutwa baada ya sekunde 10.",
  am: "⏱ ይህ ፎቶ ከ10 ሰከንድ በኋላ ይሰረዛል።", af: "⏱ Hierdie foto word ná 10 sekondes verwyder.",
  he: "⏱ התמונה תימחק לאחר 10 שניות.", uk: "⏱ Це фото буде видалено через 10 секунд.",
  uz: "⏱ Bu surat 10 soniyadan keyin o‘chiriladi.", az: "⏱ Bu şəkil 10 saniyədən sonra silinəcək."
};
const PHOTO_DELETED_TEXT = {
  fa: "🗑️ عکس حذف شد. برای دریافت دوباره، دکمه زیر را بزنید.",
  en: "🗑️ The photo was deleted. Tap below to receive it again.",
  es: "🗑️ La foto se eliminó. Pulsa abajo para recibirla de nuevo.",
  tr: "🗑️ Fotoğraf silindi. Yeniden almak için aşağıya dokunun.",
  ar: "🗑️ تم حذف الصورة. اضغط أدناه لاستلامها مجدداً.",
  ru: "🗑️ Фото удалено. Нажмите ниже, чтобы получить его снова.",
  fr: "🗑️ La photo a été supprimée. Appuyez ci-dessous pour la recevoir à nouveau.",
  de: "🗑️ Das Foto wurde gelöscht. Tippe unten, um es erneut zu erhalten.",
  nl: "🗑️ De foto is verwijderd. Tik hieronder om deze opnieuw te ontvangen.",
  zh: "🗑️ 照片已删除。点击下方按钮即可再次接收。",
  ko: "🗑️ 사진이 삭제되었습니다. 아래 버튼을 눌러 다시 받으세요.",
  ja: "🗑️ 写真が削除されました。下のボタンを押すともう一度受け取れます。",
  hi: "🗑️ फ़ोटो हटा दी गई है। इसे फिर से पाने के लिए नीचे टैप करें।",
  ur: "🗑️ تصویر حذف کر دی گئی۔ دوبارہ حاصل کرنے کے لیے نیچے بٹن دبائیں۔",
  id: "🗑️ Foto telah dihapus. Ketuk tombol di bawah untuk menerimanya lagi.",
  pt: "🗑️ A foto foi apagada. Toque abaixo para recebê-la novamente.",
  it: "🗑️ La foto è stata eliminata. Tocca qui sotto per riceverla di nuovo.",
  sw: "🗑️ Picha imefutwa. Gusa kitufe kilicho hapa chini ili kuipokea tena.",
  am: "🗑️ ፎቶው ተሰርዟል። እንደገና ለማግኘት ከታች ያለውን ቁልፍ ይጫኑ።",
  af: "🗑️ Die foto is uitgevee. Tik hieronder om dit weer te ontvang.",
  he: "🗑️ התמונה נמחקה. לחצו למטה כדי לקבל אותה שוב.",
  uk: "🗑️ Фото видалено. Натисніть нижче, щоб отримати його знову.",
  uz: "🗑️ Surat o‘chirildi. Uni qayta olish uchun quyidagi tugmani bosing.",
  az: "🗑️ Şəkil silindi. Yenidən almaq üçün aşağıdakı düyməyə toxunun."
};
const PHOTO_RESEND_TEXT = {
  fa: "🔄 دریافت دوباره عکس", en: "🔄 Get the photo again", es: "🔄 Recibir la foto otra vez",
  tr: "🔄 Fotoğrafı tekrar al", ar: "🔄 استلام الصورة مجدداً", ru: "🔄 Получить фото снова",
  fr: "🔄 Recevoir la photo à nouveau", de: "🔄 Foto erneut erhalten", nl: "🔄 Foto opnieuw ontvangen",
  zh: "🔄 再次获取照片", ko: "🔄 사진 다시 받기", ja: "🔄 写真をもう一度受け取る",
  hi: "🔄 फ़ोटो फिर से पाएँ", ur: "🔄 تصویر دوبارہ حاصل کریں", id: "🔄 Dapatkan foto lagi",
  pt: "🔄 Receber a foto novamente", it: "🔄 Ricevi di nuovo la foto", sw: "🔄 Pokea picha tena",
  am: "🔄 ፎቶውን እንደገና ይቀበሉ", af: "🔄 Kry die foto weer", he: "🔄 קבלו את התמונה שוב",
  uk: "🔄 Отримати фото знову", uz: "🔄 Suratni qayta olish", az: "🔄 Şəkli yenidən al"
};

function mediaDeleteNotice(user, media) {
  if (isPhotoMedia(media)) return PHOTO_DELETE_NOTICE[langOf(user)] || PHOTO_DELETE_NOTICE.en;
  return tr(user, "deleteNotice");
}

function mediaDeletedText(user, media) {
  if (isPhotoMedia(media)) return PHOTO_DELETED_TEXT[langOf(user)] || PHOTO_DELETED_TEXT.en;
  return tr(user, "deleted");
}

function mediaResendText(user, media) {
  if (isPhotoMedia(media)) return PHOTO_RESEND_TEXT[langOf(user)] || PHOTO_RESEND_TEXT.en;
  return tr(user, "resend");
}

async function recordHistory(env, user, media) {
  const movieId = typeof media === "object" ? media.id : media;
  const cutoff = now() - HISTORY_TTL;
  user.history = (Array.isArray(user.history) ? user.history : [])
    .filter(item => Number(item.at || 0) >= cutoff && String(item.movie_id) !== String(movieId));
  user.history.unshift({ movie_id: String(movieId), at: now(), type: isPhotoMedia(media) ? "photo" : "video" });
  user.history = user.history.slice(0, 100);
  // The 50-item quota counts video deliveries only. Photos never consume it.
  if (!isPhotoMedia(media)) user.movies_received = Number(user.movies_received || 0) + 1;
  user.last_active = now();
  await saveUser(env, user);
}

function cleanMovieCaptionBase(caption) {
  const metadataLine = /^(?:(?:👁\s*)?(?:بازدید|views)\s*[:：]|(?:⭐\s*)?(?:امتیاز|rating)\s*[:：]|(?:👥\s*)?(?:رأی|رای|votes)\s*[:：]|(?:🌍\s*)?(?:کشور|country)\s*[:：]|🌍\s*.+|🆔\s*|(?:📢\s*)?@Super_Pump2|(?:🤖\s*)?@superman456bot|𝗦𝘂𝗽𝗲𝗿\s+𝗠𝗮𝗻|SUPER\s+MAN|⏱\s*(?:این فیلم بعد|this movie will be deleted)|🗑\s*(?:فیلم حذف شد|movie deleted))/i;
  return String(caption || "")
    .split(/\r?\n/)
    .filter(line => !metadataLine.test(line.trim()))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function escapeHtmlText(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function truncateEscapedHtmlText(value, maxLength) {
  if (maxLength <= 0) return "";
  let result = "";
  for (const character of String(value || "")) {
    const escaped = escapeHtmlText(character);
    if (result.length + escaped.length > maxLength) break;
    result += escaped;
  }
  return result.trimEnd();
}

async function buildMovieCaption(env, movie, user, { includeDeleteNotice = true, ratingInfo = null } = {}) {
  const info = ratingInfo || await movieRatingInfo(env, movie.id);
  const metadataOnly = Boolean(movie.metadata_only);
  const originalBase = metadataOnly ? "" : cleanMovieCaptionBase(movie.caption);
  const base = originalBase || (metadataOnly ? "" : `🎬 ${tr(user, "movieDefaultTitle")}`);
  const fixedLines = [
    `👁 ${escapeHtmlText(tr(user, "movieViewsLabel"))}: ${Number(movie.views || 0)}`,
    `⭐ ${escapeHtmlText(tr(user, "movieRatingLabel"))}: ${info.average ? info.average.toFixed(1) : "0.0"}/5`,
    `👥 ${escapeHtmlText(tr(user, "movieVotesLabel"))}: ${Number(info.count || 0)}`,
    "",
    '<a href="https://t.me/superman456bot">𝗦𝘂𝗽𝗲𝗿 𝗠𝗮𝗻</a> .= <a href="https://t.me/Super_Pump2">𝗣𝘂𝗠𝗽</a>'
  ];
  const fixedContent = fixedLines.join("\n");
  const notice = includeDeleteNotice ? escapeHtmlText(mediaDeleteNotice(user, movie)) : "";
  const noticeSuffix = notice ? `\n\n${notice}` : "";
  const basePrefixLength = base ? 2 : 0;
  const availableForBase = Math.max(0, 1024 - fixedContent.length - noticeSuffix.length - basePrefixLength);
  const safeBase = base ? truncateEscapedHtmlText(base, availableForBase) : "";
  const content = safeBase ? `${safeBase}\n\n${fixedContent}` : fixedContent;
  return `${content}${noticeSuffix}`.slice(0, 1024);
}
async function movieKeyboard(env, user, movieId, { ratedOverride = null } = {}) {
  const rated = ratedOverride === null
    ? await hasRated(env, movieId, user.id)
    : Boolean(ratedOverride);
  const favorite = user.favorites.map(String).includes(String(movieId));
  const rows = [
    [
      { text: favorite ? tr(user, "removeFavorite") : tr(user, "addFavorite"), callback_data: `movie:fav:${favorite ? "remove" : "add"}:${movieId}` },
      { text: tr(user, "again"), callback_data: `movie:again:${movieId}` }
    ],
    [
      { text: tr(user, "report"), callback_data: `movie:report:${movieId}` },
      { text: tr(user, "changeMovieCategory"), callback_data: "moviecat:choose" }
    ]
  ];
  if (!rated) {
    rows.push([
      { text: "⭐ 1", callback_data: `movie:rate:${movieId}:1` },
      { text: "⭐ 2", callback_data: `movie:rate:${movieId}:2` },
      { text: "⭐ 3", callback_data: `movie:rate:${movieId}:3` },
      { text: "⭐ 4", callback_data: `movie:rate:${movieId}:4` },
      { text: "⭐ 5", callback_data: `movie:rate:${movieId}:5` }
    ]);
  }
  return { inline_keyboard: rows };
}

async function sendRawMovie(env, chatId, movie, replyMarkup = null) {
  const data = {
    chat_id: chatId,
    protect_content: false,
    ...(typeof movie.caption === "string" && movie.caption.trim() ? { caption: movie.caption } : {}),
    ...(movie.caption_parse_mode ? { parse_mode: movie.caption_parse_mode } : {}),
    ...(replyMarkup ? { reply_markup: replyMarkup } : {})
  };
  if (movie.type === "photo") return await telegram(env, "sendPhoto", { ...data, photo: movie.file_id });
  if (movie.type === "document") return await telegram(env, "sendDocument", { ...data, document: movie.file_id });
  return await telegram(env, "sendVideo", { ...data, video: movie.file_id });
}

async function scheduleMovieDeletion(env, job) {
  const namespace = env.MOVIE_DELETION;
  if (!namespace || typeof namespace.idFromName !== "function" || typeof namespace.get !== "function") {
    throw new Error("MOVIE_DELETION binding is missing on this Worker deployment.");
  }
  if (job?.chat_id === undefined || job?.message_id === undefined || !job?.movie_id || !job?.user_id) {
    throw new Error("Movie deletion job is missing chat/message/movie/user identifiers.");
  }
  const id = namespace.idFromName(`movie:${job.chat_id}:${job.message_id}`);
  const stub = namespace.get(id);
  const response = await stub.fetch("https://movie-deletion.internal/schedule", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...job, scheduled_at: Date.now() })
  });
  const body = await response.text().catch(() => "");
  if (!response.ok) {
    throw new Error(`Durable Object did not accept the deletion job (${response.status}): ${body}`);
  }
  console.log("Movie deletion scheduled:", job.chat_id, job.message_id, body);
  return true;
}

function nextMovieApprovalThreshold(user) {
  return Math.max(0, Number(user.movie_limit_approved_through || 0)) + MOVIE_RECEIVE_LIMIT;
}

function movieLimitIsDue(user) {
  return Number(user.movies_received || 0) >= nextMovieApprovalThreshold(user);
}

async function enforceMovieReceiveLimit(env, chatId, user) {
  if (isMainAdmin(env, user.id) || !movieLimitIsDue(user)) return false;
  const pendingUnlock = await findPendingLimitUnlock(env, user);
  const count = Number(user.movies_received || 0);
  let text;
  if (pendingUnlock) {
    text = tr(user, "limitWaitingApproval");
  } else {
    const milestone = Math.floor(count / MOVIE_RECEIVE_LIMIT) * MOVIE_RECEIVE_LIMIT;
    const fullNotice = replaceText(tr(user, "movieLimitReached"), { count: milestone || count });
    const alreadyNotified = Number(user.movie_limit_announced_through || 0) >= milestone;
    // The milestone/count is shown once; later attempts only repeat the action required.
    text = alreadyNotified ? fullNotice.split(/\n\n/).slice(1).join("\n\n") : fullNotice;
    if (!alreadyNotified) {
      const sent = await telegram(env, "sendMessage", { chat_id: chatId, text });
      if (sent?.ok) {
        user.movie_limit_announced_through = milestone || count;
        await saveUser(env, user);
      }
      return true;
    }
  }
  await telegram(env, "sendMessage", { chat_id: chatId, text });
  return true;
}

async function sendUserMovie(env, chatId, movie, user, ctx) {
  if (!movie) return null;
  if (!(await hasMembershipOrAdminAccess(env, user.id))) {
    await sendMembershipMessage(env, chatId, langOf(user));
    return null;
  }
  if (!isPhotoMedia(movie) && await enforceMovieReceiveLimit(env, chatId, user)) return null;

  const caption = await buildMovieCaption(env, movie, user);
  const markup = await movieKeyboard(env, user, movie.id);
  let result;
  try {
    result = await sendRawMovie(env, chatId, { ...movie, caption, caption_parse_mode: "HTML" }, markup);
  } catch (error) {
    result = {
      ok: false,
      description: String(error?.message || error || "Network error while sending archived media.").slice(0, 500)
    };
  }
  if (!result?.ok || !result.result?.message_id) {
    console.error("Movie delivery failed:", {
      movie_id: String(movie.id),
      media_type: String(movie.type || "video"),
      chat_id: String(chatId),
      error_code: result?.error_code || null,
      description: String(result?.description || "Telegram did not return a message_id").slice(0, 500)
    });
    await telegram(env, "sendMessage", {
      chat_id: chatId,
      text: tr(user, "movieDeliveryFailed")
    }).catch(error => console.error("Movie delivery failure notice could not be sent:", error));
    return result || { ok: false, description: "Movie delivery returned no result." };
  }

  const receivedBefore = Number(user.movies_received || 0);
  await markMovieSeen(env, user.id, movie);
  await recordHistory(env, user, movie);
  await recordUniqueView(env, user, movie.id);

  const receivedAfter = Number(user.movies_received || 0);
  const approvedThrough = Number(user.movie_limit_approved_through || 0);
  if (
    !isMainAdmin(env, user.id) &&
    receivedAfter > receivedBefore &&
    receivedAfter >= nextMovieApprovalThreshold(user) &&
    receivedAfter % MOVIE_RECEIVE_LIMIT === 0 &&
    receivedAfter > approvedThrough
  ) {
    const sent = await telegram(env, "sendMessage", {
      chat_id: chatId,
      text: replaceText(tr(user, "movieLimitReached"), { count: receivedAfter })
    }).catch(error => {
      console.error("Movie limit notice error:", error);
      return null;
    });
    if (sent?.ok) {
      user.movie_limit_announced_through = receivedAfter;
      await saveUser(env, user);
    }
  }

  const messageId = result.result.message_id;
  const refreshedMovie = await findMovie(env, movie.id) || movie;
  const refreshedCaption = await buildMovieCaption(env, refreshedMovie, user);
  await telegram(env, "editMessageCaption", {
    chat_id: chatId,
    message_id: messageId,
    caption: refreshedCaption,
    parse_mode: "HTML",
    reply_markup: markup
  }).catch(() => {});

  try {
    await scheduleMovieDeletion(env, {
      chat_id: chatId,
      message_id: messageId,
      movie_id: String(movie.id),
      user_id: String(user.id),
      media_type: isPhotoMedia(movie) ? "photo" : "video",
      delete_after_ms: mediaDeleteDelay(movie)
    });
  } catch (error) {
    console.error("Movie deletion scheduling error:", error);
    // Do not hide a broken deletion setup from the operators.
    await notifyMainAdmins(env, `⚠️ خطا در زمان‌بندی حذف خودکار فیلم

شناسه چت: ${chatId}
شناسه پیام: ${messageId}
خطا: ${String(error?.message || error).slice(0, 700)}

Binding و migration مربوط به MOVIE_DELETION را در نسخه Production بررسی کنید.`);
  }
  return result;
}

async function showMovieCategoryPicker(env, chatId, user, page = 0) {
  const current = String(user.movie_category || "");
  const visible = await getVisibleCustomCategories(env, langOf(user));
  const pageSize = 12;
  const totalPages = Math.max(1, Math.ceil(visible.length / pageSize));
  const safePage = Math.max(0, Math.min(Number(page) || 0, totalPages - 1));
  const rows = [
    [{ text: `${current === "amateur" ? "✅ " : ""}${tr(user, "movieCategoryAmateur")}`, callback_data: "moviecat:set:amateur", style: "primary" }],
    [{ text: `${current === "professional" ? "✅ " : ""}${tr(user, "movieCategoryProfessional")}`, callback_data: "moviecat:set:professional", style: "primary" }]
  ];
  for (const category of visible.slice(safePage * pageSize, safePage * pageSize + pageSize)) {
    rows.push([{ text: `${current === String(category.id) ? "✅ " : ""}${customCategoryLabel(category, langOf(user))}`, callback_data: `moviecat:set:${category.id}`, style: categoryColorStyle(category.color) }]);
  }
  const nav = [];
  if (safePage > 0) nav.push({ text: "⬅️", callback_data: `moviecat:page:${safePage - 1}` });
  if (safePage < totalPages - 1) nav.push({ text: "➡️", callback_data: `moviecat:page:${safePage + 1}` });
  if (nav.length) rows.push(nav);
  await telegram(env, "sendMessage", {
    chat_id: chatId,
    text: tr(user, "movieCategoryPrompt"),
    reply_markup: { inline_keyboard: rows }
  });
}

async function handleMovieCategoryCallback(env, callback, ctx) {
  const user = await ensureUser(env, callback.from);
  const chatId = callback.message?.chat?.id || callback.from.id;
  const parts = String(callback.data || "").split(":");
  if (!(await hasMembershipOrAdminAccess(env, user.id))) {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: tr(user, "notMember"), show_alert: true });
    await sendMembershipMessage(env, chatId, langOf(user));
    return;
  }
  if (parts[1] === "choose") {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await showMovieCategoryPicker(env, chatId, user);
    return;
  }
  if (parts[1] === "page") {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await showMovieCategoryPicker(env, chatId, user, Number(parts[2] || 0));
    return;
  }
  const requestedCategory = String(parts[2] || "");
  let category = MOVIE_CATEGORIES.has(requestedCategory) ? requestedCategory : null;
  if (!category && isCustomCategoryId(requestedCategory)) {
    const custom = await findCustomCategory(env, requestedCategory);
    if (custom && customCategoryVisibleTo(custom, langOf(user))) category = requestedCategory;
  }
  if (!category) {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "❌", show_alert: true });
    return;
  }
  user.movie_category = category;
  await saveUser(env, user);
  await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "✅" });
  await getMovieForUser(env, chatId, user, ctx);
}

async function findPendingLimitUnlock(env, user) {
  const pending = await getPending(env);
  const request = pending.find(item =>
    item.for_limit_unlock && String(item.user_id) === String(user.id)
  );
  if (request) {
    if (String(user.movie_limit_pending_id || "") !== String(request.id)) {
      user.movie_limit_pending_id = String(request.id);
      await saveUser(env, user);
    }
    return request;
  }
  if (user.movie_limit_pending_id) {
    delete user.movie_limit_pending_id;
    await saveUser(env, user);
  }
  return null;
}

async function getMovieForUser(env, chatId, user, ctx) {
  if (!(await hasMembershipOrAdminAccess(env, user.id))) {
    await sendMembershipMessage(env, chatId, langOf(user));
    return;
  }

  const selectedCategory = String(user.movie_category || "");
  let selectedCategoryValid = MOVIE_CATEGORIES.has(selectedCategory);
  if (!selectedCategoryValid && isCustomCategoryId(selectedCategory)) {
    const selectedCustom = await findCustomCategory(env, selectedCategory);
    selectedCategoryValid = Boolean(selectedCustom && customCategoryVisibleTo(selectedCustom, langOf(user)));
  }
  if (!selectedCategoryValid) {
    delete user.movie_category;
    await saveUser(env, user);
    await showMovieCategoryPicker(env, chatId, user);
    return;
  }

  const cooldownKey = `cooldown:${user.id}`;
  const last = await env.BOT_DATA.get(cooldownKey);
  const unlimited = isMainAdmin(env, user.id) || Number(user.valid_invites || 0) >= REFERRAL_REWARD;
  if (!unlimited && last) {
    const elapsed = now() - Number(last);
    if (elapsed < MOVIE_COOLDOWN) {
      const remaining = Math.ceil((MOVIE_COOLDOWN - elapsed) / 1000);
      await telegram(env, "sendMessage", { chat_id: chatId, text: replaceText(tr(user, "wait"), { n: remaining }) });
      return;
    }
  }

  const allMovies = await getMovies(env);
  const categoryMovies = allMovies.filter(movie => movieHasCategory(movie, selectedCategory));
  const seen = await getSeenMovieIds(env, user.id, allMovies);
  const unseen = categoryMovies.filter(movie =>
    !seen.has(String(movie.id)) &&
    !seen.has(`file:${movie.file_id || ""}`) &&
    !seen.has(`unique:${movie.file_unique_id || ""}`)
  );
  if (!unseen.length) {
    await telegram(env, "sendMessage", {
      chat_id: chatId,
      text: tr(user, "movieEmpty"),
      reply_markup: {
        inline_keyboard: [
          [{ text: tr(user, "restartMovies"), callback_data: "archive:restart" }],
          [{ text: tr(user, "changeMovieCategory"), callback_data: "moviecat:choose" }]
        ]
      }
    });
    return;
  }

  let availableMedia = unseen;
  if (!isMainAdmin(env, user.id) && movieLimitIsDue(user)) {
    // Once the video quota is reached, photos remain available and do not unlock or consume video quota.
    availableMedia = unseen.filter(item => isPhotoMedia(item));
    if (!availableMedia.length) {
      await enforceMovieReceiveLimit(env, chatId, user);
      return;
    }
  }
  const movie = availableMedia[Math.floor(Math.random() * availableMedia.length)];
  const sent = await sendUserMovie(env, chatId, movie, user, ctx);
  if (sent?.ok && !unlimited) {
    await env.BOT_DATA.put(cooldownKey, String(now()), { expirationTtl: 60 });
  }
}

async function rateMovie(env, callback, movieId, rating) {
  const user = await ensureUser(env, callback.from);
  const movie = await findMovie(env, movieId);
  if (!movie || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    await telegram(env, "answerCallbackQuery", {
      callback_query_id: callback.id,
      text: "❌ این فیلم یا امتیاز معتبر نیست.",
      show_alert: true
    });
    return;
  }

  const key = `rating:${movieId}:${user.id}`;
  if (await env.BOT_DATA.get(key)) {
    await telegram(env, "answerCallbackQuery", {
      callback_query_id: callback.id,
      text: tr(user, "alreadyRated"),
      show_alert: true
    });
    return;
  }

  // Read the current summary before writing the vote, then calculate an
  // optimistic caption so the user sees the new total immediately despite KV propagation.
  const previous = await movieRatingInfo(env, movieId);
  await env.BOT_DATA.put(key, String(rating));
  user.ratings = Number(user.ratings || 0) + 1;
  await saveUser(env, user);
  const updatedInfo = {
    count: previous.count + 1,
    average: ((previous.average * previous.count) + rating) / (previous.count + 1)
  };

  await telegram(env, "answerCallbackQuery", {
    callback_query_id: callback.id,
    text: tr(user, "rateSaved")
  });
  if (callback.message?.message_id && callback.message?.chat?.id) {
    const markup = await movieKeyboard(env, user, movieId, { ratedOverride: true });
    const caption = await buildMovieCaption(env, movie, user, { ratingInfo: updatedInfo });
    const edited = await telegram(env, "editMessageCaption", {
      chat_id: callback.message.chat.id,
      message_id: callback.message.message_id,
      caption,
      parse_mode: "HTML",
      reply_markup: markup
    });
    if (!edited?.ok) console.error("Movie rating caption update failed:", edited?.description || "unknown error");
  }
}

async function addFavorite(env, user, movieId) {
  if (!await findMovie(env, movieId)) return false;
  user.favorites = Array.isArray(user.favorites) ? user.favorites : [];
  if (!user.favorites.map(String).includes(String(movieId))) user.favorites.push(String(movieId));
  await saveUser(env, user);
  return true;
}

async function removeFavorite(env, user, movieId) {
  user.favorites = (Array.isArray(user.favorites) ? user.favorites : []).filter(id => String(id) !== String(movieId));
  await saveUser(env, user);
}

async function showFavorites(env, chatId, user) {
  const movies = await getMovies(env);
  const list = user.favorites.map(id => movies.find(movie => String(movie.id) === String(id))).filter(Boolean);
  if (!list.length) {
    await telegram(env, "sendMessage", { chat_id: chatId, text: tr(user, "favoritesEmpty") });
    return;
  }
  const rows = list.slice(0, 50).map((movie, index) => ([{
    text: `🎬 ${tr(user, "movieNumber")} ${index + 1}`,
    callback_data: `favorite:view:${movie.id}`
  }]));
  await telegram(env, "sendMessage", {
    chat_id: chatId,
    text: `${tr(user, "favoritesTitle")}\n\n📚 ${list.length}`,
    reply_markup: { inline_keyboard: rows }
  });
}

/* =========================================================
   Movie reports
========================================================= */

async function reportMovie(env, callback, movieId, reason) {
  const report = {
    id: randomId(),
    movie_id: String(movieId),
    user_id: String(callback.from.id),
    reason,
    created_at: now(),
    status: "open"
  };
  await putJSON(env, `report:${report.id}`, report);
  await notifyMainAdmins(env, `🚫 گزارش فیلم\n\n🎬 ${movieId}\n👤 ${callback.from.id}\n⚠️ ${reason}`);
  const user = await ensureUser(env, callback.from);
  await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: tr(user, "reportSaved") });
}

async function showReportMenu(env, callback, movieId) {
  const user = await ensureUser(env, callback.from);
  await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
  await telegram(env, "sendMessage", {
    chat_id: callback.message.chat.id,
    text: tr(user, "reportTitle"),
    reply_markup: {
      inline_keyboard: [
        [
          { text: `🚫 ${tr(user, "reportBroken")}`, callback_data: `movie:report:${movieId}:broken` },
          { text: `❌ ${tr(user, "reportWrong")}`, callback_data: `movie:report:${movieId}:wrong` }
        ],
        [
          { text: `🔁 ${tr(user, "reportDuplicate")}`, callback_data: `movie:report:${movieId}:duplicate` },
          { text: `⚠️ ${tr(user, "reportOther")}`, callback_data: `movie:report:${movieId}:other` }
        ]
      ]
    }
  });
}

/* =========================================================
   Movie submission / pending queue
========================================================= */

async function getPending(env) {
  const list = await getJSON(env, "pending_movies", []);
  return Array.isArray(list) ? list : [];
}

async function savePending(env, list) {
  await putJSON(env, "pending_movies", list);
}

async function saveSubmittedMovie(env, message, user) {
  let type = null;
  let fileId = null;
  let fileUniqueId = null;
  if (Array.isArray(message.photo) && message.photo.length) {
    type = "photo";
    const photo = message.photo[message.photo.length - 1];
    fileId = photo.file_id;
    fileUniqueId = photo.file_unique_id || null;
  } else if (message.video?.file_id) {
    type = "video";
    fileId = message.video.file_id;
    fileUniqueId = message.video.file_unique_id || null;
  } else if (message.document?.file_id && /^video\//i.test(String(message.document.mime_type || ""))) {
    // Telegram may deliver a video sent as a file in the document field.
    type = "document";
    fileId = message.document.file_id;
    fileUniqueId = message.document.file_unique_id || null;
  }
  if (!fileId) return null;

  const forLimitUnlock =
    type !== "photo" &&
    !isMainAdmin(env, user.id) &&
    movieLimitIsDue(user);

  const movie = {
    id: randomId(),
    file_id: fileId,
    ...(fileUniqueId ? { file_unique_id: fileUniqueId } : {}),
    type,
    // Submitter captions are intentionally discarded; accepted movies show only SUPER MAN metadata.
    caption: "",
    metadata_only: true,
    ...(forLimitUnlock ? { for_limit_unlock: true } : {}),
    user_id: String(user.id),
    added_at: new Date().toISOString(),
    views: 0,
    featured: false
  };
  const pending = await getPending(env);
  pending.push(movie);
  await savePending(env, pending);
  return movie;
}

async function sendSubmittedMovieToAdmin(env, adminId, movie) {
  await telegram(env, "sendMessage", {
    chat_id: adminId,
    text: `${movie.for_limit_unlock ? "🔓 درخواست برداشتن محدودیت دریافت فیلم\n\n" : movie.type === "photo" ? "🖼 عکس جدید برای بررسی\n\n" : "📥 ویدیوی جدید برای بررسی\n\n"}👤 کاربر: ${movie.user_id}\n🕐 ${movie.added_at}`,
    reply_markup: {
      inline_keyboard: [[
        { text: "✅ تأیید", callback_data: `pending:approve:${movie.id}` },
        { text: "❌ رد", callback_data: `pending:reject:${movie.id}` }
      ]]
    }
  });
  await sendRawMovie(env, adminId, movie).catch(() => {});
}

async function handleSubmittedMovie(env, message) {
  const user = await ensureUser(env, message.from);
  if (user.blocked) {
    await telegram(env, "sendMessage", { chat_id: message.chat.id, text: tr(user, "blocked") });
    return;
  }

  const isSubmittedPhoto = Array.isArray(message.photo) && message.photo.length > 0;
  const limitUnlockRequired =
    !isSubmittedPhoto &&
    !isMainAdmin(env, user.id) &&
    movieLimitIsDue(user);

  if (limitUnlockRequired) {
    const existingRequest = await findPendingLimitUnlock(env, user);
    if (existingRequest) {
      await telegram(env, "sendMessage", {
        chat_id: message.chat.id,
        text: tr(user, "limitWaitingApproval")
      });
      return;
    }
  }

  const movie = await saveSubmittedMovie(env, message, user);
  if (!movie) return;
  if (movie.for_limit_unlock) {
    user.movie_limit_pending_id = String(movie.id);
    await saveUser(env, user);
  }
  const receivedText = movie.for_limit_unlock
    ? tr(user, "limitVideoSubmitted")
    : langOf(user) === "fa"
      ? `✅ ${movie.type === "photo" ? "عکس" : "ویدیو"} دریافت شد و برای بررسی ارسال شد.\nمی‌توانید فایل بعدی را هم بفرستید؛ برای پایان /cancel را ارسال کنید.`
      : langOf(user) === "en"
        ? `✅ Your ${movie.type === "photo" ? "photo" : "video"} was received and sent for review.\nYou can send the next item without opening the menu again. Send /cancel when finished.`
        : `${tr(user, "movieReceived")}\n\nYou can send another item without opening the menu again. Send /cancel when finished.`;
  await telegram(env, "sendMessage", {
    chat_id: message.chat.id,
    text: receivedText
  });
  await Promise.all((await getAllAdminIds(env)).map(adminId => sendSubmittedMovieToAdmin(env, adminId, movie).catch(error => {
    console.error("Submitted movie notification error:", adminId, error);
  })));
}

async function approvePending(env, movieId, selectedCategories) {
  const requested = Array.isArray(selectedCategories) ? selectedCategories.map(String) : [String(selectedCategories || "")];
  const uniqueRequested = [...new Set(requested.filter(Boolean))];
  const customCategories = await getCustomCategories(env);
  const allowedCustomIds = new Set(customCategories.map(item => String(item.id)));
  const categoryIds = uniqueRequested.filter(id => MOVIE_CATEGORIES.has(id) || allowedCustomIds.has(id));
  if (!categoryIds.length) return null;

  const list = await getPending(env);
  const index = list.findIndex(movie => String(movie.id) === String(movieId));
  if (index === -1) return null;
  const movie = list[index];
  list.splice(index, 1);
  await savePending(env, list);

  const userId = movie.user_id;
  const unlockLimit = Boolean(movie.for_limit_unlock);
  delete movie.user_id;
  delete movie.for_limit_unlock;
  delete movie.review_categories;
  movie.categories = categoryIds;
  movie.category = categoryIds.find(id => MOVIE_CATEGORIES.has(id)) || "uncategorized";
  await addMovie(env, movie);

  if (unlockLimit && userId) {
    const targetUser = await getUser(env, userId);
    const approvedThrough = Math.floor(Number(targetUser.movies_received || 0) / MOVIE_RECEIVE_LIMIT) * MOVIE_RECEIVE_LIMIT;
    targetUser.movie_limit_approved_through = Math.max(
      Number(targetUser.movie_limit_approved_through || 0),
      approvedThrough
    );
    delete targetUser.movie_limit_unlocked;
    delete targetUser.movie_limit_pending_id;
    await saveUser(env, targetUser);
  }

  movie.user_id = userId;
  movie.limit_unlocked_approved = unlockLimit;
  return movie;
}
async function rejectPending(env, movieId) {
  const list = await getPending(env);
  const index = list.findIndex(movie => String(movie.id) === String(movieId));
  if (index === -1) return null;
  const movie = list[index];
  list.splice(index, 1);
  await savePending(env, list);
  if (movie.for_limit_unlock && movie.user_id) {
    const targetUser = await getUser(env, movie.user_id);
    if (String(targetUser.movie_limit_pending_id || "") === String(movie.id)) {
      delete targetUser.movie_limit_pending_id;
      await saveUser(env, targetUser);
    }
  }
  return movie;
}
async function showPendingCategoryPicker(env, chatId, movieId, page = 0, messageId = null) {
  const pending = await getPending(env);
  const movie = pending.find(item => String(item.id) === String(movieId));
  if (!movie) {
    await telegram(env, "sendMessage", { chat_id: chatId, text: "❌ این مورد دیگر در صف بررسی نیست." });
    return;
  }

  const customCategories = await getCustomCategories(env);
  const categories = [
    { id: "amateur", label: "🎞 آماتور" },
    { id: "professional", label: "🎬 حرفه‌ای" },
    ...customCategories.map(category => ({
      id: String(category.id),
      label: `📂 ${customCategoryLabel(category, "fa")}`
    }))
  ];
  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(categories.length / pageSize));
  const safePage = Math.max(0, Math.min(Number(page) || 0, totalPages - 1));
  const selected = new Set(Array.isArray(movie.review_categories) ? movie.review_categories.map(String) : []);
  const visible = categories.slice(safePage * pageSize, safePage * pageSize + pageSize);
  const rows = visible.map(category => [{
    text: `${selected.has(category.id) ? "✅" : "▫️"} ${category.label}`.slice(0, 60),
    callback_data: `pending:toggle:${movie.id}:${category.id}:${safePage}`
  }]);
  const navigation = [];
  if (safePage > 0) navigation.push({ text: "⬅️ قبلی", callback_data: `pending:page:${movie.id}:${safePage - 1}` });
  if (safePage < totalPages - 1) navigation.push({ text: "بعدی ➡️", callback_data: `pending:page:${movie.id}:${safePage + 1}` });
  if (navigation.length) rows.push(navigation);
  rows.push([{ text: `✅ تأیید نهایی (${selected.size})`, callback_data: `pending:final:${movie.id}` }]);
  rows.push([{ text: "❌ رد فیلم", callback_data: `pending:reject:${movie.id}` }]);

  const text = `📂 انتخاب دسته‌بندی فیلم\n\nیک یا چند دسته را انتخاب کنید. دسته‌های انتخاب‌شده با ✅ مشخص می‌شوند.\n\nتعداد انتخاب‌شده: ${selected.size}\nصفحه ${safePage + 1} از ${totalPages}\n\nپس از انتخاب دسته‌ها، «تأیید نهایی» را بزنید.`;
  const markup = { inline_keyboard: rows };
  if (messageId) {
    const edited = await telegram(env, "editMessageText", {
      chat_id: chatId,
      message_id: messageId,
      text,
      reply_markup: markup
    });
    if (edited?.ok) return;
    console.error("Pending category picker edit failed:", edited?.description || "unknown error");
  }
  await telegram(env, "sendMessage", { chat_id: chatId, text, reply_markup: markup });
}

async function showPendingList(env, chatId) {
  const list = await getPending(env);
  if (!list.length) {
    await telegram(env, "sendMessage", { chat_id: chatId, text: "📭 فیلمی در انتظار تأیید نیست." });
    return;
  }
  for (const [index, movie] of list.entries()) {
    await telegram(env, "sendMessage", {
      chat_id: chatId,
      text: `📥 ${movie.type === "photo" ? "عکس" : "ویدیو"} شماره ${index + 1}\n\n👤 کاربر: ${movie.user_id}\n🕐 ${movie.added_at || "-"}`,
      reply_markup: {
        inline_keyboard: [[
          { text: "✅ تأیید", callback_data: `pending:approve:${movie.id}` },
          { text: "❌ رد", callback_data: `pending:reject:${movie.id}` }
        ]]
      }
    });
    await sendRawMovie(env, chatId, movie).catch(error => {
      console.error("Pending movie preview error:", movie.id, error);
    });
  }
}

/* =========================================================
   Admin movie list
========================================================= */

function movieListKeyboard(movies, page, filter = "all") {
  const totalPages = Math.max(1, Math.ceil(movies.length / MOVIE_PAGE_SIZE));
  const safePage = Math.max(0, Math.min(page, totalPages - 1));
  const start = safePage * MOVIE_PAGE_SIZE;
  const rows = [
    [
      { text: `📚 همه`, callback_data: "adminmovie:list:all:0" },
      { text: `🎞 آماتور`, callback_data: "adminmovie:list:amateur:0" },
      { text: `🎬 حرفه‌ای`, callback_data: "adminmovie:list:professional:0" }
    ],
    [{ text: "⚪ دسته‌بندی‌نشده", callback_data: "adminmovie:list:uncategorized:0" }]
  ];
  rows.push(...movies.slice(start, start + MOVIE_PAGE_SIZE).map((movie, index) => ([
    {
      text: `${movie.featured ? "⭐" : movie.type === "photo" ? "🖼" : "🎬"} ${adminMovieCategoryLabel(normalizeMovieCategory(movie.category))} · ${movie.type === "photo" ? "عکس" : "ویدیو"} ${start + index + 1}`,
      callback_data: `adminmovie:view:${movie.id}:${safePage}`
    },
    {
      text: "🗑 حذف",
      callback_data: `adminmovie:deleteask:${movie.id}:${safePage}`
    }
  ])));

  const nav = [];
  if (safePage > 0) nav.push({ text: "⬅️ قبلی", callback_data: `adminmovie:list:${filter}:${safePage - 1}` });
  if (safePage < totalPages - 1) nav.push({ text: "بعدی ➡️", callback_data: `adminmovie:list:${filter}:${safePage + 1}` });
  if (nav.length) rows.push(nav);
  rows.push([{ text: "🔙 پنل مدیریت", callback_data: "admin:panel" }]);
  return { inline_keyboard: rows };
}

async function showAdminMovies(env, chatId, page = 0, filter = "all") {
  const allMovies = await getMovies(env);
  const safeFilter = ["all", "amateur", "professional", "uncategorized"].includes(filter) ? filter : "all";
  const movies = safeFilter === "all"
    ? allMovies
    : safeFilter === "uncategorized"
      ? allMovies.filter(movie => normalizeMovieCategory(movie.category) === "uncategorized" && !(Array.isArray(movie.categories) && movie.categories.length))
      : allMovies.filter(movie => movieHasCategory(movie, safeFilter));
  const totalPages = Math.max(1, Math.ceil(movies.length / MOVIE_PAGE_SIZE));
  const safePage = Math.max(0, Math.min(page, totalPages - 1));
  const filterName = ({ all: "همه فیلم‌ها", amateur: "فیلم‌های آماتور", professional: "فیلم‌های حرفه‌ای", uncategorized: "فیلم‌های دسته‌بندی‌نشده" })[safeFilter];
  await telegram(env, "sendMessage", {
    chat_id: chatId,
    text: `🎬 مدیریت آرشیو فیلم‌ها

📂 بخش: ${filterName}
📚 تعداد: ${movies.length}
📄 صفحه ${safePage + 1} از ${totalPages}

برای دسته‌بندی هر فیلم، آن را باز کنید.`,
    reply_markup: movieListKeyboard(movies, safePage, safeFilter)
  });
}

async function showAdminMovie(env, callback, movieId, page, answerCallback = true) {
  const movie = await findMovie(env, movieId);
  if (!movie) {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "❌ فیلم پیدا نشد.", show_alert: true });
    return;
  }
  if (answerCallback) await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
  const adminUser = await ensureUser(env, callback.from);
  const caption = await buildMovieCaption(env, movie, adminUser, { includeDeleteNotice: false });
  const assignedCustom = await getCustomCategories(env);
  const assignedLabels = assignedCustom.filter(item => movieHasCategory(movie, item.id)).map(item => customCategoryLabel(item, "fa"));
  const assignedBuiltins = ["amateur", "professional"].filter(item => movieHasCategory(movie, item)).map(adminMovieCategoryLabel);
  await telegram(env, "sendMessage", {
    chat_id: callback.message.chat.id,
    text: `📂 دسته‌های این فیلم: ${[...assignedBuiltins, ...assignedLabels].join("، ") || "⚪ بدون دسته"}`
  });
  await sendRawMovie(env, callback.message.chat.id, { ...movie, caption, caption_parse_mode: "HTML" }, {
    inline_keyboard: [
      [
        { text: `${movieHasCategory(movie, "amateur") ? "✅ " : "▫️ "}🎞 آماتور`, callback_data: `adminmovie:category:${movie.id}:amateur:${page}` },
        { text: `${movieHasCategory(movie, "professional") ? "✅ " : "▫️ "}🎬 حرفه‌ای`, callback_data: `adminmovie:category:${movie.id}:professional:${page}` }
      ],
      [{ text: "📚 مدیریت همه دسته‌بندی‌ها", callback_data: `adminmovie:cats:${movie.id}:0` }],
      [{ text: "✏️ ادیت", callback_data: `adminmovie:edit:${movie.id}:${page}` }],
      [{ text: "🗑 حذف فیلم", callback_data: `adminmovie:delete:${movie.id}:${page}` }],
      [{ text: movie.featured ? "☆ حذف پیشنهادی" : "⭐ پیشنهادی", callback_data: `adminmovie:featured:${movie.id}:${page}` }],
      [{ text: "🔙 بازگشت", callback_data: `adminmovie:list:${page}` }]
    ]
  });
}

async function askDeleteAdminMovie(env, callback, movieId, page = 0) {
  const chatId = callback.message.chat.id;
  const messageId = callback.message.message_id;
  const movie = await findMovie(env, movieId);
  if (!movie) {
    await telegram(env, "answerCallbackQuery", {
      callback_query_id: callback.id,
      text: "❌ فیلم پیدا نشد.",
      show_alert: true
    });
    return;
  }

  await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
  const title = String(movie.caption || `فیلم شماره ${movieId}`).slice(0, 600);
  const markup = {
    inline_keyboard: [
      [{ text: "✅ بله، حذف کن", callback_data: `adminmovie:deleteconfirm:${movieId}:${page}` }],
      [{ text: "❌ لغو", callback_data: `adminmovie:list:${page}` }]
    ]
  };
  const result = await telegram(env, "editMessageText", {
    chat_id: chatId,
    message_id: messageId,
    text: `❗ مطمئنی این فیلم حذف شود؟\n\n🎬 ${title}`,
    reply_markup: markup
  });
  if (!result.ok) {
    await telegram(env, "sendMessage", {
      chat_id: chatId,
      text: `❗ مطمئنی این فیلم حذف شود؟\n\n🎬 ${title}`,
      reply_markup: markup
    });
  }
}

async function confirmDeleteAdminMovie(env, callback, movieId, page = 0) {
  const chatId = callback.message.chat.id;
  const messageId = callback.message.message_id;
  const movie = await findMovie(env, movieId);
  const markup = { inline_keyboard: [[{ text: "🎬 بازگشت به لیست فیلم‌ها", callback_data: `adminmovie:list:${page}` }]] };
  await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });

  if (!movie) {
    const notFound = await telegram(env, "editMessageText", {
      chat_id: chatId,
      message_id: messageId,
      text: "❌ فیلم پیدا نشد یا قبلاً حذف شده است.",
      reply_markup: markup
    });
    if (!notFound.ok) await telegram(env, "sendMessage", { chat_id: chatId, text: "❌ فیلم پیدا نشد یا قبلاً حذف شده است.", reply_markup: markup });
    return;
  }

  await deleteMovie(env, movieId);
  await logAction(env, String(callback.from.id), "movie_deleted", { movie_id: String(movieId) });
  const title = String(movie.caption || `شماره ${movieId}`).slice(0, 300);
  const result = await telegram(env, "editMessageText", {
    chat_id: chatId,
    message_id: messageId,
    text: `🗑 فیلم «${title}» حذف شد.`,
    reply_markup: markup
  });
  if (!result.ok) {
    await telegram(env, "sendMessage", {
      chat_id: chatId,
      text: `🗑 فیلم «${title}» حذف شد.`,
      reply_markup: markup
    });
  }
}

async function toggleFeatured(env, movieId) {
  const movies = await getMovies(env);
  const movie = movies.find(item => String(item.id) === String(movieId));
  if (!movie) return false;
  movie.featured = !Boolean(movie.featured);
  await saveMovies(env, movies);
  return movie.featured;
}

/* =========================================================
   Movie requests
========================================================= */

async function createMovieRequest(env, user, name) {
  const title = String(name || "").trim();
  if (title.length < 2) return null;
  const list = await getJSON(env, "movie_requests", []);
  const requests = Array.isArray(list) ? list : [];
  let item = requests.find(x => String(x.name).toLowerCase() === title.toLowerCase() && x.status !== "rejected");
  if (!item) {
    item = {
      id: randomId(),
      name: title,
      user_id: String(user.id),
      votes: 1,
      voters: [String(user.id)],
      status: "pending",
      created_at: now()
    };
    requests.push(item);
  } else {
    item.voters = Array.isArray(item.voters) ? item.voters : [];
    if (!item.voters.includes(String(user.id))) {
      item.voters.push(String(user.id));
      item.votes = Number(item.votes || 0) + 1;
    }
  }
  await putJSON(env, "movie_requests", requests);
  return item;
}

async function voteMovieRequest(env, userId, requestId) {
  const list = await getJSON(env, "movie_requests", []);
  const requests = Array.isArray(list) ? list : [];
  const item = requests.find(x => String(x.id) === String(requestId));
  if (!item) return { ok: false, reason: "not_found" };
  item.voters = Array.isArray(item.voters) ? item.voters : [];
  const voterId = String(userId);
  const voteKey = `request_vote:${requestId}:${voterId}`;
  if (item.voters.map(String).includes(voterId) || await env.BOT_DATA.get(voteKey)) {
    // Backfill the per-user key for requests created by an older bot version.
    if (item.voters.map(String).includes(voterId)) await env.BOT_DATA.put(voteKey, "1");
    return { ok: false, reason: "duplicate", item };
  }
  await env.BOT_DATA.put(voteKey, "1");
  item.voters.push(voterId);
  item.votes = Math.max(0, Number(item.votes || 0)) + 1;
  await putJSON(env, "movie_requests", requests);
  return { ok: true, item };
}

function movieRequestRows(requests) {
  const pending = (Array.isArray(requests) ? requests : [])
    .filter(item => item.status === "pending")
    .sort((a, b) => Number(b.votes || 0) - Number(a.votes || 0))
    .slice(0, 20);
  return pending.map(item => ([{
    text: `🎬 ${item.name} — 🔥 ${item.votes || 0}`,
    callback_data: `request:vote:${item.id}`
  }]));
}

async function showMovieRequestList(env, chatId, language) {
  const list = await getJSON(env, "movie_requests", []);
  const rows = movieRequestRows(list);
  if (!rows.length) {
    await telegram(env, "sendMessage", { chat_id: chatId, text: tr(language, "noMovieRequests") });
    return;
  }
  await telegram(env, "sendMessage", {
    chat_id: chatId,
    text: tr(language, "movieRequestsTitle"),
    reply_markup: { inline_keyboard: rows }
  });
}

/* =========================================================
   Admin requests
========================================================= */

async function submitAdminRequest(env, user) {
  const language = langOf(user);
  if (await isAnyAdmin(env, user.id)) {
    await showAdminPanel(env, user.id, user);
    return;
  }

  const current = await getJSON(env, "admin:requests", []);
  const list = Array.isArray(current) ? current : [];
  if (list.some(item => String(item.user_id) === String(user.id) && item.status === "pending")) {
    await telegram(env, "sendMessage", { chat_id: user.id, text: tr(user, "adminPending") });
    return;
  }

  list.push({ id: randomId(), user_id: String(user.id), status: "pending", created_at: now() });
  await putJSON(env, "admin:requests", list);

  const adminRequestMessage = `🔐 درخواست Admin جدید\n\n👤 نام: ${user.first_name || "-"}\n🔖 یوزرنیم: ${user.username ? `@${user.username}` : "-"}\n🆔 ID: ${user.id}`;
  const adminRequestKeyboard = {
    inline_keyboard: [
      [{ text: "👤 مشاهده پروفایل", callback_data: `adminrequest:profile:${user.id}` }],
      [
        { text: "✅ تأیید", callback_data: `adminrequest:approve:${user.id}` },
        { text: "❌ رد", callback_data: `adminrequest:reject:${user.id}` }
      ]
    ]
  };
  await Promise.all(getMainAdminIds(env).map(chatId => telegram(env, "sendMessage", {
    chat_id: chatId,
    text: adminRequestMessage,
    reply_markup: adminRequestKeyboard
  }).catch(error => {
    console.error("Admin request notification error:", chatId, error);
    return null;
  })));

  await telegram(env, "sendMessage", { chat_id: user.id, text: tr(user, "adminRequestSent") });
}

async function reviewAdminRequest(env, callback, action, targetId) {
  if (!isMainAdmin(env, callback.from.id)) {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: tr("fa", "denied"), show_alert: true });
    return;
  }

  const current = await getJSON(env, "admin:requests", []);
  const list = Array.isArray(current) ? current : [];
  const item = list.find(request => String(request.user_id) === String(targetId) && request.status === "pending");
  if (!item) {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "❌ درخواست پیدا نشد.", show_alert: true });
    return;
  }

  item.status = action === "approve" ? "approved" : "rejected";
  item.reviewed_at = now();
  item.reviewed_by = String(callback.from.id);
  await putJSON(env, "admin:requests", list);

  if (action === "approve") {
    const admins = await approvedAdmins(env);
    if (!admins.includes(String(targetId))) admins.push(String(targetId));
    await putJSON(env, "admin:approved", admins);
  }

  await logAction(env, callback.from.id, `admin_request_${action}`, { target: String(targetId) });
  await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: action === "approve" ? "✅" : "❌" });

  const target = await getUser(env, targetId);
  await ensureLanguageDictionary(env, target.language);
  const text = action === "approve" ? tr(target, "adminApproved") : tr(target, "adminRejected");
  await telegram(env, "sendMessage", { chat_id: targetId, text }).catch(() => {});
  if (action === "approve") await sendMainMenu(env, targetId, target).catch(() => {});
}

async function showAdminRequests(env, chatId) {
  if (!isMainAdmin(env, chatId)) return;
  const list = await getJSON(env, "admin:requests", []);
  const pending = (Array.isArray(list) ? list : []).filter(item => item.status === "pending");
  if (!pending.length) {
    await telegram(env, "sendMessage", { chat_id: chatId, text: "📭 درخواست Admin در انتظار وجود ندارد." });
    return;
  }
  for (const item of pending) {
    const user = await getUser(env, item.user_id);
    await telegram(env, "sendMessage", {
      chat_id: chatId,
      text: `🔐 درخواست Admin\n\n👤 ${user.first_name || "-"}\n🔖 ${user.username ? `@${user.username}` : "-"}\n🆔 ${user.id}`,
      reply_markup: {
        inline_keyboard: [
          [{ text: "👤 مشاهده پروفایل", callback_data: `adminrequest:profile:${user.id}` }],
          [
            { text: "✅ تأیید", callback_data: `adminrequest:approve:${user.id}` },
            { text: "❌ رد", callback_data: `adminrequest:reject:${user.id}` }
          ]
        ]
      }
    });
  }
}

/* =========================================================
   Admin user list / profile
========================================================= */

async function showAdminUsers(env, chatId, page = 0) {
     const users = await getAllUsers(env);
  users.sort((a, b) => Number(b.created_at || 0) - Number(a.created_at || 0));
  const totalPages = Math.max(1, Math.ceil(users.length / USER_PAGE_SIZE));
  const safePage = Math.max(0, Math.min(Number(page) || 0, totalPages - 1));
  const start = safePage * USER_PAGE_SIZE;
  const current = users.slice(start, start + USER_PAGE_SIZE);
  const rows = current.map((user, index) => ([{
    text: `${user.blocked ? "🚫" : "👤"} ${start + index + 1}. ${String(user.first_name || user.username || user.id).slice(0, 30)}`,
    callback_data: `adminuser:view:${user.id}:${safePage}`
  }]));
  const nav = [];
  if (safePage > 0) nav.push({ text: "⬅️ قبلی", callback_data: `adminuser:list:${safePage - 1}` });
  if (safePage < totalPages - 1) nav.push({ text: "بعدی ➡️", callback_data: `adminuser:list:${safePage + 1}` });
  if (nav.length) rows.push(nav);
  rows.push([{ text: "🔙 پنل مدیریت", callback_data: "admin:panel" }]);

  const text = users.length
    ? `👥 لیست کاربران\n\nصفحه ${safePage + 1} از ${totalPages}\nتعداد کل: ${users.length}`
    : "📭 کاربری ثبت نشده است.";
  await telegram(env, "sendMessage", { chat_id: chatId, text, reply_markup: { inline_keyboard: rows } });
}

async function showUserProfileForAdmin(env, callback, targetId, page = 0) {
  if (!isMainAdmin(env, callback.from.id)) {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: tr("fa", "denied"), show_alert: true });
    return;
  }
  const user = await getUser(env, targetId);
  const admin = await getUser(env, callback.from.id);
  const isAdminUser = await isAnyAdmin(env, targetId);
  const language = langOf(admin);
  const targetLanguage = langOf(user);
  const targetLanguageNameFa = ({
    fa:"فارسی", en:"انگلیسی", ar:"عربی", tr:"ترکی", ru:"روسی", es:"اسپانیایی",
    fr:"فرانسوی", de:"آلمانی", nl:"هلندی", zh:"چینی", ko:"کره‌ای", ja:"ژاپنی",
    hi:"هندی", ur:"اردو", id:"اندونزیایی", pt:"پرتغالی", it:"ایتالیایی",
    sw:"سواحیلی", am:"امهری", af:"آفریکانس", he:"عبری", uk:"اوکراینی",
    uz:"ازبکی", az:"ترکی آذربایجانی"
  })[targetLanguage] || targetLanguage;
  const targetLanguageNameEn = ({
    fa:"Persian", en:"English", ar:"Arabic", tr:"Turkish", ru:"Russian", es:"Spanish",
    fr:"French", de:"German", nl:"Dutch", zh:"Mandarin Chinese", ko:"Korean", ja:"Japanese",
    hi:"Hindi", ur:"Urdu", id:"Indonesian", pt:"Portuguese", it:"Italian", sw:"Swahili",
    am:"Amharic", af:"Afrikaans", he:"Hebrew", uk:"Ukrainian", uz:"Uzbek", az:"Azerbaijani Turkish"
  })[targetLanguage] || targetLanguage;
  const text = language === "fa"
    ? [
        "👤 پروفایل کاربر", "",
        `👤 نام: ${user.first_name || "-"}`,
        `🔖 یوزرنیم: ${user.username ? `@${user.username}` : "-"}`,
        `🆔 ID: ${user.id}`,
        `🌐 زبان: ${targetLanguageNameFa}`,
        `📅 عضویت: ${user.created_at ? new Date(user.created_at).toLocaleString("fa-IR") : "-"}`,
        `🕐 آخرین فعالیت: ${user.last_active ? new Date(user.last_active).toLocaleString("fa-IR") : "-"}`,
        `🎬 فیلم‌های دریافت‌شده: ${user.movies_received || 0}`,
        `👁 بازدید یکتا: ${user.unique_views || 0}`,
        `⭐ امتیازهای ثبت‌شده: ${user.ratings || 0}`,
        `❤️ موردعلاقه‌ها: ${(user.favorites || []).length}`,
        `👥 دعوت موفق: ${user.valid_invites || 0}`,
        `🚫 وضعیت: ${user.blocked ? "بلاک" : "فعال"}`,
        `👑 Admin: ${isAdminUser ? "بله" : "خیر"}`
      ].join("\n")
    : [
        "👤 User Profile", "",
        `👤 Name: ${user.first_name || "-"}`,
        `🔖 Username: ${user.username ? `@${user.username}` : "-"}`,
        `🆔 ID: ${user.id}`,
        `🌐 Language: ${targetLanguageNameEn}`,
        `📅 Joined: ${user.created_at ? new Date(user.created_at).toLocaleString("en-GB") : "-"}`,
        `🕐 Last active: ${user.last_active ? new Date(user.last_active).toLocaleString("en-GB") : "-"}`,
        `🎬 Movies received: ${user.movies_received || 0}`,
        `👁 Unique views: ${user.unique_views || 0}`,
        `⭐ Ratings given: ${user.ratings || 0}`,
        `❤️ Favorites: ${(user.favorites || []).length}`,
        `👥 Successful invites: ${user.valid_invites || 0}`,
        `🚫 Status: ${user.blocked ? "Blocked" : "Active"}`,
        `👑 Admin: ${isAdminUser ? "Yes" : "No"}`
      ].join("\n");
  await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
  const userControls = [];
  if (!isAdminUser && !isMainAdmin(env, targetId)) {
    userControls.push([{
      text: user.blocked
        ? (language === "fa" ? "🟢 رفع مسدودی کاربر" : "🟢 Unblock User")
        : (language === "fa" ? "🚫 اخراج از ربات" : "🚫 Block from bot"),
      callback_data: `adminuser:toggle_block:${user.id}:${page}`
    }]);
  }
  userControls.push([{ text: language === "fa" ? "🔙 بازگشت به لیست کاربران" : "🔙 Back to users", callback_data: `adminuser:list:${page}` }]);
  await telegram(env, "sendMessage", {
    chat_id: callback.message.chat.id,
    text,
    reply_markup: { inline_keyboard: userControls }
  });
}

/* =========================================================
   Admin statistics / backup / health / logs
========================================================= */

async function logAction(env, actor, action, details = {}) {
  await putJSON(env, `log:${now()}:${randomId()}`, {
    at: now(), actor: String(actor), action, details
  });
}

async function getStats(env) {
  const users = await getAllUsers(env);
  const movies = await getMovies(env);
  const pending = await getPending(env);
  let ratings = 0;
  for (const movie of movies) ratings += (await movieRatingInfo(env, movie.id)).count;
  const favorites = users.reduce((sum, user) => sum + (Array.isArray(user.favorites) ? user.favorites.length : 0), 0);
  const active = users.filter(user => now() - Number(user.last_active || user.created_at || 0) < 24 * 60 * 60 * 1000).length;
  const views = movies.reduce((sum, movie) => sum + Number(movie.views || 0), 0);
  const invites = users.reduce((sum, user) => sum + Number(user.valid_invites || 0), 0);
  return { users: users.length, movies: movies.length, pending: pending.length, ratings, favorites, active, views, invites };
}

async function createBackup(env) {
  const payload = {
    created_at: now(),
    users: await getAllUsers(env),
    movies: await getMovies(env),
    pending: await getPending(env),
    requests: await getJSON(env, "movie_requests", []),
    admin_requests: await getJSON(env, "admin:requests", []),
    approved_admins: await approvedAdmins(env),
    advertisements: await getAdvertisements(env)
  };
  const key = `backup:${new Date().toISOString().replace(/[:.]/g, "-")}`;
  await putJSON(env, key, payload);
  await env.BOT_DATA.put("backup:last", key);
  return key;
}

async function healthCheck(env) {
  const result = { bot: Boolean(env.BOT_TOKEN), database: false, storage: false, webhook: true, backup: false };
  try {
    await env.BOT_DATA.get("health:test");
    result.database = true;
    result.storage = true;
    result.backup = Boolean(await env.BOT_DATA.get("backup:last"));
  } catch {}
  return result;
}

async function showCustomCategoryManagement(env, chatId, page = 0) {
  const categories = await getCustomCategories(env);
  const pageSize = 8;
  const totalPages = Math.max(1, Math.ceil(categories.length / pageSize));
  const safePage = Math.max(0, Math.min(Number(page) || 0, totalPages - 1));
  const visible = categories.slice(safePage * pageSize, safePage * pageSize + pageSize);
  const rows = [[{ text: "➕ ساخت دسته‌بندی جدید", callback_data: "admin:cat:create", style: "success" }]];
  for (const category of visible) {
    const scope = category.scope === "all" ? "🌐 همه زبان‌ها" : `🔤 ${LANGUAGE_OPTIONS.find(x => x.code === category.language)?.label || category.language}`;
    const color = CATEGORY_COLORS[category.color]?.label || CATEGORY_COLORS.blue.label;
    rows.push([
      { text: `📂 ${customCategoryLabel(category, "fa")}`, callback_data: `admin:cat:info:${category.id}` },
      { text: "🎞 افزودن فیلم", callback_data: `admin:cat:movies:${category.id}:0` },
      { text: "✏️ نام", callback_data: `admin:cat:rename:${category.id}` }
    ]);
    rows.push([
      { text: scope, callback_data: `admin:cat:scope:${category.id}` },
      { text: color, callback_data: `admin:cat:color:${category.id}` },
      { text: "🗑 حذف", callback_data: `admin:cat:delete:${category.id}`, style: "danger" }
    ]);
  }
  if (!visible.length) rows.push([{ text: "هنوز دسته‌بندی دلخواهی ساخته نشده است.", callback_data: "admin:cat:noop" }]);
  const navigation = [];
  if (safePage > 0) navigation.push({ text: "⬅️ قبلی", callback_data: `admin:cat:list:${safePage - 1}` });
  if (safePage < totalPages - 1) navigation.push({ text: "بعدی ➡️", callback_data: `admin:cat:list:${safePage + 1}` });
  if (navigation.length) rows.push(navigation);
  rows.push([{ text: "🔙 پنل مدیریت", callback_data: "admin:panel" }]);
  await telegram(env, "sendMessage", {
    chat_id: chatId,
    text: `📂 مدیریت دسته‌بندی‌های دلخواه\n\nتعداد دسته‌ها: ${categories.length}\nصفحه ${safePage + 1} از ${totalPages}\n\nهر دسته می‌تواند عمومی یا مخصوص یک زبان باشد. هر فیلم هم می‌تواند هم‌زمان در چند دسته قرار بگیرد.`,
    reply_markup: { inline_keyboard: rows }
  });
}

async function showMoviesForCustomCategory(env, chatId, categoryId, page = 0) {
  const category = await findCustomCategory(env, categoryId);
  if (!category) {
    await telegram(env, "sendMessage", { chat_id: chatId, text: "❌ دسته‌بندی پیدا نشد." });
    return;
  }
  const movies = await getMovies(env);
  const pageSize = 12;
  const totalPages = Math.max(1, Math.ceil(movies.length / pageSize));
  const safePage = Math.max(0, Math.min(Number(page) || 0, totalPages - 1));
  const visible = movies.slice(safePage * pageSize, safePage * pageSize + pageSize);
  const rows = visible.map(movie => {
    const title = String(movie.title || movie.caption || movie.name || `فیلم ${movie.id}`).replace(/[\r\n]+/g, " ").slice(0, 38);
    return [{
      text: `${movieHasCategory(movie, categoryId) ? "✅" : "▫️"} ${title}`,
      callback_data: `admin:cat:movie_toggle:${categoryId}:${movie.id}:${safePage}`
    }];
  });
  if (!visible.length) rows.push([{ text: "هنوز فیلمی در آرشیو ثبت نشده است.", callback_data: "admin:cat:noop" }]);
  const navigation = [];
  if (safePage > 0) navigation.push({ text: "⬅️ قبلی", callback_data: `admin:cat:movies:${categoryId}:${safePage - 1}` });
  if (safePage < totalPages - 1) navigation.push({ text: "بعدی ➡️", callback_data: `admin:cat:movies:${categoryId}:${safePage + 1}` });
  if (navigation.length) rows.push(navigation);
  rows.push([{ text: "🔙 بازگشت به دسته‌بندی‌ها", callback_data: "admin:categories" }]);
  await telegram(env, "sendMessage", {
    chat_id: chatId,
    text: `🎞 انتخاب فیلم برای دسته «${customCategoryLabel(category, "fa")}»\n\nروی هر فیلم بزنید تا به این دسته اضافه یا از آن حذف شود.\n✅ یعنی فیلم در این دسته قرار دارد.\nصفحه ${safePage + 1} از ${totalPages}`,
    reply_markup: { inline_keyboard: rows }
  });
}

async function toggleMovieInCustomCategory(env, callback, categoryId, movieId, page = 0) {
  const category = await findCustomCategory(env, categoryId);
  const movies = await getMovies(env);
  const movie = movies.find(item => String(item.id) === String(movieId));
  if (!category || !movie) {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "❌ دسته یا فیلم پیدا نشد.", show_alert: true });
    return;
  }
  const added = toggleMovieCategory(movie, categoryId);
  await saveMovies(env, movies);
  await logAction(env, callback.from.id, added ? "movie_added_to_custom_category" : "movie_removed_from_custom_category", {
    movie_id: movieId,
    category_id: categoryId
  });
  await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: added ? "✅ فیلم به دسته اضافه شد." : "✅ فیلم از دسته حذف شد." });
  await showMoviesForCustomCategory(env, callback.message.chat.id, categoryId, page);
}

async function showCategoryScopePicker(env, chatId, categoryId, mode = "create") {
  const prefix = mode === "create" ? "admin:cat:create_scope" : "admin:cat:scope_set";
  await telegram(env, "sendMessage", {
    chat_id: chatId,
    text: "🌐 این دسته‌بندی برای چه کسانی نمایش داده شود؟",
    reply_markup: {
      inline_keyboard: [
        [{ text: "🌐 همه زبان‌ها", callback_data: `${prefix}:${categoryId}:all`, style: "success" }],
        [{ text: "🔤 فقط یک زبان", callback_data: `${prefix}:${categoryId}:language`, style: "primary" }],
        [{ text: "🔙 بازگشت", callback_data: "admin:categories" }]
      ]
    }
  });
}

async function showCategoryLanguagePicker(env, chatId, categoryId, mode = "create") {
  const rows = [];
  for (let i = 0; i < LANGUAGE_OPTIONS.length; i += 3) {
    rows.push(LANGUAGE_OPTIONS.slice(i, i + 3).map(item => ({
      text: item.label,
      callback_data: mode === "create"
        ? `admin:cat:create_lang:${categoryId}:${item.code}`
        : `admin:cat:scope_lang:${categoryId}:${item.code}`
    })));
  }
  rows.push([{ text: "🔙 بازگشت", callback_data: "admin:categories" }]);
  await telegram(env, "sendMessage", {
    chat_id: chatId,
    text: "🔤 زبان اختصاصی این دسته‌بندی را انتخاب کنید:",
    reply_markup: { inline_keyboard: rows }
  });
}

async function showCategoryColorPicker(env, chatId, categoryId, mode = "create") {
  const prefix = mode === "create" ? "admin:cat:create_color" : "admin:cat:setcolor";
  await telegram(env, "sendMessage", {
    chat_id: chatId,
    text: "🎨 رنگ دکمه را انتخاب کنید:",
    reply_markup: {
      inline_keyboard: [[
        { text: "🔵 آبی", callback_data: `${prefix}:${categoryId}:blue`, style: "primary" },
        { text: "🟢 سبز", callback_data: `${prefix}:${categoryId}:green`, style: "success" },
        { text: "🔴 قرمز", callback_data: `${prefix}:${categoryId}:red`, style: "danger" }
      ]]
    }
  });
}

async function showMovieExtraCategories(env, chatId, movieId, page = 0) {
  const movie = await findMovie(env, movieId);
  if (!movie) {
    await telegram(env, "sendMessage", { chat_id: chatId, text: "❌ فیلم پیدا نشد." });
    return;
  }
  const categories = await getCustomCategories(env);
  const pageSize = 12;
  const totalPages = Math.max(1, Math.ceil(categories.length / pageSize));
  const safePage = Math.max(0, Math.min(Number(page) || 0, totalPages - 1));
  const visible = categories.slice(safePage * pageSize, safePage * pageSize + pageSize);
  const rows = [
    [{ text: `${movieHasCategory(movie, "amateur") ? "✅ " : "▫️ "}🎞 آماتور`, callback_data: `adminmovie:togglecat:${movieId}:amateur:${safePage}`, style: "primary" }],
    [{ text: `${movieHasCategory(movie, "professional") ? "✅ " : "▫️ "}🎬 حرفه‌ای`, callback_data: `adminmovie:togglecat:${movieId}:professional:${safePage}`, style: "primary" }]
  ];
  for (const category of visible) {
    rows.push([{ text: `${movieHasCategory(movie, category.id) ? "✅ " : "▫️ "}${customCategoryLabel(category, "fa")}`, callback_data: `adminmovie:togglecat:${movieId}:${category.id}:${safePage}`, style: categoryColorStyle(category.color) }]);
  }
  const nav = [];
  if (safePage > 0) nav.push({ text: "⬅️ قبلی", callback_data: `adminmovie:cats:${movieId}:${safePage - 1}` });
  if (safePage < totalPages - 1) nav.push({ text: "بعدی ➡️", callback_data: `adminmovie:cats:${movieId}:${safePage + 1}` });
  if (nav.length) rows.push(nav);
  rows.push([{ text: "🔙 بازگشت به فیلم", callback_data: `adminmovie:view:${movieId}:0` }]);
  await telegram(env, "sendMessage", {
    chat_id: chatId,
    text: `📚 دسته‌بندی‌های فیلم ${movieId}\n\nدکمه‌های دارای ✅ به این فیلم اختصاص دارند. با زدن هر دسته، آن را اضافه یا حذف می‌کنید.\nصفحه ${safePage + 1} از ${totalPages}`,
    reply_markup: { inline_keyboard: rows }
  });
}

async function updateMovieCategoryToggle(env, callback, movieId, categoryId, page = 0) {
  const movies = await getMovies(env);
  const movie = movies.find(item => String(item.id) === String(movieId));
  if (!movie) {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "❌ فیلم پیدا نشد.", show_alert: true });
    return;
  }
  const builtIn = MOVIE_CATEGORIES.has(String(categoryId));
  const custom = isCustomCategoryId(categoryId) ? await findCustomCategory(env, categoryId) : null;
  if (!builtIn && !custom) {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "❌ دسته پیدا نشد.", show_alert: true });
    return;
  }
  const added = toggleMovieCategory(movie, categoryId);
  await saveMovies(env, movies);
  await logAction(env, callback.from.id, added ? "movie_category_added" : "movie_category_removed", { movie_id: movieId, category: categoryId });
  await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: added ? "✅ دسته اضافه شد" : "✅ دسته حذف شد" });
  await showMovieExtraCategories(env, callback.message.chat.id, movieId, page);
}

async function showButtonColorSettings(env, chatId) {
  const current = await getGlobalButtonColor(env);
  const overrides = await getButtonColorOverrides(env);
  const rows = [
    [
      { text: "🔵 رنگ عمومی: آبی", callback_data: "admin:button_color_set:blue", style: "primary" },
      { text: "🟢 سبز", callback_data: "admin:button_color_set:green", style: "success" },
      { text: "🔴 قرمز", callback_data: "admin:button_color_set:red", style: "danger" }
    ],
    [{ text: "🔄 بازگشت رنگ عمومی به حالت خودکار", callback_data: "admin:button_color_set:auto" }],
    ...Array.from({ length: Math.ceil(BUTTON_COLOR_TARGETS.length / 2) }, (_, index) => {
      const pair = BUTTON_COLOR_TARGETS.slice(index * 2, index * 2 + 2);
      return pair.map(item => ({
        text: `${item.label} · ${BUTTON_COLOR_LABEL[overrides[item.key] || "auto"]}`,
        callback_data: `admin:button_color_target:${item.key}`
      }));
    }),
    [{ text: "🔙 پنل مدیریت", callback_data: "admin:panel" }]
  ];
  await telegram(env, "sendMessage", {
    chat_id: chatId,
    text: `🎨 تنظیم رنگ دکمه‌ها\n\nرنگ عمومی فعلی: ${BUTTON_COLOR_LABEL[current] || BUTTON_COLOR_LABEL.auto}\n\nاز فهرست زیر یک دکمه را انتخاب کنید تا رنگ همان دکمه را جداگانه تغییر دهید. رنگ اختصاصی هر دکمه بر رنگ عمومی اولویت دارد و برای همه کاربران اعمال می‌شود.`,
    reply_markup: { inline_keyboard: rows }
  });
}

async function showButtonColorPicker(env, chatId, targetKey) {
  const target = BUTTON_COLOR_TARGETS.find(item => item.key === targetKey);
  if (!target) {
    await telegram(env, "sendMessage", { chat_id: chatId, text: "❌ دکمه موردنظر پیدا نشد." });
    return;
  }
  const overrides = await getButtonColorOverrides(env);
  const current = overrides[targetKey] || "auto";
  await telegram(env, "sendMessage", {
    chat_id: chatId,
    text: `🎨 رنگ دکمه «${target.label}»\n\nرنگ فعلی: ${BUTTON_COLOR_LABEL[current] || BUTTON_COLOR_LABEL.auto}\nیک رنگ انتخاب کنید:`,
    reply_markup: {
      inline_keyboard: [
        [
          { text: "🔵 آبی", callback_data: `admin:button_color_set:${targetKey}:blue`, style: "primary" },
          { text: "🟢 سبز", callback_data: `admin:button_color_set:${targetKey}:green`, style: "success" },
          { text: "🔴 قرمز", callback_data: `admin:button_color_set:${targetKey}:red`, style: "danger" }
        ],
        [{ text: "↩️ استفاده از رنگ عمومی", callback_data: `admin:button_color_set:${targetKey}:auto` }],
        [{ text: "🔙 فهرست همه دکمه‌ها", callback_data: "admin:button_colors" }]
      ]
    }
  });
}

async function showAdminPanel(env, chatId, user) {
  if (!(await isAnyAdmin(env, user.id))) {
    await telegram(env, "sendMessage", { chat_id: chatId, text: tr(user, "denied") });
    return;
  }

  let panelText;
  try {
    const stats = await getStats(env);
    panelText = replaceText(tr(user, "adminPanelStats"), {
      users: stats.users,
      movies: stats.movies,
      views: stats.views,
      ratings: stats.ratings,
      favorites: stats.favorites,
      active: stats.active,
      pending: stats.pending,
      invites: stats.invites
    });
  } catch (error) {
    console.error("Admin panel statistics failed:", error);
    panelText = `${tr(user, "adminPanelStats").split("\n\n")[0]}\n\n⚠️ دریافت آمار با خطا مواجه شد؛ امکانات مدیریت همچنان در دسترس هستند.`;
  }

  const mainAdmin = isMainAdmin(env, user.id);
  const textForPanel = mainAdmin
    ? panelText
    : "🛡️ LIMITED ADMIN PANEL\n\nYou can review submitted movies and view movie requests. Other management settings are reserved for main admins.";
  const mainAdminButtons = [
    { text: tr(user, "adminMoviesButton"), callback_data: "admin:movies" },
    { text: tr(user, "adminPendingButton"), callback_data: "admin:pending" },
    { text: tr(user, "adminMovieRequestsButton"), callback_data: "admin:movie_requests" },
    { text: tr(user, "adminUsersButton"), callback_data: "admin:users" },
    { text: tr(user, "adminStatsButton"), callback_data: "admin:stats" },
    { text: tr(user, "adminBackupButton"), callback_data: "admin:backup" },
    { text: tr(user, "adminHealthButton"), callback_data: "admin:health" },
    { text: "📂 مدیریت دسته‌بندی‌ها", callback_data: "admin:categories" },
    { text: tr(user, "adminAdsButton"), callback_data: "admin:ads" },
    { text: tr(user, "announcementButton"), callback_data: "admin:announcement" },
    { text: tr(user, "adminRequestsButton"), callback_data: "admin:requests" },
    { text: tr(user, "adminManageAdminsButton"), callback_data: "admin:manage_admins" },
    { text: "✏️ ویرایش راهنما", callback_data: "admin:edit_help" },
    { text: tr(user, "adminGroupCommandsButton"), callback_data: "admin:group_commands" },
    { text: tr(user, "adminStickersButton"), callback_data: "admin:stickers" },
    { text: "🎨 رنگ دکمه‌ها", callback_data: "admin:button_colors" },
    { text: "🖼 اطلاعیه تصویری", callback_data: "admin:update_image" },
    { text: tr(user, "backButton"), callback_data: "menu:open" }
  ];
  const buttons = mainAdmin
    ? Array.from({ length: Math.ceil(mainAdminButtons.length / 2) }, (_, index) => mainAdminButtons.slice(index * 2, index * 2 + 2))
    : [
        [{ text: tr(user, "adminPendingButton"), callback_data: "admin:pending" }, { text: tr(user, "adminMovieRequestsButton"), callback_data: "admin:movie_requests" }],
        [{ text: "🎨 رنگ دکمه‌ها", callback_data: "admin:button_colors" }, { text: "✏️ ویرایش راهنما", callback_data: "admin:edit_help" }],
        [{ text: tr(user, "backButton"), callback_data: "menu:open" }]
      ];

  const sent = await telegram(env, "sendMessage", {
    chat_id: chatId,
    text: textForPanel,
    reply_markup: { inline_keyboard: buttons }
  });
  if (!sent?.ok) {
    console.error("Admin panel send failed:", sent?.description || "unknown Telegram error");
    return;
  }
  await logAction(env, user.id, "admin_panel_open").catch(error => {
    console.error("Admin panel audit log failed:", error);
  });
}

/* =========================================================
   Admin image update broadcast
========================================================= */

async function startAdminImageBroadcast(env, adminId, photoFileId, caption) {
  const namespace = env.MOVIE_DELETION;
  if (!namespace || typeof namespace.idFromName !== "function" || typeof namespace.get !== "function") {
    throw new Error("MOVIE_DELETION binding is unavailable; cannot start the persistent broadcast queue.");
  }
  const stub = namespace.get(namespace.idFromName("super-man-update-announcement"));
  const response = await stub.fetch("https://movie-deletion.internal/update-image-broadcast/start", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ admin_id: String(adminId), photo_file_id: photoFileId, caption })
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || !body?.ok) throw new Error(body?.error || `Broadcast scheduler returned HTTP ${response.status}`);
  return body;
}

/* =========================================================
   Admin announcement / language-targeted broadcast
========================================================= */

function splitTelegramText(value, maxLength = 3900) {
  const source = String(value || "");
  if (!source) return [""];
  const chunks = [];
  let remaining = source;
  while (remaining.length > maxLength) {
    let cut = remaining.lastIndexOf("\n", maxLength);
    if (cut < Math.floor(maxLength * 0.6)) cut = remaining.lastIndexOf(" ", maxLength);
    if (cut < Math.floor(maxLength * 0.6)) cut = maxLength;
    chunks.push(remaining.slice(0, cut));
    remaining = remaining.slice(cut).replace(/^\s+/, "");
  }
  if (remaining || chunks.length === 0) chunks.push(remaining);
  return chunks;
}

async function sendLongTelegramMessage(env, chatId, text) {
  const parts = splitTelegramText(text);
  for (const part of parts) {
    const result = await telegram(env, "sendMessage", {
      chat_id: chatId,
      text: part,
      disable_web_page_preview: true
    });
    if (!result?.ok) return false;
  }
  return true;
}

async function broadcastLanguageAnnouncement(env, adminChatId, adminUser, sourceText, targetLanguage) {
  await telegram(env, "sendMessage", {
    chat_id: adminChatId,
    text: tr(adminUser, "announcementWorking")
  }).catch(() => {});

  const language = normalizeLanguage(targetLanguage);
  const allUsers = await getAllUsers(env);
  const eligible = allUsers.filter(user => user && user.id && !user.blocked && user.notifications !== false);
  const recipients = eligible.filter(user => normalizeLanguage(user.language) === language);
  const skipped = allUsers.length - recipients.length;
  let success = 0;
  let failed = 0;
  const batchSize = 12;
  for (let index = 0; index < recipients.length; index += batchSize) {
    const batch = recipients.slice(index, index + batchSize);
    const results = await Promise.all(batch.map(async user => {
      try {
        return await sendLongTelegramMessage(env, user.id, sourceText);
      } catch (error) {
        console.error("Announcement delivery failed for user:", user.id, error?.message || error);
        return false;
      }
    }));
    for (const ok of results) {
      if (ok) success++;
      else failed++;
    }
  }

  const option = LANGUAGE_OPTIONS.find(item => item.code === language);
  const report = replaceText(tr(adminUser, "announcementResult"), {
    language: option ? option.label : language,
    success,
    failed,
    skipped
  });
  await telegram(env, "sendMessage", { chat_id: adminChatId, text: report });
  await logAction(env, adminUser.id, "announcement_sent", {
    language,
    success,
    failed,
    skipped,
    message_length: sourceText.length
  });
}

/* =========================================================
   User advertisements / moderation / delivery
========================================================= */

async function getAdvertisements(env) {
  const items = await getJSON(env, "advertisements", []);
  return Array.isArray(items) ? items : [];
}

async function saveAdvertisements(env, items) {
  await putJSON(env, "advertisements", items);
}

async function findAdvertisement(env, adId) {
  const ads = await getAdvertisements(env);
  return ads.find(item => String(item.id) === String(adId)) || null;
}

function isCopyableAdvertisementMessage(message) {
  if (!message || !message.message_id || !message.chat?.id) return false;
  return Boolean(
    message.text || message.caption || message.photo || message.video || message.document ||
    message.animation || message.audio || message.voice || message.video_note || message.sticker ||
    message.contact || message.location || message.venue || message.poll || message.game
  );
}

function advertisementControls(ad, language = "fa") {
  const rows = [];
  if (ad.status === "pending") {
    rows.push([{ text: tr(language, "adminAdApprove"), callback_data: `ad:approve:${ad.id}` }]);
    rows.push([{ text: tr(language, "adminAdReject"), callback_data: `ad:reject:${ad.id}` }]);
  }
  if (ad.status !== "deleted") {
    rows.push([{ text: tr(language, "adminAdEdit"), callback_data: `ad:edit:${ad.id}` }]);
    if (ad.status === "approved") rows.push([{ text: tr(language, "adminAdResend"), callback_data: `ad:resend:${ad.id}` }]);
    rows.push([{ text: tr(language, "adminAdDelete"), callback_data: `ad:delete:${ad.id}` }]);
  }
  rows.push([{ text: tr(language, "backButton"), callback_data: "ad:list:all:0" }]);
  return { inline_keyboard: rows };
}

async function submitAdvertisement(env, message, user) {
  const ad = {
    id: randomId(),
    user_id: String(user.id),
    advertiser_username: user.username ? String(user.username) : null,
    advertiser_name: String(user.first_name || ""),
    source_chat_id: message.chat.id,
    source_message_id: message.message_id,
    status: "pending",
    created_at: now(),
    approved_at: null,
    rejected_at: null,
    edited_at: null,
    last_sent_at: null,
    send_success_count: 0,
    send_failed_count: 0,
    broadcast_count: 0,
    resend_count: 0
  };
  const ads = await getAdvertisements(env);
  ads.push(ad);
  await saveAdvertisements(env, ads);

  await Promise.all(getMainAdminIds(env).map(async ownerId => {
    const admin = await getUser(env, ownerId);
    const controls = advertisementControls(ad, langOf(admin));
    const source = await telegram(env, "copyMessage", {
      chat_id: ownerId,
      from_chat_id: message.chat.id,
      message_id: message.message_id,
      reply_markup: controls
    }).catch(() => ({ ok: false }));
    if (!source?.ok) {
      await telegram(env, "sendMessage", {
        chat_id: ownerId,
        text: `📢 تبلیغ جدید برای بررسی\n\n🆔 شناسه تبلیغ: ${ad.id}\n👤 فرستنده: ${ad.advertiser_username ? `@${ad.advertiser_username}` : ad.user_id}`,
        reply_markup: controls
      }).catch(() => {});
    } else {
      const advertiserId = ad.advertiser_username ? `@${ad.advertiser_username}` : String(ad.user_id);
      await telegram(env, "sendMessage", {
        chat_id: ownerId,
        text: `🆔 شناسه تبلیغ‌دهنده: ${advertiserId}\nشناسه داخلی تبلیغ: ${ad.id}`
      }).catch(() => {});
    }
  }));

  await telegram(env, "sendMessage", { chat_id: message.chat.id, text: tr(user, "advertiseReceived") });
  await logAction(env, user.id, "advertisement_submitted", { advertisement_id: ad.id });
}

async function sendAdvertisementToUser(env, ad, user) {
  const copied = await telegram(env, "copyMessage", {
    chat_id: user.id,
    from_chat_id: ad.source_chat_id,
    message_id: ad.source_message_id
  });
  if (!copied?.ok) return false;
  const identifier = ad.advertiser_username ? `@${String(ad.advertiser_username).replace(/^@/, "")}` : String(ad.user_id);
  const label = replaceText(tr(user, "adOwnerLabel"), { id: identifier });
  const idMessage = await telegram(env, "sendMessage", { chat_id: user.id, text: label }).catch(() => ({ ok: false }));
  return Boolean(idMessage?.ok);
}

async function broadcastAdvertisement(env, adId, adminChatId, adminUser) {
  const ad = await findAdvertisement(env, adId);
  if (!ad || ad.status !== "approved") {
    await telegram(env, "sendMessage", { chat_id: adminChatId, text: tr(adminUser, "adminAdNotFound") }).catch(() => {});
    return;
  }
  await telegram(env, "sendMessage", { chat_id: adminChatId, text: tr(adminUser, "adminAdWorking") }).catch(() => {});
  const recipients = (await getAllUsers(env)).filter(user => user?.id && !user.blocked && user.notifications !== false);
  let success = 0;
  let failed = 0;
  const batchSize = 5;
  for (let index = 0; index < recipients.length; index += batchSize) {
    const batch = recipients.slice(index, index + batchSize);
    const results = await Promise.all(batch.map(async target => {
      try {
        return await sendAdvertisementToUser(env, ad, target);
      } catch (error) {
        console.error("Advertisement delivery failed:", target.id, error?.message || error);
        return false;
      }
    }));
    for (const result of results) result ? success++ : failed++;
  }

  const ads = await getAdvertisements(env);
  const current = ads.find(item => String(item.id) === String(adId));
  if (current) {
    current.last_sent_at = now();
    current.send_success_count = Number(current.send_success_count || 0) + success;
    current.send_failed_count = Number(current.send_failed_count || 0) + failed;
    current.broadcast_count = Number(current.broadcast_count || 0) + 1;
    await saveAdvertisements(env, ads);
  }
  await telegram(env, "sendMessage", {
    chat_id: adminChatId,
    text: replaceText(tr(adminUser, "adminAdSent"), { success, failed })
  }).catch(() => {});
  await logAction(env, adminUser.id, "advertisement_broadcast", { advertisement_id: adId, success, failed });
}

async function showAdvertisementManagement(env, chatId, adminUser) {
  const ads = await getAdvertisements(env);
  const active = ads.filter(ad => ad.status !== "deleted");
  const stats = {
    pending: active.filter(ad => ad.status === "pending").length,
    approved: active.filter(ad => ad.status === "approved").length,
    rejected: active.filter(ad => ad.status === "rejected").length,
    deleted: ads.filter(ad => ad.status === "deleted").length,
    sent: ads.reduce((sum, ad) => sum + Number(ad.send_success_count || 0), 0),
    failed: ads.reduce((sum, ad) => sum + Number(ad.send_failed_count || 0), 0)
  };
  const text = `${tr(adminUser, "adminAdsTitle")}\n\n${replaceText(tr(adminUser, "adminAdsStats"), stats)}`;
  await telegram(env, "sendMessage", {
    chat_id: chatId,
    text,
    reply_markup: {
      inline_keyboard: [
        [
          { text: tr(adminUser, "adminAdsPending"), callback_data: "ad:list:pending:0" },
          { text: tr(adminUser, "adminAdsAll"), callback_data: "ad:list:all:0" }
        ],
        [{ text: tr(adminUser, "backButton"), callback_data: "admin:panel" }]
      ]
    }
  });
}

async function showAdvertisementList(env, chatId, language, filter = "all", page = 0) {
  const all = await getAdvertisements(env);
  const filtered = all.filter(ad => {
    if (filter === "pending") return ad.status === "pending";
    return true;
  }).sort((a, b) => Number(b.created_at || 0) - Number(a.created_at || 0));
  if (!filtered.length) {
    await telegram(env, "sendMessage", {
      chat_id: chatId,
      text: tr(language, "adminAdsEmpty"),
      reply_markup: { inline_keyboard: [[{ text: tr(language, "backButton"), callback_data: "admin:ads" }]] }
    });
    return;
  }
  const pageSize = 8;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.max(0, Math.min(Number(page) || 0, totalPages - 1));
  const current = filtered.slice(safePage * pageSize, safePage * pageSize + pageSize);
  for (const ad of current) {
    const advertiser = ad.advertiser_username ? `@${ad.advertiser_username}` : String(ad.user_id);
    const summary = `📢 ${ad.status}\n🆔 ${ad.id}\n👤 ${advertiser}\n📅 ${new Date(ad.created_at).toLocaleString("en-GB")}\n📨 ${ad.send_success_count || 0} / ⚠️ ${ad.send_failed_count || 0}`;
    const rows = [[{ text: tr(language, "adminAdView"), callback_data: `ad:detail:${ad.id}` }]];
    if (ad.status === "pending") rows.push([
      { text: tr(language, "adminAdApprove"), callback_data: `ad:approve:${ad.id}` },
      { text: tr(language, "adminAdReject"), callback_data: `ad:reject:${ad.id}` }
    ]);
    if (ad.status !== "deleted") {
      rows.push([{ text: tr(language, "adminAdEdit"), callback_data: `ad:edit:${ad.id}` }]);
      if (ad.status === "approved") rows.push([{ text: tr(language, "adminAdResend"), callback_data: `ad:resend:${ad.id}` }]);
      rows.push([{ text: tr(language, "adminAdDelete"), callback_data: `ad:delete:${ad.id}` }]);
    }
    await telegram(env, "sendMessage", { chat_id: chatId, text: summary, reply_markup: { inline_keyboard: rows } });
  }
  const nav = [];
  if (safePage > 0) nav.push({ text: "⬅️", callback_data: `ad:list:${filter}:${safePage - 1}` });
  if (safePage < totalPages - 1) nav.push({ text: "➡️", callback_data: `ad:list:${filter}:${safePage + 1}` });
  nav.push({ text: tr(language, "backButton"), callback_data: "admin:ads" });
  await telegram(env, "sendMessage", { chat_id: chatId, text: `${safePage + 1}/${totalPages}`, reply_markup: { inline_keyboard: [nav] } });
}

async function showAdvertisementDetail(env, callback, ad) {
  const language = langOf(await ensureUser(env, callback.from));
  const copied = await telegram(env, "copyMessage", {
    chat_id: callback.message.chat.id,
    from_chat_id: ad.source_chat_id,
    message_id: ad.source_message_id,
    reply_markup: advertisementControls(ad, language)
  }).catch(() => ({ ok: false }));
  const advertiser = ad.advertiser_username ? `@${ad.advertiser_username}` : String(ad.user_id);
     await telegram(env, "sendMessage", {
    chat_id: callback.message.chat.id,
    text: `📢 ${ad.status}\n🆔 ${ad.id}\n👤 ${advertiser}\n📨 ${ad.send_success_count || 0} / ⚠️ ${ad.send_failed_count || 0}${copied?.ok ? "" : "\n⚠️ پیام اصلی قابل کپی نیست؛ از فهرست مدیریت استفاده کن."}`,
    reply_markup: advertisementControls(ad, language)
  });
}

async function handleAdCallback(env, callback, ctx) {
  const adminId = String(callback.from.id);
  if (!isMainAdmin(env, adminId)) {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "⛔", show_alert: true });
    return;
  }
  const parts = String(callback.data || "").split(":");
  const action = parts[1];
  if (action === "list") {
    const admin = await ensureUser(env, callback.from);
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await showAdvertisementList(env, callback.message.chat.id, langOf(admin), parts[2] || "all", Number(parts[3] || 0));
    return;
  }
  const adId = parts[2];
  const ad = await findAdvertisement(env, adId);
  if (!ad) {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "❌", show_alert: true });
    return;
  }
  const admin = await ensureUser(env, callback.from);
  if (action === "detail") {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await showAdvertisementDetail(env, callback, ad);
    return;
  }
  if (action === "approve") {
    if (ad.status !== "pending") {
      await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "⚠️", show_alert: true });
      return;
    }
    const ads = await getAdvertisements(env);
    const current = ads.find(item => String(item.id) === String(adId));
    current.status = "approved";
    current.approved_at = now();
    current.approved_by = adminId;
    await saveAdvertisements(env, ads);
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "✅ Approved" });
    const advertiser = await getUser(env, ad.user_id);
    await telegram(env, "sendMessage", { chat_id: ad.user_id, text: tr(advertiser, "advertiseApproved") }).catch(() => {});
    await logAction(env, adminId, "advertisement_approved", { advertisement_id: adId });
    const task = broadcastAdvertisement(env, adId, callback.message.chat.id, admin);
    if (ctx?.waitUntil) ctx.waitUntil(task);
    else await task;
    return;
  }
  if (action === "reject") {
    const ads = await getAdvertisements(env);
    const current = ads.find(item => String(item.id) === String(adId));
    current.status = "rejected";
    current.rejected_at = now();
    current.rejected_by = adminId;
    await saveAdvertisements(env, ads);
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "❌ Rejected" });
    const advertiser = await getUser(env, ad.user_id);
    await telegram(env, "sendMessage", { chat_id: ad.user_id, text: tr(advertiser, "advertiseRejected") }).catch(() => {});
    await logAction(env, adminId, "advertisement_rejected", { advertisement_id: adId });
    return;
  }
  if (action === "edit") {
    await env.BOT_DATA.put(`state:${adminId}`, `admin_ad_edit:${adId}`, { expirationTtl: 600 });
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await telegram(env, "sendMessage", { chat_id: callback.message.chat.id, text: tr(admin, "adminAdEditPrompt") });
    return;
  }
  if (action === "delete") {
    const ads = await getAdvertisements(env);
    const current = ads.find(item => String(item.id) === String(adId));
    current.status = "deleted";
    current.deleted_at = now();
    current.deleted_by = adminId;
    await saveAdvertisements(env, ads);
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "🗑" });
    await telegram(env, "sendMessage", { chat_id: callback.message.chat.id, text: tr(admin, "adminAdDeleted") });
    await logAction(env, adminId, "advertisement_deleted", { advertisement_id: adId });
    return;
  }
  if (action === "resend") {
    if (ad.status !== "approved") {
      await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "⚠️", show_alert: true });
      return;
    }
    const ads = await getAdvertisements(env);
    const current = ads.find(item => String(item.id) === String(adId));
    current.resend_count = Number(current.resend_count || 0) + 1;
    await saveAdvertisements(env, ads);
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "🔄" });
    const task = broadcastAdvertisement(env, adId, callback.message.chat.id, admin);
    if (ctx?.waitUntil) ctx.waitUntil(task);
    else await task;
    return;
  }
}

/* =========================================================
   Owner-only admin management
========================================================= */

async function findUserByUsername(env, username) {
  const normalized = String(username || "").replace(/^@/, "").toLowerCase();
  if (!normalized) return null;
  const users = await getAllUsers(env);
  return users.find(user => String(user.username || "").replace(/^@/, "").toLowerCase() === normalized) || null;
}

async function registerApprovedAdmin(env, targetId, addedBy) {
  const id = String(targetId);
  if (!/^\d{5,15}$/.test(id) || !Number.isSafeInteger(Number(id)) || Number(id) <= 0) {
    return { ok: false, message: "❌ شناسهٔ عددی معتبر نیست." };
  }
  if (isMainAdmin(env, id)) return { ok: false, message: "ℹ️ این حساب از قبل مدیر اصلی است." };
  const admins = await approvedAdmins(env);
  if (admins.includes(id)) return { ok: false, message: "ℹ️ این کاربر از قبل مدیر است." };
  admins.push(id);
  await putJSON(env, "admin:approved", admins);

  const storedUser = await getJSON(env, `user:${id}`, null);
  if (storedUser) {
    storedUser.blocked = false;
    storedUser.admin_added_at = now();
    storedUser.admin_added_by = String(addedBy);
    await saveUser(env, storedUser);
    await telegram(env, "sendMessage", {
      chat_id: id,
      text: "✅ دسترسی مدیر ربات SUPER MAN برای شما فعال شد. برای ورود به پنل، /start را بفرستید."
    }).catch(() => {});
  }
  await logAction(env, addedBy, "admin_added_by_id", { target: id });
  return { ok: true, message: `✅ مدیر اضافه شد.\n🆔 ${id}` };
}

async function addAdminFromInput(env, rawInput, addedBy) {
  const input = String(rawInput || "").trim();
  if (/^\d+$/.test(input)) return await registerApprovedAdmin(env, input, addedBy);

  const username = input.replace(/^@/, "");
  if (!/^[A-Za-z0-9_]{5,32}$/.test(username)) {
    return { ok: false, message: "❌ ورودی معتبر نیست. شناسهٔ عددی یا @username بفرستید." };
  }

  const knownUser = await findUserByUsername(env, username);
  if (knownUser) {
    const result = await registerApprovedAdmin(env, knownUser.id, addedBy);
    if (result.ok) result.message += `\n🔖 @${username}`;
    return result;
  }

  const pending = await getJSON(env, "admin:pending_usernames", []);
  const pendingLifetime = 24 * 60 * 60 * 1000;
  const list = (Array.isArray(pending) ? pending : []).filter(item => now() - Number(item.created_at || 0) <= pendingLifetime);
  if (list.some(item => String(item.username || "").toLowerCase() === username.toLowerCase())) {
    return { ok: true, message: `⌛ @${username} از قبل ثبت شده است. وقتی این حساب به ربات پیام بدهد، دسترسی مدیر فعال می‌شود.` };
  }
  list.push({ username, added_by: String(addedBy), created_at: now() });
  await putJSON(env, "admin:pending_usernames", list);
  await logAction(env, addedBy, "admin_username_pending", { username });
  return {
    ok: true,
    message: `⌛ درخواست @${username} تا ۲۴ ساعت ذخیره شد.\nاین نام کاربری هنوز در کاربران شناخته‌شدهٔ ربات نیست؛ با اولین پیام این حساب به ربات، شناسه‌اش شناسایی و دسترسی مدیر فعال می‌شود.`
  };
}

async function showAdminManagement(env, chatId) {
  const owner = await getUser(env, chatId);
  const admins = (await approvedAdmins(env)).filter(id => !isMainAdmin(env, id));
  const pending = await getJSON(env, "admin:pending_usernames", []);
  const pendingLifetime = 24 * 60 * 60 * 1000;
  const pendingList = (Array.isArray(pending) ? pending : []).filter(item => now() - Number(item.created_at || 0) <= pendingLifetime);
  if (pendingList.length !== (Array.isArray(pending) ? pending.length : 0)) {
    await putJSON(env, "admin:pending_usernames", pendingList);
  }
  const rows = [[{ text: "➕ افزودن مدیر با ID یا Username", callback_data: "admin:add_admin" }]];

  for (const id of admins) {
    const user = await getJSON(env, `user:${id}`, null) || { id };
    const label = user.username ? `@${user.username}` : (user.first_name || id);
    rows.push([{ text: `🗑 حذف دسترسی ${String(label).slice(0, 28)} (${id})`, callback_data: `admin:remove_admin:${id}` }]);
  }
  for (const item of pendingList) {
    const username = String(item.username || "").replace(/^@/, "");
    if (!username) continue;
    rows.push([{ text: `⌛ لغو درخواست @${username}`, callback_data: `admin:cancel_pending_username:${username}` }]);
  }
  rows.push([{ text: tr(owner, "backButton"), callback_data: "admin:panel" }]);

  const description = `👑 مدیریت ادمین‌ها\n\nمدیران فعال: ${admins.length}\nنام‌های کاربری در انتظار شناسایی: ${pendingList.length}\n\nمی‌توانید شناسهٔ عددی یا نام کاربری وارد کنید. برای حسابی که هنوز به ربات پیام نداده، فعال‌سازی پس از اولین پیام انجام می‌شود.`;
  await telegram(env, "sendMessage", { chat_id: chatId, text: description, reply_markup: { inline_keyboard: rows } });
}

async function startAdminAddPrompt(env, chatId, userId) {
  await env.BOT_DATA.put(`state:${userId}`, "admin_add_user", { expirationTtl: 600 });
  await telegram(env, "sendMessage", {
    chat_id: chatId,
    text: "➕ شناسهٔ عددی یا نام کاربری فرد را بفرستید.\nنمونه: 123456789 یا @username\nاگر نام کاربری در کاربران ربات شناخته نشده باشد، تا ۲۴ ساعت منتظر اولین پیام آن حساب می‌مانیم.\nبرای افزودن اکانت ربات، ID عددی آن را وارد کنید؛ ارتباط خصوصی ربات‌به‌ربات نیازمند فعال‌بودن Bot-to-Bot Communication در هر دو ربات است.\nبرای لغو /cancel را بفرستید."
  });
}

async function cancelPendingAdminUsername(env, callback, username) {
  if (!isMainAdmin(env, callback.from.id)) {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "⛔", show_alert: true });
    return;
  }
  const pending = await getJSON(env, "admin:pending_usernames", []);
  const list = Array.isArray(pending) ? pending : [];
  const next = list.filter(item => String(item.username || "").toLowerCase() !== String(username || "").toLowerCase());
  await putJSON(env, "admin:pending_usernames", next);
  await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: next.length === list.length ? "نام کاربری پیدا نشد." : "✅ لغو شد." });
  await showAdminManagement(env, callback.message.chat.id);
}

async function removeApprovedAdmin(env, callback, targetId) {
  if (!isMainAdmin(env, callback.from.id)) {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "⛔", show_alert: true });
    return;
  }
  if (isMainAdmin(env, targetId)) {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "❌ مدیر اصلی قابل حذف نیست.", show_alert: true });
    return;
  }
  const admins = await approvedAdmins(env);
  const remaining = admins.filter(id => id !== String(targetId));
  if (remaining.length === admins.length) {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "ادمین پیدا نشد.", show_alert: true });
    return;
  }
  await putJSON(env, "admin:approved", remaining);
  await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "✅" });
  const target = await getUser(env, targetId);
  await telegram(env, "sendMessage", { chat_id: targetId, text: tr(target, "adminAdminRemoved") }).catch(() => {});
  await logAction(env, callback.from.id, "admin_removed", { target: String(targetId) });
  await showAdminManagement(env, callback.message.chat.id);
}

/* =========================================================
   Group mode
========================================================= */

const GROUP_MENU_COMMANDS = [
  { command: "start", description: "Show the SUPER MAN group menu" },
  { command: "menu", description: "Show movie actions" },
  { command: "get", description: "Get a movie in this group" },
  { command: "submit", description: "Submit a movie for review" },
  { command: "cancel", description: "Cancel the current group action" },
  { command: "help", description: "Show the English user guide" }
];

const HELP_GUIDES = {
  fa: `🆘 راهنمای ربات SUPER MAN

🌐 زبان: هنگام /start یکی از ۲۴ زبان را انتخاب کنید. برای تغییر زبان، از منوی اصلی گزینه «زبان» را بزنید.

🔒 عضویت کانال: ابتدا عضو کانال @Super_Pump2 شوید و سپس «بررسی عضویت» را بزنید.

🎬 دریافت فیلم: در گفت‌وگوی خصوصی گزینه «فیلم» را انتخاب کنید. در گروه از /get استفاده کنید. هر فیلم پس از ۴۰ ثانیه به‌طور خودکار حذف می‌شود؛ پیش از پایان زمان آن را ذخیره یا برای خودتان ارسال کنید.

📤 ارسال فیلم: از منوی اصلی «ارسال» را بزنید و ویدئو را بفرستید. فیلم پس از بررسی مدیران به آرشیو اضافه می‌شود. در گروه ابتدا /submit را بفرستید. برای لغو /cancel را ارسال کنید.

📝 درخواست فیلم: از «امکانات دیگر» گزینه «درخواست فیلم» را انتخاب کنید و نام فیلم را بفرستید. کاربران می‌توانند به درخواست‌ها رأی بدهند.

❤️ علاقه‌مندی، امتیاز و گزارش: دکمه‌های زیر هر فیلم برای افزودن به علاقه‌مندی‌ها، ثبت امتیاز یا گزارش مشکل هستند.

👥 دعوت دوستان: از «امکانات دیگر» گزینه دعوت را باز کنید و لینک اختصاصی خود را به اشتراک بگذارید.

📢 تبلیغات: از «امکانات دیگر» گزینه تبلیغات را انتخاب کنید. تبلیغ پیش از انتشار توسط مدیران بررسی می‌شود.

👑 مدیران: برای درخواست دسترسی مدیر، در گفت‌وگوی خصوصی کلمه admin را بفرستید. مدیر اصلی درخواست را بررسی می‌کند.

👥 دستورهای گروه:
/start یا /menu — نمایش منو
/get — دریافت فیلم
/submit — شروع ارسال فیلم
/cancel — لغو ارسال
/help — نمایش راهنما

برای دریافت ویدئوهای ارسالی در گروه، ربات باید امکان دریافت پیام‌های رسانه‌ای را داشته باشد. اگر ویدئو پس از /submit به ربات نمی‌رسد، تنظیمات Group Privacy را در BotFather بررسی کنید.

`,
  en: `🆘 SUPER MAN — USER GUIDE

🌐 Language: Use /start in a private chat and choose one of the 24 languages. To change it later, choose Language in the main menu.

🔒 Channel membership: Join @Super_Pump2 first, then press Check Membership.

🎬 Get a movie: In a private chat, choose Movie. In a group, use /get. Each movie message is automatically deleted after 40 seconds, so save or forward it before the timer ends.

📤 Submit a movie: Choose Send in the main menu and send a video. Admins review submissions before adding them to the archive. In a group, use /submit first. Send /cancel to stop.

📝 Request a movie: Open Other Features → Request Movie and send the title. Users can vote on requests.

❤️ Favorites, ratings and reports: Use the buttons below a movie to save it to Favorites, rate it or report a problem.

👥 Invite friends: Open Other Features → Invite Friends and share your personal link.

📢 Advertisements: Open Other Features → Advertise. Admins review advertisements before publication.

👑 Admin access: Send the word admin in a private chat to request access. A main admin reviews the request.

👥 Group commands:
/start or /menu — show the menu
/get — get a movie
/submit — start a movie submission
/cancel — cancel a submission
/help — show this guide

For group video submissions, Telegram must deliver media messages to the bot. If videos sent after /submit are not received, check the bot's Group Privacy setting in BotFather.

`,
  es: `🆘 SUPER MAN — GUÍA DEL USUARIO

🌐 Idioma: Envía /start en un chat privado y elige uno de los 24 idiomas. Para cambiarlo, selecciona Idioma en el menú principal.

🔒 Canal: Únete primero a @Super_Pump2 y pulsa Comprobar membresía.

🎬 Recibir una película: En privado, elige Película. En un grupo, usa /get. Cada mensaje de película se elimina automáticamente después de 40 segundos; guárdalo o reenvíalo antes de que termine el tiempo.

📤 Enviar una película: Elige Enviar en el menú y envía un vídeo. Los administradores revisan los envíos antes de añadirlos al archivo. En un grupo, usa /submit primero. Envía /cancel para cancelar.

📝 Solicitar una película: Abre Otras funciones → Solicitar película y envía el título. Los usuarios pueden votar las solicitudes.

❤️ Favoritos, valoraciones e informes: Usa los botones debajo de cada película para guardarla, valorarla o informar de un problema.

👥 Invitar amigos: Abre Otras funciones → Invitar amigos y comparte tu enlace personal.

📢 Anuncios: Abre Otras funciones → Anunciar. Los administradores revisan los anuncios antes de publicarlos.

👑 Acceso de administrador: Envía admin en un chat privado para solicitar acceso. Un administrador principal revisará la solicitud.

👥 Comandos de grupo:
/start o /menu — mostrar el menú
/get — recibir una película
/submit — iniciar un envío
/cancel — cancelar el envío
/help — mostrar esta guía

Para recibir vídeos enviados en grupos, Telegram debe entregar los mensajes multimedia al bot. Si no recibe vídeos después de /submit, revisa Group Privacy en BotFather.

`,
  tr: `🆘 SUPER MAN — KULLANICI REHBERİ

🌐 Dil: Özel sohbette /start gönderin ve 24 dilden birini seçin. Dili değiştirmek için ana menüden Dil seçeneğini açın.

🔒 Kanal üyeliği: Önce @Super_Pump2 kanalına katılın, ardından Üyeliği Kontrol Et düğmesine basın.

🎬 Film al: Özel sohbette Film seçeneğini kullanın. Grupta /get komutunu gönderin. Film mesajı 40 saniye sonra otomatik silinir; süre dolmadan kaydedin veya iletin.

📤 Film gönder: Ana menüden Gönder seçeneğini açıp video yollayın. Yöneticiler videoyu arşive eklemeden önce inceler. Grupta önce /submit gönderin. İptal etmek için /cancel yazın.

📝 Film iste: Diğer Özellikler → Film İste bölümünü açıp film adını gönderin. Kullanıcılar isteklere oy verebilir.

❤️ Favoriler, puanlama ve bildirim: Film altındaki düğmelerle filmi favorilere ekleyin, puan verin veya sorun bildirin.

👥 Arkadaş daveti: Diğer Özellikler → Arkadaşlarını Davet Et bölümünden kişisel bağlantınızı paylaşın.

📢 Reklamlar: Diğer Özellikler → Reklam bölümünden gönderin. Yayından önce yöneticiler inceler.

👑 Yönetici erişimi: Özel sohbette admin yazarak erişim isteyin. Ana yönetici isteği inceler.

👥 Grup komutları:
/start veya /menu — menüyü göster
/get — film al
/submit — film gönderimini başlat
/cancel — gönderimi iptal et
/help — bu rehberi göster

Grupta video gönderimi için Telegram'ın medya mesajlarını bota iletmesi gerekir. /submit sonrasında video ulaşmıyorsa BotFather'daki Group Privacy ayarını kontrol edin.

`,
  ar: `🆘 SUPER MAN — دليل المستخدم

🌐 اللغة: أرسل /start في محادثة خاصة واختر إحدى اللغات الـ24. لتغيير اللغة، اختر اللغة من القائمة الرئيسية.

🔒 عضوية القناة: انضم أولاً إلى @Super_Pump2 ثم اضغط على التحقق من العضوية.

🎬 الحصول على فيلم: في المحادثة الخاصة اختر فيلم. وفي المجموعة أرسل /get. تُحذف رسالة الفيلم تلقائياً بعد 40 ثانية؛ احفظها أو أعد توجيهها قبل انتهاء الوقت.

📤 إرسال فيلم: اختر إرسال من القائمة وأرسل فيديو. يراجع المشرفون المشاركات قبل إضافتها إلى الأرشيف. في المجموعة أرسل /submit أولاً. للإلغاء أرسل /cancel.

📝 طلب فيلم: افتح ميزات أخرى ← طلب فيلم وأرسل الاسم. يمكن للمستخدمين التصويت على الطلبات.

❤️ المفضلة والتقييم والبلاغات: استخدم الأزرار أسفل الفيلم لحفظه في المفضلة أو تقييمه أو الإبلاغ عن مشكلة.

👥 دعوة الأصدقاء: افتح ميزات أخرى ← دعوة الأصدقاء وشارك رابطك الشخصي.

📢 الإعلانات: افتح ميزات أخرى ← إعلان. يراجع المشرفون الإعلان قبل نشره.

👑 صلاحيات المشرف: أرسل admin في محادثة خاصة لطلب الصلاحية. يراجع المشرف الرئيسي الطلب.

👥 أوامر المجموعة:
/start أو /menu — عرض القائمة
/get — الحصول على فيلم
/submit — بدء إرسال فيلم
/cancel — إلغاء الإرسال
/help — عرض هذا الدليل

لاستلام الفيديوهات في المجموعات، يجب أن تصل رسائل الوسائط إلى البوت. إذا لم تصل الفيديوهات بعد /submit، تحقق من إعداد Group Privacy في BotFather.

`,
  ru: `🆘 SUPER MAN — РУКОВОДСТВО ПОЛЬЗОВАТЕЛЯ

🌐 Язык: Отправьте /start в личном чате и выберите один из 24 языков. Чтобы изменить язык, откройте пункт «Язык» в главном меню.

🔒 Подписка на канал: Сначала подпишитесь на @Super_Pump2, затем нажмите «Проверить подписку».

🎬 Получить фильм: В личном чате выберите «Фильм». В группе отправьте /get. Сообщение с фильмом автоматически удаляется через 40 секунд — сохраните или перешлите его заранее.

📤 Отправить фильм: Выберите «Отправить» в главном меню и пришлите видео. Перед добавлением в архив администраторы проверяют материалы. В группе сначала отправьте /submit. Для отмены отправьте /cancel.

📝 Запросить фильм: Откройте «Другие функции» → «Запрос фильма» и отправьте название. Пользователи могут голосовать за запросы.

❤️ Избранное, оценки и жалобы: Используйте кнопки под фильмом, чтобы сохранить его, поставить оценку или сообщить о проблеме.

👥 Пригласить друзей: Откройте «Другие функции» → «Пригласить друзей» и поделитесь личной ссылкой.

📢 Реклама: Откройте «Другие функции» → «Реклама». Перед публикацией объявление проверяют администраторы.

👑 Доступ администратора: Отправьте admin в личном чате, чтобы запросить доступ. Запрос проверит главный администратор.

👥 Команды группы:
/start или /menu — показать меню
/get — получить фильм
/submit — начать отправку фильма
/cancel — отменить отправку
/help — показать эту справку

Чтобы бот получал видео в группах, Telegram должен передавать ему медиа-сообщения. Если после /submit видео не приходит, проверьте Group Privacy в BotFather.

`,
  fr: `🆘 SUPER MAN — GUIDE UTILISATEUR

🌐 Langue : Envoyez /start dans une conversation privée et choisissez l'une des 24 langues. Pour changer de langue, ouvrez Langue dans le menu principal.

🔒 Abonnement : Rejoignez d'abord @Super_Pump2, puis appuyez sur Vérifier l'adhésion.

🎬 Recevoir un film : En privé, choisissez Film. Dans un groupe, utilisez /get. Le message du film est supprimé automatiquement après 40 secondes ; enregistrez-le ou transférez-le avant la fin du délai.

📤 Envoyer un film : Choisissez Envoyer dans le menu et envoyez une vidéo. Les administrateurs vérifient les envois avant leur ajout à l'archive. Dans un groupe, envoyez d'abord /submit. Envoyez /cancel pour annuler.

📝 Demander un film : Ouvrez Autres fonctions → Demander un film et envoyez le titre. Les utilisateurs peuvent voter pour les demandes.

❤️ Favoris, notes et signalements : Utilisez les boutons sous le film pour l'ajouter aux favoris, le noter ou signaler un problème.

👥 Inviter des amis : Ouvrez Autres fonctions → Inviter des amis et partagez votre lien personnel.

📢 Publicités : Ouvrez Autres fonctions → Publicité. Les administrateurs vérifient les annonces avant publication.

👑 Accès administrateur : Envoyez admin dans une conversation privée pour demander l'accès. Un administrateur principal examine la demande.

👥 Commandes de groupe :
/start ou /menu — afficher le menu
/get — recevoir un film
/submit — commencer un envoi
/cancel — annuler l'envoi
/help — afficher ce guide

Pour recevoir des vidéos dans les groupes, Telegram doit transmettre les médias au bot. Si les vidéos envoyées après /submit ne sont pas reçues, vérifiez Group Privacy dans BotFather.

`,
  de: `🆘 SUPER MAN — BENUTZERHANDBUCH

🌐 Sprache: Sende /start in einem privaten Chat und wähle eine der 24 Sprachen. Zum Ändern wähle Sprache im Hauptmenü.

🔒 Kanalmitgliedschaft: Tritt zuerst @Super_Pump2 bei und drücke anschließend Mitgliedschaft prüfen.

🎬 Film erhalten: Wähle im privaten Chat Film. In einer Gruppe verwende /get. Die Filmnachricht wird nach 40 Sekunden automatisch gelöscht. Speichere oder leite sie vorher weiter.

📤 Film senden: Wähle im Hauptmenü Senden und schicke ein Video. Administratoren prüfen Einsendungen vor der Aufnahme ins Archiv. Sende in einer Gruppe zuerst /submit. Mit /cancel kannst du abbrechen.

📝 Film anfordern: Öffne Weitere Funktionen → Film anfordern und sende den Titel. Nutzer können über Anfragen abstimmen.

❤️ Favoriten, Bewertungen und Meldungen: Mit den Schaltflächen unter einem Film kannst du ihn speichern, bewerten oder ein Problem melden.

👥 Freunde einladen: Öffne Weitere Funktionen → Freunde einladen und teile deinen persönlichen Link.

📢 Werbung: Öffne Weitere Funktionen → Werbung. Administratoren prüfen Anzeigen vor der Veröffentlichung.

👑 Adminzugang: Sende admin in einem privaten Chat, um Zugang anzufragen. Ein Hauptadministrator prüft die Anfrage.

👥 Gruppenbefehle:
/start oder /menu — Menü anzeigen
/get — Film erhalten
/submit — Filmeinreichung starten
/cancel — Einsendung abbrechen
/help — diese Anleitung anzeigen

Damit Videos in Gruppen beim Bot ankommen, muss Telegram Mediennachrichten an den Bot weiterleiten. Wenn nach /submit keine Videos ankommen, prüfe Group Privacy in BotFather.

`,
  nl: `🆘 SUPER MAN — GEBRUIKERSHANDLEIDING

🌐 Taal: Stuur /start in een privéchat en kies een van de 24 talen. Om de taal te wijzigen, kies Taal in het hoofdmenu.

🔒 Kanaallidmaatschap: Word eerst lid van @Super_Pump2 en druk daarna op Lidmaatschap controleren.

🎬 Film ontvangen: Kies Film in een privéchat. Gebruik /get in een groep. Het filmbericht wordt na 40 seconden automatisch verwijderd; sla het op of stuur het door voordat de tijd om is.

📤 Film sturen: Kies Verzenden in het hoofdmenu en stuur een video. Beheerders controleren inzendingen voordat ze aan het archief worden toegevoegd. Stuur in een groep eerst /submit. Stuur /cancel om te stoppen.

📝 Film aanvragen: Open Overige functies → Film aanvragen en stuur de titel. Gebruikers kunnen op aanvragen stemmen.

❤️ Favorieten, beoordelingen en meldingen: Gebruik de knoppen onder een film om deze op te slaan, te beoordelen of een probleem te melden.

👥 Vrienden uitnodigen: Open Overige functies → Vrienden uitnodigen en deel je persoonlijke link.

📢 Advertenties: Open Overige functies → Adverteren. Beheerders controleren advertenties vóór publicatie.

👑 Beheerderstoegang: Stuur admin in een privéchat om toegang aan te vragen. Een hoofdbeheerder beoordeelt het verzoek.

👥 Groepsopdrachten:
/start of /menu — menu tonen
/get — film ontvangen
/submit — inzending starten
/cancel — inzending annuleren
/help — deze handleiding tonen

Om video's in groepen te ontvangen, moet Telegram mediaberichten aan de bot doorgeven. Als video's na /submit niet aankomen, controleer Group Privacy in BotFather.

`,
  zh: `🆘 SUPER MAN — 用户指南

🌐 语言：在私聊中发送 /start，并选择 24 种语言之一。以后可在主菜单中选择“语言”进行更改。

🔒 频道成员资格：先加入 @Super_Pump2，然后点击“检查成员资格”。

🎬 获取电影：私聊中选择“电影”；群组中发送 /get。电影消息会在 40 秒后自动删除，请在计时结束前保存或转发。

📤 提交电影：在主菜单选择“发送”，然后发送视频。管理员审核后才会将其加入档案。群组中先发送 /submit。发送 /cancel 可取消。

📝 请求电影：打开“其他功能”→“请求电影”，发送电影名称。用户可以为请求投票。

❤️ 收藏、评分和举报：使用电影下方的按钮收藏、评分或报告问题。

👥 邀请朋友：打开“其他功能”→“邀请朋友”，分享你的专属链接。

📢 广告：打开“其他功能”→“广告”。广告发布前由管理员审核。

👑 管理员权限：在私聊中发送 admin 申请权限，由主管理员审核。

👥 群组命令：
/start 或 /menu — 显示菜单
/get — 获取电影
/submit — 开始提交电影
/cancel — 取消提交
/help — 显示本指南

要在群组中接收视频，Telegram 必须把媒体消息发送给机器人。如果 /submit 后机器人收不到视频，请检查 BotFather 中的 Group Privacy 设置。

`,
  ko: `🆘 SUPER MAN — 사용자 안내

🌐 언어: 비공개 채팅에서 /start를 보내고 24개 언어 중 하나를 선택하세요. 나중에 변경하려면 메인 메뉴에서 언어를 선택하세요.

🔒 채널 가입: 먼저 @Super_Pump2에 가입한 다음 가입 확인을 누르세요.

🎬 영화 받기: 비공개 채팅에서는 영화를 선택하고, 그룹에서는 /get을 사용하세요. 영화 메시지는 40초 후 자동 삭제되므로 시간이 끝나기 전에 저장하거나 전달하세요.

📤 영화 제출: 메인 메뉴에서 보내기를 선택하고 동영상을 보내세요. 관리자가 검토한 뒤 보관함에 추가합니다. 그룹에서는 먼저 /submit을 보내세요. 취소하려면 /cancel을 보내세요.

📝 영화 요청: 기타 기능 → 영화 요청을 열고 제목을 보내세요. 사용자는 요청에 투표할 수 있습니다.

❤️ 즐겨찾기, 평점 및 신고: 영화 아래 버튼으로 저장, 평점 등록 또는 문제 신고를 할 수 있습니다.

👥 친구 초대: 기타 기능 → 친구 초대에서 개인 링크를 공유하세요.

📢 광고: 기타 기능 → 광고를 선택하세요. 게시 전에 관리자가 검토합니다.

👑 관리자 권한: 비공개 채팅에서 admin을 보내 권한을 요청하세요. 최고 관리자가 요청을 검토합니다.

👥 그룹 명령:
/start 또는 /menu — 메뉴 표시
/get — 영화 받기
/submit — 영화 제출 시작
/cancel — 제출 취소
/help — 이 안내 표시

그룹에서 동영상을 받으려면 Telegram이 미디어 메시지를 봇에 전달해야 합니다. /submit 후 동영상이 오지 않으면 BotFather의 Group Privacy 설정을 확인하세요.

`,
  ja: `🆘 SUPER MAN — ユーザーガイド

🌐 言語：個人チャットで /start を送信し、24 言語から選択してください。後で変更するにはメインメニューの「言語」を選びます。

🔒 チャンネル参加：先に @Super_Pump2 に参加し、「メンバーシップを確認」を押してください。

🎬 映画を受け取る：個人チャットでは「映画」を選択し、グループでは /get を送信します。映画のメッセージは 40 秒後に自動削除されるため、時間内に保存または転送してください。

📤 映画を送信：メインメニューの「送信」を選び、動画を送ってください。管理者が確認してからアーカイブに追加します。グループでは先に /submit を送信します。キャンセルするには /cancel を送信します。

📝 映画をリクエスト：その他の機能 → 映画リクエストを開き、タイトルを送信します。ユーザーはリクエストに投票できます。

❤️ お気に入り・評価・報告：映画の下のボタンで保存、評価、問題の報告ができます。

👥 友達を招待：その他の機能 → 友達を招待から個人リンクを共有します。

📢 広告：その他の機能 → 広告を選択します。公開前に管理者が確認します。

👑 管理者アクセス：個人チャットで admin と送信して申請します。メイン管理者が確認します。

👥 グループコマンド：
/start または /menu — メニュー表示
/get — 映画を受け取る
/submit — 映画送信を開始
/cancel — 送信をキャンセル
/help — このガイドを表示

グループで動画を受信するには、Telegram からボットへメディアメッセージが届く必要があります。/submit の後に動画が届かない場合は、BotFather の Group Privacy を確認してください。

`,
  hi: `🆘 SUPER MAN — उपयोगकर्ता मार्गदर्शिका

🌐 भाषा: निजी चैट में /start भेजें और 24 भाषाओं में से एक चुनें। बाद में बदलने के लिए मुख्य मेनू में भाषा चुनें।

🔒 चैनल सदस्यता: पहले @Super_Pump2 से जुड़ें, फिर सदस्यता जाँचें दबाएँ।

🎬 फ़िल्म प्राप्त करें: निजी चैट में फ़िल्म चुनें। समूह में /get भेजें। फ़िल्म संदेश 40 सेकंड बाद अपने-आप हट जाता है; समय समाप्त होने से पहले उसे सहेजें या आगे भेजें।

📤 फ़िल्म भेजें: मुख्य मेनू में भेजें चुनें और वीडियो भेजें। संग्रह में जोड़ने से पहले व्यवस्थापक उसकी समीक्षा करते हैं। समूह में पहले /submit भेजें। रद्द करने के लिए /cancel भेजें।

📝 फ़िल्म अनुरोध: अन्य सुविधाएँ → फ़िल्म अनुरोध खोलें और शीर्षक भेजें। उपयोगकर्ता अनुरोधों पर वोट कर सकते हैं।

❤️ पसंदीदा, रेटिंग और रिपोर्ट: फ़िल्म के नीचे दिए बटनों से उसे सहेजें, रेटिंग दें या समस्या की रिपोर्ट करें।

👥 दोस्तों को आमंत्रित करें: अन्य सुविधाएँ → दोस्तों को आमंत्रित करें खोलें और अपना व्यक्तिगत लिंक साझा करें।

📢 विज्ञापन: अन्य सुविधाएँ → विज्ञापन खोलें। प्रकाशित होने से पहले व्यवस्थापक विज्ञापन की समीक्षा करते हैं।

👑 व्यवस्थापक पहुँच: निजी चैट में admin भेजकर पहुँच का अनुरोध करें। मुख्य व्यवस्थापक अनुरोध की समीक्षा करेगा।

👥 समूह कमांड:
/start या /menu — मेनू दिखाएँ
/get — फ़िल्म प्राप्त करें
/submit — फ़िल्म भेजना शुरू करें
/cancel — भेजना रद्द करें
/help — यह मार्गदर्शिका दिखाएँ

समूह में वीडियो पाने के लिए Telegram को मीडिया संदेश बॉट तक पहुँचाने होंगे। /submit के बाद वीडियो न मिले तो BotFather में Group Privacy सेटिंग जाँचें।

`,
  ur: `🆘 SUPER MAN — صارف کی رہنمائی

🌐 زبان: نجی چیٹ میں /start بھیجیں اور 24 زبانوں میں سے ایک منتخب کریں۔ زبان بدلنے کے لیے مرکزی مینو میں زبان کا انتخاب کریں۔

🔒 چینل کی رکنیت: پہلے @Super_Pump2 میں شامل ہوں، پھر رکنیت چیک کریں دبائیں۔

🎬 فلم حاصل کریں: نجی چیٹ میں فلم منتخب کریں۔ گروپ میں /get بھیجیں۔ فلم کا پیغام 40 سیکنڈ بعد خودکار طور پر حذف ہو جاتا ہے؛ وقت ختم ہونے سے پہلے اسے محفوظ یا آگے بھیج دیں۔

📤 فلم بھیجیں: مرکزی مینو سے بھیجیں منتخب کریں اور ویڈیو بھیجیں۔ منتظمین آرکائیو میں شامل کرنے سے پہلے اس کا جائزہ لیتے ہیں۔ گروپ میں پہلے /submit بھیجیں۔ منسوخ کرنے کے لیے /cancel بھیجیں۔

📝 فلم کی درخواست: دیگر سہولیات → فلم کی درخواست کھولیں اور نام بھیجیں۔ صارفین درخواستوں پر ووٹ دے سکتے ہیں۔

❤️ پسندیدہ، درجہ بندی اور رپورٹ: فلم کے نیچے موجود بٹنوں سے اسے محفوظ کریں، درجہ دیں یا مسئلے کی اطلاع دیں۔

👥 دوستوں کو مدعو کریں: دیگر سہولیات → دوستوں کو مدعو کریں کھولیں اور اپنا ذاتی لنک شیئر کریں۔

📢 اشتہارات: دیگر سہولیات → اشتہار کھولیں۔ اشاعت سے پہلے منتظمین اشتہار کا جائزہ لیتے ہیں۔

👑 منتظم رسائی: نجی چیٹ میں admin بھیج کر رسائی کی درخواست کریں۔ مرکزی منتظم درخواست دیکھے گا۔

👥 گروپ کمانڈز:
/start یا /menu — مینو دکھائیں
/get — فلم حاصل کریں
/submit — فلم بھیجنا شروع کریں
/cancel — بھیجنا منسوخ کریں
/help — یہ رہنما دکھائیں

گروپ میں ویڈیو حاصل کرنے کے لیے Telegram کو میڈیا پیغامات بوٹ تک پہنچانے چاہئیں۔ اگر /submit کے بعد ویڈیو نہ آئے تو BotFather میں Group Privacy کی ترتیب دیکھیں۔

`,
  id: `🆘 SUPER MAN — PANDUAN PENGGUNA

🌐 Bahasa: Kirim /start di chat pribadi dan pilih salah satu dari 24 bahasa. Untuk mengubahnya, pilih Bahasa di menu utama.

🔒 Keanggotaan kanal: Bergabunglah dengan @Super_Pump2 terlebih dahulu, lalu tekan Periksa Keanggotaan.

🎬 Mendapatkan film: Di chat pribadi pilih Film. Di grup gunakan /get. Pesan film akan dihapus otomatis setelah 40 detik; simpan atau teruskan sebelum waktunya habis.

📤 Mengirim film: Pilih Kirim di menu utama lalu kirim video. Admin meninjau kiriman sebelum menambahkannya ke arsip. Di grup, kirim /submit terlebih dahulu. Kirim /cancel untuk membatalkan.

📝 Meminta film: Buka Fitur Lainnya → Minta Film dan kirim judulnya. Pengguna dapat memberikan suara pada permintaan.

❤️ Favorit, penilaian, dan laporan: Gunakan tombol di bawah film untuk menyimpan, memberi nilai, atau melaporkan masalah.

👥 Undang teman: Buka Fitur Lainnya → Undang Teman dan bagikan tautan pribadi Anda.

📢 Iklan: Buka Fitur Lainnya → Iklan. Admin meninjau iklan sebelum diterbitkan.

👑 Akses admin: Kirim admin di chat pribadi untuk meminta akses. Admin utama akan meninjau permintaan.

👥 Perintah grup:
/start atau /menu — tampilkan menu
/get — dapatkan film
/submit — mulai mengirim film
/cancel — batalkan pengiriman
/help — tampilkan panduan ini

Agar video grup diterima, Telegram harus meneruskan pesan media ke bot. Jika video setelah /submit tidak diterima, periksa Group Privacy di BotFather.

`,
  pt: `🆘 SUPER MAN — GUIA DO USUÁRIO

🌐 Idioma: Envie /start em uma conversa privada e escolha um dos 24 idiomas. Para mudar depois, selecione Idioma no menu principal.

🔒 Canal: Entre primeiro em @Super_Pump2 e pressione Verificar inscrição.

🎬 Receber filme: No privado, escolha Filme. Em um grupo, use /get. A mensagem do filme é apagada automaticamente após 40 segundos; salve ou encaminhe antes do fim do tempo.

📤 Enviar filme: Escolha Enviar no menu principal e envie um vídeo. Os administradores analisam os envios antes de adicioná-los ao arquivo. No grupo, envie /submit primeiro. Envie /cancel para cancelar.

📝 Pedir filme: Abra Outros recursos → Pedir filme e envie o título. Os usuários podem votar nos pedidos.

❤️ Favoritos, avaliações e denúncias: Use os botões abaixo do filme para salvar, avaliar ou relatar um problema.

👥 Convidar amigos: Abra Outros recursos → Convidar amigos e compartilhe seu link pessoal.

📢 Anúncios: Abra Outros recursos → Anunciar. Os administradores revisam os anúncios antes da publicação.

👑 Acesso de administrador: Envie admin em uma conversa privada para solicitar acesso. Um administrador principal analisará o pedido.

👥 Comandos de grupo:
/start ou /menu — mostrar o menu
/get — receber um filme
/submit — iniciar envio
/cancel — cancelar envio
/help — mostrar este guia

Para receber vídeos em grupos, o Telegram deve encaminhar mensagens de mídia ao bot. Se vídeos enviados após /submit não chegarem, verifique Group Privacy no BotFather.

`,
  it: `🆘 SUPER MAN — GUIDA UTENTE

🌐 Lingua: Invia /start in una chat privata e scegli una delle 24 lingue. Per cambiarla, seleziona Lingua nel menu principale.

🔒 Iscrizione al canale: Unisciti prima a @Super_Pump2 e premi Verifica iscrizione.

🎬 Ricevere un film: In privato scegli Film. In un gruppo usa /get. Il messaggio del film viene eliminato automaticamente dopo 40 secondi; salvalo o inoltralo prima che scada il tempo.

📤 Inviare un film: Scegli Invia nel menu principale e manda un video. Gli amministratori controllano gli invii prima di aggiungerli all'archivio. In un gruppo invia prima /submit. Invia /cancel per annullare.

📝 Richiedere un film: Apri Altre funzioni → Richiedi film e invia il titolo. Gli utenti possono votare le richieste.

❤️ Preferiti, valutazioni e segnalazioni: Usa i pulsanti sotto il film per salvarlo, valutarlo o segnalare un problema.

👥 Invita amici: Apri Altre funzioni → Invita amici e condividi il tuo link personale.

📢 Pubblicità: Apri Altre funzioni → Pubblicità. Gli amministratori controllano gli annunci prima della pubblicazione.

👑 Accesso amministratore: Invia admin in una chat privata per richiedere l'accesso. Un amministratore principale esaminerà la richiesta.

👥 Comandi di gruppo:
/start o /menu — mostra il menu
/get — ricevi un film
/submit — avvia un invio
/cancel — annulla l'invio
/help — mostra questa guida

Per ricevere video nei gruppi, Telegram deve inoltrare i messaggi multimediali al bot. Se i video inviati dopo /submit non arrivano, controlla Group Privacy in BotFather.

`,
  sw: `🆘 SUPER MAN — MWONGOZO WA MTUMIAJI

🌐 Lugha: Tuma /start kwenye mazungumzo ya faragha na uchague mojawapo ya lugha 24. Ili kubadilisha lugha, chagua Lugha kwenye menyu kuu.

🔒 Uanachama wa chaneli: Jiunge kwanza na @Super_Pump2, kisha bonyeza Kagua Uanachama.

🎬 Pokea filamu: Kwenye mazungumzo ya faragha chagua Filamu. Kwenye kikundi tumia /get. Ujumbe wa filamu utafutwa moja kwa moja baada ya sekunde 40; uhifadhi au upeleke kwa mtu mwingine kabla ya muda kuisha.

📤 Tuma filamu: Chagua Tuma kwenye menyu kuu na utume video. Wasimamizi hukagua video kabla ya kuiweka kwenye jalada. Kwenye kikundi tuma /submit kwanza. Tuma /cancel ili kusitisha.

📝 Omba filamu: Fungua Vipengele Vingine → Omba Filamu na utume jina. Watumiaji wanaweza kupigia kura maombi.

❤️ Vipendwa, ukadiriaji na ripoti: Tumia vitufe chini ya filamu kuihifadhi, kuikadiria au kuripoti tatizo.

👥 Alika marafiki: Fungua Vipengele Vingine → Alika Marafiki na ushiriki kiungo chako binafsi.

📢 Matangazo: Fungua Vipengele Vingine → Tangazo. Wasimamizi hukagua matangazo kabla ya kuchapishwa.

👑 Ufikiaji wa msimamizi: Tuma admin kwenye mazungumzo ya faragha kuomba ufikiaji. Msimamizi mkuu atakagua ombi.

👥 Amri za kikundi:
/start au /menu — onyesha menyu
/get — pokea filamu
/submit — anza kutuma filamu
/cancel — ghairi utumaji
/help — onyesha mwongozo huu

Ili kupokea video kwenye vikundi, Telegram lazima ipeleke ujumbe wa media kwa roboti. Ikiwa video hazifiki baada ya /submit, kagua Group Privacy kwenye BotFather.

`,
  am: `🆘 SUPER MAN — የተጠቃሚ መመሪያ

🌐 ቋንቋ፦ በግል ውይይት /start ይላኩና ከ24 ቋንቋዎች አንዱን ይምረጡ። ለመቀየር በዋናው ምናሌ ውስጥ ቋንቋን ይምረጡ።

🔒 የቻናል አባልነት፦ መጀመሪያ @Super_Pump2 ይቀላቀሉ፣ ከዚያ አባልነትን ያረጋግጡ ይጫኑ።

🎬 ፊልም ይቀበሉ፦ በግል ውይይት ፊልምን ይምረጡ፤ በቡድን /get ይጠቀሙ። የፊልሙ መልዕክት ከ40 ሰከንድ በኋላ በራስ-ሰር ይሰረዛል፤ ጊዜው ከማለቁ በፊት ያስቀምጡት ወይም ያስተላልፉት።

📤 ፊልም ይላኩ፦ በዋናው ምናሌ ላይ ላክን ይምረጡና ቪዲዮ ይላኩ። አስተዳዳሪዎች ወደ ማህደሩ ከመጨመራቸው በፊት ይመረምራሉ። በቡድን መጀመሪያ /submit ይላኩ። ለመሰረዝ /cancel ይላኩ።

📝 ፊልም ይጠይቁ፦ ሌሎች ባህሪያት → ፊልም ጥያቄን ይክፈቱና ስሙን ይላኩ። ተጠቃሚዎች በጥያቄዎች ላይ ድምጽ መስጠት ይችላሉ።

❤️ ተወዳጆች፣ ደረጃ መስጠት እና ሪፖርት፦ ከፊልሙ በታች ያሉትን አዝራሮች ይጠቀሙ።

👥 ጓደኞችን ይጋብዙ፦ ሌሎች ባህሪያት → ጓደኞችን ጋብዝ በመክፈት የግል ሊንክዎን ያጋሩ።

📢 ማስታወቂያ፦ ሌሎች ባህሪያት → ማስታወቂያ ይክፈቱ። ከመታተሙ በፊት ይመረመራል።

👑 የአስተዳዳሪ ፈቃድ፦ በግል ውይይት admin ይላኩ። ዋና አስተዳዳሪው ጥያቄውን ይመረምራል።

👥 የቡድን ትእዛዞች፦ /start ወይም /menu — ምናሌ፤ /get — ፊልም ተቀበል፤ /submit — ፊልም ላክ፤ /cancel — ሰርዝ፤ /help — ይህን መመሪያ አሳይ።

ቪዲዮ በቡድን ለመቀበል Telegram የሚዲያ መልዕክቶችን ወደ ቦቱ ማስተላለፍ አለበት። /submit በኋላ ቪዲዮ ካልደረሰ፣ በBotFather ውስጥ Group Privacy ያረጋግጡ።

`,
  af: `🆘 SUPER MAN — GEBRUIKERSGIDS

🌐 Taal: Stuur /start in 'n privaatklets en kies een van die 24 tale. Om dit later te verander, kies Taal in die hoofkieslys.

🔒 Kanaallidmaatskap: Sluit eers by @Super_Pump2 aan en druk dan Kontroleer lidmaatskap.

🎬 Kry 'n film: Kies Film in 'n privaatklets. Gebruik /get in 'n groep. Die filmboodskap word ná 40 sekondes outomaties verwyder; stoor of stuur dit aan voordat die tyd verstryk.

📤 Stuur 'n film: Kies Stuur in die hoofkieslys en stuur 'n video. Administrateurs hersien indienings voordat dit by die argief gevoeg word. Stuur /submit eerste in 'n groep. Stuur /cancel om te kanselleer.

📝 Versoek 'n film: Maak Ander funksies → Versoek film oop en stuur die titel. Gebruikers kan oor versoeke stem.

❤️ Gunstelinge, graderings en verslae: Gebruik die knoppies onder die film om dit te stoor, te gradeer of 'n probleem aan te meld.

👥 Nooi vriende: Maak Ander funksies → Nooi vriende oop en deel jou persoonlike skakel.

📢 Advertensies: Maak Ander funksies → Adverteer oop. Administrateurs hersien advertensies voor publikasie.

👑 Administrateurtoegang: Stuur admin in 'n privaatklets om toegang aan te vra. 'n Hoofadministrateur hersien die versoek.

👥 Groepopdragte:
/start of /menu — wys die kieslys
/get — kry 'n film
/submit — begin 'n indiening
/cancel — kanselleer
/help — wys hierdie gids

Om video's in groepe te ontvang, moet Telegram mediaboodskappe aan die bot deurgee. As video's ná /submit nie aankom nie, kontroleer Group Privacy in BotFather.

`,
  he: `🆘 SUPER MAN — מדריך למשתמש

🌐 שפה: שלחו /start בצ'אט פרטי ובחרו אחת מ-24 השפות. כדי לשנות שפה, בחרו שפה בתפריט הראשי.

🔒 חברות בערוץ: הצטרפו תחילה אל @Super_Pump2 ולאחר מכן לחצו על בדיקת חברות.

🎬 קבלת סרט: בצ'אט פרטי בחרו סרט. בקבוצה השתמשו ב-/get. הודעת הסרט נמחקת אוטומטית לאחר 40 שניות; שמרו או העבירו אותה לפני תום הזמן.

📤 שליחת סרט: בחרו שליחה בתפריט הראשי ושלחו סרטון. מנהלי המערכת בודקים את הסרטונים לפני הוספתם לארכיון. בקבוצה שלחו תחילה /submit. לביטול שלחו /cancel.

📝 בקשת סרט: פתחו אפשרויות נוספות → בקשת סרט ושלחו את השם. משתמשים יכולים להצביע על בקשות.

❤️ מועדפים, דירוגים ודיווחים: השתמשו בכפתורים שמתחת לסרט כדי לשמור אותו, לדרג או לדווח על בעיה.

👥 הזמנת חברים: פתחו אפשרויות נוספות → הזמנת חברים ושתפו את הקישור האישי שלכם.

📢 פרסומות: פתחו אפשרויות נוספות → פרסום. מנהלי המערכת בודקים פרסומות לפני פרסומן.

👑 גישת מנהל: שלחו admin בצ'אט פרטי כדי לבקש גישה. מנהל ראשי יבדוק את הבקשה.

👥 פקודות קבוצה:
/start או /menu — הצגת התפריט
/get — קבלת סרט
/submit — התחלת שליחה
/cancel — ביטול השליחה
/help — הצגת המדריך

כדי לקבל סרטונים בקבוצות, Telegram חייב להעביר לבוט הודעות מדיה. אם סרטונים שנשלחו אחרי /submit אינם מגיעים, בדקו את Group Privacy ב-BotFather.

`,
  uk: `🆘 SUPER MAN — ПОСІБНИК КОРИСТУВАЧА

🌐 Мова: Надішліть /start у приватному чаті та виберіть одну з 24 мов. Щоб змінити мову, відкрийте пункт «Мова» в головному меню.

🔒 Підписка на канал: Спочатку приєднайтеся до @Super_Pump2, потім натисніть «Перевірити підписку».

🎬 Отримати фільм: У приватному чаті виберіть «Фільм». У групі надішліть /get. Повідомлення з фільмом автоматично видаляється через 40 секунд — збережіть або перешліть його до завершення часу.

📤 Надіслати фільм: Виберіть «Надіслати» в головному меню та надішліть відео. Адміністратори перевіряють матеріали перед додаванням до архіву. У групі спочатку надішліть /submit. Для скасування надішліть /cancel.

📝 Запитати фільм: Відкрийте «Інші функції» → «Запит фільму» та надішліть назву. Користувачі можуть голосувати за запити.

❤️ Обране, оцінки та скарги: Кнопки під фільмом дають змогу зберегти його, оцінити або повідомити про проблему.

👥 Запросити друзів: Відкрийте «Інші функції» → «Запросити друзів» і поділіться особистим посиланням.

📢 Реклама: Відкрийте «Інші функції» → «Реклама». Адміністратори перевіряють оголошення перед публікацією.

👑 Доступ адміністратора: Надішліть admin у приватному чаті, щоб подати запит. Його розгляне головний адміністратор.

👥 Команди групи:
/start або /menu — показати меню
/get — отримати фільм
/submit — почати надсилання
/cancel — скасувати надсилання
/help — показати цей посібник

Щоб отримувати відео в групах, Telegram має передавати боту медіаповідомлення. Якщо відео після /submit не надходять, перевірте Group Privacy у BotFather.

`,
  uz: `🆘 SUPER MAN — FOYDALANUVCHI QO‘LLANMASI

🌐 Til: Shaxsiy chatda /start yuboring va 24 tildan birini tanlang. Tilni almashtirish uchun asosiy menyudan Til bo‘limini tanlang.

🔒 Kanal a’zoligi: Avval @Super_Pump2 kanaliga qo‘shiling, so‘ng A’zolikni tekshirish tugmasini bosing.

🎬 Film olish: Shaxsiy chatda Filmni tanlang. Guruhda /get yuboring. Film xabari 40 soniyadan keyin avtomatik o‘chiriladi; vaqt tugashidan oldin saqlang yoki boshqa joyga yuboring.

📤 Film yuborish: Asosiy menyudan Yuborish bo‘limini tanlang va video yuboring. Administratorlar arxivga qo‘shishdan oldin tekshiradi. Guruhda avval /submit yuboring. Bekor qilish uchun /cancel yuboring.

📝 Film so‘rash: Boshqa imkoniyatlar → Film so‘rash bo‘limini oching va nomini yuboring. Foydalanuvchilar so‘rovlarga ovoz berishi mumkin.

❤️ Sevimlilar, baholash va shikoyat: Film ostidagi tugmalar orqali saqlang, baholang yoki muammo haqida xabar bering.

👥 Do‘stlarni taklif qilish: Boshqa imkoniyatlar → Do‘stlarni taklif qilish bo‘limidan shaxsiy havolangizni ulashing.

📢 Reklama: Boshqa imkoniyatlar → Reklama bo‘limini tanlang. E’lonni chop etishdan oldin administratorlar tekshiradi.

👑 Administrator huquqi: Shaxsiy chatda admin yuborib ruxsat so‘rang. Bosh administrator so‘rovni ko‘rib chiqadi.

👥 Guruh buyruqlari:
/start yoki /menu — menyuni ko‘rsatish
/get — film olish
/submit — film yuborishni boshlash
/cancel — bekor qilish
/help — qo‘llanmani ko‘rsatish

Guruhdan video olish uchun Telegram media xabarlarini botga yetkazishi kerak. /submit dan keyin video kelmasa, BotFather ichidagi Group Privacy sozlamasini tekshiring.

`,
  az: `🆘 SUPER MAN — İSTİFADƏÇİ BƏLƏDÇİSİ

🌐 Dil: Şəxsi söhbətdə /start göndərin və 24 dildən birini seçin. Dili dəyişmək üçün əsas menyuda Dil bölməsini seçin.

🔒 Kanal üzvlüyü: Əvvəlcə @Super_Pump2 kanalına qoşulun, sonra Üzvlüyü yoxla düyməsini basın.

🎬 Film əldə edin: Şəxsi söhbətdə Film seçin. Qrupda /get göndərin. Film mesajı 40 saniyədən sonra avtomatik silinir; vaxt bitməzdən əvvəl saxlayın və ya yönləndirin.

📤 Film göndərin: Əsas menyudan Göndər seçin və video göndərin. Administratorlar arxivə əlavə etməzdən əvvəl videonu yoxlayırlar. Qrupda əvvəlcə /submit göndərin. Ləğv etmək üçün /cancel göndərin.

📝 Film istəyin: Digər imkanlar → Film istə bölməsini açın və adı göndərin. İstifadəçilər istəklərə səs verə bilərlər.

❤️ Seçilmişlər, qiymətləndirmə və şikayət: Filmin altındakı düymələrlə onu saxlayın, qiymətləndirin və ya problem bildirin.

👥 Dostları dəvət edin: Digər imkanlar → Dostları dəvət et bölməsini açın və şəxsi linkinizi paylaşın.

📢 Reklam: Digər imkanlar → Reklam bölməsini açın. Dərc edilməzdən əvvəl administratorlar yoxlayır.

👑 Administrator girişi: Şəxsi söhbətdə admin göndərərək giriş istəyin. Baş administrator müraciəti yoxlayacaq.

👥 Qrup əmrləri:
/start və ya /menu — menyunu göstər
/get — film al
/submit — film göndərməyə başla
/cancel — göndərişi ləğv et
/help — bu bələdçini göstər

Qruplarda video qəbul etmək üçün Telegram media mesajlarını bota çatdırmalıdır. /submit-dən sonra video gəlmirsə, BotFather-də Group Privacy ayarını yoxlayın.

`
};
const HELP_GUIDE_EN = HELP_GUIDES.en;

function stripStickerHelpSection(value) {
  return String(value || "")
    .split(/\n\s*\n/)
    .filter(paragraph => !/\/setsticker/i.test(paragraph))
    .join("\n\n")
    .trim();
}

async function getHelpGuide(env, language) {
  const lang = normalizeLanguage(language);
  const override = await env.BOT_DATA.get(`help:guide:${lang}`);
  if (override) return stripStickerHelpSection(override);
  if (lang === "en") {
    const legacy = await env.BOT_DATA.get("help:guide");
    if (legacy) return stripStickerHelpSection(String(legacy).replace(/20 seconds/gi, "40 seconds"));
  }
  return stripStickerHelpSection(HELP_GUIDES[lang] || HELP_GUIDE_EN);
}

async function showHelpLanguagePicker(env, chatId) {
  const rows = [];
  for (let i = 0; i < LANGUAGE_OPTIONS.length; i += 3) {
    rows.push(LANGUAGE_OPTIONS.slice(i, i + 3).map(item => ({
      text: item.label,
      callback_data: `admin:edit_help_lang:${item.code}`
    })));
  }
  rows.push([{ text: "🔙 پنل مدیریت", callback_data: "admin:panel" }]);
  await telegram(env, "sendMessage", {
    chat_id: chatId,
    text: "🌐 زبان راهنما را برای ویرایش انتخاب کنید:",
    reply_markup: { inline_keyboard: rows }
  });
}

async function sendHelpGuide(env, chatId, user = null) {
  const language = typeof user === "string" ? normalizeLanguage(user) : langOf(user);
  const guide = await getHelpGuide(env, language);
  await sendLongTelegramMessage(env, chatId, `${guide}\n\n${tr(user || "en", "guideLimitInfo")}`);
}

async function installGroupMenu(env, chatId) {
  return await telegram(env, "setMyCommands", {
    commands: GROUP_MENU_COMMANDS,
    scope: { type: "chat", chat_id: chatId }
  });
}

async function showGroupCommandSettings(env, chatId) {
  const enabled = await env.BOT_DATA.get("group:commands_enabled");
  const active = enabled !== "false";
  const text = `⚙️ GROUP COMMANDS\n\nStatus: ${active ? "Enabled" : "Disabled"}\n\nCommands: /start, /menu, /get, /submit, /cancel, /help\n\nYou can publish these commands to all group chats or remove the global command list.`;
  await telegram(env, "sendMessage", {
    chat_id: chatId,
    text,
    reply_markup: {
      inline_keyboard: [
        [{ text: "✅ Enable / refresh in all groups", callback_data: "admin:group_commands:enable" }],
        [{ text: "⛔ Disable group commands", callback_data: "admin:group_commands:disable" }],
        [{ text: "🔙 Back", callback_data: "admin:panel" }]
      ]
    }
  });
}

async function configureGroupCommands(env, callback, enabled) {
  if (!isMainAdmin(env, callback.from.id)) {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "⛔", show_alert: true });
    return;
  }
  const result = enabled
    ? await telegram(env, "setMyCommands", { commands: GROUP_MENU_COMMANDS, scope: { type: "all_group_chats" } })
    : await telegram(env, "deleteMyCommands", { scope: { type: "all_group_chats" } });
  if (result?.ok) await env.BOT_DATA.put("group:commands_enabled", enabled ? "true" : "false");
  await telegram(env, "answerCallbackQuery", {
    callback_query_id: callback.id,
    text: result?.ok ? (enabled ? "✅ Commands enabled" : "✅ Global commands removed") : "❌ Telegram API error",
    show_alert: !result?.ok
  });
  await showGroupCommandSettings(env, callback.message.chat.id);
}

async function showStickerSettings(env, chatId) {
  const sections = [
    ["get_movie", "🎬 Get Movie"], ["submit_movie", "📤 Submit Movie"],
    ["language", "🌐 Language"], ["request_movie", "📝 Request Movie"],
    ["favorites", "❤️ Favorites"], ["help", "🆘 Help"],
    ["other_features", "✨ Other Features"], ["menu", "📋 Menu"], ["admin", "👑 Admin"]
  ];
  const rows = sections.map(([key, label]) => [{ text: label, callback_data: `admin:sticker_set:${key}` }]);
  rows.push([{ text: "🔙 Back", callback_data: "admin:panel" }]);
  await telegram(env, "sendMessage", {
    chat_id: chatId,
    text: "🎨 Choose a section. Then send the Telegram sticker you want the bot to show for that action.",
    reply_markup: { inline_keyboard: rows }
  });
}

async function handleMyChatMember(env, update) {
  const chat = update.chat;
  if (!chat || !["group", "supergroup"].includes(chat.type)) return;
  const status = update.new_chat_member?.status;
  if (status === "administrator" || status === "member") {
    if (await env.BOT_DATA.get("group:commands_enabled") !== "false") {
      await installGroupMenu(env, chat.id).catch(error => console.error("Group menu setup error:", error));
    }
  } else if (status === "left" || status === "kicked") {
    await telegram(env, "deleteMyCommands", {
      scope: { type: "chat", chat_id: chat.id }
    }).catch(() => {});
  }
}

async function handleGroupCommand(env, message, user, ctx) {
  const text = String(message.text || "").trim();
  const match = text.match(/^\/([a-z0-9_]+)(?:@([a-z0-9_]+))?(?:\s|$)/i);
  if (!match) return false;
  const command = match[1].toLowerCase();
  const me = await telegram(env, "getMe", {});
  if (!me?.ok || !me.result?.username) return true;
  if (match[2] && match[2].toLowerCase() !== me.result.username.toLowerCase()) return false;

  const enabled = await env.BOT_DATA.get("group:commands_enabled");
  if (enabled === "false") {
    if (["start", "menu", "get", "submit", "cancel", "help"].includes(command)) {
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: "Group commands are currently disabled by the bot administrators." });
      return true;
    }
    return false;
  }

  if (command === "start" || command === "menu") {
    await installGroupMenu(env, message.chat.id).catch(() => {});
    await telegram(env, "sendMessage", {
      chat_id: message.chat.id,
      text: "🎬 SUPER MAN — Group Menu\nChoose an action below or use /get, /submit, /help.",
      reply_markup: {
        inline_keyboard: [
          [
            { text: "🎬 Get a Movie", callback_data: "group:get", style: "success" },
            { text: "📤 Submit a Movie", callback_data: "group:submit", style: "success" }
          ],
          [{ text: "🆘 Help", callback_data: "group:help", style: "primary" }]
        ]
      }
    });
    return true;
  }
  if (command === "get") {
    await sendSectionSticker(env, message.chat.id, "get_movie");
    await getMovieForUser(env, message.chat.id, user, ctx);
    return true;
  }
  if (command === "submit") {
    if (!(await hasMembershipOrAdminAccess(env, user.id))) {
      await sendMembershipMessage(env, message.chat.id, langOf(user));
      return true;
    }
    await env.BOT_DATA.put(`group_submit:${message.chat.id}:${user.id}`, "1", { expirationTtl: 1800 });
    await sendSectionSticker(env, message.chat.id, "submit_movie");
    await telegram(env, "sendMessage", {
      chat_id: message.chat.id,
      text: `📤 ${user.first_name || "User"}, send the video in this group now. It will be sent to the moderation queue. Use /cancel to stop.`
    });
    return true;
  }
  if (command === "cancel") {
    await deleteKey(env, `group_submit:${message.chat.id}:${user.id}`);
    await telegram(env, "sendMessage", { chat_id: message.chat.id, text: "✅ Group submission cancelled." });
    return true;
  }
  if (command === "help") {
    await sendHelpGuide(env, message.chat.id, user);
    return true;
  }
  return false;
}

async function handleGroupCallback(env, callback, ctx) {
  const user = await ensureUser(env, callback.from);
  const chatId = callback.message.chat.id;
  if (user.blocked) {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: tr(user, "blocked"), show_alert: true });
    return;
  }
  if (callback.data === "group:get") {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await sendSectionSticker(env, chatId, "get_movie");
    await getMovieForUser(env, chatId, user, ctx);
    return;
  }
  if (callback.data === "group:submit") {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    if (!(await hasMembershipOrAdminAccess(env, user.id))) {
      await sendMembershipMessage(env, chatId, langOf(user));
      return;
    }
    await env.BOT_DATA.put(`group_submit:${chatId}:${user.id}`, "1", { expirationTtl: 1800 });
    await sendSectionSticker(env, chatId, "submit_movie");
    await telegram(env, "sendMessage", { chat_id: chatId, text: `📤 ${user.first_name || "User"}, send the video in this group now. It will be reviewed before publication. Use /cancel to stop.` });
    return;
  }
  if (callback.data === "group:help") {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await sendHelpGuide(env, chatId, user);
  }
}

/* =========================================================
   Main update handler
========================================================= */

async function handleStart(env, message, user) {
  const firstStart = !user.first_start_at;
  if (firstStart) {
    user.first_start_at = now();
    await saveUser(env, user);
  }
  const parameter = String(message.text || "").split(" ")[1] || "";
  await registerPendingReferral(env, user, parameter, firstStart);

  if (!user.language_selected) {
    await showLanguagePicker(env, message.chat.id);
    return;
  }

  if (!(await hasMembershipOrAdminAccess(env, user.id))) {
    await sendMembershipMessage(env, message.chat.id, langOf(user));
    return;
  }

  user.joined = true;
  await saveUser(env, user);
  await completeReferral(env, user);
  await sendWelcomeIfNeeded(env, message.chat.id, user);
  await sendMainMenu(env, message.chat.id, user);
}

async function handleLanguageCallback(env, callback) {
  const user = await ensureUser(env, callback.from);
  const requestedLanguage = String(callback.data || "").split(":")[1];
  user.language = normalizeLanguage(requestedLanguage);
  user.language_selected = true;
  await ensureLanguageDictionary(env, user.language);
  await saveUser(env, user);
  await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: tr(user, "languageSaved") });

  if (!(await hasMembershipOrAdminAccess(env, user.id))) {
    await sendMembershipMessage(env, callback.message.chat.id, langOf(user));
    return;
  }
  user.joined = true;
  await saveUser(env, user);
  await completeReferral(env, user);
  await sendWelcomeIfNeeded(env, callback.message.chat.id, user);
  await sendMainMenu(env, callback.message.chat.id, user);
}

async function handleMembershipCallback(env, callback) {
  const user = await ensureUser(env, callback.from);
  if (!(await hasMembershipOrAdminAccess(env, user.id))) {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: tr(user, "notMember"), show_alert: true });
    return;
  }
  user.joined = true;
  await saveUser(env, user);
  await completeReferral(env, user);
  await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "✅" });
  await sendWelcomeIfNeeded(env, callback.message.chat.id, user);
  await sendMainMenu(env, callback.message.chat.id, user);
}

async function handleMenuCallback(env, callback, ctx) {
  const user = await ensureUser(env, callback.from);
  const chatId = callback.message.chat.id;
  const data = callback.data;
  const language = langOf(user);
  const needsMembership = !["menu:open", "menu:language"].includes(data);
  if (needsMembership && !(await hasMembershipOrAdminAccess(env, user.id))) {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: tr(user, "notMember"), show_alert: true });
    await sendMembershipMessage(env, chatId, language);
    return true;
  }

  if (data === "menu:open") {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await telegram(env, "sendMessage", {
      chat_id: chatId,
      text: tr(user, "menuTitle"),
      reply_markup: expandedMenu(language)
    });
    return true;
  }
  if (data === "menu:get") {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await getMovieForUser(env, chatId, user, ctx);
    return true;
  }
  if (data === "menu:submit") {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await env.BOT_DATA.put(`state:${user.id}`, "submit", { expirationTtl: 1800 });
    await telegram(env, "sendMessage", { chat_id: chatId, text: mediaSendPrompt(user) });
    return true;
  }
  if (data === "menu:request") {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await env.BOT_DATA.put(`state:${user.id}`, "request");
    await telegram(env, "sendMessage", { chat_id: chatId, text: tr(user, "requestPrompt") });
    return true;
  }
  if (data === "menu:favorites") {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await showFavorites(env, chatId, user);
    return true;
  }
  if (data === "menu:invite") {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await showInvite(env, chatId, user);
    return true;
  }
  if (data === "menu:language") {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await showLanguagePicker(env, chatId);
    return true;
  }
  if (data === "menu:admin") {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await showAdminPanel(env, chatId, user);
    return true;
  }
  if (data === "menu:help") {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await sendHelpGuide(env, chatId, user);
    return true;
  }
  return false;
}

async function handleReplyMenuButton(env, message, user, ctx) {
  if (!message.text) return false;
  const text = message.text.trim();
  const language = langOf(user);
  const chatId = message.chat.id;

  if (sameMenuLabel(text, tr(user, "menuOpen"), "📋 باز کردن منو", "📋 Open Menu")) {
    await sendSectionSticker(env, chatId, "menu");
    await telegram(env, "sendMessage", {
      chat_id: chatId,
      text: tr(user, "menuTitle"),
      reply_markup: expandedMenu(language)
    });
    return true;
  }

  if (sameMenuLabel(text, tr(user, "closeMenu"), "⚫ بستن منو", "⚫ Close Menu")) {
    await sendSectionSticker(env, chatId, "menu");
    await telegram(env, "sendMessage", {
      chat_id: chatId,
      text: tr(user, "menuClosed"),
      reply_markup: bottomMenu(language)
    });
    return true;
  }

  if (sameMenuLabel(text, tr(user, "backMain"), "⚫ بازگشت به منوی اصلی", "⚫ Back to Main Menu")) {
    await sendSectionSticker(env, chatId, "menu");
    await telegram(env, "sendMessage", {
      chat_id: chatId,
      text: tr(user, "menuTitle"),
      reply_markup: expandedMenu(language)
    });
    return true;
  }

  if (sameMenuLabel(text, menuButtonText(language, "otherFeatures"), tr(user, "otherFeaturesTitle"))) {
    await sendSectionSticker(env, chatId, "other_features");
    const admin = await isAnyAdmin(env, user.id);
    await telegram(env, "sendMessage", {
      chat_id: chatId,
      text: tr(user, "otherFeaturesTitle"),
      reply_markup: otherFeaturesMenu(language, admin)
    });
    return true;
  }

  const normalizedActions = new Map();
  const addActionLabels = (action, ...labels) => {
    for (const label of labels) {
      const normalized = normalizeMenuLabel(label);
      if (normalized) normalizedActions.set(normalized, action);
    }
  };
  addActionLabels("get", menuButtonText(language, "getMovie"), tr(user, "getMovie"),
    "🎬 دریافت فیلم", "دریافت ویدیو", "🎬 فیلم", "فیلم", "Get Movie", "Get a Movie", "Movie");
  addActionLabels("submit", menuButtonText(language, "submitMovie"), tr(user, "submitMovie"),
    "📤 ارسال فیلم", "ارسال", "Send Movie", "Submit Movie");
  addActionLabels("language", menuButtonText(language, "changeLanguage"), tr(user, "changeLanguage"),
    "تغییر زبان", "Language");
  addActionLabels("favorites", menuButtonText(language, "favorites"), tr(user, "favorites"),
    "علاقه‌مندی‌ها", "Favorites", "Saved");
  addActionLabels("help", menuButtonText(language, "help"), tr(user, "help"), "راهنما", "Help");
  addActionLabels("invite", menuButtonText(language, "invite"), tr(user, "invite"), "دعوت دوستان", "Invite Friends");
  addActionLabels("request", menuButtonText(language, "requestMovie"), tr(user, "requestMovie"),
    "درخواست فیلم", "Request Movie");
  addActionLabels("advertise", menuButtonText(language, "advertise"), tr(user, "advertise"),
    "تبلیغ", "Advertise");
  addActionLabels("admin", menuButtonText(language, "admin"), tr(user, "admin"),
    "👑 پنل مدیریت", "پنل مدیریت", "پنل ادمین", "Admin Panel");
  const action = normalizedActions.get(normalizeMenuLabel(text));
  if (!action) return false;

  if (action !== "language" && action !== "admin" && !(await hasMembershipOrAdminAccess(env, user.id))) {
    await sendMembershipMessage(env, chatId, language);
    return true;
  }
  if (action === "admin" && !(await isAnyAdmin(env, user.id))) {
    await telegram(env, "sendMessage", { chat_id: chatId, text: tr(user, "denied") });
    return true;
  }

  await deleteKey(env, `state:${user.id}`);
  const stickerByAction = {
    get: "get_movie", submit: "submit_movie", request: "request_movie",
    favorites: "favorites", invite: "invite", language: "language",
    advertise: "advertisements", admin: "admin"
  };
  await sendSectionSticker(env, chatId, stickerByAction[action]);
  if (action === "get") {
    await getMovieForUser(env, chatId, user, ctx);
  } else if (action === "submit") {
    // This state was missing in the reply-keyboard path, so uploaded videos were
    // treated as ordinary files instead of being sent to the moderation queue.
    await env.BOT_DATA.put(`state:${user.id}`, "submit", { expirationTtl: 1800 });
    await telegram(env, "sendMessage", { chat_id: chatId, text: mediaSendPrompt(user) });
  } else if (action === "request") {
    await env.BOT_DATA.put(`state:${user.id}`, "request");
    await telegram(env, "sendMessage", { chat_id: chatId, text: tr(user, "requestPrompt") });
  } else if (action === "favorites") {
    await showFavorites(env, chatId, user);
  } else if (action === "invite") {
    await showInvite(env, chatId, user);
  } else if (action === "language") {
    await showLanguagePicker(env, chatId);
  } else if (action === "advertise") {
    await env.BOT_DATA.put(`state:${user.id}`, "advertisement_submit", { expirationTtl: 1800 });
    await telegram(env, "sendMessage", { chat_id: chatId, text: tr(user, "advertisePrompt") });
  } else if (action === "admin") {
    await showAdminPanel(env, chatId, user);
  } else if (action === "help") {
    await sendHelpGuide(env, chatId, user);
  }
  return true;
}

async function handleMessage(env, message, ctx) {
  if (!message.from) return;
  const isGroup = ["group", "supergroup"].includes(message.chat?.type);
  const user = await ensureUser(env, message.from);
  const activityNow = now();
  if (activityNow - Number(user.last_active || 0) >= USER_LAST_ACTIVE_WRITE_INTERVAL) {
    user.last_active = activityNow;
    await saveUser(env, user);
  }

  if (
    message.chat?.type === "private" &&
    message.text &&
    /^\/myid(?:@\w+)?$/i.test(message.text.trim())
  ) {
    const mainAdmin = isMainAdmin(env, user.id);
    const anyAdmin = await isAnyAdmin(env, user.id);
    const role = mainAdmin ? "👑 مدیر اصلی" : anyAdmin ? "🛡️ مدیر عادی" : "👤 کاربر عادی";
    const ownerSetupHint = mainAdmin
      ? "✅ شناسهٔ شما در فهرست مدیران اصلی ثبت شده است."
      : "برای تبدیل این حساب به مدیر اصلی، متغیر OWNER_ID را در تنظیمات Cloudflare Worker برابر همین شناسه قرار دهید و Worker را Deploy کنید.";
    await telegram(env, "sendMessage", {
      chat_id: message.chat.id,
      text: `🆔 شناسه عددی تلگرام شما: ${user.id}\nوضعیت دسترسی: ${role}\n\n${ownerSetupHint}`
    });
    return;
  }

  if (user.blocked && !isMainAdmin(env, user.id)) {
    if (!isGroup) await telegram(env, "sendMessage", { chat_id: message.chat.id, text: tr(user, "blocked") });
    return;
  }

  // Do not block photo access while a video-limit request is pending.
  // Video delivery and additional limit-unlock submissions are checked in their own handlers.

  if (isGroup) {
    if (message.text && await handleGroupCommand(env, message, user, ctx)) return;
    const groupSubmitKey = `group_submit:${message.chat.id}:${user.id}`;
    const groupSubmitActive = await env.BOT_DATA.get(groupSubmitKey);
    if (groupSubmitActive && (message.photo || message.video || message.document)) {
      const isAllowedMedia = Boolean(message.photo?.length) || Boolean(message.video?.file_id) ||
        (Boolean(message.document?.file_id) && /^video\//i.test(String(message.document.mime_type || "")));
      if (!isAllowedMedia) {
        await telegram(env, "sendMessage", { chat_id: message.chat.id, text: "Please send a photo or video, or use /cancel." });
        return;
      }
      await deleteKey(env, groupSubmitKey);
      await handleSubmittedMovie(env, message);
      return;
    }
    return;
  }

  if (message.text && /^\/help(?:@\w+)?(?:\s|$)/i.test(message.text.trim())) {
    await sendHelpGuide(env, message.chat.id, user);
    return;
  }

  if (message.text && (message.text === "/start" || message.text.startsWith("/start "))) {
    await handleStart(env, message, user);
    return;
  }

  const activeState = await env.BOT_DATA.get(`state:${user.id}`);

  if (activeState === "admin_update_image") {
    if (!isMainAdmin(env, user.id)) {
      await deleteKey(env, `state:${user.id}`);
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: tr(user, "denied") });
      return;
    }
    if (message.text?.trim() === "/cancel") {
      await deleteKey(env, `state:${user.id}`);
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: "✅ ساخت اطلاعیه تصویری لغو شد." });
      return;
    }
    if (!Array.isArray(message.photo) || !message.photo.length) {
      await telegram(env, "sendMessage", {
        chat_id: message.chat.id,
        text: "❌ لطفاً خود تصویر را به‌صورت Photo همراه متن در قسمت Caption ارسال کنید. برای لغو /cancel را بفرستید."
      });
      return;
    }
    const caption = String(message.caption || "").trim();
    if (!caption) {
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: "❌ متن اطلاعیه را در قسمت Caption تصویر بنویسید." });
      return;
    }
    if (caption.length > 1024) {
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: "❌ متن زیر تصویر نباید بیشتر از ۱۰۲۴ نویسه باشد." });
      return;
    }
    const photo = message.photo[message.photo.length - 1];
    try {
      const result = await startAdminImageBroadcast(env, user.id, photo.file_id, caption);
      await deleteKey(env, `state:${user.id}`);
      await logAction(env, user.id, "update_image_broadcast_started", { caption_length: caption.length });
      await telegram(env, "sendMessage", {
        chat_id: message.chat.id,
        text: `✅ اطلاعیه تصویری در صف ارسال قرار گرفت.\n\nارسال به کاربران به‌صورت مرحله‌ای انجام می‌شود تا فشار ناگهانی به ربات وارد نشود.\nشناسه: ${result.broadcast_id || "ثبت شد"}`
      });
    } catch (error) {
      console.error("Admin image broadcast start failed:", error);
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: `❌ شروع ارسال اطلاعیه انجام نشد: ${String(error?.message || error).slice(0, 400)}` });
    }
    return;
  }

  if (message.chat.type === "private" && isMainAdmin(env, user.id) && message.text) {
    const setupCommand = message.text.trim().match(/^\/setsticker(?:@\w+)?(?:\s+([a-z0-9_]+))?$/i);
    if (setupCommand) {
      const key = String(setupCommand[1] || "").toLowerCase();
      if (!STICKER_KEYS.includes(key)) {
        await telegram(env, "sendMessage", {
          chat_id: message.chat.id,
          text: `🎨 برای تنظیم استیکر، دستور زیر را بفرستید و سپس خود استیکر را ارسال کنید:\n/setsticker get_movie\n\nکلیدهای مجاز:\n${STICKER_KEYS.join(", ")}`
        });
        return;
      }
      await env.BOT_DATA.put(`state:${user.id}`, `sticker_setup:${key}`, { expirationTtl: 600 });
      await telegram(env, "sendMessage", {
        chat_id: message.chat.id,
        text: `🎨 استیکر بخش «${key}» را در پیام بعدی ارسال کنید. برای لغو /cancel را بفرستید.`
      });
      return;
    }
  }

  if (activeState === "admin_category_name_new") {
    if (!isMainAdmin(env, user.id)) {
      await deleteKey(env, `state:${user.id}`);
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: tr(user, "denied") });
      return;
    }
    const name = String(message.text || "").trim();
    if (name === "/cancel") {
      await deleteKey(env, `state:${user.id}`);
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: "✅ ساخت دسته‌بندی لغو شد." });
      return;
    }
    if (!name || name.length > 50) {
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: "❌ نام دسته‌بندی باید بین ۱ تا ۵۰ نویسه باشد. برای لغو /cancel را بفرستید." });
      return;
    }
    const id = `c${now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
    await env.BOT_DATA.put(`category:draft:${user.id}`, JSON.stringify({ id, name }), { expirationTtl: 1800 });
    await deleteKey(env, `state:${user.id}`);
    await showCategoryScopePicker(env, message.chat.id, id, "create");
    return;
  }

  if (typeof activeState === "string" && activeState.startsWith("admin_category_rename:")) {
    if (!isMainAdmin(env, user.id)) {
      await deleteKey(env, `state:${user.id}`);
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: tr(user, "denied") });
      return;
    }
    const categoryId = activeState.slice("admin_category_rename:".length);
    const name = String(message.text || "").trim();
    if (name === "/cancel") {
      await deleteKey(env, `state:${user.id}`);
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: "✅ تغییر نام لغو شد." });
      return;
    }
    if (!name || name.length > 50) {
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: "❌ نام باید بین ۱ تا ۵۰ نویسه باشد. برای لغو /cancel را بفرستید." });
      return;
    }
    const categories = await getCustomCategories(env);
    const category = categories.find(item => String(item.id) === categoryId);
    if (category) {
      category.name = name;
      category.labels = {};
      await saveCustomCategories(env, categories);
      await logAction(env, user.id, "custom_category_renamed", { category_id: categoryId });
    }
    await deleteKey(env, `state:${user.id}`);
    await telegram(env, "sendMessage", { chat_id: message.chat.id, text: category ? "✅ نام دسته‌بندی تغییر کرد." : "❌ دسته‌بندی پیدا نشد." });
    await showCustomCategoryManagement(env, message.chat.id);
    return;
  }

  if (typeof activeState === "string" && activeState.startsWith("sticker_setup:")) {
    if (message.text?.trim() === "/cancel") {
      await deleteKey(env, `state:${user.id}`);
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: "✅ تنظیم استیکر لغو شد." });
      return;
    }
    const stickerKey = activeState.slice("sticker_setup:".length);
    if (message.sticker?.file_id && STICKER_KEYS.includes(stickerKey) && isMainAdmin(env, user.id)) {
      await env.BOT_DATA.put(`section_sticker:${stickerKey}`, message.sticker.file_id);
      await deleteKey(env, `state:${user.id}`);
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: `✅ استیکر بخش «${stickerKey}» ذخیره شد.` });
      return;
    }
    await telegram(env, "sendMessage", { chat_id: message.chat.id, text: "لطفاً یک استیکر ارسال کنید یا برای لغو /cancel را بفرستید." });
    return;
  }

  if (activeState === "admin_add_user") {
    if (!isMainAdmin(env, user.id)) {
      await deleteKey(env, `state:${user.id}`);
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: tr(user, "denied") });
      return;
    }
    const value = String(message.text || "").trim();
    if (value === "/cancel") {
      await deleteKey(env, `state:${user.id}`);
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: "✅ افزودن مدیر لغو شد." });
      return;
    }
    if (!value) {
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: "❌ لطفاً ID عددی یا @username بفرستید." });
      return;
    }
    await deleteKey(env, `state:${user.id}`);
    const result = await addAdminFromInput(env, value, user.id);
    await telegram(env, "sendMessage", { chat_id: message.chat.id, text: result.message });
    await showAdminManagement(env, message.chat.id);
    return;
  }

  if (typeof activeState === "string" && activeState.startsWith("admin_help_edit")) {
    if (!(await isAnyAdmin(env, user.id))) {
      await deleteKey(env, `state:${user.id}`);
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: tr(user, "denied") });
      return;
    }
    const guideLanguage = normalizeLanguage(activeState.includes(":") ? activeState.split(":")[1] : "en");
    const guideText = String(message.text || "").trim();
    if (guideText === "/cancel") {
      await deleteKey(env, `state:${user.id}`);
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: "✅ ویرایش راهنما لغو شد." });
      return;
    }
    if (guideText === "/reset") {
      await deleteKey(env, `help:guide:${guideLanguage}`);
      if (guideLanguage === "en") await deleteKey(env, "help:guide");
      await deleteKey(env, `state:${user.id}`);
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: `✅ راهنمای زبان ${guideLanguage} به ترجمه پیش‌فرض برگشت.` });
      return;
    }
    if (!guideText || guideText.length > 3900) {
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: "❌ متن راهنما باید بین ۱ تا ۳۹۰۰ نویسه باشد. برای لغو /cancel و برای بازگرداندن ترجمه پیش‌فرض /reset را بفرستید." });
      return;
    }
    await env.BOT_DATA.put(`help:guide:${guideLanguage}`, guideText);
    if (guideLanguage === "en") await env.BOT_DATA.put("help:guide", guideText);
    await deleteKey(env, `state:${user.id}`);
    await logAction(env, user.id, "help_guide_edited", { language: guideLanguage, length: guideText.length });
    await telegram(env, "sendMessage", { chat_id: message.chat.id, text: `✅ راهنمای زبان ${guideLanguage} ذخیره و به‌روزرسانی شد.` });
    return;
  }

  if (typeof activeState === "string" && activeState.startsWith("admin_announcement_text:")) {
    const targetLanguage = normalizeLanguage(activeState.split(":")[1]);
    if (!(await isAnyAdmin(env, user.id))) {
      await deleteKey(env, `state:${user.id}`);
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: tr(user, "denied") });
      return;
    }
    const announcementText = String(message.text || "").trim();
    if (announcementText === "/cancel") {
      await deleteKey(env, `state:${user.id}`);
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: tr(user, "announcementCancelled") });
      return;
    }
    if (!message.text) {
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: tr(user, "announcementTextRequired") });
      return;
    }
    if (announcementText.length > 3500) {
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: tr(user, "announcementTooLong") });
      return;
    }
    if (!announcementText) {
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: tr(user, "announcementTextRequired") });
      return;
    }
    await deleteKey(env, `state:${user.id}`);
    await broadcastLanguageAnnouncement(env, message.chat.id, user, announcementText, targetLanguage);
    return;
  }

  if (typeof activeState === "string" && activeState.startsWith("admin_movie_edit:")) {
    if (!(await isAnyAdmin(env, user.id))) {
      await deleteKey(env, `state:${user.id}`);
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: tr(user, "denied") });
      return;
    }
    if (message.text?.trim() === "/cancel") {
      await deleteKey(env, `state:${user.id}`);
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: "✅ لغو شد." });
      return;
    }
    const newCaption = String(message.text || "").trim();
    if (!newCaption) {
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: tr(user, "adminMovieEditPrompt") });
      return;
    }
    if (newCaption.length > 1000) {
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: tr(user, "adminMovieEditTooLong") });
      return;
    }
    const movieId = activeState.slice("admin_movie_edit:".length);
    const movies = await getMovies(env);
    const movie = movies.find(item => String(item.id) === String(movieId));
    if (!movie) {
      await deleteKey(env, `state:${user.id}`);
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: "❌ فیلم پیدا نشد." });
      return;
    }
    movie.caption = newCaption;
    await saveMovies(env, movies);
    await deleteKey(env, `state:${user.id}`);
    await telegram(env, "sendMessage", { chat_id: message.chat.id, text: tr(user, "adminMovieEditSaved") });
    await logAction(env, user.id, "movie_caption_edited", { movie_id: movieId });
    return;
  }

  if (typeof activeState === "string" && activeState.startsWith("admin_ad_edit:")) {
    if (!(await isAnyAdmin(env, user.id))) {
      await deleteKey(env, `state:${user.id}`);
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: tr(user, "denied") });
      return;
    }
    if (message.text?.trim() === "/cancel") {
      await deleteKey(env, `state:${user.id}`);
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: tr(user, "advertiseCancelled") });
      return;
    }
    if (!isCopyableAdvertisementMessage(message)) {
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: tr(user, "advertiseInvalid") });
      return;
    }
    const adId = activeState.slice("admin_ad_edit:".length);
    const ads = await getAdvertisements(env);
    const ad = ads.find(item => String(item.id) === String(adId));
    if (!ad || ad.status === "deleted") {
      await deleteKey(env, `state:${user.id}`);
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: tr(user, "adminAdNotFound") });
      return;
    }
    ad.source_chat_id = message.chat.id;
    ad.source_message_id = message.message_id;
    ad.edited_at = now();
    ad.edited_by = String(user.id);
    await saveAdvertisements(env, ads);
    await deleteKey(env, `state:${user.id}`);
    await telegram(env, "sendMessage", { chat_id: message.chat.id, text: tr(user, "adminAdUpdated") });
    await logAction(env, user.id, "advertisement_edited", { advertisement_id: adId });
    return;
  }

  if (message.text && /^admin$/i.test(message.text.trim())) {
    await submitAdminRequest(env, user);
    return;
  }

  const state = await env.BOT_DATA.get(`state:${user.id}`);

  if (state === "advertisement_submit") {
    if (message.text?.trim() === "/cancel") {
      await deleteKey(env, `state:${user.id}`);
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: tr(user, "advertiseCancelled") });
      return;
    }
    if (!isCopyableAdvertisementMessage(message)) {
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: tr(user, "advertiseInvalid") });
      return;
    }
    await deleteKey(env, `state:${user.id}`);
    await submitAdvertisement(env, message, user);
    return;
  }

  if (await handleReplyMenuButton(env, message, user, ctx)) return;

  if (message.photo || message.video || message.document) {
    const isAllowedMedia = Boolean(message.photo?.length) || Boolean(message.video?.file_id) ||
      (Boolean(message.document?.file_id) && /^video\//i.test(String(message.document.mime_type || "")));
    if (!isAllowedMedia || (state !== "submit" && !( !isMainAdmin(env, user.id) && movieLimitIsDue(user) ))) {
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: mediaSendPrompt(user) });
      return;
    }
    if (state === "submit" && message.text?.trim() === "/cancel") {
      await deleteKey(env, `state:${user.id}`);
      await telegram(env, "sendMessage", { chat_id: message.chat.id, text: "✅ حالت ارسال پایان یافت." });
      return;
    }
    // Keep the submit state active so one menu tap can be followed by multiple uploads.
    await handleSubmittedMovie(env, message);
    return;
  }
  if (state === "submit" && message.text?.trim() === "/cancel") {
    await deleteKey(env, `state:${user.id}`);
    await telegram(env, "sendMessage", { chat_id: message.chat.id, text: "✅ حالت ارسال پایان یافت." });
    return;
  }

  if (state === "request" && message.text) {
    await deleteKey(env, `state:${user.id}`);
    const item = await createMovieRequest(env, user, message.text);
    await telegram(env, "sendMessage", { chat_id: message.chat.id, text: item ? tr(user, "requestSaved") : tr(user, "requestInvalid") });
    if (item) {
      await notifyMainAdmins(env, `📝 درخواست جدید\n\n🎬 ${item.name}\n🔥 ${item.votes}\n👤 ${user.id}`);
    }
    return;
  }

  if (sameMenuLabel(message.text, tr(user, "admin"), menuButtonText(langOf(user), "admin"))) {
    if (await isAnyAdmin(env, user.id)) await showAdminPanel(env, message.chat.id, user);
    else await telegram(env, "sendMessage", { chat_id: message.chat.id, text: tr(user, "denied") });
    return;
  }

  if (message.text) {
    await telegram(env, "sendMessage", { chat_id: message.chat.id, text: tr(user, "useMenu") });
  }
}

async function handleMovieCallback(env, callback, ctx) {
  const user = await ensureUser(env, callback.from);
  const data = callback.data;

  if (data.startsWith("movie:fav:")) {
    const parts = data.split(":");
    const action = parts[2];
    const movieId = parts[3];
    if (action === "add") {
      await addFavorite(env, user, movieId);
      await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: tr(user, "addedFavorite") });
    } else {
      await removeFavorite(env, user, movieId);
      await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: tr(user, "removedFavorite") });
    }
    return;
  }

  if (data.startsWith("movie:again:")) {
    const movie = await findMovie(env, data.split(":")[2]);
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    if (movie) await sendUserMovie(env, callback.message.chat.id, movie, user, ctx);
    return;
  }

  if (data.startsWith("movie:rate:")) {
    const parts = data.split(":");
    await rateMovie(env, callback, parts[2], Number(parts[3]));
    return;
  }

  if (data.startsWith("movie:report:")) {
    const parts = data.split(":");
    if (parts.length === 3) {
      await showReportMenu(env, callback, parts[2]);
    } else {
      const reasons = { broken: tr(user, "reportBroken"), wrong: tr(user, "reportWrong"), duplicate: tr(user, "reportDuplicate"), other: tr(user, "reportOther") };
      await reportMovie(env, callback, parts[2], reasons[parts[3]] || reasons.other);
    }
    return;
  }

  if (data.startsWith("favorite:view:")) {
    const movie = await findMovie(env, data.split(":")[2]);
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    if (movie) await sendUserMovie(env, callback.message.chat.id, movie, user, ctx);
    return;
  }

}

async function handleAdminCallback(env, callback, ctx) {
  const userId = String(callback.from.id);
  if (!(await isAnyAdmin(env, userId))) {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: tr("fa", "denied"), show_alert: true });
    return;
  }
  const data = callback.data;
  const chatId = callback.message.chat.id;
  const limitedAdminActions = new Set(["admin:panel", "admin:back", "admin:pending", "admin:movie_requests", "admin:edit_help", "admin:button_colors"]);
  const allowedLimitedAdminAction = limitedAdminActions.has(data) || data.startsWith("admin:edit_help_lang:") || data.startsWith("admin:button_color_target:") || data.startsWith("admin:button_color_set:");
  if (!isMainAdmin(env, userId) && !allowedLimitedAdminAction) {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "⛔ This action is reserved for main admins.", show_alert: true });
    return;
  }

  if (data === "admin:panel" || data === "admin:back" || data === "admin:panel:refresh") {
    const user = await ensureUser(env, callback.from);
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await showAdminPanel(env, chatId, user);
    return;
  }

  if (data === "admin:edit_help") {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await showHelpLanguagePicker(env, chatId);
    return;
  }

  if (data === "admin:button_colors") {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await showButtonColorSettings(env, chatId);
    return;
  }

  if (data.startsWith("admin:button_color_target:")) {
    const targetKey = data.slice("admin:button_color_target:".length);
    if (!BUTTON_COLOR_TARGETS.some(item => item.key === targetKey)) {
      await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "❌ دکمه نامعتبر است.", show_alert: true });
      return;
    }
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await showButtonColorPicker(env, chatId, targetKey);
    return;
  }

  if (data.startsWith("admin:button_color_set:")) {
    const parts = data.split(":");
    if (parts.length === 4) {
      const color = parts[3];
      const targetKey = parts[2];
      if (!BUTTON_COLOR_TARGETS.some(item => item.key === targetKey) || !["auto", "blue", "green", "red"].includes(color)) {
        await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "❌ تنظیم رنگ نامعتبر است.", show_alert: true });
        return;
      }
      const overrides = { ...(await getButtonColorOverrides(env)) };
      if (color === "auto") delete overrides[targetKey];
      else overrides[targetKey] = color;
      await env.BOT_DATA.put(BUTTON_COLOR_OVERRIDES_KEY, JSON.stringify(overrides));
      setCachedButtonColorOverrides(overrides);
      await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "✅ رنگ اختصاصی دکمه ذخیره شد." });
      await showButtonColorPicker(env, chatId, targetKey);
      return;
    }
    const color = parts[2];
    if (!["auto", "blue", "green", "red"].includes(color)) {
      await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "❌ رنگ نامعتبر است.", show_alert: true });
      return;
    }
    await env.BOT_DATA.put(BUTTON_COLOR_KEY, color);
    setCachedGlobalButtonColor(color);
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "✅ رنگ عمومی دکمه‌ها ذخیره شد." });
    await showButtonColorSettings(env, chatId);
    return;
  }

  if (data === "admin:update_image") {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await env.BOT_DATA.put(`state:${userId}`, "admin_update_image", { expirationTtl: 1800 });
    await telegram(env, "sendMessage", {
      chat_id: chatId,
      text: "🖼 تصویر اطلاعیه را همراه متن آن در قسمت Caption ارسال کنید. متن زیر تصویر برای همه کاربران فرستاده می‌شود.\n\nبرای لغو /cancel را بفرستید."
    });
    return;
  }

  if (data.startsWith("admin:edit_help_lang:")) {
    const language = normalizeLanguage(data.split(":")[2]);
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await env.BOT_DATA.put(`state:${userId}`, `admin_help_edit:${language}`, { expirationTtl: 1800 });
    const currentGuide = await getHelpGuide(env, language);
    await telegram(env, "sendMessage", {
      chat_id: chatId,
      text: `✏️ متن راهنمای زبان ${language} را در یک پیام بفرستید.\nحداکثر ۳۹۰۰ نویسه.\n/cancel برای لغو\n/reset برای بازگشت به ترجمه پیش‌فرض\n\nمتن فعلی:\n\n${currentGuide.slice(0, 2200)}`
    });
    return;
  }

  if (data === "admin:categories") {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await showCustomCategoryManagement(env, chatId, 0);
    return;
  }

  if (data.startsWith("admin:cat:")) {
    const parts = data.split(":");
    const action = parts[2];
    const categoryId = parts[3];
    if (action === "noop") {
      await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
      return;
    }
    if (action === "movies") {
      await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
      await showMoviesForCustomCategory(env, chatId, parts[3], Number(parts[4] || 0));
      return;
    }
    if (action === "movie_toggle") {
      await toggleMovieInCustomCategory(env, callback, parts[3], parts[4], Number(parts[5] || 0));
      return;
    }
    if (action === "info") {
      const category = await findCustomCategory(env, categoryId);
      await telegram(env, "answerCallbackQuery", {
        callback_query_id: callback.id,
        text: category ? `${category.name} · ${category.scope === "all" ? "همه زبان‌ها" : category.language}` : "دسته‌بندی پیدا نشد.",
        show_alert: true
      });
      return;
    }
    if (action === "list") {
      await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
      await showCustomCategoryManagement(env, chatId, Number(parts[3] || 0));
      return;
    }
    if (action === "create") {
      await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
      await env.BOT_DATA.put(`state:${userId}`, "admin_category_name_new", { expirationTtl: 1800 });
      await telegram(env, "sendMessage", { chat_id: chatId, text: "✏️ نام دسته‌بندی جدید را بفرستید (حداکثر ۵۰ نویسه). برای لغو /cancel را بفرستید." });
      return;
    }
    if (action === "rename") {
      await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
      const category = await findCustomCategory(env, categoryId);
      if (!category) {
        await telegram(env, "sendMessage", { chat_id: chatId, text: "❌ دسته‌بندی پیدا نشد." });
        return;
      }
      await env.BOT_DATA.put(`state:${userId}`, `admin_category_rename:${categoryId}`, { expirationTtl: 1800 });
      await telegram(env, "sendMessage", { chat_id: chatId, text: `✏️ نام جدید دسته «${category.name}» را بفرستید. برای لغو /cancel را بفرستید.` });
      return;
    }
    if (action === "color") {
      await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
      await showCategoryColorPicker(env, chatId, categoryId, "edit");
      return;
    }
    if (action === "setcolor") {
      const color = parts[4];
      if (!CATEGORY_COLORS[color]) {
        await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "❌ رنگ نامعتبر است.", show_alert: true });
        return;
      }
      const categories = await getCustomCategories(env);
      const category = categories.find(item => String(item.id) === String(categoryId));
      if (category) {
        category.color = color;
        await saveCustomCategories(env, categories);
        await logAction(env, userId, "custom_category_color_changed", { category_id: categoryId, color });
      }
      await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: category ? "✅ رنگ تغییر کرد." : "❌ دسته پیدا نشد." });
      await showCustomCategoryManagement(env, chatId);
      return;
    }
    if (action === "scope") {
      await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
      await showCategoryScopePicker(env, chatId, categoryId, "edit");
      return;
    }
    if (action === "scope_set") {
      const scope = parts[4];
      if (scope === "language") {
        await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
        await showCategoryLanguagePicker(env, chatId, categoryId, "edit");
        return;
      }
      if (scope === "all") {
        const categories = await getCustomCategories(env);
        const category = categories.find(item => String(item.id) === String(categoryId));
        if (category) {
          category.scope = "all";
          delete category.language;
          await saveCustomCategories(env, categories);
        }
        await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "✅ برای همه زبان‌ها فعال شد." });
        await showCustomCategoryManagement(env, chatId);
        return;
      }
    }
    if (action === "scope_lang") {
      const language = normalizeLanguage(parts[4]);
      const categories = await getCustomCategories(env);
      const category = categories.find(item => String(item.id) === String(categoryId));
      if (category) {
        category.scope = "language";
        category.language = language;
        await saveCustomCategories(env, categories);
      }
      await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "✅ زبان دسته‌بندی تغییر کرد." });
      await showCustomCategoryManagement(env, chatId);
      return;
    }
    if (action === "create_scope") {
      const scope = parts[4];
      if (scope === "language") {
        await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
        await showCategoryLanguagePicker(env, chatId, categoryId, "create");
        return;
      }
      if (scope === "all") {
        const draft = await getJSON(env, `category:draft:${userId}`, null);
        if (!draft || String(draft.id) !== String(categoryId)) {
          await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "❌ پیش‌نویس پیدا نشد.", show_alert: true });
          return;
        }
        draft.scope = "all";
        await env.BOT_DATA.put(`category:draft:${userId}`, JSON.stringify(draft), { expirationTtl: 1800 });
        await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
        await showCategoryColorPicker(env, chatId, categoryId, "create");
        return;
      }
    }
    if (action === "create_lang") {
      const language = normalizeLanguage(parts[4]);
      const draft = await getJSON(env, `category:draft:${userId}`, null);
      if (!draft || String(draft.id) !== String(categoryId)) {
        await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "❌ پیش‌نویس پیدا نشد.", show_alert: true });
        return;
      }
      draft.scope = "language";
      draft.language = language;
      await putJSON(env, `category:draft:${userId}`, draft);
      await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
      await showCategoryColorPicker(env, chatId, categoryId, "create");
      return;
    }
    if (action === "create_color") {
      const color = parts[4];
      const draft = await getJSON(env, `category:draft:${userId}`, null);
      if (!CATEGORY_COLORS[color] || !draft || String(draft.id) !== String(categoryId) || !draft.scope) {
        await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "❌ اطلاعات دسته‌بندی کامل نیست.", show_alert: true });
        return;
      }
      const categories = await getCustomCategories(env);
      categories.push({
        id: draft.id,
        name: draft.name,
        labels: draft.scope === "language" ? { [draft.language]: draft.name } : {},
        scope: draft.scope,
        ...(draft.scope === "language" ? { language: draft.language } : {}),
        color,
        created_at: now(),
        created_by: userId
      });
      await saveCustomCategories(env, categories);
      await deleteKey(env, `category:draft:${userId}`);
      await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "✅ دسته‌بندی ساخته شد." });
      await logAction(env, userId, "custom_category_created", { category_id: categoryId, scope: draft.scope, language: draft.language || null, color });
      await showCustomCategoryManagement(env, chatId);
      return;
    }
    if (action === "delete") {
      await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
      await telegram(env, "sendMessage", {
        chat_id: chatId,
        text: "⚠️ این دسته از همه فیلم‌ها حذف خواهد شد. مطمئن هستید؟",
        reply_markup: { inline_keyboard: [[
          { text: "✅ بله، حذف شود", callback_data: `admin:cat:delete_confirm:${categoryId}`, style: "danger" },
          { text: "لغو", callback_data: "admin:categories" }
        ]] }
      });
      return;
    }
    if (action === "delete_confirm") {
      const categories = await getCustomCategories(env);
      const filtered = categories.filter(item => String(item.id) !== String(categoryId));
      await saveCustomCategories(env, filtered);
      const movies = await getMovies(env);
      for (const movie of movies) {
        if (Array.isArray(movie.categories)) {
          movie.categories = movie.categories.map(String).filter(item => item !== String(categoryId));
          if (!movie.categories.length) delete movie.categories;
              }
        if (String(movie.category || "") === String(categoryId)) {
          movie.category = Array.isArray(movie.categories)
            ? movie.categories.find(item => MOVIE_CATEGORIES.has(String(item))) || "uncategorized"
            : "uncategorized";
        }
      }
      await saveMovies(env, movies);
      await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "✅ دسته‌بندی حذف شد." });
      await logAction(env, userId, "custom_category_deleted", { category_id: categoryId });
      await showCustomCategoryManagement(env, chatId);
      return;
    }
  }

  if (data === "admin:ads") {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    const adminUser = await ensureUser(env, callback.from);
    await showAdvertisementManagement(env, chatId, adminUser);
    return;
  }

  if (data === "admin:group_commands") {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    if (!isMainAdmin(env, userId)) {
      await telegram(env, "sendMessage", { chat_id: chatId, text: tr(await ensureUser(env, callback.from), "adminOwnerOnly") });
      return;
    }
    await showGroupCommandSettings(env, chatId);
    return;
  }

  if (data.startsWith("admin:group_commands:")) {
    const enabled = data.endsWith(":enable");
    await configureGroupCommands(env, callback, enabled);
    return;
  }

  if (data === "admin:stickers") {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    if (!isMainAdmin(env, userId)) {
      await telegram(env, "sendMessage", { chat_id: chatId, text: tr(await ensureUser(env, callback.from), "adminOwnerOnly") });
      return;
    }
    await showStickerSettings(env, chatId);
    return;
  }

  if (data.startsWith("admin:sticker_set:")) {
    if (!isMainAdmin(env, userId)) {
      await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "⛔", show_alert: true });
      return;
    }
    const key = data.slice("admin:sticker_set:".length);
    if (!STICKER_KEYS.includes(key)) {
      await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "❌ Invalid section", show_alert: true });
      return;
    }
    await env.BOT_DATA.put(`state:${userId}`, `sticker_setup:${key}`, { expirationTtl: 600 });
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await telegram(env, "sendMessage", { chat_id: chatId, text: `🎨 Send the Telegram sticker for section: ${key}. Send /cancel to cancel.` });
    return;
  }

  if (data === "admin:add_admin") {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    if (!isMainAdmin(env, userId)) {
      await telegram(env, "sendMessage", { chat_id: chatId, text: tr(await ensureUser(env, callback.from), "adminOwnerOnly") });
      return;
    }
    await startAdminAddPrompt(env, chatId, userId);
    return;
  }

  if (data === "admin:manage_admins") {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    if (!isMainAdmin(env, userId)) {
      await telegram(env, "sendMessage", { chat_id: chatId, text: tr(await ensureUser(env, callback.from), "adminOwnerOnly") });
      return;
    }
    await showAdminManagement(env, chatId);
    return;
  }

  if (data.startsWith("admin:cancel_pending_username:")) {
    const username = data.slice("admin:cancel_pending_username:".length);
    await cancelPendingAdminUsername(env, callback, username);
    return;
  }

  if (data.startsWith("admin:remove_admin:")) {
    if (!isMainAdmin(env, userId)) {
      await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "⛔", show_alert: true });
      return;
    }
    const targetId = data.split(":")[2];
    await removeApprovedAdmin(env, callback, targetId);
    return;
  }

  if (data === "admin:announcement") {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    const adminUser = await ensureUser(env, callback.from);
    const rows = [];
    for (let index = 0; index < LANGUAGE_OPTIONS.length; index += 2) {
      rows.push(LANGUAGE_OPTIONS.slice(index, index + 2).map(item => ({
        text: item.label,
        callback_data: `admin:announcement_lang:${item.code}`
      })));
    }
    await env.BOT_DATA.put(`state:${userId}`, "admin_announcement_choose_language", { expirationTtl: 600 });
    await telegram(env, "sendMessage", {
      chat_id: chatId,
      text: tr(adminUser, "announcementLanguagePrompt"),
      reply_markup: { inline_keyboard: rows }
    });
    return;
  }

  if (data.startsWith("admin:announcement_lang:")) {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    const language = normalizeLanguage(data.split(":")[2]);
    const adminUser = await ensureUser(env, callback.from);
    const option = LANGUAGE_OPTIONS.find(item => item.code === language);
    await env.BOT_DATA.put(`state:${userId}`, `admin_announcement_text:${language}`, { expirationTtl: 600 });
    await telegram(env, "sendMessage", {
      chat_id: chatId,
      text: `${option ? option.label : language}\n\n${tr(adminUser, "announcementPrompt")}`
    });
    return;
  }

  if (data === "admin:movies") {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await showAdminMovies(env, chatId, 0);
    return;
  }

  if (data === "admin:pending") {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await showPendingList(env, chatId);
    return;
  }

  if (data === "admin:users") {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await showAdminUsers(env, chatId, 0);
    return;
  }

  if (data === "admin:requests") {
    if (!isMainAdmin(env, userId)) {
      await telegram(env, "answerCallbackQuery", {
        callback_query_id: callback.id,
        text: tr(await ensureUser(env, callback.from), "adminOwnerOnly"),
        show_alert: true
      });
      return;
    }
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await showAdminRequests(env, chatId);
    return;
  }

  if (data === "admin:movie_requests") {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    const adminUser = await ensureUser(env, callback.from);
    await showMovieRequestList(env, chatId, langOf(adminUser));
    return;
  }

  if (data === "admin:stats") {
    const stats = await getStats(env);
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await telegram(env, "sendMessage", { chat_id: chatId, text: `📊 آمار\n\n👥 کاربران: ${stats.users}\n🎬 فیلم‌ها: ${stats.movies}\n📥 در انتظار: ${stats.pending}\n👁 بازدید یکتا: ${stats.views}\n⭐ امتیازها: ${stats.ratings}\n❤️ موردعلاقه‌ها: ${stats.favorites}\n🔥 فعال ۲۴ساعته: ${stats.active}\n👥 دعوت موفق: ${stats.invites}` });
    return;
  }

  if (data === "admin:backup") {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    try {
      const key = await createBackup(env);
      await logAction(env, userId, "backup_created", { key });
      await telegram(env, "sendMessage", { chat_id: chatId, text: `✅ Backup created.\n${key}` });
    } catch (error) {
      console.error("Backup error:", error);
      await telegram(env, "sendMessage", { chat_id: chatId, text: "❌ Backup failed." });
    }
    return;
  }

  if (data === "admin:health") {
    const health = await healthCheck(env);
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await telegram(env, "sendMessage", { chat_id: chatId, text: `🏥 Health\n\n🤖 Bot: ${health.bot ? "✅" : "❌"}\n💾 Database: ${health.database ? "✅" : "❌"}\n🗄️ Storage: ${health.storage ? "✅" : "❌"}\n🌐 Webhook: ${health.webhook ? "✅" : "❌"}\n💾 Backup: ${health.backup ? "✅" : "❌"}` });
    return;
  }

  if (data.startsWith("adminmovie:list:")) {
    const parts = data.split(":");
    const validFilters = ["all", "amateur", "professional", "uncategorized"];
    const hasFilter = validFilters.includes(parts[2]);
    const filter = hasFilter ? parts[2] : "all";
    const page = Number(hasFilter ? parts[3] || 0 : parts[2] || 0);
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await showAdminMovies(env, chatId, page, filter);
    return;
  }

  if (data.startsWith("adminmovie:cats:")) {
    const parts = data.split(":");
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await showMovieExtraCategories(env, chatId, parts[2], Number(parts[3] || 0));
    return;
  }

  if (data.startsWith("adminmovie:togglecat:")) {
    const parts = data.split(":");
    await updateMovieCategoryToggle(env, callback, parts[2], parts[3], Number(parts[4] || 0));
    return;
  }

  if (data.startsWith("adminmovie:category:")) {
    const parts = data.split(":");
    const movieId = parts[2];
    const category = parts[3];
    const page = Number(parts[4] || 0);
    if (!MOVIE_CATEGORIES.has(category)) {
      await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "❌ دسته نامعتبر است.", show_alert: true });
      return;
    }
    const movies = await getMovies(env);
    const movie = movies.find(item => String(item.id) === String(movieId));
    if (!movie) {
      await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "❌ فیلم پیدا نشد.", show_alert: true });
      return;
    }
    const added = toggleMovieCategory(movie, category);
    await saveMovies(env, movies);
    await logAction(env, userId, added ? "movie_category_added" : "movie_category_removed", { movie_id: movieId, category });
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: added ? "✅ دسته اضافه شد." : "✅ دسته حذف شد." });
    await showAdminMovie(env, callback, movieId, page, false);
    return;
  }

  if (data.startsWith("adminmovie:deleteask:")) {
    const parts = data.split(":");
    await askDeleteAdminMovie(env, callback, parts[2], Number(parts[3] || 0));
    return;
  }

  if (data.startsWith("adminmovie:deleteconfirm:")) {
    const parts = data.split(":");
    await confirmDeleteAdminMovie(env, callback, parts[2], Number(parts[3] || 0));
    return;
  }

  if (data.startsWith("adminmovie:edit:")) {
    const parts = data.split(":");
    const movieId = parts[2];
    const movie = await findMovie(env, movieId);
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    if (!movie) {
      await telegram(env, "sendMessage", { chat_id: chatId, text: "❌ فیلم پیدا نشد." });
      return;
    }
    await env.BOT_DATA.put(`state:${userId}`, `admin_movie_edit:${movieId}`, { expirationTtl: 600 });
    await telegram(env, "sendMessage", { chat_id: chatId, text: tr(await getUser(env, userId), "adminMovieEditPrompt") });
    return;
  }

  if (data.startsWith("adminmovie:view:")) {
    const parts = data.split(":");
    await showAdminMovie(env, callback, parts[2], Number(parts[3] || 0));
    return;
  }

  if (data.startsWith("adminmovie:delete:")) {
    const parts = data.split(":");
    await askDeleteAdminMovie(env, callback, parts[2], Number(parts[3] || 0));
    return;
  }

  if (data.startsWith("adminmovie:featured:")) {
    const parts = data.split(":");
    await toggleFeatured(env, parts[2]);
    await logAction(env, userId, "movie_featured_toggle", { movie_id: parts[2] });
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "⭐" });
    await showAdminMovie(env, callback, parts[2], Number(parts[3] || 0));
    return;
  }

  if (data.startsWith("adminuser:toggle_block:")) {
    const parts = data.split(":");
    const targetId = String(parts[2] || "");
    const page = Number(parts[3] || 0);
    if (!targetId || isMainAdmin(env, targetId) || await isAnyAdmin(env, targetId)) {
      await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "⛔ این حساب قابل مسدودسازی نیست.", show_alert: true });
      return;
    }
    const target = await getUser(env, targetId);
    target.blocked = !Boolean(target.blocked);
    target.blocked_at = target.blocked ? now() : null;
    target.blocked_by = target.blocked ? userId : null;
    await saveUser(env, target);
    await logAction(env, userId, target.blocked ? "user_blocked" : "user_unblocked", { target: targetId });
    await telegram(env, "sendMessage", {
      chat_id: targetId,
      text: target.blocked
        ? "🚫 دسترسی شما به ربات SUPER MAN توسط مدیر اصلی مسدود شد."
        : "✅ دسترسی شما به ربات SUPER MAN دوباره فعال شد."
    }).catch(() => {});
    await showUserProfileForAdmin(env, callback, targetId, page);
    return;
  }

  if (data.startsWith("adminuser:list:")) {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await showAdminUsers(env, chatId, Number(data.split(":")[2] || 0));
    return;
  }

  if (data.startsWith("adminuser:view:")) {
    const parts = data.split(":");
    await showUserProfileForAdmin(env, callback, parts[2], Number(parts[3] || 0));
    return;
  }
}

async function handlePendingCallback(env, callback) {
  if (!(await isAnyAdmin(env, callback.from.id))) {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: tr("fa", "denied"), show_alert: true });
    return;
  }
  const parts = String(callback.data || "").split(":");
  const action = parts[1];
  const movieId = parts[2];
  const chatId = callback.message?.chat?.id || callback.from.id;
  const messageId = callback.message?.message_id || null;

  if (action === "approve") {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await showPendingCategoryPicker(env, chatId, movieId, 0, messageId);
    return;
  }

  if (action === "toggle") {
    const categoryId = String(parts[3] || "");
    const page = Number(parts[4] || 0);
    const pending = await getPending(env);
    const movie = pending.find(item => String(item.id) === String(movieId));
    const customCategories = await getCustomCategories(env);
    const valid = MOVIE_CATEGORIES.has(categoryId) || customCategories.some(item => String(item.id) === categoryId);
    if (!movie || !valid) {
      await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "❌ فیلم یا دسته‌بندی پیدا نشد.", show_alert: true });
      return;
    }
    const selected = new Set(Array.isArray(movie.review_categories) ? movie.review_categories.map(String) : []);
    if (selected.has(categoryId)) selected.delete(categoryId);
    else selected.add(categoryId);
    movie.review_categories = [...selected];
    await savePending(env, pending);
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: selected.has(categoryId) ? "✅ اضافه شد" : "حذف شد" });
    await showPendingCategoryPicker(env, chatId, movieId, page, messageId);
    return;
  }

  if (action === "page") {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    await showPendingCategoryPicker(env, chatId, movieId, Number(parts[3] || 0), messageId);
    return;
  }

  if (action === "final") {
    const pending = await getPending(env);
    const review = pending.find(item => String(item.id) === String(movieId));
    const selected = Array.isArray(review?.review_categories) ? review.review_categories.map(String) : [];
    if (!selected.length) {
      await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "ابتدا حداقل یک دسته‌بندی انتخاب کنید.", show_alert: true });
      return;
    }
    const movie = await approvePending(env, movieId, selected);
    if (!movie) {
      await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "❌ تأیید انجام نشد؛ فیلم یا دسته‌ها پیدا نشدند.", show_alert: true });
      return;
    }
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "✅ فیلم تأیید و منتشر شد." });
    if (messageId) {
      const categoryLabels = await Promise.all(movie.categories.map(async id => {
        if (id === "amateur") return "آماتور";
        if (id === "professional") return "حرفه‌ای";
        const category = await findCustomCategory(env, id);
        return category ? customCategoryLabel(category, "fa") : id;
      }));
      await telegram(env, "editMessageText", {
        chat_id: chatId,
        message_id: messageId,
        text: `✅ فیلم با موفقیت تأیید شد.\n\nدسته‌ها: ${categoryLabels.join("، ")}`,
        reply_markup: { inline_keyboard: [] }
      }).catch(() => {});
    }
    if (movie.user_id) {
      const targetUser = await getUser(env, movie.user_id);
      await ensureLanguageDictionary(env, targetUser.language);
      await telegram(env, "sendMessage", {
        chat_id: movie.user_id,
        text: tr(targetUser, movie.limit_unlocked_approved ? "limitUnlocked" : "pendingApproved")
      }).catch(() => {});
    }
    await logAction(env, callback.from.id, "pending_approved", { movie_id: movieId, categories: movie.categories });
    return;
  }

  if (action === "reject") {
    const movie = await rejectPending(env, movieId);
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: movie ? "❌ مورد رد شد." : "❌ مورد پیدا نشد." });
    if (messageId) {
      await telegram(env, "editMessageText", {
        chat_id: chatId,
        message_id: messageId,
        text: movie ? "❌ این مورد رد شد." : "❌ این مورد دیگر در صف بررسی نیست.",
        reply_markup: { inline_keyboard: [] }
      }).catch(() => {});
    }
    if (movie?.user_id) {
      const targetUser = await getUser(env, movie.user_id);
      await ensureLanguageDictionary(env, targetUser.language);
      await telegram(env, "sendMessage", {
        chat_id: movie.user_id,
        text: tr(targetUser, movie.for_limit_unlock ? "limitVideoRejected" : "pendingRejected")
      }).catch(() => {});
    }
    await logAction(env, callback.from.id, "pending_rejected", { movie_id: movieId });
    return;
  }

  if (action === "view") {
    const list = await getPending(env);
    const movie = list.find(item => String(item.id) === String(movieId));
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
    if (movie) await sendRawMovie(env, chatId, movie);
    return;
  }
}
async function handleRequestCallback(env, callback) {
  const user = await ensureUser(env, callback.from);
  const parts = String(callback.data || "").split(":");
  if (parts[1] !== "vote" || !parts[2]) {
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "❌" });
    return;
  }
  const result = await voteMovieRequest(env, user.id, parts[2]);
  await telegram(env, "answerCallbackQuery", {
    callback_query_id: callback.id,
    text: result.reason === "duplicate"
      ? tr(user, "alreadyVoted")
      : result.ok ? "✅ رأی شما ثبت شد." : "❌ درخواست پیدا نشد.",
    ...(result.reason === "duplicate" ? { show_alert: true } : {})
  });
  if (result.ok && callback.message?.chat?.id && callback.message?.message_id) {
    const requests = await getJSON(env, "movie_requests", []);
    const edited = await telegram(env, "editMessageReplyMarkup", {
      chat_id: callback.message.chat.id,
      message_id: callback.message.message_id,
      reply_markup: { inline_keyboard: movieRequestRows(requests) }
    });
    if (!edited?.ok) console.error("Movie request vote display update failed:", edited?.description || "unknown error");
  }
}

async function handleCallback(env, callback, ctx) {
  const data = callback.data || "";
  try {
    const callbackUser = await ensureUser(env, callback.from);
    if (callbackUser.blocked && !isMainAdmin(env, callback.from.id)) {
      await telegram(env, "answerCallbackQuery", {
        callback_query_id: callback.id,
        text: tr(callbackUser, "blocked"),
        show_alert: true
      });
      return;
    }
    // A user with a limit-unlock submission pending must not use any bot action,
    // including language changes or archive reset, until a main admin approves it.
    if (!isMainAdmin(env, callbackUser.id) && await findPendingLimitUnlock(env, callbackUser)) {
      await telegram(env, "answerCallbackQuery", {
        callback_query_id: callback.id,
        text: tr(callbackUser, "limitWaitingApproval"),
        show_alert: true
      });
      await telegram(env, "sendMessage", {
        chat_id: callback.message?.chat?.id || callback.from.id,
        text: tr(callbackUser, "limitWaitingApproval")
      });
      return;
    }
    const stickerChatId = callback.message?.chat?.id;
    const stickerKey = stickerKeyForCallback(data);
    if (stickerChatId && stickerKey) await sendSectionSticker(env, stickerChatId, stickerKey);
    if (data.startsWith("lang:")) return await handleLanguageCallback(env, callback);
    if (data === "archive:restart") {
      await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
      await putJSON(env, `seen_movies:${callbackUser.id}`, []);
      await getMovieForUser(env, callback.message?.chat?.id || callback.from.id, callbackUser, ctx);
      return;
    }
    if (data.startsWith("moviecat:")) return await handleMovieCategoryCallback(env, callback, ctx);
    if (data === "check_membership") return await handleMembershipCallback(env, callback);
    if (data.startsWith("group:")) return await handleGroupCallback(env, callback, ctx);
    if (data.startsWith("menu:")) {
      const handled = await handleMenuCallback(env, callback, ctx);
      if (handled) return;
    }
    if (/^movie:rate:[^:]+:[1-5]$/.test(data)) {
      const match = data.match(/^movie:rate:([^:]+):([1-5])$/);
      return await rateMovie(env, callback, match[1], Number(match[2]));
    }
    if (data.startsWith("movie:")) return await handleMovieCallback(env, callback, ctx);
    if (data.startsWith("favorite:view:")) return await handleMovieCallback(env, callback, ctx);
    if (data.startsWith("request:")) return await handleRequestCallback(env, callback);
    if (data.startsWith("pending:")) return await handlePendingCallback(env, callback);
    if (data.startsWith("adminrequest:")) {
      const parts = data.split(":");
      if (parts[1] === "profile") {
        if (!isMainAdmin(env, callback.from.id)) {
          await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "⛔", show_alert: true });
          return;
        }
        return await showUserProfileForAdmin(env, callback, parts[2], 0);
      }
      if (parts[1] === "approve" || parts[1] === "reject") return await reviewAdminRequest(env, callback, parts[1], parts[2]);
    }
    if (data.startsWith("ad:")) return await handleAdCallback(env, callback, ctx);
    if (data.startsWith("admin:") || data.startsWith("adminmovie:") || data.startsWith("adminuser:")) return await handleAdminCallback(env, callback, ctx);
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id });
  } catch (error) {
    console.error("Callback error:", error);
    await telegram(env, "answerCallbackQuery", { callback_query_id: callback.id, text: "❌ Error.", show_alert: true }).catch(() => {});
  }
}

/* =========================================================
   Worker entry
========================================================= */

async function processUpdate(env, update, ctx) {
  if (update.my_chat_member) await handleMyChatMember(env, update.my_chat_member);
  if (update.message) await handleMessage(env, update.message, ctx);
  if (update.callback_query) await handleCallback(env, update.callback_query, ctx);
}

// Start a one-time update announcement after each new build is first used.
let updateNoticeStartPromise = null;
let updateNoticeStartedForBuild = null;

async function startUpdateAnnouncementIfNeeded(env) {
  if (updateNoticeStartedForBuild === BOT_BUILD_ID) return;
  if (updateNoticeStartPromise) return await updateNoticeStartPromise;
  updateNoticeStartPromise = (async () => {
    const namespace = env.MOVIE_DELETION;
    if (!namespace || typeof namespace.idFromName !== "function" || typeof namespace.get !== "function") {
      console.error("Update announcement skipped: MOVIE_DELETION binding is unavailable.");
      return;
    }
    const stub = namespace.get(namespace.idFromName("super-man-update-announcement"));
    const response = await stub.fetch("https://movie-deletion.internal/update-announcement/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ build_id: BOT_BUILD_ID, text: UPDATE_NOTICE_TEXT, audience: UPDATE_NOTICE_AUDIENCE })
    });
    if (!response.ok) throw new Error(`Update announcement scheduler returned HTTP ${response.status}`);
    const result = await response.json().catch(() => ({}));
    if (result?.ok) {
      updateNoticeStartedForBuild = BOT_BUILD_ID;
      console.log("Update announcement scheduler checked:", result);
    } else {
      throw new Error("Update announcement scheduler did not confirm the request.");
    }
  })();
  try {
    await updateNoticeStartPromise;
  } finally {
    updateNoticeStartPromise = null;
  }
}

// Durable Object alarm scheduler: each delivered movie message has its own
// persistent alarm, independent of the webhook request lifecycle. The same
// class also runs the update-notice queue from a separate named instance.
export class MovieDeletionScheduler {
  constructor(state, env) {
    this.state = state;
    this.env = env;
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (request.method === "POST" && url.pathname === "/update-announcement/start") {
      let body;
      try { body = await request.json(); } catch { return new Response("Invalid JSON", { status: 400 }); }
      const buildId = String(body?.build_id || "").slice(0, 120);
      const messageText = String(body?.text || UPDATE_NOTICE_TEXT).slice(0, 1000);
      const audience = body?.audience === "admins" ? "admins" : "users";
      if (!buildId) return new Response("Missing build_id", { status: 400 });
      const activeBroadcast = await this.state.storage.get("update:broadcast");
      if (activeBroadcast && !activeBroadcast.done) {
        return Response.json({ ok: false, error: "A broadcast is already in progress." }, { status: 409 });
      }
      const previousBuildId = await this.state.storage.get("update:last_build_id");
      if (previousBuildId === buildId) return Response.json({ ok: true, alreadyStarted: true, audience });
      await this.state.storage.put("update:last_build_id", buildId);
      if (audience === "admins") {
        await notifyAllAdmins(this.env, messageText);
        console.log("Admin-only update notice delivered:", buildId);
        return Response.json({ ok: true, started: true, audience: "admins" }, { status: 202 });
      }
      await this.state.storage.put("update:broadcast", {
        build_id: buildId,
        text: messageText,
        audience: "users",
        cursor: null,
        sent: 0,
        failed: 0,
        skipped: 0,
        done: false
      });
      await this.state.storage.setAlarm(Date.now() + 500);
      return Response.json({ ok: true, started: true, audience: "users" }, { status: 202 });
    }
    if (request.method === "POST" && url.pathname === "/update-image-broadcast/start") {
      let body;
      try { body = await request.json(); } catch { return new Response("Invalid JSON", { status: 400 }); }
      const photoFileId = String(body?.photo_file_id || "").slice(0, 2048);
      const caption = String(body?.caption || "").trim();
      const adminId = String(body?.admin_id || "").slice(0, 32);
      if (!photoFileId || !caption || caption.length > 1024 || !adminId) {
        return Response.json({ ok: false, error: "A valid photo, caption (1-1024 characters), and admin ID are required." }, { status: 400 });
      }
      const activeBroadcast = await this.state.storage.get("update:broadcast");
      if (activeBroadcast && !activeBroadcast.done) {
        return Response.json({ ok: false, error: "Another broadcast is already running. Try again after it completes." }, { status: 409 });
      }
      const broadcastId = `image-${Date.now().toString(36)}`;
      await this.state.storage.put("update:broadcast", {
        build_id: broadcastId,
        admin_id: adminId,
        photo_file_id: photoFileId,
        caption,
        cursor: null,
        sent: 0,
        failed: 0,
        skipped: 0,
        done: false
      });
      await this.state.storage.setAlarm(Date.now() + 500);
      return Response.json({ ok: true, started: true, broadcast_id: broadcastId }, { status: 202 });
    }
    if (request.method === "GET" && url.pathname === "/health") {
      return Response.json({ ok: true, alarmStorage: Boolean(this.state?.storage?.setAlarm) });
    }
    if (request.method !== "POST" || url.pathname !== "/schedule") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    let job;
    try {
      job = await request.json();
    } catch {
      return new Response("Invalid JSON", { status: 400 });
    }
    if (!job || job.chat_id === undefined || job.chat_id === null ||
        job.message_id === undefined || job.message_id === null ||
        !job.user_id || !job.movie_id) {
      return new Response("Missing movie deletion fields", { status: 400 });
    }

    const mediaType = job.media_type === "photo" ? "photo" : "video";
    const delay = mediaType === "photo" ? PHOTO_AUTO_DELETE_TIME : AUTO_DELETE_TIME;
    const deleteAt = Date.now() + delay;
    await this.state.storage.put("job", {
      chat_id: job.chat_id,
      message_id: job.message_id,
      movie_id: String(job.movie_id),
      user_id: String(job.user_id),
      media_type: mediaType,
      attempts: 0,
      scheduled_at: Number(job.scheduled_at || Date.now()),
      delete_after_ms: delay,
      delete_at: deleteAt
    });
    await this.state.storage.setAlarm(deleteAt);
    return Response.json({ ok: true, delete_at: deleteAt }, { status: 202 });
  }

  async alarm() {
    const broadcast = await this.state.storage.get("update:broadcast");
    if (broadcast && !broadcast.done) {
      try {
        const page = await this.env.BOT_DATA.list({
          prefix: "user:",
          limit: 10,
          ...(broadcast.cursor ? { cursor: broadcast.cursor } : {})
        });
        const outcomes = await Promise.all((page.keys || []).map(async key => {
          try {
            const raw = await this.env.BOT_DATA.get(key.name);
            if (!raw) return "skipped";
            let user;
            try { user = JSON.parse(raw); } catch { return "skipped"; }
            if (!user || user.blocked || user.notifications === false) return "skipped";
            const userId = String(user.id || key.name.slice("user:".length));
            const result = broadcast.photo_file_id
              ? await telegram(this.env, "sendPhoto", {
                  chat_id: userId,
                  photo: broadcast.photo_file_id,
                  caption: broadcast.caption,
                  protect_content: false
                })
              : await telegram(this.env, "sendMessage", {
                  chat_id: userId,
                  text: broadcast.text
                });
            return result?.ok ? "sent" : "failed";
          } catch {
            return "failed";
          }
        }));
        const counts = {
          sent: outcomes.filter(value => value === "sent").length,
          failed: outcomes.filter(value => value === "failed").length,
          skipped: outcomes.filter(value => value === "skipped").length
        };
        const done = Boolean(page.list_complete);
        const next = {
          ...broadcast,
          cursor: done ? null : page.cursor,
          sent: Number(broadcast.sent || 0) + counts.sent,
          failed: Number(broadcast.failed || 0) + counts.failed,
          skipped: Number(broadcast.skipped || 0) + counts.skipped,
          done
        };
        await this.state.storage.put("update:broadcast", next);
        if (!done) {
          await this.state.storage.setAlarm(Date.now() + 1000);
        } else {
          await notifyMainAdmins(this.env,
            `✅ اطلاعیه به‌روزرسانی SUPER MAN ارسال شد.\n\nموفق: ${next.sent}\nناموفق: ${next.failed}\nردشده: ${next.skipped}`
          );
          await this.state.storage.delete("update:broadcast");
          console.log("Update announcement completed:", next.build_id, next.sent, next.failed, next.skipped);
        }
      } catch (error) {
        console.error("Update announcement batch failed:", error);
        await this.state.storage.setAlarm(Date.now() + 5000);
      }
      return;
    }

    const job = await this.state.storage.get("job");
    if (!job) return;

    try {
      const deletion = await telegram(this.env, "deleteMessage", {
        chat_id: job.chat_id,
        message_id: job.message_id
      });
      if (!deletion?.ok) {
        const description = String(deletion?.description || "").toLowerCase();
        const alreadyGone = description.includes("message to delete not found") ||
          description.includes("message not found");
        if (!alreadyGone) throw new Error(`Telegram deleteMessage failed: ${deletion?.description || "unknown error"}`);
      }

      const user = await getUser(this.env, job.user_id);
      const mediaForNotice = { type: job.media_type === "photo" ? "photo" : "video" };
      const notification = await telegram(this.env, "sendMessage", {
        chat_id: job.chat_id,
        text: mediaDeletedText(user, mediaForNotice),
        reply_markup: {
          inline_keyboard: [
            [{ text: mediaResendText(user, mediaForNotice), callback_data: `movie:again:${job.movie_id}` }],
            [{ text: tr(user, "changeMovieCategory"), callback_data: "moviecat:choose" }]
          ]
        }
      });
      if (!notification?.ok) {
        throw new Error(`Telegram deletion notice failed: ${notification?.description || "unknown error"}`);
      }

      await this.state.storage.delete("job");
      console.log("Movie auto-deleted and notice sent:", job.chat_id, job.message_id);
    } catch (error) {
      const attempts = Number(job.attempts || 0) + 1;
      const errorText = String(error?.message || error).slice(0, 700);
      console.error("Movie deletion alarm failed:", job.chat_id, job.message_id, attempts, errorText);
      if (attempts < 6) {
        await this.state.storage.put("job", { ...job, attempts, last_error: errorText });
        await this.state.storage.setAlarm(Date.now() + 10_000);
        return;
      }
      await notifyMainAdmins(this.env,
        `🚨 حذف خودکار فیلم پس از ۵ بار تلاش مجدد ناموفق (۶ تلاش در مجموع) انجام نشد.

چت: ${job.chat_id}
پیام: ${job.message_id}
خطا: ${errorText}`
      );
      await this.state.storage.put("job", { ...job, attempts, last_error: errorText, failed: true });
    }
  }
}

export default {
  async fetch(request, env, ctx) {
    try {
      if (request.method === "GET") {
        const url = new URL(request.url);
        if (url.pathname === "/health") {
          let deletionScheduler = "missing";
          try {
            const namespace = env.MOVIE_DELETION;
            if (namespace && typeof namespace.idFromName === "function" && typeof namespace.get === "function") {
              const probe = namespace.get(namespace.idFromName("super-man-deletion-health-check"));
              const health = await probe.fetch("https://movie-deletion.internal/health");
              const healthBody = health.ok ? await health.json().catch(() => null) : null;
              deletionScheduler = health.ok && healthBody?.ok && healthBody?.alarmStorage
                ? "ready"
                : `error:${health.status}${healthBody?.alarmStorage === false ? ":alarm-storage-unavailable" : ""}`;
            }
          } catch (error) {
            deletionScheduler = `error:${String(error?.message || error).slice(0, 160)}`;
          }
          return Response.json({ ok: true, deletionScheduler });
        }
        return new Response("Film Bot is running. Open /health to verify the deletion scheduler.", { status: 200 });
      }
      if (request.method !== "POST") return new Response("Method Not Allowed", { status: 405 });
      const update = await request.json();
      if (ctx && typeof ctx.waitUntil === "function") {
        ctx.waitUntil(startUpdateAnnouncementIfNeeded(env).catch(error => {
          console.error("Update announcement startup failed:", error);
        }));
      }
      const task = processUpdate(env, update, ctx).catch(error => {
        console.error("Update error:", error);
      });
      if (ctx && typeof ctx.waitUntil === "function") {
        ctx.waitUntil(task);
      } else {
        await startUpdateAnnouncementIfNeeded(env).catch(error => {
          console.error("Update announcement startup failed:", error);
        });
        await task;
      }
      return new Response("OK", { status: 200 });
    } catch (error) {
      console.error("Worker error:", error);
      return new Response("OK", { status: 200 });
    }
  }
}; 
   

