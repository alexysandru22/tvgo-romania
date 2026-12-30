const http = require('http');

const PORT = process.env.PORT || 7000;
const PLAYLIST_URLS = (process.env.PLAYLIST_URLS || process.env.PLAYLIST_URL ||
  'https://iptv-org.github.io/iptv/languages/ron.m3u,https://iptv-org.github.io/iptv/countries/ro.m3u')
  .split(',').map(s => s.trim()).filter(Boolean);
const CACHE_MS = 6 * 60 * 60 * 1000;

const KEEP = new Set([
  'Bollywood Classic Romania',
  'AXN Black (United States) Romania (576i)',
  'AXN CEE Romania HD (1080i)',
  'AXN Spin (576i)',
  'AXN White (United States) (576i)',
  'CineWow (576i)',
  'Cinemaraton Plus (1080i)',
  'Cinemax (Czech Republic) Romania (576i)',
  'Cinemax 2 Romania (576i)',
  'FILMBOX+ Comedy Romania',
  'FILMBOX+ Hits Romania',
  'FILMBOX+ Love & Crime Romania',
  'FILMBOX+ One Romania',
  'Film Cafe Romania (576i)',
  'Film Now (576i)',
  'HBO (Romania) (576i)',
  'HBO 2 (Romania) (576i)',
  'HBO 3 (Romania) (576i)',
  'Nostalgia TV',
  'SkyShowtime 1',
  'SkyShowtime 2',
  'Viasat Kino (Romania) (576i)',
  'Timeless Dizi Channel (576i)',
  'BBC Earth Romania (576i)',
  'Viasat Explore (Romania) (576i)',
  'Viasat History (Romania) (576i)',
  'Viasat Nature (Romania) (576i)',
  'Pro Arena HD',
  'BBC First Romania (576i)',
  'Viasat Epic Drama Romania (576i)',
  'Crime + Investigation (Romania)',
  'History (Romania) (576i)',
  'Love Nature 4K [Geo-blocked]',
  'National Geographic (Romania) (576i)',
  'National Geographic Wild (Romania) HD (1080i)',
  'The Fishing & Hunting Channel HD',
  'Travel Mix',
  'HGTV (Romania) (576i)',
  'TLC (Romania) (576i)',
  'AntenaPlay Events [Not 24/7]',
  'AntenaSport',
  'Digi Sport 1 HD (1080i)',
  'Digi Sport 2 HD (1080i)',
  'Digi Sport 3 (576i)',
  'Digi Sport 4 (1080i)',
  'Eurosport 1 Romania',
  'Eurosport 2 Romania',
  'NBA AntenaPlay',
  'NHL AntenaPlay [Not 24/7]',
  'Prima Sport 1',
  'Prima Sport 2',
  'Prima Sport 3',
  'Prima Sport 4',
  'Prima Sport 5 HD (1080i)',
  'Realitatea Sportiva',
  'Sport Extra',
  'TVR Sport',
  'Antena 1 (Romania) HD',
  'PRO TV HD'
]);

// Lista mare PlayGo (catalog 524 canale, verificat 2026-12-30):
// doar cele 256 cu stream public redabil. Cele 268 doar-la-furnizor
// nu pot fi redate in Stremio si nu sunt incluse ca intrari false.
const BIG = [
 {
  "id": "tvro13-a7-tv",
  "name": "A7 TV",
  "group": "General",
  "logo": "https://i.imgur.com/RmFg8BN.png",
  "url": "https://a7tvlive.ro/A7TV/A7TV/playlist.m3u8"
 },
 {
  "id": "tvro13-acasa",
  "name": "Acasă",
  "group": "General",
  "logo": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/49/Acasa_2022_flat.png/960px-Acasa_2022_flat.png",
  "url": "http://91.235.165.117:8002/play/a024/index.m3u8"
 },
 {
  "id": "tvro13-acasa-gold",
  "name": "Acasă Gold",
  "group": "Filme",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/f/fb/Acasa_Gold_2022.svg/revision/latest/scale-to-width-down/512",
  "url": "http://91.235.165.117:8002/play/a026/index.m3u8"
 },
 {
  "id": "tvro13-acces-direct",
  "name": "Acces Direct",
  "group": "General",
  "logo": "https://assets.antenaplay.ro/2026/05/07/BBOXtLtkSKfKAK5pSBag.png",
  "url": "https://live77cdn2.antenaplay.ro/live2_fast/ch6/stream.m3u8"
 },
 {
  "id": "tvro13-agro-tv",
  "name": "Agro TV",
  "group": "Documentare",
  "logo": "https://i.imgur.com/S7X1PiC.png",
  "url": "https://agrotv.streamnet.ro/mobile_tv/agrotv.m3u8"
 },
 {
  "id": "tvro13-agro-tv-moldova",
  "name": "Agro TV Moldova",
  "group": "Documentare",
  "logo": "https://i.imgur.com/yY2RhEB.png",
  "url": "https://live.agrotv.md/hls/agrotv/index.m3u8"
 },
 {
  "id": "tvro13-alba-carolina-tv",
  "name": "Alba Carolina TV",
  "group": "Regionale",
  "logo": "https://i.imgur.com/RyOsV0g.png",
  "url": "https://twitch.n4ri.xyz/albacarolinatv/index.m3u8"
 },
 {
  "id": "tvro13-aleph-business",
  "name": "Aleph Business",
  "group": "General",
  "logo": "https://i.imgur.com/IqvZBeo.png",
  "url": "https://streamw.m.ro/Aleph/ngrp:Alephbiz.stream_all/playlist.m3u8"
 },
 {
  "id": "tvro13-aleph-news",
  "name": "Aleph News",
  "group": "Știri",
  "logo": "https://i.imgur.com/qPRQZMI.png",
  "url": "https://stream-aleph.m.ro/Aleph/ngrp:Alephnewsmain.stream_all/playlist.m3u8"
 },
 {
  "id": "tvro13-alfa-omega-tv",
  "name": "Alfa Omega TV",
  "group": "Religie",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/e/e3/Aotv_logo_svg.svg/revision/latest/scale-to-width-down/512",
  "url": "https://aom-live.maghost.ro/aomTV/streams/OOztu5o9Fx6dh9mD1711027803849.m3u8"
 },
 {
  "id": "tvro13-amc-europe-romania",
  "name": "AMC Europe Romania",
  "group": "Filme",
  "logo": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/34/AMC_logo_2019.svg/960px-AMC_logo_2019.svg.png",
  "url": "https://rundle.tv/proxy5.php?src=https://cdn.sharkan.shop/amece/usergenrx3oq1ervvkr.m3u8"
 },
 {
  "id": "tvro13-angelus-tv",
  "name": "Angelus TV",
  "group": "Religie",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/1/12/Angelus_TV.svg/revision/latest/scale-to-width-down/512",
  "url": "https://video.angelustv.ro/hls/angelustv.m3u8"
 },
 {
  "id": "tvro13-antena-1",
  "name": "Antena 1",
  "group": "General",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/4/47/Antena_1_2022.svg/revision/latest?cb=20221028125414",
  "url": "https://live77cdn2.antenaplay.ro/live2_aws4_sdi01/live2_aws4_sdi01_5000k.m3u8"
 },
 {
  "id": "tvro13-antena-3-cnn",
  "name": "Antena 3 CNN",
  "group": "Știri",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/8/82/Antena_3_CNN_2022_v1.png/revision/latest/scale-to-width-down/512",
  "url": "https://live3vox.antenaplay.ro/a3free/a3free.m3u8"
 },
 {
  "id": "tvro13-antena-3-constanta",
  "name": "Antena 3 Constanța",
  "group": "Regionale",
  "logo": "https://antena3constanta.ro/wp-content/uploads/2025/08/ant3-logonn.jpg",
  "url": "https://streaming.eforie.city/memfs/7223115a-4f22-4e2c-86f5-354552acab7f.m3u8"
 },
 {
  "id": "tvro13-antena-3-suceava",
  "name": "Antena 3 Suceava",
  "group": "Regionale",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/6/65/Antena_3_Suceava_slogan.svg/revision/latest/scale-to-width-down/1000?cb=20240522203102",
  "url": "https://livestream.a3sv.ro/master.m3u8"
 },
 {
  "id": "tvro13-antena-international",
  "name": "Antena International",
  "group": "General",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/3/38/Antena_Interna%C8%9Bional_2022.png/revision/latest/scale-to-width-down/512",
  "url": "https://live77cdn2.antenaplay.ro/live2_sdi06/live2_sdi06.m3u8"
 },
 {
  "id": "tvro13-antena-monden",
  "name": "Antena Monden",
  "group": "Lifestyle",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/0/01/Antena_Monden_2022.png/revision/latest/scale-to-width-down/300",
  "url": "https://stream1.antenaplay.ro/live/AntenaMonden/playlist.m3u8"
 },
 {
  "id": "tvro13-antena-stars",
  "name": "Antena Stars",
  "group": "General",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/7/7e/A_Stars_2022.png/revision/latest/scale-to-width-down/300",
  "url": "https://live77cdn2.antenaplay.ro/live2_aws4_sdi10/live2_aws4_sdi10_5000k.m3u8"
 },
 {
  "id": "tvro13-antenaplay-events",
  "name": "AntenaPlay Events",
  "group": "Sport",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/8/87/Antena_Play_symbol_white_2022.svg/revision/latest/scale-to-width-down/1000?cb=20251128201145",
  "url": "https://live77cdn2.antenaplay.ro/live2_sdi03/live2_sdi03_3000k.m3u8"
 },
 {
  "id": "tvro13-antenasport",
  "name": "AntenaSport",
  "group": "Sport",
  "logo": "https://cdn.as.ro/wp-content/themes/antenasport/images/icons-as/as.svg",
  "url": "https://stream1.antenaplay.ro/as/AS.ro/chunklist.m3u8"
 },
 {
  "id": "tvro13-ardeal-tv",
  "name": "Ardeal TV",
  "group": "Regionale",
  "logo": "https://i.imgur.com/5XwtFKd.png",
  "url": "https://kick.n4ri.xyz/ardealtv/index.m3u8"
 },
 {
  "id": "tvro13-arges-tv",
  "name": "Argeș TV",
  "group": "Regionale",
  "logo": "https://i.imgur.com/qufz6nk.png",
  "url": "https://btutzctahuf0wjoq.cdn.streamingserver.io/hls/yjvam8hlp2g3u08z02tv0yz66rq3cy.m3u8"
 },
 {
  "id": "tvro13-as-tv",
  "name": "AS TV",
  "group": "General",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/1/1d/AS_TV_2025.png/revision/latest?cb=20250412121320",
  "url": "https://s2.netstreaming.eu/astv.m3u8"
 },
 {
  "id": "tvro13-atomic-academy-tv",
  "name": "Atomic Academy TV",
  "group": "Muzică",
  "logo": "https://i.imgur.com/ZbrDIbZ.png",
  "url": "https://atomic.streamnet.ro/academia.m3u8"
 },
 {
  "id": "tvro13-atomic-tv",
  "name": "Atomic TV",
  "group": "Muzică",
  "logo": "https://i.imgur.com/O4uI0Uy.png",
  "url": "https://atomic.streamnet.ro/atomictv.m3u8"
 },
 {
  "id": "tvro13-axn",
  "name": "AXN",
  "group": "Filme",
  "logo": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/AXN_logo_%282015%29.svg/960px-AXN_logo_%282015%29.svg.png",
  "url": "https://cronos.mangora1.cfd/axy/usergend3h5jkc9rnd.m3u8"
 },
 {
  "id": "tvro13-axn-spin",
  "name": "AXN Spin",
  "group": "Filme",
  "logo": "https://i.imgur.com/uVFenKm.png",
  "url": "https://rundle.tv/proxy5.php?src=https://cronos.mangora1.cfd/spyn/usergencs85ja0j1rrnd.m3u8"
 },
 {
  "id": "tvro13-axn-white",
  "name": "AXN White",
  "group": "General",
  "logo": "https://i.imgur.com/47IKxmt.png",
  "url": "https://rundle.tv/proxy5.php?src=https://onyx1.mofta001.cfd/axwhite/usergenx23rnd.m3u8"
 },
 {
  "id": "tvro13-b1-hd",
  "name": "B1 HD",
  "group": "Știri",
  "logo": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/57/B1_TV_logo.svg/960px-B1_TV_logo.svg.png",
  "url": "https://hls02ns.antenaplay.ro/hls/b1-tv-hd/index.m3u8"
 },
 {
  "id": "tvro13-babyfirst",
  "name": "BabyFirst",
  "group": "Copii",
  "logo": "https://i.imgur.com/WxLHBwu.png",
  "url": "https://cdn.fast.jwp.services/v1/channel/1_jB6940Ei_TvhvIHDL/manifest.m3u8"
 },
 {
  "id": "tvro13-balcan-music-tv",
  "name": "Balcan Music TV",
  "group": "Muzică",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/d/d4/Balcan_Music_TV.svg/revision/latest?cb=20220815201215",
  "url": "https://rundle.tv/proxy5.php?src=https://cdn.doloresmanga.xyz/balkmus/usergenko4x0g.m3u8"
 },
 {
  "id": "tvro13-banat-tv",
  "name": "Banat TV",
  "group": "Regionale",
  "logo": "https://i.imgur.com/yVsocid.png",
  "url": "https://www.btv.ro/hls/banat-tv.m3u8"
 },
 {
  "id": "tvro13-bbc-earth",
  "name": "BBC Earth",
  "group": "Documentare",
  "logo": "https://upload.wikimedia.org/wikipedia/commons/7/7e/BBC_Earth_2023.svg",
  "url": "https://rundle.tv/proxy5.php?src=https://cdn.sharkan.shop/ert/usergenrx8ofzq1kr-got.htm"
 },
 {
  "id": "tvro13-bbc-first",
  "name": "BBC First",
  "group": "Filme",
  "logo": "https://i.imgur.com/UBoBYUI.png",
  "url": "https://rundle.tv/proxy5.php?src=https://onyx1.mofta001.cfd/bibi1/usergendxn09l2s6cek.m3u8"
 },
 {
  "id": "tvro13-beauty-on",
  "name": "Beauty.ON",
  "group": "General",
  "logo": "https://static.cinemagia.ro/img/tv_station/beauty-on.jpg",
  "url": "http://91.235.165.117:8002/play/bautyon_hd/index.m3u8"
 },
 {
  "id": "tvro13-bihor-tv",
  "name": "Bihor TV",
  "group": "Regionale",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/d/d8/Bihortvlogo.png/revision/latest/scale-to-width-down/1000?cb=20241223065621",
  "url": "https://bihor-tv.ro/hls/bihortv.m3u8"
 },
 {
  "id": "tvro13-bollywood-classic",
  "name": "Bollywood Classic",
  "group": "Filme",
  "logo": "https://i.imgur.com/ugPo6ca.png",
  "url": "https://hls02ns.antenaplay.ro/hls/bollywood-sd/index.m3u8"
 },
 {
  "id": "tvro13-bucovina-tv",
  "name": "Bucovina TV",
  "group": "Altele",
  "logo": "https://i.imgur.com/6klhXxp.png",
  "url": "https://www.bucovinatv.ro/proxy/video/playlist.m3u8"
 },
 {
  "id": "tvro13-busuioc-tv",
  "name": "Busuioc TV",
  "group": "Muzică",
  "logo": "https://i.imgur.com/CQtfBPu.png",
  "url": "https://live.busuioctv.md/hls/busuioctv/index.m3u8"
 },
 {
  "id": "tvro13-cartoonito-cee-romania",
  "name": "Cartoonito CEE Romania",
  "group": "Copii",
  "logo": "https://i.imgur.com/9MrzLb1.png",
  "url": "https://rundle.tv/proxy5.php?src=https://flash1.bogulus1.cfd/bomer/usergenrx2c86jey.m3u8"
 },
 {
  "id": "tvro13-chefi-la-cutite",
  "name": "Chefi la cutite",
  "group": "Lifestyle",
  "logo": "https://assets.antenaplay.ro/2026/11/04/G8N7skUwdPOXMI5hwmDm.png",
  "url": "https://live77cdn2.antenaplay.ro/live2_sport05/live2_sport05.m3u8"
 },
 {
  "id": "tvro13-chefi-ro",
  "name": "chefi.ro",
  "group": "General",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/1/1c/Chefi.ro_2026.png",
  "url": "https://live77cdn2.antenaplay.ro/live2_aws4_sdi13/live2_aws4_sdi13.m3u8"
 },
 {
  "id": "tvro13-christmas-magic",
  "name": "Christmas Magic",
  "group": "Filme",
  "logo": "https://assets.antenaplay.ro/2026/11/26/oefLYSiJ1WU7E06MZBin.png",
  "url": "https://live77cdn2.antenaplay.ro/live2_sdi03/live2_sdi03.m3u8"
 },
 {
  "id": "tvro13-cinemaraton-plus",
  "name": "Cinemaraton Plus",
  "group": "Filme",
  "logo": "https://assets.antenaplay.ro/2026/03/10/RMNdkVBCTNfsogsYqHaB.png",
  "url": "https://hls02ns.antenaplay.ro/hls/cinemaraton-plus-hd/index.m3u8"
 },
 {
  "id": "tvro13-cinemax-2",
  "name": "Cinemax 2",
  "group": "Filme",
  "logo": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Cinemax_2_%282016%29.png/960px-Cinemax_2_%282016%29.png",
  "url": "https://rundle.tv/proxy5.php?src=https://cronos.mangora1.cfd/xmas2/usergendxt1v8klq6rnd.m3u8"
 },
 {
  "id": "tvro13-cinewow",
  "name": "CineWow",
  "group": "Filme",
  "logo": "https://cdn.gamma.app/tfnglu66dwji8hw/d36b2d5c45a544749b3739d46fb119cc/original/CineWow.png",
  "url": "https://hls01ns.antenaplay.ro/hls/cinewow-sd/index.m3u8"
 },
 {
  "id": "tvro13-columna-tv",
  "name": "Columna TV",
  "group": "General",
  "logo": "https://i.imgur.com/C5dIgsc.png",
  "url": "https://cdn.streamnet.pro/columnatv/live/playlist.m3u8"
 },
 {
  "id": "tvro13-comedy-central",
  "name": "Comedy Central",
  "group": "Filme",
  "logo": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/aa/Comedy_Central_2018.svg/960px-Comedy_Central_2018.svg.png",
  "url": "https://rundle.tv/proxy5.php?src=https://cdn.sharkan.shop/comedi/usergenrx7zo1kr.m3u8"
 },
 {
  "id": "tvro13-comedy-play",
  "name": "Comedy Play",
  "group": "Filme",
  "logo": "https://i.imgur.com/6kAeVOk.png",
  "url": "https://stream1.antenaplay.ro/live/ComedyPlay/chunklist.m3u8"
 },
 {
  "id": "tvro13-credo-tv",
  "name": "Credo TV",
  "group": "Religie",
  "logo": "https://i.imgur.com/RD4TgcM.png",
  "url": "https://651c69fa2ff4e.streamlock.net/ctv/_definst_/livecredo/playlist.m3u8"
 },
 {
  "id": "tvro13-crime-investigation",
  "name": "Crime & Investigation",
  "group": "Documentare",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/3/37/C%26I_logo.svg/revision/latest?cb=20190613183256",
  "url": "https://rundle.tv/proxy5.php?src=https://onyx1.mofta001.cfd/crymeinv2/usergen9o4n2srnd.m3u8"
 },
 {
  "id": "tvro13-deparinti-ro",
  "name": "DeParinti.ro",
  "group": "Copii",
  "logo": "https://assets.antenaplay.ro/2023/11/21/EO57SfnF8caVPEaQFs4Z.png",
  "url": "https://live77cdn2.antenaplay.ro/live2_fast/ch4/stream.m3u8"
 },
 {
  "id": "tvro13-digi-24",
  "name": "Digi 24",
  "group": "Știri",
  "logo": "https://i.imgur.com/qmRnD0M.png",
  "url": "https://edge-ar.rcs-rds.ro/digi24ar/index.m3u8"
 },
 {
  "id": "tvro13-digi-sport-1",
  "name": "Digi Sport 1",
  "group": "Sport",
  "logo": "https://i.imgur.com/5zMxDYq.png",
  "url": "https://rundle.tv/proxy5.php?src=https://cdn.akamaisla.shop/duk1/o49t74sjf.asp"
 },
 {
  "id": "tvro13-digi-sport-2",
  "name": "Digi Sport 2",
  "group": "Sport",
  "logo": "https://i.imgur.com/KWDUi3v.png",
  "url": "https://rundle.tv/proxy5.php?src=https://cdn.kandariki.shop/duk2/2x0ujysjf.asp"
 },
 {
  "id": "tvro13-digi-sport-3",
  "name": "Digi Sport 3",
  "group": "Sport",
  "logo": "https://i.imgur.com/T1ci5UK.png",
  "url": "https://rundle.tv/proxy5.php?src=https://cdn.scottystreen.shop/duk3/ufs0c7l08c5leog.asp"
 },
 {
  "id": "tvro13-digi-sport-4",
  "name": "Digi Sport 4",
  "group": "Sport",
  "logo": "https://i.imgur.com/Knj9I6f.png",
  "url": "https://rundle.tv/proxy5.php?src=https://cdn.scottystreen.shop/duk4/v0zs285gok8g40g85.asp"
 },
 {
  "id": "tvro13-disco-mix",
  "name": "Disco Mix",
  "group": "Muzică",
  "logo": "https://www.discomix.ro/wp-content/uploads/2023/03/Disco-Mix-1.png",
  "url": "http://91.235.165.117:8002/play/a07w/index.m3u8"
 },
 {
  "id": "tvro13-discovery-channel",
  "name": "Discovery Channel",
  "group": "Documentare",
  "logo": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f1/2019_Discovery_logo.svg/960px-2019_Discovery_logo.svg.png",
  "url": "https://rundle.tv/proxy5.php?src=https://cdn.sharkan.shop/disco/usergenrxljmx9sgd09u.m3u8"
 },
 {
  "id": "tvro13-disney-channel",
  "name": "Disney Channel",
  "group": "Copii",
  "logo": "https://upload.wikimedia.org/wikipedia/commons/3/3d/2022_Disney_Channel_logo.svg",
  "url": "https://rundle.tv/proxy5.php?src=https://galandriel1.thobias001.cfd/dysnee/usergendx0k2rnd.m3u8"
 },
 {
  "id": "tvro13-disney-channel-bulgaria",
  "name": "Disney Channel (Bulgaria)",
  "group": "Copii",
  "logo": "https://i.imgur.com/UxrAiAe.png",
  "url": "http://87.120.179.187:8000/play/a010"
 },
 {
  "id": "tvro13-disney-junior",
  "name": "Disney Junior",
  "group": "Copii",
  "logo": "https://upload.wikimedia.org/wikipedia/commons/e/e3/2024_Disney_Jr._Logo.svg",
  "url": "https://rundle.tv/proxy5.php?src=https://atlantida1.aquax001.shop/disjr/usergendxvoq4rnd.m3u8"
 },
 {
  "id": "tvro13-diva",
  "name": "Diva",
  "group": "Filme",
  "logo": "https://i.imgur.com/bgBZgW0.png",
  "url": "https://rundle.tv/proxy5.php?src=https://thor1.syndula001.cfd/diva/usergenm48Qhxrnd.m3u8"
 },
 {
  "id": "tvro13-dotto-tv",
  "name": "Dotto TV",
  "group": "Știri",
  "logo": "https://i.imgur.com/pfs882Z.png",
  "url": "https://live.dottotv.ro/index.m3u8"
 },
 {
  "id": "tvro13-drochia-tv",
  "name": "Drochia TV",
  "group": "General",
  "logo": "https://i.imgur.com/O6YZ0D5.png",
  "url": "http://89.41.66.141:8000/tvdrochia"
 },
 {
  "id": "tvro13-duck-tv",
  "name": "Duck TV",
  "group": "Copii",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/b/bc/Duck_TV.svg/revision/latest?cb=20191212111607",
  "url": "http://91.235.165.117:8002/play/a014/index.m3u8"
 },
 {
  "id": "tvro13-ebs",
  "name": "EbS",
  "group": "Știri",
  "logo": "https://i.imgur.com/DIIRPNN.png",
  "url": "https://streams.prd.commavservices.eu/live/ebs/index.m3u8"
 },
 {
  "id": "tvro13-emi-tv",
  "name": "Emi TV",
  "group": "Muzică",
  "logo": "https://i.imgur.com/B5zssCz.png",
  "url": "https://hls01ns.antenaplay.ro/hls/emi-tv-sd/index.m3u8"
 },
 {
  "id": "tvro13-etno-tv",
  "name": "Etno TV",
  "group": "General",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/e/ec/ETNOTV.svg/revision/latest?cb=20240313112928",
  "url": "https://hls02ns.antenaplay.ro/hls/etno-tv-sd/index.m3u8"
 },
 {
  "id": "tvro13-euronews-romania",
  "name": "Euronews România",
  "group": "Știri",
  "logo": "https://i.imgur.com/jUOVUXt.png",
  "url": "https://hls02ns.antenaplay.ro/hls/euronews-ro-sd/index.m3u8"
 },
 {
  "id": "tvro13-eurosport-1",
  "name": "Eurosport 1",
  "group": "Sport",
  "logo": "https://i.imgur.com/olQJgm7.png",
  "url": "http://89.44.231.73:7000/eurosport"
 },
 {
  "id": "tvro13-eurosport-2",
  "name": "Eurosport 2",
  "group": "Sport",
  "logo": "https://i.imgur.com/f56dHgR.png",
  "url": "http://89.44.231.73:7000/eurosport2"
 },
 {
  "id": "tvro13-exploris",
  "name": "Exploris",
  "group": "General",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/f/f7/Exploris.svg/revision/latest?cb=20230326105845",
  "url": "http://89.38.8.130:39419"
 },
 {
  "id": "tvro13-favorit-tv",
  "name": "Favorit TV",
  "group": "General",
  "logo": "https://i.imgur.com/sTy4FHs.png",
  "url": "https://hls02ns.antenaplay.ro/hls/favorit-sd/index.m3u8"
 },
 {
  "id": "tvro13-favorit-tv2",
  "name": "Favorit TV2",
  "group": "Muzică",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/a/a4/Favorit_TV_2_2026.png/revision/latest/scale-to-width-down/1000?cb=20260611201305",
  "url": "http://91.235.165.117:8002/play/a00o/index.m3u8"
 },
 {
  "id": "tvro13-film-cafe",
  "name": "Film Cafe",
  "group": "Filme",
  "logo": "https://i.imgur.com/jaKRnzU.png",
  "url": "https://rundle.tv/proxy5.php?src=https://atlantida1.aquax001.shop/cofyfilm/usergendxn8lzrnd.m3u8"
 },
 {
  "id": "tvro13-film-mania",
  "name": "Film Mania",
  "group": "Filme",
  "logo": "https://i.imgur.com/crhsomk.png",
  "url": "https://live.colatvromania.com/filmmania/manifest"
 },
 {
  "id": "tvro13-film-now",
  "name": "Film Now",
  "group": "Filme",
  "logo": "https://i.imgur.com/sSoRvGz.png",
  "url": "https://rundle.tv/proxy5.php?src=https://thor1.syndula001.cfd/df/usergendlg1ks0t2n.m3u8"
 },
 {
  "id": "tvro13-filmbox-comedy",
  "name": "FilmBox+ Comedy",
  "group": "Filme",
  "logo": "https://spiintl.com/data/files/kcfinderUploadDir/images/filmboxplus/filmbox%2Bcomedy.png",
  "url": "https://nosignal1.antenaplay.ro/hls/fb-comedy-hd/index.m3u8"
 },
 {
  "id": "tvro13-filmbox-hits",
  "name": "FilmBox+ Hits",
  "group": "Filme",
  "logo": "https://spiintl.com/data/files/kcfinderUploadDir/images/filmboxplus/filmbox%2Bhits.png",
  "url": "https://nosignal1.antenaplay.ro/hls/fb-hits-sd/index.m3u8"
 },
 {
  "id": "tvro13-filmbox-love-crime",
  "name": "FilmBox+ Love & Crime",
  "group": "Filme",
  "logo": "https://spiintl.com/data/files/kcfinderUploadDir/images/filmboxplus/filmbox%2Blove-and-crime.png",
  "url": "https://nosignal1.antenaplay.ro/hls/fb-love-and-crime-sd/index.m3u8"
 },
 {
  "id": "tvro13-filmbox-one",
  "name": "FilmBox+ One",
  "group": "Filme",
  "logo": "https://spiintl.com/data/files/kcfinderUploadDir/images/filmboxplus/filmbox%2Bone.png",
  "url": "https://nosignal1.antenaplay.ro/hls/fb-one-sd/index.m3u8"
 },
 {
  "id": "tvro13-fishing-hunting",
  "name": "Fishing & Hunting",
  "group": "Documentare",
  "logo": "https://i.imgur.com/KcTTnUA.png",
  "url": "http://88.212.7.14/live/test_fishing_hunting/playlist.m3u8"
 },
 {
  "id": "tvro13-food-network",
  "name": "Food Network",
  "group": "Lifestyle",
  "logo": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f9/Food_Network_New_Logo.png/960px-Food_Network_New_Logo.png",
  "url": "https://rundle.tv/proxy5.php?src=https://cronos.mangora1.cfd/travil/usergenjc20r4rnd.m3u8"
 },
 {
  "id": "tvro13-gorj-tv",
  "name": "Gorj TV",
  "group": "Regionale",
  "logo": "https://gorjtv.ro/wp-content/uploads/2017/05/logo-site-gorjtv.png",
  "url": "https://kick.n4ri.xyz/gorjtvlive247/index.m3u8"
 },
 {
  "id": "tvro13-h-t-music-channel",
  "name": "H!T Music Channel",
  "group": "Muzică",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/8/88/H%21T_Music_Channel_%282013%29.svg/revision/latest?cb=20210206133912",
  "url": "http://91.235.165.117:8001/play/a01e/index.m3u8"
 },
 {
  "id": "tvro13-happy-channel",
  "name": "Happy Channel",
  "group": "General",
  "logo": "https://i.imgur.com/kpFaiku.png",
  "url": "https://live77cdn2.antenaplay.ro/live2_aws4_sdi12/live2_aws4_sdi12_5000k.m3u8"
 },
 {
  "id": "tvro13-hbo",
  "name": "HBO",
  "group": "Filme",
  "logo": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/de/HBO_logo.svg/960px-HBO_logo.svg.png",
  "url": "https://rundle.tv/proxy5.php?src=https://thor1.syndula001.cfd/h1/usergendx172s9rnd.m3u8"
 },
 {
  "id": "tvro13-hbo-2",
  "name": "HBO 2",
  "group": "Filme",
  "logo": "https://i.imgur.com/53mBgZI.png",
  "url": "https://rundle.tv/proxy5.php?src=https://onyx1.mofta001.cfd/h2/usergendxn430rnd.m3u8"
 },
 {
  "id": "tvro13-hbo-3",
  "name": "HBO 3",
  "group": "Filme",
  "logo": "https://i.imgur.com/3QIHh2V.png",
  "url": "https://rundle.tv/proxy5.php?src=https://galandriel1.thobias001.cfd/h3/usergendx3kdg4rnd.m3u8"
 },
 {
  "id": "tvro13-hd365-tv",
  "name": "HD365 TV",
  "group": "General",
  "logo": "https://i.imgur.com/2cLx4ja.png",
  "url": "https://s2.netstreaming.eu/hd365.m3u8"
 },
 {
  "id": "tvro13-hgtv",
  "name": "HGTV",
  "group": "Lifestyle",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/8/8f/HGTV_2015_Blue.svg/revision/latest?cb=20170704124128",
  "url": "https://rundle.tv/proxy5.php?src=https://thor1.syndula001.cfd/hgtivi/usergenx3kly4rnd.m3u8"
 },
 {
  "id": "tvro13-history",
  "name": "History",
  "group": "Documentare",
  "logo": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/01/History_%282021%29.svg/500px-History_%282021%29.svg.png",
  "url": "http://91.235.165.117:8001/play/a08t/index.m3u8"
 },
 {
  "id": "tvro13-hit-fm",
  "name": "Hit FM",
  "group": "Muzică",
  "logo": "https://i.imgur.com/QwqM5j6.png",
  "url": "https://hitfm.nfthost.net/hls/hitfm/live_all/playlist.m3u8"
 },
 {
  "id": "tvro13-hora-tv",
  "name": "Hora TV",
  "group": "Muzică",
  "logo": "https://i.imgur.com/YwNxANn.png",
  "url": "http://91.235.165.117:8001/play/a02f/index.m3u8"
 },
 {
  "id": "tvro13-hunedoara-1",
  "name": "Hunedoara 1",
  "group": "General",
  "logo": "https://i.imgur.com/9bz15ad.png",
  "url": "https://netstreaming.eu/hd1.m3u8"
 },
 {
  "id": "tvro13-iasitv-life",
  "name": "IasiTV Life",
  "group": "General",
  "logo": "https://i.imgur.com/HY7EL5e.png",
  "url": "https://tv.streambox.ro/hls/itv/index.m3u8"
 },
 {
  "id": "tvro13-impact-tv",
  "name": "Impact TV",
  "group": "Muzică",
  "logo": "https://tvimpact.ro/impact-logo.png",
  "url": "https://live.tvimpact.ro:8088/hevc/index.m3u8"
 },
 {
  "id": "tvro13-impact-tv-2",
  "name": "Impact TV 2",
  "group": "Muzică",
  "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRwL2-8r1l1NDdmA6jkZYvHxPFrsIA7a8m-XdSpwC6Z&s=10",
  "url": "https://online.tvimpact.live/hls/impact_tv2.m3u8"
 },
 {
  "id": "tvro13-impact-tv-dance",
  "name": "Impact TV Dance",
  "group": "Muzică",
  "logo": "https://ritsatv.ru/files/poster/medium/900491.webp",
  "url": "https://online.tvimpact.live/hls/dancetv.m3u8"
 },
 {
  "id": "tvro13-impact-tv-manele",
  "name": "Impact TV Manele",
  "group": "Muzică",
  "logo": "https://i.imgur.com/4JdnUAd.png",
  "url": "https://online.tvimpact.live/hls/impact_tv.m3u8"
 },
 {
  "id": "tvro13-in-puii-mei",
  "name": "In Puii Mei",
  "group": "Filme",
  "logo": "https://assets.antenaplay.ro/2026/05/07/aUyRzOHx0tkHM6SXjA9K.png",
  "url": "https://live77cdn2.antenaplay.ro/live2_fast/ch7/stream.m3u8"
 },
 {
  "id": "tvro13-inedit-tv",
  "name": "Inedit TV",
  "group": "General",
  "logo": "https://i.imgur.com/HcFpNwA.png",
  "url": "https://hls02ns.antenaplay.ro/hls/inedit-tv-hd/index.m3u8"
 },
 {
  "id": "tvro13-info-hd",
  "name": "Info HD",
  "group": "General",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/e/ec/Info_TV_Deva.png/revision/latest?cb=20241109152015",
  "url": "https://netstreaming.eu/InfoHd.m3u8"
 },
 {
  "id": "tvro13-informatia-tv",
  "name": "Informatia TV",
  "group": "Știri",
  "logo": "https://i.imgur.com/P1ZbVRg.png",
  "url": "https://informatia.streamnet.ro/mobile_tv/informatiatv.m3u8"
 },
 {
  "id": "tvro13-insula-non-stop",
  "name": "Insula non stop",
  "group": "General",
  "logo": "https://assets.antenaplay.ro/2026/08/20/DlZIyQ0kSAH3YYj30Ovi.png",
  "url": "https://live77cdn2.antenaplay.ro/live2_sdi05/live2_sdi05.m3u8"
 },
 {
  "id": "tvro13-intermedia-tv",
  "name": "Intermedia TV",
  "group": "General",
  "logo": "https://i.imgur.com/cNXM4Mu.png",
  "url": "https://live.intermediatv.ro/ram/playlist.m3u8"
 },
 {
  "id": "tvro13-iroast",
  "name": "iRoast",
  "group": "Filme",
  "logo": "https://assets.antenaplay.ro/2026/05/07/1CKR5EoJo1qeSZCe9lkT.png",
  "url": "https://live77cdn2.antenaplay.ro/live2_fast/ch3/stream.m3u8"
 },
 {
  "id": "tvro13-iumor",
  "name": "iUmor",
  "group": "Filme",
  "logo": "https://assets.antenaplay.ro/2026/05/07/pB32HtJzC1i0xlH75Rb0.png",
  "url": "https://live77cdn2.antenaplay.ro/live2_fast/ch2/stream.m3u8"
 },
 {
  "id": "tvro13-job-tv",
  "name": "Job TV",
  "group": "General",
  "logo": "https://i.imgur.com/UzcZNe3.png",
  "url": "https://jobtvserver.eu/hls/stream.m3u8"
 },
 {
  "id": "tvro13-kanal-d",
  "name": "Kanal D",
  "group": "General",
  "logo": "https://i.imgur.com/15ILp0P.png",
  "url": "https://stream1.kanald.ro/iphone/knd-live.m3u8"
 },
 {
  "id": "tvro13-kanal-d2",
  "name": "Kanal D2",
  "group": "General",
  "logo": "https://i.imgur.com/0SMSIm9.png",
  "url": "https://stream2.kanald.ro/iphone/knd2-live.m3u8"
 },
 {
  "id": "tvro13-kapital-tv",
  "name": "Kapital TV",
  "group": "General",
  "logo": "https://i.imgur.com/Q1PYwkZ.png",
  "url": "https://hls02ns.antenaplay.ro/hls/kapital-tv-sd/index.m3u8"
 },
 {
  "id": "tvro13-kiss-tv",
  "name": "Kiss TV",
  "group": "Muzică",
  "logo": "https://i.imgur.com/NKfVymH.png",
  "url": "https://tv.broadcasting.ro/kisstv/a629c031-2170-4ee9-a36d-87a891aa3131.m3u8"
 },
 {
  "id": "tvro13-light-channel",
  "name": "Light Channel",
  "group": "Altele",
  "logo": "https://i.imgur.com/S3Fbf8T.png",
  "url": "http://streamer1.streamhost.org:1935/salive/GMIlcbgM/playlist.m3u8"
 },
 {
  "id": "tvro13-liratv",
  "name": "LiraTV",
  "group": "Muzică",
  "logo": "https://i.imgur.com/hBswXYZ.png",
  "url": "https://cloud2.streaminglivehd.com:1936/liratv/liratv/playlist.m3u8"
 },
 {
  "id": "tvro13-llbn-tv-romanian",
  "name": "LLBN TV Romanian",
  "group": "Religie",
  "logo": "https://i.imgur.com/WsOfy19.png",
  "url": "https://brightstar-romanian-pull-secure.akamaized.net/brightstarromanian/stream.m3u8"
 },
 {
  "id": "tvro13-m9tv-romania",
  "name": "M9TV Romania",
  "group": "General",
  "logo": "https://i.imgur.com/hRBNoVD.png",
  "url": "https://netstreaming.eu/m9tv.m3u8"
 },
 {
  "id": "tvro13-magic-tv",
  "name": "Magic TV",
  "group": "Muzică",
  "logo": "https://i.imgur.com/9izrr4d.png",
  "url": "https://tv.broadcasting.ro/magictv/925f90db-5c88-4190-a53d-5163cdffe6f4.m3u8"
 },
 {
  "id": "tvro13-marosvasarhelyi-radio-romania",
  "name": "Marosvasarhelyi Radio Romania",
  "group": "Muzică",
  "logo": "https://www.marosvasarhelyiradio.ro/wp-content/uploads/2019/03/radio-logo-white.svg",
  "url": "https://stream3.srr.ro/live/radio-muresm/playlist.m3u8"
 },
 {
  "id": "tvro13-mditv",
  "name": "mditv",
  "group": "General",
  "logo": "https://mditv.ro/wp-content/uploads/2025/02/LOGO_MDITV-3.png",
  "url": "http://91.235.165.117:8001/play/a01p/index.m3u8"
 },
 {
  "id": "tvro13-medicool-tv",
  "name": "MediCOOL TV",
  "group": "Lifestyle",
  "logo": "https://i.imgur.com/Xe7x1k2.png",
  "url": "https://live77cdn2.antenaplay.ro/live2_fast/ch1/stream.m3u8"
 },
 {
  "id": "tvro13-medika-tv",
  "name": "Medika TV",
  "group": "Lifestyle",
  "logo": "https://www.medikatv.ro/wp-content/uploads/2023/08/logo-medikatv.jpg",
  "url": "https://hls02ns.antenaplay.ro/hls/medika-tv-sd/index.m3u8"
 },
 {
  "id": "tvro13-metropola-tv",
  "name": "Metropola TV",
  "group": "General",
  "logo": "https://i.imgur.com/Gzq05v8.png",
  "url": "https://www.livemetropolatv.ro/MetropolaTV/Metro/playlist.m3u8"
 },
 {
  "id": "tvro13-minimax",
  "name": "Minimax",
  "group": "Copii",
  "logo": "https://upload.wikimedia.org/wikipedia/en/b/ba/Minimax_2021.svg",
  "url": "https://rundle.tv/proxy5.php?src=https://atlantida1.aquax001.shop/minimaxy/usergendxny9zrnd.m3u8"
 },
 {
  "id": "tvro13-mireasa",
  "name": "Mireasa",
  "group": "Filme",
  "logo": "https://i.imgur.com/k0VO0LH.png",
  "url": "https://stream1.antenaplay.ro/live/MireasaExtra/playlist.m3u8"
 },
 {
  "id": "tvro13-misa-tv",
  "name": "MISA TV",
  "group": "Religie",
  "logo": "https://i.imgur.com/2RxQNm6.png",
  "url": "https://vidl.misatv.ro:5050/MSTV/romanian_720p_baseline/playlist.m3u8"
 },
 {
  "id": "tvro13-misa-tv-czech",
  "name": "MISA TV Czech",
  "group": "Religie",
  "logo": "https://i.imgur.com/2RxQNm6.png",
  "url": "https://vidl.youniverse.name:5050/MSTV/czech_360p/playlist.m3u8"
 },
 {
  "id": "tvro13-misa-tv-english",
  "name": "MISA TV English",
  "group": "Religie",
  "logo": "https://i.imgur.com/2RxQNm6.png",
  "url": "https://vidh.youniverse.name:5050/MSTV/english/chunklist_w1133422319.m3u8"
 },
 {
  "id": "tvro13-misa-tv-hungarian",
  "name": "MISA TV Hungarian",
  "group": "Religie",
  "logo": "https://i.imgur.com/2RxQNm6.png",
  "url": "https://vidl.youniverse.name:5050/MSTV/hungarian_360p/playlist.m3u8"
 },
 {
  "id": "tvro13-moldova-1",
  "name": "Moldova 1",
  "group": "General",
  "logo": "https://i.imgur.com/ZbQY56v.png",
  "url": "https://v0.trm.md/static/streaming-playlists/hls/9b79338b-1870-4cd7-91d4-0f6ce5cac7ca/master.m3u8"
 },
 {
  "id": "tvro13-moldova-2",
  "name": "Moldova 2",
  "group": "General",
  "logo": "https://i.imgur.com/Hv6Nk8A.png",
  "url": "https://v0.trm.md/static/streaming-playlists/hls/d5fafab0-9c37-4746-9e7a-b2d6c0427015/master.m3u8"
 },
 {
  "id": "tvro13-moldova-tv",
  "name": "Moldova TV",
  "group": "General",
  "logo": "https://i.imgur.com/gPMlDCP.png",
  "url": "https://moldovatv.ro/live-tv/live.m3u8"
 },
 {
  "id": "tvro13-mooz-dance",
  "name": "Mooz Dance",
  "group": "Muzică",
  "logo": "https://i.imgur.com/aX70RD2.png",
  "url": "http://91.235.165.117:8001/play/a07s/index.m3u8"
 },
 {
  "id": "tvro13-mooz-hits",
  "name": "Mooz Hits",
  "group": "Muzică",
  "logo": "https://i.imgur.com/GwATd3Y.png",
  "url": "http://91.235.165.117:8001/play/a06g/index.m3u8"
 },
 {
  "id": "tvro13-mooz-ro",
  "name": "Mooz Ro",
  "group": "Muzică",
  "logo": "https://i.imgur.com/Ft24x5T.png",
  "url": "http://91.235.165.117:8001/play/a06f/index.m3u8"
 },
 {
  "id": "tvro13-motorvision",
  "name": "Motorvision+",
  "group": "Sport",
  "logo": "https://i.imgur.com/5cs5GkJ.png",
  "url": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/motorvision_en/live.livx/playlist.m3u8"
 },
 {
  "id": "tvro13-muscel-tv",
  "name": "Muscel TV",
  "group": "General",
  "logo": "https://i.ibb.co/Bq9CHyn/Musceltv1.png",
  "url": "https://cdn.streamnet.pro/musceltv/live/playlist.m3u8"
 },
 {
  "id": "tvro13-music-channel",
  "name": "Music Channel",
  "group": "Muzică",
  "logo": "https://i.imgur.com/nadVCxM.png",
  "url": "http://91.235.165.117:8001/play/a01u/index.m3u8"
 },
 {
  "id": "tvro13-nasul-tv",
  "name": "Nasul TV",
  "group": "General",
  "logo": "https://i.imgur.com/MoguWme.png",
  "url": "https://live.nasul.tv/live/stream.m3u8"
 },
 {
  "id": "tvro13-national-geographic",
  "name": "National Geographic",
  "group": "Documentare",
  "logo": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fc/Natgeologo.svg/960px-Natgeologo.svg.png",
  "url": "https://rundle.tv/proxy5.php?src=https://onyx1.mofta001.cfd/ngeo/usergenrnd84oeigt.m3u8"
 },
 {
  "id": "tvro13-national-geographic-wild",
  "name": "National Geographic Wild",
  "group": "Documentare",
  "logo": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/27/National_Geographic_Wild_logo.svg/960px-National_Geographic_Wild_logo.svg.png",
  "url": "https://flash1.bogulus1.cfd/wild/usergenr9qsi5gt.m3u8"
 },
 {
  "id": "tvro13-national-24-plus",
  "name": "Național 24 Plus",
  "group": "General",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/2/26/National_24_Plus_TV.svg/revision/latest/scale-to-width-down/1000?cb=20250202201124",
  "url": "https://hls01ns.antenaplay.ro/hls/n24-plus-sd/index.m3u8"
 },
 {
  "id": "tvro13-national-tv",
  "name": "Național TV",
  "group": "General",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/b/bd/National_TV_2025.png",
  "url": "https://hls01ns.antenaplay.ro/hls/national-tv-sd/index.m3u8"
 },
 {
  "id": "tvro13-national-tv2",
  "name": "Național TV2",
  "group": "General",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/a/a8/National_TV_2_2026.png/revision/latest/scale-to-width-down/1000?cb=20260611184456",
  "url": "http://91.235.165.117:8002/play/a098/index.m3u8"
 },
 {
  "id": "tvro13-nba-antenaplay",
  "name": "NBA AntenaPlay",
  "group": "Sport",
  "logo": "https://assets.antenaplay.ro/2024/10/25/HmBMStln2f1qwN0tAXpG.png",
  "url": "https://stream1.antenaplay.ro/promo/nba-meci/playlist.m3u8"
 },
 {
  "id": "tvro13-ncn",
  "name": "NCN",
  "group": "Regionale",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/c/c3/NCN.svg/revision/latest/scale-to-width-down/1000?cb=20191223182658",
  "url": "https://hls01ns.antenaplay.ro/hls/ncn-sd/index.m3u8"
 },
 {
  "id": "tvro13-nhl-antenaplay",
  "name": "NHL AntenaPlay",
  "group": "Sport",
  "logo": "https://assets.antenaplay.ro/2024/10/25/SN0nevshXwKDcZ2Tw1jm.png",
  "url": "https://stream1.antenaplay.ro/promo/nhl-02-0301/chunklist.m3u8"
 },
 {
  "id": "tvro13-nick-jr",
  "name": "Nick Jr",
  "group": "Copii",
  "logo": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Nick_Jr._logo_2023_(outline).svg/960px-Nick_Jr._logo_2023_(outline).svg.png",
  "url": "http://91.235.165.117:8001/play/a038/index.m3u8"
 },
 {
  "id": "tvro13-nickelodeon",
  "name": "Nickelodeon",
  "group": "Copii",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/6/60/Nickelodeon_Splat_2023.png/revision/latest?cb=20241009234318",
  "url": "http://91.235.165.117:8001/play/a05z/index.m3u8"
 },
 {
  "id": "tvro13-nicktoons",
  "name": "Nicktoons",
  "group": "Copii",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/7/71/NickToons_US_2023_Splat_Variant.png/revision/latest?cb=20251214221939",
  "url": "http://91.235.165.117:8001/play/a061/index.m3u8"
 },
 {
  "id": "tvro13-noroc-tv",
  "name": "Noroc TV",
  "group": "Muzică",
  "logo": "https://i.imgur.com/XvYqpqG.png",
  "url": "https://media.noroc.tv/noroc/bitrate_1080p.m3u8"
 },
 {
  "id": "tvro13-nostalgia-tv",
  "name": "Nostalgia TV",
  "group": "Filme",
  "logo": "https://assets.antenaplay.ro/2026/03/10/fX5tvuPLymvvR8lQmwO7.png",
  "url": "https://hls02ns.antenaplay.ro/hls/nostalgia-hd/index.m3u8"
 },
 {
  "id": "tvro13-nova-tv-brasov",
  "name": "Nova TV Brasov",
  "group": "General",
  "logo": "https://i.imgur.com/33Vn0Ij.png",
  "url": "http://novapress.ro:2022/live/nova/playlist.m3u8"
 },
 {
  "id": "tvro13-observator-news",
  "name": "Observator News",
  "group": "Știri",
  "logo": "https://i.imgur.com/f6xEIAr.png",
  "url": "https://live77cdn2.antenaplay.ro/live_ObservatorNews/live_ObservatorNews.m3u8"
 },
 {
  "id": "tvro13-orizont-tv",
  "name": "Orizont TV",
  "group": "Muzică",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/8/8b/Orizont_TV.svg/revision/latest/scale-to-width-down/1000?cb=20241219232954",
  "url": "https://hls01ns.antenaplay.ro/hls/orizont-tv-sd/index.m3u8"
 },
 {
  "id": "tvro13-party-mix",
  "name": "Party Mix",
  "group": "Muzică",
  "logo": "https://yt3.googleusercontent.com/ytc/AIdro_lCn4ThcMw7giX9jeLHURb1oqoNIYN3YlObhwLkrsSNfg=w226-c-h226-k-c0x00ffffff-no-l90-rj",
  "url": "https://hls02ns.antenaplay.ro/hls/party-mix-hd/index.m3u8"
 },
 {
  "id": "tvro13-prima-news",
  "name": "Prima News",
  "group": "Știri",
  "logo": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/57/Prima_News_logo_2022.svg/1280px-Prima_News_logo_2022.svg.png",
  "url": "https://hls02ns.antenaplay.ro/hls/prima-news-hd/index.m3u8"
 },
 {
  "id": "tvro13-prima-sport-1",
  "name": "Prima Sport 1",
  "group": "Sport",
  "logo": "https://static.wikia.nocookie.net/tvfanon6528/images/5/52/Prima_Sport_1_%282022-.n.v.%29.png/revision/latest/scale-to-width-down/1000?cb=20240205121905",
  "url": "http://91.235.165.117:8001/play/a07x/index.m3u8"
 },
 {
  "id": "tvro13-prima-sport-2",
  "name": "Prima Sport 2",
  "group": "Sport",
  "logo": "https://i.imgur.com/hROcepe.png",
  "url": "http://91.235.165.117:8001/play/a07y/index.m3u8"
 },
 {
  "id": "tvro13-prima-sport-3",
  "name": "Prima Sport 3",
  "group": "Sport",
  "logo": "https://static.wikia.nocookie.net/tvfanon6528/images/9/9a/Prima_Sport_3_%282022-.n.v.%29.png/revision/latest/scale-to-width-down/1000?cb=20240205122802",
  "url": "http://91.235.165.117:8001/play/a07z/index.m3u8"
 },
 {
  "id": "tvro13-prima-sport-4",
  "name": "Prima Sport 4",
  "group": "Sport",
  "logo": "https://i.imgur.com/lqaIIhc.png",
  "url": "http://91.235.165.117:8001/play/a080/index.m3u8"
 },
 {
  "id": "tvro13-privesc-eu-tv",
  "name": "Privesc.Eu TV",
  "group": "Știri",
  "logo": "https://i.imgur.com/ukBacSn.png",
  "url": "https://cachestar.privesc.eu/liniar/moldova/playlist.m3u8"
 },
 {
  "id": "tvro13-pro-arena",
  "name": "Pro Arena",
  "group": "Sport",
  "logo": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/54/PRO_Arena_Logo_%282022-present%29.svg/960px-PRO_Arena_Logo_%282022-present%29.svg.png",
  "url": "http://91.235.165.117:8001/play/a082/index.m3u8"
 },
 {
  "id": "tvro13-pro-cinema",
  "name": "Pro Cinema",
  "group": "Filme",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/a/a6/Pro_Cinema_logo_2022.svg/revision/latest/scale-to-width-down/1000?cb=20220419100521",
  "url": "https://rundle.tv/proxy5.php?src=https://cdn.sharkan.shop/porkynema/usergenrnd0ek16ane0rfkew4l.m3u8"
 },
 {
  "id": "tvro13-pro-tv",
  "name": "PRO TV",
  "group": "General",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/8/8a/Pro_TV_Aug_2025.svg/revision/latest/scale-to-width-down/1000?cb=20250810105837",
  "url": "http://91.235.165.117:8001/play/a08s/index.m3u8"
 },
 {
  "id": "tvro13-pro-tv-chisinau",
  "name": "PRO TV Chisinau",
  "group": "General",
  "logo": "https://i.imgur.com/X5PYRxF.png",
  "url": "http://178.76.68.60:7442/15/mpegts"
 },
 {
  "id": "tvro13-profi-24-tv",
  "name": "Profi 24 TV",
  "group": "General",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/0/0f/Profi_24_TV.png/revision/latest?cb=20251020190432",
  "url": "https://live.ro24tv.ro/hls/stream.m3u8"
 },
 {
  "id": "tvro13-protv-news",
  "name": "PROTV News",
  "group": "Știri",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/8/85/Pro_TV_News_%282017%29.png/revision/latest?cb=20171005155753",
  "url": "https://cmero-ott-live.ssl.cdn.cra.cz/channels/cme-ro-voyo-news/playlist-live_fullhd.m3u8"
 },
 {
  "id": "tvro13-quantum-tv",
  "name": "Quantum TV",
  "group": "General",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/0/05/Quantum.jpg/revision/latest?cb=20241116163233",
  "url": "https://vs2140.vcdn.biz/0ca68e9e27bff1ff8d23519b5d9acbfe_megogo/live/hls/b/700_2490_4000/u_sid/0/o/190218421/rsid/0ad6062a-da94-4998-9598-08eece834674/u_uid/0/u_vod/0/u_device/cms_webandroid/u_devicekey/_site_mobile/lip/86.120.126.66*asn/u_srvc/109126/u_did/web_00eb8979dc50e08f4572830b5a96f2db28ddd9581263144fcb95c26c90424491/type.live/chunklist-sid9102974610344929476-b2490000.m3u8"
 },
 {
  "id": "tvro13-qub-tv",
  "name": "QUB TV",
  "group": "Regionale",
  "logo": "https://i.imgur.com/GvyF2Wh.png",
  "url": "https://live.djemba.ro/memfs/474f9942-f72b-4130-817a-435cd54b2c36.m3u8"
 },
 {
  "id": "tvro13-radio-chisinau",
  "name": "Radio Chisinau",
  "group": "Muzică",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/5/56/Radio_Chi%C8%99in%C4%83u.svg",
  "url": "https://radiochisinau.md/hls/RChisinau.m3u8"
 },
 {
  "id": "tvro13-radio-fx-net",
  "name": "Radio Fx Net",
  "group": "Muzică",
  "logo": "https://radiofxnet.ro/wp-content/uploads/2021/03/cropped-cropped-cropped-cropped-Radio_FX_Net_logo-1-1.png",
  "url": "https://streamlov.alsolnet.com/radiofxnet/live/playlist.m3u8"
 },
 {
  "id": "tvro13-radio-moldova",
  "name": "Radio Moldova",
  "group": "General",
  "logo": "https://i.imgur.com/wNifDCo.png",
  "url": "https://radiolive.trm.md/hls_rma/actualitati.m3u8"
 },
 {
  "id": "tvro13-radio-moldova-muzical",
  "name": "Radio Moldova Muzical",
  "group": "Muzică",
  "logo": "https://i.imgur.com/ZFHWst4.png",
  "url": "https://radiolive.trm.md:8001/hls_rmm/muzical.m3u8"
 },
 {
  "id": "tvro13-radio-moldova-tineret",
  "name": "Radio Moldova Tineret",
  "group": "General",
  "logo": "https://i.imgur.com/h2oZuyc.png",
  "url": "https://radiolive.trm.md:8001/hls_rmt/tineret.m3u8"
 },
 {
  "id": "tvro13-radio-romania-3net",
  "name": "Radio Romania 3Net",
  "group": "Muzică",
  "logo": "https://www.radio3net.ro/img/logos/logo_3.png",
  "url": "https://media.3netmedia.ro/hls/stream.m3u8"
 },
 {
  "id": "tvro13-radio-romania-antena-satelor",
  "name": "Radio Romania Antena Satelor",
  "group": "Muzică",
  "logo": "https://www.antenasatelor.ro/templates/default/images/custom/logo-main.svg",
  "url": "https://stream3.srr.ro/live/antenasatelor/chunklist_w1642210843.m3u8"
 },
 {
  "id": "tvro13-radio-romania-iasi",
  "name": "Radio Romania Iasi",
  "group": "General",
  "logo": "https://www.radioiasi.ro/wp-content/themes/radioiasi/images/custom/logo-iasi.svg",
  "url": "https://stream3.srr.ro/live/radio-iasi/playlist.m3u8"
 },
 {
  "id": "tvro13-radio-romania-oltenia-craiova",
  "name": "Radio Romania Oltenia-Craiova",
  "group": "General",
  "logo": "https://www.rador.ro/wp-content/uploads/2017/06/logo-radio-oltenia-craiova.png",
  "url": "https://stream3.srr.ro/live/Radio-Oltenia/playlist.m3u8"
 },
 {
  "id": "tvro13-radio-romania-targu-mures",
  "name": "Radio Romania Targu Mures",
  "group": "General",
  "logo": "https://myradioonline.ro/public/uploads/radio_img/radio-romania-targu-mures/fb_cover.jpg",
  "url": "https://stream3.srr.ro/live/radio-muresr/playlist.m3u8"
 },
 {
  "id": "tvro13-radio-zu",
  "name": "Radio ZU",
  "group": "Muzică",
  "logo": "https://radiozu.ro/img/logo-zu.png",
  "url": "https://stream1.antenaplay.ro/zurtv/zurtv/chunklist.m3u8"
 },
 {
  "id": "tvro13-rapsodia-tv",
  "name": "Rapsodia TV",
  "group": "Muzică",
  "logo": "https://i.imgur.com/mwMG7BB.png",
  "url": "http://hls02ns.antenaplay.ro/hls/rapsoida-tv-sd/index.m3u8"
 },
 {
  "id": "tvro13-realitatea-plus",
  "name": "Realitatea Plus",
  "group": "Știri",
  "logo": "https://i.imgur.com/kqEPVPk.png",
  "url": "https://stream.realitatea.net/realitatea/plus_md/ts:playlist.m3u8"
 },
 {
  "id": "tvro13-realitatea-sportiva",
  "name": "Realitatea Sportivă",
  "group": "Sport",
  "logo": "https://i.imgur.com/BaEyZto.png",
  "url": "https://stream.realitatea.net/realitatea/sportiva_md/ts:playlist.m3u8"
 },
 {
  "id": "tvro13-realitatea-star",
  "name": "Realitatea Star",
  "group": "Lifestyle",
  "logo": "https://i.imgur.com/bNdpyAZ.png",
  "url": "https://stream.realitatea.net/realitatea/star_md/ts:playlist.m3u8"
 },
 {
  "id": "tvro13-realitatea-tv",
  "name": "Realitatea TV",
  "group": "Știri",
  "logo": "https://i.imgur.com/Ul4IIfX.png",
  "url": "https://realitatealive.md/tv/rlive.m3u8"
 },
 {
  "id": "tvro13-republikanews-tv",
  "name": "RepublikaNews TV",
  "group": "Știri",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/0/01/RepublikaNewsTVPloie%C8%99ti.svg/revision/latest?cb=20250125132926",
  "url": "https://v1.mediastreaming.ro/stream/hls/ploiestitv.m3u8"
 },
 {
  "id": "tvro13-rock-tv",
  "name": "Rock TV",
  "group": "Muzică",
  "logo": "https://i.imgur.com/VB88A5V.png",
  "url": "https://tv.broadcasting.ro/rocktv/85c83a80-4f71-4f2d-a8d6-43f676896bcb.m3u8"
 },
 {
  "id": "tvro13-roman-tv",
  "name": "Roman TV",
  "group": "General",
  "logo": "https://i.imgur.com/oVeuIY5.png",
  "url": "https://twitch.n4ri.xyz/romantv__/index.m3u8"
 },
 {
  "id": "tvro13-romantic-fm",
  "name": "Romantic FM",
  "group": "Muzică",
  "logo": "https://assets.antenaplay.ro/2023/08/16/u0AuO3YCe1bdz3xSHgeK.png",
  "url": "https://stream1.antenaplay.ro/zurtv/rfmprem/chunklist.m3u8"
 },
 {
  "id": "tvro13-romania-tv",
  "name": "România TV",
  "group": "Știri",
  "logo": "https://i.imgur.com/ZIfEp5I.png",
  "url": "https://hls01ns.antenaplay.ro/hls/romania-tv-sd/index.m3u8"
 },
 {
  "id": "tvro13-rotv-valencia",
  "name": "ROTV Valencia",
  "group": "General",
  "logo": "https://i.imgur.com/0TDnVQ4.png",
  "url": "https://rotv.romediavalencia.com:3839/live/rotvlive.m3u8"
 },
 {
  "id": "tvro13-rtn-chicago",
  "name": "RTN Chicago",
  "group": "Religie",
  "logo": "https://i.ibb.co/wwchqYk/889dc1-937ba3d8d4ed4331a668a1c544766318-mv2.png",
  "url": "https://651c69fa2ff4e.streamlock.net/3707/live1/chunklist.m3u8"
 },
 {
  "id": "tvro13-salajeanul-info",
  "name": "Salajeanul INFO",
  "group": "General",
  "logo": "https://i.imgur.com/IoSqOH7.png",
  "url": "https://twitch.n4ri.xyz/salajeanulnfo1/index.m3u8"
 },
 {
  "id": "tvro13-sangeorz-tv",
  "name": "Sangeorz TV",
  "group": "Altele",
  "logo": "https://sangeorztv.ro/wp-content/uploads/2025/12/sangeorz-tv-3.png",
  "url": "https://live.sangeorztv.ro:8443/live/index.m3u8?cookieCheck=1"
 },
 {
  "id": "tvro13-sens-tv",
  "name": "Sens TV",
  "group": "Lifestyle",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/a/a9/Sens_TV.png/revision/latest?cb=20231211141523",
  "url": "https://live.senstv.ro/live/senstv_1080p/chunklist.m3u8"
 },
 {
  "id": "tvro13-skyshowtime-1",
  "name": "SkyShowtime 1",
  "group": "Filme",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/a/a0/SkyShowtime_1.svg/revision/latest?cb=20220920074626",
  "url": "https://rundle.tv/proxy5.php?src=https%3A%2F%2Fthor1.syndula001.cfd%2Fschi1%2Fusergendxn430rnd-got.htm"
 },
 {
  "id": "tvro13-skyshowtime-2",
  "name": "SkyShowtime 2",
  "group": "Filme",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/0/09/SkyShowtime_2.svg/revision/latest?cb=20220920074646",
  "url": "https://rundle.tv/proxy5.php?src=https%3A%2F%2Fthor1.syndula001.cfd%2Fschi2%2Fusergendxj85trnd-got.htm"
 },
 {
  "id": "tvro13-slager-tv",
  "name": "Sláger TV",
  "group": "Muzică",
  "logo": "https://i.imgur.com/qDNRgSQ.png",
  "url": "http://88.212.7.14/live/test_slager_tv_hungary_1200_atk/playlist.m3u8"
 },
 {
  "id": "tvro13-smart-radio",
  "name": "Smart Radio",
  "group": "Muzică",
  "logo": "https://www.smartradio.ro/wp-content/themes/smart-radio/img/Logo_SmartRadio.png",
  "url": "https://streamw.m.ro/Regie/radio.stream/chunklist.m3u8"
 },
 {
  "id": "tvro13-smart-tv",
  "name": "Smart TV",
  "group": "General",
  "logo": "https://i.imgur.com/3QUH7WS.png",
  "url": "https://stream-aleph.m.ro/live/Smartv.stream/playlist.m3u8"
 },
 {
  "id": "tvro13-sor-tv",
  "name": "Sor TV",
  "group": "General",
  "logo": "https://i.imgur.com/BcfZgD8.png",
  "url": "http://188.237.212.16:8888/live/cameraFeed.m3u8"
 },
 {
  "id": "tvro13-sperantatv",
  "name": "SperantaTV",
  "group": "Religie",
  "logo": "https://i.imgur.com/KUyqQCX.png",
  "url": "https://jstre.am/live/jsl:2gNjpghXRLE.m3u8"
 },
 {
  "id": "tvro13-sport-extra",
  "name": "Sport Extra",
  "group": "Sport",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/f/fa/Sport_Extra_horizontal.svg/revision/latest/scale-to-width-down/1000?cb=20220425110755",
  "url": "http://91.235.165.117:8001/play/a087/index.m3u8"
 },
 {
  "id": "tvro13-sport-total-fm",
  "name": "Sport Total FM",
  "group": "Sport",
  "logo": "https://sptfm.ro/wp-content/uploads/2021/05/logo-sport-total-fm-01.png",
  "url": "https://livesptfm.com/SPTFM/Live/playlist.m3u8"
 },
 {
  "id": "tvro13-super-tv",
  "name": "Super TV",
  "group": "Muzică",
  "logo": "https://i.imgur.com/pzxUE0O.png",
  "url": "http://iptv.supertv.ro:8000/play/a001/index.m3u8"
 },
 {
  "id": "tvro13-taraf-tv",
  "name": "Taraf TV",
  "group": "Muzică",
  "logo": "https://i.imgur.com/0iuwjbK.png",
  "url": "https://hls02ns.antenaplay.ro/hls/taraf-tv-sd/index.m3u8"
 },
 {
  "id": "tvro13-tele7abc-hd",
  "name": "Tele7ABC HD",
  "group": "General",
  "logo": "https://i.imgur.com/CheqyWH.png",
  "url": "https://live.tele7abc.ro/hls/stream/index.m3u8"
 },
 {
  "id": "tvro13-tele7music",
  "name": "Tele7music",
  "group": "Muzică",
  "logo": "https://i.imgur.com/11b5W8u.png",
  "url": "https://live.tele7music.ro/hls/stream/index.m3u8"
 },
 {
  "id": "tvro13-telem-botosani",
  "name": "TeleM Botosani",
  "group": "General",
  "logo": "https://i.imgur.com/3EZ8CmJ.png",
  "url": "http://89.137.197.15:8080/testing/pl5/playlist/ram/playlist.m3u8"
 },
 {
  "id": "tvro13-telemoldova",
  "name": "TeleMoldova +",
  "group": "Știri",
  "logo": "https://i.imgur.com/8z0zLjw.jpeg",
  "url": "https://vdo.ssl-stream.com:3247/stream/play.m3u8"
 },
 {
  "id": "tvro13-telestar1",
  "name": "Telestar1",
  "group": "Altele",
  "logo": "https://i.imgur.com/BTKh5ef.png",
  "url": "https://dvb.tennet.ro/mobile_tv/telestar.m3u8"
 },
 {
  "id": "tvro13-tequila-music-tv",
  "name": "Tequila Music TV",
  "group": "Muzică",
  "logo": "https://tequilamusic.net/imagini/tv-logo.png",
  "url": "https://stream.tequilamusic.net/hls/tequila_tv.m3u8"
 },
 {
  "id": "tvro13-tezaur-tv",
  "name": "Tezaur TV",
  "group": "Muzică",
  "logo": "https://i.imgur.com/eAagwLW.png",
  "url": "https://tezaurtv.md/stream/index.m3u8"
 },
 {
  "id": "tvro13-timeless-dizi-channel",
  "name": "Timeless Dizi Channel",
  "group": "Filme",
  "logo": "https://i.imgur.com/s3Sqd4L.png",
  "url": "https://nosignal1.antenaplay.ro/hls/dzi-int-hd/index.m3u8"
 },
 {
  "id": "tvro13-tlc",
  "name": "TLC",
  "group": "Lifestyle",
  "logo": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/74/TLC_Logo.svg/960px-TLC_Logo.svg.png",
  "url": "http://91.235.165.117:8001/play/a08f/index.m3u8"
 },
 {
  "id": "tvro13-traditional-tv",
  "name": "Tradițional TV",
  "group": "Muzică",
  "logo": "https://i.ibb.co/G5bNH48/Traditional-TV-HD.png",
  "url": "http://83.103.149.75:8085/udp/239.30.0.9:4000"
 },
 {
  "id": "tvro13-tralala-dsn",
  "name": "TraLaLa DSN",
  "group": "Copii",
  "logo": "https://tralaladsn.ro/assets/identity/logo.svg",
  "url": "https://hls01ns.antenaplay.ro/hls/tralala-desene-animate-hd/index.m3u8"
 },
 {
  "id": "tvro13-tralala-tv",
  "name": "Tralala TV",
  "group": "Copii",
  "logo": "https://i.imgur.com/xJBMnjy.png",
  "url": "https://hls01ns.antenaplay.ro/hls/tralala-hd/index.m3u8"
 },
 {
  "id": "tvro13-travel-mix",
  "name": "Travel Mix",
  "group": "General",
  "logo": "https://i.imgur.com/Ga0bjZP.png",
  "url": "http://91.235.165.117:8001/play/a08c/index.m3u8"
 },
 {
  "id": "tvro13-trinitas-tv",
  "name": "Trinitas TV",
  "group": "Religie",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/9/91/Trinitas_TV_%282018%29.svg/revision/latest?cb=20210506192259",
  "url": "https://hls01ns.antenaplay.ro/hls/trinitas-tv-sd/index.m3u8"
 },
 {
  "id": "tvro13-tv-arad",
  "name": "TV Arad",
  "group": "Regionale",
  "logo": "https://i.imgur.com/4yZV72X.png",
  "url": "https://live.djemba.ro/memfs/1b01c281-126d-4787-9d51-9e06c96bb9f9.m3u8"
 },
 {
  "id": "tvro13-tv-buzau",
  "name": "TV Buzău",
  "group": "Regionale",
  "logo": "https://i.imgur.com/GhFmUVO.png",
  "url": "http://78.96.33.89:8080"
 },
 {
  "id": "tvro13-tv-paprika",
  "name": "TV Paprika",
  "group": "Lifestyle",
  "logo": "https://i.imgur.com/3fuXBHT.png",
  "url": "https://rundle.tv/proxy5.php?src=https://galandriel1.thobias001.cfd/papi/usergendxs3jk0s9nd.m3u8"
 },
 {
  "id": "tvro13-tv-se",
  "name": "TV SE",
  "group": "Altele",
  "logo": "https://i.imgur.com/r4zKU1e.png",
  "url": "http://91.235.165.117:8001/play/a00p/index.m3u8"
 },
 {
  "id": "tvro13-tv-sud",
  "name": "TV SUD",
  "group": "Știri",
  "logo": "https://i.imgur.com/m3Slmbe.png",
  "url": "https://stream2.live-stream.ro/WebRTCApp/streams/118334672595255049029831.m3u8"
 },
 {
  "id": "tvro13-tv-as",
  "name": "TV-AS",
  "group": "Muzică",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/0/06/TV_AS.png/revision/latest/scale-to-width-down/1000?cb=20241117150631",
  "url": "https://hls01ns.antenaplay.ro/hls/tv-as-sd/index.m3u8"
 },
 {
  "id": "tvro13-tv1",
  "name": "TV1",
  "group": "General",
  "logo": "https://tv1sm.ro/uploads/logo/logo_6725d98a792221-79839652.jpg",
  "url": "https://netstreaming.eu/tv1.m3u8"
 },
 {
  "id": "tvro13-tvplus-suceava",
  "name": "TVPlus Suceava",
  "group": "Altele",
  "logo": "https://i.imgur.com/f4fzoLe.png",
  "url": "http://85.186.22.140/testing/pl5/playlist/ram/playlist.m3u8"
 },
 {
  "id": "tvro13-tvr-1",
  "name": "TVR 1",
  "group": "General",
  "logo": "https://i.imgur.com/CcUX1gB.png",
  "url": "https://tvr-1.lg.mncdn.com/tvr1/smil:tvr1.smil/playlist.m3u8"
 },
 {
  "id": "tvro13-tvr-2",
  "name": "TVR 2",
  "group": "General",
  "logo": "https://i.imgur.com/mKouHIZ.png",
  "url": "https://tvr-2.lg.mncdn.com/tvr2/smil:tvr2.smil/playlist.m3u8"
 },
 {
  "id": "tvro13-tvr-3",
  "name": "TVR 3",
  "group": "General",
  "logo": "https://i.imgur.com/yHCuTap.png",
  "url": "https://tvr-3.lg.mncdn.com/tvr3/smil:tvr3.smil/playlist.m3u8"
 },
 {
  "id": "tvro13-tvr-cluj",
  "name": "TVR Cluj",
  "group": "Regionale",
  "logo": "https://i.imgur.com/RkDra93.png",
  "url": "https://tvr-cluj.lg.mncdn.com/tvrcluj/smil:tvrcluj.smil/playlist.m3u8"
 },
 {
  "id": "tvro13-tvr-craiova",
  "name": "TVR Craiova",
  "group": "Regionale",
  "logo": "https://i.imgur.com/vxWbQiy.png",
  "url": "https://tvr-craiova.lg.mncdn.com/tvrcraiova/smil:tvrcraiova.smil/playlist.m3u8"
 },
 {
  "id": "tvro13-tvr-cultural",
  "name": "TVR Cultural",
  "group": "General",
  "logo": "https://i.imgur.com/U9i70C9.png",
  "url": "https://tvr-cultural.lg.mncdn.com/tvrcultural/smil:tvrcultural.smil/playlist.m3u8"
 },
 {
  "id": "tvro13-tvr-folclor",
  "name": "TVR Folclor",
  "group": "General",
  "logo": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/TVR_Folclor_Logo_2023.svg/960px-TVR_Folclor_Logo_2023.svg.png",
  "url": "https://tvr-folclor.lg.mncdn.com/tvrfolclor/smil:tvrfolclor.smil/playlist.m3u8"
 },
 {
  "id": "tvro13-tvr-iasi",
  "name": "TVR Iași",
  "group": "Regionale",
  "logo": "https://i.imgur.com/Kxkihds.png",
  "url": "https://tvr-iasi.lg.mncdn.com/tvriasi/smil:tvriasi.smil/playlist.m3u8"
 },
 {
  "id": "tvro13-tvr-info",
  "name": "TVR Info",
  "group": "Știri",
  "logo": "https://i.imgur.com/7oE7ThR.png",
  "url": "https://tvr-info.lg.mncdn.com/tvrinfo/smil:tvrinfo.smil/playlist.m3u8"
 },
 {
  "id": "tvro13-tvr-international",
  "name": "TVR International",
  "group": "General",
  "logo": "https://i.imgur.com/w28wcHs.png",
  "url": "https://tvr-international.lg.mncdn.com/tvrinternational/smil:tvrinternational.smil/playlist.m3u8"
 },
 {
  "id": "tvro13-tvr-moldova",
  "name": "TVR Moldova",
  "group": "General",
  "logo": "https://i.imgur.com/wDe9gL2.png",
  "url": "https://tvr-tvrmoldova.cdn.zitec.com/live/tvrmoldova/main.m3u8"
 },
 {
  "id": "tvro13-tvr-sport",
  "name": "TVR Sport",
  "group": "Sport",
  "logo": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/TVR_Sport_Logo_2023.svg/960px-TVR_Sport_Logo_2023.svg.png",
  "url": "https://tvr-sport.lg.mncdn.com/tvrsport/smil:tvrsport.smil/playlist.m3u8"
 },
 {
  "id": "tvro13-tvr-timisoara",
  "name": "TVR Timișoara",
  "group": "Regionale",
  "logo": "https://i.imgur.com/0x6Edei.png",
  "url": "https://tvr-timisoara.lg.mncdn.com/tvrtimisoara/smil:tvrtimisoara.smil/playlist.m3u8"
 },
 {
  "id": "tvro13-tvr-targu-mures",
  "name": "TVR Târgu Mureș",
  "group": "Regionale",
  "logo": "https://i.imgur.com/9Hptdqj.png",
  "url": "https://tvr-tgmures.lg.mncdn.com/tvrtgmures/smil:tvrtgmures.smil/playlist.m3u8"
 },
 {
  "id": "tvro13-tvsat",
  "name": "TVSat",
  "group": "Altele",
  "logo": "https://i.imgur.com/54GHZMv.png",
  "url": "http://89.38.8.130:39443"
 },
 {
  "id": "tvro13-unu-tv",
  "name": "UNU TV",
  "group": "Știri",
  "logo": "https://i.imgur.com/og3KpLe.png",
  "url": "https://live.unutv.md/hls/unutv/index.m3u8"
 },
 {
  "id": "tvro13-utv",
  "name": "UTV",
  "group": "Muzică",
  "logo": "https://i.imgur.com/aBdz9IT.png",
  "url": "http://85.122.151.4:2323"
 },
 {
  "id": "tvro13-viasat-epic-drama",
  "name": "Viasat Epic Drama",
  "group": "Filme",
  "logo": "https://upload.wikimedia.org/wikipedia/commons/e/e1/Viasat_Epic_Drama_2026.svg",
  "url": "https://rundle.tv/proxy5.php?src=https://atlantida1.aquax001.shop/epi/usergendxt1v8klq6rnd.m3u8"
 },
 {
  "id": "tvro13-viasat-explore",
  "name": "Viasat Explore",
  "group": "Documentare",
  "logo": "https://upload.wikimedia.org/wikipedia/commons/7/71/Viasat_Explore_2026.svg",
  "url": "https://rundle.tv/proxy5.php?src=https://cdn.doloresmanga.xyz/vexplr/usergenrnd7ke5lgt.m3u8"
 },
 {
  "id": "tvro13-viasat-history",
  "name": "Viasat History",
  "group": "Documentare",
  "logo": "https://upload.wikimedia.org/wikipedia/commons/9/9e/Viasat_History_2026.svg",
  "url": "https://rundle.tv/proxy5.php?src=https://cdn.doloresmanga.xyz/vhis/usergenrnd4v6g8eigt.m3u8"
 },
 {
  "id": "tvro13-viasat-kino",
  "name": "Viasat Kino",
  "group": "Filme",
  "logo": "https://static.wikia.nocookie.net/logopedia/images/0/0f/Viasat_Kino_2025.svg/revision/latest?cb=20250506205346",
  "url": "http://91.235.165.117:8001/play/a055/index.m3u8"
 },
 {
  "id": "tvro13-viasat-nature",
  "name": "Viasat Nature",
  "group": "Documentare",
  "logo": "https://upload.wikimedia.org/wikipedia/commons/2/24/Cropped-viasat-nature.png",
  "url": "https://rundle.tv/proxy5.php?src=https://cdn.doloresmanga.xyz/vnature/usergenrnd2g9eqk.m3u8"
 },
 {
  "id": "tvro13-vocea-basarabiei-tv",
  "name": "Vocea Basarabiei TV",
  "group": "Altele",
  "logo": "https://i.imgur.com/irP8QLs.png",
  "url": "https://media.voceabasarabiei.md/vocea/bitrate_1080p.m3u8"
 },
 {
  "id": "tvro13-warner-tv",
  "name": "Warner TV",
  "group": "Filme",
  "logo": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Warner2018LA.png/960px-Warner2018LA.png",
  "url": "http://91.235.165.117:8001/play/a08h/index.m3u8"
 },
 {
  "id": "tvro13-zece-tv",
  "name": "Zece TV",
  "group": "Altele",
  "logo": "https://zece.tv/wp-content/uploads/2024/06/mic.jpg.webp",
  "url": "https://zecetv.ilink.ro:8088/hls/live.m3u8"
 }
];

let cache = { at: 0, channels: [] };

// Surse inlocuite verificat 2026-12-27:
// Viasat Kino din lista e MPEG-2+MP2 (sunet fara imagine pe Samsung);
// varianta rundle e H.264 720x576 + AAC, compatibila.
const OVERRIDES = {
  'Viasat Kino (Romania) (576i)': 'https://rundle.tv/proxy5.php?src=https://flash1.bogulus1.cfd/tivi10/usergenrxs4f7zc.m3u8'
};

function slug(s) {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function parsePlaylist(text) {
  const lines = text.split(/\r?\n/);
  const channels = [];
  const seen = new Map();
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line.startsWith('#EXTINF')) continue;
    let j = i + 1; while (j < lines.length && lines[j].trim().startsWith('#')) j++;
    const url = (lines[j] || '').trim();
    if (!/^https?:\/\//.test(url)) continue;
    const name = line.slice(line.lastIndexOf(',') + 1).trim();
    const logo = (line.match(/tvg-logo="([^"]*)"/) || [])[1] || '';
    const group = (line.match(/group-title="([^"]*)"/) || [])[1] || 'General';
    const cleanName = name.replace(/\s*\((\d+p|Not 24\/7)\)\s*/gi, ' ').replace(/\s+/g, ' ').trim();
    if (/\bradio\b/i.test(cleanName)) continue; // fara canale radio
    if (/(music|kids|animation)/i.test(group)) continue; // fara muzica, copii, desene animate
    if (!KEEP.has(cleanName)) continue; // doar canalele alese de Alexandru
    let id = 'tvro-' + slug(cleanName);
    if (seen.has(id)) id = id + '-' + (seen.get(id) + 1);
    seen.set(id.replace(/-\d+$/, ''), (seen.get(id.replace(/-\d+$/, '')) || 0) + 1);
    channels.push({ id, name: cleanName, rawName: name, logo, group, url: OVERRIDES[cleanName] || url });
  }
  channels.sort((a, b) => a.name.localeCompare(b.name, 'ro'));
  return channels;
}

async function getChannels() {
  if (cache.channels.length && Date.now() - cache.at < CACHE_MS) return cache.channels;
  try {
    const texts = await Promise.all(PLAYLIST_URLS.map(async u => {
      const res = await fetch(u);
      if (!res.ok) throw new Error('playlist ' + res.status);
      return res.text();
    }));
    const byUrl = new Map();
    for (const c of parsePlaylist(texts.join('\n'))) {
      if (!byUrl.has(c.name)) byUrl.set(c.name, c);
    }
    const channels = [...byUrl.values()].sort((a, b) => a.name.localeCompare(b.name, 'ro'));
    if (channels.length) cache = { at: Date.now(), channels };
  } catch (e) {
    console.error('Playlist fetch failed:', e.message);
  }
  return cache.channels;
}

function genres(channels) {
  return [...new Set(channels.map(c => c.group))].sort();
}

async function manifest() {
  const channels = await getChannels();
  return {
    id: 'ro.tvgo.romania2',
    version: '4.0.0',
    name: 'TVGo România',
    description: 'TVGo România 4.0.0 — lista mare: ' + BIG.length + ' canale live + lista aleasă: ' + channels.length + ' canale',
    resources: ['catalog', 'meta', 'stream'],
    types: ['tv'],
    idPrefixes: ['tvro-', 'tvro13-'],
    catalogs: [
      {
        type: 'tv',
        id: 'canale-ro-v13',
        name: 'Lista mare — ' + BIG.length + ' canale',
        extra: [
          { name: 'search', isRequired: false },
          { name: 'genre', isRequired: false, options: genres(BIG) },
          { name: 'skip', isRequired: false }
        ]
      },
      {
        type: 'tv',
        id: 'canale-ro-v11',
        name: 'Canale românești — lista aleasă (' + channels.length + ')',
        extra: [
          { name: 'search', isRequired: false },
          { name: 'genre', isRequired: false, options: genres(channels) },
          { name: 'skip', isRequired: false }
        ]
      }
    ],
    behaviorHints: { configurable: false }
  };
}

function toMeta(c) {
  return {
    id: c.id,
    type: 'tv',
    name: c.name,
    poster: c.logo || undefined,
    posterShape: 'square',
    background: c.logo || undefined,
    description: 'România • ' + c.group + ' • live',
    genres: [c.group]
  };
}

function send(res, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(200, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'public, max-age=3600'
  });
  res.end(body);
}


// Canalele HBO/Cinemax etc. vin printr-un proxy care ascunde bucatile video
// sub adrese .html/.htm. Telefonul le reda, dar playerul Samsung le refuza.
// Le rescriem prin serverul nostru cu terminatii normale .m3u8 / .ts.
const crypto = require('crypto');
const PROXY_KEY = process.env.PROXY_SECRET || 'tvgo-romania-v13';
function sign(target) {
  return crypto.createHmac('sha256', PROXY_KEY).update(target).digest('hex').slice(0, 24);
}
function isProxiedChannel(url) {
  // Prin serverul nostru (https, .m3u8/.ts) trec: canalele rundle.tv
  // (bucati .html/.htm refuzate de Samsung) si cele http:// simple
  // (playerul TV poate refuza http necriptat).
  try {
    const u = new URL(url);
    return u.hostname === 'rundle.tv' || u.protocol === 'http:';
  } catch { return false; }
}
function baseUrl(req) {
  const proto = req.headers['x-forwarded-proto'] || (/^(localhost|127\.)/.test(req.headers.host || '') ? 'http' : 'https');
  return proto + '://' + req.headers.host + '/v13';
}
function hlsUrl(req, kind, target) {
  return baseUrl(req) + '/hls/' + kind + '?u=' + encodeURIComponent(target) + '&s=' + sign(target);
}
function checkSig(u) {
  const target = u.searchParams.get('u') || '';
  return target && u.searchParams.get('s') === sign(target) ? target : '';
}
async function fetchUpstream(target) {
  const u = new URL(target);
  if (!/^https?:$/.test(u.protocol)) throw new Error('protocol nepermis');
  let last;
  for (let i = 0; i < 2; i++) {
    try {
      const res = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0' }, redirect: 'follow', signal: AbortSignal.timeout(30000) });
      if (res.ok || i === 1) return res;
      last = res;
    } catch (e) { if (i === 1) throw e; }
    await new Promise(r => setTimeout(r, 600));
  }
  return last;
}
async function sendPlaylist(req, res, target) {
  const up = await fetchUpstream(target);
  if (!up.ok) { res.writeHead(502); return res.end('upstream ' + up.status); }
  const text = await up.text();
  const lines = text.split(/\r?\n/);
  let nextIsVariant = false;
  const out = lines.map(line => {
    const t = line.trim();
    if (!t) return line;
    if (t.startsWith('#')) {
      if (t.startsWith('#EXT-X-STREAM-INF')) nextIsVariant = true;
      return line.replace(/URI="([^"]+)"/g, (m, uri) =>
        'URI="' + hlsUrl(req, 'segment.ts', new URL(uri, target).href) + '"');
    }
    const abs = new URL(t, target).href;
    const kind = nextIsVariant ? 'playlist.m3u8' : 'segment.ts';
    if (kind === 'segment.ts' && abs.includes('rundle.tv')) prefetchSegment(abs);
    nextIsVariant = false;
    return hlsUrl(req, kind, abs);
  }).join('\n');
  res.writeHead(200, {
    'Content-Type': 'application/vnd.apple.mpegurl',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'no-store'
  });
  res.end(out);
}
const segCache = new Map();
function prefetchSegment(target) {
  if (segCache.has(target) || segCache.size > 16) return;
  const p = (async () => {
    const up = await fetchUpstream(target);
    if (!up.ok) throw new Error('upstream ' + up.status);
    return Buffer.from(await up.arrayBuffer());
  })();
  p.catch(() => segCache.delete(target));
  segCache.set(target, p);
  setTimeout(() => segCache.delete(target), 120000).unref();
}
async function sendSegment(req, res, target) {
  if (segCache.has(target)) {
    try {
      const buf = await segCache.get(target);
      res.writeHead(200, { 'Content-Type': 'video/mp2t', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' });
      return res.end(buf);
    } catch { segCache.delete(target); }
  }
  const up = await fetchUpstream(target);
  if (!up.ok || !up.body) { res.writeHead(502); return res.end('upstream ' + up.status); }
  res.writeHead(200, {
    'Content-Type': 'video/mp2t',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'no-store'
  });
  try {
    for await (const chunk of up.body) {
      if (res.destroyed) break;
      if (!res.write(chunk)) await new Promise(r => res.once('drain', r));
    }
  } catch (e) {
    console.error('segment intrerupt:', e.message);
  }
  if (!res.destroyed) res.end();
}

const server = http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, 'http://localhost');
    const path = decodeURIComponent(u.pathname).replace(/^\/v[0-9]+(?=\/)/, '');

    if (path === '/' ) {
      const channels = await getChannels();
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end('<h1>TVGo România</h1><p>Lista mare: ' + BIG.length + ' canale live. Lista aleasă: ' + channels.length + ' canale.</p>' +
        '<p><a href="stremio://' + req.headers.host + '/manifest.json">Instalează în Stremio</a></p>');
    }

    if (path === '/hls/playlist.m3u8') { const t = checkSig(u); if (!t) { res.writeHead(403); return res.end('semnatura invalida'); } return await sendPlaylist(req, res, t); }
    if (path === '/hls/segment.ts') { const t = checkSig(u); if (!t) { res.writeHead(403); return res.end('semnatura invalida'); } return await sendSegment(req, res, t); }

    if (path === '/manifest.json') return send(res, await manifest());

    let m = path.match(/^\/catalog\/tv\/(canale-ro-v13|canale-ro-v11)(?:\/(.+))?\.json$/);
    if (m) {
      let channels = m[1] === 'canale-ro-v13' ? BIG.slice() : await getChannels();
      const extra = {};
      if (m[2]) for (const part of m[2].split('&')) {
        const [k, v] = part.split('=');
        extra[k] = decodeURIComponent(v || '');
      }
      if (extra.genre) channels = channels.filter(c => c.group === extra.genre);
      if (extra.search) {
        const q = extra.search.toLowerCase();
        channels = channels.filter(c => c.name.toLowerCase().includes(q));
      }
      const skip = parseInt(extra.skip || '0', 10) || 0;
      return send(res, { metas: channels.slice(skip, skip + 100).map(toMeta) });
    }

    m = path.match(/^\/meta\/tv\/(.+)\.json$/);
    if (m) {
      const c = BIG.find(x => x.id === m[1]) || (await getChannels()).find(x => x.id === m[1]);
      if (!c) { res.writeHead(404); return res.end('{}'); }
      return send(res, { meta: toMeta(c) });
    }

    m = path.match(/^\/stream\/tv\/(.+)\.json$/);
    if (m) {
      const c = BIG.find(x => x.id === m[1]) || (await getChannels()).find(x => x.id === m[1]);
      if (!c) return send(res, { streams: [] });
      const url = isProxiedChannel(c.url) ? hlsUrl(req, 'playlist.m3u8', c.url) : c.url;
      return send(res, { streams: [{ url, title: c.name + ' • live', behaviorHints: { notWebReady: true } }] });
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end('{}');
  } catch (e) {
    console.error(e);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end('{}');
  }
});

process.on('unhandledRejection', e => console.error('unhandledRejection:', e && e.message));
process.on('uncaughtException', e => console.error('uncaughtException:', e && e.message));
server.listen(PORT, () => console.log('TVGo România addon on port ' + PORT));
