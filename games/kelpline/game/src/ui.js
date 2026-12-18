import { playCue } from './audio.js';
import { BAITS, MARKS, NEXT_DAY_BUTTON, PALETTE, RODS, STAGE } from './config.js';
import { formatTime } from './dayclock.js';
import { SPECIES } from './fish.js';
import { buyGear, canReach, equipGear, isStranded } from './gear.js';
import { dayRows, speciesRows, summariseDay } from './ledger.js';

const MARK_CARDS = [
  { ...MARKS.shallows, light: 'Dawn & day', fish: 'Smelt · Bream · small Perch' },
  { ...MARKS.reeds, light: 'Morning & dusk', fish: 'Perch · Pike · Carp' },
  { ...MARKS.deep, light: 'Night & dusk', fish: 'Eel · Herring · big Carp · Pike' },
].map((mark, i) => ({ ...mark, x: 38 + 264 * i, y: 619, width: 252, height: 106 }));
const TABS = [
  { panel: 'shop', key: 'Tab', label: 'Tab shop', x: 1016, y: 739, width: 105, height: 34 },
  { panel: 'ledger', key: 'KeyL', label: 'L ledger', x: 1132, y: 739, width: 110, height: 34 },
];
const SHOP_ROWS = [RODS, BAITS].flatMap((items, column) =>
  Object.values(items).map((item, i) => ({ ...item, x: 60 + 399 * column, y: 156 + 42 * i, width: 386, height: 39 })),
);
const PAGE_SIZE = 12;
const LEDGER_PREV = { x: 334, y: 194, width: 32, height: 26 };
const LEDGER_NEXT = { ...LEDGER_PREV, x: 372 };
const TIDE_NOTICE = 'The tide left worms on the jetty.';

export function showTideNotice(s) {
  s.ui.tideNoticeUntil = s.ui.time + 3;
  announce(TIDE_NOTICE);
}

export function drawHud(ctx, s) {
  if (s.phase === 'title') return;
  ctx.save();
  ctx.fillStyle = PALETTE.paper;
  ctx.shadowColor = PALETTE.ink;
  ctx.shadowBlur = 5;
  ctx.font = '600 16px system-ui, sans-serif';
  const time = formatTime(s.minute);
  ctx.fillText(s.phase === 'dayclose' ? time : `${MARKS[s.mark].name} · ${time}`, 42, 47);
  if (s.ui.time < s.ui.tideNoticeUntil) ctx.fillText(TIDE_NOTICE, 42, 71);
  ctx.textAlign = 'right';
  ctx.fillText(`${s.coins} coins`, STAGE.width - 42, 47);
  if (s.phase !== 'landing' && s.phase !== 'dayclose') {
    ctx.fillText(`Today: ${s.today.catches.length} fish`, STAGE.width - 42, 71);
  }
  ctx.restore();
}
export function drawMarkCards(ctx, s) {
  MARK_CARDS.forEach((card, i) => {
    const { x, y, width, id, name, minM, maxM, light, fish } = card;
    const reachable = canReach(s.rod, id);
    const selected = s.mark === id;
    ctx.save();
    if (!reachable) ctx.globalAlpha = 0.79;
    paper(ctx, card, selected);
    label(ctx, String(i + 1), x + 14, y + 26, 'bold 15px system-ui');
    label(ctx, name, x + 36, y + 29, 'bold 21px Georgia');
    if (selected) label(ctx, 'SELECTED', x + width - 12, y + 49, 'bold 10px system-ui', 'right');
    label(ctx, `${minM}–${maxM} m · ${light}`, x + 14, y + 51, '14px system-ui');
    label(ctx, fish, x + 14, y + 73, '14px system-ui');
    if (!reachable) {
      ctx.strokeStyle = PALETTE.ink;
      ctx.beginPath();
      ctx.roundRect(x + 16, y + 83, 7, 8, 3);
      ctx.stroke();
      ctx.fillRect(x + 14, y + 88, 11, 8);
      const nextRod = Object.values(RODS).find((rod) => canReach(rod.id, id));
      label(ctx, `Reach ${RODS[s.rod].reach} m — ${nextRod.name} rod`, x + 32, y + 96, 'bold 12px system-ui');
    }
    ctx.restore();
  });
  ctx.save();
  ctx.shadowColor = PALETTE.ink;
  ctx.shadowBlur = 6;
  label(ctx, 'Click and hold to cast', 42, 762, '600 18px system-ui', 'left', PALETTE.paper);
  ctx.restore();
}

export function openShop(s) {
  s.ui.panel = 'shop';
  s.ui.focus = 0;
  announce(`Dock shop. Use Up and Down, Enter to select, or Escape to close. ${shopDescription(s, SHOP_ROWS[0])}`);
}

function shopDescription(s, item) {
  const equipped = item.id === s.rod || item.id === s.bait;
  if ('reach' in item) {
    const status = equipped ? 'Equipped' : s.ownedRods.includes(item.id) ? 'Owned · Equip' : 'Buy';
    return `${item.name}, ${item.reach} m reach, line power ${item.power.toFixed(2)}, ${item.cost} coins. ${status}.`;
  }
  const count = s.baitCounts[item.id];
  const action = !equipped && count > 0 ? 'Equip' : 'Buy pack';
  return `${item.name}, pack of ${item.pack}, ${item.cost} coins, ${count} in stock. ${action}.`;
}

export function drawShop(ctx, s) {
  paper(ctx, { x: 38, y: 73, width: 829, height: 275 });
  label(ctx, 'Dock shop', 60, 114, 'bold 34px Georgia');
  label(ctx, `${s.coins} coins · ${s.today.coins} earned today`, 845, 111, '600 15px system-ui', 'right');
  label(ctx, 'RODS', 60, 145, 'bold 13px system-ui');
  label(ctx, 'BAIT', 459, 145, 'bold 13px system-ui');
  SHOP_ROWS.forEach((row, i) => {
    const { x, y, width, id, name, cost } = row;
    if (s.ui.focus === i) paper(ctx, row, true);
    else rule(ctx, x, y + row.height, width);
    const rod = 'reach' in row;
    const equipped = s.rod === id || s.bait === id;
    const count = s.baitCounts[id];
    const detail = rod ? `${row.reach} m · ${row.power.toFixed(2)} line power` : `Pack of ${row.pack} · ${count} in stock`;
    const action = rod
      ? (equipped ? 'Equipped' : s.ownedRods.includes(id) ? 'Owned · Equip' : 'Buy')
      : (!equipped && count > 0 ? 'Equip' : 'Buy pack');
    label(ctx, name, x + 10, y + 16, 'bold 15px system-ui');
    label(ctx, detail, x + 10, y + 33, '13px system-ui', 'left', PALETTE.inkSoft);
    label(ctx, `${cost} coins`, x + width - 10, y + 16, 'bold 15px system-ui', 'right');
    label(ctx, !rod && equipped ? `Equipped · ${action}` : action, x + width - 10, y + 33, '13px system-ui', 'right', PALETTE.inkSoft);
  });
  label(ctx, '↑ ↓ Select · Enter · Esc close', 60, 330, '13px system-ui', 'left', PALETTE.inkSoft);
}

export function drawLedger(ctx, s) {
  const rows = dayRows(s);
  const summary = summariseDay(s);
  const start = s.ui.focus * PAGE_SIZE;
  paper(ctx, { x: 38, y: 96, width: 384, height: 629 });
  label(ctx, `Day ${s.day} ledger`, 56, 139, 'bold 32px Georgia');
  label(ctx, `${summary.count} fish · ${summary.kg.toFixed(2)} kg · ${summary.coins} coins`, 56, 167, 'bold 17px system-ui');
  label(ctx, bestFish(summary), 56, 190, '15px system-ui');
  label(ctx, 'TODAY’S CATCHES', 56, 215, 'bold 12px system-ui');
  if (rows.length > PAGE_SIZE) {
    label(ctx, `${start + 1}–${Math.min(start + PAGE_SIZE, rows.length)} of ${rows.length}`, 321, 213, '12px system-ui', 'right');
    button(ctx, LEDGER_PREV, '↑', start > 0);
    button(ctx, LEDGER_NEXT, '↓', start + PAGE_SIZE < rows.length);
  }
  catchTable(ctx, rows.slice(start, start + PAGE_SIZE), 56, 239, 348, 17);
  if (!rows.length) label(ctx, 'No catches yet today.', 56, 264, '15px system-ui');
  rule(ctx, 56, 472, 348);
  label(ctx, 'SPECIES LOG', 56, 494, 'bold 12px system-ui');
  label(ctx, 'Species', 56, 518, '13px system-ui');
  label(ctx, 'Count', 252, 518, '13px system-ui', 'right');
  label(ctx, 'Best kg', 326, 518, '13px system-ui', 'right');
  label(ctx, 'First day', 404, 518, '13px system-ui', 'right');
  const species = speciesRows(s);
  for (const [i, row] of species.entries()) {
    const y = 539 + i * 17;
    label(ctx, row.name, 56, y, '14px system-ui');
    label(ctx, String(row.count), 252, y, '14px system-ui', 'right');
    label(ctx, row.bestKg.toFixed(2), 326, y, '14px system-ui', 'right');
    label(ctx, String(row.firstDay), 404, y, '14px system-ui', 'right');
  }
  if (!species.length) label(ctx, 'No species recorded yet.', 56, 543, '15px system-ui');
  label(ctx, 'L or Esc to close', 56, 708, '13px system-ui', 'left', PALETTE.inkSoft);
}

function drawDayClose(ctx, s) {
  const summary = summariseDay(s);
  const rows = dayRows(s);
  const split = Math.ceil(rows.length / 2);
  ctx.save();
  ctx.shadowColor = PALETTE.ink;
  ctx.shadowBlur = 8;
  label(ctx, `DAY ${summary.day}`, 104, 129, 'bold 76px Georgia', 'left', PALETTE.paper);
  label(ctx, 'What the day was worth', 107, 173, 'italic 32px Georgia', 'left', PALETTE.paper);
  ctx.restore();
  paper(ctx, { x: 76, y: 210, width: 1128, height: 532 });
  label(ctx, `${summary.coins} coins · ${summary.kg.toFixed(2)} kg · ${summary.count} fish`, 104, 273, 'bold 44px Georgia');
  rule(ctx, 104, 294, 1072);
  if (rows.length) {
    const spacing = Math.min(42, Math.floor(320 / split));
    catchTable(ctx, rows.slice(0, split), 104, 319, 496, spacing, true);
    if (split < rows.length) catchTable(ctx, rows.slice(split), 680, 319, 496, spacing, true);
  } else {
    label(ctx, 'No catches today.', 104, 339, '19px system-ui');
  }
  rule(ctx, 104, 650, 1072);
  label(ctx, bestFish(summary), 104, 699, 'bold 25px Georgia');
  button(ctx, NEXT_DAY_BUTTON, 'Next day', true, 'bold 23px Georgia');
}

function catchTable(ctx, rows, x, y, width, spacing, dayClose = false) {
  const font = dayClose ? '600 21px Arial, sans-serif' : '14px system-ui';
  const header = dayClose ? 'bold 19px Arial, sans-serif' : font;
  const speciesX = x + (dayClose ? 104 : 65);
  const kgX = x + width - (dayClose ? 112 : 62);
  label(ctx, 'Time', x, y, header);
  label(ctx, 'Species', speciesX, y, header);
  label(ctx, 'kg', kgX, y, header, 'right');
  label(ctx, 'Coins', x + width, y, header, 'right');
  rule(ctx, x, y + 7, width);
  for (const [i, row] of rows.entries()) {
    const rowY = y + (dayClose ? 29 : 24) + i * spacing;
    label(ctx, row.time, x, rowY, font);
    label(ctx, row.name, speciesX, rowY, font);
    label(ctx, row.kg.toFixed(2), kgX, rowY, font, 'right');
    label(ctx, String(row.coins), x + width, rowY, font, 'right');
  }
}

function bestFish({ best }) {
  return best ? `Best fish · ${SPECIES[best.id].name} · ${best.kg.toFixed(2)} kg` : 'Best fish · none today';
}

export function drawPanels(ctx, s) {
  if (s.phase === 'dayclose') {
    if (s.shot?.group === 'ledger') drawLedger(ctx, s);
    else drawDayClose(ctx, s);
    return;
  }
  if (s.phase !== 'jetty') return;
  if (s.ui.panel === 'shop') drawShop(ctx, s);
  else if (s.ui.panel === 'ledger') drawLedger(ctx, s);
  else {
    drawMarkCards(ctx, s);
    if (s.ui.messageLeft === 0 && isStranded(s)) button(ctx, NEXT_DAY_BUTTON, 'Wait for tide · Enter', true);
  }
  for (const tab of TABS) button(ctx, tab, tab.label, s.ui.panel === tab.panel);
}

export function handlePanel(s, input) {
  const { pointer, keys } = input;
  const click = input.pressed && !input.cancelled && !keys.includes('Space') ? pointer : null;
  if (s.ui.panel && keys.includes('Escape')) {
    s.ui.panel = null;
    announce('Back at the jetty.');
    return true;
  }
  const tab = TABS.find((item) => keys.includes(item.key) || hit(click, item));
  if (tab) {
    if (s.ui.panel === tab.panel) {
      s.ui.panel = null;
      announce('Back at the jetty.');
    } else if (tab.panel === 'shop') {
      openShop(s);
    } else {
      s.ui.panel = 'ledger';
      s.ui.focus = 0;
      const { day, count, kg, coins, best } = summariseDay(s);
      announce(`Day ${day} ledger. ${count} fish, ${kg.toFixed(2)} kilograms, ${coins} coins. ${bestFish({ best })}.`);
    }
    return true;
  }
  if (s.ui.panel === 'shop') {
    const index = SHOP_ROWS.findIndex((row) => hit(click, row));
    if (index >= 0 || keys.includes('Enter')) {
      if (index >= 0) s.ui.focus = index;
      activateGear(s, SHOP_ROWS[s.ui.focus]);
    } else if (keys.includes('ArrowUp') || keys.includes('ArrowDown')) {
      const step = keys.includes('ArrowUp') ? -1 : 1;
      s.ui.focus = (s.ui.focus + step + SHOP_ROWS.length) % SHOP_ROWS.length;
      announce(shopDescription(s, SHOP_ROWS[s.ui.focus]));
    }
    return true;
  }
  if (s.ui.panel === 'ledger') {
    const lastPage = Math.max(0, Math.ceil(s.today.catches.length / PAGE_SIZE) - 1);
    if (keys.includes('ArrowUp') || hit(click, LEDGER_PREV)) s.ui.focus = Math.max(0, s.ui.focus - 1);
    if (keys.includes('ArrowDown') || hit(click, LEDGER_NEXT)) s.ui.focus = Math.min(lastPage, s.ui.focus + 1);
    return true;
  }
  const card = MARK_CARDS.find((item) => hit(click, item));
  if (card) {
    if (canReach(s.rod, card.id)) {
      s.mark = card.id;
      playCue(s, 'ui');
      announce(card.name);
    } else {
      announce(`${card.name} is beyond the ${RODS[s.rod].name} rod’s reach.`);
    }
    return true;
  }
  return false;
}

function activateGear(s, item) {
  const { id, name } = item;
  if (id === s.rod) return;
  const purchase = 'reach' in item ? !s.ownedRods.includes(id) : id === s.bait || s.baitCounts[id] === 0;
  if (purchase && !buyGear(s, id)) {
    announce(`You need ${item.cost} coins for ${name}.`);
    return;
  }
  equipGear(s, id);
  if (!purchase) playCue(s, 'ui');
  announce(purchase ? `${name} purchased. ${s.coins} coins left.` : `${name} equipped.`);
}

export function announce(text) {
  const status = globalThis.document?.getElementById('status');
  if (status) status.textContent = text;
}

function hit(point, { x, y, width, height }) {
  return point && point.x >= x && point.x < x + width && point.y >= y && point.y < y + height;
}

function paper(ctx, { x, y, width, height }, accent = false) {
  ctx.fillStyle = PALETTE.paper;
  ctx.strokeStyle = accent ? PALETTE.amberAccent : PALETTE.paperEdge;
  ctx.lineWidth = accent ? 3 : 1;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 7);
  ctx.fill();
  ctx.stroke();
}

function rule(ctx, x, y, width) {
  ctx.fillStyle = PALETTE.paperEdge;
  ctx.fillRect(x, y, width, 1);
}

function label(ctx, text, x, y, font, align = 'left', colour = PALETTE.ink) {
  ctx.fillStyle = colour;
  ctx.font = font;
  ctx.textAlign = align;
  ctx.fillText(text, x, y);
}

function button(ctx, box, text, accent, font = '600 15px system-ui') {
  paper(ctx, box, accent);
  ctx.save();
  ctx.textBaseline = 'middle';
  label(ctx, text, box.x + box.width / 2, box.y + box.height / 2, font, 'center');
  ctx.restore();
}
