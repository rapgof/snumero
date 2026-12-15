// Минималистичный дашборд: живые часы, дата, погода, разница с городами, облачные задачи Claude и окна лимитов (5 ч и неделя).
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
// Статусы задач: цвет, слово и форма значка (на тонированном экране цвета нет — остаётся форма и слово).
const STATUS = { wait: { color: "#FF6B5E", word: "ждёт вас", icon: "warning-circle" }, work: { color: "#FFD15C", word: "в работе", icon: "circle-notch" }, done: { color: "#5FD38A", word: "готово", icon: "check-circle" } };
const ORDER = { wait: 0, work: 1, done: 2 };

const white = c => (c >= 71 && c <= 77) || c === 85 || c === 86;
const kindOf = c => (c === 0 ? "clear" : c <= 2 ? "partly" : c === 3 ? "cloud" : c <= 48 ? "fog" : c <= 57 ? "drizzle" : white(c) ? "snow" : c >= 95 ? "storm" : "rain");
const word = c => (c === 0 ? "Ясно" : c === 1 ? "Почти ясно" : c === 2 ? "Облачно" : c === 3 ? "Пасмурно" : c <= 48 ? "Туман" : c <= 57 ? "Морось" : c <= 67 ? "Дождь" : c <= 77 ? "Снег" : c <= 82 ? "Ливень" : c <= 86 ? "Снегопад" : "Гроза");
const sky = (w, size) => skyGlyph(w ? kindOf(w.code) : "cloud", size, INK, SUN, "#9AD8FF", w ? !w.day : false);
const deg = v => Math.round(v) + "°";

// Время в зоне и сдвиг в часах относительно своей зоны.
const secsOf = (now, zone) => { const p = {}; for (const { type, value } of formatOf("en-GB", { timeZone: zone, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(new Date(now))) p[type] = +value; return p.hour * 3600 + p.minute * 60 + p.second; };
const midnightOf = (now, zone) => now - (now % 1000) - secsOf(now, zone) * 1000;
const shift = (now, zone, here) => { let d = Math.round((secsOf(now, zone) - secsOf(now, here)) / 1800) / 2; if (d > 14) d -= 24; if (d < -12) d += 24; return (d > 0 ? "+" : d < 0 ? "−" : "±") + Math.abs(d); };
const hm = (ms, zone) => formatOf(LOC, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: zone }).format(new Date(ms));
const dayHm = (ms, zone) => formatOf(LOC, { weekday: "short", timeZone: zone }).format(new Date(ms)) + " " + hm(ms, zone);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

// Окна лимитов
const sessionOf = (s, now) => (s.start && now < s.start + SESSION ? { from: s.start, to: s.start + SESSION } : null);
const weekOf = (s, now) => { if (!s.week) return null; const to = s.week + Math.max(1, Math.ceil((now - s.week) / WEEK)) * WEEK; return { from: to - WEEK, to: now >= to ? to + WEEK : to }; };

// Задачи из data.json: сначала те, что ждут вас, потом в работе, потом готовые; не больше 2.
const tasksOf = d => (d && Array.isArray(d.tasks) ? d.tasks : [])
  .filter(x => x && typeof x.title === "string" && STATUS[x.status])
  .map(x => ({ title: x.title.slice(0, 80), status: x.status, at: Date.parse(x.at) || 0, url: typeof x.url === "string" && /^https:\/\/claude\.ai\//.test(x.url) ? x.url : "" }))
  .sort((a, b) => ORDER[a.status] - ORDER[b.status] || b.at - a.at).slice(0, 2);

widget = {
  layout: 2,
  initialState: { w: null, start: null, week: null, tasks: [], pick: {} },
  refreshMinutes: 30,
  async load(ctx) {
    ctx.state.tasks = tasksOf(storage.get("data", null));
    let here;
    try { here = await location.current({ maxAge: 1800 }); } catch (e) { if (!ctx.state.w) throw e; ctx.state.w = null; return; }
    const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=" + here.latitude.toFixed(2) + "&longitude=" + here.longitude.toFixed(2)
      + "&current=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min&forecast_days=1&timezone=auto&timeformat=unixtime&temperature_unit=celsius");
    if (!r.ok) throw new Error("HTTP " + r.status + " for weather: " + (await r.text()).slice(0, 200));
    const d = await r.json(), u = c => (ctx.units.temperature === "fahrenheit" ? c * 9 / 5 + 32 : c);
    ctx.state.w = { temp: u(d.current.temperature_2m), code: d.current.weather_code, day: d.current.is_day === 1, hi: u(d.daily.temperature_2m_max[0]), lo: u(d.daily.temperature_2m_min[0]) };
  },
  actions: {
    async startSession(ctx) { if (!sessionOf(ctx.state, ctx.now)) ctx.state.start = ctx.now; },
    async endSession(ctx) { ctx.state.start = null; },
    async markWeek(ctx) { ctx.state.week = ctx.now; },
    async refresh(ctx) { await widget.load(ctx); },
    async nextTask(ctx) { const p = ctx.state.pick || {}; ctx.state.pick = { ...p, [ctx.family]: ((p[ctx.family] || 0) + 1) % 2 }; },   // маленькие размеры листают 2 задачи по нажатию
  },
  leftOut: { small: ["markWeek", "endSession", "refresh"], medium: ["markWeek", "endSession", "refresh"], large: ["nextTask"], extraLarge: ["nextTask"] },
  timeline(ctx) {
    // Часы живые сами; картинки нужны в полночь, в момент сброса и раз в час (полоски окон).
    const now = ctx.now, mid = midnightOf(now, ctx.timeZone), at = [mid + 24 * H + 1000, mid + 48 * H + 1000];
    for (let i = 1; i <= 4; i++) at.push(Math.floor(now / H) * H + i * H + 1000);
    const s = sessionOf(ctx.state, now), wk = weekOf(ctx.state, now);
    if (s) at.push(s.to + 1000);
    if (wk) at.push(wk.to + 1000);
    return [...new Set(at)].filter(t => t > now).sort((a, b) => a - b).map(t => ({ at: t, state: {} }));
  },
  relevantNow(ctx) { const s = sessionOf(ctx.state, ctx.now); return (ctx.state.tasks || []).some(x => x.status === "wait") || (!!s && s.to - ctx.now < 30 * 60000); },
  render(ctx) {
    const f = ctx.family, now = ctx.now, zone = ctx.timeZone, w = ctx.state.w, s = sessionOf(ctx.state, now), wk = weekOf(ctx.state, now), tasks = ctx.state.tasks || [];
    const t = (v, font, weight = "regular", o = {}) => Text(String(v), { font, weight, color: INK, lineLimit: 1, ...o });
    const g = (v, font = 13, o = {}) => t(v, font, "regular", { color: GRAY, ...o });
    const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
    const root = { containerBackground: { linear: [GROUND, GROUND] }, tint: ACCENT, color: INK, lineGap: 3, padding: 4, ...FULL };
    const weekday = cap(formatOf(LOC, { weekday: "long", timeZone: zone }).format(new Date(now)));
    const date = formatOf(LOC, { day: "numeric", month: "long", timeZone: zone }).format(new Date(now));
    const clock = (font, o = {}) => Text({ date: now, style: "time" }, { font, weight: "regular", color: INK, lineLimit: 1, minScale: 0.6, accentable: true, ...o });
    const unit = ctx.units.temperature === "fahrenheit" ? "F" : "C";
    const temp = (font, weight = "semibold") => HStack({ spacing: 6, fixedSize: true }, sky(w, font), t(w ? deg(w.temp) + unit : "—", font, weight));
    const bar = win => Progress({ value: win ? Math.min(now - win.from, win.to - win.from) : 0, total: win ? win.to - win.from : 1, tint: ACCENT, height: 4 });
    const quiet = (label, action, o = {}) => Button({ action }, t(label, 13, "semibold", { height: 32, padding: { horizontal: 12 }, border: { color: TRACK, width: 1 }, cornerRadius: 10, ...o }));
    // Строка задачи: значок статуса, название, слово статуса. Нажатие открывает сессию.
    const taskRow = (x, font, withWord = true) => { const st = STATUS[x.status]; return HStack({ spacing: 8, height: 24, ...LEFT },
      Icon(st.icon, { font: 17, style: "fill", color: st.color, label: st.word }),
      t(x.title, font, x.status === "done" ? "regular" : "semibold", { color: x.status === "done" ? GRAY : INK, maxWidth: "infinity", frameAlign: "leading" }),
      withWord ? t(st.word, font, "regular", { color: st.color, fixedSize: true }) : null); };
    const noTasks = font => HStack({ spacing: 8, height: 24, ...LEFT }, Icon("circle", { font: 17, color: MUTED, label: "Нет задач" }), g("Задач в облаке нет", font, { color: MUTED }));

    const shown = tasks.length ? tasks[((ctx.state.pick || {})[f] || 0) % tasks.length] : null;
    if (f === "small") {
      const top = shown, st = top && STATUS[top.status];
      return VStack({ ...root, align: "leading", spacing: 0 },
        t(cap(formatOf(LOC, { weekday: "short", day: "numeric", month: "short", timeZone: zone }).format(new Date(now))), 15, "semibold", { color: ACCENT, ...LEFT }),
        clock(34, { ...LEFT }),
        top ? null : HStack({ spacing: 6, ...LEFT }, temp(13, "regular")),
        Spacer({ minLength: 4 }),
        top ? Button({ action: "nextTask" }, VStack({ align: "leading", spacing: 2, ...LEFT },
          HStack({ spacing: 6 }, Icon(st.icon, { font: 17, style: "fill", color: st.color, label: st.word }), t(st.word, 13, "semibold", { color: st.color })),
          t(top.title, 13, "regular", { lineLimit: 2, ...LEFT }))) : Button({ action: s ? "endSession" : "startSession" }, VStack({ align: "leading", spacing: 0, height: 34, ...LEFT },
          g("Сессия · 5 ч"), t(s ? "сброс " + hm(s.to, zone) : "Начать", 15, "semibold", { color: ACCENT }))));
    }

    if (f === "medium") {
      const half = (label, value, win) => VStack({ align: "leading", spacing: 4, height: 32, ...LEFT },
        HStack({ spacing: 6, ...LEFT }, g(label), t(value, 13, "semibold", { color: win ? INK : ACCENT })), bar(win));
      return VStack({ ...root, align: "leading", spacing: 2 },
        HStack({ spacing: 8, ...LEFT }, t(weekday + ", " + date, 15, "semibold", { color: ACCENT, maxWidth: "infinity", frameAlign: "leading" }), temp(15)),
        HStack({ align: "center", spacing: 8, ...LEFT }, clock(28, { width: 110, frameAlign: "leading" }), Spacer({ minLength: 0 }),
          HStack({ spacing: 8, fixedSize: true, layoutPriority: 1 }, CITIES.map(([c, z]) => HStack({ spacing: 4 }, g(c, 13, { color: MUTED }), t(shift(now, z, zone), 13, "regular"))))),
        tasks.length ? Button({ action: "nextTask" }, HStack({ height: 32, ...LEFT }, taskRow(shown, 13))) : HStack({ height: 32, ...LEFT }, noTasks(13)),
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
    const cityRow = HStack({ spacing: 0, ...LEFT }, CITIES.map(([c, z], i) => HStack({ spacing: 6, maxWidth: "infinity", frameAlign: i === 0 ? "leading" : i === 2 ? "trailing" : "center" },
      g(c, 15, { color: MUTED }), t(shift(now, z, zone) + " ч", 15, "regular", { fixedSize: true }))));
    const taskHead = HStack({ height: 32, ...LEFT }, t("Задачи в облаке", 15, "semibold", { maxWidth: "infinity", frameAlign: "leading" }),
      Button({ action: "refresh" }, Icon("arrow-clockwise", { font: 17, color: GRAY, width: 32, height: 32, frameAlign: "trailing", label: "Обновить" })));
    const taskBlock = VStack({ align: "leading", spacing: 4, ...LEFT }, taskHead, tasks.length ? tasks.map(x => taskRow(x, 15, false)) : noTasks(15), tasks.length === 1 ? Spacer({ height: 24 }) : null, !tasks.length ? Spacer({ height: 24 }) : null);
    const limit = (title, value, win, btn) => HStack({ align: "center", spacing: 12, ...LEFT },
      VStack({ align: "leading", spacing: 6, maxWidth: "infinity" }, HStack({ spacing: 8, ...LEFT }, t(title, 15, "semibold"), Spacer({ minLength: 0 }), value), bar(win)), btn);
    const session = limit("Сессия", s ? t("до " + hm(s.to, zone), 13, "semibold", { color: ACCENT, fixedSize: true }) : g("не начата", 13), s,
      s ? quiet("Сброс", "endSession", { width: 104 }) : quiet("Начать", "startSession", { width: 104, color: GROUND, background: ACCENT }));
    const weekly = limit("Неделя", g(wk ? "сброс " + dayHm(wk.to, zone) : "не отмечена", 13, { fixedSize: true }), wk, quiet("Сброшено", "markWeek", { width: 104 }));
    return VStack({ ...root, align: "leading", spacing: 0 },
      header, Spacer({ minLength: 6 }),
      clock(xl ? 64 : 48, { ...LEFT }),
      cityRow, Spacer({ minLength: 12 }),
      taskBlock, Spacer({ minLength: 12 }),
      session, Spacer({ minLength: 12 }), weekly);
  },
  lockScreen: {
    circular: ctx => { const s = sessionOf(ctx.state, ctx.now); return Gauge({ value: s ? s.to - ctx.now : 0, min: 0, max: SESSION, label: "Сессия", valueLabel: s ? hm(s.to, ctx.timeZone) : "—", style: "circularCapacity" }); },
    rectangular: ctx => { const s = sessionOf(ctx.state, ctx.now), x = (ctx.state.tasks || [])[0];
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text(x ? STATUS[x.status].word : "Задач нет", { font: 15, weight: "semibold", lineLimit: 1 }),
        Text(x ? x.title : "в облаке", { font: 15, lineLimit: 1, minScale: 0.6 }),
        Text(s ? "Сессия до " + hm(s.to, ctx.timeZone) : "Сессия не начата", { font: 15, lineLimit: 1, minScale: 0.6, color: "secondary" })); },
    inline: ctx => { const s = sessionOf(ctx.state, ctx.now); return Text(s ? "Сессия до " + hm(s.to, ctx.timeZone) : "Сессия не начата", { lineLimit: 1 }); },
  },
  control: ctx => { const s = sessionOf(ctx.state, ctx.now); return s ? { title: "Сессия идёт", value: "До " + hm(s.to, ctx.timeZone), icon: "timer", action: "startSession" } : { title: "Начать сессию", value: "Не начата", icon: "play", action: "startSession" }; },
};
