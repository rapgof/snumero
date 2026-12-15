// Минималистичный дашборд «Тишина»: живые часы, дата, погода, время MSK/DXB/MIA и окна лимитов Claude (5 ч и неделя) с цветом по проценту.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const draw = (d, w, h, paint) => Path({ d, width: w, height: h, ...paint });
const line = (color, lineWidth = 2) => ({ stroke: color, lineWidth, lineCap: "round" });
const onGrid = s => s.match(/[A-Z][^A-Z]*/g).map(c => [c[0], ...(c.slice(1).match(/[\d.]+/g) || []).map((v, i) => (c[0] === "A" && i > 2 ? +v : v / 20))]);   // a line on a grid of 20 x 20
const SKY_GLYPHS = { low: "M5 17.4C3.3 17.4 2 16.1 2 14.4C2 12.9 3.1 11.6 4.6 11.4C5.3 9.6 7 8.4 9 8.4C11.4 8.4 13.3 10.1 13.7 12.4C14.9 12.7 15.8 13.7 15.8 14.9C15.8 16.3 14.7 17.4 13.3 17.4Z", mid: "M5.6 15.6C3.7 15.6 2.2 14.1 2.2 12.2C2.2 10.5 3.5 9 5.2 8.8C6 6.4 7.9 4.6 10.2 4.6C12.9 4.6 15.1 6.8 15.5 9.6C16.9 9.9 17.8 11.2 17.8 12.6C17.8 14.3 16.6 15.6 15 15.6Z", high: "M5.6 12.4C3.7 12.4 2.2 10.9 2.2 9C2.2 7.3 3.5 5.8 5.2 5.6C6 3.6 7.9 2.2 10.2 2.2C12.9 2.2 15.1 4.2 15.5 6.8C16.9 7.1 17.8 8.2 17.8 9.6C17.8 11.2 16.6 12.4 15 12.4Z",
  sun: "M9.4 6.8C9.9 5.2 11.4 4.2 13 4.2C15.1 4.2 16.8 5.9 16.8 8C16.8 9.1 16.3 10.1 15.6 10.8C15.3 10.7 15.1 10.6 14.9 10.6C14 8.4 11.9 6.9 9.4 6.8Z", rays: "M13 1L13 2.2M17.9 3.1L17.1 3.9M20 8L18.8 8M8.1 3.1L8.9 3.9", moon: "M10.4 6.9C10.5 4.6 11.9 2.7 13.9 2C13.5 4.9 15.6 7.6 18.6 7.7C18.1 9.3 16.9 10.5 15.4 11C15.2 10.9 15.1 10.8 14.9 10.7C14.1 8.7 12.4 7.3 10.4 6.9Z",
  rain: "M6.4 14.6L5.4 17.8M10.4 14.6L9.4 17.8M14.4 14.6L13.4 17.8", drizzle: "M6 14.8L5.7 15.8M10 16.6L9.7 17.6M14 14.8L13.7 15.8", snow: "M6 15.2L6 15.3M10 15.2L10 15.3M14 15.2L14 15.3M8 17.8L8 17.9M12 17.8L12 17.9", fog: "M4 14.9L14 14.9M6 17.6L16 17.6", storm: "M10.8 13.2L7.6 16.6L9.8 16.6L9 19.4L12.6 15.6L10.2 15.6Z" };
const skyGlyph = (kind, font, cloud, sun, wet = cloud, night = false) => { const s = font * 1.2, fill = (k, c) => draw(onGrid(SKY_GLYPHS[k]), s, s, { fill: c }), rule = (k, c, w = 13) => draw(onGrid(SKY_GLYPHS[k]), s, s, line(c, s / w));
  return kind === "clear" ? Icon(night ? "moon" : "sun", { style: "fill", font, color: sun, label: kind }) : ZStack({ width: s, height: s, label: kind }, kind === "partly" ? [fill("low", cloud), fill(night ? "moon" : "sun", sun), night ? null : rule("rays", sun, 16)] : kind === "cloud" ? fill("mid", cloud) : [fill("high", cloud), kind === "storm" ? fill(kind, sun) : rule(kind, kind === "rain" || kind === "drizzle" ? wet : cloud, kind === "snow" ? 11 : 13)]); };
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };

// Постоянные
const CITIES = [["MSK", "Europe/Moscow"], ["DXB", "Asia/Dubai"], ["MIA", "America/New_York"]];
const H = 3600000, SESSION = 5 * H, WEEK = 7 * 24 * H, LOC = "ru-RU";
const GROUND = "#373737", INK = "#F2F2F2", GRAY = "#F2F2F2B3", MUTED = "#F2F2F294", ACCENT = "#FF9384", SUN = "#FFD15C";
// Цвет полоски по доле окна: до 50% зелёный, 50–75% жёлтый, больше 75% красный.
const GREEN = "#5FD38A", YELLOW = "#FFD15C", RED = "#FF6B5E";
const levelOf = p => (p > 0.75 ? RED : p >= 0.5 ? YELLOW : GREEN);

const white = c => (c >= 71 && c <= 77) || c === 85 || c === 86;
const kindOf = c => (c === 0 ? "clear" : c <= 2 ? "partly" : c === 3 ? "cloud" : c <= 48 ? "fog" : c <= 57 ? "drizzle" : white(c) ? "snow" : c >= 95 ? "storm" : "rain");
const word = c => (c === 0 ? "Ясно" : c === 1 ? "Почти ясно" : c === 2 ? "Облачно" : c === 3 ? "Пасмурно" : c <= 48 ? "Туман" : c <= 57 ? "Морось" : c <= 67 ? "Дождь" : c <= 77 ? "Снег" : c <= 82 ? "Ливень" : c <= 86 ? "Снегопад" : "Гроза");
const sky = (w, size) => skyGlyph(w ? kindOf(w.code) : "cloud", size, INK, SUN, "#9AD8FF", w ? !w.day : false);
const deg = v => Math.round(v) + "°";

// Время в зоне: секунды от полуночи и разница с моей зоной в мс.
const secsOf = (now, zone) => { const p = {}; for (const { type, value } of formatOf("en-GB", { timeZone: zone, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(new Date(now))) p[type] = +value; return p.hour * 3600 + p.minute * 60 + p.second; };
const midnightOf = (now, zone) => now - (now % 1000) - secsOf(now, zone) * 1000;
const diffOf = (now, zone, here) => { let d = Math.round((secsOf(now, zone) - secsOf(now, here)) / 900) * 900; if (d > 14 * 3600) d -= 86400; if (d < -12 * 3600) d += 86400; return d * 1000; };
const hm = (ms, zone) => formatOf(LOC, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: zone }).format(new Date(ms));
const dayHm = (ms, zone) => formatOf(LOC, { weekday: "short", timeZone: zone }).format(new Date(ms)) + " " + hm(ms, zone);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

// Окна лимитов
const sessionOf = (s, now) => (s.start && now < s.start + SESSION ? { from: s.start, to: s.start + SESSION } : null);
const weekOf = (s, now) => { if (!s.week) return null; const to = s.week + Math.max(1, Math.ceil((now - s.week) / WEEK)) * WEEK; return { from: to - WEEK, to: now >= to ? to + WEEK : to }; };
const shareOf = (win, now) => (win ? Math.min(1, Math.max(0, (now - win.from) / (win.to - win.from))) : 0);

widget = {
  layout: 2,
  initialState: { w: null, start: null, week: null },
  refreshMinutes: 30,
  async load(ctx) {
    let here;
    try { here = await location.current({ maxAge: 1800 }); } catch (e) { if (!ctx.state.w) throw e; ctx.state.w = null; return; }
    const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=" + here.latitude.toFixed(2) + "&longitude=" + here.longitude.toFixed(2)
      + "&current=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min&forecast_days=1&timezone=auto&timeformat=unixtime&temperature_unit=celsius");
    if (!r.ok) throw new Error("HTTP " + r.status + " for weather: " + (await r.text()).slice(0, 200));
    const d = await r.json(), u = c => c;   // всегда °C
    ctx.state.w = { temp: u(d.current.temperature_2m), code: d.current.weather_code, day: d.current.is_day === 1, hi: u(d.daily.temperature_2m_max[0]), lo: u(d.daily.temperature_2m_min[0]) };
  },
  actions: {
    async startSession(ctx) { ctx.state.start = ctx.now; },   // окно сессии начинается сейчас
    async markWeek(ctx) { ctx.state.week = ctx.now; },        // недельный лимит сбросился сейчас
    async refresh(ctx) { await widget.load(ctx); },
  },
  leftOut: { small: ["markWeek", "refresh"], medium: ["refresh"] },
  timeline(ctx) {
    // Картинки: в полночь, раз в час, на 50% и 75% каждого окна (смена цвета) и в момент сброса.
    const now = ctx.now, mid = midnightOf(now, ctx.timeZone), at = [mid + 24 * H + 1000, mid + 48 * H + 1000];
    for (let i = 1; i <= 4; i++) at.push(Math.floor(now / H) * H + i * H + 1000);
    for (const win of [sessionOf(ctx.state, now), weekOf(ctx.state, now)]) if (win) for (const k of [0.5, 0.75, 1]) at.push(Math.ceil(win.from + k * (win.to - win.from)) + 1000);
    return [...new Set(at)].filter(t => t > now && t < now + 3 * 24 * H).sort((a, b) => a - b).map(t => ({ at: t, state: {} }));
  },
  relevantNow(ctx) { const s = sessionOf(ctx.state, ctx.now); return !!s && s.to - ctx.now < 30 * 60000; },
  render(ctx) {
    const f = ctx.family, now = ctx.now, zone = ctx.timeZone, w = ctx.state.w, s = sessionOf(ctx.state, now), wk = weekOf(ctx.state, now);
    const t = (v, font, weight = "regular", o = {}) => Text(String(v), { font, weight, color: INK, lineLimit: 1, ...o });
    const g = (v, font = 13, o = {}) => t(v, font, "regular", { color: GRAY, ...o });
    const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
    const root = { containerBackground: { linear: [GROUND, GROUND] }, tint: ACCENT, color: INK, lineGap: 3, padding: 4, ...FULL };
    const weekday = cap(formatOf(LOC, { weekday: "long", timeZone: zone }).format(new Date(now)));
    const date = formatOf(LOC, { day: "numeric", month: "long", timeZone: zone }).format(new Date(now));
    // Часы рисует сама iOS (живой текст времени). Города — то же время, сдвинутое на разницу зон.
    const clock = (font, o = {}) => Text({ date: now, style: "time" }, { font, weight: "regular", color: INK, lineLimit: 1, minScale: 0.6, accentable: true, ...o });
    const cityTime = (z, font) => Text({ date: now + diffOf(now, z, zone), style: "time" }, { font, color: INK, lineLimit: 1, fixedSize: true });
    const city = ([c, z], font) => HStack({ spacing: 6, fixedSize: true }, g(c, font, { color: MUTED, fixedSize: true }), cityTime(z, font));
    const unit = "C";
    const temp = (font, weight = "semibold") => HStack({ spacing: 6, fixedSize: true }, sky(w, font), t(w ? deg(w.temp) + unit : "—", font, weight));
    const pct = win => Math.round(shareOf(win, now) * 100) + "%";
    const bar = win => Progress({ value: shareOf(win, now), total: 1, tint: levelOf(shareOf(win, now)), height: 4 });

    if (f === "small") {
      return VStack({ ...root, align: "leading", spacing: 0 },
        t(cap(formatOf(LOC, { weekday: "short", day: "numeric", month: "short", timeZone: zone }).format(new Date(now))), 15, "semibold", { color: ACCENT, ...LEFT }),
        clock(34, { ...LEFT }),
        HStack({ spacing: 6, ...LEFT }, temp(13, "regular")),
        Spacer({ minLength: 4 }),
        Button({ action: "startSession" }, VStack({ align: "leading", spacing: 4, height: 36, ...LEFT },
          HStack({ spacing: 6, ...LEFT }, g("Сессия"), t(s ? pct(s) : "начать", 13, "semibold", { color: s ? levelOf(shareOf(s, now)) : ACCENT })), bar(s))));
    }

    if (f === "medium") {
      const half = (label, value, win, action) => Button({ action }, VStack({ align: "leading", spacing: 4, height: 32, ...LEFT },
        HStack({ spacing: 6, ...LEFT }, g(label), t(value, 13, "semibold", { color: win ? levelOf(shareOf(win, now)) : ACCENT })), bar(win)));
      return VStack({ ...root, align: "leading", spacing: 2 },
        HStack({ spacing: 8, ...LEFT }, t(weekday + ", " + date, 15, "semibold", { color: ACCENT, maxWidth: "infinity", frameAlign: "leading" }), temp(15)),
        clock(28, { ...LEFT }),
        HStack({ spacing: 0, ...LEFT }, CITIES.map((c, i) => HStack({ maxWidth: "infinity", frameAlign: i === 0 ? "leading" : i === 2 ? "trailing" : "center" }, city(c, 13)))),
        Spacer({ minLength: 6 }),
        HStack({ spacing: 16, ...LEFT },
          half("Сессия", s ? pct(s) : "начать", s, "startSession"),
          half("Неделя", wk ? pct(wk) : "отметить", wk, "markWeek")));
    }

    // large и extraLarge: как макет «Тишина»
    const xl = f === "extraLarge";
    const header = HStack({ align: "top", ...LEFT },
      VStack({ align: "leading", spacing: 6 }, t(weekday, 20, "semibold", { color: ACCENT }), g(date, 15)),
      Spacer({ minLength: 8 }),
      VStack({ align: "trailing", spacing: 6 }, temp(20), g(w ? word(w.code) + " · " + deg(w.hi) + " / " + deg(w.lo) : "Погода загружается", 15)));
    const cityRow = HStack({ spacing: 0, ...LEFT }, CITIES.map((c, i) => HStack({ maxWidth: "infinity", frameAlign: i === 0 ? "leading" : i === 2 ? "trailing" : "center" }, city(c, 15))));
    const limit = (title, value, sub, win, action) => Button({ action }, VStack({ align: "leading", spacing: 6, ...LEFT },
      HStack({ spacing: 8, ...LEFT }, t(title, 15, "semibold"), Spacer({ minLength: 0 }), value), bar(win), g(sub, 13)));
    const sVal = s ? Text({ date: s.to, style: "timer" }, { font: 15, weight: "semibold", color: levelOf(shareOf(s, now)), monospacedDigit: true, fixedSize: true, textAlign: "trailing" }) : t("начать", 15, "semibold", { color: ACCENT });
    const left = ms => { const h = Math.max(0, Math.floor(ms / H)); return Math.floor(h / 24) + " дн " + (h % 24) + " ч"; };
    const wVal = wk ? t(left(wk.to - now), 15, "semibold", { color: levelOf(shareOf(wk, now)) }) : t("отметить сброс", 15, "semibold", { color: ACCENT });
    return VStack({ ...root, align: "leading", spacing: 0 },
      header, Spacer({ minLength: 8 }),
      clock(xl ? 96 : 64, { ...LEFT }),
      cityRow, Spacer({ minLength: 16 }),
      limit("Сессия · 5 ч", sVal, s ? "сброс в " + hm(s.to, zone) : "окно не начато", s, "startSession"), Spacer({ minLength: 14 }),
      limit("Неделя", wVal, wk ? "сброс " + dayHm(wk.to, zone) : "время сброса не отмечено", wk, "markWeek"),
      xl ? Spacer({ minLength: 0 }) : null);
  },
  lockScreen: {
    circular: ctx => { const s = sessionOf(ctx.state, ctx.now); return Gauge({ value: shareOf(s, ctx.now), min: 0, max: 1, label: "Сессия", valueLabel: s ? hm(s.to, ctx.timeZone) : "—", style: "circularCapacity" }); },
    rectangular: ctx => { const s = sessionOf(ctx.state, ctx.now), wk = weekOf(ctx.state, ctx.now);
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text("Лимиты Claude", { font: 15, weight: "semibold", lineLimit: 1 }),
        Text(s ? "Сессия до " + hm(s.to, ctx.timeZone) : "Сессия не начата", { font: 15, lineLimit: 1, minScale: 0.6 }),
        Text(wk ? "Неделя: " + dayHm(wk.to, ctx.timeZone) : "Неделя: —", { font: 15, lineLimit: 1, minScale: 0.6, color: "secondary" })); },
    inline: ctx => { const s = sessionOf(ctx.state, ctx.now); return Text(s ? "Сессия до " + hm(s.to, ctx.timeZone) : "Сессия не начата", { lineLimit: 1 }); },
  },
  control: ctx => { const s = sessionOf(ctx.state, ctx.now); return { title: "Новая сессия", value: s ? "До " + hm(s.to, ctx.timeZone) : "Не начата", icon: "timer", action: "startSession" }; },
};
