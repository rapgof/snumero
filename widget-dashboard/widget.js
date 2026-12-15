// Минималистичный дашборд: живые часы, дата, погода, мировое время и окна лимитов Claude (5 ч и неделя).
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
const GROUND = "#373737", INK = "#F2F2F2", GRAY = "#F2F2F2B3", MUTED = "#F2F2F294", ACCENT = "#FF9384", TRACK = "#F2F2F22E", SUN = "#FFD15C";

const white = c => (c >= 71 && c <= 77) || c === 85 || c === 86;
const kindOf = c => (c === 0 ? "clear" : c <= 2 ? "partly" : c === 3 ? "cloud" : c <= 48 ? "fog" : c <= 57 ? "drizzle" : white(c) ? "snow" : c >= 95 ? "storm" : "rain");
const word = c => (c === 0 ? "Ясно" : c === 1 ? "Почти ясно" : c === 2 ? "Облачно" : c === 3 ? "Пасмурно" : c <= 48 ? "Туман" : c <= 57 ? "Морось" : c <= 67 ? "Дождь" : c <= 77 ? "Снег" : c <= 82 ? "Ливень" : c <= 86 ? "Снегопад" : "Гроза");
const sky = (w, size) => skyGlyph(w ? kindOf(w.code) : "cloud", size, INK, SUN, "#9AD8FF", w ? !w.day : false);
const deg = v => Math.round(v) + "°";

// Время в зоне: полночь этой зоны (для живого таймера) и сдвиг в часах.
const secsOf = (now, zone) => { const p = {}; for (const { type, value } of formatOf("en-GB", { timeZone: zone, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(new Date(now))) p[type] = +value; return p.hour * 3600 + p.minute * 60 + p.second; };
const midnightOf = (now, zone) => now - (now % 1000) - secsOf(now, zone) * 1000;
const shift = (now, zone, here) => { let d = Math.round((secsOf(now, zone) - secsOf(now, here)) / 1800) / 2; if (d > 14) d -= 24; if (d < -12) d += 24; return (d > 0 ? "+" : d < 0 ? "−" : "±") + Math.abs(d); };
const hm = (ms, zone, h12 = false) => formatOf(h12 ? "en-US" : LOC, h12 ? { hour: "numeric", minute: "2-digit", hour12: true, timeZone: zone } : { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: zone }).format(new Date(ms));
const dayHm = (ms, zone) => formatOf(LOC, { weekday: "short", timeZone: zone }).format(new Date(ms)) + " " + hm(ms, zone);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

// Окна лимитов
const sessionOf = (s, now) => (s.start && now < s.start + SESSION ? { from: s.start, to: s.start + SESSION } : null);
const weekOf = (s, now) => { if (!s.week) return null; const to = s.week + Math.max(1, Math.ceil((now - s.week) / WEEK)) * WEEK; return { from: to - WEEK, to: now >= to ? to + WEEK : to }; };

widget = {
  layout: 2,
  initialState: { w: null, start: null, week: null },
  refreshMinutes: 30,
  async load(ctx) {
    let here;
    try { here = await location.current({ maxAge: 1800 }); } catch (e) { if (!ctx.state.w) throw e; ctx.state.w = null; return; }
    const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=" + here.latitude.toFixed(2) + "&longitude=" + here.longitude.toFixed(2)
      + "&current=temperature_2m,weather_code,is_day&hourly=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min,sunrise,sunset"
      + "&forecast_days=2&timezone=auto&timeformat=unixtime&temperature_unit=celsius");
    if (!r.ok) throw new Error("HTTP " + r.status + " for weather: " + (await r.text()).slice(0, 200));
    const d = await r.json(), u = c => (ctx.units.temperature === "fahrenheit" ? c * 9 / 5 + 32 : c);
    ctx.state.w = { temp: u(d.current.temperature_2m), code: d.current.weather_code, day: d.current.is_day === 1,
      hi: u(d.daily.temperature_2m_max[0]), lo: u(d.daily.temperature_2m_min[0]), rise: d.daily.sunrise[0] * 1000, set: d.daily.sunset[0] * 1000,
      hours: d.hourly.time.map((t, i) => ({ at: t * 1000, temp: u(d.hourly.temperature_2m[i]), code: d.hourly.weather_code[i], day: d.hourly.is_day[i] === 1 })).filter(h => h.at > ctx.now - H).slice(0, 8) };
  },
  actions: {
    async startSession(ctx) { if (!sessionOf(ctx.state, ctx.now)) ctx.state.start = ctx.now; },
    async endSession(ctx) { ctx.state.start = null; },
    async markWeek(ctx) { ctx.state.week = ctx.now; },
    async refresh(ctx) { await widget.load(ctx); },
  },
  leftOut: { small: ["markWeek", "endSession", "refresh"], medium: ["markWeek", "endSession"] },
  timeline(ctx) {
    // Часы без секунд: по картинке на каждую минуту следующего часа, плюс моменты сброса.
    // Часы живые сами; картинки нужны в полночь, в момент сброса и раз в час (полоски окон).
    const now = ctx.now, mid = midnightOf(now, ctx.timeZone), at = [mid + 24 * H + 1000, mid + 48 * H + 1000];
    for (let i = 1; i <= 4; i++) at.push(Math.floor(now / H) * H + i * H + 1000);
    const s = sessionOf(ctx.state, now), wk = weekOf(ctx.state, now);
    if (s) at.push(s.to + 1000);
    if (wk) at.push(wk.to + 1000);
    return [...new Set(at)].filter(t => t > now).sort((a, b) => a - b).map(t => ({ at: t, state: {} }));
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
    const h12 = ctx.units.hours === 12, time = z => hm(now, z, h12);
    const clock = (font, o = {}) => Text({ date: now, style: "time" }, { font, weight: "regular", color: INK, lineLimit: 1, minScale: 0.6, accentable: true, ...o });
    const off = z => shift(now, z, zone) + " ч";
    const temp = (font, weight = "semibold") => HStack({ spacing: 6, fixedSize: true }, sky(w, font), t(w ? deg(w.temp) + (ctx.units.temperature === "fahrenheit" ? "F" : "C") : "—", font, weight, { monospacedDigit: true }));
    const bar = win => Progress({ value: win ? Math.min(now - win.from, win.to - win.from) : 0, total: win ? win.to - win.from : 1, tint: ACCENT, height: 4 });
    const quiet = (label, action, o = {}) => Button({ action }, t(label, 13, "semibold", { height: 32, padding: { horizontal: 12 }, border: { color: TRACK, width: 1 }, cornerRadius: 10, ...o }));

    if (f === "small") {
      const short = formatOf(LOC, { day: "numeric", month: "short", timeZone: zone }).format(new Date(now));
      return VStack({ ...root, align: "leading", spacing: 0 },
        t(weekday, 15, "semibold", { color: ACCENT, ...LEFT }),
        clock(34, { ...LEFT }),
        HStack({ spacing: 6, ...LEFT }, g(short, 13), temp(13, "regular")),
        Spacer({ minLength: 4 }),
        Button({ action: s ? "endSession" : "startSession" }, VStack({ align: "leading", spacing: 0, height: 34, ...LEFT },
          g("Сессия · 5 ч"),
          t(s ? "сброс " + hm(s.to, zone) : "Начать", 15, "semibold", { color: ACCENT, monospacedDigit: true }))));
    }

    const cities = CITIES;
    if (f === "medium") {
      const half = (label, value, win) => VStack({ align: "leading", spacing: 4, height: 32, ...LEFT },
        HStack({ spacing: 6, ...LEFT }, g(label), t(value, 13, "semibold", { color: win ? INK : ACCENT })), bar(win));
      return VStack({ ...root, align: "leading", spacing: 2 },
        t(weekday + ", " + date, 15, "semibold", { color: ACCENT, ...LEFT }),
        HStack({ align: "center", spacing: 12, ...LEFT }, clock(28, { width: 150, frameAlign: "leading" }), Spacer({ minLength: 0 }), temp(20)),
        HStack({ spacing: 0, ...LEFT }, cities.map(([c, z], i) => HStack({ spacing: 4, maxWidth: "infinity", frameAlign: i === 0 ? "leading" : i === 2 ? "trailing" : "center" }, g(c, 15, { color: MUTED }), t(off(z), 15, "regular", { fixedSize: true })))),
        Spacer({ minLength: 8 }),
        HStack({ spacing: 16, ...LEFT },
          Button({ action: s ? "endSession" : "startSession" }, half("Сессия", s ? "до " + hm(s.to, zone) : "начать", s)),
          half("Неделя", wk ? dayHm(wk.to, zone) : "—", wk)));
    }

    // large и extraLarge
    const xl = f === "extraLarge";
    const header = HStack({ align: "top", ...LEFT },
      VStack({ align: "leading", spacing: 6 }, t(weekday, 20, "semibold", { color: ACCENT }), g(date, 15)),
      Spacer({ minLength: 8 }),
      VStack({ align: "trailing", spacing: 6 }, temp(20), g(w ? word(w.code) + " · " + deg(w.hi) + " / " + deg(w.lo) : "Погода загружается", 15)));
    const cityRow = HStack({ spacing: 0, ...LEFT }, cities.map(([c, z], i) => VStack({ align: i === 0 ? "leading" : i === 2 ? "trailing" : "center", spacing: 2, maxWidth: "infinity", frameAlign: i === 0 ? "leading" : i === 2 ? "trailing" : "center" },
      g(c, 13, { color: MUTED }), t(off(z), 15, "regular", { fixedSize: true }))));
    const limit = (title, value, sub, win, btn) => HStack({ align: "center", spacing: 12, ...LEFT },
      VStack({ align: "leading", spacing: 4, maxWidth: "infinity" },
        HStack({ spacing: 8, ...LEFT }, t(title, 15, "semibold"), Spacer({ minLength: 0 }), value),
        bar(win), g(sub, 13)),
      btn);
    const sValue = s ? Text({ date: s.to, style: "timer" }, { font: 15, weight: "semibold", color: ACCENT, monospacedDigit: true, fixedSize: true }) : t("—", 15, "semibold", { color: MUTED });
    const session = limit("Сессия · 5 ч", sValue, s ? "сброс в " + hm(s.to, zone) : "не начата", s,
      s ? quiet("Сброс", "endSession", { width: 104 }) : quiet("Начать", "startSession", { width: 104, color: GROUND, background: ACCENT }));
    const wValue = wk ? Text({ date: wk.to, style: "relative" }, { font: 15, weight: "semibold", color: INK, fixedSize: true }) : t("—", 15, "semibold", { color: MUTED });
    const weekly = limit("Неделя", wValue, wk ? "сброс " + dayHm(wk.to, zone) : "время сброса не отмечено", wk, quiet("Сброшено", "markWeek", { width: 104 }));
    const hours = w && xl ? HStack({ spacing: 0, ...LEFT }, w.hours.filter(h => h.at > now).slice(0, 6).map((h, i) => VStack({ spacing: 4, maxWidth: "infinity" },
      g(hm(h.at, zone), 13, { color: MUTED, monospacedDigit: true }), ZStack({ height: 21 }, skyGlyph(kindOf(h.code), 17, INK, SUN, "#9AD8FF", !h.day)), t(deg(h.temp), 15, "semibold", { monospacedDigit: true })))) : null;
    const sunLine = w && xl ? HStack({ spacing: 16, ...LEFT }, HStack({ spacing: 6 }, Icon("sun-horizon", { font: 17, color: SUN, label: "Восход" }), g("восход " + hm(w.rise, zone), 15)), HStack({ spacing: 6 }, Icon("moon", { font: 17, color: GRAY, label: "Закат" }), g("закат " + hm(w.set, zone), 15))) : null;
    return VStack({ ...root, align: "leading", spacing: 0 },
      header, Spacer({ minLength: 8 }),
      clock(48, { ...LEFT }), Spacer({ minLength: 8 }),
      cityRow, Spacer({ minLength: 16 }),
      xl ? VStack({ spacing: 16, ...LEFT }, hours, sunLine) : null, xl ? Spacer({ minLength: 16 }) : null,
      session, Spacer({ minLength: 12 }), weekly);
  },
  lockScreen: {
    circular: ctx => { const s = sessionOf(ctx.state, ctx.now); return Gauge({ value: s ? s.to - ctx.now : 0, min: 0, max: SESSION, label: "Сессия", valueLabel: s ? hm(s.to, ctx.timeZone).slice(0, 5) : "—", style: "circularCapacity" }); },
    rectangular: ctx => { const s = sessionOf(ctx.state, ctx.now), wk = weekOf(ctx.state, ctx.now);
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text("Лимиты Claude", { font: 15, weight: "semibold", lineLimit: 1 }),
        Text(s ? "Сессия: сброс " + hm(s.to, ctx.timeZone) : "Сессия не начата", { font: 15, lineLimit: 1, minScale: 0.6 }),
        Text(wk ? "Неделя: " + dayHm(wk.to, ctx.timeZone) : "Неделя: —", { font: 15, lineLimit: 1, minScale: 0.6, color: "secondary" })); },
    inline: ctx => { const s = sessionOf(ctx.state, ctx.now); return Text(s ? "Сессия до " + hm(s.to, ctx.timeZone) : "Сессия не начата", { lineLimit: 1 }); },
  },
  control: ctx => { const s = sessionOf(ctx.state, ctx.now); return s ? { title: "Сессия идёт", value: "До " + hm(s.to, ctx.timeZone), icon: "timer", action: "startSession" } : { title: "Начать сессию", value: "Не начата", icon: "play", action: "startSession" }; },
};
