// Office Days — phone mode. Portrait screen: your pill and bars on top, the dock at the bottom, the camera follows you.
// Tap the floor to walk there; tap a person or a thing to walk over and do it. Things that need you but are off the
// screen get an arrow on the screen edge; tap the arrow to go there. Only on phones (or with ?phone=1) — the computer
// version is untouched.
"use strict";

Shop.ICONS.gear = ["................", "......KKKK......", "...KK.KWWK.KK...", "..KWWKKWWKKWWK..", "..KWWWWWWWWWWK..", "...KWWWKKWWWK...", ".KKWWWK..KWWWKK.", "KWWWWK....KWWWWK", "KWWWWK....KWWWWK", ".KKWWWK..KWWWKK.", "...KWWWKKWWWK...", "..KWWWWWWWWWWK..", "..KWWKKWWKKWWK..", "...KK.KWWK.KK...", "......KKKK......", "................"];

// ---------------------------------------------------------------- pixel pictures for the things that used to be emojis (snacks, drinks, lunch): the same look as the rest of the game
Object.assign(Shop.PAL, { N: "#8a5a34", e: "#57351c", C: "#c9f0ff", c: "#6cc4e8", p: "#ff9ec4", q: "#e0578f", V: "#9b6bdf", k: "#9a94a6", o: "#ffa62b" });
Object.assign(Shop.ICONS, {
  i_banana: ["............", "........KK..", ".......KNK..", "......KYYK..", ".....KYYYK..", "....KYYLYK..", "...KYYLYK...", "..KYYLYYK...", ".KYYYYYK....", ".KYYYYK.....", "..KKKK......", "............"],
  i_cookie: ["............", "...KKKKKK...", "..KnnnnnnK..", ".KnnNnnnnnK.", ".KnnnnnNnnK.", ".KnNnnnnnnK.", ".KnnnnNnnnK.", ".KnnnnnnNnK.", ".KnnNnnnnnK.", "..KnnnnnnK..", "...KKKKKK...", "............"],
  i_chips: ["............", "..K.K.K.K...", ".KYKYKYKYK..", ".KYKYKYKYK..", ".KYYYYYYYK..", ".KKKKKKKKK..", ".KRRRRRRRK..", ".KRRWWWRRK..", "..KRRRRRK...", "..KRRRRRK...", "...KKKKK....", "............"],
  i_chocolate: ["............", "..KKKKKKKK..", "..KNNeNNeK..", "..KNNeNNeK..", "..KeeeeeeK..", "..KNNeNNeK..", "..KRRRRRRK..", "..KRRWWRRK..", "..KRRRRRRK..", "..KRRRRRRK..", "..KKKKKKKK..", "............"],
  i_croissant: ["............", "............", "....KKKK....", "..KKTTTTKK..", ".KTTmTTmTTK.", "KTTmTTTTmTTK", "KTmTTKKTTmTK", "KTTTK..KTTTK", ".KTK....KTK.", "..K......K..", "............", "............"],
  i_gummies: ["............", "..KK....KK..", ".KRRK..KRRK.", ".KRRKKKKRRK.", "..KRRRRRRK..", "..KRKRRKRK..", "..KRRRRRRK..", ".KRRRRRRRRK.", ".KRRRRRRRRK.", "..KRRKKRRK..", "..KKK..KKK..", "............"],
  i_protein: ["............", "............", ".KKKKKKKKKK.", ".KBBBBBBNNK.", ".KBWWBBBNeK.", ".KBBBBBBNNK.", ".KBBWWWBNeK.", ".KBBBBBBNNK.", ".KKKKKKKKKK.", "............", "............", "............"],
  i_donut: ["............", "...KKKKKK...", "..KppppppK..", ".KppWppRppK.", ".KpppKKpppK.", ".KpYK..KppK.", ".KppK..KBpK.", ".KTTTKKTTTK.", ".KTTTTTTTTK.", "..KTTTTTTK..", "...KKKKKK...", "............"],
  i_jug: ["............", "....KKKK....", "....KBBK....", "...KKKKKK...", "..KCCCCCCK..", ".KCCWCCCCCK.", ".KCCWCCCCCK.", ".KccccccccK.", ".KccccccccK.", ".KccccccccK.", "..KKKKKKKK..", "............"],
  i_soda: ["........KK..", ".......K....", "..KKKKKKKK..", "..KWWWWWWK..", "..KKKKKKKK..", "...KRRRRK...", "...KRWWRK...", "...KRRRRK...", "...KRRRRK...", "....KRRK....", "....KKKK....", "............"],
  i_icedtea: ["............", ".........KK.", "..KKKKKKKYK.", "..KWWWWWKKK.", "..KooooooK..", "..KoWooooK..", "..KoooWooK..", "..KooooooK..", "...KooooK...", "...KooooK...", "...KKKKKK...", "............"],
  i_juice: [".......K....", "......K.....", "..KKKKKKKK..", "..KGGGGGGK..", "..KooooooK..", "..KoYYYooK..", "..KoYLYooK..", "..KoYYYooK..", "..KooooooK..", "..KooooooK..", "..KKKKKKKK..", "............"],
  i_coconut: ["............", "...KKKKKK...", "..KNNNNNNK..", ".KNNWWWWNNK.", ".KNWWWWWWNK.", ".KNWWCCWWNK.", ".KNWWCCWWNK.", ".KNWWWWWWNK.", ".KNNWWWWNNK.", "..KNNNNNNK..", "...KKKKKK...", "............"],
  i_energy: ["............", "...KKKKKK...", "...KwwwwK...", "...KKKKKK...", "...KGGYGK...", "...KGYYGK...", "...KYYYYK...", "...KGYYGK...", "...KGYGGK...", "...KGGGGK...", "...KKKKKK...", "............"],
  i_bubbletea: [".......KK...", "......K.....", "..KKKKKKKK..", "..KWWWWWWK..", "..KKKKKKKK..", "...KmmmmK...", "...KmmmmK...", "...KmmmmK...", "...KemmeK...", "...KmeemK...", "....KKKK....", "............"],
  i_smoothie: ["........KK..", ".......K....", "..KKKKKKKK..", "..KppppppK..", "..KpWppppK..", "..KppppppK..", "...KqqqqK...", "...KqqqqK...", "....KqqK....", "....KqqK....", "...KKKKKK...", "............"],
  i_milk: ["............", "....KKKK....", "...KWWWWK...", "..KKKKKKKK..", "..KWWWWWWK..", "..KWBBBBWK..", "..KWBWWBWK..", "..KWBBBBWK..", "..KWWWWWWK..", "..KWWWWWWK..", "..KKKKKKKK..", "............"],
  i_groceries: ["............", "......KK....", ".....KGK....", "..KKK.KKKK..", ".KRRRKRRRRK.", ".KRWRRRRRRK.", ".KRWRRRRRRK.", ".KRRRRRRRRK.", ".KRRRRRRRrK.", "..KRRRRRrK..", "...KKKKKK...", "............"],
  i_ice: ["............", "..KKKKKKKK..", ".KCCCCCCCcK.", ".KCWWCCCCcK.", ".KCWCCCCCcK.", ".KCCCCCCCcK.", ".KCCCCCCCcK.", ".KCCCCCWCcK.", ".KCCCCCCCcK.", ".KccccccccK.", "..KKKKKKKK..", "............"],
  i_beans: ["............", "...KKKKKK...", "...KmmmmK...", "..KKKKKKKK..", "..KmmmmmmK..", "..KmmNNmmK..", "..KmNeNNmK..", "..KmNNeNmK..", "..KmmNNmmK..", "..KmmmmmmK..", "..KKKKKKKK..", "............"],
  i_snackbox: ["............", "..KKKKKKKK..", ".KmmmYYmmmK.", ".KKKKKKKKKK.", ".KnnnYYnnnK.", ".KnnnYYnnnK.", ".KnnnnnnnnK.", ".KnnnnnnnnK.", ".KnnnnnnnnK.", ".KKKKKKKKKK.", "............", "............"],
  i_cigs: ["............", "....K.K.....", "...KWKWK....", "..KKKKKKKK..", "..KWWWWWWK..", "..KRRRRRRK..", "..KRWWWWRK..", "..KRRRRRRK..", "..KWWWWWWK..", "..KWWWWWWK..", "..KKKKKKKK..", "............"],
  i_lucky: ["............", "...KK..KK...", "..KGGKKGGK..", ".KGHGGGGHGK.", ".KGGGGGGGGK.", "..KGGggGGK..", ".KGGGggGGGK.", ".KGHGGGGHGK.", "..KGGKKGGK..", "...KK.KgK...", ".......KgK..", "........KK.."],
  i_playlist: ["............", "...KKKKKK...", "..KwwwwwwK..", ".KwKKKKKKwK.", ".KwK....KwK.", ".KwK....KwK.", "KKKK....KKKK", "KVVK....KVVK", "KVVK....KVVK", "KVVK....KVVK", "KKKK....KKKK", "............"],
  i_course: ["............", "..KKKKKKK...", "..KRRRRRK...", "..KRWWWRK...", "..KKKKKKKK..", "...KBBBBBK..", "...KBWWWBK..", "..KKKKKKKK..", "..KGGGGGGK..", "..KGWWWWGK..", "..KKKKKKKK..", "............"],
  i_flyers: ["............", ".......KK...", ".....KKRK...", "...KKRRRK.K.", ".KKRRRRRK..K", ".KWRRRRRK.K.", ".KWRRRRRK..K", ".KKRRRRRK.K.", "...KKRRRK...", "..KwK.KRK...", "..KKK..KK...", "............"],
  i_burgers: ["............", "...KKKKKK...", "..KTTTTTTK..", ".KTMTTMTTTK.", ".KTTTTTTTTK.", ".KKKKKKKKKK.", ".KGHGGHGGGK.", ".KNNNNNNNNK.", ".KYYYYYYYYK.", ".KTTTTTTTTK.", "..KKKKKKKK..", "............"],
  i_pizza: ["............", ".KKKKKKKKKK.", ".KTTTTTTTTK.", ".KKYYYYYYKK.", "..KYRYYYYK..", "..KYYYYRYK..", "...KYYYYK...", "...KYRYYK...", "....KYYK....", "....KYYK....", ".....KK.....", "............"],
  i_wraps: ["............", ".....KKKK...", "....KGRGYK..", "...KKKKKKK..", "...KMMMMMK..", "..KMMmMMMK..", "..KMMMmMK...", ".KMMMMMMK...", ".KMmMMMK....", ".KMMMMK.....", "..KKKK......", "............"],
  i_sushi: ["............", "............", "..KKKKKKKK..", ".KooooooooK.", ".KoWooWoooK.", ".KKKKKKKKKK.", ".KWWWKKWWWK.", ".KWWWKKWWWK.", ".KWWWKKWWWK.", "..KKKKKKKK..", "............", "............"],
  i_steak: ["............", "...KKKKKK...", "..KrrrrrrKK.", ".KrRRRRRRrK.", ".KrRRWWRRrK.", ".KrRRWWRRrK.", ".KrRRRRRRrK.", "..KrrRRRrK..", "...KKrrrK...", ".....KKK....", "............", "............"],
  i_nona: ["............", ".KK......KK.", ".KkK....KkK.", ".KkkKKKKkkK.", ".KkkkkkkkkK.", ".KkGkkkkGkK.", ".KkkkkkkkkK.", ".KkkkppkkkK.", ".KkkWkkWkkK.", "..KkkkkkkK..", "...KKKKKK...", "............"],
  i_treats: ["............", "............", "...KKKK...K.", "..KBBBBK.KBK", ".KBWBBBBKBBK", ".KBKBBBBBBBK", ".KBBBBBBKBBK", "..KBBBBK.KBK", "...KKKK...K.", "............", "............", "............"],
});
// team jobs and the small helpers on Perks > Services: pixel pictures too
// the mini-games: every picture in them is one of ours too
Object.assign(Shop.ICONS, {"bulb": ["....KKKK....", "...KYYYYK...", "..KYLLYYYK..", "..KYLYYYYK..", "..KYYYYYYK..", "..KYYYYYYK..", "...KYYYYK...", "...KYOOYK...", "....KKKK....", "....KwwK....", "....KwwK....", ".....KK....."], "heart": ["............", "..KK....KK..", ".KRRK..KRRK.", "KRWRRKKRRRRK", "KRWRRRRRRRRK", "KRRRRRRRRRRK", "KRRRRRRRRRRK", ".KRRRRRRRRK.", "..KRRRRRRK..", "...KRRRRK...", "....KRRK....", ".....KK....."], "bug": ["............", "..K......K..", "...K....K...", "...KKKKKK...", "..KWKGGWKK..", "KKKGGGGGGKKK", "..KGgGGgGK..", "KKKGGGGGGKKK", "..KGGgGGGK..", "KKKGGGGGGKKK", "...KGGGGK...", "....KKKK...."], "database": ["............", "..KKKKKKKK..", ".KCCCCCCCCK.", ".KBBBBBBBBK.", ".KKKKKKKKKK.", ".KCCCCCCCCK.", ".KBBBBBBBBK.", ".KKKKKKKKKK.", ".KCCCCCCCCK.", ".KBBBBBBBBK.", "..KKKKKKKK..", "............"], "palette": ["............", "...KKKKKK...", "..KMMMMMMKK.", ".KMRMMMBMMMK", ".KMMMMMMMMMK", "KMGMMMMMKKMK", "KMMMMMMK..KK", "KMYMMMMK....", ".KMMMMMMK...", ".KMMVMMMMK..", "..KKMMMMMK..", "....KKKKK..."], "balloon": ["....KKKK....", "...KRRRRK...", "..KRWRRRRK..", "..KRWRRRRK..", "..KRRRRRRK..", "..KRRRRRRK..", "...KRRRRK...", "....KRRK....", ".....KK.....", ".....K......", "......K.....", ".....K......"], "flower": ["............", "....KKKK....", "..KKYYYYKK..", ".KYYKNNKYYK.", ".KYKNNNNKYK.", ".KYKNNNNKYK.", ".KYYKNNKYYK.", "..KKYYYYKK..", "....KGGK....", "..KKKGGK....", "..KGGGGK....", "...KKKKK...."], "teddy": ["............", ".KKK....KKK.", "KNNNKKKKNNNK", "KNNNNNNNNNNK", ".KNNNNNNNNK.", ".KNKNNNNKNK.", ".KNNNNNNNNK.", ".KNNMMMMNNK.", ".KNNMKKMNNK.", ".KNNMMMMNNK.", "..KNNNNNNK..", "...KKKKKK..."], "gradcap": ["............", "............", ".....KK.....", "...KKBBKK...", ".KKBBBBBBKK.", "KBBBBBBBBBBK", ".KKBBBBBBKKK", "..KKKBBKKKYK", "..KbbKKbbKYK", "..KbbbbbbKYK", "...KKKKKK.K.", "............"], "gamepad": ["............", "............", "..KKKKKKKK..", ".KwwwwwwwwK.", "KwwKwwwwRwwK", "KwKKKwwwwwBK", "KwwKwwwwYwwK", "KwwwwKKwwwwK", "KwwwK..KwwwK", ".KKK....KKK.", "............", "............"], "dumbbell": ["............", "............", ".KK......KK.", "KkkK....KkkK", "KkkK....KkkK", "KkkKKKKKKkkK", "KkkwwwwwwkkK", "KkkKKKKKKkkK", "KkkK....KkkK", "KkkK....KkkK", ".KK......KK.", "............"], "suitcase": ["............", "....KKKK....", "...KK..KK...", ".KKKKKKKKKK.", ".KBBBBBBBBK.", ".KBBBBBBBBK.", ".KKKKYYKKKK.", ".KBBBYYBBBK.", ".KBBBBBBBBK.", ".KBBBBBBBBK.", ".KKKKKKKKKK.", "..KK....KK.."], "phone": ["...KKKKKK...", "..KwwwwwwK..", "..KKKKKKKK..", "..KCCCCCCK..", "..KCWCCCCK..", "..KCCCCCCK..", "..KCCCCCCK..", "..KccccccK..", "..KccccccK..", "..KKKKKKKK..", "..KwwKKwwK..", "...KKKKKK..."], "clapper": ["............", ".KKKKKKKKKK.", ".KWKWKWKWKK.", ".KKWKWKWKWK.", ".KKKKKKKKKK.", ".KkkkkkkkkK.", ".KkkkkkkkkK.", ".KkkWWWWkkK.", ".KkkkkkkkkK.", ".KkkkkkkkkK.", ".KKKKKKKKKK.", "............"], "globe": ["............", "...KKKKKK...", "..KBBGGBBK..", ".KBBGGGBBBK.", ".KBGGGBBBBK.", ".KBGGBBBGBK.", ".KBBGBBGGBK.", ".KBBBBBGGBK.", ".KBBBBGGBBK.", "..KBBBBBBK..", "...KKKKKK...", "............"], "tag": ["............", "......KKKKK.", ".....KYYYYK.", "....KYYYKYK.", "...KYYYYYYK.", "..KYYYYYYYK.", ".KYYYYYYYK..", ".KYYYYYYK...", ".KYYYYYK....", ".KYYYYK.....", "..KKKK......", "............"], "page": ["............", "..KKKKKK....", "..KWWWWKK...", "..KWWWWKWK..", "..KWWWWKKK..", "..KWWWWWWK..", "..KWkkkkWK..", "..KWWWWWWK..", "..KWkkkkWK..", "..KWWWWWWK..", "..KKKKKKKK..", "............"], "app": ["............", ".KKKK..KKKK.", ".KRRK..KBBK.", ".KRRK..KBBK.", ".KKKK..KKKK.", "............", "............", ".KKKK..KKKK.", ".KGGK..KYYK.", ".KGGK..KYYK.", ".KKKK..KKKK.", "............"], "camera": ["............", "............", "...KKKK.....", ".KKKwwKKKKK.", ".KwwwwwwwRK.", ".KwwKKKKwwK.", ".KwKCCCCKwK.", ".KwKCWCCKwK.", ".KwKCCCCKwK.", ".KwwKKKKwwK.", ".KKKKKKKKKK.", "............"], "paw": ["............", "...KK..KK...", "..KNNKKNNK..", ".KKNNKKNNKK.", "KNNKKKKKKNNK", "KNNKNNNNKNNK", ".KKNNNNNNKK.", "..KNNNNNNK..", "..KNNNNNNK..", "..KNNKKNNK..", "...KK..KK...", "............"], "pin": ["....KKKK....", "...KRRRRK...", "..KRRRRRRK..", "..KRRWWRRK..", "..KRRWWRRK..", "..KRRRRRRK..", "...KRRRRK...", "...KRRRRK...", "....KRRK....", "....KRRK....", ".....KK.....", "............"], "plane": ["............", ".....KK.....", ".....KwK....", ".....KwwK...", "KK...KwwwK..", "KwKKKKwwwwKK", "KwwwwwwwwwwK", "KwKKKKwwwwKK", "KK...KwwwK..", ".....KwwK...", ".....KwK....", ".....KK....."], "candle": [".....KK.....", "....KooK....", "....KYoK....", ".....KK.....", "...KKKKKK...", "...KMMMMK...", "...KMMMMK...", "...KMMMMK...", "...KMMMMK...", "...KmmmmK...", "..KKKKKKKK..", "............"], "carrot": ["............", ".......K.K..", "......KGKGK.", ".....KKGGK..", "....KooKK...", "...KooooK...", "...KoooK....", "..KoooK.....", "..KooK......", ".KooK.......", ".KKK........", "............"], "dice": ["............", ".KKKKKKKKKK.", ".KWWWWWWWWK.", ".KWKKWWWWWK.", ".KWKKWWWWWK.", ".KWWWKKWWWK.", ".KWWWKKWWWK.", ".KWWWWWKKWK.", ".KWWWWWKKWK.", ".KWWWWWWWWK.", ".KKKKKKKKKK.", "............"], "picture": ["............", ".KKKKKKKKKK.", ".KNNNNNNNNK.", ".KNCCCCCYNK.", ".KNCCCCCCNK.", ".KNCCGCCCNK.", ".KNCGGGCGNK.", ".KNGGGGGGNK.", ".KNNNNNNNNK.", ".KKKKKKKKKK.", "............", "............"], "mountain": ["............", "............", ".....KK.....", "....KWWK....", "...KWWWWK...", "...KkWWkK.K.", "..KkkkkkkKkK", ".KkkkkkkkkkK", ".KkkkkkkkkkK", "KkkkkkkkkkkK", "KKKKKKKKKKKK", "............"], "bed": ["............", "............", "KK..........", "KKK.........", "KWWKK.......", "KWWKKKKKKKKK", "KKKKRRRRRRRK", "KRRRRRRRRRRK", "KKKKKKKKKKKK", "KK........KK", "KK........KK", "............"], "key": ["............", "..KKKK......", ".KYYYYK.....", "KYYKKYYK....", "KYK..KYKKKKK", "KYK..KYYYYYK", "KYYKKYYKKYKK", ".KYYYYK.KYK.", "..KKKK...K..", "............", "............", "............"], "wave": ["............", "....KKK.....", "...KWWCK....", "..KWCCKCK...", "..KCCK.KK...", ".KCCCK......", ".KCCCCKK...K", "KCCccCCCKKKK", "KCccccccCCCK", "KccccccccccK", "KKKKKKKKKKKK", "............"]});
Shop.ICONS.edit = ["........KK..", ".......KRRK.", "......KYKRRK", ".....KYYYKK.", "....KYYYK...", "...KYYYK....", "..KYYYK.....", ".KWYYK......", ".KWWK.......", ".KKK........", "............", "............"];
Object.assign(Shop.ICONS, {
  crown: ["............", "............", ".K...KK...K.", "KYK.KYYK.KYK", "KYYKYYYYKYYK", "KYYYYYYYYYYK", "KYYYLYYLYYYK", "KYYYYYYYYYYK", "KKKKKKKKKKKK", "KOOOOOOOOOOK", "KKKKKKKKKKKK", "............"],
  slot: ["............", ".KKKKKKKKKK.", ".KWWWWWWWWK.", ".KWRRRRRRWK.", ".KWRRRRRRWK.", ".KWWWWWRRWK.", ".KWWWWRRWWK.", ".KWWWRRWWWK.", ".KWWWRRWWWK.", ".KWWWRRWWWK.", ".KWWWWWWWWK.", ".KKKKKKKKKK."],
  cheque: ["............", "..KKKKKKKK..", "..KWWWWWWK..", "..KWkkkkWK..", "..KWWWWWWK..", "..KWkkkkWK..", "..KWWWWWWK..", "..KWkkWGGK..", "..KWWWGGGGK.", "..KWWWGGGGK.", "..KKKKKGGK..", "............"],
  chat: ["............", ".KKKKKKKKKK.", "KWWWWWWWWWWK", "KWWWWWWWWWWK", "KWWKWWKWWKWK", "KWWWWWWWWWWK", "KWWWWWWWWWWK", ".KKKWWKKKKK.", "...KWK......", "...KK.......", "............", "............"],
  battery: ["............", "............", ".KKKKKKKKK..", ".KWWWWWWWKK.", ".KWGGGGWWWK.", ".KWGGGGWWWK.", ".KWGGGGWWWK.", ".KWGGGGWWWK.", ".KWWWWWWWKK.", ".KKKKKKKKK..", "............", "............"],
  shoe: ["............", "............", "..KKK.......", "..KRRK......", "..KRRRK.....", "..KRRRRKKK..", "..KRRRWRRRK.", ".KRRRRRWRRRK", ".KRRRRRRRRRK", ".KWWWWWWWWWK", ".KKKKKKKKKKK", "............"],
  people: ["............", ".....KK.....", "....KWWK....", "...KWWWWK...", "...KWWWWK...", "....KWWK....", ".....KK.....", "...KKKKKK...", "..KWWWWWWK..", ".KWWWWWWWWK.", ".KWWWWWWWWK.", ".KKKKKKKKKK."],
  lock: ["............", "....KKKK....", "...KwwwwK...", "..KwKKKKwK..", "..KwK..KwK..", ".KKKKKKKKKK.", ".KYYYYYYYYK.", ".KYYYKKYYYK.", ".KYYYKKYYYK.", ".KYYYYYYYYK.", ".KOOOOOOOOK.", ".KKKKKKKKKK."],
  gift: ["............", "...KK..KK...", "..KYYKKYYK..", "...KYYYYK...", ".KKKKKKKKKK.", ".KRRRYYRRRK.", ".KKKKKKKKKK.", "..KRRYYRRK..", "..KRRYYRRK..", "..KRRYYRRK..", "..KrrOOrrK..", "..KKKKKKKK.."],
  teapot: ["............", ".....KK.....", "....KKKK....", "..KKKRRKKK..", ".KKRRRRRRKKK", "KRKRWRRRRKRK", "KRKRWRRRRKRK", ".KKRRRRRRKK.", "..KRRRRRRK..", "..KrrrrrrK..", "...KKKKKK...", "............"],
  pong: ["............", "..KKKKK.....", ".KRRRRRK....", "KRRRRRRRK...", "KRRRRRRRK...", "KRRRRRRRK...", ".KRRRRRK.KK.", "..KKKKK.KWWK", "...KNK..KWWK", "...KNK...KK.", "...KNK......", "...KKK......"],
  toilet: ["............", ".KKKKK......", ".KWWWK......", ".KWWWK......", ".KWWWKKKKKK.", ".KWWWWWWWWWK", ".KKKKKKKKKKK", "..KWWWWWWWK.", "...KWWWWWK..", "....KWWWK...", "...KKKKKKK..", "............"],
  monitor: ["............", ".KKKKKKKKKK.", ".KCCCCCCCCK.", ".KCWCCCCCCK.", ".KCCCCCCCCK.", ".KccccccccK.", ".KccccccccK.", ".KKKKKKKKKK.", ".....KK.....", "....KwwK....", "..KKKKKKKK..", "............"],
  bell: ["............", ".....KK.....", "....KYYK....", "...KYYYYK...", "..KYLYYYYK..", "..KYLYYYYK..", "..KYYYYYYK..", ".KYYYYYYYYK.", ".KOOOOOOOOK.", ".KKKKKKKKKK.", "....KOOK....", ".....KK....."],
  plant: ["............", "..KK....KK..", ".KGGK..KGGK.", ".KGHGKKGHGK.", "..KGGGGGGK..", "...KGgGGK...", "....KggK....", "..KKKKKKKK..", "..KTTTTTTK..", "...KTTTTK...", "...KttttK...", "...KKKKKK..."],
  shirt: ["............", "..KKK..KKK..", ".KBBBKKBBBK.", "KBBBBBBBBBBK", "KBBKBBBBKBBK", ".KKKBBBBKKK.", "...KBBBBK...", "...KBBBBK...", "...KBBBBK...", "...KbbbbK...", "...KKKKKK...", "............"],
  backpack: ["............", "....KKKK....", "...KK..KK...", "..KKKKKKKK..", ".KRRRRRRRRK.", ".KRRRRRRRRK.", ".KRKKKKKKRK.", ".KRKYYYYKRK.", ".KRKYYYYKRK.", ".KRKKKKKKRK.", ".KrrrrrrrrK.", "..KKKKKKKK.."],
  gem: ["............", "............", "..KKKKKKKK..", ".KCWCCCCCcK.", "KCWCCCCCCccK", "KKKKKKKKKKKK", ".KCCCcccccK.", "..KCCccccK..", "...KCcccK...", "....KccK....", ".....KK.....", "............"],
  spark: ["............", ".....KK.....", "....KYYK....", "....KYYK....", ".KKKYLLYKKK.", "KYYYLLLLYYYK", "KYYYLLLLYYYK", ".KKKYLLYKKK.", "....KYYK....", "....KYYK....", ".....KK.....", "............"],
  robot: [".....KK.....", ".....KK.....", "..KKKKKKKK..", ".KwwwwwwwwK.", ".KwCCwwCCwK.", ".KwCCwwCCwK.", ".KwwwwwwwwK.", ".KwKKKKKKwK.", ".KwwwwwwwwK.", "..KKKKKKKK..", "...KK..KK...", "............"],
  i_tacos: ["............", "............", "..KKKKKKKK..", ".KGHRGGHRGK.", ".KHGRHGGRHK.", "KKKKKKKKKKKK", "KYYYYYYYYYYK", "KYOYYYYYYOYK", ".KYYYYYYYYK.", "..KYYYYYYK..", "...KKKKKK...", "............"],
  i_ramen: [".........K..", "........K.K.", ".......K.K..", ".KKKKKKKKKK.", "KMYMYMYMRRMK", "KMMYMYMYRRMK", ".KRRRRRRRRK.", ".KRRRRRRRRK.", "..KRRRRRRK..", "...KrrrrK...", "...KKKKKK...", "............"],
  i_pasta: ["............", "............", "....KKKK....", "..KKYYYYKK..", ".KYYYRRYYYK.", ".KYYRRRRYYK.", "KWKYYRRYYKWK", "KWWKKKKKKWWK", ".KWWWWWWWWK.", "..KKKKKKKK..", "............", "............"],
  sun: [".....WW.....", ".W...WW...W.", "..W......W..", "....KKKK....", "...KYYYYK...", "WW.KYLLYK.WW", "WW.KYLLYK.WW", "...KYYYYK...", "....KKKK....", "..W......W..", ".W...WW...W.", ".....WW....."],
  magnet: ["............", ".KKKK..KKKK.", ".KWWK..KWWK.", ".KKKK..KKKK.", ".KRRK..KRRK.", ".KRRK..KRRK.", ".KRRK..KRRK.", ".KRRKKKKRRK.", ".KRRRRRRRRK.", "..KRRRRRRK..", "...KKKKKK...", "............"],
  star: [".....KK.....", "....KYYK....", "....KYYK....", "KKKKKYYKKKKK", "KYYYYYYYYYYK", ".KYYYLLYYYK.", "..KYYLLYYK..", "..KYYYYYYK..", ".KYYYKKYYYK.", ".KYYK..KYYK.", "KYKK....KKYK", "KK........KK"],
  drop: ["............", ".....KK.....", "....KCCK....", "....KCCK....", "...KCCCCK...", "...KCWCCK...", "..KCWCCCCK..", "..KCWCccCK..", "..KCCcccCK..", "..KCccccCK..", "...KccccK...", "....KKKK...."],
  s_focus: ["....KKKK....", "..KKWWWWKK..", ".KWWRRRRWWK.", ".KWRRWWRRWK.", "KWRRWWWWRRWK", "KWRWWRRWWRWK", "KWRWWRRWWRWK", "KWRRWWWWRRWK", ".KWRRWWRRWK.", ".KWWRRRRWWK.", "..KKWWWWKK..", "....KKKK...."],
  search: ["............", "...KKKK.....", "..K....K....", ".K......K...", ".K......K...", ".K......K...", ".K......K...", "..K....K....", "...KKKKKK...", "........KK..", ".........KK.", "............"],
  j_quick: ["............", "......KKKK..", ".....KYYYK..", "....KYYYK...", "...KYYYK....", "..KYYYKKKK..", "..KYYYYYYK..", "...KKKYYK...", "....KYYK....", "...KYYK.....", "...KYK......", "...KK......."],
  j_std: ["............", "..KKKKKKKK..", ".KnnnMMnnnK.", ".KnnnMMnnnK.", ".KKKKKKKKKK.", ".KNNNMMNNNK.", ".KNNNMMNNNK.", ".KNNNNNNNNK.", ".KNNNNNNNNK.", ".KNNNNNNNNK.", ".KKKKKKKKKK.", "............"],
  s_deskcafe: ["............", "...k..k.....", "....k..k....", "...k..k.....", ".KKKKKKKK...", ".KWWWWWWKKK.", ".KWNNNNWK.K.", ".KWWWWWWKKK.", ".KWWWWWWK...", "..KWWWWK....", ".KKKKKKKK...", "............"],
  s_walkie: ["........K...", "........K...", "...KKKKKK...", "...KkkkkK...", "...KkWWkK...", "...KkWWkK...", "...KkkkkK...", "...KkGkRK...", "...KkkkkK...", "...KkkkkK...", "...KKKKKK...", "............"],
  s_coffee: [".....RR.....", ".....KK.....", "..KKKKKKKK..", "..KwwwwwwK..", "..KwCCwCCK..", "..KwwwwwwK..", "..KwKKKKwK..", "..KKKKKKKK..", ".KKBBBBBBKK.", ".KwKBBBBKwK.", "...KBBBBK...", "...KKKKKK..."],
  s_lockedin: ["............", "...KKKKKK...", "..KVVVVVVK..", ".KVKKKKKKVK.", ".KVK....KVK.", ".KVK....KVK.", "KKKK....KKKK", "KVVK....KVVK", "KVVK....KVVK", "KVVK....KVVK", "KKKK....KKKK", "............"],
  s_billboard: ["............", ".......KK...", ".....KKRK...", "..KKKRRRK.K.", ".KWWKRRRK..K", ".KWWKRRRK.K.", ".KWWKRRRK...", "..KKKRRRK.K.", "..KwKKKRK...", "..KwK..KK...", "..KKK.......", "............"],
  s_music: ["............", "....KKKKKKK.", "....KppppqK.", "....KpKKKqK.", "....KpK.KqK.", "....KpK.KqK.", "..KKKpK.KqK.", ".KppppKKKqK.", ".KpppKKqqqK.", "..KKK.KqqK..", ".......KK...", "............"],
});
const MARK_GLYPH = { me: "🧍", task: "!", greet: "👋", deliver: "📦", mad: "😠", food: "🛵", cigs: "🚬", eat: "🍽️", arrow: "💤" };

const Phone = {
  on: false, path: null, goal: null, want: null, fx: null, marks: [], arrows: [], top: 0, bot: 0, task: 0,
  H: innerHeight, safeT: 0, safeB: 0, probe: null,
  z: 1, cam: null, snapT: 0, touchT: 0, fingers: 0,           // your zoom, where you're looking (null = on you), gesture bookkeeping
  page: "",                                                   // the shop / lunch / jobs / perks / decor page that's open ("" = none)
  stuck: 0, tries: 0, last: null, repath: 0,

  // ---------------------------------------------------------------- is this a phone? how big is the screen really?
  detect() {
    const q = new URLSearchParams(location.search);
    const force = q.has("phone") ? q.get("phone") !== "0" : null;
    const touch = matchMedia("(pointer: coarse)").matches;
    const on = force !== null ? force : (touch && Math.min(innerWidth, innerHeight) <= 600) || innerWidth <= 560;
    if (on !== Phone.on) {
      Phone.on = on; document.body.classList.toggle("phone", on); document.documentElement.classList.toggle("phone", on);
      if (on) { try { Phone.z = clamp(parseFloat(localStorage.getItem("officeDays.zoom2")) || Phone.ZMIN, Phone.ZMIN, 1.9); } catch (e) { Phone.z = Phone.ZMIN; } Phone.H = 0; }
    }
    Phone.layout();
  },
  // An app on the iPhone home screen can report a screen that's one status bar too short, which leaves an empty strip
  // at the bottom. When that's what we see, use the real screen height instead.
  measure() {
    let pr = Phone.probe;
    if (!pr) {
      pr = Phone.probe = document.createElement("div");
      pr.style.cssText = "position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)";
      document.body.appendChild(pr);
    }
    const cs = getComputedStyle(pr); Phone.safeT = parseFloat(cs.paddingTop) || 0; Phone.safeB = parseFloat(cs.paddingBottom) || 0;
    const app = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches;
    let h = innerHeight;
    if (app && innerHeight > innerWidth && Phone.safeT > 0 && screen.height > h && screen.height - h <= Phone.safeT + 4) h = screen.height;
    if (h !== Phone.H) { Phone.H = h; document.documentElement.style.setProperty("--vh", h + "px"); Phone.size(); }
  },
  size() {                           // the canvas fills the real screen
    const d = window.devicePixelRatio || 1, w = Math.round(innerWidth * d), h = Math.round(Phone.H * d);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    cv.style.width = innerWidth + "px"; cv.style.height = Phone.H + "px";
    const s = Math.max(w / MAP_W, h / MAP_H);                     // behind the title screen: the office fills the screen
    baseView = { s, ox: (w - MAP_W * s) / 2, oy: (h - MAP_H * s) / 2 };
    if (G.state === "play" && G.player) baseView = Phone.camView();
    view = { ...baseView };
  },
  scale() { return (window.devicePixelRatio || 1) * Math.min(innerWidth, Phone.H) / 700; },
  layout() {                         // how much of the screen the top band, the tasks and the dock cover
    if (!Phone.on) return;
    Phone.measure();
    const root = document.documentElement.style, hud = $("#hud");
    if (hud && !hud.hidden && !Phone.page) {
      const st = document.querySelector("#hud .stats"), dk = $("#dock"), ck = document.querySelector("#hud .clock"), pj = $("#projects");
      const band = st ? Math.round(st.getBoundingClientRect().bottom + 8) : 0;
      root.setProperty("--ptop", band + "px");                    // the clock sits just under the bars...
      Phone.top = band;                                            // ...which float over the office: the map starts right under the bars
      const mn = $("#hud-money"), ml = mn ? mn.textContent.length : 0;       // a lot of money: smaller digits, so it never runs into the buttons
      if (mn) {
        mn.style.fontSize = ml > 10 ? "12px" : ml > 8 ? "14px" : ml > 6 ? "16px" : "";
        const pill = mn.closest(".money"), box = pill && pill.parentNode;          // the money pill (with its +) never grows out of your card
        if (box && box.clientWidth) for (const f of [14, 12, 11, 10, 9]) { if (pill.offsetWidth <= box.clientWidth) break; mn.style.fontSize = f + "px"; }
      }
      Phone.bot = dk ? Math.round(Phone.H - dk.getBoundingClientRect().top) : 0;
      Phone.task = 0;                                              // the tasks sit next to the day now, not above the dock
      if (Phone.needEl) root.setProperty("--prow", Math.round(Phone.needEl.getBoundingClientRect().top) + "px");       // the bar, the time and the tasks share one row
      root.setProperty("--pclk", (ck ? ck.offsetWidth : 150) + "px");       // ...they start where the day pill ends
      root.setProperty("--pstack", Math.max(Phone.top, ck && ck.offsetParent !== null ? Math.round(ck.getBoundingClientRect().bottom + 4) : 0, pj && pj.offsetHeight ? Math.round(pj.getBoundingClientRect().bottom + 4) : 0, $("#hud-curse") && $("#hud-curse").offsetHeight ? Math.round($("#hud-curse").getBoundingClientRect().bottom + 4) : 0) + "px");   // where the chips end (news pops up under them)
      root.setProperty("--pmap", Phone.top + "px");
      root.setProperty("--pbot", Phone.bot + "px");
      root.setProperty("--ptask", Phone.task + "px");
    }
    root.setProperty("--tourb", (Phone.bot || Phone.safeB + 88) + Phone.task + 12 + "px");     // Lav's bubble: always just above the dock and the tasks
  },

  // ---------------------------------------------------------------- the camera: on you, or where you dragged it; pinch to zoom
  area() {                           // the part of the canvas the map shows in (canvas px)
    const d = window.devicePixelRatio || 1, hid = $("#hud").hidden, t = (hid ? 0 : Phone.top) * d, b = (hid ? 0 : Phone.bot) * d;
    return { d, cw: cv.width, ch: cv.height, t, b, vh: cv.height - t - b, cx: cv.width / 2, cy: t + (cv.height - t - b) / 2 };
  },
  // The office always fills the screen: you can zoom out until it fits from the top band to the dock, never further
  // (no tiny office with empty bars around it). To see the rest you drag.
  // While you play there's a strip of 54px above (the day and your clients sit there) and below (the yellow button): the same on both sides.
  pad() { return G.state === "play" && !$("#hud").hidden ? 54 * Phone.area().d : 0; },
  ZMIN: 0.86,                         // the furthest you can zoom out: the normal view. You zoom in from there and drag around, never further out.
  zmin() { const a = Phone.area(); return Math.max(Phone.ZMIN, Math.max(a.cw / MAP_W, (a.vh - 2 * Phone.pad()) / MAP_H) / Phone.scale()); },
  camView() {
    const a = Phone.area(), s = Phone.scale() * Math.max(Phone.z, Phone.zmin()), p = G.player, c = Phone.cam || { x: p.x, y: p.y - 90 };
    return Phone.fit({ s, ox: a.cx - c.x * s, oy: a.cy - c.y * s });
  },
  follow() { return Phone.camView(); },
  fit(v, T, B) {                     // keep the map filling the space between the top band and the dock (or between T and B)
    const a = Phone.area(), t = T ?? a.t, bEdge = B ?? a.ch - a.b, vh = bEdge - t;
    const mw = MAP_W * v.s, mh = MAP_H * v.s;
    const lift = B === undefined ? Phone.pad() : 0;     // the top rooms can come down under the chips, the bottom rooms up above the yellow button
    return { s: v.s, ox: mw > a.cw ? clamp(v.ox, a.cw - mw, 0) : (a.cw - mw) / 2, oy: mh > vh - 2 * lift ? clamp(v.oy, bEdge - lift - mh, t + lift) : t + (vh - mh) / 2 };
  },
  look(v) {                          // you moved the camera yourself: remember where it's looking, show it right away
    const a = Phone.area(), f = Phone.fit(v);
    Phone.cam = { x: (a.cx - f.ox) / f.s, y: (a.cy - f.oy) / f.s };
    baseView = f; view = { ...f }; Phone.snapT = performance.now() + 120; Phone.touchT = performance.now();
  },
  zoomAt(z, sx, sy, m) {             // zoom, keeping the map point m under the screen point (sx, sy)
    const a = Phone.area();
    Phone.z = clamp(z, Phone.zmin(), 1.9);
    const s = Phone.scale() * Phone.z;
    m = m || { x: (sx * a.d - view.ox) / view.s, y: (sy * a.d - view.oy) / view.s };
    Phone.look({ s, ox: sx * a.d - m.x * s, oy: sy * a.d - m.y * s });
  },
  keepZoom() { try { localStorage.setItem("officeDays.zoom2", Phone.z.toFixed(3)); } catch (e) { /* ignore */ } },     // the pinch is over: your zoom is remembered
  back() { Phone.cam = null; Phone.snapT = 0; },     // glide back to you
  seen(x, y, pad = 30) {             // is this map point on screen (between the band and the dock)?
    const a = Phone.area(), X = view.ox + x * view.s, Y = view.oy + y * view.s, q = pad * a.d;
    return X > q && X < a.cw - q && Y > a.t + q && Y < a.ch - a.b - q;
  },
  home() {                           // the camera always comes back to you
    const idle = performance.now() - Phone.touchT;
    if (!Phone.cam || Phone.fingers || idle < 700 || G.placing) return;       // placing decor: the camera stays where you put it
    const p = G.player, walking = Phone.path || p.moving;
    if (walking ? Phone.seen(p.x, p.y - 60, 20) : idle > 5000 || G.modal) Phone.cam = null;   // looking somewhere else: until you walk into view, or leave it alone
  },
  // the tutorial points at something: zoom in on it, and leave room for Lav's bubble right under it.
  // Two things far apart (both water coolers) would mean zooming out to a tiny office: then it shows the nearest one.
  span() {                           // where Lav's bubble may sit (screen px): never over the top band, never over the nav bar
    const H = Phone.H || innerHeight, hud = !$("#hud").hidden;
    return [hud && Phone.top ? Phone.top + 8 : Phone.safeT + 10, hud && Phone.bot ? H - Phone.bot - 8 : H - Phone.safeB - 10];
  },
  tourView(marks) {
    const a = Phone.area(), card = $("#modal-card"), m = 30, p = G.player;
    const box = (list) => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      list.forEach(([a0, b0, a1, b1]) => {
        const cx = (a0 + a1) / 2, cy = (b0 + b1) / 2, hw = Math.max(55, (a1 - a0) / 2), hh = Math.max(55, (b1 - b0) / 2);
        x0 = Math.min(x0, cx - hw); y0 = Math.min(y0, cy - hh); x1 = Math.max(x1, cx + hw); y1 = Math.max(y1, cy + hh);
      });
      return [x0 - m, y0 - m, x1 + m, y1 + m];
    };
    const [lo, hi] = Phone.span(), ch = card && card.offsetHeight ? card.offsetHeight : 120;
    const T = (lo + 6) * a.d, B = Math.max(T + 150 * a.d, (hi - ch - 32) * a.d), vh = B - T, full = Phone.scale();     // the spot sits above, the bubble under it
    let [x0, y0, x1, y1] = box(marks);
    if (marks.length > 1 && Math.min(a.cw * 0.94 / (x1 - x0), vh * 0.9 / (y1 - y0)) < full * 0.6 && p) {
      const near = [...marks].sort((q, r) => Math.hypot((q[0] + q[2]) / 2 - p.x, (q[1] + q[3]) / 2 - p.y) - Math.hypot((r[0] + r[2]) / 2 - p.x, (r[1] + r[3]) / 2 - p.y))[0];
      [x0, y0, x1, y1] = box([near]); Phone.focus = [near];
    } else Phone.focus = marks;
    const s = Math.min(full * Phone.TOUR_ZOOM, a.cw * 0.94 / (x1 - x0), vh * 0.94 / (y1 - y0));        // closer than you normally play: this is the thing he's talking about
    return Phone.fit({ s, ox: a.cx - ((x0 + x1) / 2) * s, oy: T + vh / 2 - ((y0 + y1) / 2) * s });      // the map still fills the screen
  },
  TOUR_ZOOM: 1.6,

  // ---------------------------------------------------------------- Lav's bubble: in the middle, or right under (or over) what he's talking about
  cardAt(card, r) {                  // r: a rectangle on the screen ({ left, right, top, bottom }), or null = the middle
    const W = innerWidth, H = Phone.H || innerHeight, ch = card.offsetHeight, gap = 26, [lo, hi] = Phone.span();
    let ar = Phone.arrowEl;
    if (!ar) { ar = Phone.arrowEl = document.createElement("i"); ar.id = "tour-arrow"; ar.hidden = true; ar.innerHTML = `<svg viewBox="0 0 22 16"><path d="M11 2 L20 14 H2 Z"/></svg>`; document.body.appendChild(ar); }
    let top = (H - ch) / 2, up = null;
    if (r && r.bottom > 0 && r.top < H) {
      const under = Math.max(r.bottom + gap, r.bottom < lo ? lo + 16 : lo);            // something in the top band: the bubble starts under the band
      const over = Math.min(r.top - gap, r.top > hi ? hi - 16 : hi) - ch;               // something in the nav bar: the bubble sits above the bar
      if (under + ch <= hi) { top = under; up = true; }                                 // under it, the arrow points up at it
      else if (over >= lo) { top = over; up = false; }                                  // no room there: over it
    }
    top = Math.round(clamp(top, lo, Math.max(lo, hi - ch)));
    if (card.style.top !== top + "px") card.style.top = top + "px";
    ar.hidden = up === null; if (up === null) return;
    ar.className = up ? "up" : "down";
    ar.style.left = Math.round(clamp((r.left + r.right) / 2, 30, W - 30)) + "px";
    ar.style.top = Math.round(up ? top - 22 : top + ch + 4) + "px";                     // the arrow hangs on the bubble, so it never drifts
  },
  // map rectangles > where their bright window is on the screen, once the camera v has arrived (not where it is while it glides: the bubble must not jump)
  spotRect(rects, v = view) {
    if (!rects || !rects.length) return null;
    if (rects.length > 1 && Phone.focus && Phone.focus.length === 1 && rects.includes(Phone.focus[0])) rects = Phone.focus;      // several spots far apart: the one the camera went to
    const d = window.devicePixelRatio || 1; let L = 1e9, T = 1e9, R = -1e9, B = -1e9;
    for (const [x0, y0, x1, y1] of rects) {
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = Math.max(55, (x1 - x0) / 2) + 6, hh = Math.max(55, (y1 - y0) / 2) + 6;
      L = Math.min(L, cx - hw); T = Math.min(T, cy - hh); R = Math.max(R, cx + hw); B = Math.max(B, cy + hh);
    }
    return { left: (v.ox + L * v.s) / d, top: (v.oy + T * v.s) / d, right: (v.ox + R * v.s) / d, bottom: (v.oy + B * v.s) / d };
  },
  // ---------------------------------------------------------------- decor: a finger drags the thing you hold
  dragMap() {                        // where the dragged thing stands on the map: under your finger, where you took hold of it
    const f = Phone.dragAt, o = Phone.dragOff || { x: 0, y: 0 };
    return Shop.mouseMap({ clientX: f.x + o.x, clientY: f.y + o.y });
  },
  // ---------------------------------------------------------------- a new game: everything on screen is locked until Lav has explained it
  LOCKS: "#hud-me, #hud .stats > .energy, #hud .clock",
  locked() { return !!(Phone.on && G.state === "play" && G.save && typeof Shop !== "undefined" && !Shop.unlocked()); },

  // ---------------------------------------------------------------- walking a path (update() asks this every step)
  go(to, keep) {
    const p = G.player, dst = nearestFree(to.x, to.y);
    Phone.goal = dst; Phone.path = findPath({ x: p.x, y: p.y }, dst); Phone.tries = 0; Phone.stuck = 0; Phone.last = null;
    if (!keep) Phone.want = null;
  },
  stop() { Phone.path = Phone.goal = Phone.want = null; },
  same(a, b) { return a.kind === b.kind && (a.name || "") === (b.name || "") && (a.i ?? "") === (b.i ?? "") && (a.bag || "") === (b.bag || "") && a.c === b.c && !!a.here === !!b.here && (a.id || "") === (b.id || ""); },
  find(w) {                          // the thing we're walking to, as it is right now (people move, labels change)
    let best = null, bd = 1e9;
    for (const it of interactables()) {
      if (it.r <= 1 || it.r >= 9999 || !Phone.same(it, w)) continue;
      const d = Math.hypot(it.x - w.x, it.y - w.y); if (d < bd) { bd = d; best = it; }
    }
    return best;
  },
  steer(dt) {
    if (!Phone.on || !Phone.path) return null;
    const p = G.player;
    if (Phone.want) {
      const it = Phone.find(Phone.want);
      if (!it) { Phone.stop(); return null; }
      if (Math.hypot(it.x - p.x, it.y - p.y) < it.r * 0.85) { Phone.stop(); interact(it); return null; }    // in reach: do it
      Phone.repath -= dt;
      if (Phone.repath <= 0 && Math.hypot(it.x - Phone.want.x, it.y - Phone.want.y) > 30) { Phone.want = it; Phone.repath = 0.6; Phone.go(it, true); }
    }
    let w = Phone.path[0];
    while (w && Math.hypot(w.x - p.x, w.y - p.y) < 8) { Phone.path.shift(); w = Phone.path[0]; }
    if (!w) {
      const it = Phone.want && Phone.find(Phone.want);
      Phone.stop();
      if (it && Math.hypot(it.x - p.x, it.y - p.y) < it.r) interact(it);
      return null;
    }
    const moved = Phone.last ? Math.hypot(p.x - Phone.last.x, p.y - Phone.last.y) : 1;
    Phone.last = { x: p.x, y: p.y };
    Phone.stuck = moved < 0.4 && !G.sitting ? Phone.stuck + dt : 0;
    if (Phone.stuck > 0.45) {                       // something's in the way: find another way, then give up
      Phone.stuck = 0;
      if (++Phone.tries > 2) { Phone.stop(); return null; }
      Phone.path = findPath({ x: p.x, y: p.y }, Phone.goal);
      w = Phone.path[0]; if (!w) return null;
    }
    const dx = w.x - p.x, dy = w.y - p.y, L = Math.hypot(dx, dy) || 1;
    return { x: dx / L, y: dy / L, d: L };          // d: how far the next corner is (a fast walker stops right on it, never past it)
  },

  // ---------------------------------------------------------------- what did you tap?
  pick(x, y, extra = 0) {
    let best = null, bd = 1e9;
    const me = G.save.char;
    for (const it of interactables()) {
      if (it.r <= 1 || it.r >= 9999) continue;
      let anchors, rad = 85 + extra;
      if (it.kind === "npc" && !it.here) { const w = G.world.npcs[it.name]; anchors = [[w.sitX + 72, w.sitY + 80]]; }
      else if (it.kind === "desk" || it.kind === "sitdesk") { const w = G.world.npcs[me]; anchors = [[w.sitX + 72, w.sitY + 80]]; }
      else if (it.kind === "client" || (it.kind === "npc" && it.here)) { anchors = [[it.x, it.y - 90], [it.x, it.y - 30]]; rad = 95 + extra; }   // head to feet, standing or seated
      else anchors = [[it.x, it.y - 60]];
      for (const [ax, ay] of anchors) { const d = Math.hypot(x - ax, y - ay); if (d < rad && d < bd) { bd = d; best = it; } }
    }
    return best;
  },
  free() { return G.state === "play" && !G.modal && !G.placing && !G.eating && !G.busy; },
  walkTo(it) {                       // go to a thing and do it when you get there
    const p = G.player; Phone.fx = { x: it.x, y: it.y, t: 0, hit: true };
    if (Math.hypot(it.x - p.x, it.y - p.y) < it.r * 0.85) { Phone.stop(); return interact(it); }
    Phone.want = it; Phone.repath = 0.6; Phone.go(it, true);
  },
  goTask(p, who) {                   // a task chip: walk to where that task is done (who: that teammate's task)
    if (!Phone.free() || !p) return;
    const S = p.stage >= 0 && !p.ready ? p.stages[p.stage] : null;
    const me = G.save.char, t = S ? (who && S.find((x) => x.who === who && !x.done)) || S.find((x) => !x.done) || S[0] : null, pl = G.player;
    if (G.sitting) {
      if (t && t.who === me && G.sitting.where === "desk" && G.prompt) { sfx("pop"); return interact(G.prompt); }
      standUp();
    }
    let best = null, bd = 1e9;
    for (const it of interactables()) {
      if (it.r <= 1 || it.r >= 9999) continue;
      const ok = !t ? it.kind === "client" && it.c === p.client : t.who === me ? it.kind === "desk" : it.kind === "npc" && it.name === t.who;
      if (!ok) continue;
      const d = Math.hypot(it.x - pl.x, it.y - pl.y) - (it.here ? 1e5 : 0);       // someone on a break: go to them, not their empty desk
      if (d < bd) { bd = d; best = it; }
    }
    if (best) { sfx("pop"); Phone.back(); Phone.walkTo(best); }
  },
  tap(cx, cy) {
    if (!Phone.free()) return;
    for (const a of Phone.arrows) if (Math.hypot(cx - a.cx, cy - a.cy) < 36) {        // an edge pin: go to whoever its marker belongs to
      sfx("pop"); Phone.back();
      if (a.kind === "me") return;                                                    // "you are over there": just look at you again
      if (a.kind === "task" && a.who) {                                               // a face: that person (or your own desk), never their neighbour
        const me = G.save.char; let to = null, td = 1e9;
        for (const c of interactables()) {
          if (c.r <= 1 || c.r >= 9999 || !(a.who === me ? c.kind === "desk" : c.kind === "npc" && c.name === a.who)) continue;
          const d = Math.hypot(c.x - G.player.x, c.y - G.player.y) - (c.here ? 1e5 : 0);
          if (d < td) { td = d; to = c; }
        }
        if (to) return Phone.walkTo(to);
      }
      let it = null, bd = 240;
      for (const c of interactables()) {
        if (c.r <= 1 || c.r >= 9999) continue;
        const w = c.kind === "npc" && !c.here && G.world.npcs[c.name];
        const d = Math.min(Math.hypot(c.x - a.x, c.y - a.y), w ? Math.hypot(w.sitX + 72 - a.x, w.sitY + 80 - a.y) : 1e9);
        if (d < bd) { bd = d; it = c; }
      }
      if (!it) return Phone.toward(a.x, a.y + 60, 0);
      return Phone.walkTo(it);
    }
    const d = window.devicePixelRatio || 1, m = { x: (cx * d - view.ox) / view.s, y: (cy * d - view.oy) / view.s };
    if (G.sitting) {
      if (Math.hypot(m.x - G.player.x, m.y - (G.player.y - 90)) < 120 && G.prompt) { sfx("pop"); return interact(G.prompt); }   // your seat: work / eat / get up
      standUp();
    }
    Phone.toward(m.x, m.y, 0);
  },
  toward(x, y, extra) {
    const it = Phone.pick(x, y, extra);
    if (it) return Phone.walkTo(it);
    Phone.fx = { x, y, t: 0, hit: false };
    Phone.go({ x, y });
  },

  // ---------------------------------------------------------------- pictures instead of "!": the face of who you're going to, one icon for every client
  PIX: { eat: ["............", "...KKKKKK...", "..KTTTTTTK..", ".KTMTTMTTTK.", ".KTTTTTTTTK.", ".KKKKKKKKKK.", ".KGHGGHGGGK.", ".KNNNNNNNNK.", ".KYYYYYYYYK.", ".KTTTTTTTTK.", "..KKKKKKKK..", "............"], mad: ["...KKKKKK...", "..KRRRRRRK..", ".KRRRRRRRRK.", "KRKKRRRRKKRK", "KRRKKRRKKRRK", "KRRKWRRWKRRK", "KRRRRRRRRRRK", "KRRRKKKKRRRK", "KRRKRRRRKRRK", ".KRRRRRRRRK.", "..KRRRRRRK..", "...KKKKKK..."], food: ["............", "....KKKK....", "...K....K...", "..KKKKKKKK..", "..KBBBBBBK..", "..KBWBBWBK..", "..KBBBBBBK..", "..KBWWWWBK..", "..KBBBBBBK..", "..KbbbbbbK..", "..KKKKKKKK..", "............"], cigs: ["............", "...w........", "....w.......", "...w........", "....w.......", "............", ".KKKKKKKKKK.", ".KRWWWWWTTK.", ".KRWWWWWTTK.", ".KKKKKKKKKK.", "............", "............"], arrow: ["............", ".KKKKKK.....", ".....KK.....", "....KK......", "...KK.......", "..KK...KKKK.", ".KKKKKK..KK.", "........KK..", ".......KK...", ".......KKKK.", "............", "............"],
    done: ["............", "............", ".........KK.", "........KWWK", ".......KWWK.", ".KK...KWWK..", "KWWK.KWWK...", ".KWWKWWK....", "..KWWWK.....", "...KWK......", "....K.......", "............"],
    hi: ["...........", "..KKKKKKK..", ".KWWWWWWWK.", ".KWWWWWWWK.", ".KWKWKWKWK.", ".KWWWWWWWK.", ".KWWWWWWWK.", "..KWWKKKK..", "..KWK......", "..KK.......", "..........."],
    client: ["............", "....KKKK....", "...KK..KK...", ".KKKKKKKKKK.", ".KTTTTTTTTK.", ".KTTTTTTTTK.", ".KKKKWWKKKK.", ".KttKWWKttK.", ".KttttttttK.", ".KKKKKKKKKK.", "............", "............"] },
  pics: {},
  ART: { sun: ["......YYYY......", "......YYYY......", "..YY........YY..", "..YY.OOOOOO.YY..", "....OYYYYYYO....", "...OYLLYYYYYO...", "...OYLYYYYYYO...", "YY.OYYYYYYYYO.YY", "YY.OYYYYYYYYO.YY", "...OYYYYYYYPO...", "...OYYYYYYPPO...", "....OYYYPPPO....", "..YY.OOOOOO.YY..", "..YY........YY..", "......YYYY......", "......YYYY......"],
    moon: ["....MMMM....", "..MMMMMMMM..", ".MMMMmMMMMM.", ".MMMMMMMMmM.", "MMMmMMMMMMMM", "MMmmMMMMMMMM", "MMMMMMMMmMMM", "MMMMMMMMMMMM", ".MMMMMmmMMM.", ".MMMMMmMMMM.", "..MMMMMMMM..", "....MMMM...."] },
  art(k) {                           // a big flat pixel picture (no outline shadow): the sun and the moon between two days
    const g = Phone.ART[k], n = g.length; let px = "";
    g.forEach((row, y) => [...row].forEach((c, x) => { if (c !== ".") px += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${Shop.PAL[c]}"/>`; }));
    return `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" aria-hidden="true">${px}</svg>`;
  },
  em(k) { return `<span class="emo">${Shop.icon(k)}</span>`; },          // one of our icons inside a line of text, as big as the letters
  EMO: { "💡": "bulb", "❤": "heart", "🐛": "bug", "🗄": "database", "🎨": "palette", "🎈": "balloon", "🥂": "gem", "🌻": "flower", "🧒": "teddy", "🎓": "gradcap", "👪": "people", "🎮": "gamepad", "🏃": "dumbbell",
    "🧳": "suitcase", "📱": "phone", "🎬": "clapper", "🌐": "globe", "📲": "app", "🏷": "tag", "📄": "page", "📸": "camera", "🐾": "paw", "📍": "pin", "✉": "=", "✂": "=", "🖼": "=", "👍": "=", "😊": "=", "✖": "=✕",
    "💰": "coin", "💵": "coin", "💸": "coin", "🪙": "coin", "⚡": "j_quick", "💧": "drop", "☕": "s_coffee", "⭐": "star", "🌟": "star", "👑": "crown", "👟": "shoe",
    "👥": "people", "🤝": "people", "👤": "people", "🧑‍💻": "people", "📦": "j_std", "🎁": "gift", "🐈": "i_nona", "🐱": "i_nona", "🍀": "i_lucky", "🛒": "shop", "🔒": "lock", "🔐": "lock",
    "🫖": "teapot", "🏓": "pong", "🚽": "toilet", "🛵": "takeout", "📚": "i_course", "🎧": "i_playlist", "🎵": "i_playlist", "🎶": "i_playlist", "📣": "i_flyers", "🚬": "i_cigs",
    "🧊": "i_ice", "🫘": "i_beans", "🫙": "i_jug", "🧺": "i_groceries", "🖥": "monitor", "💻": "monitor", "🛎": "bell", "🪴": "plant", "🌿": "plant", "👕": "shirt", "🎒": "backpack",
    "🌙": "sleep", "😴": "sleep", "☀": "sun", "🌅": "sun", "📻": "s_walkie", "🔋": "battery", "💬": "chat", "🎰": "slot", "🧾": "cheque", "🚀": "agency", "📋": "jobs", "⚙": "gear",
    "⏳": "alarm", "⏰": "alarm", "⏱": "alarm", "💎": "gem", "✨": "spark", "🎉": "spark", "🤖": "robot", "🔍": "search", "🏠": "home",
    "🍔": "i_burgers", "🍕": "i_pizza", "🌯": "i_wraps", "🍣": "i_sushi", "🥩": "i_steak", "🌮": "i_tacos", "🍜": "i_ramen", "🍝": "i_pasta", "🍪": "i_cookie", "🍫": "i_chocolate",
    "🍌": "i_banana", "🥐": "i_croissant", "🍩": "i_donut", "🥤": "i_soda", "🧃": "i_juice", "🧋": "i_bubbletea", "🥛": "i_milk", "🥥": "i_coconut", "🐟": "i_treats", "✅": "=✓" },
  // ---------------------------------------------------------------- the store: tap your card in the top band
  // Real purchases and videos need the App Store version of the game. Until then every button only says "coming soon": nothing is paid, nothing is given.
  PACKS: [
    { name: "Pocket money",    days: 2,   price: "0.99",  pic: "coin",         w: 44 },
    { name: "Pile of coins",   days: 8,   price: "2.99",  pic: "coin3",        w: 76 },
    { name: "Treasure chest",  days: 30,  price: "6.99",  pic: "chest_closed", w: 72, tag: "Popular" },
    { name: "Full vault",      days: 120, price: "14.99", pic: "chest_open",   w: 72, tag: "Best value" },
  ],
  reopen(pg) { const f = { shop: () => Shop.open(), office: () => Office.open(), agency: () => Agency.open(), jobs: () => Jobs.open(), food: () => Shop.foodMenu(), stats: () => Phone.stats() }[pg]; if (f) f(); },
  toStore() { const pg = Phone.page; if (UI.onEsc) UI.onEsc(); else UI.close(); Phone.store(pg); },      // from the money pill of the page you are on
  store(from) {
    Phone.stop();
    const sv = G.save, day = Math.max(2000, sv.lastEarned || 0);
    const nice = (n) => { const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) - 1)); return Math.round(n / p) * p; };      // two leading digits, the rest zeros
    const cash = (days) => bigMoney(nice(day * days));
    const eur = (p) => `<i class="bk-eu">€</i>${p}`;
    const row = (ic, c, title, sub, btn, k) => `<div class="bk-row">${icTile(ic, c)}<span class="bk-txt"><b>${title}</b><small>${sub}</small></span><button class="bk-btn ${k}" data-soon="1">${btn}</button></div>`;
    const card = UI.win({ icon: Shop.icon("coin"), title: "Store", theme: "t-pause pz3 t-bank", wide: false,
      body: `<div class="bk">
        <button class="bk-hero" data-soon="1"><img src="assets/ui/chest_open.png?v=1" alt=""><span class="bk-htxt"><i>Starter pack</i><b>${cash(15)}</b><small>One time only</small></span><em>${eur("1.99")}</em></button>
        <h4>Free</h4>
        ${row("play", "#8a5cf6", `+${cash(0.25)}`, "Watch a short video", "Watch", "free")}
        ${row("battery", "#1fa7a0", "Refill all bars", "Energy, water and food", "Watch", "free")}
        <h4>Cash</h4>
        <div class="bk-grid">${Phone.PACKS.map((p) => `<button class="bk-pack${p.tag ? " top" : ""}" data-soon="1">${p.tag ? `<i class="bk-tag">${p.tag}</i>` : ""}
          <span class="bk-art"><img src="assets/ui/${p.pic}.png?v=1" style="width:${p.w}px" alt=""></span><b>${cash(p.days)}</b><small>${p.name}</small><em>${eur(p.price)}</em></button>`).join("")}</div>
      </div>` });
    if (from) { const ic = card.querySelector(".win-ic"); ic.innerHTML = Shop.icon("back"); ic.classList.add("back"); ic.setAttribute("role", "button"); ic.title = "Back"; ic.onclick = () => { sfx("pop"); UI.close(); Phone.reopen(from); }; }
    const bk = card.querySelector(".bk");
    bk.addEventListener("click", (e) => {
      if (!e.target.closest("[data-soon]")) return;
      sfx("pop");
      const old = bk.querySelector(".bk-toast"); if (old) old.remove();
      bk.insertAdjacentHTML("beforeend", `<div class="bk-toast"><b>Coming soon</b><span>Purchases and videos arrive with the App Store version.</span></div>`);
      const t = bk.querySelector(".bk-toast"); setTimeout(() => { if (t.isConnected) t.remove(); }, 2600);
    });
  },
  // ---------------------------------------------------------------- My stats: tap your face in the top band (or Pause → My stats)
  stats() {
    Phone.stop();
    const sv = G.save, t = G.today || {};
    const pc = (m) => Math.max(0, Math.round((m - 1) * 100));
    // one number per thing you care about: everything that feeds it, added up
    const cash = pc(Prog.levelPay() * (1 + Shop.vibe()) * Boost.mult("pay") * (Prog.has("talker") ? 1.15 : 1) * (Prog.unlocked("legend") ? 1.2 : 1) * (1 + (t.lunchPay || 0)))
      + pc(Prog.tipMult()) + (Prog.has("cheque") ? 10 : 0) + (Prog.has("interest") ? 5 : 0);
    // six rows, all the same size: what it is, what it does in plain words, how much
    const rows = [
      ["coins", "Money", "Extra pay from every client", cash, "#2fb36b"],
      ["star", "XP", "Extra XP, so you level up faster", pc((Prog.has("learner") ? 1.2 : 1) * Boost.mult("xp")), "#8a5cf6"],
      ["people", "Clients", "More clients walk in each day", pc(Boost.mult("flow") * Agency.clientFlow()) + pc((Prog.has("vipmag") ? 2 : 1) * Boost.mult("vip")), "#3d7be0"],
      ["alarm", "Patience", "Clients wait longer before leaving", pc(Boost.mult("calm") / (Prog.has("vibes") ? 0.75 : 1)), "#e0578f"],
      ["j_quick", "Stamina", "Your energy and hunger drop slower", Math.round((pc(1 / (Prog.energyDrain() * (t.lunchEnergy || 1))) + pc(1 / Prog.hungerDrain())) / 2), "#f08a24"],
      ["shoe", "Speed", "You walk and work faster", pc(Boost.mult("walk") * Prog.speed()) + pc(Boost.mult("speed")), "#1fa7a0"],
    ];
    const own = Prog.myPerks();
    const card = UI.win({ icon: Shop.icon("star", true), title: "My stats", theme: "t-pause pz3 t-bank t-stats", wide: false, wallet: false,
      body: `<div class="bk st">
        <div class="sx-me">
          <div class="sx-who"><img src="${portraitURL(sv.char)}" alt=""><span><b>${sv.char}</b><small>${rankOf(sv.level)}</small></span><em>Level<b>${sv.level}<i>/${Prog.MAX_LEVEL}</i></b></em></div>
          <button class="sx-cash" data-store="1">${Shop.icon("coin")}<b>${money(sv.money)}</b><i class="me-plus">+</i></button>
        </div>
        <h4>Your bonuses</h4>
        <div class="sx-list">${rows.map(([ic, l, say, n, c]) => `<div class="sx-r ${n ? "" : "zero"}">${icTile(ic, c)}<span><b>${l}</b><small>${say}</small></span><em>+${n}%</em></div>`).join("")}</div>
        <h4>My perks <i>${own.length}</i></h4>
        ${own.length ? own.map((id) => `<div class="bk-row">${perkIc(id)}<span class="bk-txt"><b>${PERKS[id].name}</b><small>${perkText(id)}</small></span></div>`).join("") : `<p class="st-none">No perks yet. You pick one at every level-up.</p>`}
      </div>` });
    card.querySelector("[data-store]").onclick = () => { sfx("pop"); UI.close(); Phone.store("stats"); };
  },
  pix(k) {                           // a small pixel icon as a canvas
    if (Phone.pics[k]) return Phone.pics[k];
    const g = Phone.PIX[k], c = document.createElement("canvas"), x = c.getContext("2d"); c.width = c.height = g.length * 4;
    g.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== ".") { x.fillStyle = Shop.PAL[ch]; x.fillRect(i * 4, j * 4, 4, 4); } }));
    return Phone.pics[k] = c;
  },
  face(n) { const k = "f:" + n; return Phone.pics[k] || (G.img[n] ? Phone.pics[k] = portraitCanvas(G.img[n], 64) : null); },
  markPic(kind, who) {               // what goes in the bubble: { face } or { icon }, or null for the usual glyph
    if (kind === "task" && who) { const f = Phone.face(who); return f ? { face: f } : null; }
    if (kind === "me") { const f = Phone.face(G.save.char); return f ? { face: f } : null; }
    if (kind === "deliver") return { icon: Phone.pix("done") };           // their project is ready: a check in a green circle
    if (kind === "greet") return { icon: Phone.pix("hi") };
    if (Phone.PIX[kind]) return { icon: Phone.pix(kind) };           // lunch, a courier, a smoke, a nap, an angry client: pixel pictures, not emojis
    return null;
  },
  putPic(pic, X, Y, r) {             // into a bubble of radius r around (X, Y)
    ctx.save(); ctx.imageSmoothingEnabled = false;
    if (pic.face) {
      ctx.beginPath(); ctx.arc(X, Y, r, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = "#fff8ef"; ctx.fillRect(X - r, Y - r, r * 2, r * 2);
      ctx.drawImage(pic.face, X - r, Y - r * 0.92, r * 2, r * 2);
    } else { const q = r * 1.5; ctx.drawImage(pic.icon, X - q / 2, Y - q / 2 + q * 0.04, q, q); }
    ctx.restore();
  },
  bubble(x, y, kind, t, up, pic) {   // the same marker as on a computer, a bit bigger, with a picture in it
    const { s, ox, oy } = view, d = window.devicePixelRatio || 1, bob = Math.sin(t * 5) * 6, k = up ? -1 : 1;
    const R = Math.max(25 * s, 19 * d), X = ox + x * s, Y = oy + (y + bob) * s - k * (R - 22 * s);     // the tip of the tail stays where it was
    ctx.fillStyle = kind === "deliver" ? "#5fd08a" : "#ffcf4a"; ctx.strokeStyle = "#3a2e3f"; ctx.lineWidth = Math.max(4 * s, 2.5 * d);
    ctx.beginPath(); ctx.moveTo(X - 8 * s, Y + k * (R - 3 * s)); ctx.lineTo(X, Y + k * (R + 11 * s)); ctx.lineTo(X + 8 * s, Y + k * (R - 3 * s)); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(X, Y, R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    Phone.putPic(pic, X, Y, pic.face ? R - ctx.lineWidth * 1.4 : R);
  },

  // ---------------------------------------------------------------- one bar for energy, water and food: it shows the weakest of the three, its icon says which
  NEED: { rest: ["j_quick", "Rest"], water: ["drop", "Drink water"], food: ["i_burgers", "Eat"] },
  needBar() {
    const el = Phone.needEl; if (!el || !Phone.on || G.state !== "play" || !G.save) return;
    const v = { food: G.hunger }, k = "food";                      // only hunger is a need now
    if (el.dataset.k !== k) { el.dataset.k = k; el.querySelector(".ph-ic").innerHTML = Shop.icon(Phone.NEED[k][0]); }
    const val = Math.max(0, Math.min(100, v[k]));
    el.querySelector(".bar i").style.width = val + "%"; el.classList.toggle("low", val < 25); el.classList.toggle("empty", val <= 0.5);
    const rk = $("#hud-rank"), d = "Day " + curDay(); if (rk && rk.dataset.day !== d) rk.dataset.day = d;
  },
  // ---------------------------------------------------------------- the action row above the nav bar: what is right here (left) · your next step (right) · the radio
  needOf(it) {                       // is this for resting, drinking or eating?
    const k = it.kind;
    if (k === "couch" || k === "bag") return "rest";
    if (k === "water" || k === "jug") return "water";
    if (/^shop:(eat|here|snack)$/.test(k) || (k === "npc" && /order food/.test(it.label))) return "food";
    return null;
  },
  urgent() { return G.hunger <= 5 ? "food" : null; },     // a need that can't wait becomes your next step
  needSpot(n) {                      // the closest place to fix that need
    const p = G.player; let best = null, bd = 1e9, out = null;
    for (const it of interactables()) {
      if (it.r >= 9999) continue;
      if (n === "water" && it.kind === "waterout") out = out || it;
      if (Phone.needOf(it) !== n) continue;
      const d = Math.hypot(it.x - p.x, it.y - p.y);
      if (d < bd) { bd = d; best = it; }
    }
    return best || out;
  },
  actLabel(it) {                     // a short name for the thing you're standing next to
    const k = it.kind, n = Phone.needOf(it);
    if (k === "npc" && n) return "Order food";
    if (n) return k === "jug" ? "Swap the jug" : k === "shop:snack" ? "Grab a snack" : Phone.NEED[n][1];
    if (k === "npc") return `Talk to ${it.name}`;
    if (k === "desk") return "Do your task";
    if (k === "client") { const p = it.c.proj; return p.stage < 0 ? `Greet ${it.c.name}` : p.ready ? `Deliver to ${it.c.name}` : it.c.coffee < 97 ? "Top up coffee" : `Chat with ${it.c.name}`; }
    const M = { getup: "Get up", sitdesk: "Sit at desk", coffee: "Grab a coffee", waterout: "Water is out", wc: "Bathroom", pong: "Ping pong", "shop:stool": "Sit at table", "shop:pet": "Pet Nona" };
    return M[k] || it.label.replace(/<[^>]+>/g, "").replace(/\s*[:(].*$/, "").trim();
  },
  chipFit() {                        // the client chips sit at the end of the top row; if a name doesn't fit there, they drop under the row (a name is never cut)
    const p = $("#projects"), ck = document.querySelector("#hud .clock");
    if (!Phone.on || !p || !ck || !p.firstElementChild) return;
    const room = $("#hud").getBoundingClientRect().right - ck.getBoundingClientRect().right - 22;
    let w = 0; for (const c of p.children) w = Math.max(w, c.getBoundingClientRect().width);
    p.classList.toggle("under", w > room);
  },
  actRow() {
    const box = Phone.actEl; if (!box) return;
    Phone.needBar();
    if (!(Phone.on && G.state === "play" && G.save && !G.modal && !G.placing && !G.eating && !G.busy)) { box.hidden = true; Phone.actList = []; return; }
    const tut = Tut.on() || !!(G.tourMarks && G.tourMarks.length), me = G.save.char;
    const near = G.prompt && G.prompt.kind !== "radio" ? G.prompt : null;
    const urg = tut ? null : Phone.urgent(), nt = tut || urg ? null : Phone.nextTask();
    const list = []; let same = false;
    if (urg) {                                                            // out of energy (or water, or food): that is the task now
      same = !!near && Phone.needOf(near) === urg;
      list.push({ id: "urg:" + urg, cls: "main", ic: Phone.NEED[urg][0], txt: same ? Phone.actLabel(near) : Phone.NEED[urg][1], go: () => {
        if (same) { Phone.stop(); return interact(near); }
        const to = Phone.needSpot(urg);
        if (to) { if (G.sitting) standUp(); Phone.back(); return Phone.walkTo(to); }
        Shop.open(SNACKS.some((x) => (G.save.bag[x.id] || 0) > 0 && x.fx) ? "bag" : null);          // nothing to eat in the office: your bag, or the shop
      } });
    } else if (nt) {
      const who = nt.who, cn = nt.p.client.name, wait = nt.kind === "wait", ap = wait ? Agency.autoProgress(who) : null;
      same = !!near && (nt.kind === "task" || wait ? (who === me ? near.kind === "desk" && !!near.task : near.kind === "npc" && near.name === who && !!near.task) : near.kind === "client" && near.c === nt.p.client);
      const txt = wait ? (same ? "Do it yourself" : `${who} is working${ap != null ? ` · ${Math.round(ap * 100)}%` : "…"}`)       // the team is on it: you can still walk over and take over
        : nt.kind === "pay" ? `Deliver to ${cn}` : nt.kind === "hi" ? `Greet ${cn}` : who === me ? (same ? "Do your task" : "Walk to desk") : same ? `Talk to ${who}` : `Walk to ${who}`;
      list.push({ id: "next:" + nt.kind, cls: "main" + (nt.kind === "pay" ? " pay" : "") + (wait && !same ? " wait" : ""), face: who ? portraitURL(who) : clientPortraitURL(nt.p.client.idx), txt,
        go: () => { if (same) { Phone.stop(); return interact(near); } Phone.goTask(nt.p, who); } });
      if ((nt.kind === "task" || wait) && who !== me && Agency.has("walkie")) {       // the radio: always next to the button while the task is a teammate's (faded when it can't be used)
        const left = Agency.radioMax() - (G.today.radio || 0), st = G.npc[who];
        const r = activeTasks().find((x) => x.t.who === who && x.p === nt.p) || activeTasks().find((x) => x.t.who === who);
        const why = left <= 0 ? "No radio calls left today." : !st || st.state !== "sit" ? `${who} isn't at their desk right now.` : !r ? "Nothing to radio right now." : "";
        const ok = same || !why;
        list.push({ id: "radio", cls: "radio" + (ok ? "" : " off"), ic: "s_walkie", txt: "", n: left === Infinity ? "" : Math.max(0, left), go: () => {
          if (same) { Phone.stop(); return interact(near); }
          if (!ok) { sfx("bad"); return toast(`📻 ${why}`); }
          Phone.stop(); interact({ kind: "radio", task: r, name: who, x: G.player.x, y: G.player.y, r: 1 });
        } });
      }
    }
    if (near && !same && !(near.kind === "client" && Agency.mgrOn(near.c))) {      // something else is right here: it sits on top of the yellow button
      const n = Phone.needOf(near);
      list.unshift({ id: "near", cls: n ? "need " + n : mainStep(near) ? "main" : "side", ic: n ? Phone.NEED[n][0] : "", txt: Phone.actLabel(near), go: () => { Phone.stop(); interact(near); } });
    }
    Phone.actList = list;
    const key = list.map((a) => [a.id, a.cls, a.txt, a.n ?? ""].join("|")).join("~");
    if (box.dataset.k !== key) {
      box.dataset.k = key; box.className = "";
      const btn = (a) => `<button class="act ${a.cls}" data-i="${list.indexOf(a)}">${a.face ? `<img src="${a.face}" alt="">` : a.ic ? Shop.icon(a.ic) : ""}${a.txt ? `<b>${a.txt}</b>` : ""}${a.n !== "" && a.n != null ? `<i>${a.n}</i>` : ""}</button>`;
      const up = list.length > 1 ? list.filter((a) => a.id === "near") : [];
      box.innerHTML = (up.length ? `<div class="ar-up">${up.map(btn).join("")}</div>` : "") + `<div class="ar-row">${list.filter((a) => !up.includes(a)).map(btn).join("")}</div>`;
    }
    box.hidden = !list.length;
  },

  // ---------------------------------------------------------------- "what now?": one button that always knows your next step
  nextTask() {                       // get paid first, then whoever is running out of patience, then say hi to someone new
    if (!G.projects || !G.save) return null;
    const me = G.save.char; let best = null, bs = 1e9, wait = null;
    for (const p of G.projects) {
      const c = p.client; if (!c || c.leaving || c.mad || Agency.mgrOn(c)) continue;
      let sc, who = null;
      if (p.ready) { if (!c.sat) continue; sc = -1e6 + patienceLeft(c); }
      else if (p.stage < 0) { if (!c.sat) continue; sc = 1e6; }
      else {
        const open = p.stages[p.stage].filter((x) => !x.done);
        const t = open.find((x) => x.who === me || Agency.lv(x.who) < 5);          // a level 5+ teammate does theirs on their own
        if (!t) { if (open.length && !wait) wait = { p, who: open[0].who, kind: "wait" }; continue; }
        const st = G.npc[t.who]; who = t.who;
        sc = patienceLeft(c) + (st && st.state !== "sit" ? 5e5 : 0);                // someone on a break: only when there's nothing else
      }
      if (sc < bs) { bs = sc; best = { p, who, kind: p.ready ? "pay" : p.stage < 0 ? "hi" : "task" }; }
    }
    return best || wait;                // nothing for you to do: who is working on it
  },
  nextBtn() {
    const b = Phone.nextEl; if (!b) return;
    const n = Phone.on && G.state === "play" && !G.modal && !G.placing && !G.eating && !G.busy && !Tut.on() && !(G.tourMarks && G.tourMarks.length) ? Phone.nextTask() : null;
    Phone.next = n && n.kind !== "wait" ? n : null; b.hidden = !Phone.next; if (!Phone.next) return;
    const cn = n.p.client.name, me = n.who === G.save.char;
    const txt = n.kind === "pay" ? `Deliver to ${cn}` : n.kind === "hi" ? `Greet ${cn}` : me ? "Do your task" : `Go to ${n.who}`;
    const key = n.kind + ":" + txt;
    if (b.dataset.k !== key) {
      b.dataset.k = key; b.className = n.kind;
      b.innerHTML = `<img src="${n.who ? portraitURL(n.who) : clientPortraitURL(n.p.client.idx)}" alt=""><span><small>${n.kind === "pay" ? "GET PAID" : "NEXT STEP"}</small><b>${txt}</b></span><i>›</i>`;
    }
  },

  // ---------------------------------------------------------------- drawn over the map: the tap ring, the edge arrows
  draw(t) {
    if (!Phone.on || G.state !== "play") { Phone.arrows = []; return; }
    const d = window.devicePixelRatio || 1, { s, ox, oy } = view;
    if (Phone.fx) {
      const f = Phone.fx; f.t += 1 / 60;
      if (f.t > 0.5) Phone.fx = null;
      else {
        const k = f.t / 0.5; ctx.strokeStyle = f.hit ? `rgba(255,210,63,${1 - k})` : `rgba(255,255,255,${0.9 - k})`; ctx.lineWidth = 4 * d;
        ctx.beginPath(); ctx.ellipse(ox + f.x * s, oy + f.y * s, (14 + 30 * k) * d, (7 + 15 * k) * d, 0, 0, Math.PI * 2); ctx.stroke();
      }
    }
    const pad = 34 * d, L = pad, R = cv.width - pad, T = (Phone.top + 40) * d + pad, B = cv.height - (Phone.bot + 54) * d - pad;
    const cx = (L + R) / 2, cy = (T + B) / 2;
    Phone.arrows = [];
    const pl = G.player;
    if (Phone.cam && pl && !Phone.seen(pl.x, pl.y - 60, 0)) Phone.marks.push({ x: pl.x, y: pl.y - 120, kind: "me" });
    for (const m of Phone.marks) {
      if (!MARK_GLYPH[m.kind]) continue;
      const X = ox + m.x * s, Y = oy + (m.y + 60) * s;
      if (X > L - pad && X < R + pad && Y > T - pad && Y < B + pad) continue;        // on screen: its own marker is enough
      const dx = X - cx, dy = Y - cy;
      const k = Math.min(dx ? (dx > 0 ? R - cx : L - cx) / dx : 1e9, dy ? (dy > 0 ? B - cy : T - cy) / dy : 1e9);
      const px = cx + dx * k, py = cy + dy * k;
      if (Phone.arrows.some((a) => Math.hypot(a.cx * d - px, a.cy * d - py) < 56 * d)) continue;
      Phone.arrows.push({ cx: px / d, cy: py / d, x: m.x, y: m.y, kind: m.kind, who: m.who });
      const pic = Phone.markPic(m.kind, m.who);
      const ang = Math.atan2(dy, dx), r = 24 * d, bob = Math.sin(t * 6) * 3 * d;
      const ax = px + Math.cos(ang) * bob, ay = py + Math.sin(ang) * bob;
      ctx.fillStyle = m.kind === "mad" ? "#ff8a7a" : m.kind === "me" ? "#8fd8ff" : m.kind === "deliver" ? "#5fd08a" : "#ffcf4a"; ctx.strokeStyle = "#2b2230"; ctx.lineWidth = 3 * d;
      ctx.beginPath();                                              // a pin pointing at it: round head, sharp tip
      ctx.moveTo(ax + Math.cos(ang) * (r + 14 * d), ay + Math.sin(ang) * (r + 14 * d));
      ctx.arc(ax, ay, r, ang + 0.55, ang - 0.55 + Math.PI * 2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      if (pic) { Phone.putPic(pic, ax, ay, pic.face ? r - 4 * d : r); continue; }
      ctx.fillStyle = "#2b2230"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = m.kind === "task" ? `bold ${26 * d}px 'Pixelify Sans', sans-serif` : `${20 * d}px sans-serif`;
      ctx.fillText(MARK_GLYPH[m.kind], ax, ay + 1 * d);
    }
  },
};

// ---------------------------------------------------------------- hooks into the game loop (main.js calls these by name)
{
  const camStep0 = camStep;
  camStep = function (dt) {
    if (Phone.on && Phone.dragAt && G.placing && G.placing.id) {                     // dragging decor near an edge: the office slides along
      const a = Phone.area(), x = Phone.dragAt.x * a.d, y = Phone.dragAt.y * a.d, m = 46 * a.d, sp = Math.min(40, 600 * dt) * a.d;
      const dx = x < m ? sp : x > a.cw - m ? -sp : 0, dy = y < a.t + m ? sp : y > a.ch - m ? -sp : 0;
      if (dx || dy) Phone.look({ s: view.s, ox: view.ox + dx, oy: view.oy + dy });
      G.placing.mouse = Phone.dragMap();
    }
    if (Phone.on && G.state === "play" && G.player) { Phone.home(); baseView = Phone.camView(); }
    document.body.classList.toggle("touring", !!(Phone.on && G.tourMarks && G.tourMarks.length));   // the tutorial is pointing at something: clear the way
    document.body.classList.toggle("ob-lock", Phone.locked());
    const ar = Phone.arrowEl; if (ar && !ar.hidden && ($("#modal").hidden || !$("#modal").classList.contains("tour"))) ar.hidden = true;     // the bubble is gone: so is its arrow
    const r = camStep0(dt);
    if (Phone.on && performance.now() < Phone.snapT && !(G.tourMarks && G.tourMarks.length)) view = { ...baseView };     // while you drag or pinch: no lag
    if (Phone.on && G.state === "play") {              // the thin shadow line under the top band and over the nav bar: only where the office is behind it
      const a = Phone.area(), k = 14 * a.d, q = (v) => Math.round(clamp(v, 0, 1) * 20) / 20;
      const eT = q((a.t - view.oy) / k), eB = q((view.oy + MAP_H * view.s - (a.ch - a.b)) / k), root = document.documentElement.style;
      if (eT !== Phone.eT) { Phone.eT = eT; root.setProperty("--edgeT", eT); }
      if (eB !== Phone.eB) { Phone.eB = eB; root.setProperty("--edgeB", eB); }
    }
    return r;
  };
  const render0 = render;
  render = function (t) { Phone.marks = []; render0(t); Phone.draw(t); };
  const marker0 = marker;
  marker = function (x, y, kind, t, up, who) {
    if (!Phone.on) return marker0.apply(this, arguments);
    if (G.tourMarks && G.tourMarks.length) return;              // Lav is pointing at it already (zoomed in, yellow frame): no bubble on top of that
    Phone.marks.push({ x, y, kind, who });
    const pic = Phone.markPic(kind, who);
    return pic ? Phone.bubble(x, y, kind, t, up, pic) : marker0.apply(this, arguments);
  };
  const place0 = placeTourCard;                  // the tutorial bubble on a phone: in the middle, or under the spot it talks about
  placeTourCard = function (card, rects) {
    if (!Phone.on) return place0(card, rects);
    if (!rects || !rects.length) return Phone.cardAt(card, null);
    const v = Phone.tourView(rects);                             // where the camera is going: the bubble sits there from the start
    Phone.cardAt(card, Phone.spotRect(rects, v));
  };
  const startDay0 = startDay;
  startDay = function () { Phone.stop(); Phone.back(); const r = startDay0.apply(this, arguments); setTimeout(Phone.layout, 50); return r; };
}

// ---------------------------------------------------------------- fingers: tap, drag to look around, pinch to zoom
{
  const pts = new Map();
  let g = null;                                  // the gesture: { mode: "tap" | "pan" | "pinch", ... }
  const two = () => { const [a, b] = [...pts.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  const canLook = () => G.state === "play" && G.player && !(G.tourMarks && G.tourMarks.length);
  cv.addEventListener("pointerdown", (e) => {
    if (!Phone.on) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); Phone.fingers = pts.size;
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    if (pts.size === 1) {
      g = { mode: "tap", x: e.clientX, y: e.clientY, t: performance.now(), lx: e.clientX, ly: e.clientY };
      const P = G.placing;
      if (P && !G.modal) {                                          // decorating: a finger on a thing (or with a thing in hand) drags it
        const m = Shop.mouseMap(e), d = window.devicePixelRatio || 1, hit = P.id ? null : Shop.hitDecor(m);
        const at = hit || (P.id && P.mouse ? { id: P.id, x: P.mouse.x, y: P.mouse.y } : null), df = at && Shop.decorDef(at.id);
        const on = at && m.x > at.x - df.w / 2 - 20 && m.x < at.x + df.w / 2 + 20 && m.y > at.y - df.h - 20 && m.y < at.y + 20;      // your finger is on it: it doesn't jump
        Phone.dragOff = on ? { x: (view.ox + at.x * view.s) / d - e.clientX, y: (view.oy + at.y * view.s) / d - e.clientY } : { x: 0, y: -34 };   // else it comes to just above your finger
        if (P.id || hit) g = { mode: "decor", x: e.clientX, y: e.clientY, hit, moved: false };
        if (P.id && !on) P.mouse = m;
      }
    }
    else if (pts.size === 2 && canLook()) {
      const m = two(), d = window.devicePixelRatio || 1;
      g = { mode: "pinch", d0: m.d, z0: Phone.z, at: { x: (m.x * d - view.ox) / view.s, y: (m.y * d - view.oy) / view.s } };
    }
  });
  cv.addEventListener("pointermove", (e) => {
    const p = pts.get(e.pointerId); if (!Phone.on || !p || !g) return;
    p.x = e.clientX; p.y = e.clientY;
    if (g.mode === "pinch" && pts.size >= 2) { const m = two(); Phone.zoomAt(g.z0 * m.d / g.d0, m.x, m.y, g.at); return; }
    if (g.mode === "decor") {
      const P = G.placing; if (!P) { g = null; return; }
      if (!g.moved && Math.hypot(e.clientX - g.x, e.clientY - g.y) > 8) {
        g.moved = true;
        if (g.hit && !P.id) { g.from = { x: g.hit.x, y: g.hit.y }; Shop.lift(g.hit); }     // a placed thing: it comes up as you start to drag
      }
      if (g.moved) { Phone.dragAt = { x: e.clientX, y: e.clientY }; P.mouse = Phone.dragMap(); }
      return;
    }
    if (g.mode === "tap" && Math.hypot(e.clientX - g.x, e.clientY - g.y) > 12 && canLook()) { g.mode = "pan"; g.lx = e.clientX; g.ly = e.clientY; }
    if (g.mode === "pan") {
      const d = window.devicePixelRatio || 1;
      Phone.look({ s: view.s, ox: view.ox + (e.clientX - g.lx) * d, oy: view.oy + (e.clientY - g.ly) * d });
      g.lx = e.clientX; g.ly = e.clientY;
    }
  });
  const up = (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId); Phone.fingers = pts.size;
    if (!Phone.on || !g) return;
    if (g.mode === "decor") {                                       // let go: it goes down right there. No room? A moved thing goes back where it was
      const P = G.placing, moved = g.moved, from = g.from; Phone.dragAt = null; g = null;
      if (P && moved && P.id && P.mouse) {
        Phone.dropT = performance.now();
        const id = P.id;
        if (!Shop.dropAt(P.mouse) && from) { G.save.decor.push({ id, x: from.x, y: from.y }); P.id = null; Shop.placeHint(); saveProgress(); }
      }
      return;
    }
    if (g.mode === "tap" && !pts.size && e.type === "pointerup" && performance.now() - g.t < 600) Phone.tap(e.clientX, e.clientY);
    if (g.mode === "pinch" && pts.size < 2) Phone.keepZoom();
    if (g.mode === "pinch" && pts.size === 1) { const [r] = [...pts.values()]; g = { mode: "pan", lx: r.x, ly: r.y }; }      // one finger left: keep dragging
    else if (!pts.size) g = null;
  };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  cv.addEventListener("wheel", (e) => {          // a mouse wheel zooms too (handy with ?phone=1 on a computer)
    if (!Phone.on || !canLook() || G.modal) return;
    e.preventDefault(); Phone.zoomAt(Phone.z * Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY); Phone.keepZoom();
  }, { passive: false });
  // the page itself never zooms or scrolls, and a finger counts as "you're here" (no idle pause while you play)
  for (const ev of ["gesturestart", "gesturechange", "dblclick"]) document.addEventListener(ev, (e) => { if (Phone.on) e.preventDefault(); }, { passive: false });
  addEventListener("pointerdown", () => { G.lastInput = performance.now(); }, true);
  // an iPhone only lets sound start from a finger, and stops it when you leave the app: wake it on every touch
  const wake = () => { try { if (AC && AC.state !== "running") AC.resume(); } catch (e) { /* no sound: fine */ } };
  addEventListener("touchend", wake, true); addEventListener("click", wake, true);

  for (const [q, k] of [["#hud-me .money .em", "coin"], ["#hud .energy:not(.water):not(.hunger) .em", "j_quick"], ["#hud .energy.water .em", "drop"], ["#hud .energy.hunger .em", "i_burgers"]]) {
    const e = document.querySelector(q); if (e) e.insertAdjacentHTML("afterend", `<span class="ph-ic">${Shop.icon(k)}</span>`);
  }
  const hm = document.querySelector("#hud-me"); if (hm) hm.insertAdjacentHTML("beforeend", `<span class="me-store" role="button" aria-label="Money store"><i></i></span>`);      // the green + at the end of your card: the money store. The card itself is you: My stats
  // every second: did something on the Perks page come within reach? The nav button says so
  setInterval(() => {
    if (!Phone.on || G.state !== "play" || !G.save) return;
    if (document.querySelector(".wnd.t-agency")) Agency.seeBuy(Agency.tab);
    const n = Agency.alerts(); if (n !== Phone.alertN) { Phone.alertN = n; Shop.renderDock(); }
  }, 1000);
  const set = document.createElement("button");
  set.id = "btn-set"; set.title = "Settings"; set.innerHTML = Shop.icon("gear");
  set.onclick = () => {
    if (Phone.page && G.modal) { if (UI.onEsc) UI.onEsc(); else UI.close(); }          // on a shop page: back to the office first
    if (G.state === "play" && !G.modal && !G.placing && !G.eating) { sfx("pop"); Phone.stop(); pauseMenu(); }
  };
  $("#hud").appendChild(set);
  const nx = Phone.nextEl = document.createElement("button");
  nx.id = "btn-next"; nx.hidden = true; nx.title = "Next step";
  nx.onclick = () => { if (Phone.next && Phone.free()) Phone.goTask(Phone.next.p); };
  $("#hud").appendChild(nx);
  const acts = Phone.actEl = document.createElement("div");         // the action row takes over from the single "next step" button and the yellow prompt
  acts.id = "acts"; acts.hidden = true;
  acts.addEventListener("click", (e) => {
    const b = e.target.closest(".act"), a = b && Phone.actList && Phone.actList[+b.dataset.i];
    if (a && Phone.free()) { sfx("pop"); a.go(); }
  });
  $("#hud").appendChild(acts);
  const nd = Phone.needEl = document.createElement("div");           // one bar instead of three
  nd.id = "hud-need"; nd.className = "energy need"; nd.innerHTML = `<span class="ph-ic"></span><div class="bar"><i></i></div>`;
  document.querySelector("#hud .stats").appendChild(nd);
  setInterval(Phone.actRow, 200); setInterval(Phone.chipFit, 300);
  $("#prompt").addEventListener("click", () => { if (Phone.on && G.prompt && Phone.free()) { sfx("pop"); Phone.stop(); interact(G.prompt); } });
  // A phone has no mouse and no keys: in any window, "click" and "press SPACE" are said for fingers.
  const fingerWords = (root) => {
    const w = root.nodeType === 3 ? null : document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = w ? w.nextNode() : root; n; n = w ? w.nextNode() : null) {
      const t = n.nodeValue; if (!/click|press|SPACE/i.test(t)) continue;
      const r = t.replace(/\bClick\b/g, "Tap").replace(/\bclick\b/g, "tap").replace(/\bPress\b/g, "Tap").replace(/\bpress\b/g, "tap").replace(/\bSPACE\b/g, "Cut");
      if (r !== t) n.nodeValue = r;
    }
  };
  new MutationObserver((list) => {
    if (!Phone.on) return;
    for (const m of list) for (const nd of m.addedNodes) if (nd.nodeType === 1 || nd.nodeType === 3) fingerWords(nd);
  }).observe($("#modal-card"), { childList: true, subtree: true });
  // No emojis on a phone: wherever one turns up (a window, a message, a button), the game's own pixel icon takes its place.
  const emoKeys = Object.keys(Phone.EMO).sort((a, b) => b.length - a.length);
  const emoRx = new RegExp(`(${emoKeys.join("|")})\\uFE0F?`, "gu"), emoHas = new RegExp(emoKeys.join("|"), "u");
  const pictRx = /\p{Extended_Pictographic}\uFE0F?\s?/gu, pictHas = /\p{Extended_Pictographic}/u;
  const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const unEmoji = (root) => {
    const list = [];
    if (root.nodeType === 3) list.push(root);
    else { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); while (w.nextNode()) list.push(w.currentNode); }
    for (const n of list) {
      const t = n.nodeValue, par = n.parentElement;
      if (!t || !par || !pictHas.test(t) && !emoHas.test(t)) continue;
      if (par.closest(".em, .emo, script, style, textarea")) continue;
      const e0 = esc(t);
      let h = e0.replace(emoRx, (m, k) => { const v = Phone.EMO[k]; return v[0] === "=" ? v.slice(1) : Shop.ICONS[v] ? Phone.em(v) : m; });
      if (par.closest("#prompt, #toasts, #acts")) h = h.replace(pictRx, "");      // a short line: what has no icon of ours simply goes
      if (h === e0) continue;
      const tmp = document.createElement("template"); tmp.innerHTML = h; n.replaceWith(tmp.content);
    }
  };
  Phone.unEmoji = unEmoji;
  new MutationObserver((muts) => {
    if (!Phone.on) return;
    for (const m of muts) for (const nd of m.addedNodes) if ((nd.nodeType === 1 || nd.nodeType === 3) && nd.isConnected) unEmoji(nd);
  }).observe(document.body, { childList: true, subtree: true });
  // the lock on a greyed-out button is ours too
  document.documentElement.style.setProperty("--lock-ic", `url("data:image/svg+xml,${encodeURIComponent(Shop.icon("lock").replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" '))}")`);

  // The shop, lunch, jobs, perks and decor open as whole pages; the dock stays underneath as the nav bar:
  // tap another button to switch page, tap the lit one (or the X) to go back to the office.
  const paged = () => {
    const w = Phone.on && !$("#modal").hidden && document.querySelector("#modal-card > .wnd");
    const m = w && /(?:^| )t-(shop|office|agency|jobs|food|bank|stats)(?: |$)/.exec(w.className);
    const pg = m ? m[1] : "";
    if (pg === Phone.page) return;
    Phone.page = pg; document.body.classList.toggle("paged", !!pg); document.body.dataset.page = pg;
    if (!pg) setTimeout(Phone.layout, 0);
  };
  new MutationObserver(paged).observe($("#modal-card"), { childList: true });
  new MutationObserver(paged).observe($("#modal"), { attributes: true, attributeFilter: ["hidden"] });
  $("#dock").addEventListener("click", (e) => {
    const b = e.target.closest(".dock-btn");
    if (!Phone.on || !b || !Phone.page || !G.modal) return;
    const same = b.id === "btn-" + Phone.page;
    if (UI.onEsc) UI.onEsc(); else UI.close();           // close this page...
    paged();
    if (same) { sfx("pop"); e.stopPropagation(); e.preventDefault(); }      // ...and the lit button just goes back to the office; any other opens its page
  }, true);
  $("#hud").addEventListener("click", (e) => {
    if (!Phone.on) return;
    const x = e.target.closest(Phone.LOCKS);                    // still locked: a tap does nothing
    if ((G.tourAt && !G.save.shopTour) || (x && (Phone.locked() || x.classList.contains("ob-off")))) { e.stopPropagation(); e.preventDefault(); }
  }, true);
  addEventListener("resize", () => { Phone.detect(); if (Phone.on) { Phone.H = 0; Phone.layout(); } });
  setInterval(Phone.layout, 300);
  Phone.detect();
  if (Phone.on && Phone.unEmoji) Phone.unEmoji(document.body);
}
