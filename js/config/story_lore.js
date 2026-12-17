/**
 * Infinite Evolution — 25-Chapter Expandable Story & Lore Architecture (v2.4.8 Build #234)
 * "The Iron Rift Saga" (ملحمة الصدع الحديدي):
 *  - Book I spans 5 Dramatic Arcs across 25 Chapters (125 Stages):
 *      Arc 1 (Ch 1–5)   : Reclaiming Earth Highways (Active)
 *      Arc 2 (Ch 6–10)  : The Industrial & Military Siege (Active)
 *      Arc 3 (Ch 11–14) : Orbital Breach & The Great Twist (Active)
 *      Arc 4 (Ch 15–20) : Beyond Orbit — Deep Rift Sectors (Expansion Ready)
 *      Arc 5 (Ch 21–25) : Throne of the Eternal Rift (Book I Climax — Rift Emperor Core Escapes!)
 *  - Open-Ended Book II Hook (Chapter 26+): The living Black-Gold Core breaks free into Sector 26
 *    and vows to return with unseen galactic legions — allowing infinite future chapter expansions!
 */

export const SAGA_ARCS = Object.freeze([
  { id: 'arc_1', num: 1, range: [1, 5],   titleAr: 'المحور 1: استعادة الطرق الأرضية',       titleEn: 'Arc 1: Reclaiming Earth Highways',      color: '#f59e0b' },
  { id: 'arc_2', num: 2, range: [6, 10],  titleAr: 'المحور 2: الحصار العسكري والصناعي',    titleEn: 'Arc 2: The Military & Industrial Siege', color: '#38bdf8' },
  { id: 'arc_3', num: 3, range: [11, 14], titleAr: 'المحور 3: اختراق المدار والمنعطف الكبير', titleEn: 'Arc 3: Orbital Breach & The Twist',     color: '#c084fc' },
  { id: 'arc_4', num: 4, range: [15, 20], titleAr: 'المحور 4: قطاعات الصدع العميق',         titleEn: 'Arc 4: Deep Rift Sectors',              color: '#f43f5e' },
  { id: 'arc_5', num: 5, range: [21, 25], titleAr: 'المحور 5: عرش الصدع الأبدي',            titleEn: 'Arc 5: Throne of the Eternal Rift',     color: '#facc15' }
]);

export const CHAPTER_LORE_25 = Object.freeze([
  // === ARC 1 (Ch 1–5) ===
  {
    chapter: 1, arc: 1, active: true, speaker: 'cmd_01_tariq', bossId: 'boss_01_juggernaut',
    sectorAr: 'القطاع 01 — ممر الصحراء المشتعل', sectorEn: 'Sector 01 — Blazing Desert Corridor',
    briefAr: 'سيطر «فيلق الصدع الحديدي» على طرق الإمداد الرئيسية. مهمتك الأولى كسر الحصار الصحراوي وإسقاط المدرعة الثقيلة التي تغلق البوابة الشرقية.',
    briefEn: 'The Iron Rift Legion seized the main supply highways. Break the desert blockade and bring down the Armored Juggernaut guarding the east gate.',
    quoteAr: 'شغّل المحركات يا بطل! طريق التحرير يبدأ من هذه الرمال.',
    quoteEn: 'Fire up the engines! Liberation begins right here in the sand.'
  },
  {
    chapter: 2, arc: 1, active: true, speaker: 'cmd_02_lina', bossId: 'boss_02_twin_heli',
    sectorAr: 'القطاع 02 — جسر البحر السريع', sectorEn: 'Sector 02 — Sea Bridge Expressway',
    briefAr: 'القوات الجوية للصدع تفرض حصاراً فوق الجسر البحري. اعبر الممر المائي تحت القصف وأسقط «المروحية المزدوجة» لتأمين خطوط الإمداد.',
    briefEn: 'Rift gunships have locked down the ocean bridge. Push through aerial fire and shoot down the Twin-Rotor Boss to secure the maritime lane.',
    quoteAr: 'راداري يرصد مروحية مزدوجة فوق الجسر... جهّز دفاعاتك!',
    quoteEn: 'Radar locks a twin-rotor gunship over the bridge... brace yourself!'
  },
  {
    chapter: 3, arc: 1, active: true, speaker: 'cmd_03_saqr', bossId: 'boss_03_laser_crawler',
    sectorAr: 'القطاع 03 — ليالي النيون السريعة', sectorEn: 'Sector 03 — Neon Night Metropolis',
    briefAr: 'داخل العاصمة الليلية، تحوّلت أبراج الاتصالات إلى شبكة رصد للعدو. اخترق شوارع النيون ودمّر «زاحفة الليزر» قبل أن تغلق المدينة بالكامل.',
    briefEn: 'Inside the neon metropolis, comms towers are hijacked by the Rift. Tear through the night highway and dismantle the Laser Crawler.',
    quoteAr: 'الأضواء تخدع البصر، لكن صقور الليل لا يخطئون الهدف.',
    quoteEn: 'Neon blinds the careless—lock on and slice through the Laser Crawler.'
  },
  {
    chapter: 4, arc: 1, active: true, speaker: 'cmd_04_rakan', bossId: 'raid_boss_01_ignis',
    sectorAr: 'القطاع 04 — مصنع الصهارة الصناعي', sectorEn: 'Sector 04 — Molten Industrial Foundry',
    briefAr: 'هنا تُصهر دروع فيلق الصدع. اقتحم قلب المصنع البركاني وأوقف «حارس الصهارة إغنيس» قبل أن يُطلق دفعة جديدة من الآلات الحربية.',
    briefEn: 'Rift armor plating is forged here. Storm the molten foundry and destroy Ignis, the Magma Warden, before the next war-machine batch rolls out.',
    quoteAr: 'يحبّون النار؟ سأريهم ما يفعله جدار اللهب الحقيقي!',
    quoteEn: 'They love heat? Let them taste a real wall of fire!'
  },
  {
    chapter: 5, arc: 1, active: true, speaker: 'cmd_05_valkyrie', bossId: 'boss_04_cryo_plow',
    sectorAr: 'القطاع 05 — الطريق الجليدي القطبي', sectorEn: 'Sector 05 — Arctic Ice Highway',
    briefAr: 'في أقصى الشمال المتجمد، تحمي «كاسحة الصقيع» محطة التبريد المركزية لمفاعلات العدو. حطّم جدار الجليد لإنهاء المرحلة الأولى من التحرير.',
    briefEn: 'Deep in the frozen north, the Cryo Plow guards the enemy cooling array. Shatter its frost shield to complete Arc 1.',
    quoteAr: 'حافظ على حرارتك وتماسك درعك؛ الصقيع هنا لا يرحم.',
    quoteEn: 'Keep your shields steady—the frost here shows no mercy.'
  },

  // === ARC 2 (Ch 6–10) ===
  {
    chapter: 6, arc: 2, active: true, speaker: 'cmd_01_tariq', bossId: 'boss_05_drill_rig',
    sectorAr: 'القطاع 06 — النفق الجبلي المظلم', sectorEn: 'Sector 06 — Dark Mountain Tunnel',
    briefAr: 'بدأ الحصار العسكري! يحاول العدو تفجير المعبر الجبلي باستخدام «حفّارة الأنفاق العملاقة» لقطع الطريق نحو القاعدة الجوية.',
    briefEn: 'The military siege begins! The Rift deployed a Giant Tunnel Drill Rig to collapse the mountain pass.',
    quoteAr: 'لا تدع الحفّارة تهدم النفق فوقنا—اضرب الأبراج أولاً!',
    quoteEn: 'Do not let that drill bury the pass—hit the turrets first!'
  },
  {
    chapter: 7, arc: 2, active: true, speaker: 'cmd_03_saqr', bossId: 'boss_06_heavy_gunship',
    sectorAr: 'القطاع 07 — المدرج العسكري المحاصر', sectorEn: 'Sector 07 — Besieged Military Runway',
    briefAr: 'على مدرج الطوارئ، تستعد «القاذفة الحربية الثقيلة» للإقلاع بحمولة مدمّرة. أوقفها على المدرج قبل أن تفرض سيطرتها على السماء.',
    briefEn: 'On the war runway, the Heavy Gunship is prepping for takeoff with a full payload. Ground it permanently.',
    quoteAr: 'المدرج لنا الليلة... لن تقلع هذه القاذفة أبداً.',
    quoteEn: 'This runway belongs to us—that gunship never leaves the ground.'
  },
  {
    chapter: 8, arc: 2, active: true, speaker: 'cmd_02_lina', bossId: 'boss_07_swamp_mech',
    sectorAr: 'القطاع 08 — غابة العواصف المطيرة', sectorEn: 'Sector 08 — Storm Rain Jungle',
    briefAr: 'تحت الأمطار الغزيرة، نصبت «آليات المستنقع» كمائن حمضية على الجسر الخشبي. اخترق العاصفة ودمّر عملاق المستنقع الآلي.',
    briefEn: 'Beneath torrential storm clouds, Swamp Mechs patrol the flooded highway. Break through their acid traps.',
    quoteAr: 'تحذير: مستويات الحمض مرتفعة—تجنّب دوائر القصف!',
    quoteEn: 'Warning: high acid signatures ahead—dodge the bombardment zones!'
  },
  {
    chapter: 9, arc: 2, active: true, speaker: 'cmd_05_valkyrie', bossId: 'boss_08_hydro_tank',
    sectorAr: 'القطاع 09 — السد الهيدروليكي العملاق', sectorEn: 'Sector 09 — Mega Hydro Dam',
    briefAr: 'يحرس العدو توربينات السد العملاق بـ«الدبابة الهيدروليكية». استعادة السد ستقطع نصف الطاقة عن حصون فيلق الصدع.',
    briefEn: 'The Hydro Tank fortifies the mega-dam turbines. Liberating this dam cuts half the Rift power grid.',
    quoteAr: 'درعها ثقيل لكن توربيناتها مكشوفة بعد سقوط البرجين.',
    quoteEn: 'Heavy armor, but its core opens once both turrets fall.'
  },
  {
    chapter: 10, arc: 2, active: true, speaker: 'cmd_04_rakan', bossId: 'boss_09_scrap_rig',
    sectorAr: 'القطاع 10 — أنقاض المدينة المدمّرة', sectorEn: 'Sector 10 — Ruined Capital Wasteland',
    briefAr: 'وسط أنقاض العاصمة القديمة، تجمع «قاطرة الخردة المدمّرة» حطام المعارك لبناء وحوش جديدة. حطّم القاطرة وأنهِ الحصار الأرضي.',
    briefEn: 'In the capital ruins, the Scrap Rig harvests wreckage to forge new war machines. End the ground siege here.',
    quoteAr: 'حطامهم سيحترق الليلة—افتح الطريق نحو المفاعل!',
    quoteEn: 'Their scrapyard burns tonight—clear the road to the reactor!'
  },

  // === ARC 3 (Ch 11–14) ===
  {
    chapter: 11, arc: 3, active: true, speaker: 'cmd_06_kronos', bossId: 'boss_10_isotope_carrier',
    sectorAr: 'القطاع 11 — طريق المفاعل النووي', sectorEn: 'Sector 11 — Nuclear Reactor Highway',
    briefAr: 'اكتشفنا مصدر طاقة الصدع: مفاعل نظائر عملاق يغذّي مصعداً مدارياً. أوقف «ناقلة النظائر النووية» قبل اكتمال الشحن.',
    briefEn: 'We traced the Rift energy source to a nuclear conduit feeding an orbital lift. Intercept the Isotope Carrier.',
    quoteAr: 'إبطاء الزمن سيمنحك نافذة النجاة وسط هذا الإشعاع.',
    quoteEn: 'Time dilation will buy you the edge inside this reactor corridor.'
  },
  {
    chapter: 12, arc: 3, active: true, speaker: 'cmd_03_saqr', bossId: 'boss_11_sky_mothership',
    sectorAr: 'القطاع 12 — جسر السماء فوق السحاب', sectorEn: 'Sector 12 — Sky Citadel Bridge',
    briefAr: 'فوق طبقة السحاب، يمتد الجسر الذهبي نحو الفضاء القريب وتنتظرك «سفينة السماء الأم» بأسرابها المقاتلة.',
    briefEn: 'High above the clouds, the Sky Bridge leads to near-orbit—guarded by the colossal Sky Mothership.',
    quoteAr: 'وصلنا إلى السحاب! أسقط السفينة الأم لنصعد إلى المدار.',
    quoteEn: 'Above the clouds now—bring down the Mothership to reach orbit!'
  },
  {
    chapter: 13, arc: 3, active: true, speaker: 'cmd_04_rakan', bossId: 'boss_12_molten_walker',
    sectorAr: 'القطاع 13 — صدع الحمم البركانية', sectorEn: 'Sector 13 — Volcanic Lava Rift',
    briefAr: 'آخر نقطة إطلاق قبل المدار محاطة بفالق بركاني نشط يحرسه «سائر الحمم المنصهرة». اعبر الجحيم نحو بوابة الفضاء.',
    briefEn: 'The final launch corridor crosses an active lava rift guarded by the Molten Walker.',
    quoteAr: 'المعركة الأخيرة على الأرض—اضغط التوربو ولا تتراجع!',
    quoteEn: 'Final stand on Earth—hit turbo and never look back!'
  },
  {
    chapter: 14, arc: 3, active: true, speaker: 'cmd_07_omega', bossId: 'boss_13_omega_dreadnought',
    sectorAr: 'القطاع 14 — الطريق المداري الكوني (نقطة التحوّل)', sectorEn: 'Sector 14 — Orbital Cosmic Highway (The Twist)',
    briefAr: 'البارجة الكونية أوميغا تحرس المدار الأرضي—لكن قراءات القائد أوميغا تكشف الحقيقة الصادمة: هذه مجرد «بوابة الحراسة» لبوابات الصدع في الفضاء العميق (الفصول 15–25)!',
    briefEn: 'The Omega Dreadnought guards Earth orbit—yet Commander Omega uncovers a chilling truth: it is merely the gatekeeper to the Deep Rift (Chapters 15–25)!',
    quoteAr: 'دمّر البارجة يا بطل... فخلف هذا المدار تبدأ الحرب الحقيقية!',
    quoteEn: 'Shatter the Dreadnought—beyond this orbit, the true war begins!'
  },

  // === ARC 4 (Ch 15–20 — Expansion Ready) ===
  {
    chapter: 15, arc: 4, active: true, speaker: 'cmd_07_omega', bossId: 'boss_14_meteor_crusher',
    sectorAr: 'القطاع 15 — حزام الكويكبات المشتعل', sectorEn: 'Sector 15 — Blazing Asteroid Belt',
    briefAr: 'خلف مدار الأرض، نلاحق إشارة الصدع داخل حزام الكويكبات المشتعل حيث يتربّص «ساحق النيازك».',
    briefEn: 'Beyond Earth orbit, we chase the Rift signal through a burning asteroid belt guarded by the Meteor Crusher.',
    quoteAr: '\u062a\u062c\u0627\u0648\u0632\u0646\u0627 \u0645\u062f\u0627\u0631 \u0627\u0644\u0623\u0631\u0636! \u0627\u062e\u062a\u0631\u0642 \u062d\u0632\u0627\u0645 \u0627\u0644\u0643\u0648\u064a\u0643\u0628\u0627\u062a \u0648\u062d\u0637\u0651\u0645 \u0633\u0627\u062d\u0642 \u0627\u0644\u0646\u064a\u0627\u0632\u0643!', quoteEn: 'Beyond Earth orbit! Tear through the asteroid belt and shatter the Meteor Crusher!'
  },
  {
    chapter: 16, arc: 4, active: true, speaker: 'cmd_06_kronos', bossId: 'boss_15_gravity_weaver',
    sectorAr: 'القطاع 16 — قاعدة القمر المظلم', sectorEn: 'Sector 16 — Dark Moon Citadel',
    briefAr: 'على الجانب المظلم من القمر، تنسج آلة «عنكبوت الجاذبية» حقول تشويه تعيق الأسطول.',
    briefEn: 'On the dark side of the moon, the Gravity Weaver warps space across the lunar highway.',
    quoteAr: '\u0627\u0644\u062c\u0627\u0630\u0628\u064a\u0629 \u0647\u0646\u0627 \u0645\u0634\u0648\u0651\u0647\u0629\u2014\u0627\u0633\u062a\u063a\u0644 \u0625\u0628\u0637\u0627\u0621 \u0627\u0644\u0632\u0645\u0646 \u0644\u0644\u0625\u0641\u0644\u0627\u062a \u0645\u0646 \u0634\u0628\u0627\u0643\u0647!', quoteEn: 'Gravity is warped here - use time dilation to slip past its snare!'
  },
  {
    chapter: 17, arc: 4, active: true, speaker: 'cmd_02_lina', bossId: 'boss_16_storm_leviathan',
    sectorAr: 'القطاع 17 — ممر السديم الكهربائي', sectorEn: 'Sector 17 — Electric Nebula Corridor',
    briefAr: 'عواصف بلازما كونية تشحن «عاصفة البلازما الفائقة»؛ اختراق السديم هو الطريق الوحيد إلى المقبرة المدارية.',
    briefEn: 'Cosmic plasma storms empower the Storm Leviathan inside the electric nebula.',
    quoteAr: '\u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u0633\u062f\u064a\u0645 \u062a\u0634\u062d\u0646 \u0627\u0644\u0639\u062f\u0648\u2014\u0627\u0642\u0637\u0639 \u0623\u062c\u0646\u062d\u062a\u0647 \u0623\u0648\u0644\u0627\u064b \u0642\u0628\u0644 \u0627\u0644\u0627\u0646\u0641\u062c\u0627\u0631!', quoteEn: 'The nebula supercharges it - strip its wing turrets first!'
  },
  {
    chapter: 18, arc: 4, active: true, speaker: 'cmd_03_saqr', bossId: 'boss_17_void_reaper',
    sectorAr: 'القطاع 18 — مقبرة السفن المدارية', sectorEn: 'Sector 18 — Orbital Ship Graveyard',
    briefAr: 'بين هياكل الأساطيل القديمة، يحرس «حصّاد الحطام الكوني» إحداثيات النجم الاصطناعي.',
    briefEn: 'Amid ancient fleet wrecks, the Void Reaper guards the coordinates to the Artificial Sun.',
    quoteAr: '\u0628\u064a\u0646 \u0647\u0630\u0627 \u0627\u0644\u062d\u0637\u0627\u0645 \u064a\u062a\u0631\u0628\u0651\u0635 \u0627\u0644\u062d\u0635\u0651\u0627\u062f\u2014\u0644\u0627 \u062a\u062a\u0648\u0642\u0641 \u0639\u0646 \u0627\u0644\u0645\u0646\u0627\u0648\u0631\u0629!', quoteEn: 'The Void Reaper hunts in this wreck field - keep moving and never stall!'
  },
  {
    chapter: 19, arc: 4, active: true, speaker: 'cmd_04_rakan', bossId: 'boss_18_solar_colossus',
    sectorAr: 'القطاع 19 — جسر الشمس الاصطناعية', sectorEn: 'Sector 19 — Artificial Sun Bridge',
    briefAr: 'ممر منصهر يلتف حول نجم اصطناعي صنعه الصدع لتشغيل إمبراطوريته، ويحرسه «حارس التوهّج الشمسي».',
    briefEn: 'A blazing bridge circling an artificial star, defended by the Solar Colossus.',
    quoteAr: '\u062d\u0631\u0627\u0631\u0629 \u0627\u0644\u0646\u062c\u0645 \u0627\u0644\u0627\u0635\u0637\u0646\u0627\u0639\u064a \u0644\u0627 \u062a\u062e\u064a\u0641\u0646\u0627\u2014\u0627\u062d\u0631\u0642 \u062f\u0631\u0648\u0639\u0647 \u0648\u0627\u0639\u0628\u0631 \u0627\u0644\u062c\u0633\u0631!', quoteEn: 'Artificial star heat will not stop us - melt its plating and cross the bridge!'
  },
  {
    chapter: 20, arc: 4, active: true, speaker: 'cmd_06_kronos', bossId: 'boss_19_chrono_behemoth',
    sectorAr: 'القطاع 20 — أفق الثقب الأسود', sectorEn: 'Sector 20 — Black Hole Horizon',
    briefAr: 'على حافة الزمن نفسه، يقف «مفترس الزمن» كآخر حاجز قبل الدخول إلى عرش الصدع الأبدي.',
    briefEn: 'At the edge of time itself, the Chrono Behemoth stands before the Eternal Rift Throne.',
    quoteAr: '\u0623\u0646\u062a \u0639\u0644\u0649 \u062d\u0627\u0641\u0629 \u0623\u0641\u0642 \u0627\u0644\u062d\u062f\u062b! \u0623\u0633\u0642\u0637 \u0645\u0641\u062a\u0631\u0633 \u0627\u0644\u0632\u0645\u0646 \u0644\u0641\u062a\u062d \u0628\u0648\u0627\u0628\u0629 \u0627\u0644\u0639\u0631\u0634!', quoteEn: 'You stand at the event horizon! Bring down the Chrono Behemoth to reach the Throne!'
  },

  // === ARC 5 (Ch 21–25 — Throne of the Eternal Rift & Open-Ended Climax) ===
  {
    chapter: 21, arc: 5, active: true, speaker: 'cmd_05_valkyrie', bossId: 'boss_20_quantum_prism',
    sectorAr: 'القطاع 21 — بوابة الكريستال الكمّي', sectorEn: 'Sector 21 — Quantum Crystal Gate',
    briefAr: 'أول خطوط دفاع العرش الأبدي؛ «منشور الإبادة» يعكس الليزر إلى عاصفة من الأشعة المنكسرة.',
    briefEn: 'First defense line of the Eternal Throne: the Quantum Prism refracts fire across every lane.',
    quoteAr: '\u0627\u0646\u062a\u0628\u0647 \u0644\u0627\u0646\u0643\u0633\u0627\u0631 \u0627\u0644\u0623\u0634\u0639\u0629\u2014\u0631\u0627\u0642\u0628 \u062e\u0637\u0648\u0637 \u0627\u0644\u0625\u0646\u0630\u0627\u0631 \u0648\u062d\u0637\u0651\u0645 \u0627\u0644\u0645\u0646\u0634\u0648\u0631!', quoteEn: 'Watch for refracted beams - read the warning lines and shatter the Prism!'
  },
  {
    chapter: 22, arc: 5, active: true, speaker: 'cmd_01_tariq', bossId: 'boss_21_iron_matriarch',
    sectorAr: 'القطاع 22 — مصنع الاستنساخ الحديدي', sectorEn: 'Sector 22 — Iron Cloning Foundry',
    briefAr: 'هنا تُستنسخ جيوش الصدع بلا توقف؛ تدمير «الأم الحديدية» يوقف مدد الإمبراطور.',
    briefEn: 'Rift legions are endlessly cloned here—destroy the Iron Matriarch to sever reinforcements.',
    quoteAr: '\u0623\u0648\u0642\u0641 \u062e\u0637\u0648\u0637 \u0627\u0644\u0627\u0633\u062a\u0646\u0633\u0627\u062e \u0644\u0644\u0623\u0628\u062f! \u0633\u0642\u0648\u0637 \u0627\u0644\u0623\u0645 \u0627\u0644\u062d\u062f\u064a\u062f\u064a\u0629 \u064a\u0642\u0637\u0639 \u0645\u062f\u062f \u0627\u0644\u0625\u0645\u0628\u0631\u0627\u0637\u0648\u0631!', quoteEn: 'Shut down the cloning foundry for good! Falling the Iron Matriarch cuts their supply!'
  },
  {
    chapter: 23, arc: 5, active: true, speaker: 'cmd_02_lina', bossId: 'boss_22_rift_phantom',
    sectorAr: 'القطاع 23 — ممر البعد المقلوب', sectorEn: 'Sector 23 — Inverted Dimension Road',
    briefAr: 'طريق تتلاشى فيه القوانين الفيزيائية، يطاردك فيه «شبح الصدع» عبر انتقالات لحظية.',
    briefEn: 'Physics bends inside the Inverted Corridor as the Rift Phantom phases between lanes.',
    quoteAr: '\u0634\u0628\u062d \u0627\u0644\u0635\u062f\u0639 \u064a\u0642\u0641\u0632 \u0628\u064a\u0646 \u0627\u0644\u0645\u0633\u0627\u0631\u0627\u062a\u2014\u0627\u0644\u0623\u0633\u0644\u062d\u0629 \u0627\u0644\u0645\u0648\u062c\u0651\u0647\u0629 \u0648\u0627\u0644\u0634\u062d\u0646 \u0627\u0644\u062e\u0627\u0631\u0642 \u0633\u0644\u0627\u062d\u0643 \u0627\u0644\u0623\u0645\u062b\u0644!', quoteEn: 'The Rift Phantom blinks across lanes - homing fire and Overcharge will pin it down!'
  },
  {
    chapter: 24, arc: 5, active: true, speaker: 'cmd_03_saqr', bossId: 'boss_23_twin_wardens',
    sectorAr: 'القطاع 24 — الجسر الملكي للعاصفة', sectorEn: 'Sector 24 — Royal Storm Bridge',
    briefAr: '«حارسا العرش التوأم» يغلقان البوابة الأخيرة نحو إمبراطور الصدع في معركة ثنائية ساحقة.',
    briefEn: 'The Twin Wardens lock the final gate before the Rift Emperor in a dual-boss showdown.',
    quoteAr: '\u0627\u0644\u0628\u0648\u0627\u0628\u0629 \u0627\u0644\u0623\u062e\u064a\u0631\u0629 \u0642\u0628\u0644 \u0627\u0644\u0639\u0631\u0634! \u0623\u0633\u0642\u0637 \u0627\u0644\u062d\u0627\u0631\u0633\u064a\u0646 \u0627\u0644\u062a\u0648\u0623\u0645 \u0648\u0627\u0641\u062a\u062d \u0627\u0644\u0637\u0631\u064a\u0642 \u0646\u062d\u0648 \u0627\u0644\u0625\u0645\u0628\u0631\u0627\u0637\u0648\u0631!', quoteEn: 'The last gate before the Throne! Break the Twin Wardens and march on the Emperor!'
  },
  {
    chapter: 25, arc: 5, active: true, speaker: 'cmd_07_omega', bossId: 'boss_24_rift_emperor',
    sectorAr: 'القطاع 25 — عرش الصدع الأبدي (الذروة الكبرى)', sectorEn: 'Sector 25 — Throne of the Eternal Rift (Finale)',
    briefAr: 'المواجهة الحاسمة للكتاب الأول أمام «إمبراطور الصدع — نواة أوميغا العليا» في المرحلة 175! وعند سقوط هيكله العملاق، تنفصل النواة الحيّة وتفتح بوابة نحو القطاع 26 متوعدة بالعودة!',
    briefEn: 'Book I Grand Finale at Stage 175 against the Rift Emperor! Upon shattering its colossal hull, its living Core escapes through a rift to Sector 26, vowing to return!',
    quoteAr: 'النواة الهاربة: «ظننتم أن تحطيم جسدي ينهي الصدع؟ أنا لا أفنى... أنا أتطوّر! سأعود من وراء المجرّة!»',
    quoteEn: 'Escaping Core: "You think shattering my hull ends the Rift? I do not perish—I EVOLVE! I will return from beyond the galaxy!"'
  }
]);

export const BOOK_TWO_TEASER = Object.freeze({
  titleAr: 'الكتاب الثاني: مطاردة النواة (الفصل 26+ قريباً)',
  titleEn: 'Book II: Pursuit of the Core (Chapter 26+ Coming Soon)',
  emperorThreatAr: '«ظننتم أن تحطيم جسدي ينهي الصدع؟ أنا لا أفنى... أنا أتطوّر! سأعود من وراء المجرّة بجحافل لم تعرفوها قط!»',
  emperorThreatEn: '"You thought shattering my hull ends the Rift? I do not perish... I EVOLVE! I will return from beyond the galaxy with legions unseen!"',
  omegaReplyAr: 'القائد أوميغا: «لقد هربت النواة نحو القطاع 26... التطور الحقيقي يبدأ الآن!»',
  omegaReplyEn: 'Commander Omega: "The Core escaped into Sector 26... True Evolution begins now!"',
  rewardTitleAr: 'لقب أسطوري عند إتمام الفصل 25: «قاهر الصدع»',
  rewardTitleEn: 'Legendary Title upon clearing Ch 25: "Rift Vanquisher"'
});

const SEEN_STORAGE_KEY = 'ie_seen_story_chapters_v1';

export function getChapterStory(chNum) {
  const n = Math.max(1, Math.floor(Number(chNum) || 1));
  return CHAPTER_LORE_25.find((x) => x.chapter === n) || CHAPTER_LORE_25[0];
}

export function getSagaArcForChapter(chNum) {
  const n = Math.max(1, Math.floor(Number(chNum) || 1));
  return SAGA_ARCS.find((a) => n >= a.range[0] && n <= a.range[1]) || SAGA_ARCS[0];
}

export function hasSeenChapterBriefing(chNum) {
  try {
    const raw = localStorage.getItem(SEEN_STORAGE_KEY);
    const map = raw ? JSON.parse(raw) : {};
    return Boolean(map[`c${chNum}`]);
  } catch {
    return false;
  }
}

export function markChapterBriefingSeen(chNum) {
  try {
    const raw = localStorage.getItem(SEEN_STORAGE_KEY);
    const map = raw ? JSON.parse(raw) : {};
    map[`c${chNum}`] = true;
    localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(map));
  } catch { /* ignore */ }
}
