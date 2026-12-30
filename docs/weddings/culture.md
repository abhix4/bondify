# Cultural references and type for wedding invitations

## Art direction

**Pichwai.** The painted and woven hangings associated with Nathdwara, Rajasthan, have a living devotional role in Pushtimarg worship of Shrinathji. Their subjects and materials vary by season and festival. Draw on the spacing of botanical borders, lotus ponds, paired leaves and textile textures. Keep deity figures, offerings, ritual scenes, religious inscriptions and shrine arrangements out of controls and ornamental transitions. Describe the result as *Pichwai-inspired*. See [Impart’s history of pichhwai](https://imp-art.org/articles/pichhwai/) and the [Museum of Art & Photography exhibition](https://artsandculture.google.com/story/the-pichwai-tradition-tapestries-of-krishna/6gVBMaDSAPGtIw).

**Kolkata.** Alpona, also spelled alpana, is a Bengali practice of drawing designs in a white rice preparation for ceremonies and festivals. Let an ivory line unfold on red paper like a continuous hand movement. Choose petals, dots and fine tendrils. Leave devotional forms such as a deity’s footprints to the family. See [Impart’s alpona entry](https://imp-art.org/definitions/alpona/) and [Banglapedia on folk art](https://en.banglapedia.org/index.php?title=Folk_Art_and_Crafts).

**Kerala.** Keep the kasavu reference in the narrow gold edge against off-white, with palms and water setting the location. [Kerala Tourism describes the textile](https://www.keralatourism.org/kerala-article/2020/kasavu-fabrics-grandeur-golden-threads/1021) and documents distinct [Mappila](https://www.keralatourism.org/islam-in-kerala/culture/start-of-marriage) and [Christian](https://www.keralatourism.org/christianity/marriage-system/22) marriage traditions. A Kerala venue alone tells us little about a couple’s rituals.

## Wording and events

Keep venue, language, faith and event labels independent. Start with the couple’s wording, editable events and optional family credits. Never derive a religious motif, a parent’s title or a ceremony sequence from a name or a region.

- Allow **Anand Karaj** as a Sikh ceremony without adding Hindu wedding rites. Keep Punjabi language available across faiths. See the [SGPC Sikh Rehat Maryada, chapter XI](https://publication.sgpc.net/assets/publication_pdf/other_publication_pdf/Sikh_Rehat_Maryada_English.pdf#page=45).
- In **Mehfil** a couple might list a Nikah and a Walima, or invite guests to just one gathering. Give the ceremony and reception independent venues and times. Respect the family’s spelling. See [Kerala Tourism’s account of Nikah](https://www.keralatourism.org/islam-in-kerala/culture/marriage-rituals) and [University of Michigan educational materials on Walima](https://lsa.umich.edu/content/dam/cmenas-assets/cmenas-documents/K-14-Educational-Resources/Challenge%20of%20Identity%20Pursuit%20of%20Meaning%20AP%20Lit%20and%20History%20Unit.pdf#page=18).
- Keep the original names for events such as Pithi, Garba, Roka, Haldi, Muhurtham, Pheras or a church service. Offer room for couples to combine family traditions. See [examples from Gujarati celebrations](https://khushmag.com/categories/bea/features/khush-guide-to-a-gujarati-wedding/12024) and a [Punjabi–Marathi wedding in Jaipur](https://www.vogue.in/gallery/this-punjabi-marathi-couples-wedding-in-jaipur-was-officiated-by-a-priestess).
- For a civil, interfaith or destination celebration, a ceremony and a meal can be the entire schedule. A location can inspire artwork without fixing the language of the invitation. Keep religious wording and imagery opt-in.

## Local font inventory

Each family below comes from its linked Fontsource package, version 6.0.0. Each package’s metadata and included licence were checked for SIL Open Font License 1.1. The [OFL FAQ](https://openfontlicense.org/ofl-faq/) explains commercial use and redistribution. The original WOFF2 binaries are unmodified. Keep the corresponding `<package>-LICENSE.txt` in [public/fonts/collection](../../public/fonts/collection/) with each family.

| Family and source package | Local subset at weight 400 | Coverage sample |
| --- | --- | --- |
| [Instrument Serif](https://www.npmjs.com/package/@fontsource/instrument-serif/v/6.0.0) | Latin upright and italic | Names |
| [Bodoni Moda](https://www.npmjs.com/package/@fontsource/bodoni-moda/v/6.0.0) | Latin upright and italic | Headlines |
| [Italiana](https://www.npmjs.com/package/@fontsource/italiana/v/6.0.0) | Latin upright | Titles |
| [Noto Serif Devanagari](https://www.npmjs.com/package/@fontsource/noto-serif-devanagari/v/6.0.0) | Devanagari | शुभ विवाह |
| [Noto Serif Bengali](https://www.npmjs.com/package/@fontsource/noto-serif-bengali/v/6.0.0) | Bengali | শুভ বিবাহ |
| [Noto Serif Tamil](https://www.npmjs.com/package/@fontsource/noto-serif-tamil/v/6.0.0) | Tamil | திருமண விழா |
| [Noto Serif Telugu](https://www.npmjs.com/package/@fontsource/noto-serif-telugu/v/6.0.0) | Telugu | వివాహం |
| [Noto Serif Malayalam](https://www.npmjs.com/package/@fontsource/noto-serif-malayalam/v/6.0.0) | Malayalam | വിവാഹം |
| [Noto Serif Gujarati](https://www.npmjs.com/package/@fontsource/noto-serif-gujarati/v/6.0.0) | Gujarati | શુભ લગ્ન |
| [Noto Serif Gurmukhi](https://www.npmjs.com/package/@fontsource/noto-serif-gurmukhi/v/6.0.0) | Gurmukhi | ਅਨੰਦ ਕਾਰਜ |
| [Noto Naskh Arabic](https://www.npmjs.com/package/@fontsource/noto-naskh-arabic/v/6.0.0) | Arabic including Urdu | شادی کی تقریب |

## Implementation and checks

[The script stylesheet](../../components/weddings/scripts.module.css) uses the CSS alias `"Wedding Scripts"` with one Unicode range per Noto file. Place `var(--scripts)` before the Latin display family. Its ranges exclude ordinary Latin text. The browser can request just the matching script. The 13 WOFF2 files total 347,344 bytes on disk. Fontconfig’s `fc-query` confirmed the code points in each regional sample are present in its respective file. Visual shaping and clipping require browser inspection.

Give each partner and free-text field its own `dir="auto"` or `bdi` boundary, especially when an Urdu name shares a line with English or a phone number. For known language choices set a matching `lang` tag. Follow [W3C guidance on automatic direction](https://www.w3.org/International/questions/qa-html-dir). Use `data-script="indic"` or `data-script="arabic"` on display text to preserve line height and avoid extra spacing. Keep grapheme clusters intact during animation. Check mixed-script names at 320px, Urdu with punctuation, vowel marks above and below the baseline, and conjuncts in wrapped paragraphs.
