// =========================================================================
//  DATABASE SERVICE (dbService.js)
//  Gerencia a conexão com o banco de dados SQLite nativo do Tauri,
//  com fallback transparente em localStorage quando aberto no navegador (Vite).
// =========================================================================

const BROWSER_DB_KEY = 'SANCTUARY_BROWSER_HEROES_DB';

let db = null;
let useBrowserFallback = false;

function isTauriEnv() {
    return typeof window !== 'undefined' && Boolean(window.__TAURI_INTERNALS__);
}

function readBrowserHeroes() {
    try {
        const raw = localStorage.getItem(BROWSER_DB_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
        console.warn('Falha ao ler banco local do navegador:', e);
        return [];
    }
}

function writeBrowserHeroes(heroes) {
    try {
        localStorage.setItem(BROWSER_DB_KEY, JSON.stringify(heroes));
    } catch (e) {
        console.error('Falha ao salvar banco local do navegador:', e);
    }
}

async function initDatabase() {
    if (db || useBrowserFallback) return db;

    if (!isTauriEnv()) {
        useBrowserFallback = true;
        console.log('Modo Navegador detectado: usando armazenamento local para Registros Akáshicos.');
        return null;
    }

    try {
        const { default: Database } = await import('@tauri-apps/plugin-sql');
        db = await Database.load('sqlite:sanctuary.db');

        await db.execute(`
            CREATE TABLE IF NOT EXISTS heroes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                class TEXT NOT NULL,
                race TEXT NOT NULL,
                level INTEGER DEFAULT 1,
                experience INTEGER DEFAULT 0,
                gold INTEGER DEFAULT 0,
                save_data TEXT,
                current_hp INTEGER,
                current_mana INTEGER,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                last_played DATETIME DEFAULT CURRENT_TIMESTAMP
            );
        `);

        console.log('Database initialized successfully (SQLite/Tauri).');
        return db;
    } catch (error) {
        console.warn('SQLite indisponível, ativando fallback localStorage:', error);
        useBrowserFallback = true;
        return null;
    }
}

async function saveHero(heroData) {
    const database = await initDatabase();

    if (useBrowserFallback || !database) {
        const heroes = readBrowserHeroes();
        const now = new Date().toISOString();

        if (heroData.id) {
            const idx = heroes.findIndex((h) => Number(h.id) === Number(heroData.id));
            const updated = {
                ...(idx >= 0 ? heroes[idx] : { id: Number(heroData.id), created_at: now }),
                id: Number(heroData.id),
                name: heroData.name,
                class: heroData.class,
                race: heroData.race,
                level: heroData.level ?? 1,
                experience: heroData.experience ?? 0,
                gold: heroData.gold ?? 0,
                save_data: heroData.save_data || {},
                current_hp: heroData.current_hp ?? 100,
                current_mana: heroData.current_mana ?? 50,
                last_played: now
            };
            if (idx >= 0) {
                heroes[idx] = updated;
            } else {
                heroes.push(updated);
            }
            writeBrowserHeroes(heroes);
            return updated.id;
        } else {
            const nextId = heroes.reduce((max, h) => Math.max(max, Number(h.id) || 0), 0) + 1;
            const created = {
                id: nextId,
                name: heroData.name,
                class: heroData.class,
                race: heroData.race,
                level: heroData.level || 1,
                experience: heroData.experience || 0,
                gold: heroData.gold || 0,
                save_data: heroData.save_data || {},
                current_hp: heroData.current_hp || 100,
                current_mana: heroData.current_mana || 50,
                created_at: now,
                last_played: now
            };
            heroes.push(created);
            writeBrowserHeroes(heroes);
            return nextId;
        }
    }

    if (heroData.id) {
        await database.execute(
            `UPDATE heroes SET 
                name = $1, class = $2, race = $3, level = $4, experience = $5, 
                gold = $6, save_data = $7, current_hp = $8, current_mana = $9, 
                last_played = CURRENT_TIMESTAMP
             WHERE id = $10`,
            [
                heroData.name, heroData.class, heroData.race, heroData.level, heroData.experience,
                heroData.gold, JSON.stringify(heroData.save_data), heroData.current_hp, heroData.current_mana,
                heroData.id
            ]
        );
        return heroData.id;
    } else {
        const result = await database.execute(
            `INSERT INTO heroes (name, class, race, level, experience, gold, save_data, current_hp, current_mana) 
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
            [
                heroData.name, heroData.class, heroData.race, heroData.level || 1, heroData.experience || 0,
                heroData.gold || 0, JSON.stringify(heroData.save_data || {}), heroData.current_hp || 100, heroData.current_mana || 50
            ]
        );
        return result.lastInsertId;
    }
}

async function getHeroes() {
    const database = await initDatabase();

    if (useBrowserFallback || !database) {
        const heroes = readBrowserHeroes();
        return heroes
            .slice()
            .sort((a, b) => String(b.last_played || '').localeCompare(String(a.last_played || '')))
            .map((hero) => ({
                ...hero,
                save_data: typeof hero.save_data === 'string' ? JSON.parse(hero.save_data) : (hero.save_data || {})
            }));
    }

    const heroes = await database.select('SELECT * FROM heroes ORDER BY last_played DESC');
    return heroes.map(hero => ({
        ...hero,
        save_data: hero.save_data ? JSON.parse(hero.save_data) : {}
    }));
}

async function getHero(id) {
    const database = await initDatabase();

    if (useBrowserFallback || !database) {
        const heroes = await getHeroes();
        return heroes.find((h) => Number(h.id) === Number(id)) || null;
    }

    const heroes = await database.select('SELECT * FROM heroes WHERE id = $1', [id]);
    if (heroes.length > 0) {
        const hero = heroes[0];
        hero.save_data = hero.save_data ? JSON.parse(hero.save_data) : {};
        return hero;
    }
    return null;
}

async function deleteHero(id) {
    const database = await initDatabase();

    if (useBrowserFallback || !database) {
        const heroes = readBrowserHeroes().filter((h) => Number(h.id) !== Number(id));
        writeBrowserHeroes(heroes);
        return;
    }

    await database.execute('DELETE FROM heroes WHERE id = $1', [id]);
}

// Attach to window so legacy scripts can use it
window.dbService = {
    initDatabase,
    saveHero,
    getHeroes,
    getHero,
    deleteHero
};
