import { dash, start } from './dash.js';
import { clock, countries, euro, nice, percent, plain, short, t, video, whole } from './lang.js';
/* global d3 */
/** The owner's statistics page (app.js of "IQ Zoo statistics"), without the comparison with the last refresh. A change there belongs here too. */
const NETS = ['Instagram', 'Facebook', 'TikTok', 'YouTube'];
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
// First day of the chosen period, counting today as its last day.
/** The numbers stay as they were when the link was made, also when it is opened days later. Older links don't say when that was. */
const madeAt = () => new Date(dash.data('made').data || Date.now());
const dayAgo = (n) => { const d = madeAt(); d.setDate(d.getDate() - n); return iso(d); };
// A day of the website and the game begins at 23:00 in Israel: 28 December starts on the 27th at 23:00. The server says which day it was.
const siteAgo = (n) => {
  const day = dash.data('site_day').data;
  if (!day) return dayAgo(n);
  const d = new Date(day + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
};
const siteFirst = () => siteAgo((Number(dash.params().days) || 30) - 1);
const firstDay = () => { const d = madeAt(); d.setDate(d.getDate() - (Number(dash.params().days) || 30) + 1); return iso(d); };

// ---- Changes. Each part gives, for every period, its numbers now and those of the period before, by key.
// Under "day" it gives what the last full day added.
const PERIODS = [7, 30, 90];
const perPeriod = (fn, day = (sum) => sum(ago(1), ago(0)), ago = dayAgo) => Object.fromEntries([...PERIODS.map((n) => {
  const start = ago(n - 1);
  return [n, {now: fn(start, '9999'), before: fn(ago(2 * n - 1), start)}];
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
  }, undefined, siteAgo)],
  countries: ['countries', (countries = []) => perPeriod((from, to) => {
    const out = {};
    for (const r of countries) if (r.day >= from && r.day < to) for (const k of ['visitors', 'taps']) {
      const key = r.country + '.' + k;
      out[key] = (out[key] || 0) + ((r.kind === 'visit') === (k === 'visitors') ? r.n : 0);
    }
    return out;
  }, undefined, siteAgo)],
  app: ['app', (app) => perPeriod((from, to) => {
    const now = app.at(-1) || {}, sum = (rows, k) => rows.reduce((s, r) => s + r[k], 0);
    const later = app.filter((r) => r.day >= to), cur = app.filter((r) => r.day >= from && r.day < to);
    return {accounts: (now.accounts || 0) - sum(later, 'new_accounts') + sum(later, 'deleted_accounts'), deleted: sum(cur, 'deleted_accounts'), new_players: sum(cur, 'new_players'), matches: sum(cur, 'matches'), friend_games: sum(cur, 'friend_games'), feedback: sum(cur, 'feedback'), active: to === '9999' ? now.active_7d || 0 : null};
  }, (sum) => ({...sum(siteAgo(1), siteAgo(0)), accounts: sum('', siteAgo(0)).accounts - sum('', siteAgo(1)).accounts}), siteAgo)],
  // Worked out before the link is made, so no sales or costs come with it.
  money: ['earned', (earned = {before: {}}) => Object.fromEntries([...PERIODS.map((n) => [n, {now: earned.now || {}, before: earned.before[n] || {}}]), ['day', earned.day || {}]])],
  videos: ['videos_all', (videos) => {
    const now = {};
    for (const v of videos) for (const k of ['facebook', 'instagram', 'tiktok', 'total']) if (v[k] !== null) now[`${v.name}.${k}`] = v[k];
    // Only the total of a day ago is known. A video younger than that got all its views since.
    const day = Object.fromEntries(videos.map((v) => [v.name + '.total', v.day_ago != null ? v.total - v.day_ago : madeAt() - Date.parse(v.posted_at) < 36 * 3600000 ? v.total : null]));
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

dash.calc('money', {inputs: ['earned'], fn: (earned = {}) => [earned.now || {}]});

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
// The views of all four platforms added up, day by day. The last total is the number under Social views.
dash.calc('total_views', {
  inputs: ['social'],
  fn: (social) => {
    const byDay = new Map();
    for (const r of social) if (r.day >= firstDay() && r.views !== null) byDay.set(r.day, (byDay.get(r.day) || 0) + r.views);
    let total = 0;
    return [...byDay].sort((a, b) => a[0] < b[0] ? -1 : 1).map(([day, views]) => ({day, views, total: total += views}));
  },
});
dash.calc('web_days', {
  inputs: ['website'], fn: (website) => {
    const start = siteFirst(), days = {};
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
    const start = siteFirst(), by = {};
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
const SHOWN = 10; // countries with a row of their own
const countryName = (code) => {
  if (/^[A-Z]{2}$/.test(code) && code !== 'XX') { try { return countries.of(code); } catch {} }
  return t('Unknown');
};
dash.calc('by_country', {
  inputs: ['countries'],
  fn: (countries = []) => {
    const by = {};
    for (const r of countries) {
      if (r.day < siteFirst()) continue;
      const x = by[r.country] || (by[r.country] = {code: r.country, country: countryName(r.country), visitors: 0, taps: 0, iphone: 0, android: 0});
      if (r.kind === 'visit') x.visitors += r.n;
      else { x.taps += r.n; x[r.kind === 'app_ios' ? 'iphone' : 'android'] += r.n; }
    }
    const all = Object.values(by).filter((r) => r.visitors || r.taps), known = all.filter((r) => r.code !== 'XX').sort((a, b) => b.visitors - a.visitors || b.taps - a.taps || (a.country < b.country ? -1 : 1));
    const sum = (rows, k) => rows.reduce((s, r) => s + r[k], 0), total = sum(all, 'visitors'), rest = known.slice(SHOWN);
    const rows = [...known.slice(0, SHOWN), ...(rest.length ? [{code: '', country: `${rest.length} ${t(rest.length > 1 ? 'other countries' : 'other country')}`, visitors: sum(rest, 'visitors'), taps: sum(rest, 'taps'), iphone: sum(rest, 'iphone'), android: sum(rest, 'android')}] : []), ...all.filter((r) => r.code === 'XX')];
    return rows.map((r) => ({...r, visitors_share: total ? r.visitors / total : null, taps_share: r.visitors ? r.taps / r.visitors : null, iphone_share: r.taps ? r.iphone / r.taps : null, android_share: r.taps ? r.android / r.taps : null}));
  },
});
dash.calc('app_total', {
  inputs: ['app'], fn: (app) => {
    const start = siteFirst(), cur = app.filter((r) => r.day >= start), now = app.at(-1) || {}, add = (k) => cur.reduce((s, r) => s + r[k], 0);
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

// ---- Average and guess for tomorrow.
const SERIES = ['Instagram', 'Facebook', 'TikTok', 'YouTube', 'Visits', 'Taps', 'Players', 'Accounts'];
// Which kind of day a series has.
const agoOf = (series) => (NETS.includes(series) ? dayAgo : siteAgo), firstOf = (series) => (NETS.includes(series) ? firstDay() : siteFirst());
dash.calc('per_day', {
  inputs: ['social', 'website', 'app'],
  fn: (social, website, app) => {
    const out = [], today = dayAgo(0), site = siteAgo(0);
    for (const net of NETS) {
      const rows = social.filter((r) => r.network === net && r.views !== null && r.day < today).sort((a, b) => a.day < b.day ? -1 : 1);
      rows.forEach((r) => out.push({series: net, day: r.day, value: r.views}));
    }
    const first = website.reduce((a, r) => r.day < a ? r.day : a, site);
    for (let d = new Date(first + 'T00:00:00Z'); d.toISOString().slice(0, 10) < site; d = new Date(+d + 86400000)) {
      const day = d.toISOString().slice(0, 10), rows = website.filter((r) => r.day === day), sum = (events) => rows.filter((r) => events.includes(r.event)).reduce((s, r) => s + r.count, 0);
      out.push({series: 'Visits', day, value: sum(['visit'])}, {series: 'Taps', day, value: sum(['app_ios', 'app_android'])});
    }
    for (const r of app) if (r.day < site) out.push({series: 'Players', day: r.day, value: r.players}, {series: 'Accounts', day: r.day, value: r.new_accounts});
    return out;
  },
});
// The guess: the average of the last 7 known days, where a day counts half as much as the one two days later.
const guessOf = (values) => {
  const last = values.slice(-7).reverse(), weight = (n) => 0.5 ** (n / 2);
  if (last.length < 3) return null;
  return Math.round(last.reduce((s, v, n) => s + v * weight(n), 0) / last.reduce((s, v, n) => s + weight(n), 0));
};
const guessesNow = (days) => Object.fromEntries(SERIES.map((k) => {
  const values = days.filter((r) => r.series === k).sort((a, b) => a.day < b.day ? -1 : 1).map((r) => r.value);
  return [k, values.some((v) => v > 0) ? guessOf(values) : null];
}));
dash.calc('guess_sum', {
  inputs: ['per_day'], fn: (days) => {
    const next = guessesNow(days);
    return SERIES.map((series) => {
      const cur = days.filter((r) => r.series === series && r.day >= firstOf(series));
      return {series, average: cur.length ? cur.reduce((s, r) => s + r.value, 0) / cur.length : null, tomorrow: next[series]};
    });
  },
});

// ---- Worth knowing.
dash.calc('best_time', {
  inputs: ['videos_all'],
  fn: (videos) => {
    const clock = new Intl.DateTimeFormat('en-GB', {timeZone: 'Asia/Jerusalem', hour: '2-digit', hourCycle: 'h23'}), hour = (v) => Number(clock.format(new Date(v.posted_at)));
    const old = videos.filter((v) => madeAt() - new Date(v.posted_at) > 2 * 86400000 && v.total !== null);
    return [['Before 12:00', 0, 12], ['12:00 to 17:00', 12, 17], ['After 17:00', 17, 24]].map(([time, from, to]) => {
      const x = old.filter((v) => hour(v) >= from && hour(v) < to).map((v) => v.total).sort((a, b) => a - b), m = x.length / 2;
      return {time, typical: x.length ? (x[Math.floor(m)] + x[Math.ceil(m) - 1]) / 2 : null, videos: x.length};
    });
  },
});
dash.calc('hits', {
  inputs: ['videos_all', 'by_platform'],
  fn: (videos, platforms) => {
    const all = videos.reduce((s, v) => s + v.total, 0), top = videos.map((v) => v.total).sort((a, b) => b - a).slice(0, 3).reduce((s, n) => s + n, 0);
    const up = videos.filter((v) => v.day_ago !== null && v.day_ago !== undefined && v.total > v.day_ago).map((v) => ({name: v.name, rise: v.total - v.day_ago})).sort((a, b) => b.rise - a.rise)[0];
    const best = platforms.filter((p) => p.views >= 1000 && p.followers_change > 0).map((p) => ({network: p.network, rate: p.followers_change / p.views * 10000})).sort((a, b) => b.rate - a.rate)[0];
    return [{top3: all ? top / all : null, riser: up ? up.name : null, rise: up ? up.rise : null, network: best ? best.network : null, followers_rate: best ? best.rate : null}];
  },
});
dash.calc('pull', {
  inputs: ['social', 'website'],
  fn: (social, website) => {
    const code = {Instagram: 'ig', Facebook: 'fb', TikTok: 'tt', YouTube: 'yt'}, today = dayAgo(0);
    // Before the first visitor with a known app, the website did not record where people came from.
    const first = website.filter((r) => Object.values(code).includes(r.from)).reduce((a, r) => r.day < a ? r.day : a, '9999');
    return NETS.map((network) => {
      const known = social.filter((r) => r.network === network && r.views !== null && r.day >= first && r.day < today), days = new Set(known.map((r) => r.day)), views = known.reduce((s, r) => s + r.views, 0);
      const rate = (events) => views < 1000 ? null : website.filter((r) => r.from === code[network] && days.has(r.day) && events.includes(r.event)).reduce((s, r) => s + r.count, 0) / views * 100000;
      return {network, views, visits_rate: rate(['visit']), taps_rate: rate(['app_ios', 'app_android'])};
    });
  },
});
dash.calc('pull_days', {
  inputs: ['social', 'website'],
  fn: (social, website) => {
    const code = {Instagram: 'ig', Facebook: 'fb', TikTok: 'tt', YouTube: 'yt'}, today = dayAgo(0);
    // Before the first visitor with a known app, the website did not record where people came from.
    const first = website.filter((r) => Object.values(code).includes(r.from)).reduce((a, r) => r.day < a ? r.day : a, '9999'), by = {};
    for (const network of NETS) {
      const known = social.filter((r) => r.network === network && r.views !== null && r.day < today), last = known.reduce((a, r) => r.day > a ? r.day : a, '');
      for (const r of known) {
        if (r.day < first || r.day < firstDay()) continue;
        const taps = website.filter((x) => x.from === code[network] && x.day === r.day && ['app_ios', 'app_android'].includes(x.event)).reduce((s, x) => s + x.count, 0);
        const row = by[r.day] || (by[r.day] = Object.fromEntries([['day', r.day], ...NETS.flatMap((n) => [[n, null], [n + '_taps', null], [n + '_early', false]])]));
        row[network] = r.views >= 1000 ? taps / r.views * 100000 : null;
        row[network + '_taps'] = taps;
        row[network + '_early'] = r.day === last && r.day >= dayAgo(2);
      }
    }
    return Object.values(by).sort((a, b) => a.day < b.day ? 1 : -1).slice(0, 14);
  },
});

const isMoney = (key) => ['umsatz', 'netto'].includes(key);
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
for (const c of ['netto', 'umsatz', 'taxes']) figure(c, 'money', c, euro);
figure('missing', 'money', 'missing', short);
for (const [part, keys] of Object.entries({money: ['netto', 'umsatz'], social: ['followers', 'views'], web: ['visits', 'taps'], app: ['accounts', 'active', 'deleted', 'new_players', 'matches', 'friend_games', 'feedback']}))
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
  bars('chart-' + net, 'social', 'views', 'views', net, (r) => r.network === net);
}
bars('chart-visits', 'web_days', 'visits', 'visits', 'Visits');
bars('chart-taps', 'web_days', 'taps', 'taps', 'Taps');
bars('chart-app', 'app', 'new_accounts', 'new accounts', 'Accounts');
bars('chart-players', 'app', 'players', 'players', 'Players');

dash.draw('chart-total', (el) => {
  el.replaceChildren();
  const s = dash.data('total_views');
  if (s.status !== 'ok') { el.textContent = s.status === 'error' ? t('These numbers didn’t load.') : '—'; return; }
  const rows = s.data;
  if (!rows.length) { el.textContent = t('No data in this period yet.'); return; }
  const at = (r) => new Date(r.day + 'T00:00:00Z'), end = rows.at(-1), w = el.clientWidth || 300, h = 200, top = 24, bottom = 22;
  const y = d3.scaleLinear([0, end.total || 1], [h - bottom, top]).nice(4);
  const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${w} ${h}`).attr('width', w).attr('height', h).attr('role', 'img')
    .attr('aria-label', `${t('Total views')}: ${short(end.total)} (${nice(end.day)})`);
  const ticks = y.ticks(4).filter(Number.isInteger);
  const scale = svg.append('g').selectAll('text').data(ticks).join('text').attr('y', (d) => y(d) + 4).attr('text-anchor', 'end').text(short);
  const left = Math.ceil(d3.max(scale.nodes(), (label) => label.getComputedTextLength() || 7 * label.textContent.length)) + 8;
  scale.attr('x', left - 8);
  svg.append('g').selectAll('line').data(ticks).join('line').attr('x1', left).attr('x2', w).attr('y1', y).attr('y2', y).style('stroke', (d) => d ? 'var(--color-border-line)' : 'var(--cds-chart-axis)');
  const x = rows.length > 1 ? d3.scaleUtc([at(rows[0]), at(end)], [left + 6, w - 6]) : () => (left + w) / 2;
  const px = (r) => x(at(r)), py = (r) => y(r.total);
  svg.append('path').attr('d', d3.area(px, h - bottom, py)(rows)).style('fill', dash.colors[0]).style('opacity', 0.12);
  svg.append('path').attr('d', d3.line(px, py)(rows)).style('fill', 'none').style('stroke', dash.colors[0]).style('stroke-width', 2.5).style('stroke-linejoin', 'round').style('stroke-linecap', 'round');
  const rule = svg.append('line').attr('y1', top).attr('y2', h - bottom).style('stroke', 'var(--color-fg-muted)').style('visibility', 'hidden');
  const dot = svg.append('circle').attr('r', 4.5).style('fill', dash.colors[0]).style('stroke', 'var(--color-panel)').style('stroke-width', 2);
  const put = (r) => dot.attr('cx', px(r)).attr('cy', py(r));
  put(end);
  svg.append('text').attr('class', 'iz-peak').attr('x', rows.length > 1 ? w : px(end)).attr('text-anchor', rows.length > 1 ? 'end' : 'middle').attr('y', Math.max(12, py(end) - 9)).text(short(end.total));
  if (rows.length > 1) svg.append('text').attr('x', left).attr('y', h - 5).text(nice(rows[0].day));
  svg.append('text').attr('x', rows.length > 1 ? w : px(end)).attr('y', h - 5).attr('text-anchor', rows.length > 1 ? 'end' : 'middle').text(nice(end.day));
  const tip = d3.select(el).append('div').attr('class', 'iz-tip').style('visibility', 'hidden');
  svg.on('pointermove pointerdown', (ev) => {
    const r = rows[d3.leastIndex(rows, (r) => Math.abs(px(r) - d3.pointer(ev)[0]))];
    put(r); rule.attr('x1', px(r)).attr('x2', px(r)).style('visibility', 'visible');
    tip.text(`${nice(r.day)}: ${whole(r.total)} ${t('views')}, +${whole(r.views)} ${t('that day')}`).style('visibility', 'visible');
    const tw = tip.node().offsetWidth;
    tip.style('left', Math.max(0, Math.min(w - tw, px(r) - tw / 2)) + 'px');
  }).on('pointerleave', () => { put(end); rule.style('visibility', 'hidden'); tip.style('visibility', 'hidden'); });
});

function bars(name, src, col, unit, series, keep = () => true) {
  dash.draw(name, (el) => {
    el.replaceChildren();
    const s = dash.data(src);
    if (s.status !== 'ok') { el.textContent = s.status === 'error' ? t('These numbers didn’t load.') : '—'; return; }
    const ago = agoOf(series), start = firstOf(series);
    const rows = s.data.filter((r) => keep(r) && r.day >= start && r[col] !== null);
    if (!rows.length) { el.textContent = t('No data in this period yet.'); return; }
    // Begin at the first day with data, but always show at least a week up to today.
    const today = new Date(ago(0) + 'T00:00:00Z');
    // The last place is tomorrow, for the guess.
    const next = ago(-1), sum = dash.data('guess_sum').data.find((r) => r.series === series);
    const from = d3.min([new Date(d3.min(rows, (r) => r.day) + 'T00:00:00Z'), d3.utcDay.offset(today, -6)]);
    const days = d3.utcDay.range(from, d3.utcDay.offset(today, 2)).map((d) => d.toISOString().slice(0, 10));
    const value = new Map(rows.map((r) => [r.day, r[col]]));
    const w = el.clientWidth || 300, h = 130, top = 18, bottom = 20;
    const max = d3.max(rows, (r) => r[col]);
    const y = d3.scaleLinear([0, Math.max(max, sum.tomorrow) || 1], [h - bottom, top]).nice(3);
    const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${w} ${h}`).attr('width', w).attr('height', h).attr('role', 'img')
      .attr('aria-label', `${t(unit)} ${t('per day, highest')} ${short(max)}`);
    // The scale: about three round numbers on the left, whole ones only, with a faint line each.
    const ticks = y.ticks(3).filter(Number.isInteger);
    const scale = svg.append('g').selectAll('text').data(ticks).join('text').attr('y', (d) => y(d) + 4).attr('text-anchor', 'end').text(short);
    const left = Math.ceil(d3.max(scale.nodes(), (el) => el.getComputedTextLength() || 7 * el.textContent.length)) + 8;
    scale.attr('x', left - 8);
    svg.append('g').selectAll('line').data(ticks).join('line').attr('x1', left).attr('x2', w).attr('y1', y).attr('y2', y).style('stroke', (d) => d ? 'var(--color-border-line)' : 'var(--cds-chart-axis)');
    const x = d3.scaleBand(days, [left, w]).padding(0.2);
    const bw = Math.min(x.bandwidth(), 28), bx = (d) => x(d) + (x.bandwidth() - bw) / 2;
    const shown = days.filter((d) => value.get(d) > 0);
    const shape = (of) => (d) => {
      const at = Math.min(y(of(d)), h - bottom - 1), b = h - bottom, r = Math.min(4, bw / 2, b - at), l = bx(d);
      return `M${l},${b}V${at + r}Q${l},${at} ${l + r},${at}H${l + bw - r}Q${l + bw},${at} ${l + bw},${at + r}V${b}Z`;
    };
    if (sum.tomorrow > 0) svg.append('path').attr('class', 'iz-guess').attr('d', shape(() => sum.tomorrow)(next));
    const bar = svg.append('g').selectAll('path').data(shown).join('path').style('fill', dash.colors[0]).attr('d', shape((d) => value.get(d)));
    if (sum.average > 0) svg.append('line').attr('class', 'iz-avg').attr('x1', left).attr('x2', w).attr('y1', y(sum.average)).attr('y2', y(sum.average));
    const peak = shown.find((d) => value.get(d) === max);
    if (peak) {
      const label = svg.append('text').attr('class', 'iz-peak').attr('y', y(max) - 5).text(short(max));
      const tw = label.node().getComputedTextLength() || 7 * short(max).length;
      label.attr('x', Math.max(left, Math.min(w - tw, bx(peak) + bw / 2 - tw / 2)));
    }
    svg.append('text').attr('x', left).attr('y', h - 5).text(nice(days[0]));
    svg.append('text').attr('x', w).attr('y', h - 5).attr('text-anchor', 'end').text(nice(days.at(-1)));
    const tip = d3.select(el).append('div').attr('class', 'iz-tip').style('visibility', 'hidden');
    svg.on('pointermove pointerdown', (ev) => {
      const px = d3.pointer(ev)[0], d = days[Math.max(0, Math.min(days.length - 1, Math.floor((px - left) / ((w - left) / days.length))))];
      const v = value.get(d);
      const text = d === next && sum.tomorrow !== null ? `${t('guess')} ${whole(sum.tomorrow)} ${t(unit)}` : v === undefined ? t('no number') : `${whole(v)} ${t(unit)}`;
      tip.text(`${nice(d)}: ${text}`).style('visibility', 'visible');
      const tw = tip.node().offsetWidth;
      tip.style('left', Math.max(0, Math.min(w - tw, x(d) + x.bandwidth() / 2 - tw / 2)) + 'px');
      bar.style('opacity', (b) => b === d ? 1 : 0.5);
    }).on('pointerleave', () => { tip.style('visibility', 'hidden'); bar.style('opacity', 1); });
  });
}

const per10k = (n) => n === null ? '—' : n > 0 && n < 10 ? plain(n.toFixed(1)) : whole(Math.round(n));
for (const k of SERIES) {
  const put = (name, col, fmt) => dash.draw(name + ':' + k, (el) => {
    const s = dash.data('guess_sum'), v = s.status === 'ok' ? s.data.find((r) => r.series === k)[col] : null;
    el.textContent = v === null ? '—' : fmt(v);
  });
  put('avg', 'average', (n) => n < 10 ? plain(Math.round(n * 10) / 10) : short(Math.round(n)));
  put('next', 'tomorrow', short);
}
const orDash = (fmt) => (n) => n === null ? '—' : fmt(n);
const per100k = (n) => n > 0 && n < 0.1 ? `<${plain('0.1')}` : per10k(n);
figure('top3', 'hits', 'top3', orDash(percent));
figure('riser', 'hits', 'riser', orDash(video));
figure('rise', 'hits', 'rise', orDash((n) => '+' + short(n)));
figure('best_net', 'hits', 'network', orDash(String));
figure('best_rate', 'hits', 'followers_rate', per10k);
const rowsOf = (name, key, cols) => dash.draw(name, (el) => {
  const s = dash.data(name);
  el.replaceChildren(...(s.status === 'ok' ? s.data : []).map((r) => {
    const tr = document.createElement('tr');
    tr.dataset.key = r[key];
    tr.append(...cols.map(([k, fmt]) => { const td = document.createElement('td'); td.textContent = fmt(r[k]); return td; }));
    return tr;
  }));
});
rowsOf('best_time', 'time', [['time', t], ['typical', orDash((n) => short(Math.round(n)))], ['videos', String]]);
rowsOf('pull', 'network', [['network', String], ['visits_rate', per100k], ['taps_rate', per100k]]);
dash.draw('pull_days', (el) => {
  const s = dash.data('pull_days');
  el.replaceChildren(...(s.status === 'ok' ? s.data : []).map((r) => {
    const tr = document.createElement('tr'), first = document.createElement('td');
    first.textContent = nice(r.day);
    tr.append(first, ...NETS.map((n) => {
      const td = document.createElement('td');
      td.append(per100k(r[n]));
      if (r[n] !== null) {
        for (const text of [whole(r[n + '_taps']) + ' ' + t(r[n + '_taps'] === 1 ? 'tap' : 'taps'), r[n + '_early'] && t('early')].filter(Boolean)) {
          const small = document.createElement('small');
          small.textContent = text;
          td.append(small);
        }
      }
      return td;
    }));
    return tr;
  }));
});

// Download taps as a share of the visits.
const rateCell = (r) => { const td = document.createElement('td'); td.textContent = r.taps_share === null ? '—' : percent(r.taps_share); return td; };
dash.draw('by_country', (el) => {
  const s = dash.data('by_country');
  el.replaceChildren(...(s.status === 'ok' ? s.data : []).map((r) => {
    const tr = document.createElement('tr'), first = document.createElement('td');
    first.append(r.country);
    if (r.taps) {
      const split = document.createElement('small');
      split.append('iPhone ', shareEl('by_country', 'country', r, 'iphone_share', 'iz-in'), ' · Android ', shareEl('by_country', 'country', r, 'android_share', 'iz-in'));
      first.append(split);
    }
    tr.append(first, ...['visitors', 'taps'].map((k) => {
      const td = document.createElement('td');
      td.append(short(r[k]));
      if (k === 'visitors' && r.visitors_share !== null) td.append(shareEl('by_country', 'country', r, 'visitors_share'));
      if (r.code) td.append(changeEl('countries', `${r.code}.${k}`));
      return td;
    }), rateCell(r));
    return tr;
  }));
});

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
      td.append(changeEl('web', `from.${r.from}.${k}`));
      return td;
    }), rateCell(r));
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
        make('span', '', make('b', '', video(r.name)), make('span', 'iz-s iz-block', r.about)),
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
  const net = Math.round((dash.data('money').data[0].netto || 0) * 100), big = document.querySelector('#k-netto .iz-huge');
  big.classList.toggle('iz-up', net > 0);
  big.classList.toggle('iz-down', net < 0);
  show('#money-missing', dash.data('money').data[0].missing > 0);
  // Links from before 25 December 2026 have no countries.
  const lands = dash.data('countries').data, somewhere = dash.data('by_country').data.length > 0;
  show('#web-countries', lands);
  show('#land-table', somewhere);
  show('#land-empty', !somewhere);
  show('#time-thin', dash.data('best_time').data.some((r) => r.videos < 5));
  show('#videos-empty', !dash.data('videos').data.length);
  const app = dash.data('app_total').data[0];
  const empty = ['accounts', 'deleted', 'players', 'matches', 'friend_games', 'feedback'].every((k) => !app[k]);
  show('#app-empty', empty);
  show('#app-body', !empty);
});

// Tabs: only the open one is shown. A chart is drawn as wide as its place, so everything is drawn again when a tab opens.
const tabs = [...document.querySelectorAll('.iz [role=tab]')];
const open = (tab) => {
  for (const el of tabs) {
    const on = el === tab;
    el.setAttribute('aria-selected', String(on));
    el.tabIndex = on ? 0 : -1;
    document.getElementById(el.getAttribute('aria-controls')).hidden = !on;
  }
};
for (const tab of tabs) {
  const go = (to) => { open(to); dash.setParams({}); };
  tab.addEventListener('click', () => go(tab));
  tab.addEventListener('keydown', (e) => {
    const step = {ArrowRight: 1, ArrowLeft: -1}[e.key], shown = tabs.filter((el) => !el.hidden);
    if (!step) return;
    const to = shown[(shown.indexOf(tab) + step + shown.length) % shown.length];
    to.focus();
    go(to);
  });
}
/** Shows the numbers of a link. One without money has no money tab, and the website part is crossed out unless the link says that it is on. */
export function begin(numbers) {
  document.getElementById('tab-money').hidden = !numbers.earned;
  for (const id of ['website', 'tab-website']) document.getElementById(id).classList.toggle('iz-off', numbers.website_on !== true);
  open(tabs.find((el) => !el.hidden));
  start(numbers);
}
