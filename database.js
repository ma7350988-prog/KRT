const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "database.json");

const DEFAULT_DATABASE = {
    settings: {
        adminRole: null,

        identityChannel: null,
        identityLogChannel: null,
        identityRole: null,
        identityStaffRole: null,

        sessionStaffRole: null,
        sessionNoticeChannel: null,
        sessionAlertChannel: null,
        sessionChannel: null,
        sessionLogChannel: null,

        bankChannel: null,
        bankLogChannel: null,

        shopChannel: null,
        shopLogChannel: null,

        inventoryChannel: null,
        inventoryLogChannel: null,

        characterLocked1: false,
        characterLocked2: false,
        characterLocked3: false,

        images: {
            identity1:
                "https://cdn.discordapp.com/attachments/1535774529614254090/1535780819086348339/photo-output.jpg",

            identity2:
                "https://cdn.discordapp.com/attachments/1535774529614254090/1535780836572397650/photo-output.jpg",

            identity3:
                "https://cdn.discordapp.com/attachments/1535774529614254090/1535780841588924576/photo-output.jpg",

            inventory:
                "https://cdn.discordapp.com/attachments/1535774529614254090/1536081554294702100/photo-output.jpg"
        }
    },

    users: {},

    shop: [],

    activeTrip: null,

    tripHistory: []
};


/* =========================================================
   DATABASE
========================================================= */

function cloneDefaultDatabase() {
    return JSON.parse(
        JSON.stringify(DEFAULT_DATABASE)
    );
}


function ensureDatabase() {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, {
            recursive: true
        });
    }

    if (!fs.existsSync(DATA_FILE)) {
        fs.writeFileSync(
            DATA_FILE,
            JSON.stringify(
                DEFAULT_DATABASE,
                null,
                4
            ),
            "utf8"
        );
    }
}


/* =========================================================
   LOAD
========================================================= */

function loadDatabase() {
    ensureDatabase();

    try {
        const raw = fs.readFileSync(
            DATA_FILE,
            "utf8"
        );

        const data = JSON.parse(raw);

        if (!data.settings) {
            data.settings = {};
        }

        if (!data.settings.images) {
            data.settings.images = {};
        }

        /*
         * دمج الإعدادات الجديدة مع القديمة
         */

        data.settings = {
            ...DEFAULT_DATABASE.settings,
            ...data.settings,

            images: {
                ...DEFAULT_DATABASE.settings.images,
                ...(data.settings.images || {})
            }
        };

        if (!data.users) {
            data.users = {};
        }

        if (!Array.isArray(data.shop)) {
            data.shop = [];
        }

        if (!Array.isArray(data.tripHistory)) {
            data.tripHistory = [];
        }

        if (
            !Object.prototype.hasOwnProperty.call(
                data,
                "activeTrip"
            )
        ) {
            data.activeTrip = null;
        }

        return data;

    } catch (error) {

        console.error(
            "Database loading error:",
            error
        );

        try {
            const backup =
                `${DATA_FILE}.backup-${Date.now()}`;

            fs.copyFileSync(
                DATA_FILE,
                backup
            );

            console.log(
                `Database backup created: ${backup}`
            );

        } catch (backupError) {
            console.error(
                "Backup error:",
                backupError
            );
        }

        const fresh =
            cloneDefaultDatabase();

        fs.writeFileSync(
            DATA_FILE,
            JSON.stringify(
                fresh,
                null,
                4
            ),
            "utf8"
        );

        return fresh;
    }
}


let database =
    loadDatabase();


/* =========================================================
   SAVE
========================================================= */

function save(data = database) {

    database = data;

    ensureDatabase();

    const tempFile =
        `${DATA_FILE}.tmp`;

    fs.writeFileSync(
        tempFile,
        JSON.stringify(
            database,
            null,
            4
        ),
        "utf8"
    );

    fs.renameSync(
        tempFile,
        DATA_FILE
    );

    return database;
}


function getDatabase() {
    return database;
}


/* =========================================================
   USER
========================================================= */

function createDefaultUser(discordId) {

    return {
        discordId: String(discordId),

        characters: {
            "1": null,
            "2": null,
            "3": null
        },

        currentCharacter: null,

        currentSession: false,

        sessionCharacter: null,

        sessionStartedAt: null,

        statistics: {
            trips: 0,
            playTime: 0
        },

        createdAt:
            new Date().toISOString(),

        updatedAt:
            new Date().toISOString()
    };
}


function normalizeUser(user, discordId) {

    if (!user.characters) {
        user.characters = {};
    }

    for (const slot of [1, 2, 3]) {

        if (
            !Object.prototype.hasOwnProperty.call(
                user.characters,
                String(slot)
            )
        ) {
            user.characters[String(slot)] =
                null;
        }
    }

    if (
        typeof user.currentSession !==
        "boolean"
    ) {
        user.currentSession = false;
    }

    if (!user.statistics) {
        user.statistics = {};
    }

    if (
        typeof user.statistics.trips !==
        "number"
    ) {
        user.statistics.trips = 0;
    }

    if (
        typeof user.statistics.playTime !==
        "number"
    ) {
        user.statistics.playTime = 0;
    }

    if (
        user.currentCharacter !== null &&
        user.currentCharacter !== undefined
    ) {
        user.currentCharacter =
            Number(user.currentCharacter);
    }

    if (
        user.sessionCharacter !== null &&
        user.sessionCharacter !== undefined
    ) {
        user.sessionCharacter =
            Number(user.sessionCharacter);
    }

    user.discordId =
        String(discordId);

    if (!user.createdAt) {
        user.createdAt =
            new Date().toISOString();
    }

    if (!user.updatedAt) {
        user.updatedAt =
            new Date().toISOString();
    }

    return user;
}


function getUser(discordId) {

    discordId =
        String(discordId);

    if (!database.users[discordId]) {

        database.users[discordId] =
            createDefaultUser(
                discordId
            );

        save();
    }

    const user =
        normalizeUser(
            database.users[discordId],
            discordId
        );

    return user;
}


function updateUser(
    discordId,
    callback
) {

    const user =
        getUser(discordId);

    if (typeof callback === "function") {
        callback(user);
    }

    user.updatedAt =
        new Date().toISOString();

    save();

    return user;
}


/* =========================================================
   CHARACTERS
========================================================= */

function getCharacter(
    discordId,
    slot
) {

    const user =
        getUser(discordId);

    slot =
        String(slot);

    return (
        user.characters[slot] ||
        null
    );
}


function setCharacter(
    discordId,
    slot,
    character
) {

    const user =
        getUser(discordId);

    slot =
        String(slot);

    if (!character) {
        return false;
    }

    character.slot =
        Number(slot);

    character.updatedAt =
        new Date().toISOString();

    if (!character.createdAt) {
        character.createdAt =
            new Date().toISOString();
    }

    if (!character.inventory) {
        character.inventory = [];
    }

    if (
        typeof character.cash !==
        "number"
    ) {
        character.cash = 0;
    }

    if (
        typeof character.bank !==
        "number"
    ) {
        character.bank = 0;
    }

    if (!character.job) {
        character.job = "Citizen";
    }

    if (!character.status) {
        character.status = "Pending";
    }

    user.characters[slot] =
        character;

    user.updatedAt =
        new Date().toISOString();

    save();

    return character;
}


function deleteCharacter(
    discordId,
    slot
) {

    const user =
        getUser(discordId);

    slot =
        String(slot);

    const deleted =
        user.characters[slot] || null;

    user.characters[slot] =
        null;

    if (
        Number(user.currentCharacter) ===
        Number(slot)
    ) {

        user.currentCharacter =
            null;

        user.currentSession =
            false;

        user.sessionCharacter =
            null;

        user.sessionStartedAt =
            null;
    }

    user.updatedAt =
        new Date().toISOString();

    save();

    return deleted;
}


function deleteAllCharacters(
    discordId
) {

    const user =
        getUser(discordId);

    user.characters = {
        "1": null,
        "2": null,
        "3": null
    };

    user.currentCharacter =
        null;

    user.currentSession =
        false;

    user.sessionCharacter =
        null;

    user.sessionStartedAt =
        null;

    user.updatedAt =
        new Date().toISOString();

    save();

    return true;
}


/* =========================================================
   CURRENT CHARACTER
========================================================= */

function setCurrentCharacter(
    discordId,
    slot
) {

    const user =
        getUser(discordId);

    const character =
        getCharacter(
            discordId,
            slot
        );

    if (!character) {
        return false;
    }

    if (
        character.status !==
        "Accepted"
    ) {
        return false;
    }

    user.currentCharacter =
        Number(slot);

    user.updatedAt =
        new Date().toISOString();

    save();

    return true;
}


function getCurrentCharacter(
    discordId
) {

    const user =
        getUser(discordId);

    if (!user.currentCharacter) {
        return null;
    }

    return getCharacter(
        discordId,
        user.currentCharacter
    );
}


/* =========================================================
   CHARACTER STATUS
========================================================= */

function setCharacterStatus(
    discordId,
    slot,
    status,
    reason = null
) {

    const character =
        getCharacter(
            discordId,
            slot
        );

    if (!character) {
        return false;
    }

    character.status =
        status;

    character.rejectionReason =
        reason;

    character.updatedAt =
        new Date().toISOString();

    save();

    return character;
}


/* =========================================================
   CHARACTER LOCK
========================================================= */

function isCharacterLocked(slot) {

    return Boolean(
        getSetting(
            `characterLocked${slot}`,
            false
        )
    );
}


function setCharacterLocked(
    slot,
    locked
) {

    return setSetting(
        `characterLocked${slot}`,
        Boolean(locked)
    );
}


/* =========================================================
   SESSION
========================================================= */

function setSession(
    discordId,
    state,
    slot = null
) {

    const user =
        getUser(discordId);

    if (state) {

        const selectedSlot =
            Number(
                slot ||
                user.currentCharacter
            );

        if (!selectedSlot) {
            return false;
        }

        const character =
            getCharacter(
                discordId,
                selectedSlot
            );

        if (!character) {
            return false;
        }

        if (
            character.status !==
            "Accepted"
        ) {
            return false;
        }

        user.currentCharacter =
            selectedSlot;

        user.sessionCharacter =
            selectedSlot;

        user.currentSession =
            true;

        user.sessionStartedAt =
            new Date().toISOString();

    } else {

        if (
            user.currentSession &&
            user.sessionStartedAt
        ) {

            const started =
                new Date(
                    user.sessionStartedAt
                ).getTime();

            const now =
                Date.now();

            const minutes =
                Math.max(
                    0,
                    Math.floor(
                        (now - started) /
                        60000
                    )
                );

            user.statistics.playTime +=
                minutes;
        }

        user.currentSession =
            false;

        user.sessionCharacter =
            null;

        user.sessionStartedAt =
            null;
    }

    user.updatedAt =
        new Date().toISOString();

    save();

    return true;
}


function isLoggedIn(
    discordId
) {

    const user =
        getUser(discordId);

    return Boolean(
        user.currentSession
    );
}


function getSessionCharacter(
    discordId
) {

    const user =
        getUser(discordId);

    if (!user.sessionCharacter) {
        return null;
    }

    return getCharacter(
        discordId,
        user.sessionCharacter
    );
}


/* =========================================================
   TRIPS
========================================================= */

function getActiveTrip() {
    return database.activeTrip || null;
}


function createTrip(data = {}) {

    if (database.activeTrip) {
        return false;
    }

    database.activeTrip = {

        id:
            data.id ||
            `TRIP-${Date.now()}`,

        host:
            data.host || null,

        assistant:
            data.assistant || null,

        time:
            data.time || null,

        alerts:
            data.alerts || null,

        status:
            "OPEN",

        createdBy:
            data.createdBy || null,

        createdAt:
            new Date().toISOString()
    };

    save();

    return database.activeTrip;
}


function updateTrip(
    changes = {}
) {

    if (!database.activeTrip) {
        return false;
    }

    Object.assign(
        database.activeTrip,
        changes
    );

    database.activeTrip.updatedAt =
        new Date().toISOString();

    save();

    return database.activeTrip;
}


function closeTrip(
    closedBy
) {

    if (!database.activeTrip) {
        return false;
    }

    const trip =
        database.activeTrip;

    trip.status =
        "CLOSED";

    trip.closedBy =
        closedBy || null;

    trip.closedAt =
        new Date().toISOString();

    database.tripHistory.push(
        trip
    );

    database.activeTrip =
        null;

    save();

    return trip;
}


function incrementTrips(
    discordId
) {

    const user =
        getUser(discordId);

    user.statistics.trips =
        Number(
            user.statistics.trips || 0
        ) + 1;

    user.updatedAt =
        new Date().toISOString();

    save();

    return user.statistics.trips;
}


/* =========================================================
   MONEY
========================================================= */

function getMoney(
    discordId,
    slot
) {

    const character =
        getCharacter(
            discordId,
            slot
        );

    if (!character) {
        return null;
    }

    character.cash =
        Number(character.cash || 0);

    character.bank =
        Number(character.bank || 0);

    return {
        cash:
            character.cash,

        bank:
            character.bank,

        total:
            character.cash +
            character.bank
    };
}


function addMoney(
    discordId,
    slot,
    amount,
    type
) {

    const character =
        getCharacter(
            discordId,
            slot
        );

    if (!character) {
        return false;
    }

    amount =
        Number(amount);

    if (
        !Number.isFinite(amount) ||
        amount <= 0
    ) {
        return false;
    }

    if (type === "cash") {

        character.cash =
            Number(character.cash || 0) +
            amount;

    } else if (type === "bank") {

        character.bank =
            Number(character.bank || 0) +
            amount;

    } else {

        return false;
    }

    character.updatedAt =
        new Date().toISOString();

    save();

    return true;
}


function removeMoney(
    discordId,
    slot,
    amount,
    type
) {

    const character =
        getCharacter(
            discordId,
            slot
        );

    if (!character) {
        return false;
    }

    amount =
        Number(amount);

    if (
        !Number.isFinite(amount) ||
        amount <= 0
    ) {
        return false;
    }

    if (
        type !== "cash" &&
        type !== "bank"
    ) {
        return false;
    }

    const current =
        Number(
            character[type] || 0
        );

    if (current < amount) {
        return false;
    }

    character[type] =
        current - amount;

    character.updatedAt =
        new Date().toISOString();

    save();

    return true;
}


/* =========================================================
   TRANSFER BY ID
========================================================= */

function transferMoney(
    fromDiscordId,
    fromSlot,
    targetIdentityId,
    amount
) {

    amount =
        Number(amount);

    if (
        !Number.isFinite(amount) ||
        amount <= 0
    ) {
        return {
            success: false,
            reason: "INVALID_AMOUNT"
        };
    }

    const from =
        getCharacter(
            fromDiscordId,
            fromSlot
        );

    if (!from) {
        return {
            success: false,
            reason: "SOURCE_NOT_FOUND"
        };
    }

    const targetData =
        findCharacterById(
            targetIdentityId
        );

    if (!targetData) {
        return {
            success: false,
            reason: "TARGET_NOT_FOUND"
        };
    }

    const target =
        targetData.character;

    if (
        String(from.id) ===
        String(target.id)
    ) {
        return {
            success: false,
            reason: "SELF_TRANSFER"
        };
    }

    if (
        Number(from.cash || 0) <
        amount
    ) {
        return {
            success: false,
            reason: "INSUFFICIENT_CASH"
        };
    }

    from.cash =
        Number(from.cash || 0) -
        amount;

    target.bank =
        Number(target.bank || 0) +
        amount;

    from.updatedAt =
        new Date().toISOString();

    target.updatedAt =
        new Date().toISOString();

    save();

    return {
        success: true,

        target,

        targetSlot:
            targetData.slot,

        targetDiscordId:
            targetData.discordId,

        amount
    };
}


/* =========================================================
   CLEAR MONEY
========================================================= */

function clearMoney(
    discordId,
    slot
) {

    const character =
        getCharacter(
            discordId,
            slot
        );

    if (!character) {
        return false;
    }

    character.cash = 0;
    character.bank = 0;

    character.updatedAt =
        new Date().toISOString();

    save();

    return true;
}


/* =========================================================
   INVENTORY
========================================================= */

function getInventory(
    discordId,
    slot
) {

    const character =
        getCharacter(
            discordId,
            slot
        );

    if (!character) {
        return null;
    }

    if (
        !Array.isArray(
            character.inventory
        )
    ) {

        character.inventory = [];

        save();
    }

    return character.inventory;
}


function addItem(
    discordId,
    slot,
    item
) {

    const character =
        getCharacter(
            discordId,
            slot
        );

    if (!character) {
        return false;
    }

    if (
        !Array.isArray(
            character.inventory
        )
    ) {
        character.inventory = [];
    }

    const itemId =
        item.id ||
        `ITEM-${Date.now()}`;

    const existing =
        character.inventory.find(
            inventoryItem =>
                String(inventoryItem.id) ===
                String(itemId)
        );

    const quantity =
        Number(item.quantity || 1);

    if (
        !Number.isFinite(quantity) ||
        quantity <= 0
    ) {
        return false;
    }

    if (existing) {

        existing.quantity =
            Number(
                existing.quantity || 0
            ) + quantity;

    } else {

        character.inventory.push({

            id:
                itemId,

            name:
                item.name ||
                "Unknown",

            emoji:
                item.emoji ||
                "📦",

            image:
                item.image ||
                null,

            quantity,

            addedAt:
                new Date().toISOString()
        });
    }

    character.updatedAt =
        new Date().toISOString();

    save();

    return true;
}


function removeItem(
    discordId,
    slot,
    itemId,
    quantity = 1
) {

    const character =
        getCharacter(
            discordId,
            slot
        );

    if (!character) {
        return false;
    }

    if (
        !Array.isArray(
            character.inventory
        )
    ) {
        return false;
    }

    quantity =
        Number(quantity);

    if (
        !Number.isFinite(quantity) ||
        quantity <= 0
    ) {
        return false;
    }

    const index =
        character.inventory.findIndex(
            item =>
                String(item.id) ===
                String(itemId)
        );

    if (index === -1) {
        return false;
    }

    const item =
        character.inventory[index];

    if (
        Number(item.quantity || 0) <
        quantity
    ) {
        return false;
    }

    item.quantity -= quantity;

    if (item.quantity <= 0) {

        character.inventory.splice(
            index,
            1
        );
    }

    character.updatedAt =
        new Date().toISOString();

    save();

    return true;
}


function clearInventory(
    discordId,
    slot
) {

    const character =
        getCharacter(
            discordId,
            slot
        );

    if (!character) {
        return false;
    }

    character.inventory = [];

    character.updatedAt =
        new Date().toISOString();

    save();

    return true;
}


/* =========================================================
   SHOP
========================================================= */

function getShop() {
    return database.shop;
}


function getShopItem(
    itemId
) {

    return (
        database.shop.find(
            item =>
                String(item.id) ===
                String(itemId)
        ) || null
    );
}


function addShopItem(
    item = {}
) {

    const shopItem = {

        id:
            item.id ||
            `SHOP-${Date.now()}`,

        name:
            item.name ||
            "Unknown",

        emoji:
            item.emoji ||
            "📦",

        image:
            item.image ||
            null,

        price:
            Number(item.price || 0),

        description:
            item.description ||
            "لا يوجد وصف.",

        createdAt:
            new Date().toISOString()
    };

    database.shop.push(
        shopItem
    );

    save();

    return shopItem;
}


function removeShopItem(
    itemId
) {

    const index =
        database.shop.findIndex(
            item =>
                String(item.id) ===
                String(itemId)
        );

    if (index === -1) {
        return false;
    }

    const removed =
        database.shop.splice(
            index,
            1
        )[0];

    save();

    return removed;
}


/* =========================================================
   BUY SHOP ITEM
========================================================= */

function buyShopItem(
    discordId,
    slot,
    itemId,
    quantity = 1
) {

    const shopItem =
        getShopItem(itemId);

    if (!shopItem) {

        return {
            success: false,
            reason: "ITEM_NOT_FOUND"
        };
    }

    const character =
        getCharacter(
            discordId,
            slot
        );

    if (!character) {

        return {
            success: false,
            reason: "CHARACTER_NOT_FOUND"
        };
    }

    quantity =
        Number(quantity);

    if (
        !Number.isFinite(quantity) ||
        quantity <= 0
    ) {

        return {
            success: false,
            reason: "INVALID_QUANTITY"
        };
    }

    const price =
        Number(shopItem.price || 0);

    const total =
        price * quantity;

    if (
        Number(character.cash || 0) <
        total
    ) {

        return {
            success: false,

            reason:
                "INSUFFICIENT_CASH",

            total
        };
    }

    character.cash =
        Number(character.cash || 0) -
        total;

    if (
        !Array.isArray(
            character.inventory
        )
    ) {
        character.inventory = [];
    }

    const existing =
        character.inventory.find(
            item =>
                String(item.id) ===
                String(shopItem.id)
        );

    if (existing) {

        existing.quantity =
            Number(
                existing.quantity || 0
            ) + quantity;

    } else {

        character.inventory.push({

            id:
                shopItem.id,

            name:
                shopItem.name,

            emoji:
                shopItem.emoji,

            image:
                shopItem.image,

            quantity,

            addedAt:
                new Date().toISOString()
        });
    }

    character.updatedAt =
        new Date().toISOString();

    save();

    return {

        success: true,

        item:
            shopItem,

        quantity,

        total
    };
}


/* =========================================================
   SETTINGS
========================================================= */

function getSetting(
    key,
    fallback = null
) {

    const keys =
        String(key).split(".");

    let value =
        database.settings;

    for (const part of keys) {

        if (
            value === null ||
            value === undefined
        ) {
            return fallback;
        }

        value =
            value[part];
    }

    return value === undefined
        ? fallback
        : value;
}


function setSetting(
    key,
    value
) {

    const keys =
        String(key).split(".");

    let target =
        database.settings;

    for (
        let i = 0;
        i < keys.length - 1;
        i++
    ) {

        const keyPart =
            keys[i];

        if (
            !target[keyPart] ||
            typeof target[keyPart] !==
                "object"
        ) {

            target[keyPart] = {};
        }

        target =
            target[keyPart];
    }

    target[
        keys[keys.length - 1]
    ] = value;

    save();

    return value;
}


/* =========================================================
   FIND CHARACTER BY ID
========================================================= */

function findCharacterById(
    identityNumber
) {

    identityNumber =
        String(identityNumber);

    for (
        const user of
        Object.values(database.users)
    ) {

        for (
            const slot of
            [1, 2, 3]
        ) {

            const character =
                user.characters[
                    String(slot)
                ];

            if (
                character &&
                String(character.id) ===
                    identityNumber
            ) {

                return {

                    discordId:
                        user.discordId,

                    slot,

                    character
                };
            }
        }
    }

    return null;
}


/* =========================================================
   STATISTICS
========================================================= */

function getStatistics(
    discordId
) {

    const user =
        getUser(discordId);

    return {
        trips:
            Number(
                user.statistics.trips || 0
            ),

        playTime:
            Number(
                user.statistics.playTime || 0
            )
    };
}


/* =========================================================
   RESET USER
========================================================= */

function resetUser(
    discordId
) {

    discordId =
        String(discordId);

    database.users[discordId] =
        createDefaultUser(
            discordId
        );

    save();

    return database.users[discordId];
}


/* =========================================================
   EXPORT
========================================================= */

module.exports = {

    getDatabase,
    save,

    getUser,
    updateUser,

    getCharacter,
    setCharacter,
    deleteCharacter,
    deleteAllCharacters,

    setCurrentCharacter,
    getCurrentCharacter,

    setCharacterStatus,

    isCharacterLocked,
    setCharacterLocked,

    setSession,
    isLoggedIn,
    getSessionCharacter,

    getActiveTrip,
    createTrip,
    updateTrip,
    closeTrip,
    incrementTrips,

    getMoney,
    addMoney,
    removeMoney,
    transferMoney,
    clearMoney,

    getInventory,
    addItem,
    removeItem,
    clearInventory,

    getShop,
    getShopItem,
    addShopItem,
    removeShopItem,
    buyShopItem,

    getSetting,
    setSetting,

    findCharacterById,

    getStatistics,
    resetUser
};
