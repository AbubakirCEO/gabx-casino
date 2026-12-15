
"use strict";

/* =====================================
   GAB-X CASINO
   APP CORE — VERSION 1.0
===================================== */

const GABX = {
  name: "GAB-X CASINO",
  version: "1.0.0",
  currency: ["MINI", "COIN", "BIG", "MEGA"],

  user: null,

  balances: {
    mini: null,
    coin: null,
    big: null,
    mega: null
  },

  notifications: [],

  config: {
    supportAvailable: true,
    exchangeFee: 0
  }
};

/* =====================================
   G-COIN INTEGRATION ADAPTER

   Siz keyinchalik o'z G-Coin
   saytingizga ulaysiz.

   Noma'lum balans yoki API javobi
   hech qachon haqiqiy deb olinmaydi.
===================================== */

const GABX_COIN_ADAPTER = {

  connected: false,

  async getAccount() {
    throw new Error(
      "G-Coin API hali ulanmagan."
    );
  },

  async getBalance() {
    throw new Error(
      "G-Coin balans API hali ulanmagan."
    );
  },

  async getTransactions() {
    throw new Error(
      "G-Coin tranzaksiya API hali ulanmagan."
    );
  }
};

/* =====================================
   DOM HELPERS
===================================== */

function $(selector) {
  return document.querySelector(selector);
}

function setText(selector, value) {
  const element = $(selector);

  if (element) {
    element.textContent = String(value);
  }
}

/* =====================================
   NOTIFICATIONS
===================================== */

function addNotification(title, message, type = "info") {

  const item = {
    id: crypto.randomUUID(),
    title,
    message,
    type,
    createdAt: new Date().toISOString(),
    read: false
  };

  GABX.notifications.unshift(item);

  renderNotifications();

  return item;
}

function renderNotifications() {

  const button = $("#notificationBtn");

  if (!button) return;

  const unread = GABX.notifications.filter(
    item => !item.read
  ).length;

  button.title = unread
    ? `${unread} ta yangi bildirishnoma`
    : "Bildirishnomalar";
}

/* =====================================
   PROFILE
===================================== */

function renderProfile() {

  if (!GABX.user) {
    setText("#userName", "Mehmon foydalanuvchi");
    setText("#userId", "ID: ulanmagan");
    setText("#profileBtn", "Kirish");

    return;
  }

  setText("#userName", GABX.user.name);
  setText("#userId", `ID: ${GABX.user.id}`);
  setText("#profileBtn", "Profil");
}

/* =====================================
   BALANCE
===================================== */

function formatBalance(value) {

  if (value === null || value === undefined) {
    return "—";
  }

  const number = Number(value);

  if (!Number.isFinite(number) || number < 0) {
    return "—";
  }

  return new Intl.NumberFormat("uz-UZ").format(number);
}

function renderBalances() {

  setText(
    "#miniBalance",
    formatBalance(GABX.balances.mini)
  );

  setText(
    "#coinBalance",
    formatBalance(GABX.balances.coin)
  );

  setText(
    "#bigBalance",
    formatBalance(GABX.balances.big)
  );

  setText(
    "#megaBalance",
    formatBalance(GABX.balances.mega)
  );
}

/* =====================================
   SECURE ACCOUNT REFRESH

   Server API ulanmaguncha balans
   o'rniga chiziq ko'rsatiladi.
===================================== */

async function refreshAccount() {

  if (!GABX_COIN_ADAPTER.connected) {
    renderProfile();
    renderBalances();

    return {
      connected: false
    };
  }

  try {

    const account =
      await GABX_COIN_ADAPTER.getAccount();

    const balance =
      await GABX_COIN_ADAPTER.getBalance();

    if (!account || !balance) {
      throw new Error("Hisob ma'lumoti mavjud emas.");
    }

    GABX.user = account;

    GABX.balances = {
      mini: balance.mini,
      coin: balance.coin,
      big: balance.big,
      mega: balance.mega
    };

    renderProfile();
    renderBalances();

    return {
      connected: true
    };

  } catch (error) {

    console.error(
      "Account refresh error:",
      error
    );

    addNotification(
      "Hisob ma'lumotlari",
      "Hisobni yuklashda xatolik yuz berdi.",
      "error"
    );

    return {
      connected: false,
      error: error.message
    };
  }
}

/* =====================================
   GAME ROUTER
===================================== */

const GAME_INFO = {

  aviator: {
    title: "AVIATOR",
    description:
      "Samolyotni boshqarish va masofa rekordlarini yangilash."
  },

  chicken: {
    title: "CHICKEN ROAD",
    description:
      "To'siqlardan o'ting va bosqichlarni yakunlang."
  },

  apple: {
    title: "APPLE OF FORTUNE",
    description:
      "Mantiqiy tanlovlar bilan puzzle bosqichlarini bajaring."
  },

  roulette: {
    title: "ROULETTE",
    description:
      "Ranglar va raqamlar bilan bepul arcade mashqi."
  },

  blackjack: {
    title: "BLACKJACK",
    description:
      "Karta strategiyasi va hisoblash mashqi."
  },

  dice: {
    title: "DICE",
    description:
      "Kubiklar bilan tasodifiy natijalarni o'rganing."
  },

  tournament: {
    title: "TOURNAMENT",
    description:
      "Rekordlar va mahorat bo'yicha musobaqalar."
  }

};

function openGame(gameId) {

  const game = GAME_INFO[gameId];

  if (!game) {
    console.warn("Game not found:", gameId);
    return;
  }

  const modal = $("#gameModal");

  if (!modal) return;

  setText("#modalTitle", game.title);
  setText("#modalDescription", game.description);

  const content = $("#gameContent");

  if (content) {
    content.replaceChildren();

    const notice = document.createElement("p");

    notice.className = "account-note";

    notice.textContent =
      "O'yin rejimi: bepul arcade. " +
      "Bu rejimda G-Coin tikilmaydi va yutuq sifatida berilmaydi.";

    content.appendChild(notice);
  }

  modal.classList.add("active");
  document.body.style.overflow = "hidden";
}

function closeModal() {

  const modal = $("#gameModal");

  if (modal) {
    modal.classList.remove("active");
  }

  document.body.style.overflow = "";
}

/* =====================================
   PROFILE BUTTON
===================================== */

function openProfile() {

  if (!GABX.user) {

    addNotification(
      "Akkaunt",
      "Profilni ko'rish uchun G-Coin autentifikatsiyasini ulang."
    );

    return;
  }

  addNotification(
    "Profil",
    `Sizning ID: ${GABX.user.id}`
  );
}

/* =====================================
   NOTIFICATION BUTTON
===================================== */

function openNotifications() {

  if (GABX.notifications.length === 0) {

    addNotification(
      "Bildirishnomalar",
      "Hozircha yangi xabarlar yo'q."
    );

  } else {

    GABX.notifications.forEach(item => {
      item.read = true;
    });

  }

  renderNotifications();

  const latest = GABX.notifications[0];

  if (latest) {
    alert(
      latest.title + "\n\n" +
      latest.message
    );
  }
}

/* =====================================
   EXCHANGE INFORMATION
===================================== */

const GABX_EXCHANGE = {

  fee: 0,

  rates: {
    mini: 10,
    coin: 100,
    big: 10000,
    mega: 100000
  },

  getInfo() {
    return {
      fee: this.fee,
      rates: { ...this.rates }
    };
  }

};

/* =====================================
   SUPPORT
===================================== */

function openSupport() {

  addNotification(
    "GAB-X SUPPORT",
    "Yordam interfeysi keyingi modulda ishga tushiriladi."
  );

}

/* =====================================
   SECURITY UTILITIES
===================================== */

function isValidId(value) {

  return typeof value === "string" &&
    /^[A-Za-z0-9_-]{3,40}$/.test(value);

}

function isValidAmount(value) {

  return Number.isSafeInteger(value) &&
    value > 0;

}

/* =====================================
   GLOBAL EVENT LISTENERS
===================================== */

document.addEventListener("DOMContentLoaded", () => {

  const profileBtn = $("#profileBtn");
  const notificationBtn = $("#notificationBtn");
  const modal = $("#gameModal");

  profileBtn?.addEventListener(
    "click",
    openProfile
  );

  notificationBtn?.addEventListener(
    "click",
    openNotifications
  );

  modal?.addEventListener("click", event => {

    if (event.target === modal) {
      closeModal();
    }

  });

  renderProfile();
  renderBalances();
  renderNotifications();

  console.info(
    `${GABX.name} v${GABX.version} initialized.`
  );

});

/* =====================================
   PUBLIC INTERFACE
===================================== */

window.GABX = GABX;

window.GABX_COIN_ADAPTER =
  GABX_COIN_ADAPTER;

window.GABX_EXCHANGE =
  GABX_EXCHANGE;

window.openGame = openGame;
window.closeModal = closeModal;
window.openSupport = openSupport;
window.refreshAccount = refreshAccount;
window.addNotification = addNotification;
