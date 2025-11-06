const TelegramBot = require('node-telegram-bot-api');

const token = '8245421477:AAGwFCBFsGDy9aEiNn7wfEOpjXUkSV_d6RA';
const bot = new TelegramBot(token, { polling: true });

// Barcha 19 ta kino uchun to'liq ma'lumotlar
const movies = {
    1: { 
        title: "Uch qahramon",
        video: " https://youtu.be/RrOKftK5bjM",
        description: "Uch qahramon\nQayerda ishlab chiqarilgan: O'zbekiston\nTil: o'zbek"
    },
    2: { 
        title: "Kelinlar qozg`oloni",
        video: "https://youtu.be/PbDfeYRYcns?si=dZiXt3yhlqzo754k",
        description: "Kelinlar qozg`oloni\nQayerda ishlab chiqarilgan: O'zbekiston\nTil: o'zbek"
    },      
    3: { 
        title: "Spy kind 3", 
        video: "https://ok.ru/video/1704064715287",
        description: "Spy kind 3\nQayerda ishlab chiqarilgan: O'zbekiston\nTil: o'zbek"
    },
    4: { 
        title: "Baron",
        video: "https://youtu.be/BSNiZbUb3ZY?si=R04-xiC_wW_bVdiZ",
        description: "Baron\nQayerda ishlab chiqarilgan: O'zbekiston\nTil: o'zbek"
    },
    5: { 
        title: "Suyunchi",
        video: "https://youtu.be/example_suyunchi",
        description: "Suyunchi\nQayerda ishlab chiqarilgan: O'zbekiston\nTil: o'zbek"
    },

};

// Asosiy menyu
function showMainMenu(chatId) {
    const options = {
        reply_markup: {
            keyboard: [
                ['🎬 Kinolar ro\'yxati'],
                ['ℹ️ Yordam', '📞 Aloqa']
            ],
            resize_keyboard: true
        }
    };
    
    const welcomeText = `🎥 Assalomu alaykum! Kino botiga xush kelibsiz!\n\n` +
        `Quyidagi tugmalardan foydalaning:\n` +
        `• "🎬 Kinolar ro'yxati" - barcha kinolarni ko'rish\n` +
        `• "ℹ️ Yordam" - bot haqida ma'lumot\n` +
        `• "📞 Aloqa" - admin bilan bog'lanish`;
    
    bot.sendMessage(chatId, welcomeText, options);
}

// Kinolar ro'yxati
function showMoviesList(chatId) {
    let moviesText = "🎬 Mavjud kinolar ro'yxati:\n\n";
    
    for (let i = 1; i <= Object.keys(movies).length; i++) {
        moviesText += `${i}. ${movies[i].title}\n`;
    }
    
    moviesText += `\nKino ko'rish uchun raqam yuboring (1-${Object.keys(movies).length})`;
    
    bot.sendMessage(chatId, moviesText);
}

// Yordam bo'limi
function showHelp(chatId) {
    const helpText = `ℹ️ YORDAM BO'LIMI\n\n` +
        `🤖 Bot qanday ishlaydi?\n` +
        `1. "Kinolar ro'yxati" tugmasini bosing\n` +
        `2. Kino raqamini yuboring (1-${Object.keys(movies).length})\n` +
        `3. Tanlagan kinoingiz video shaklda yuboriladi\n\n` +
        `📝 Izoh:\n` +
        `• Har bir video ostida kino haqida ma'lumot berilgan\n` +
        `• Agar video ishlamasa, @ismoilov_tkd ga murojaat qiling\n` +
        `• Bot doimiy yangilanib turadi`;
    
    bot.sendMessage(chatId, helpText);
}

// /start komandasi
bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    console.log(`Yangi foydalanuvchi: ${chatId}`);
    showMainMenu(chatId);
});

// Matnli xabarlarni qayta ishlash
bot.on('message', async (msg) => {
    const chatId = msg.chat.id;
    const text = msg.text;
    
    console.log(`Xabar qabul qilindi: ${text} chatId: ${chatId}`);
    
    if (text === '/start') return;
    
    // Asosiy menyu tugmalari
    if (text === '🎬 Kinolar ro\'yxati') {
        showMoviesList(chatId);
    } else if (text === 'ℹ️ Yordam') {
        showHelp(chatId);
    } else if (text === '📞 Aloqa') {
        bot.sendMessage(chatId, `📞 Admin bilan bog'lanish: @ismoilov_tkd\n\nSavollaringiz bo'lsa, murojaat qiling!`);
    } 
    // Kino raqamlarini tekshirish
    else if (/^\d+$/.test(text)) {
        const movieNumber = parseInt(text);
        const totalMovies = Object.keys(movies).length;
        
        if (movieNumber >= 1 && movieNumber <= totalMovies) {
            const movie = movies[movieNumber];
            
            try {
                // YouTube linkini yuborish
                await bot.sendMessage(chatId, 
                    `🎬 ${movie.title}\n\n${movie.description}\n\n` +
                    `📺 Videoni ko'rish uchun: ${movie.video}\n\n` +
                    `Boshqa kino ko'rish uchun raqam yuboring (1-${totalMovies})`
                );
                
            } catch (error) {
                console.error('Xatolik:', error);
                bot.sendMessage(chatId, 
                    `❌ Kechirasiz, "${movie.title}" videosini yuborishda xatolik yuz berdi.\n\n` +
                    `@ismoilov_tkd ga murojaat qiling.`
                );
            }
        } else {
            bot.sendMessage(chatId, `❌ Noto'g'ri raqam! Iltimos 1-${totalMovies} oralig'idagi raqamlardan birini tanlang.`);
        }
    } else if (text && !text.startsWith('/')) {
        // Noma'lum xabar uchun asosiy menyuni ko'rsatish
        bot.sendMessage(chatId, 
            `Men sizning xabaringizni tushunmadim. Quyidagi tugmalardan foydalaning yoki raqam yuboring:`
        );
        showMainMenu(chatId);
    }
});

// Xatoliklarni qayta ishlash
bot.on('polling_error', (error) => {
    console.log('Polling xatosi:', error);
});

bot.on('error', (error) => {
    console.log('Umumiy xato:', error);
});

console.log('Bot muvaffaqiyatli ishga tushdi!');
console.log('Bot @' + bot.getMe().then(me => me.username) + ' sifatida ishlaydi');