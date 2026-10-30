# Анатомия идеального промпта + эталонный пример

## Формат каждого слоя (из гайда)

1. **Общая команда и эстетика** — [Качество], [Стиль], [Тип изображения], [Эстетика/сравнение]
   Пример: "Hyperrealistic, raw, nocturnal photograph in paparazzi style, documentary aesthetic, accidental luxury, as if extracted from a leaked private archive."
   Ключевые слова: hyperrealistic, raw, candid, documentary, photojournalism, paparazzi style, leaked photo, private archive, authentic, unedited.

2. **Субъекты и действия** — Subjects: [Кто], [в каком состоянии], [что делают]

3. **Сцена и нарратив** — Scene & Narrative: [Локация], [детали обстановки], [ощущение места]

4. **Гардероб и аксессуары** — Wardrobe & Details: [Основная одежда], [акцентные бренды/фактуры], [хаотичные аксессуары]

5. **Камера и оптика** — Camera & Optics: [Объектив], [способ съёмки], [дефекты кадра]

6. **Свет** — Lighting: [Источник света], [его эффект], [что происходит с фоном]

7. **Атмосфера и фактуры** — Atmosphere & Texture: [Частицы в воздухе], [состояние поверхностей], [мелкий хаос]

8. **Цветокоррекция** — Color Grading: [Общая схема], [тона], [артефакты]

9. **Реализм и запреты** — Realism & Post-Processing: [Требования к коже], [запрещённые элементы]

10. **Настроение** — Overall Mood: [3–4 ключевых прилагательных], [финальное сравнение]

## Шаблон блока референсов

```
USE ATTACHED IMAGE (@imgN) AS THE EXACT REFERENCE FOR: [лицо / объект / одежда / поза / локация].
Identical [facial features / texture / shape], do not alter, do not stylise.
```

## Шаблон блока IDENTITY PRESERVATION (обязателен при фиксации лиц)

```
IDENTITY PRESERVATION (HIGHEST PRIORITY):
- [Subject name/description] must look exactly like [reference @imgN / their real-life appearance] –
identical facial features, bone structure, eyes, nose, lips, skin tone, hair, and overall look.
Do not alter, stylise, or interpret any faces. This instruction overrides all others.
```

## Шаблон блока "продолжение серии" (второй кадр той же сцены)

```
USE ATTACHED IMAGE (@img1) AS REFERENCE FOR: identical location, identical wardrobe,
identical face and body proportions of the subject. This new image is a continuation
of the same sequence, now showing: [что именно меняется в новом кадре — действие, ракурс, оптика, эмоция].
```

---

## Эталонный полный пример (ночь, вспышка на расстоянии — из гайда, для калибровки плотности и стиля письма)

Это дословный worked-example из гайда (сцена: премьера в кинотеатре, трое персонажей). Используй его НЕ как источник конкретного сюжета/персонажей, а как образец того, насколько подробно и плотно должен быть написан каждый блок — по объёму и структуре ориентируйся на этот уровень детализации, когда собираешь промпт под новый запрос пользователя.

```
USE ATTACHED IMAGES AS REFERENCES:
- @img1 – use the attached image of [location] as the exact reference for the location:
[specific elements of the environment]. [Subjects] are standing directly in this location,
facing the camera, with [background element] as the immediate backdrop behind them.
- @img2 – use the attached image of [subject]'s outfit as the exact reference for clothing,
hairstyle, and overall appearance. Must be dressed identically to this reference.
- @img3 – use the attached image of [subject]'s face as the exact reference for facial features,
hair, and overall look.

This is a candid editorial photograph. The visual language combines long-lens observational
photography with high-end fashion editorial photography. Think contemporary GQ / Vogue editorial
framing: sophisticated, graphic, slightly arrogant, intentionally imperfect. The image must never
feel like a conventional centered portrait or a clean commercial campaign. Composition is reactive
and asymmetrical, but visually intentional.

IDENTITY PRESERVATION (HIGHEST PRIORITY):
- [Subject] must look exactly like [reference] – identical facial features, bone structure, eyes,
nose, lips, skin tone, hair, and overall look. Do not alter, stylise, or interpret any faces.
This instruction overrides all others.

SCENE:
[Detailed location description — architecture, lighting conditions present in the space, mood of
the place, what's in the background and how it dominates the frame].

POSE & ACTION – OBSERVATIONAL, UNPOSED MOMENT:
[Subject A] [specific pose/expression/body language, described physically not emotionally — e.g.
"forced, awkward, strained smile... tense body language, one hand raised"].
[Subject B] [specific pose/expression].
[Interaction between subjects, described as physical action].

CAMERA PERSPECTIVE AND OPTICS – LONG-LENS EDITORIAL:
Shot with a long telephoto lens (300–600mm equivalent), compressed perspective, flattened space.
Camera positioned at a distance of 20–40 meters, observing with a surveillance-like quality. Low,
oblique viewpoint, not at eye level. Horizon tilted by about 5–8 degrees. Composition asymmetrical
and reactive: subjects pushed to the edge, partially cropped. Subjects never look directly into
the lens.

FOCUS: Extremely shallow depth of field, narrow band of critical focus. Subtle handheld camera
shake: micro-motion blur at edges, impression of a frame caught a fraction of a second too late.

LIGHTING: Single hard source – harsh [stage/street/flash] lighting, no diffusion, no fill, no
flash [or: with on-camera flash if night close-up]. Shadows hard, falling almost straight down.
Highlights clip on bright surfaces. No warm tones [if cold grading intended].

COLOUR AND TEXTURE: Cold, bleached, high-UV palette. White balance cold and slightly blue.
Midtones compressed and washed out. Skin retains full physical texture – pores, sweat,
imperfections – no smoothing. Grain minimal, chromatic aberration on high-contrast edges, mild
optical vignetting, compression artifacts from a heavy crop.

MOOD AND NARRATIVE: [3-4 adjectives] – [description of the emotional/narrative tension in the
scene]. The tone is cold, quiet, and confident – restrained absurdity [or appropriate mood].

POST-PROCESSING: No retouch, no smoothing, no shadow/highlight recovery, no warming, no grade.
Surfaces keep their real state. No HDR, no glow, no sharpening halos, no orange-and-teal.
Technical imperfections are preserved – missed focus, extreme crop, slight shake.

OUTPUT: Photorealistic. 16:9 widescreen. Maximum resolution. Shot on a full-frame camera with a
300–600mm telephoto lens. Editorial long-lens observational style. No render – real photograph
quality. Use @img1, @img2, @img3 as the definitive references. No text, no watermarks, no borders.
```

### Чему учит этот пример
- Послойная сборка через референсы: каждый @img-тег прописан отдельным блоком — модель не додумывает детали.
- Identity preservation идёт с приоритетом "выше всех остальных инструкций".
- Камера: длиннофокусный телеобъектив, низкая точка, наклон горизонта, асимметричный кроп с обрезкой фигур — язык fashion-разворотов.
- Свет и цвет: один жёсткий источник без заливки, согласованный грейдинг, явный список запретов в финале (no HDR / no glow / no orange-and-teal).
- Для крупного плана / второго кадра серии: референсом становится первый сгенерированный кадр, оптика меняется (теле → широкий угол с ручной вспышкой), эмоции каждого персонажа прописаны физиологически (расширенные зрачки, поры, пот), а не абстрактным "дорисуй динамику".
