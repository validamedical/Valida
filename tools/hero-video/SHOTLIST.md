# Hero video shot list

Twelve 5-second shots make a 60-second video. Each shot is one full-frame photo with a small title over it. Titles come from the org-profile. Save each image in `tools/hero-video/images/` with the file name shown, then render:

```sh
node tools/hero-video/render.mjs --scene scene-full.html
```

A shot whose image is missing is skipped, so you can render at any point.

## Image requirements

- Landscape 16:9, at least 1920×1080. 2560×1440 or larger is better, because the video zooms in slowly.
- Keep the lower-left quarter fairly calm. The title sits there.
- No visible text, logos, brand names or readable screens. Blank screens or soft abstract waveforms are fine.
- Use photos you have the right to publish. Real Valida photos are best, once they exist.

## Shared style (add to every prompt)

> Photorealistic, high-end healthcare photography. Bright modern clinic or home in Kenya, white walls, soft blue accents in navy and sky blue, gentle natural daylight, clean and calm, shallow depth of field, 16:9. No text, no logos, no brand names, screens blank.

People are optional. Where a prompt includes people, show Kenyan clinicians and patients, as in `public/hero-care-showcase.png`.

## Shots

| # | Title | File name | Prompt |
|---|---|---|---|
| 1 | Pulmonary rehabilitation | `shot-01-pulmonary-rehabilitation.jpg` | **Done**: uses `public/hero-care-showcase.png`. |
| 2 | Airway clearance | `shot-02-airway-clearance.jpg` | A respiratory physiotherapist demonstrating a small handheld breathing device to a seated adult patient beside a window, the patient's caregiver watching. |
| 3 | Breathing pattern retraining | `shot-03-breathing-retraining.jpg` | A calm treatment room. An adult sits upright on a treatment couch with one hand on the chest and one on the stomach, practising slow breathing, eyes relaxed. Soft morning light. |
| 4 | Sleep assessment | `shot-04-sleep-assessment.jpg` | A tidy bedroom at dusk with warm bedside lamp light. On the bedside table: a small home sleep-study recorder with a nasal cannula and finger sensor neatly coiled. Bed made, no people. |
| 5 | CPAP and bilevel setup | `shot-05-cpap-bilevel-setup.jpg` | Close-up on a clean white table: a compact CPAP machine with humidifier, a nasal mask and tubing, and a clinician's hands adjusting the mask headgear. |
| 6 | Home oxygen equipment | `shot-06-home-oxygen.jpg` | A bright, modern living room. A white oxygen concentrator on wheels beside an armchair, with clear tubing and a nasal cannula resting on the armrest. No people. |
| 7 | Cough-assist support | `shot-07-cough-assist.jpg` | A home bedroom set up for care. A mechanical cough-assist device with a face mask on a bedside trolley, and a caregiver's hands holding the mask. |
| 8 | Point-of-care blood gas testing | `shot-08-blood-gas-testing.jpg` | A clinic bench with a compact point-of-care blood gas analyser, a sealed sample cartridge and gloved hands. Clinical, crisp, blue-white light. |
| 9 | Respiratory monitoring | `shot-09-respiratory-monitoring.jpg` | Macro shot: a fingertip pulse oximeter on an adult's finger, resting on a light blue blanket, with a peak flow meter beside it. |
| 10 | Inhalation devices | `shot-10-inhalation-devices.jpg` | A neat flat lay on a white surface: a mesh nebuliser, an inhaler spacer with a child-size mask, and a peak flow meter, with soft shadows. |
| 11 | Home care equipment | `shot-11-home-care-equipment.jpg` | **Done**: crop of the showcase photo (bed, walking frame, electrotherapy unit). It is soft at full screen; replace it with a sharper image when you can. |
| 12 | Professional training | `shot-12-professional-training.jpg` | A small workshop of nurses and physiotherapists around a table with a non-invasive ventilation machine and mask, one trainer demonstrating. Bright training room. |

To change titles, order or camera moves, edit the `SHOTS` list at the top of `scene-full.html`.
