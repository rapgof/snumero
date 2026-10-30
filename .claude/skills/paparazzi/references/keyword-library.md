# Библиотека ключевых слов (Часть 2–3 гайда Paparazzi Core)

Выбирай 3–5 фраз из нужной категории под конкретную сцену — не вставляй всё разом, получится каша.

## 1. Кожа и тело

**Текстура кожи:** visible pores, skin texture, skin with visible pores and fine lines, realistic skin texture with pores, detailed skin texture, slightly oily skin, natural skin sheen

**Несовершенства (в меру):** minor skin imperfections, freckles, moles, birthmarks, subtle acne scars, uneven skin tone, bags under eyes, tired eyes, 5 o'clock shadow, stubble

**Фраза-запрет (в негатив):** no perfect skin, no plastic skin, no airbrushed skin, no CGI skin, no doll-like skin

**Пропорции тела:** natural body proportions, realistic body proportions, slightly asymmetrical body, soft body, natural body fat, realistic weight distribution, subtle muscle definition

**Позы и динамика:** unposed, candid pose, mid-action pose, awkward pose, casual pose, relaxed pose, body language shows confidence not performance

## 2. Камера и оптика

**Широкоугольник (день / вспышка крупным планом):** wide-angle lens (28mm), 35mm prime lens, subtle lens distortion, slight perspective distortion, enhanced sense of depth, immersive environment

**Телеобъектив (ночь / слежка на расстоянии):** telephoto lens 300–600mm, compressed perspective, surveillance-like observational distance 20–40 meters, low oblique viewpoint, subject never looks into the lens

**Эффекты съёмки:** handheld camera shake, motion blur on hands, shallow depth of field, selective focus, uneven focus, high-ISO noise, grainy texture, JPEG artifacts, chromatic aberration

## 3. Окружение — где роскошь встречает грязь

Контраст дорогого и захламлённого создаёт ощущение "это реально". Идеальный порядок выдаёт постановку.

**Поверхности:** worn leather, scratched metal, stained fabric, dusty surfaces, fingerprints on glass, smudges, water stains, condensation, patina, signs of wear and tear, lived-in look

**Частицы в воздухе:** visible dust particles in the air, dust motes caught in flash, cigarette smoke, haze, mist, exhaust fumes, steam, breath visible in cold air, falling snowflakes, rain droplets, fog

**Беспорядок:** casually thrown items, clutter, disarray, piles of random objects, scattered belongings, overflowing ashtrays, empty bottles, discarded clothing

Примеры подбора под сцену: ночь в машине → breath visible in cold air, condensation, high-ISO noise. День в квартире → dust motes, fingerprints on glass, lived-in look.

## 4. Негативный промпт

**Базовый (всегда):**
```
beautiful, perfect skin, photoshoot, studio lighting, clean, symmetrical, happy, smiling,
cartoon, 3D render, CGI, plastic, doll, anime, perfect makeup, professional model
```

**Добавка для дневных сцен:**
```
flash photography, on-camera flash, dark background, night scene, studio strobe, HDR,
oversaturated, stock photo, travel brochure, postcard colors, perfect blue sky
```

Логика: основной промпт добавляет реализм (поры, зерно, дефекты), негативный — вычитает всё, что делает картинку "нейросетевой".

---

# Четыре сценария дневного света

Дневной свет — не одно состояние, а минимум четыре принципиально разных. Выбирай осознанно, не пиши абстрактное "daylight".

### Сценарий 1 — Золотой час
Час после рассвета / перед закатом. Низкое солнце, длинные мягкие тени, тёплый оттенок. Самый выигрышный свет для лиц — кожа выглядит живой без ретуши. Хорош для контровой съёмки (светящийся контур волос).
```
golden hour light, low warm sun, long soft shadows, warm rim light on hair, backlit subject,
sun flare in the corner of frame, hazy golden glow
```

### Сценарий 2 — Жёсткое полуденное солнце
Солнце в зените. Резкие короткие тени, пересветы на коже, глубокий контраст. Самый "документальный" и неудобный свет — ощущение случайного кадра, не постановки. Хорошо для уличных сцен.
```
harsh midday sun, direct overhead sunlight, short hard shadows, blown-out highlights on skin,
squinting eyes, high contrast daylight, deep shadow under the eyes and nose
```

**Вариант для интерьера** — то же жёсткое солнце через окна: полосы направленных теней от оконных рам на полу и мебели, яркий блик на лбу/скулах/переносице, чистый пересвет на светлых поверхностях, но в самих тенях — холодный синеватый подтон (как отражение от неба).
```
hard-edged window light, directional shadows from window frames on floor and furniture,
bright sheen on forehead and cheekbones, blown-out highlights on light surfaces,
cold blue cast in shadows
```

### Сценарий 3 — Пасмурный день
Облачность как гигантский софтбокс. Теней почти нет, свет ровный, цвета приглушённые. Меланхоличное, "скандинавское" настроение. Требует внимания к цвету — иначе кадр плоский и скучный.
```
overcast daylight, diffused soft light, no harsh shadows, flat even lighting,
muted desaturated colors, grey sky, damp cold atmosphere
```

### Сценарий 4 — Оконный свет в помещении
Направленный, но мягкий. Одна сторона лица освещена, другая уходит в тень с плавным градиентом. Лучший вариант для дневного кадра с камерной, интимной атмосферой.
```
natural window light, soft directional daylight from the side, gentle falloff into shadow,
light gradient across the face, indoor daylight, curtains diffusing the light
```

---

# Что меняется между ночью и днём — слой за слоем

Слои 2, 3, 4, 9, 10 (субъекты, сцена, гардероб, требования к коже, настроение) идентичны днём и ночью. Меняются только слои 1, 5, 6, 7, 8.

| Слой | Ночь / вспышка | День / естественный свет |
|---|---|---|
| 1. Тон | Ночное фото в стиле папарацци, утёкший архив | Дневной документальный кадр, уличная фотография, семейный архив |
| 5. Камера | Шум высокого ISO, смаз, артефакты вспышки | Низкое ISO, чище картинка, но остаётся смаз/неровный фокус, блики в объективе |
| 6. Свет | Жёсткая накамерная вспышка, фон в темноте | Один из 4 дневных сценариев; фон проработан и виден |
| 7. Атмосфера | Пыль в луче вспышки, конденсат, дым | Пыль в солнечных лучах, тепловая дымка, блики на стекле |
| 8. Цвет | Грязный грейдинг, раздавленные тени (crushed blacks), зелень и синь | Выцветшая плёнка, приподнятые тени (lifted blacks, milky shadows), тёплые/холодные тона по сценарию |

**Ключевое отличие в цвете:** ночью реализм создают "раздавленные" тени (crushed blacks). Днём работает обратный приём — lifted blacks, milky shadows: тени остаются серыми, как на настоящей плёнке, а не уходят в чёрный. Смешение этих двух логик в одном промпте даёт неестественный, "перекрученный" кадр.

## Цветокоррекция для дня (во избежание "стоковой" картинки)

- **Выцветшая плёнка:** faded film look, lifted blacks, milky shadows, slightly washed out colors, Kodak Portra color palette
- **Летний тёплый:** warm sun-bleached tones, golden cast, slightly overexposed highlights, nostalgic summer film
- **Холодный пасмурный:** cool desaturated palette, blue-grey cast, muted greens, flat contrast
- **Общее для всех дневных сцен:** subtle film grain, halation around bright areas, slight vignetting, imperfect white balance

## Композиция (день и ночь)

Ориентир — язык fashion-editorial (GQ/Vogue): графично, слегка дерзко, намеренно несовершенно. Избегай центрированного "инстаграмного" портрета — ищи нестандартный ракурс, лёгкую асимметрию, ощущение случайно пойманного кадра. Не центрируй лицо, не выравнивай горизонт "под линейку" (наклон 3–8° — норма для этого стиля), не бойся срезать кадр по фигуре.

## Чек-лист дневного кадра (дополнительно к общему чек-листу)

- Выбран конкретный сценарий света, а не абстрактное "daylight"
- Тени идут в одну сторону и соответствуют выбранному источнику
- Из промпта убраны все упоминания вспышки и тёмного фона
- Тени приподняты (lifted blacks), а не провалены в чёрный
- Фон проработан и виден — днём он не уходит в темноту
- Добавлено зерно и лёгкая неидеальность баланса белого
