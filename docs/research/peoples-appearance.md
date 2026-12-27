# Why people from different places look different, and how Esmaru draws its peoples

Research for 1.12.5 (`source/main/055k-peoples-looks.js`). It covers what shapes the way a people looks, then each group in the game.

## What shapes how a people looks

**Skin colour follows sunlight over many generations.** Nina Jablonski and George Chaplin's model holds that human skin colour is two opposing gradients made by natural selection. Near the equator, strong ultraviolet light breaks down folate, which the body needs for cell division and pregnancy, so dark, melanin-rich skin was favoured. Far from the equator, sunlight is too weak to make enough vitamin D through pale skin, so lighter skin was favoured. Later work by the same group measured UV and pigmentation genes changing blood levels of both vitamins. Other researchers dispute parts of it, for example that vitamin D adaptation in northern Europe came partly through genes that have nothing to do with pigment. Jablonski's own later work stresses that migrations and culture (clothing, diet, shelter) shaped the pattern too.

**Pale skin in Europe is recent.** Ancient DNA shows that most early European hunter-gatherers (in Spain, Luxembourg and Hungary) were dark-skinned and often blue-eyed. The main light-skin variant (SLC24A5) came into western Europe with farmers from Anatolia about 8,000 years ago and kept being selected after it arrived. A second variant (SLC45A2) spread even later. Northern hunter-gatherers in Sweden were already pale. So the gradient from olive skin in the Mediterranean to pale skin in the north is only a few thousand years old.

**Light eyes come from one switch.** Nearly everyone with blue eyes shares one variant (rs12913832) in the HERC2 gene, which turns down the nearby OCA2 pigment gene. It is common in northern Europe, less so southward, and the gene region shows signs of selection.

**Red hair** comes mostly from variants of MC1R. Roughly 6–13% of people in Ireland, Wales and Scotland have red hair, against under 2% of Europeans overall. The variants are most frequent in the north and very rare where the sun is strong. The evidence for selection favouring red hair is weak: it may mostly be that the strong pressure for dark pigment relaxed outside Africa.

**Hair shape.** A 2023 thermal-manikin study (Lasisi and colleagues) found that tightly coiled hair protects the scalp from the sun best while needing the least sweat, which fits its origin under a tropical sun. Thick, straight East Asian hair comes partly from one strongly selected variant of EDAR.

**Nose shape follows the air.** Zaidi and colleagues (2017) found that nostril width varies between populations more than chance would explain. It tracks temperature and absolute humidity: wider in warm, humid climates and narrower in cold, dry ones, which helps warm and moisten the air breathed in. The authors call this one part of a complex history, and cultural ideas of beauty may also play a part.

**Body shape.** Allen's rule (shorter limbs in the cold, longer in the heat) has fair support in humans. Bergmann's rule (heavier bodies in the cold) has weak support. Food, disease and shared ancestry blur both.

**Chance and isolation.** Small, cut-off populations drift. They keep or lose traits by chance, and a founding group's looks can last for thousands of years. The Basques and the Canary islanders are both examples.

## The peoples in the game

| Group | Who they are in history | How the game draws them |
|---|---|---|
| **Keilan** (the Originals) | Modelled on the Guanches. Genomes of ancient Guanches from Tenerife and Gran Canaria are closest to today's north-west Africans (Amazigh, Berber), with a small share from European Stone Age farmers, and most men carry the North African Y lineage E-M183. The island was cut off for more than a thousand years. The chroniclers Espinosa, Abreu Galindo and Marín y Cubas wrote that the people of the north (Taoro) were fair, some blond, and those of the south (Adeje) dark. Scholars think the blond image was exaggerated, and genomes suggest mostly dark hair, brown eyes and light-to-medium skin, with light-skin and light-eye variants present. | **Brown skin, every one of them.** Jessie, 24 Dec 2026: "Make sure none of these people look white. They're literally from the Canary Islands, or they're based off of people from there, so it wouldn't make sense that they would be white." And they are not all one brown (Jessie, the same day: "There should be variations"). Depth and undertone vary on their own: lightness 49 down to 23 (CIELAB, measured on two hundred random islanders), undertones from olive and golden (hue 74) to red-brown (hue 52). The range is that of the named cast in `game/story/cast.json`, from Kellan (47, olive) and Bram (46) down to Ivo (24, red-brown). Black or dark brown hair; brown or near-black eyes, about a quarter hazel, amber or green. One in ten is a lighter brown, with brown hair. Sturdy build. The Canarians from Gran Canaria and Tenerife are drawn the same way. Until that day the game gave them skin up to lightness 69, and one in ten a fair skin with blond hair, following the "light-to-medium" and "some blond" in the sources; the islanders are Jessie's own people, so their word comes before the chroniclers'. |
| **Castilians** | Iberians: Stone Age farmers, then Bronze Age arrivals with steppe ancestry (about 40% of ancestry by 2000 BC), then gene flow from North Africa and the eastern Mediterranean from Roman times on. | Light to tan olive skin; mostly dark brown or black hair and brown eyes. Some hazel and green eyes, a few blue or grey, and rare auburn hair. |
| **Basque** (Arkaitz) | Present-day Basques are genetically close to Iron Age Iberians, with little of the later North African and eastern Mediterranean gene flow. | Fairer than Castilians; brown hair; more green, blue and grey eyes; a longer face and a straight, narrow nose. |
| **Ligurian** (Battista) | Southern European, near the Castilians. | Light olive skin, dark brown hair, brown and hazel eyes, some light eyes. |
| **Sephardic** (Samuel) | Shared Middle Eastern ancestry with other Jewish groups, plus mainly southern European admixture. | Olive skin; black or dark brown hair, often curly; mostly brown eyes. |
| **Granadans** (enslaved from the Kingdom of Granada) | Andalusian Muslims (later Moriscos), with more North African ancestry than the north of Spain. | In the game clearly brown, from deep olive to dark brown (Jessie, 27 Dec 2026); in history there were lighter people too (Ibn al-Khatib, 1300s). Black or black-brown hair, wavy to tightly curled; dark brown eyes. Noses of middle size, "not sharp". Height as the Castilians'. Four faces: [Ndambi and Yusuf](NDAMBI-AND-YUSUF.md#the-eight-faces). |
| **English** | Northern European with low sunlight; light eyes and fair hair are common, and red hair is commonest in the British Isles. | Fair skin; often freckled; light brown, dark blonde and brown hair, some blond, auburn and red. About half have blue, grey or green eyes. A narrower nose. |
| **French** | A north–south gradient: fairer in the north, darker where Gallo-Roman ancestry runs deep. | Fair to light olive skin; mostly brown hair; brown and hazel eyes with many blue; some freckles. |
| **Ndasaro** (savanna river kingdom) | Modelled on the Senegambian savanna: high sun, hot and dry. | Very dark skin, coiled or plaited black hair, dark eyes (as the story already gave them). Tall with long legs (Allen's rule); a nose of middle width and a long, narrow face on average (Senegalese measured in 3D), and round faces, square ones, narrow and wide noses among them. Skin from L* 29 to 40, never near black. Four faces: [Ndambi and Yusuf](NDAMBI-AND-YUSUF.md#the-eight-faces). |
| **Tálowe** (forest towns behind the lagoons) | Modelled on the humid forest coast of the Bight of Benin. | Very dark skin, twisted or coiled black hair. The widest nostrils and full lips (warm, humid air); medium height. |
| **Hirombe** (mangrove rice islands) | Modelled on the rice coast of Upper Guinea. | Very dark skin, coiled or cropped black hair, wide nostrils; shorter and sturdy. |
| **Senegambians** (Wolof and Mandinka captives) | Among the darkest-skinned peoples of West Africa. | Very dark skin, coiled or plaited black hair, dark eyes; tall and long-limbed. |

Every group is a range, not one face. People of a group differ from each other, and groups overlap at their edges. Children born in the game inherit from their two parents as before.

## Sources

- Jablonski & Chaplin, "Human skin pigmentation as an adaptation to UV radiation", PNAS 2010: https://pmc.ncbi.nlm.nih.gov/articles/3024016
- Lucock et al., the vitamin D–folate hypothesis, review 2023: https://pmc.ncbi.nlm.nih.gov/articles/PMC10083917
- Critique of the vitamin D part: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6265719/
- Ju & Mathieson, "The evolution of skin pigmentation-associated variation in West Eurasia", PNAS 2021: https://pmc.ncbi.nlm.nih.gov/articles/PMC7817156
- Wilde et al., "Direct evidence for positive selection of skin, hair, and eye pigmentation in Europeans during the last 5,000 y": https://pubmed.ncbi.nlm.nih.gov/24616518/
- Smithsonian on the recent spread of light skin in Europe: https://www.smithsonianmag.com/smart-news/heres-how-europeans-quickly-evolved-lighter-skin-180954874/
- Eiberg et al. 2008, the HERC2 blue-eye variant: https://pubmed.ncbi.nlm.nih.gov/18172690/
- Donnelly et al. 2011, a global view of OCA2–HERC2: https://pubmed.ncbi.nlm.nih.gov/22065085/
- Harding et al. 2000, MC1R variation outside Africa: https://pmc.ncbi.nlm.nih.gov/articles/PMC1288200
- MC1R and red hair (UK Biobank), 2019: https://pubmed.ncbi.nlm.nih.gov/30657907/
- Lasisi et al. 2023, "Human scalp hair as a thermoregulatory adaptation", PNAS: https://ui.adsabs.harvard.edu/abs/2023PNAS..12001760L
- Fujimoto et al. 2008, EDAR and Asian hair thickness: https://pubmed.ncbi.nlm.nih.gov/18065779/
- Zaidi et al. 2017, nose shape and climate (Penn State summary): https://www.psu.edu/news/research/story/nose-form-was-shaped-climate
- Allen's and Bergmann's rules in humans: https://jphysiolanthropol.biomedcentral.com/articles/10.1186/s40101-022-00287-z and https://discovery.ucl.ac.uk/10119844/1/Sci%20Rep%202021%20Emma%20climate%20height.pdf
- Crawford et al. 2017, skin colour genes across Africa (NHGRI summary): https://www.genome.gov/news/news-release/new-regions-of-the-human-genome-linked-to-skin-color-variation-in-some-african-populations
- Rodríguez-Varela et al. 2017, Guanche genomes (Current Biology): https://ui.adsabs.harvard.edu/abs/2017CBio...27E3396R and https://www.ljmu.ac.uk/about-us/news/articles/2017/10/26/dna-study-shows-the-guanches-originated-from-north-africa
- Serrano et al. 2023, the indigenous Canary Islanders at genome scale (Nature Communications): https://link.springer.com/10.1038/s41467-023-40198-w
- The chroniclers on Guanche appearance (ULPGC): https://mdc.ulpgc.es/files/original/c6ec503fb5f31f205bda6c35ecc678ea7e7d6187.pdf
- Olalde et al. 2019, "The genomic history of the Iberian Peninsula over the past 8000 years": https://pubmed.ncbi.nlm.nih.gov/30872528/
- Genetic studies of Jews (overview) and African gene flow into southern Europeans, Levantines and Jews: https://en.wikipedia.org/wiki/Genetic_studies_of_Jews and https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3080861/
- The blonde map of Europe (Big Think): https://bigthink.com/strange-maps/214-the-blonde-map-of-europe/
