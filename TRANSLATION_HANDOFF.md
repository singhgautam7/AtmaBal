# Atma Bal translations: where they stand

Updated 26 December 2026. The translation work is finished. What is left needs people.

## Done

- 12 languages, all 21 files each, in `apps/web/locales/<code>/`: `hi` `bn` `mr` `te` `ta` `gu` `kn` `ml` `pa` `or` `as` `ur`.
- Every line in the 11 languages other than Hindi was compared with the English by a second AI pass. In Hindi, nearly every line was; some very short labels had automatic checks only.
- The crime page changed in English the same day. It was translated again, and only its main lines had a second look.
- The check below gave 0 errors and nothing out of date in all 12 languages.
- All 12 are switched on in `languages.json` since 26 December 2026, by the owner. `"reviewed"` is `false` in every file, so each page says a computer translated it. Nothing is committed.

## Left for people

1. A native speaker reads each language. Start with `_review.md` in its folder: unsure words, then the legal, medical and safety lines, then long labels.
2. A lawyer checks the `legal` files and a doctor checks the `medical` files.
3. Look at each language on a real phone. All 62 pages were measured in all 13 languages at 360x780 in a simulated phone, and the problems found were fixed. Dark mode and about 40 screens reached by tapping were checked the same way. Other widths were not. In Urdu the crime chart runs from right to left, with 2020 on the right. An Urdu reader should confirm that reads naturally.
4. The owner sets `reviewed`. The notice on a page goes away once all its files are reviewed.

## When the English changes

Translate the new or changed lines, run the check, then stamp the language from `apps/web`: `bun scripts/i18n-check.ts --stamp <code>`. `_source.json` in each folder is that stamp.

`bun run i18n:check` covers all 12, since all are in `languages.json`. This older command does the same:

```bash
bun -e 'import fs from "node:fs"; import os from "node:os"; import path from "node:path"; const { check } = await import(process.cwd() + "/scripts/i18n-check.ts"); const t = fs.mkdtempSync(path.join(os.tmpdir(), "i18n-")); fs.cpSync("locales", t, { recursive: true }); const codes = ["en","hi","bn","mr","te","ta","gu","kn","ml","pa","or","as","ur"]; fs.writeFileSync(path.join(t, "languages.json"), JSON.stringify(codes.map((code) => ({ code, ready: true })))); const { errors } = check(t); const stamp = errors.filter((e) => e.includes("English changed")); console.log(errors.filter((e) => !stamp.includes(e)).join("\n")); console.log("real errors:", errors.length - stamp.length, "| not stamped:", stamp.length);'
```

## v3 labels

New short words: picture labels, "Add to your phone" and slow loading. A language without them stays valid (a warning, never English on a translated page).

List what a language is missing, from `apps/web`: `bun scripts/i18n-check.ts --labels <code>`. All paths are in `apps/web/locales/<code>/`:

- `labels` objects beside `items` in guide files, `stepLabels` beside `steps` in `tools.json` and `official.json`
- `common.json`: `guide.playAgain`, `close`, `install.*`, `slow.*`
- `rights.json`: `guides.fir-refused.now.large`
- `official.json`: `shared.under18Label`

Rules: labels are 2 to 5 words, with no change of meaning. Translate all labels of one list or none of them. Keep every `{placeholder}`. In `official.json` and `install.*`, button names in quotes stay in English, as the site or phone shows them. "Add to your phone" appears only when `close` and every `install` line are there.

Then run `bun run i18n:check` and `bun scripts/i18n-check.ts --stamp <code>`.

New keys in English since v2, 177 in all (`a.{x,y}` means `a.x` and `a.y`):

- `body.json` (9): `guides.hpv.sections.before.labels.{eat,wait,tell}` `guides.low-cost-pads.sections.find.labels.{app,map,ask}` `guides.see-doctor.sections.happens.labels.{ask,exam,stop}`
- `calm.json` (11): `guides.sleep.now.labels.{sleepy,phone,room,breathe}` `guides.after-fright.now.labels.{safe,breathe,person,choice}` `guides.overwhelmed.now.labels.{breathe,one,say}`
- `common.json` (21): `guide.playAgain` `close` `install.{row,warning,button,done,inApp,copy,iphone,android,share,toHome,add,menu,chromeAdd,confirm,samsungMenu,samsungAdd,samsungHome,firefoxAdd}` `slow.still`
- `helping.json` (2): `guides.main.now.labels.{call,self}`
- `official.json` (26): `shared.under18Label` `sites.cybercrime.stepLabels.{open,read,register,fill,save,track}` `sites.stopncii.stepLabels.{open,agree,choose,save,check}` `sites.takeitdown.stepLabels.{open,answer,choose,after}` `sites.shebox.stepLabels.{banner,start,fill,otp,save}` `sites.ncw.stepLabels.{open,you,other,picture,save}`
- `periods.json` (28): `first.parentGuide.labels.{talk,pads,say}` `guides.first.now.labels.{pad,tell,date}` `guides.clean.now.labels.{hands,change,wipe,wash}` `guides.irregular.now.labels.{write,gaps,show}` `guides.before.now.labels.{sleep,move,note}` `guides.active.now.labels.{start,change,water}` `guides.pain.now.labels.{heat,bath,rub,move,rest}` `guides.noPad.now.labels.{use,outside,ask,change}`
- `photos.json` (25): `guides.hub.sections.kids.labels.{noCopy,tell,words}` `guides.shared.now.labels.{proof,app,block,police}` `guides.shared.sections.kids.labels.{noCopy,tell,words}` `guides.threat.now.labels.{pay,send,keep,block,tell}` `guides.threat.sections.kids.labels.{noCopy,tell,words}` `guides.fake.now.labels.{proof,app,block,police}` `guides.fake.sections.kids.labels.{noCopy,tell,words}`
- `rights.json` (5): `guides.fir-refused.now.labels.say` `guides.fir-refused.now.large` `guides.fir-refused.sections.refused.labels.{sp,magistrate,help}`
- `tools.json` (14): `how.fir.stepLabels.{tell,woman,read,copy}` `how.exam.stepLabels.{go,consent,samples,early,support}` `how.osc.stepLabels.{walk,listen,choose,shelter,cost}`
- `travel.json` (7): `guides.main.now.labels.{call,people,rail}` `guides.main.sections.before.labels.{tell,battery,paper,offline}`
- `under18.json` (12): `guides.hub.now.labels.{safe,talk,adult}` `guides.someone-hurt-me.now.labels.{safe,call,tell,police}` `guides.online.now.labels.{send,meet,save,tell,danger}`
- `work.json` (17): `guides.harassment.sections.where.labels.{internal,local,home,shebox}` `guides.harassment.sections.how.labels.{write,time,extend,inquiry,settle}` `guides.periodLeave.sections.karnataka.labels.{who,where,much,certificate,govt}` `guides.periodLeave.sections.ask.labels.{hr,labour,aid}`

## Rules for any later change

You may write only inside `apps/web/locales/<code>/` for the 12 languages above. Do not change code, English files, data files, config, `glossary.json` or `languages.json`. Do not commit or push. Read only `locales/` and this file. If a language already has good translations, leave them alone.

1. Translate values, never keys. Keep the JSON structure, order and nesting.
2. Keep exactly: `{placeholders}`, ICU syntax such as `{count, plural, one {...} other {...}}` (translate only the words inside the branches), tags, URLs and numbers. Use the plural forms the language needs. Do not use a straight apostrophe, because it is an ICU escape character. Do not use en or em dashes.
3. Never type a helpline number, year, money amount, law section number or web address that the English does not have. They arrive through placeholders.
4. Follow `glossary.json`. Keep in their familiar form: Atma Bal, FIR, Zero FIR, WhatsApp, Google Maps, Tele-MANAS, SHe-Box, StopNCII, PCOS, PMOS, HPV and all helpline numbers.
5. `official.json`: keep the official site's button names exactly in English, followed by the translation in brackets, for example "Register a Complaint" (शिकायत दर्ज करें). She has to find that exact button. The `links.*` labels are our own links, so those are in the target language only.
6. Write the way people speak, as a kind older sister would. Use simple words, not textbook or Sanskritised ones. Always use the respectful "you".
7. Never blame, shame or pity. Avoid words that suggest lost honour. Never use a word that makes serious assault sound like teasing. In Hindi, never "इज़्ज़त लुटना" or "छेड़छाड़". Prefer "यौन हिंसा" and "यौन उत्पीड़न".
8. Write for a woman reader where grammar needs a gender. Use neutral phrasing when it reads naturally.
9. Do not add, remove, soften or explain anything. "May" stays "may". "Can" never becomes "must". Keep every warning, condition and "ask a doctor".
10. Buttons and tabs stay short. If a label is more than about 30% longer than the English, find a shorter natural one.
11. Share messages and officer-facing text must sound natural when a real person sends or shows them.
12. `search.json` synonyms: add how people really type, in native script and in English letters.
13. Reported crime means crime registered with the police. Nothing may suggest that a city is more or less dangerous.
14. No text may name a medical condition the English does not name.
15. Files with `_meta.kind` of `legal`, `medical` or `safety`: use the official term where one exists, with a plain word beside it on first use if the English does the same. Reread your version alone and check who, what, when, how long and exceptions. If you are unsure, use the closest plain wording and log it in `_review.md`. Do not guess silently.
16. `_meta`: copy `kind` from the English. Set `"complete": true` only when every key is translated. Always leave `"reviewed": false`.

Finish and save one file before you start the next.
