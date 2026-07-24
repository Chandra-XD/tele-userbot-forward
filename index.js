import { TelegramClient } from "telegram";
import { StringSession } from "telegram/sessions/index.js";
import input from "input";
import fs from "fs";
import path from "path";

const apiId = 12345;                 // api_id lu
const apiHash = "abcdefxxxxxxx";    // api_hash lu

const CHANNEL_PAKAI_KEYWORD = [ // pake keyword ( filter forward )
"-100xxxx",
"-100xxxx"];
const CHANNEL_TANPA_KEYWORD = [ // tanpa keyword ( semua chat di ch otomatis ke forward )
"-100xxxx",
"-100xxxx"];

const TARGET_FORWARD = "@telegram"; // tujuan forward ch
const KEYWORDS = [ // contoh keyword ( ini contoh notifikasi ch trading )
    "buy", "sell", "long", "short", "entry", 
    "tp", "tp1", "tp2", "sl", "stop loss", 
    "signal", "setup", "watchlist", "breakout",
    "running profit", "hit tp", "breakeven",
    "announcement", "important update", "breaking news"
];

const FOLDER_SESSION = "./session_data";
const FILE_SESSION = path.join(FOLDER_SESSION, "saved_session.txt");

(async () => {
    console.log("Memulai Userbot...");
    let savedSessionToken = "";
    if (fs.existsSync(FILE_SESSION)) {
        savedSessionToken = fs.readFileSync(FILE_SESSION, "utf-8").trim();
        console.log("-> Menemukan session tersimpan. Mencoba login otomatis...");
    } else {
        console.log("-> Session tidak ditemukan. Menyiapkan login baru via OTP...");
    }
    const stringSession = new StringSession(savedSessionToken);
    const client = new TelegramClient(stringSession, apiId, apiHash, {
        connectionRetries: 10,
        timeout: 10000,
        autoReconnect: true
    });

    await client.start({
        phoneNumber: async () => {
            console.log("\n==============================================");
            console.log("👉 MASUKKAN NOMOR HP DI KOTAK INPUT DI BAWAH V");
            console.log("Format internasional, contoh: +628123456789");
            console.log("==============================================\n");
            return await input.text("");
        },
        password: async () => {
            console.log("\n==============================================");
            console.log("👉 MASUKKAN PASSWORD 2FA AKUN TELEGRAM LU V");
            console.log("==============================================\n");
            return await input.text("");
        },
        phoneCode: async () => {
            console.log("\n==============================================");
            console.log("👉 MASUKKAN KODE OTP DARI APLIKASI TELEGRAM V");
            console.log("==============================================\n");
            return await input.text("");
        },
    });

    console.log("\n=== LOGIN BERHASIL ===");
    if (!savedSessionToken) {
        const tokenBaru = client.session.save();
        if (!fs.existsSync(FOLDER_SESSION)) {
            fs.mkdirSync(FOLDER_SESSION);
            console.log(`[System] Folder '${FOLDER_SESSION}' berhasil dibuat.`);
        }
        fs.writeFileSync(FILE_SESSION, tokenBaru, "utf-8");
        console.log(`[System] Session berhasil disimpan otomatis di: ${FILE_SESSION}`);
    }

    const totalChannel = CHANNEL_PAKAI_KEYWORD.length + CHANNEL_TANPA_KEYWORD.length;
    console.log(`Userbot STANDBY memantau total ${totalChannel} channel!`);
    console.log(`- Filter Keyword: ${CHANNEL_PAKAI_KEYWORD.length} channel`);
    console.log(`- Tanpa Keyword: ${CHANNEL_TANPA_KEYWORD.length} channel`);
    
    const albumLolosFilter = new Set();

    function extractButtons(replyMarkup) {
        if (!replyMarkup || !replyMarkup.rows) return "";
        let buttonText = "\n\n🔘 **Link/Tombol:**\n";
        let hasUrl = false;
        for (const row of replyMarkup.rows) {
            for (const button of row.buttons) {
                if (button.url) {
                    buttonText += `• [${button.text}](${button.url})\n`;
                    hasUrl = true;
                } else if (button.text) {
                    buttonText += `• ${button.text}\n`;
                }
            }
        }
        return hasUrl ? buttonText : "";
    }
    
    client.addEventHandler(async (event) => {
        const message = event.message;
        if (message && message.peerId) {
            try {
                const senderChat = await client.getEntity(message.peerId);
                const senderIdRaw = senderChat.id.toString().replace("-100", "").replace("-", "");
                if (senderChat.id) {
                    const isPakaiKeyword = CHANNEL_PAKAI_KEYWORD.some(ch => {
                        return ch.trim().replace("-100", "").replace("-", "") === senderIdRaw;
                    });
                    const isTanpaKeyword = CHANNEL_TANPA_KEYWORD.some(ch => {
                        return ch.trim().replace("-100", "").replace("-", "") === senderIdRaw;
                    });
                    if (isPakaiKeyword || isTanpaKeyword) {
                        const pesanTeks = message.message ? message.message.toLowerCase() : "";
                        const groupId = message.groupedId ? message.groupedId.toString() : null;
                        let harusForward = false;
                        if (isTanpaKeyword) {
                            harusForward = true;
                        } 
                        else if (isPakaiKeyword) {
                            const isPoll = !!message.poll;
                            const isMediaWithoutText = !!message.media && !pesanTeks;
                            if (groupId && albumLolosFilter.has(groupId)) {
                                harusForward = true; 
                            } else {
                                const match = KEYWORDS.some(keyword => {
                                    const regex = new RegExp(keyword, 'i'); 
                                    return regex.test(pesanTeks);
                                });
                                if (match || isPoll || isMediaWithoutText) {
                                    harusForward = true;
                                    if (groupId) {
                                        albumLolosFilter.add(groupId);
                                        setTimeout(() => albumLolosFilter.delete(groupId), 10000);
                                    }
                                }
                            }
                        }
                        if (harusForward) {
                            const destination = await client.getEntity(TARGET_FORWARD);
                            try {
                                await client.forwardMessages(destination, {
                                    messages: message.id,
                                    fromPeer: message.peerId
                                });
                            } catch (forwardErr) {
                                let captionFinal = message.message || "";
                                captionFinal += extractButtons(message.replyMarkup);
                                if (message.media && !message.poll) {
                                    try {
                                        const mediaBuffer = await client.downloadMedia(message);
                                        if (mediaBuffer) {
                                            await client.sendFile(destination, {
                                                file: mediaBuffer,
                                                caption: captionFinal,
                                                workers: 1
                                            });
                                        }
                                    } catch (downloadErr) {
                                    }
                                } 
                                else if (message.poll) {
                                    try {
                                        await client.sendMessage(destination, {
                                            message: `📊 **[FORWARDED POLL]**\n\n**Pertanyaan:** ${message.poll.poll.question}\n\n*(Catatan: Telegram tidak mengizinkan duplikasi polling interaktif dari channel terproteksi, isi teks polling berhasil disalin)*`
                                        });
                                    } catch (pollErr) {
                                    }
                                } 
                                else {
                                    await client.sendMessage(destination, {
                                        message: captionFinal,
                                    });
                                }
                            }
                        }
                    }
                }
            } catch (err) {
            }
        }
    });
})();