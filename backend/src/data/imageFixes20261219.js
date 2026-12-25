// Product image fixes from the 2026-12-19 visual audit (feed sample of
// 360 + exact-duplicate hash analysis of all 10,540 feed images).
// newImg: verified correct self-hosted replacement (Nur Telecom exact
// model+part match, banners cropped) or null = clear the wrong image
// (placeholder icon / wrong part / wrong model label / watermark promo)
// — better no image than a wrong one; product leaves the Merchant feed
// until a real photo is added. Guarded by wrongImg so an image an
// admin changed later is never overwritten.
// Fixall round appended 7 back-glass whole-phone-look images replaced
// with verified part-only photos (camera cutouts, no lenses; A76 cropped
// to the clean panel to drop a faint watermark).
export const IMAGE_FIXES = [
  { slug: 'motorola-moto-g57-power-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/motorola-moto-g57-power-back-glass.jpg', newImg: 'https://noyontelecom.com/images/products/motorola-moto-g57-power-back-glass.jpg' },
  { slug: 'vivo-x-fold3-pro-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ym5igt9wze1efdrb6s5f.jpg', newImg: 'https://noyontelecom.com/images/products/vivo-x-fold3-pro-back-glass.jpg' },
  { slug: 'vivo-y1s-motherboard-flex-cable', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/mzewsem3u4amjyvkqxn9.jpg', newImg: 'https://noyontelecom.com/images/products/vivo-y1s-motherboard-flex-cable.jpg' },
  { slug: 'tecno-camon-40-pro-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/bqhf6acj9gcekbmtiuvm.jpg', newImg: 'https://noyontelecom.com/images/products/tecno-camon-40-pro-back-glass.jpg' },
  { slug: 'oppo-reno-14-display', wrongImg: 'https://nurtelecom.com.bd/storage/wordpress-migration/Oppo-Reno-14-Display.png', newImg: 'https://noyontelecom.com/images/products/oppo-reno-14-display.jpg' },
  { slug: 'oppo-reno-14-back-glass', wrongImg: 'https://nurtelecom.com.bd/storage/wordpress-migration/Oppo-Reno14-Backshell.png', newImg: 'https://noyontelecom.com/images/products/oppo-reno-14-back-glass.jpg' },
  { slug: 'tecno-camon-40-pro-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/tghsha0gopajrh7jwupz.jpg', newImg: null },
  { slug: 'tecno-camon-40-pro-4g-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/mi7qaiiw2n0vlofh1x02.jpg', newImg: null },
  { slug: 'oppo-r7-plus-motherboard-flex-cable', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ulxanyhr5iiwqqraiywx.jpg', newImg: null },
  { slug: 'vivo-iqoo-neo9-pro-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/xqsyeztozzflzj87yu1k.jpg', newImg: null },
  { slug: 'vivo-y75s-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/eyvz7om5vryqdipnoqjh.jpg', newImg: null },
  { slug: 'vivo-y75s-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/r1hi32xhe2aeyjytotpy.jpg', newImg: null },
  { slug: 'vivo-x-fold3-pro-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/baa0zkxldynioqci1jdr.jpg', newImg: null },
  { slug: 'realme-c65-5g-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/fmp6zlsllzz8uqy0j8qi.jpg', newImg: null },
  { slug: 'realme-c65-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ewmv5fx6sy1nsgp9ffdd.jpg', newImg: null },
  { slug: 'realme-c65-5g-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/wgw21cutri92nymrl97p.jpg', newImg: null },
  { slug: 'honor-play10c-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/px5klmtsq1huczxsq9xp.jpg', newImg: null },
  { slug: 'honor-play10c-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ifid9bawksayhip0cial.jpg', newImg: null },
  { slug: 'oneplus-10r-motherboard-flex-cable', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/easpuxb8fopteexcyvbq.jpg', newImg: null },
  { slug: 'samsung-galaxy-a12-logic-board', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/qvhem4hs9w2qnqs6zyxa.jpg', newImg: null },
  { slug: 'huawei-p8-sim-tray', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/nfdz5mxufnj8mporju2y.jpg', newImg: null },
  { slug: 'xiaomi-redmi-13-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/iyuxdsevgui7fkg50erc.jpg', newImg: null },
  { slug: 'xiaomi-redmi-7s-loudspeaker', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/hfefurtxjq34pacvglvj.jpg', newImg: null },
  { slug: 'samsung-galaxy-m13-5g-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/pg3yqrhbhr2rauxvzofy.jpg', newImg: null },
  { slug: 'huawei-pura-80-pro-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/levchhbarqpb6o5ruefy.jpg', newImg: null },
  { slug: 'xiaomi-redmi-y3-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/vnxov92o2z2zoctipget.jpg', newImg: null },
  { slug: 'motorola-razr-50-ultra-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/leftqoiu6rn9xqictlmm.jpg', newImg: null },
  { slug: 'oppo-k12x-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/gitvl84yohlgc2xo1wax.jpg', newImg: null },
  { slug: 'oneplus-nord-n200-sim-tray', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/o5nzjvq6nnjjhfbpzo6r.jpg', newImg: null },
  { slug: 'iphone-3g-charging-port', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/biuaaebtkyhjpmcu7zt2.jpg', newImg: null },
  { slug: 'huawei-honor-play-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/yuzqkd9iosfyxvzrsoqm.jpg', newImg: null },
  { slug: 'iphone-6s-plus-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/edbvkwnsrw0yldcn17a7.png', newImg: null },
  { slug: 'motorola-moto-g85-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/g3ezdxxnlxkg99yyttvd.jpg', newImg: null },
  { slug: 'samsung-galaxy-s20-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/t1kyqb0o4go6sqgeemsm.jpg', newImg: null },
  { slug: 'oppo-a16e-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/tnojmpuyytmlmbgckgh0.jpg', newImg: null },
  { slug: 'infinix-note-40-pro-plus-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/vrhmcs7ebjppbwwoak8h.jpg', newImg: null },
  { slug: 'realme-gt-7-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/nt82p4qafz4edjjupirf.jpg', newImg: null },
  { slug: 'vivo-y400-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/u5qqtknjqplbkgn2p0ax.jpg', newImg: null },
  { slug: 'infinix-xpad-20-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/iakp41okskxgcfhlswy1.jpg', newImg: null },
  { slug: 'realme-14t-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/pubrmwrcqtlbaius0crz.jpg', newImg: null },
  { slug: 'vivo-iqoo-z7x-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/xfsqy2uk8lxjhct9vj0k.jpg', newImg: null },
  { slug: 'realme-14-pro-lite-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/do35pc2lnolrt7v6rgra.jpg', newImg: null },
  { slug: 'samsung-galaxy-tab-pro-10-1-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/jbvx0d4cfttne0dbv5xr.jpg', newImg: null },
  { slug: 'samsung-galaxy-e7-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/pfaddtbnyawcg5knbigb.jpg', newImg: 'https://noyontelecom.com/images/products/samsung-galaxy-e7-back-glass.jpg' },
  { slug: 'huawei-p30-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/li27uqk0y7cadevsugmc.jpg', newImg: 'https://noyontelecom.com/images/products/huawei-p30-back-glass.jpg' },
  { slug: 'oppo-reno-8t-5g-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ujm9oajzdvzc1viegcsp.jpg', newImg: 'https://noyontelecom.com/images/products/oppo-reno-8t-5g-back-glass.jpg' },
  { slug: 'samsung-galaxy-a7-2018-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/zt4ochwhkqkwk2hwxltg.jpg', newImg: 'https://noyontelecom.com/images/products/samsung-galaxy-a7-2018-back-glass.jpg' },
  { slug: 'infinix-note-30-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/klauy40dvdfyvwcdgndt.jpg', newImg: 'https://noyontelecom.com/images/products/infinix-note-30-back-glass.jpg' },
  { slug: 'oppo-a76-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/vf2j570kaikqwmmjomkc.jpg', newImg: 'https://noyontelecom.com/images/products/oppo-a76-back-glass.jpg' },
  { slug: 'oppo-k10x-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ethttnfzw7pra3uevs06.jpg', newImg: 'https://noyontelecom.com/images/products/oppo-k10x-back-glass.jpg' },
  { slug: 'samsung-galaxy-j8-2018-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/i6addfoz2bjfebiwsocl.jpg', newImg: 'https://noyontelecom.com/images/products/samsung-galaxy-j8-2018-back-glass.jpg' },
];
