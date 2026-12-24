import { dash } from './dash.js';
import { TAX_YEARS, austrianTax } from './tax.js';
import { clock, euro, german, nice, percent, plain, short, t, whole } from './lang.js';
/* global d3 */
/** The owner's statistics page (app.js of "IQ Zoo statistics"), without the comparison with the last refresh. A change there belongs here too. */
const NETS = ['Instagram', 'Facebook', 'TikTok', 'YouTube'];
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
// First day of the chosen period, counting today as its last day.
const dayAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d); };
const firstDay = () => { const d = new Date(); d.setDate(d.getDate() - (Number(dash.params().days) || 30) + 1); return iso(d); };

// ---- Changes. Each part gives, for every period, its numbers now and those of the period before, by key.
// Under "day" it gives what the last full day added.
const PERIODS = [7, 30, 90];
const perPeriod = (fn, day = (sum) => sum(dayAgo(1), dayAgo(0))) => Object.fromEntries([...PERIODS.map((n) => {
  const start = dayAgo(n - 1);
  return [n, {now: fn(start, '9999'), before: fn(dayAgo(2 * n - 1), start)}];
}), ['day', day(fn)]]);
const FROM = {ig: 'Instagram', fb: 'Facebook', tt: 'TikTok', yt: 'YouTube', linktree: 'Linktree', other: 'Other'};
const PARTS = {
  social: ['social', (social) => perPeriod((from, to) => {
    const out = {followers: 0, views: 0};
    for (const net of ['Instagram', 'Facebook', 'TikTok', 'YouTube']) {
      const all = social.filter((r) => r.network === net), known = all.filter((r) => r.followers !== null);
      const at = known.filter((r) => r.day < to).at(-1) || known[0], cur = all.filter((r) => r.day >= from && r.day < to);
      const add = (k) => cur.reduce((s, r) => s + (r[k] || 0), 0);
      out[net + '.followers'] = at ? at.followers : 0; out[net + '.views'] = add('views'); out[net + '.posts'] = add('posts');
      out.followers += out[net + '.followers']; out.views += out[net + '.views'];
    }
    return out;
  }, (sum) => {
    const out = {followers: 0, views: 0};
    for (const net of NETS) {
      const all = social.filter((r) => r.network === net), known = all.filter((r) => r.followers !== null);
      // Metricool reports each platform with its own delay, so take the newest day it has.
      const day = all.filter((r) => r.views !== null && r.day <= dayAgo(1)).at(-1) || {};
      out[net + '.followers'] = known.length > 1 ? known.at(-1).followers - known.at(-2).followers : 0;
      out[net + '.views'] = day.views || 0; out[net + '.posts'] = day.posts || 0;
      out.followers += out[net + '.followers']; out.views += out[net + '.views'];
    }
    return out;
  })],
  web: ['website', (website) => perPeriod((from, to) => {
    const out = {visits: 0, taps: 0};
    const add = (k, n) => { out[k] = (out[k] || 0) + n; };
    for (const r of website) {
      if (r.day < from || r.day >= to) continue;
      const src = 'from.' + (FROM[r.from] || r.from);
      for (const k of ['visits', 'taps', 'iphone', 'android']) add(`${src}.${k}`, 0);
      if (r.event === 'visit') { add('visits', r.count); add(src + '.visits', r.count); }
      if (r.event === 'app_ios') { add('taps', r.count); add(src + '.taps', r.count); add(src + '.iphone', r.count); }
      if (r.event === 'app_android') { add('taps', r.count); add(src + '.taps', r.count); add(src + '.android', r.count); }
    }
    for (const k of ['visits', 'taps', 'iphone', 'android'])
      out['from.Total.' + k] = Object.keys(out).filter((x) => x.startsWith('from.') && x.endsWith('.' + k)).reduce((s, x) => s + out[x], 0);
    return out;
  })],
  app: ['app', (app) => perPeriod((from, to) => {
    const now = app.at(-1) || {}, sum = (rows, k) => rows.reduce((s, r) => s + r[k], 0);
    const later = app.filter((r) => r.day >= to), cur = app.filter((r) => r.day >= from && r.day < to);
    return {accounts: (now.accounts || 0) - sum(later, 'new_accounts') + sum(later, 'deleted_accounts'), deleted: sum(cur, 'deleted_accounts'), new_players: sum(cur, 'new_players'), matches: sum(cur, 'matches'), friend_games: sum(cur, 'friend_games'), feedback: sum(cur, 'feedback'), active: to === '9999' ? now.active_7d || 0 : null};
  }, (sum) => ({...sum(dayAgo(1), dayAgo(0)), accounts: sum('', dayAgo(0)).accounts - sum('', dayAgo(1)).accounts}))],
  money: ['sales', (sales = []) => perPeriod((from, to) => moneyOf(sales.filter((r) => r.day < to)),
    (sum) => { const now = sum('', dayAgo(0)), old = sum('', dayAgo(1)); return Object.fromEntries(Object.keys(now).map((k) => [k, now[k] - old[k]])); })],
  videos: ['videos_all', (videos) => {
    const now = {};
    for (const v of videos) for (const k of ['facebook', 'instagram', 'tiktok', 'total']) if (v[k] !== null) now[`${v.name}.${k}`] = v[k];
    // Only the total of a day ago is known. A video younger than that got all its views since.
    const day = Object.fromEntries(videos.map((v) => [v.name + '.total', v.day_ago != null ? v.total - v.day_ago : Date.now() - Date.parse(v.posted_at) < 36 * 3600000 ? v.total : null]));
    return Object.fromEntries([...PERIODS.map((n) => [n, {now, before: null}]), ['day', day]]);
  }],
};
for (const [part, [source, fn]] of Object.entries(PARTS)) {
  dash.calc('change_' + part, {
    inputs: [source],
    fn: (rows) => {
      const all = fn(rows), {now, before} = all[dash.params().days];
      if (dash.params().compare === 'day') return Object.keys(now).map((key) => ({key, change: key in all.day ? all.day[key] : part === 'videos' ? null : 0}));
      if (!before) return [];
      return Object.keys(now).map((key) => ({key, change: now[key] === null || before[key] === null ? null : now[key] - (before[key] || 0)}));
    },
  });
}

// Netto adds up the calendar years, because SVS and income tax go by the profit of a whole year.
// The accident insurance is a fixed yearly cost like the chamber fee, so it is not taken off here; the page says so.
const STORE_FEE = 0.15;
const moneyOf = (sales) => {
  const years = {}, out = {umsatz: 0, netto: 0, nofee: 0, taxes: 0};
  for (const r of sales) {
    const y = years[r.day.slice(0, 4)] ||= {paid: 0, payout: 0};
    y.paid += r.paid || 0; y.payout += r.net || 0;
  }
  for (const [year, y] of Object.entries(years)) {
    // The payout has no customer VAT in it any more, so dividing by 85% gives the sum without the store fee.
    const after = (payout) => { const t = austrianTax(payout, Number(year), y.paid); return payout - t.tax - (t.svs - (TAX_YEARS[year] || TAX_YEARS[2027]).accident); };
    out.umsatz += y.paid; out.netto += after(y.payout); out.nofee += after(y.payout / (1 - STORE_FEE)); out.taxes += y.payout - after(y.payout);
  }
  return out;
};
dash.calc('money', {
  inputs: ['sales'],
  fn: (sales = []) => [{...moneyOf(sales), missing: sales.filter((r) => r.paid === null || r.net === null).length}],
});

dash.calc('by_platform', {
  inputs: ['social'], 
  fn: (social) => {
    const start = firstDay();
    return ['Instagram', 'Facebook', 'TikTok', 'YouTube'].map((network) => {
      const all = social.filter((r) => r.network === network);
      const cur = all.filter((r) => r.day >= start);
      const known = all.filter((r) => r.followers !== null);
      const before = known.filter((r) => r.day < start).at(-1) || known[0];
      const last = known.at(-1);
      const seen = cur.filter((r) => r.views !== null);
      return {network, followers: last ? last.followers : null, followers_change: last ? last.followers - before.followers : null,
        views: cur.reduce((s, r) => s + (r.views || 0), 0), posts: cur.reduce((s, r) => s + (r.posts || 0), 0), views_until: seen.length ? seen.at(-1).day : null};
    });
  },
});
dash.calc('totals', {
  inputs: ['by_platform'], fn: (platforms) => {
    const sum = (k) => platforms.reduce((s, r) => s + (r[k] || 0), 0);
    const top = platforms.reduce((a, b) => (b.views > a.views ? b : a));
    return [{followers: sum('followers'), followers_change: sum('followers_change'), views: sum('views'), top: top.network, top_views: top.views,
      until: platforms.map((r) => r.views_until).filter(Boolean).sort().at(-1) || null}];
  },
});
dash.calc('web_days', {
  inputs: ['website'], fn: (website) => {
    const start = firstDay(), days = {};
    for (const r of website) {
      if (r.day < start) continue;
      const d = days[r.day] || (days[r.day] = {day: r.day, visits: 0, taps: 0});
      if (r.event === 'visit') d.visits += r.count;
      if (r.event === 'app_ios' || r.event === 'app_android') d.taps += r.count;
    }
    return Object.values(days).sort((a, b) => a.day < b.day ? -1 : 1);
  },
});
dash.calc('web_total', {
  inputs: ['web_days'], fn: (days) => [{visits: days.reduce((s, d) => s + d.visits, 0), taps: days.reduce((s, d) => s + d.taps, 0)}],
});
dash.calc('web_from', {
  inputs: ['website'], fn: (website) => {
    const names = {ig: 'Instagram', fb: 'Facebook', tt: 'TikTok', yt: 'YouTube', linktree: 'Linktree', other: 'Other'};
    const start = firstDay(), by = {};
    for (const r of website) {
      if (r.day < start) continue;
      const from = names[r.from] || r.from;
      const x = by[from] || (by[from] = {from, visits: 0, iphone: 0, android: 0});
      if (r.event === 'visit') x.visits += r.count;
      if (r.event === 'app_ios') x.iphone += r.count;
      if (r.event === 'app_android') x.android += r.count;
    }
    const rows = Object.values(by).sort((a, b) => b.visits - a.visits), sum = (k) => rows.reduce((s, r) => s + r[k], 0);
    if (rows.length) rows.push({from: 'Total', visits: sum('visits'), iphone: sum('iphone'), android: sum('android')});
    return rows.map((r) => {
      const taps = r.iphone + r.android;
      return {...r, taps, taps_share: r.visits ? taps / r.visits : null, iphone_share: taps ? r.iphone / taps : null, android_share: taps ? r.android / taps : null};
    });
  },
});
dash.calc('app_total', {
  inputs: ['app'], fn: (app) => {
    const start = firstDay(), cur = app.filter((r) => r.day >= start), now = app.at(-1) || {}, add = (k) => cur.reduce((s, r) => s + r[k], 0);
    return [{read_at: now.read_at ?? null, accounts: now.accounts ?? 0, avg_level: now.avg_level ?? null, active_7d: now.active_7d ?? 0,
      new_accounts: add('new_accounts'), deleted: add('deleted_accounts'), players: add('players'), new_players: add('new_players'),
      matches: add('matches'), friend_games: add('friend_games'), feedback: add('feedback'), stars: now.stars ?? null}];
  },
});
// Joins the same video on Facebook, Instagram and TikTok, also when TikTok was posted at another time. The time shown is the one of Facebook and Instagram.
dash.calc('videos_all', {
  inputs: ['names', 'fb_videos', 'ig_videos', 'tt_videos'],
  fn: (names, facebook, instagram, tiktok) => {
    const MIN = 60000, DAY = 24 * 60 * MIN, renamed = Date.parse('2026-12-22T00:00:00Z');
    const list = names.map((n) => ({name: n.name, id: n.id, about: n.about, at: Date.parse(n.posted), tt: n.tiktok_posted ? Date.parse(n.tiktok_posted) : null, day_ago: n.day_ago, caption: '', facebook: null, instagram: null, tiktok: null}));
    const stamp = (at) => new Intl.DateTimeFormat('en-GB', {timeZone: 'Asia/Jerusalem', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false}).format(at).replace(',', '');
    const nearest = (rows, at, time) => rows.sort((a, b) => Math.abs(time(a) - at) - Math.abs(time(b) - at))[0];
    // The first line and the "Follow" line differ per app, so captions fit when their numbers and coloured circles are equal and most words are too.
    const marks = (t) => [...new Set(t.match(/\d+|[🔴🟠🟡🟢🔵🟣🟤⚫⚪]/gu) || [])].sort().join(' ');
    const words = (t) => new Set(t.toLowerCase().replace(/#\S+/g, ' ').match(/\p{L}{3,}/gu) || []);
    const alike = (a, b) => {
      if (!a || !b || marks(a) !== marks(b)) return false;
      const x = words(a), y = words(b), both = [...x].filter((w) => y.has(w)).length;
      return both >= 5 && both / Math.min(x.size, y.size) >= 0.7;
    };
    const add = (p, key) => {
      const at = Date.parse(p.posted), v = {name: 'New ' + stamp(at), id: 'new', about: '', at, tt: key === 'tiktok' ? at : null, day_ago: null, caption: p.caption, facebook: null, instagram: null, tiktok: null};
      list.push(v);
      return v;
    };
    // Facebook and Instagram go out together.
    for (const [key, posts] of [['facebook', facebook], ['instagram', instagram]]) for (const p of posts) {
      const at = Date.parse(p.posted);
      const v = nearest(list.filter((x) => Math.abs(x.at - at) <= 10 * MIN), at, (x) => x.at) || (at >= renamed ? add(p, key) : null);
      if (v) { v[key] = (v[key] || 0) + p.views; v.caption = v.caption || p.caption; }
    }
    // TikTok can go out hours earlier or later: first the time noted in the sheet, then the caption, then the time.
    const left = [];
    for (const p of tiktok) {
      const at = Date.parse(p.posted), v = nearest(list.filter((x) => x.tt !== null && Math.abs(x.tt - at) <= 10 * MIN), at, (x) => x.tt);
      if (v) { v.tiktok = (v.tiktok || 0) + p.views; v.ttCaption = p.caption; } else left.push(p);
    }
    for (const p of left) {
      const at = Date.parse(p.posted), free = list.filter((x) => x.tiktok === null && x.tt === null);
      let v = nearest(free.filter((x) => Math.abs(x.at - at) <= DAY && alike(x.caption, p.caption)), at, (x) => x.at);
      if (!v) v = nearest(free.filter((x) => Math.abs(x.at - at) <= 45 * MIN && (!x.caption || !p.caption || marks(x.caption) === marks(p.caption))), at, (x) => x.at);
      if (!v && at >= renamed) v = add(p, 'tiktok');
      if (v) { v.tiktok = p.views; v.ttCaption = p.caption; }
    }
    // The sheet may know a video from TikTok only; once Facebook or Instagram has it, that time counts.
    for (const v of list.filter((x) => x.tiktok !== null && x.facebook === null && x.instagram === null && x.at >= renamed)) {
      const meta = nearest(list.filter((x) => x.id === 'new' && x.tiktok === null && (x.facebook !== null || x.instagram !== null) && Math.abs(x.at - v.at) <= DAY && alike(x.caption, v.ttCaption)), v.at, (x) => x.at);
      if (!meta) continue;
      Object.assign(v, {at: meta.at, facebook: meta.facebook, instagram: meta.instagram, name: (v.id === 'new' ? 'New' : v.id) + ' ' + stamp(meta.at)});
      list.splice(list.indexOf(meta), 1);
    }
    return list.map((v) => ({name: v.name, about: v.about, facebook: v.facebook, instagram: v.instagram, tiktok: v.tiktok, day_ago: v.day_ago, posted: new Date(v.at).toISOString().slice(0, 10), posted_at: new Date(v.at).toISOString(), total: (v.facebook || 0) + (v.instagram || 0) + (v.tiktok || 0)}))
      .sort((a, b) => b.total - a.total);
  },
});
dash.calc('videos', {
  inputs: ['videos_all'], fn: (videos) => videos.filter((v) => v.posted >= firstDay()).map((v) => {
    const share = (n) => n === null || !v.total ? null : n / v.total;
    return {...v, facebook_share: share(v.facebook), instagram_share: share(v.instagram), tiktok_share: share(v.tiktok)};
  }),
});

const isMoney = (key) => ['umsatz', 'netto', 'nofee'].includes(key);
const changeOf = (part, key) => { const s = dash.data('change_' + part); const r = s.status === 'ok' ? s.data.find((x) => x.key === key) : null; return r ? r.change : null; };
// Fills one change: green with a plus, red with a minus. More deleted accounts is the bad direction.
const showChange = (el, part, key) => {
  const v = changeOf(part, key);
  el.textContent = v === null ? '' : (v < 0 ? '−' : '+') + (isMoney(key) ? euro : short)(Math.abs(v));
  el.classList.toggle('is-less', v !== null && (key === 'deleted' ? v > 0 : v < 0));
};
// A small share under a number of a table.
const shareEl = (src, key, row, col, cls = 'iz-pc') => {
  const el = document.createElement('span');
  el.className = cls;
  el.textContent = percent(row[col]);
 
  return el;
};
const changeEl = (part, key) => {
  const el = document.createElement('span');
  el.className = 'iz-d';
  showChange(el, part, key);
  return el;
};
const figure = (name, src, col, fmt) => dash.draw(name, (el) => {
  const s = dash.data(src), v = s.status === 'ok' && s.data[0] ? s.data[0][col] : null;
  el.textContent = v === null || v === undefined ? '—' : fmt(v);
});
figure('topnet', 'totals', 'top', String);
figure('topviews', 'totals', 'top_views', short);
figure('allviews', 'totals', 'views', short);
figure('followers', 'totals', 'followers', short);
figure('views', 'totals', 'views', short);
figure('visits', 'web_total', 'visits', short);
figure('taps', 'web_total', 'taps', short);
figure('accounts', 'app_total', 'accounts', short);
for (const c of ['netto', 'umsatz', 'taxes', 'nofee']) figure(c, 'money', c, euro);
figure('missing', 'money', 'missing', short);
for (const [part, keys] of Object.entries({money: ['netto', 'umsatz', 'nofee'], social: ['followers', 'views'], web: ['visits', 'taps'], app: ['accounts', 'active', 'deleted', 'new_players', 'matches', 'friend_games', 'feedback']}))
  for (const key of keys) dash.draw('d:' + key, (el) => showChange(el, part, key));
dash.draw('days', (el) => { el.textContent = String(dash.params().days || 30); });
figure('fetched', 'app_total', 'read_at', clock);
figure('until', 'totals', 'until', nice);
figure('level', 'app_total', 'avg_level', plain);
figure('active', 'app_total', 'active_7d', short);
figure('deleted', 'app_total', 'deleted', short);
for (const c of ['new_players', 'matches', 'friend_games', 'feedback']) figure(c, 'app_total', c, short);
figure('stars', 'app_total', 'stars', plain);

for (const net of NETS) {
  dash.draw('facts-' + net, (el) => {
    const s = dash.data('by_platform');
    const r = s.status === 'ok' ? s.data.find((x) => x.network === net) : null;
    el.replaceChildren();
    if (!r) { el.textContent = '—'; return; }
    const add = (label, col, text) => {
      const d = document.createElement('div'), b = document.createElement('b'), l = document.createElement('span');
      b.textContent = text; l.textContent = t(label); l.className = 'iz-s';
     
      d.append(b);
      if (col !== 'views_until') d.append(changeEl('social', `${net}.${col}`));
      d.append(l); el.append(d);
    };
    const num = (v, f) => v === null ? '—' : f(v);
    add('followers', 'followers', num(r.followers, short));
    add('views', 'views', short(r.views));
    add('published', 'posts', short(r.posts));
    if (r.views_until) add('views up to', 'views_until', nice(r.views_until));
  });
  bars('chart-' + net, 'social', 'views', 'views', (r) => r.network === net);
}
bars('chart-visits', 'web_days', 'visits', 'visits');
bars('chart-taps', 'web_days', 'taps', 'taps');
bars('chart-app', 'app', 'new_accounts', 'new accounts');
bars('chart-players', 'app', 'players', 'players');

function bars(name, src, col, unit, keep = () => true) {
  dash.draw(name, (el) => {
    el.replaceChildren();
    const s = dash.data(src);
    if (s.status !== 'ok') { el.textContent = s.status === 'error' ? t('These numbers didn’t load.') : '—'; return; }
    const start = firstDay();
    const rows = s.data.filter((r) => keep(r) && r.day >= start && r[col] !== null);
    if (!rows.length) { el.textContent = t('No data in this period yet.'); return; }
    // Begin at the first day with data, but always show at least a week up to today.
    const today = new Date(iso(new Date()) + 'T00:00:00Z');
    const from = d3.min([new Date(d3.min(rows, (r) => r.day) + 'T00:00:00Z'), d3.utcDay.offset(today, -6)]);
    const days = d3.utcDay.range(from, d3.utcDay.offset(today, 1)).map((d) => d.toISOString().slice(0, 10));
    const value = new Map(rows.map((r) => [r.day, r[col]]));
    // In a closed section a chart has no width yet, so take the one of the website charts.
    const w = el.clientWidth || (document.querySelector('#website .iz-chart') || el).clientWidth || 300, h = 130, top = 18, bottom = 20;
    const x = d3.scaleBand(days, [0, w]).padding(0.2);
    const max = d3.max(rows, (r) => r[col]);
    const y = d3.scaleLinear([0, max || 1], [h - bottom, top]);
    const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${w} ${h}`).attr('width', w).attr('height', h).attr('role', 'img')
      .attr('aria-label', `${t(unit)} ${t('per day, highest')} ${short(max)}`);
    svg.append('line').attr('x2', w).attr('y1', h - bottom).attr('y2', h - bottom).style('stroke', 'var(--cds-chart-axis)');
    const bw = Math.min(x.bandwidth(), 28), bx = (d) => x(d) + (x.bandwidth() - bw) / 2;
    const shown = days.filter((d) => value.get(d) > 0);
    const bar = svg.append('g').selectAll('path').data(shown).join('path').style('fill', dash.colors[0]).attr('d', (d) => {
      const at = Math.min(y(value.get(d)), h - bottom - 1), b = h - bottom, r = Math.min(4, bw / 2, b - at), l = bx(d);
      return `M${l},${b}V${at + r}Q${l},${at} ${l + r},${at}H${l + bw - r}Q${l + bw},${at} ${l + bw},${at + r}V${b}Z`;
    });
    const peak = shown.find((d) => value.get(d) === max);
    if (peak) {
      const label = svg.append('text').attr('y', y(max) - 5).text(short(max));
      const tw = label.node().getComputedTextLength() || 7 * short(max).length;
      label.attr('x', Math.max(0, Math.min(w - tw, bx(peak) + bw / 2 - tw / 2)));
    }
    svg.append('text').attr('x', 0).attr('y', h - 5).text(nice(days[0]));
    svg.append('text').attr('x', w).attr('y', h - 5).attr('text-anchor', 'end').text(nice(days.at(-1)));
    const tip = d3.select(el).append('div').attr('class', 'iz-tip').style('visibility', 'hidden');
    svg.on('pointermove pointerdown', (ev) => {
      const px = d3.pointer(ev)[0], d = days[Math.max(0, Math.min(days.length - 1, Math.floor(px / (w / days.length))))];
      const v = value.get(d);
      tip.text(`${nice(d)}: ${v === undefined ? t('no number') : whole(v) + ' ' + t(unit)}`).style('visibility', 'visible');
      const tw = tip.node().offsetWidth;
      tip.style('left', Math.max(0, Math.min(w - tw, x(d) + x.bandwidth() / 2 - tw / 2)) + 'px');
      bar.style('opacity', (b) => b === d ? 1 : 0.5);
    }).on('pointerleave', () => { tip.style('visibility', 'hidden'); bar.style('opacity', 1); });
  });
}

dash.draw('from', (el) => {
  const s = dash.data('web_from');
  el.replaceChildren(...(s.status === 'ok' ? s.data : []).map((r) => {
    const tr = document.createElement('tr'), first = document.createElement('td');
    tr.dataset.key = r.from;
    first.append(t(r.from));
    if (r.taps) {
      const split = document.createElement('small');
      split.append('iPhone ', shareEl('web_from', 'from', r, 'iphone_share', 'iz-in'), ' · Android ', shareEl('web_from', 'from', r, 'android_share', 'iz-in'));
      first.append(split);
    }
    tr.append(first, ...['visits', 'taps'].map((k) => {
      const td = document.createElement('td');
      td.append(short(r[k]));
      if (r[k + '_share'] != null) td.append(shareEl('web_from', 'from', r, k + '_share'));
      td.append(changeEl('web', `from.${r.from}.${k}`));
      return td;
    }));
    return tr;
  }));
});

const APPS = [['facebook', 'Facebook'], ['instagram', 'Instagram'], ['tiktok', 'TikTok']];
const opened = new Set();
dash.draw('videos', (el) => {
  const s = dash.data('videos'), sort = dash.params().sort || 'date';
  // The big number is what the list is sorted by, else all views.
  const main = APPS.some(([k]) => k === sort) ? sort : 'total', label = t(main === 'total' ? 'views' : `${APPS.find(([k]) => k === main)[1]} views`);
  const by = {date: (r) => Date.parse(r.posted_at)}[sort] || ((r) => r[sort] ?? -1);
  const make = (tag, cls, ...kids) => { const x = document.createElement(tag); if (cls) x.className = cls; x.append(...kids); return x; };
  const number = (r, k) => { const b = make('b', '', r[k] === null ? '—' : short(r[k])); return b; };
  const dot = (n) => { const i = make('i', ''); i.style.background = dash.colors[n]; return i; };
  el.replaceChildren(...(s.status === 'ok' ? s.data.map((r) => [by(r), r]).sort((a, b) => (b[0] > a[0]) - (b[0] < a[0])).map((x) => x[1]) : []).map((r) => {
    const box = make('details', 'iz-v'), bar = make('span', 'iz-bar'), key = make('span', 'iz-key');
    APPS.forEach(([k, name], n) => {
      if (!r[k]) return;
      const part = dot(n);
      part.style.flex = `${r[k]} 1 0`;
      bar.append(part);
      key.append(make('span', '', dot(n), name + ' ', shareEl('videos', 'name', r, k + '_share', 'iz-in')));
    });
    box.open = opened.has(r.name);
    box.addEventListener('toggle', () => { if (box.open) opened.add(r.name); else opened.delete(r.name); });
    box.append(
      make('summary', '',
        make('span', '', make('b', '', german ? r.name.replace(/^New /, 'Neu ') : r.name), make('span', 'iz-s iz-block', r.about)),
        make('span', 'iz-vr', number(r, main), make('span', 'iz-s', ' ' + label), changeEl('videos', `${r.name}.${main}`)),
        bar, key),
      make('div', 'iz-vmore', ...APPS.map(([k, name]) => make('div', '', make('span', 'iz-s iz-block', name), number(r, k)))));
    return box;
  }));
});

document.querySelector('#sort').addEventListener('change', (e) => dash.setParams({sort: e.target.value}));
document.querySelector('#compare').addEventListener('change', (e) => dash.setParams({compare: e.target.value}));
document.querySelector('#period').addEventListener('change', (e) => dash.setParams({days: Number(e.target.value)}));
dash.onData(() => {
  const show = (sel, on) => { document.querySelector(sel).hidden = !on; };
  const daily = dash.params().compare === 'day';
  show('#cmp-period', !daily);
  show('#cmp-day', daily);
  show('#v-day', daily);
  show('#lead', dash.data('totals').data[0].views > 0);
  // A link made before 24 December 2026 holds no sales.
  show('#money', dash.data('sales').data);
  show('#money-missing', dash.data('money').data[0].missing > 0);
  show('#videos-empty', !dash.data('videos').data.length);
  const app = dash.data('app_total').data[0];
  const empty = ['accounts', 'deleted', 'players', 'matches', 'friend_games', 'feedback'].every((k) => !app[k]);
  show('#app-empty', empty);
  show('#app-body', !empty);
});
