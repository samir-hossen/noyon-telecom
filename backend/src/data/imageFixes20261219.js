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
  { slug: 'asus-rog-phone-6-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/atsljzanjf1gdptdmqbt.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'asus-zenfone-max-pro-m2-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/gt3qiajpadwakvt1kznm.jpg', newImg: null }, // promo_overlay_model_text_banner
  { slug: 'blackberry-bold-touch-9900-loudspeaker', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/mwljannht9nr8t9nuakm.jpg', newImg: null }, // duplicate_cross_brand
  { slug: 'blackberry-curve-3g-9300-loudspeaker', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/evzjliyakvzvovrkfumo.jpg', newImg: null }, // duplicate_cross_brand
  { slug: 'google-pixel-10a-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/jhamtdwe6xn4o3eclqct.jpg', newImg: 'https://noyontelecom.com/images/products/google-pixel-10a-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'honor-100-pro-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/xubfoihhydbzhvgq6srv.jpg', newImg: null }, // wrong_part_whole_phone_not_camera
  { slug: 'honor-10x-lite-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/gd9hhbgpumexivfouf2d.jpg', newImg: 'https://noyontelecom.com/images/products/honor-10x-lite-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'honor-20e-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/m3anjotu6zgvwv0eh6la.jpg', newImg: 'https://noyontelecom.com/images/products/honor-20e-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'honor-30-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/t8pdkv7bihwy4fd96nue.jpg', newImg: null }, // duplicate_cross_brand
  { slug: 'honor-300-pro-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/k9kflc5sniycez8gdfzq.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'honor-300-ultra-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/rwy3sp0ydaoslduq26ij.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'honor-30i-charging-port', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/s57psb2cgubvun4bb9kg.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'honor-70-pro-plus-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/nnbocgwj5fjvun9qflym.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'honor-70-pro-plus-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/pdg03nraql5oljn7gooc.jpg', newImg: null }, // duplicate_cross_brand_front_back
  { slug: 'honor-80-gt-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/oksj1oyyywfzxw0xt1wp.jpg', newImg: null }, // wrong_part_whole_phone_not_camera
  { slug: 'honor-80-pro-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/kkphz3zwrejfz2cebqde.jpg', newImg: null }, // wrong_part_whole_phone_not_camera
  { slug: 'honor-80-pro-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/tgx2gmgvpdusqoylikex.jpg', newImg: 'https://noyontelecom.com/images/products/honor-80-pro-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'honor-80-pro-flat-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ojxhhh7sostevfcrqrog.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'honor-8a-prime-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/tmugqjkgs3kckk6g0hzn.jpg', newImg: 'https://noyontelecom.com/images/products/honor-8a-prime-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'honor-8a-prime-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/zuvwtrlkob7h2vftzem9.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'honor-90-gt-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ifpffinwqtj2zxfmgt7j.jpg', newImg: null }, // wrong_part_whole_phone_not_camera
  { slug: 'honor-9s-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/pru1d8zyfqkp7soakz05.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'honor-gt-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/oub6md5e8fnihemacymf.jpg', newImg: null }, // wrong_part_whole_phone_not_camera
  { slug: 'honor-gt-pro-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/bpqkuw2gzgjbfiotxhwk.jpg', newImg: null }, // wrong_part_whole_phone_not_camera
  { slug: 'honor-gt-pro-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/phahw6cvtjtgm9wdjcte.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'honor-magic-5-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/honor-magic-5-back-camera.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'honor-magic-5-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ysfq9hshnkvcukynfmgd.jpg', newImg: null }, // watermark
  { slug: 'honor-magic-5-ultimate-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/yx3jkmucpzriambto4hd.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'honor-magic-5-ultimate-charging-port', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/uctebj5e0iyn3ysuqbrk.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'honor-magic-6-ultimate-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/elzu0swmdxxoxlg8gptv.jpg', newImg: null }, // wrong_part_camera_glass_not_camera
  { slug: 'honor-magic-6-ultimate-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/vghaqytwepaq8pruay0z.jpg', newImg: null }, // wrong_part_camera_glass_not_camera
  { slug: 'honor-magic3-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/q8kjikojyod6mshl3e5f.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'honor-magic4-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/gcuqswtvfy8lbldsjydi.jpg', newImg: null }, // watermark
  { slug: 'honor-magic4-lite-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/fctdrze9dpxjgn7whbzp.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'honor-magic4-lite-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/v3y5h0md2gayl1vplkmo.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'honor-magic4-pro-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/kwssnk52akbrpzp3lcwx.jpg', newImg: 'https://noyontelecom.com/images/products/honor-magic4-pro-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'honor-magic4-pro-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/jz1vdz9dymm8tytl4ebf.jpg', newImg: null }, // watermark
  { slug: 'honor-magic7-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/vueb6wnc5d2t0izzk8yh.jpg', newImg: null }, // duplicate_front_back_same_image
  { slug: 'honor-magic7-pro-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/y6jqm7icurzgobrfpnqu.jpg', newImg: 'https://noyontelecom.com/images/products/honor-magic7-pro-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'honor-pad-10-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/deqmik8foh1cajzl9pux.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'honor-pad-v9-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/b92oj9oea9lrr35kg5pd.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'honor-pad-x7-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/slwcpr6jlfkfgszz0skh.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'honor-play-40-plus-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/zvk85iiqblfrruecmbec.jpg', newImg: 'https://noyontelecom.com/images/products/honor-play-40-plus-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'honor-play-50-plus-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/rnotvynxxmykyrks71nr.jpg', newImg: null }, // duplicate_cross_brand_front_back
  { slug: 'honor-play-5t-pro-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ienym4r0n82vk9mj3kba.jpg', newImg: 'https://noyontelecom.com/images/products/honor-play-5t-pro-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'honor-tablet-v7-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/jmbiklctz0yn7g9twill.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'honor-tablet-v7-pro-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/zvc8ui6psj6ssyuwkyp1.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'honor-v40-lite-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/rub91txwzonr6yucqcz3.jpg', newImg: null }, // duplicate_cross_brand_front_back
  { slug: 'honor-view40-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/oze7v6qumyjc2nscuv19.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'honor-x10-max-5g-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/fx7nrw9oyfot6rzeb1v8.jpg', newImg: 'https://noyontelecom.com/images/products/honor-x10-max-5g-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'honor-x40-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/zfeskaxhzpekbg8bgk5f.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'honor-x40-gt-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/g7zq9m3m5yenuer76y7b.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'honor-x5-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/bv2bjp2nkwmuchc7la1k.jpg', newImg: null }, // duplicate_cross_brand_front_back
  { slug: 'honor-x50-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/rfp23xsoalq3w09wehtv.jpg', newImg: 'https://noyontelecom.com/images/products/honor-x50-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'honor-x60-gt-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/d8xvbidg5bgyaquwnpnb.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'honor-x6a-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/zzir3jfjeayjakabhlxr.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'honor-x7c-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/vtdoh6vufxu0mvfsfsi5.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'honor-x8d-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/z3brcrz7sl7fwkprb4ha.jpg', newImg: 'https://noyontelecom.com/images/products/honor-x8d-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'honor-x9a-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/rzfehhdzbbfoj90qrcm9.jpg', newImg: null }, // promo_overlay_model_text_banner
  { slug: 'htc-10-evo-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/b2zsfz8kakae0ey8v7ug.jpg', newImg: 'https://noyontelecom.com/images/products/htc-10-evo-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'htc-desire-10-compact-sim-tray', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/d4rhbwutljxuwoidna9w.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'htc-desire-10-lifestyle-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/llp3v9yu2akbrxitcvzt.jpg', newImg: 'https://noyontelecom.com/images/products/htc-desire-10-lifestyle-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'htc-desire-19-plus-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/qz8ljtqnv5goncwfhtqc.jpg', newImg: 'https://noyontelecom.com/images/products/htc-desire-19-plus-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'htc-desire-19s-loudspeaker', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ptobewfjf9otflxbjott.jpg', newImg: null }, // duplicate_cross_brand
  { slug: 'htc-u-ultra-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/puze1seye11c36zwm179.jpg', newImg: 'https://noyontelecom.com/images/products/htc-u-ultra-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'htc-u11-plus-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ip3vkyp2gtloeuudcxzs.jpg', newImg: 'https://noyontelecom.com/images/products/htc-u11-plus-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'huawei-gr3-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/lxel3ekvou1tmmuoxg5m.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'huawei-honor-play-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/iwxbcvupgsphp0k0pbrv.jpg', newImg: 'https://noyontelecom.com/images/products/huawei-honor-play-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'huawei-mate-10-pro-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/b4mamud1regsjrugjylu.jpg', newImg: 'https://noyontelecom.com/images/products/huawei-mate-10-pro-display.jpg' }, // wrong_part_whole_phone_promo_not_part
  { slug: 'huawei-mate-30-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/estwj4izkkglwannzxlu.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'huawei-mate-30-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/utlf4crpoeecahnnzvvt.jpg', newImg: null }, // watermark
  { slug: 'huawei-mate-40-pro-plus-camera-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/q9u8h3ztkwnsadqggunr.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'huawei-mate-70-rs-ultimate-charging-port', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/x8nrdq9slrybj2au26dt.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'huawei-mate-xt-ultimate-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/huawei-mate-xt-ultimate-middle-frame.jpg', newImg: null }, // promo_overlay_model_text_banner
  { slug: 'huawei-mediapad-t3-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/z4eq4784sbmqzfho8hod.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'huawei-nova-12s-charging-port', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/bfpiwaz58rvtj6wckkgu.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'huawei-nova-14-pro-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/l5ueggolmohdpcm2bzo6.jpg', newImg: null }, // duplicate_front_back_same_image
  { slug: 'huawei-nova-14-pro-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/iv1ubwh2xzmebrasji9b.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'huawei-nova-2-lite-camera-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/pwgtzftx86vd3awhx3or.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'huawei-nova-2i-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/np0ktacxrendrx7p6yjs.jpg', newImg: 'https://noyontelecom.com/images/products/huawei-nova-2i-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'huawei-nova-2i-camera-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/yjrfknuzoz6buanbyhpx.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'huawei-nova-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/joc0jmyhvxt1hbbptxsz.jpg', newImg: null }, // wrong_part_same_image_other_part
  { slug: 'huawei-p50e-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/w30x8vmqhvva87tlswpu.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'huawei-pura-70-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/z74nivylumpj3gtuua83.jpg', newImg: null }, // promo_overlay_model_text_banner
  { slug: 'huawei-pura-70-pro-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/zsact5zhc3lchg7pgvhg.jpg', newImg: null }, // promo_overlay_model_text_banner
  { slug: 'huawei-pura-70-pro-plus-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/tnlwdsg6kg2wxxtectvt.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'huawei-pura-80-pro-plus-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/melqiwdosyvajd4lmdmf.jpg', newImg: null }, // promo_overlay_model_text_banner
  { slug: 'huawei-y635-loudspeaker', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/hafbgmwzgytadssoeqqu.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'infinix-gt-20-pro-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/p3kskpunrhzuw3ah1ccz.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'infinix-hot-10-play-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/nmn88wxkbgpvppelqluo.jpg', newImg: 'https://noyontelecom.com/images/products/infinix-hot-10-play-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'infinix-hot-10s-nfc-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/urg8grbj23xqde1ekw2g.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'infinix-hot-11s-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/uuo2zcwmszmguyydyden.jpg', newImg: 'https://noyontelecom.com/images/products/infinix-hot-11s-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'infinix-hot-20s-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/hgxhtz0kezenis9t7mdm.jpg', newImg: 'https://noyontelecom.com/images/products/infinix-hot-20s-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'infinix-hot-30i-logic-board', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/xqikufyfya9yxbjsvlfv.jpg', newImg: null }, // promo_overlay_package_photo
  { slug: 'infinix-hot-50-pro-plus-4g-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/otrtt28c7woen1vda2em.jpg', newImg: 'https://noyontelecom.com/images/products/infinix-hot-50-pro-plus-4g-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'infinix-note-12-pro-5g-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/njw9bxnrnhurlsurcbbh.jpg', newImg: 'https://noyontelecom.com/images/products/infinix-note-12-pro-5g-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'infinix-note-30-vip-charging-port', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/dccqeekpmkn7lfwe3qjg.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'infinix-note-40-5g-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/lohwsleorvhhvqsh1kb9.jpg', newImg: null }, // wrong_part_whole_phone_not_camera
  { slug: 'infinix-note-40-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/fucsvgf9fcdrgno3ywqk.jpg', newImg: null }, // wrong_part_whole_phone_not_camera
  { slug: 'infinix-note-40-pro-plus-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/mmkvbo5uuojt5ucmzhrq.jpg', newImg: 'https://noyontelecom.com/images/products/infinix-note-40-pro-plus-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'infinix-note-50-4g-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/tlypbycvid0m7drxtjzq.jpg', newImg: null }, // watermark
  { slug: 'infinix-note-50s-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/n6cz6jjbrig8qhf7slgu.jpg', newImg: null }, // wrong_part_whole_phone_not_camera
  { slug: 'infinix-note-50x-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/f3nnvlovi2jbt1ndrbnb.jpg', newImg: null }, // watermark
  { slug: 'infinix-note-50x-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/g17cb4k69tldxguthyqt.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'infinix-s5-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/bglehpuswp5jjwv6thks.jpg', newImg: 'https://noyontelecom.com/images/products/infinix-s5-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'infinix-smart-10-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/yhneigunjb3d7tefitjq.jpg', newImg: null }, // promo_overlay_own_logo_duplicate_generic_display
  { slug: 'infinix-smart-6-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/h91nizpxayzfkwnnpxnz.jpg', newImg: null }, // promo_overlay_model_text_banner
  { slug: 'infinix-smart-6-hd-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/qqlauykiydyfixqt9nsv.jpg', newImg: 'https://noyontelecom.com/images/products/infinix-smart-6-hd-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'infinix-smart-9-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/tgqbs1kbvzlucazt15pz.jpg', newImg: 'https://noyontelecom.com/images/products/infinix-smart-9-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'infinix-smart-9-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/wi2vrstqtim5wkxretvo.jpg', newImg: null }, // promo_overlay_own_logo_duplicate_generic_display
  { slug: 'infinix-smart3-plus-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/jotnvs9d7cyfo22mz6sj.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'infinix-xpad-20-charging-port', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/igiqilrtqrxzkwymqvrp.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'infinix-zero-5g-2023-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/hfnpsjmub9odjmnb2poe.jpg', newImg: 'https://noyontelecom.com/images/products/infinix-zero-5g-2023-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'infinix-zero-ultra-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/fmon3e3esc3o5q75bzra.jpg', newImg: null }, // promo_overlay_model_text_banner
  { slug: 'infinix-zero-x-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/iqvczyf6niufagajfce6.jpg', newImg: 'https://noyontelecom.com/images/products/infinix-zero-x-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'iphone-7-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/yyqyyj7mja0v2kpboogk.jpg', newImg: 'https://noyontelecom.com/images/products/iphone-7-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'iphone-7-plus-camera-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/xnpmk2icqmjolvjpqdlh.png', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'iphone-8-camera-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/uq5ridzl0cw8hctjnriz.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'iphone-xs-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/roodvc7gltecsitiiw1i.jpg', newImg: null }, // wrong_part_camera_glass_not_camera
  { slug: 'iphone-xs-max-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/vnz6m64vubuh0q5qokps.jpg', newImg: null }, // wrong_part_camera_glass_not_camera
  { slug: 'itel-a70-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/logfghaxnirotxmey84t.jpg', newImg: 'https://noyontelecom.com/images/products/itel-a70-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'itel-color-pro-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/mgnkzzgnmgz0e41pz7jc.jpg', newImg: null }, // watermark
  { slug: 'motorola-edge-60-stylus-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/k3aqmgwbcf0yhg4i4knu.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'motorola-moto-g-2024-charging-port', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/irbjc1safv6uzyrvutvt.jpg', newImg: null }, // label_mismatch_caption_says_moto_g_play_2024
  { slug: 'motorola-moto-g56-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/k1btsdefiwmb3cjb9jl5.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'motorola-moto-g8-play-charging-port', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/bbg53zdwtryyzzwmslwl.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'motorola-moto-g86-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/b2gasimtedlwwwd33zhx.jpg', newImg: 'https://noyontelecom.com/images/products/motorola-moto-g86-middle-frame.jpg' }, // wrong_part_whole_phone_promo_not_part
  { slug: 'motorola-moto-s50-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/iatcmcxntto4zqyjwiw7.jpg', newImg: null }, // promo_overlay_model_text_banner
  { slug: 'motorola-moto-x50-ultra-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/kjgms6dueouh6cnzzevo.jpg', newImg: null }, // promo_overlay_model_text_banner
  { slug: 'motorola-moto-z2-force-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/uagkqbta0iickb0c5vou.jpg', newImg: 'https://noyontelecom.com/images/products/motorola-moto-z2-force-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'motorola-razr-2025-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/dhzxswpuplttsd81n4oc.jpg', newImg: null }, // duplicate_cross_brand
  { slug: 'motorola-razr-50-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/xkhufil8g6glxpglwmar.jpg', newImg: null }, // duplicate_cross_brand_front_back
  { slug: 'motorola-razr-50-ultra-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/zjddbzxgaevidymxoosx.jpg', newImg: null }, // wrong_part_whole_phone_not_camera
  { slug: 'motorola-razr-60-ultra-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/lq3fxujqqf3yrayqkuhl.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'oneplus-12-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/gptxya4s82vdkiom9d2o.jpg', newImg: 'https://noyontelecom.com/images/products/oneplus-12-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'oneplus-7-pro-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/i9mj2zhncdzxx1xal6h3.jpg', newImg: 'https://noyontelecom.com/images/products/oneplus-7-pro-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'oneplus-7t-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/fbkrjmsvaftcwayfh3re.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'oneplus-ace-3-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/njuhpvojysuqiuahfx53.jpg', newImg: null }, // wrong_part_whole_phone_not_camera
  { slug: 'oneplus-ace-3-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/twnxgaqu1c91uywpvify.jpg', newImg: null }, // promo_overlay_brand_border
  { slug: 'oneplus-ace-3-pro-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ccun4pjxsxeyuq6pnzrn.jpg', newImg: null }, // wrong_part_whole_phone_not_camera
  { slug: 'oneplus-ace-3-pro-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/b0lrtlvw4ddqdxwyqnwt.jpg', newImg: null }, // promo_overlay_brand_border
  { slug: 'oneplus-ace-5-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ltj7t8hymifepza7nhk8.jpg', newImg: null }, // wrong_part_camera_glass_not_camera
  { slug: 'oneplus-ace-5-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/nrc7jqq1kjopkqsek17d.jpg', newImg: null }, // promo_overlay_brand_border
  { slug: 'oneplus-ace-5-pro-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/gue3bp4l0niywrxjvtb6.jpg', newImg: null }, // promo_overlay_brand_border
  { slug: 'oneplus-ace-5-racing-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/cpanlemstp76wqwdyasp.jpg', newImg: null }, // wrong_part_camera_glass_not_camera
  { slug: 'oneplus-nord-ce4-lite-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/dcjibgntzi0z2em9sev1.jpg', newImg: null }, // duplicate_cross_brand
  { slug: 'oneplus-nord-ce4-lite-india-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/gp76edmyyjpalvmtmhbk.jpg', newImg: null }, // duplicate_cross_brand
  { slug: 'oneplus-pad-2-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/walsbd96thndjygv4zj0.jpg', newImg: null }, // duplicate_cross_brand
  { slug: 'oneplus-pad-3-2025-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/lbol5uyzzb4skwdleota.jpg', newImg: null }, // duplicate_cross_brand_front_back
  { slug: 'oneplus-pad-3-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/y5enhxpfo4rqqsreby6s.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'oneplus-pad-go-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/npv5mcs1xmmeky3ywub6.jpg', newImg: null }, // promo_overlay_brand_border
  { slug: 'oneplus-pad-lite-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/wfrshj8nm5ndt1ytppzx.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'oppo-a35-ear-speaker', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/iiwxlhev9dbodiq3fsxz.jpg', newImg: null }, // messed_photo_crop_or_screenshot
  { slug: 'oppo-a37-sim-tray', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/wa1tweaiqvvjuebmmzrm.jpg', newImg: null }, // messed_lifestyle_photo_part_tiny
  { slug: 'oppo-a53s-5g-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/nyjjq2cxvnmkgynqttai.jpg', newImg: 'https://noyontelecom.com/images/products/oppo-a53s-5g-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'oppo-a55s-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ai2eaxacslbokhold50n.jpg', newImg: 'https://noyontelecom.com/images/products/oppo-a55s-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'oppo-a55s-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/qdfoekoivwhemtj5tl5w.jpg', newImg: 'https://noyontelecom.com/images/products/oppo-a55s-middle-frame.jpg' }, // wrong_part_whole_phone_promo_not_part
  { slug: 'oppo-a6-pro-4g-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/qkpy5wbwm3xcw4qngakb.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'oppo-a6-pro-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/pxsfcxlmxqdhgtq66ra2.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'oppo-a71-2018-sim-tray', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/afefo5tc0n3iauugtzad.jpg', newImg: null }, // messed_lifestyle_photo_part_tiny
  { slug: 'oppo-a8-loudspeaker', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/kxweqyg0bxlk9ethmmqo.jpg', newImg: null }, // duplicate_cross_brand
  { slug: 'oppo-a94-5g-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/bctukpm8atjma7zb83qm.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'oppo-f5-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/qnjlst1fdjglir70qwso.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'oppo-find-x-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/k33v9le803hngfip1xdq.jpg', newImg: 'https://noyontelecom.com/images/products/oppo-find-x-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'oppo-find-x2-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/nw5nccxg0msutxkfvrw7.jpg', newImg: null }, // duplicate_cross_brand
  { slug: 'oppo-find-x2-lite-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/eabqyzrwcnhxg4c1hshe.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'oppo-find-x3-pro-sim-tray', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/xitlhfxwajxhxmo8fe2j.jpg', newImg: null }, // messed_lifestyle_photo_part_tiny
  { slug: 'oppo-find-x8-ultra-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/thwjtn1piwohhhaxhsxp.jpg', newImg: null }, // duplicate_front_back_same_image
  { slug: 'oppo-find-x8-ultra-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/spbyrq7s9nyoptgblvbg.jpg', newImg: null }, // duplicate_front_back_same_image
  { slug: 'oppo-find-x8s-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/uycheln4ooyukkjlfxrw.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'oppo-k1-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/xwlu2bonif5nrkyqefvu.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'oppo-pad-se-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/o91cesolozgzjjiphxr8.jpg', newImg: null }, // watermark
  { slug: 'oppo-r9s-charging-port', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/rmtbrf1irjs6to9qlovp.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'oppo-reno-15c-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/fc6keqeco8rreqfb7rb0.jpg', newImg: 'https://noyontelecom.com/images/products/oppo-reno-15c-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'oppo-reno-sim-tray', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/kaz9z6y2frir8futx1qg.jpg', newImg: null }, // messed_lifestyle_photo_part_tiny
  { slug: 'oppo-reno12-pro-china-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/xndizwoka30mpvvfrwtw.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'oppo-reno12-pro-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/vk1evk3dwbb8z73bpsku.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'oppo-reno5-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/pkqsixo3wpcky8tbgunu.jpg', newImg: null }, // duplicate_cross_brand_front_back
  { slug: 'oppo-reno6-pro-5g-charging-port', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/xwsv30nwzmzfvtk99jkz.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'oppo-reno6-pro-plus-5g-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ocavdnmktqd1m62pxa2e.jpg', newImg: 'https://noyontelecom.com/images/products/oppo-reno6-pro-plus-5g-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'realme-11-pro-plus-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/gwuefi5jsvj7vedgf54r.jpg', newImg: 'https://noyontelecom.com/images/products/realme-11-pro-plus-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'realme-14x-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ljibee6ojuljcjjhen7d.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'realme-2-pro-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/xlaghhxxh2zxqpsxc8t3.jpg', newImg: null }, // duplicate_cross_brand_front_back
  { slug: 'realme-3-pro-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/oe4s2kwoosivxsjxvtf0.jpg', newImg: 'https://noyontelecom.com/images/products/realme-3-pro-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'realme-3i-loudspeaker', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/aet8vlwkxfyah6wo2ovu.jpg', newImg: null }, // duplicate_cross_brand
  { slug: 'realme-3i-sim-tray', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/tbdtbr85g3182w1vmnuv.jpg', newImg: null }, // messed_lifestyle_photo_part_tiny
  { slug: 'realme-6-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/realme-6-display.jpg', newImg: null }, // promo_overlay_model_text_banner
  { slug: 'realme-c12-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/x4xnifxng8ivag5ov9ye.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'realme-c15-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ghhhzzzwawz8xmamibx6.jpg', newImg: 'https://noyontelecom.com/images/products/realme-c15-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'realme-c15-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/aijv5kntdljs1rhqcglj.jpg', newImg: null }, // promo_overlay_own_logo_duplicate_generic_display
  { slug: 'realme-c2-camera-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/h4sfjqcyz7n4anvnvnnd.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'realme-c3-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/vpfpm4brm6yxgf4hru9y.jpg', newImg: 'https://noyontelecom.com/images/products/realme-c3-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'realme-c30-camera-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/avpnkpe2qdolbkpdaykc.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'realme-c61-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/bufaiumtx83gwjunukct.jpg', newImg: null }, // wrong_part_whole_phone_not_camera
  { slug: 'realme-c63-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/muoklzbmvgqeoslsez4h.jpg', newImg: 'https://noyontelecom.com/images/products/realme-c63-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'realme-c65-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/d1m8mvymfetsnyedat2d.jpg', newImg: null }, // messed_photo_crop_or_screenshot
  { slug: 'realme-c75-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/zbo1q5qmycmltvcvrbfj.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'realme-c75x-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/u88cypf5dgie4er3tcqv.jpg', newImg: null }, // duplicate_cross_brand
  { slug: 'realme-gt-7t-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/jmktlqcoqruoatschyht.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'realme-gt-neo6-se-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/bbrshgiqksqt5e3puwbr.jpg', newImg: 'https://noyontelecom.com/images/products/realme-gt-neo6-se-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'realme-gt2-explorer-master-sim-tray', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/dmmw5wgjz1lyitqgzwhe.jpg', newImg: null }, // messed_lifestyle_photo_part_tiny
  { slug: 'realme-gt2-pro-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/jq1r449zz4qdy2hidjpg.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'realme-narzo-10-sim-tray', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/l3lxcxxrxbvxoxk1kr84.jpg', newImg: null }, // messed_lifestyle_photo_part_tiny
  { slug: 'realme-narzo-30-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/e30s3kgrp6atzfxqhaui.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'realme-narzo-50-5g-sim-tray', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/aonn9tdaybjxdtvsjwwa.jpg', newImg: null }, // messed_lifestyle_photo_part_tiny
  { slug: 'realme-narzo-50-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/v4ue3dqeo7e8qs4sndxr.jpg', newImg: 'https://noyontelecom.com/images/products/realme-narzo-50-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'realme-narzo-50-pro-sim-tray', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/th7naouyni0gcya7u6if.jpg', newImg: null }, // messed_lifestyle_photo_part_tiny
  { slug: 'realme-narzo-50a-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/rgfizqjvmldpz7tuno8f.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'realme-narzo-50a-prime-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/fmwzqp6dbtkh6lm1nxq3.jpg', newImg: null }, // duplicate_cross_brand
  { slug: 'realme-narzo-50a-sim-tray', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/o9ykttogouz0c7dplfi6.jpg', newImg: null }, // messed_lifestyle_photo_part_tiny
  { slug: 'realme-narzo-70-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/svnpsdmtltx9ub33eumb.jpg', newImg: null }, // wrong_part_whole_phone_not_camera
  { slug: 'realme-narzo-70-pro-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ckmyxnwsi0ut1bkcauvo.jpg', newImg: null }, // wrong_part_whole_phone_not_camera
  { slug: 'realme-narzo-70x-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/f9vgbegpcmjxua2isix9.jpg', newImg: null }, // wrong_part_whole_phone_not_camera
  { slug: 'realme-neo7-se-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ppm3dskjldhybezppldg.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'realme-p1-pro-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/vj6pmfs7jrhcypp52duk.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'realme-p3-pro-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ndovexbar7fjkbvaq1pu.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'realme-p3x-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/svhewm4q4loubozgjpa8.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'realme-q3s-sim-tray', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ixmkv8sttt37hsynsp8e.jpg', newImg: null }, // duplicate_cross_brand
  { slug: 'realme-q3t-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/jwzug3sdr25jq1qrmoq6.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'realme-q5-pro-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ygnvx1amu13jglp3nklo.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'realme-q5i-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/cxzaqz1ycaw4qdkj84uw.jpg', newImg: null }, // messed_photo_crop_or_screenshot
  { slug: 'realme-q5i-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ygvlgxdsdxa5pipvclkn.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'realme-v23-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/nckmgqbsborucy4erksa.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'realme-x-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/zlmvmypwct4jo7j4e7om.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'samsung-galaxy-a02s-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/iownlxds3tohmcrw7f3r.jpg', newImg: 'https://noyontelecom.com/images/products/samsung-galaxy-a02s-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'samsung-galaxy-a10-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/x3tblfse7ya47pieajfa.jpg', newImg: 'https://noyontelecom.com/images/products/samsung-galaxy-a10-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'samsung-galaxy-a40-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ox1f9nsmoc6mdgobnwnp.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'samsung-galaxy-a6-plus-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/wvaddcn3kklvehcncyqu.jpg', newImg: 'https://noyontelecom.com/images/products/samsung-galaxy-a6-plus-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'samsung-galaxy-a60-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/dg0fdxoj2maowhq1hg5m.jpg', newImg: null }, // duplicate_cross_brand
  { slug: 'samsung-galaxy-a82-5g-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/jmwy4xylovjdkiaij4t0.jpg', newImg: 'https://noyontelecom.com/images/products/samsung-galaxy-a82-5g-middle-frame.jpg' }, // wrong_part_whole_phone_promo_not_part
  { slug: 'samsung-galaxy-c9-pro-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/pb0fywnp2jdd7fmmemcu.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'samsung-galaxy-f05-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/zswaovugttua9xlw9bv3.jpg', newImg: null }, // duplicate_cross_brand_front_back
  { slug: 'samsung-galaxy-f13-sim-tray', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/cp9xp9wix4trkjq1vjid.jpg', newImg: null }, // duplicate_cross_brand
  { slug: 'samsung-galaxy-f16-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ashnoxclevkvvqb1muhg.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'samsung-galaxy-f34-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/wzaybaiejmzindtymzru.jpg', newImg: 'https://noyontelecom.com/images/products/samsung-galaxy-f34-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'samsung-galaxy-f34-sim-tray', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/a09y6wgf8adi3f1v5cgx.jpg', newImg: null }, // duplicate_cross_brand
  { slug: 'samsung-galaxy-f36-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/cbxdvhooe9rj7vcqxfb9.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'samsung-galaxy-f55-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/vekr0qod2brpfzuckwi6.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'samsung-galaxy-j3-2018-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/r7uzmspownp937ndnqhx.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'samsung-galaxy-j7-duo-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/i7nirfugtspwwuzayl18.jpg', newImg: 'https://noyontelecom.com/images/products/samsung-galaxy-j7-duo-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'samsung-galaxy-j7-duo-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/vf8wj71cob2ria9mydcu.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'samsung-galaxy-j7-nxt-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/smkx4kr6searpx4owfi4.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'samsung-galaxy-m01-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/zurkbzrix0kamhtu3tfz.jpg', newImg: null }, // duplicate_cross_brand
  { slug: 'samsung-galaxy-m01-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/udffzslju4oi9xvk3jzo.jpg', newImg: 'https://noyontelecom.com/images/products/samsung-galaxy-m01-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'samsung-galaxy-m01-core-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ybbaui4dgq3raasjz6wy.jpg', newImg: null }, // promo_overlay_model_text_banner
  { slug: 'samsung-galaxy-m06-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/jmpkenqtiqlewgihh5o5.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'samsung-galaxy-m06-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/h7xmqvhbmgwpz7wq7crs.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'samsung-galaxy-m10-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/xys5fojwjh2aomzrmrcu.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'samsung-galaxy-m30s-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/lrrzkeedrzfhelozdwmd.jpg', newImg: 'https://noyontelecom.com/images/products/samsung-galaxy-m30s-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'samsung-galaxy-m52-5g-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/xstfoonqvgbjtkpuief4.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'samsung-galaxy-m62-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/bt3mpljqowkwaitcmhgb.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'samsung-galaxy-s20-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/uki2fio8jrgravmdj99r.jpg', newImg: null }, // duplicate_cross_brand
  { slug: 'samsung-galaxy-s3-mini-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/kqppn8cwodmfchnk9ff5.jpg', newImg: 'https://noyontelecom.com/images/products/samsung-galaxy-s3-mini-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'samsung-galaxy-s4-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ew31wpe60zdcxrcajzuy.png', newImg: null }, // messed_photo_crop_or_screenshot
  { slug: 'samsung-galaxy-tab-3-7-0-sm-t210-sim-tray', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/s94huwb6zvvs5yfr4n7l.jpg', newImg: null }, // duplicate_cross_brand
  { slug: 'samsung-galaxy-tab-3-lite-7-0-sm-t110-sim-tray', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/zb9fqkfjes2fswqljrdt.jpg', newImg: null }, // messed_lifestyle_photo_part_tiny
  { slug: 'samsung-galaxy-tab-pro-8-4-sm-t320-sim-tray', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/lotvnyzz3wvg5rl9bd7h.jpg', newImg: null }, // promo_overlay_model_text_banner
  { slug: 'samsung-galaxy-tab-s10-fe-plus-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/f2fqwxomg72dlgwrfdax.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'samsung-galaxy-tab-s6-lite-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/h38efmlfinosiflxi1si.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'samsung-galaxy-tab-t-325-sim-tray', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/slxs4vkgtyp8rvzhmfrp.jpg', newImg: null }, // promo_overlay_model_text_banner
  { slug: 'samsung-galaxy-xcover6-pro-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/krlqtpyf3utuq57emcph.jpg', newImg: 'https://noyontelecom.com/images/products/samsung-galaxy-xcover6-pro-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'samsung-p3100-galaxy-tab-2-sim-tray', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/c77vi4fi8u6eopck6bk8.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'tecno-camon-16-pro-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/gmxlksqf7k4sktdyrubf.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'tecno-camon-30-logic-board', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/pmu1dbarqszriyfgxnd1.jpg', newImg: null }, // promo_overlay_package_photo
  { slug: 'tecno-phantom-x2-pro-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/trgrmxsfwveik0vlkuqh.jpg', newImg: null }, // promo_overlay_model_text_banner
  { slug: 'tecno-pova-6-neo-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/uylacfkn4cqadgdfl8jh.jpg', newImg: null }, // promo_overlay_model_text_banner
  { slug: 'tecno-pova-7-4g-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/itxy3qk86nuh1knbtyn3.jpg', newImg: null }, // wrong_part_whole_phone_not_camera
  { slug: 'tecno-pova-7-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/j9tiefiovcv2phugkde4.jpg', newImg: null }, // wrong_part_whole_phone_not_camera
  { slug: 'tecno-pova-7-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/mdwbzycwwvzd5hjeqmug.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'tecno-pova-7-pro-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/fukoysp3c8jodjfbv1nh.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'tecno-pova-7-ultra-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/vavmalxwppc9sjsvnaoy.jpg', newImg: null }, // wrong_part_whole_phone_not_camera
  { slug: 'tecno-pova-slim-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/dxa6da70gus4i98nfkjv.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'tecno-spark-20-pro-5g-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/oop83xek2wtahaijcp6d.jpg', newImg: 'https://noyontelecom.com/images/products/tecno-spark-20-pro-5g-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'tecno-spark-40-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/jlkswfyat48zy7lk0so0.jpg', newImg: null }, // wrong_part_whole_phone_not_camera
  { slug: 'tecno-spark-40-pro-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/wg23jawcnyfscxkmcaep.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'tecno-spark-40c-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ytumlyxqnjtoxoryytlx.jpg', newImg: null }, // wrong_part_whole_phone_not_camera
  { slug: 'tecno-spark-40c-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/lix1rhrnjzocnviuwwzc.jpg', newImg: null }, // wrong_part_same_image_other_part
  { slug: 'tecno-spark-5-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/aj2qxkji2xnnp9zhdacm.jpg', newImg: null }, // promo_overlay_model_text_banner
  { slug: 'tecno-spark-7-charging-port', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ep22oxexkqfjmvfbkuun.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'tecno-spark-9t-loudspeaker', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/a2tejfwt9kgxmj5hvvfh.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'vivo-iqoo-11s-charging-port', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/oi2syizo3zp9nw8ilwfm.jpg', newImg: null }, // watermark
  { slug: 'vivo-iqoo-neo10-pro-plus-china-charging-port', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/rphxm6c01afsjsl8ulqk.jpg', newImg: null }, // watermark
  { slug: 'vivo-iqoo-neo10-pro-plus-china-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/sf8een3acopu1ln8etvw.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'vivo-iqoo-neo11-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/fbp5mcuwxeltnwwgyhai.jpg', newImg: null }, // messed_photo_crop_or_screenshot
  { slug: 'vivo-iqoo-neo8-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/wtjkyqswr9ucxvr1ngpd.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'vivo-iqoo-neo9s-pro-charging-port', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ixjxj9pjjjx88mlsnkzp.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'vivo-iqoo-z10-turbo-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/it5f6nkglvif1vduu8hx.jpg', newImg: null }, // duplicate_cross_brand
  { slug: 'vivo-iqoo-z10-turbo-plus-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/w0blmgyyxmwryvxtswr4.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'vivo-iqoo-z10-turbo-pro-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/t2hbqrvnz3gs2tromzln.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'vivo-iqoo-z10r-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/mzhmqy39meql2p8bmkxt.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'vivo-iqoo-z10x-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/rkvxjnlpjcdfguclnhc9.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'vivo-iqoo-z7i-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/utyuuyld4wb8zyrjv31v.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'vivo-iqoo-z9-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/cl0plizdvxf6qs996ayi.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'vivo-iqoo-z9-turbo-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/xtjxesmpbfstqxfzoxds.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'vivo-iqoo-z9x-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/c0tlcwgcceh1f0x05snd.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'vivo-nex-3-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/jepxzonxlgyrxzbu06qh.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'vivo-pad-se-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/kkfjlt7aqxnyvzxy7kwf.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'vivo-pad5-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/rmnla2eqedepc3vbvk7e.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'vivo-pad5-pro-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/mjlrt4yzjjasqqgmyrbi.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'vivo-s1-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/utbyxogbui8am7mhqzpe.jpg', newImg: 'https://noyontelecom.com/images/products/vivo-s1-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'vivo-s15-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/vprq6g1zhw80zausudxo.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'vivo-s15-pro-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/cel3zmrrwieunhm8cxiv.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'vivo-s15-pro-sim-tray', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ydl43ptrqywilbuyv95k.jpg', newImg: null }, // duplicate_cross_brand
  { slug: 'vivo-s15e-camera-glass', wrongImg: 'https://noyontelecom.com/images/products/vivo-s15e-camera-glass.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'vivo-s16e-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/xqcwjfcay6sjtux37my3.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'vivo-t2x-camera-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/wqrfmvlydljupuhh1zwx.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'vivo-t4-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/zuhgoc9x0xbg4zxjavcs.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'vivo-t4-ultra-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/zcstx9w6vdizbs2sprdm.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'vivo-t4r-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/va3fg0qzsyknevnowe0p.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'vivo-t4x-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/gdw4kdzacqn2zo4id1ck.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'vivo-u20-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/fwlydhyubbugem8yq01i.jpg', newImg: 'https://noyontelecom.com/images/products/vivo-u20-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'vivo-u3-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/tlywq8zzpfmqhv0pcpvh.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'vivo-v11-pro-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/hcg0z9dtey3q6nzbkjdh.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'vivo-v15-loudspeaker', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/k433pvmxyt89erohdlkl.jpg', newImg: null }, // duplicate_cross_brand
  { slug: 'vivo-v21e-logic-board', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/b9m3vafitahbncqzepbc.jpg', newImg: null }, // promo_overlay_package_photo
  { slug: 'vivo-v25-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/oeuniyjyqefvwtcks7ua.jpg', newImg: null }, // wrong_part_camera_glass_not_camera
  { slug: 'vivo-v25e-camera-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/drehe2catidiphgsvp1p.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'vivo-v25e-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ixrmx1tv6o88etxbrk2a.jpg', newImg: null }, // duplicate_cross_brand
  { slug: 'vivo-v30-lite-4g-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/mzbi4dwyaufly2lcnayl.jpg', newImg: 'https://noyontelecom.com/images/products/vivo-v30-lite-4g-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'vivo-v30-lite-4g-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/lh7ffnkx49zrpeyuudqf.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'vivo-v30e-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/dkyyx0tnch5n9c5fxazp.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'vivo-v40e-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/pei0lp9r0vbmitwqysvc.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'vivo-x-fold3-pro-charging-port', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/cvhvkxhg87uxa6i5okiz.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'vivo-x100-ultra-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/bkhst5dx2ax3239i9n3x.jpg', newImg: null }, // promo_overlay_model_text_banner
  { slug: 'vivo-x200s-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/dp31ufmejdl0gkqmfq2s.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'vivo-x200s-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/vrmjypm1fhqwuaftmqed.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'vivo-x80-lite-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/hgfizrguklkbbdmkn1qq.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'vivo-x80-lite-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/yhrgn0sejhu87etio0rt.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'vivo-x80-loudspeaker', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/qhucf6bjnbaonid0tf04.jpg', newImg: null }, // wrong_part_boards_not_loudspeaker
  { slug: 'vivo-x80-pro-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/zdxobdrssghfkgqheuqs.jpg', newImg: 'https://noyontelecom.com/images/products/vivo-x80-pro-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'vivo-x80-pro-loudspeaker', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/bglrwigrc6mtaxdjqwrg.jpg', newImg: null }, // wrong_part_boards_not_loudspeaker
  { slug: 'vivo-x80-pro-sim-tray', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/wetkos0edot7vqryde4o.jpg', newImg: null }, // messed_lifestyle_photo_part_tiny
  { slug: 'vivo-x90-pro-sim-tray', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/taqebpxqsnktg8ljwl8o.jpg', newImg: null }, // messed_photo_crop_or_screenshot
  { slug: 'vivo-x90-sim-tray', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/e0cefsu1j65r7iwsnujd.jpg', newImg: null }, // messed_photo_crop_or_screenshot
  { slug: 'vivo-y03-logic-board', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ygnblp09yopoivhcswew.jpg', newImg: null }, // promo_overlay_package_photo
  { slug: 'vivo-y11-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/szxxlfpqgwhvokezwlae.jpg', newImg: 'https://noyontelecom.com/images/products/vivo-y11-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'vivo-y15-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/k89bbeswvfcnkngw0qnk.jpg', newImg: 'https://noyontelecom.com/images/products/vivo-y15-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'vivo-y17s-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/bxx0sdwdfb81o9gr5iys.jpg', newImg: null }, // promo_overlay_own_logo_duplicate_generic_display
  { slug: 'vivo-y18-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/cc6si1q1lkuixbkmvpgt.jpg', newImg: null }, // promo_overlay_own_logo_duplicate_generic_display
  { slug: 'vivo-y19-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/quwikqezbpj83ubnmtr0.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'vivo-y19s-gt-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/l2ozp2cbn2cxublyuaun.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'vivo-y19s-pro-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/efupavjz4oqzwwxgyvd1.jpg', newImg: null }, // duplicate_cross_brand
  { slug: 'vivo-y20-y52s-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/vivo-y20-y52s-display.jpg', newImg: null }, // promo_overlay_model_text_banner
  { slug: 'vivo-y200-gt-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/nky92v3bnsdi7ji3ks0g.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'vivo-y200-gt-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/vivo-y200-gt-front-camera.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'vivo-y21-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/nicimlbu12vcfoudv7rg.jpg', newImg: null }, // promo_overlay_own_logo_duplicate_generic_display
  { slug: 'vivo-y21t-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/h8s3rpyi85ecuio5oi0j.jpg', newImg: null }, // messed_photo_crop_or_screenshot
  { slug: 'vivo-y22-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/c6ls5mu9gl0j6wha4jsd.jpg', newImg: null }, // promo_overlay_own_logo_duplicate_generic_display
  { slug: 'vivo-y22s-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/jfjpxboclefnrf3fbicv.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'vivo-y29-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/iucdnrimfudl0h1d9ayo.jpg', newImg: null }, // duplicate_cross_brand_front_back
  { slug: 'vivo-y29s-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/tbvi40hag7f9lwap3rpa.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'vivo-y3-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/h8we0m8i4xtk7bpnxkdy.jpg', newImg: null }, // duplicate_cross_brand
  { slug: 'vivo-y300-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/r2sifllbssllfpbu80cf.jpg', newImg: null }, // wrong_part_whole_phone_not_camera
  { slug: 'vivo-y300-plus-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/vatluiwdk0ldznwaclct.jpg', newImg: null }, // wrong_part_whole_phone_not_camera;wrong_part_whole_phone_promo_not_part
  { slug: 'vivo-y300i-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/c3affyrso8hngg6jqfpl.jpg', newImg: null }, // wrong_part_camera_glass_not_camera
  { slug: 'vivo-y300t-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/hae4puuhi0ys2wajirmp.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'vivo-y33e-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/d5foi7swaa9hqayx7m3d.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'vivo-y33e-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/iyyph09sbupjmzcg1bdq.jpg', newImg: 'https://noyontelecom.com/images/products/vivo-y33e-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'vivo-y33e-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/x8ttjpmbwr4qqox4ejot.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'vivo-y5-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/fvnawj7euqfqxpfpnu1r.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'vivo-y500-china-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/uap9vgwzglkzptasoljn.jpg', newImg: null }, // messed_photo_crop_or_screenshot
  { slug: 'vivo-y500-china-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/lyfabhxaybyxsehenfrl.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'vivo-y52t-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/r7oooyh55doufdixg5hx.jpg', newImg: 'https://noyontelecom.com/images/products/vivo-y52t-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'vivo-y52t-camera-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/vivo-y52t-camera-glass.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'vivo-y52t-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/y8b95fpua2pckr6dby3q.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'vivo-y58-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/hhtsebjxuyos1xz54oag.jpg', newImg: null }, // duplicate_cross_brand
  { slug: 'vivo-y72-sim-tray', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/b5s3sd13ofjkuuzk6do3.jpg', newImg: null }, // messed_lifestyle_photo_part_tiny
  { slug: 'vivo-y73t-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/farsozuuj9sendprrces.jpg', newImg: null }, // promo_overlay_model_text_banner
  { slug: 'vivo-y85-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/rubywogdlrm2vmunhfaj.jpg', newImg: null }, // messed_photo_crop_or_screenshot
  { slug: 'vivo-y93-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/kuvjbhordnufwtiogiua.jpg', newImg: null }, // duplicate_cross_brand
  { slug: 'vivo-y95-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/xdlfxunffel7o0z6kz4q.jpg', newImg: null }, // watermark
  { slug: 'vivo-y97-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/fgkl1gnyuvv6rgngjc05.jpg', newImg: null }, // duplicate_cross_brand
  { slug: 'xiaomi-civi-3-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/jkp11hok7evfda8h8k8r.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'xiaomi-civi-4-pro-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/taxn0voytgnzgphlqkm4.jpg', newImg: null }, // promo_overlay_model_text_banner
  { slug: 'xiaomi-civi-5-pro-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/fatmvflq093l6z9zionh.jpg', newImg: null }, // duplicate_cross_brand
  { slug: 'xiaomi-civi-5-pro-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/sv67187kbpkfsasbdw0h.jpg', newImg: null }, // promo_overlay_brand_border
  { slug: 'xiaomi-mi-10-5g-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/d4nflws6eryaug4r8yng.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'xiaomi-mi-10-ultra-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/wm9ghiy3omj29syubxgm.jpg', newImg: 'https://noyontelecom.com/images/products/xiaomi-mi-10-ultra-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'xiaomi-mi-10i-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/hvi8zjvtiniycax6cffu.jpg', newImg: 'https://noyontelecom.com/images/products/xiaomi-mi-10i-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'xiaomi-mi-10s-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/yysxxblrt6uqujobutum.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'xiaomi-mi-4-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/tltz3bpevtfncixstiez.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'xiaomi-mi-5-plus-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/v2ozl84lzvgw0lqix8wc.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'xiaomi-mi-5s-plus-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/vhio9bqdifd2vxua5hi1.jpg', newImg: null }, // duplicate_cross_brand
  { slug: 'xiaomi-mi-8-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/mfzuqpvk5ch5wdhmirnb.jpg', newImg: null }, // duplicate_front_back_same_image
  { slug: 'xiaomi-mi-8-se-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/y4mzrddnugdkug0mv5w5.jpg', newImg: 'https://noyontelecom.com/images/products/xiaomi-mi-8-se-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'xiaomi-mi-9-lite-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/iivuckzsyqhh9gt3lyon.jpg', newImg: null }, // duplicate_cross_brand
  { slug: 'xiaomi-mi-9-se-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ust7y7e1q8mrdwjwofao.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'xiaomi-mi-a3-sim-tray', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/qz95hlbzz27rfo1nx0ql.jpg', newImg: null }, // watermark
  { slug: 'xiaomi-mi-max-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/if0iqml64gkpl9ehampx.jpg', newImg: 'https://noyontelecom.com/images/products/xiaomi-mi-max-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'xiaomi-mi-mix-2s-camera-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/xtk7t2zgvbuso6nrnnys.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'xiaomi-mi-note-10s-loudspeaker', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/gs7lrqkcgax7bar52rwl.jpg', newImg: null }, // promo_overlay_brand_border
  { slug: 'xiaomi-mi-note-5a-motherboard-flex-cable', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/bwtf2hzx2vgyndc1khy4.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'xiaomi-mix-4-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/h671syhmiiqnxwayei3t.jpg', newImg: null }, // promo_overlay_model_text_banner
  { slug: 'xiaomi-redmi-10x-pro-5g-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/uxwc499qnaquagckhktu.jpg', newImg: 'https://noyontelecom.com/images/products/xiaomi-redmi-10x-pro-5g-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'xiaomi-redmi-12-logic-board', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/tbb75onpfptjuivswoyx.jpg', newImg: null }, // promo_overlay_package_photo
  { slug: 'xiaomi-redmi-13-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/vkiwlqo80wsgvowfn6my.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'xiaomi-redmi-15-4g-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/pofnylmnh4ueag5xmedp.jpg', newImg: null }, // wrong_part_whole_phone_not_camera
  { slug: 'xiaomi-redmi-15-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/whqbcza2olfkcfwn3lpa.jpg', newImg: 'https://noyontelecom.com/images/products/xiaomi-redmi-15-back-camera.jpg' }, // wrong_part_whole_phone_not_camera
  { slug: 'xiaomi-redmi-15c-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/qzkxkkcmnnhzauigdjaz.jpg', newImg: 'https://noyontelecom.com/images/products/xiaomi-redmi-15c-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'xiaomi-redmi-3-sim-tray', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ajabpxitrrz4fdl0vsqu.jpg', newImg: null }, // promo_overlay_brand_border
  { slug: 'xiaomi-redmi-6a-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/bkka5j4fzictnpc1vpkq.jpg', newImg: 'https://noyontelecom.com/images/products/xiaomi-redmi-6a-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'xiaomi-redmi-7-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/u2tqcixm4jz9gzgru5f3.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'xiaomi-redmi-9-activ-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/egvigvxqipkre4rq1evd.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'xiaomi-redmi-9-prime-display', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/cdphyvxfhl5jl5kl9wmm.jpg', newImg: null }, // promo_overlay_model_text_banner
  { slug: 'xiaomi-redmi-9a-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/lgdml5ewczxm0galjs7u.jpg', newImg: 'https://noyontelecom.com/images/products/xiaomi-redmi-9a-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'xiaomi-redmi-a3-pro-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/zofwmuzbxaddzhwvnqx6.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'xiaomi-redmi-go-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/gggw0dk4ww4hopbacyia.jpg', newImg: 'https://noyontelecom.com/images/products/xiaomi-redmi-go-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'xiaomi-redmi-k30s-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/qz1hvyef4yvb7mrkpovb.jpg', newImg: 'https://noyontelecom.com/images/products/xiaomi-redmi-k30s-back-glass.jpg' }, // whole_phone_render_part_only
  { slug: 'xiaomi-redmi-k40-pro-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/objxhknxpxsxcebfszy3.jpg', newImg: null }, // promo_overlay_model_text_banner
  { slug: 'xiaomi-redmi-k40s-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ikykg074bxzqmzgkld1n.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'xiaomi-redmi-k50i-back-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/agvvu2yljd7nojvifohh.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'xiaomi-redmi-k50i-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/ktjdvqrl2dtbonldmyxo.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'xiaomi-redmi-note-14-pro-5g-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/jiifm84sgogwwkovo7vk.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'xiaomi-redmi-note-14s-front-camera', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/yod5zzxr0jg9zwyoqpqf.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'xiaomi-redmi-note-14s-sim-tray', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/wox7r8hm50sserwh337f.jpg', newImg: null }, // messed_lifestyle_photo_part_tiny
  { slug: 'xiaomi-redmi-note-15-loudspeaker', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/u9vuk58cmfbr5urllabv.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'xiaomi-redmi-note-15-pro-plus-middle-frame', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/gebbopdgf29k6pac7avd.jpg', newImg: null }, // wrong_part_whole_phone_promo_not_part
  { slug: 'xiaomi-redmi-note-2-camera-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/dowposrhosw1m52b4pjh.jpg', newImg: null }, // duplicate_cross_brand_near_identical
  { slug: 'xiaomi-redmi-note-4g-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/snphd2nyd0eg3jkg9nr2.jpg', newImg: null }, // promo_overlay_collage_text
  { slug: 'xiaomi-redmi-note-8-back-glass', wrongImg: 'https://img.noyontelecom.com/noyontelecom-products/k42r5ixwsp4rq7s4oiq8.jpg', newImg: 'https://noyontelecom.com/images/products/xiaomi-redmi-note-8-back-glass.jpg' }, // whole_phone_render_part_only
];
// 2026-12-25 round2 fixes.
