# Hindi review list

Machine translated. Nearly every line was compared with the English once; some very short labels were only checked automatically. **No native speaker, lawyer or doctor has checked it**, so every file stays `"reviewed": false`.

The crime page (`crime.json`) was rewritten in English on 26 December 2026 and translated again the same day. Read all of it.

## Terms I was unsure of

| Key | English | Chosen | Other option |
|---|---|---|---|
| common: guide.care | Get care today | आज ही इलाज लें | आज ही डॉक्टरी मदद लें |
| common: guide.reviewLawyerOfficial | official sources | सरकारी स्रोतों | आधिकारिक स्रोतों (used in about) |
| helplines: categories.mental | Mind and mood | मन और मूड | मानसिक स्वास्थ्य |
| map: card.community | Community data | लोगों का जोड़ा डेटा | कम्युनिटी डेटा |
| unsafe: safe.query* | map search text | left in English | Hindi search text |
| unsafe: live.*.items | Location, New share, and so on | English app menu names | names shown on a Hindi phone |
| unsafe: safe.note, safe.noteWide | an open place | जगह जो अभी खुली हो | खुली दुकान |
| calm: exercises.sigh.name | Long sigh | लंबी साँस | लंबी आह (sounds sorrowful) |
| periods: cycle.title | cycle | साइकल | मासिक चक्र |
| periods: diary.codes | S, L, M, H | kept in Latin, explained in bleedingKey | Hindi letters |
| periods, body | gynaecologist | स्त्री रोग विशेषज्ञ | गायनेकोलॉजिस्ट |
| body: abortion groups.assault | survivors ... incest | सर्वाइवर, करीबी रिश्तेदार के यौन शोषण (इन्सेस्ट) | पारिवारिक यौन हिंसा |
| options: cards.posh.law | POSH Act name | लैंगिक उत्पीड़न (official title) | यौन उत्पीड़न (used elsewhere) |
| options: cards.street, cards.posh; work: counts.favours | sexual favours | यौन संबंध या किसी और यौन काम के लिए कहना | यौन अनुग्रह |
| options: cards.street | modesty | लज्जा (statute wording) | मर्यादा |
| crime: heads.molestation | Assault (outraging modesty) | हमला (लज्जा भंग) | शील भंग |
| crime: heads.trafficking | Immoral traffic (ITPA) | अनैतिक व्यापार (ITPA) | अनैतिक देह व्यापार (ITPA) |
| crime: heads.kidnap_abduction | Kidnapping and abduction | अगवा करना और अपहरण | व्यपहरण और अपहरण (statute) |
| options: cards.acid.body | victim compensation scheme | पीड़ित मुआवज़ा योजना | पीड़ित प्रतिकर योजना |
| options: cards.dowry | Dowry Prohibition Officer | दहेज प्रतिषेध अधिकारी | दहेज रोक अधिकारी |
| options: cards.trafficking.law | soliciting | लुभाने या बुलाने (soliciting) | सॉलिसिटिंग |
| photos, rights | voyeurism | छिपकर देखना (voyeurism) | दृश्यरतिकता (statute) |
| photos: threat.more.law | criminal intimidation | आपराधिक धमकी | आपराधिक अभित्रास (statute) |
| tools: complaint.letter.sho | Station House Officer | थाना प्रभारी | स्टेशन हाउस ऑफ़िसर (SHO) |
| tools: complaint.letter.closing | Yours faithfully | भवदीया | निवेदक |
| meta: neutral.title | Local Info & Resources | स्थानीय जानकारी और साधन | स्थानीय जानकारी और संसाधन |

## Check first: legal

- options: cards.zeroFir.law (sentence range, first check, refusal route; `{safetyEnquiryMax}` has no "years" after it, as in the English)
- options: cards.medical.law (which offences, consent, time limit)
- options: cards.posh.law and work: guides.harassment.sections.how (time limits and extension)
- options: cards.trafficking.law (soliciting warning)
- rights: cards.womanOfficer.law (four sections with different conditions)
- rights: guides.fir-refused.now.items.say (she reads this aloud to police)
- work: guides.harassment.more.false.a ("cannot prove" against "knowingly false")
- work: guides.periodLeave.sections.status.body (policy, court order and bill)
- tools: complaint.letter.* (officer-facing letter)
- helping: guides.main.sections.minor.body (duty to report)
- crime: reported.text, justice.*, types.law; about: methodology.crime.oneEach

## Check first: medical

- periods: check.results.care.body, check.questions.now.a.soaking, check.questions.fever.q
- periods: cycle.states.lateLong, guides.products.sections.tampon.items.max
- periods: guides.pain.sections.relief.items.* (painkiller cautions)
- periods: guides.clean.care.items.who, guides.late.more.gynae.a
- body: guides.abortion.sections.weeks.items.*, sections.consent.items.*, sections.under18.body
- body: guides.see-doctor.sections.under18.body (reporting duty)

## Check first: safety

- common: privacy.history, call.troubleSim, call.troubleShort
- unsafe: share.allow, share.unknown, message.*, fake.say.* (spoken to family, so "तुम" form)
- calm: setup.evidenceSigh, guides.after-fright.doctor.items.harm, guides.sleep.now.items.breathe
- photos: *.sections.kids.items.noCopy, shared.sections.rule.body, shared.sections.stop.items.who
- official: cybercrime.problems.anonymous.a, stopncii.cannot.child, takeitdown.problems.send.a, shebox.problems.lc.q
- under18: guides.someone-hurt-me.sections.report.body, sections.police.items.name, sections.police.items.accused

## Labels that may be too long for a button

- common: skip, guide.near.osc
- unsafe: share.again, safe.title; map: maps.search.pads
- calm: hub.panic, player.takeTime, setup.skipHolds
- options: posture.understand, what.stalking, cards.trafficking.tag
- official: cybercrime.links.social
- periods: phasesGuide.tap, check.results.doctor.title, size.sizes.xl
- tools: log.download; under18: online.title; travel: main.card
