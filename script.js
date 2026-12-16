// === Все возможные предметы с редкостями и шансами ===
const ITEMS = [
    // редкость, иконка, название, цена, шанс
    { rarity: 'common',    icon: '🍂', name: 'Мусор',          price: 10,   chance: 20 },
    { rarity: 'common',    icon: '🖇️', name: 'Скрап',         price: 15,   chance: 20 },
    { rarity: 'uncommon',  icon: '⚒️', name: 'Инструмент',        price: 50,   chance: 15 },
    { rarity: 'uncommon',  icon: '⚔️', name: 'Меч',           price: 80,   chance: 12 },
    { rarity: 'rare',      icon: '🏹', name: 'Лук',           price: 150,  chance: 8 },
    { rarity: 'rare',      icon: '🔫', name: 'Пистолет',           price: 200,  chance: 5.5 },
    { rarity: 'epic',      icon: '🔫', name: 'Пэшка',         price: 500,  chance: 5 },
    { rarity: 'epic',      icon: '🏗️', name: 'Турель',      price: 700,  chance: 4.5 },
    { rarity: 'legendary', icon: '🔫', name: 'Калаш',        price: 2000, chance: 2.7 },
    { rarity: 'mythical',  icon: '🪨', name: 'Сера',        price: 5000, chance: 1.25 },
    { rarity: 'gold',      icon: '💎', name: 'МВК', price: 10000, chance: 1.05 },
    { rarity: 'cold', icon: '❄️', name: 'снежный ком', price: 15000, chance: 2}
];

const CASE_PRICE = 50;
const ITEM_WIDTH = 150; // должно совпадать с min-width .item в CSS
const SPIN_DURATION = 6000; // мс
const ROULETTE_LENGTH = 80; // сколько предметов генерировать

// === DOM ===
const rouletteEl = document.getElementById('roulette');
const openBtn = document.getElementById('openBtn');
const balanceEl = document.getElementById('balance');
const inventoryEl = document.getElementById('inventory');

let balance = 1500;
let isSpinning = false;

// === Взвешенный выбор предмета по шансам ===
function pickRandomItem() {
    const totalChance = ITEMS.reduce((s, i) => s + i.chance, 0);
    let roll = Math.random() * totalChance;
    for (const item of ITEMS) {
        roll -= item.chance;
        if (roll <= 0) return item;
    }
    return ITEMS[0];
}

// === Создать HTML-элемент предмета ===
function createItemEl(item) {
    const el = document.createElement('div');
    el.className = `item rarity-${item.rarity}`;
    el.innerHTML = `
        <div class="item-icon">${item.icon}</div>
        <div class="item-name">${item.name}</div>
        <div class="item-price">${item.price} ₽</div>
    `;
    return el;
}

// === Сгенерировать ленту для прокрутки ===
function buildRoulette(winItem) {
    rouletteEl.innerHTML = '';
    const items = [];

    // Заполняем всю ленту случайными предметами
    for (let i = 0; i < ROULETTE_LENGTH; i++) {
        items.push(pickRandomItem());
    }

    // Победный элемент вставляем на фиксированную позицию
    const winIndex = ROULETTE_LENGTH - 12;
    items[winIndex] = winItem;

    // Рендерим
    items.forEach(it => rouletteEl.appendChild(createItemEl(it)));

    return winIndex;
}

// === Запуск вращения ===
function spin() {
    if (isSpinning) return;
    if (balance < CASE_PRICE) {
        alert('Недостаточно средств!');
        return;
    }

    isSpinning = true;
    openBtn.disabled = true;

    // Списываем деньги
    balance -= CASE_PRICE;
    balanceEl.textContent = balance;

    // Победный предмет
    const winItem = pickRandomItem();
    const winIndex = buildRoulette(winItem);

    // Сброс позиции
    rouletteEl.style.transition = 'none';
    rouletteEl.style.transform = 'translateX(0)';

    // Небольшая задержка, чтобы браузер применил сброс
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            // Смещение = позиция победного центра
            // Центр рулетки → левый край + половина ширины контейнера
            const containerWidth = rouletteEl.parentElement.offsetWidth;
            const centerOffset = containerWidth / 2;

            // Позиция "центра" победного предмета
            const winCenter = winIndex * ITEM_WIDTH + ITEM_WIDTH / 2;

            // Небольшой рандом, чтобы не всегда строго по центру
            const jitter = (Math.random() - 0.5) * (ITEM_WIDTH * 0.6);

            const targetX = -(winCenter - centerOffset + jitter);

            rouletteEl.style.transition = `transform ${SPIN_DURATION}ms cubic-bezier(0.15, 0.9, 0.25, 1)`;
            rouletteEl.style.transform = `translateX(${targetX}px)`;

            // Завершение
            setTimeout(() => {
                addToInventory(winItem);
                balance += winItem.price;
                balanceEl.textContent = balance;
                isSpinning = false;
                openBtn.disabled = false;
            }, SPIN_DURATION + 100);
        });
    });
}

// === Добавить предмет в инвентарь ===
function addToInventory(item) {
    const el = document.createElement('div');
    el.className = `inv-item rarity-${item.rarity}`;
    el.innerHTML = `
        <div class="item-icon">${item.icon}</div>
        <div class="item-name">${item.name}</div>
    `;
    inventoryEl.prepend(el);
}

// === Обработчик кнопки ===
openBtn.addEventListener('click', spin);

// === Инициализация: показываем начальные предметы ===
(function init() {
    for (let i = 0; i < ROULETTE_LENGTH; i++) {
        rouletteEl.appendChild(createItemEl(pickRandomItem()));
    }
})();