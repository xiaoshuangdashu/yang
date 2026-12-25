/*
 * 风行网 · TVBox / 影視倉 drpy2 JS 规则
 * 当前版本：v3（修复播放线路） 整理：文心
 * 快手号：济宁裁缝大叔
 * 仅供学习交流，请于 24 小时内删除；不要用于商业用途，版权归原创者所有。
 * ---------------------------------------------------------------------------
 * 一、接口链路（2026-12-25 逐条实测，全部为风行网官方公开接口）
 *   1. 分类列表  https://www.funshion.com/channel/{movie,tv,cartoon,child,chunwan,vipmovie}
 *                页面内联条目：<a aria-label="播放 片名" href="/mediapage?mid=<媒体ID>">
 *                同卡片内另有 <p>片名</p>；卡片内含 alt="VIP" 的角标图即为 VIP 片。
 *   2. 剧集表    https://pm.funshion.com/v5/media/episode?id=<媒体ID>     -> name/episodes/isvip
 *   3. 详情表    https://pm.funshion.com/v5/media/profile?id=<媒体ID>     -> 海报/评分/导演/演员/简介
 *   4. 取流表    https://pm.funshion.com/v5/media/play?id=<剧集ID>&mid=<媒体ID> -> mp4/h265 清单（兜底）
 *   5. 播放票据  POST https://www.funshion.com/api/play/ticket
 *                body: {"mid":"<媒体ID>","eid":"<剧集ID>","playType":"media"}
 *                -> sources[].url 带 token 的 https://ip*.funshion.com/play/*.mp4（实际可播线路）
 * ---------------------------------------------------------------------------
 * 二、实测结果（如实记录，2026-12-25 于本环境实测）
 *   分类页实测条数（按 mid 去重后）：电影 61 / 电视剧 71 / 动漫 26 / 少儿 14 / 新时代 19 / VIP电影 100。
 *   每个分类页只有一页、无翻页参数，故 pagecount 全部记为 1；一级不做页码，翻页越界不会返回重复数据。
 *   注意：/channel/anime、/channel/show、/channel/documentary、/channel/sports、/channel/music
 *   实测返回的条目与 /channel/tv 完全相同（兜底页），并非真实频道，本规则不予采用。
 *   搜索：风行网无对外搜索接口（/search 返回 404，pm.funshion.com/v5/media/search 返回 409）。
 *   本规则的「搜索」为本地标题匹配：扫上述 6 个真实频道页后按片名筛选，属本规则自行实现，不是官方接口。
 *   播放线路修复（v3）：jobsfe 下发的明文 http://<节点IP>:80/play/<infohash>.mp4 现统一 401；
 *   网页播放器改由 POST /api/play/ticket 实时签发带 token 的 https 直链，Range 实测 206/MP4 可播。
 *   票据 sources[].url 的 vf 参数为 base64 的 "<flag>,<hex>"：0,（前两位 MC）实测 206，
 *   1,（前两位 MS）实测 401，故优先取 MC 源；默认取 defaultDefinition，其次 fhd/hd/uhd。
 *   VIP 片目 authState=try_play，仅拿到官方试看票据；列表与选集名如实标注，
 *   
 * ---------------------------------------------------------------------------
 * 三、用法
 *   站点 type 填 3，api 指向本文件；放入接口目录后在播放器里换源重载即可。
 *   请求头统一使用 rule.headers（PC UA + 风行 Referer），上述 5 个接口在该请求头下实测均返回 200。
 *   本站的全部解析逻辑均内联在各自属性里，不引用外部作用域，避免被壳单独取出时找不到变量。
 */

var rule = {
    title: '风行网',
    host: 'https://www.funshion.com',
    homeUrl: '/channel/movie',
    class_name: '电影&电视剧&动漫&少儿&新时代&VIP电影',
    class_url: 'movie&tv&cartoon&child&chunwan&vipmovie',
    url: '/channel/fyclass',
    searchUrl: '/channel/movie?kw=**',
    searchable: 1,
    quickSearch: 0,
    filterable: 0,
    pagecount: { movie: 1, tv: 1, cartoon: 1, child: 1, chunwan: 1, vipmovie: 1 },
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Referer': 'https://www.funshion.com/'
    },
    timeout: 12000,
    play_parse: true,
    sniffer: 1,
    isVideo: 'http((?!http).){12,}\\.(m3u8|mp4|flv|mkv|ts|mp3|m4a|aac)',
    double: false,
    limit: 12,

    // 首页推荐：取电影频道页，默认显示 limit 条
    推荐: $js.toString(() => {
        var HOST = 'https://www.funshion.com';
        var EP = 'https://pm.funshion.com/v5/media/episode?id=';
        function parseList(html) {
            var list = [];
            var idx = {};
            var re = /<a([^>]*)href="\/mediapage\?mid=(\d+)"([^>]*)>([\s\S]*?)<\/a>/g;
            var m;
            while ((m = re.exec(html))) {
                var mid = m[2];
                var inner = m[4];
                var attrs = m[1] + m[3];
                var name = '';
                var al = attrs.match(/aria-label="([^"]+)"/);
                if (al) {
                    name = al[1].replace('播放', '').replace('焦点图', '').replace('当前推荐', '').replace('默认', '').replace('最近', '').trim();
                }
                if (name === '' || name.indexOf('封面') > -1) {
                    var av = inner.match(/aria-label="([^"]+?)封面"/);
                    name = av ? av[1].trim() : '';
                }
                if (name === '' || name.indexOf('封面') > -1) {
                    var ps = inner.match(/<p[^>]*>([^<]+)<\/p>/g);
                    if (ps && ps.length) name = ps[ps.length - 1].replace(/<[^>]+>/g, '').trim();
                }
                if (name === '' || name.indexOf('封面') > -1) continue;
                var pic = '';
                var p1 = inner.match(/src="(https:\/\/img[0-9a-z.]*funshion\.com\/sdw\?oid=[0-9a-f]+[^"]*)"/);
                if (p1) pic = p1[1].replace(/&amp;/g, '&');
                var vip = inner.indexOf('alt="VIP"') > -1;
                var at = idx[mid];
                if (at === undefined) {
                    idx[mid] = list.length;
                    list.push({ title: name, pic_url: pic, url: EP + mid, desc: vip ? 'VIP' : '' });
                } else {
                    if (pic !== '' && list[at].pic_url === '') list[at].pic_url = pic;
                    if (vip && list[at].desc === '') list[at].desc = 'VIP';
                }
            }
            return list;
        }
        var out = [];
        try {
            var html = request(HOST + '/channel/movie');
            out = parseList(html);
        } catch (e) { out = []; }
        setResult(out.slice(0, 12));
    }),

    // 一级：input 为分类页地址，形如 https://www.funshion.com/channel/movie
    一级: $js.toString(() => {
        var HOST = 'https://www.funshion.com';
        var EP = 'https://pm.funshion.com/v5/media/episode?id=';
        function parseList(html) {
            var list = [];
            var idx = {};
            var re = /<a([^>]*)href="\/mediapage\?mid=(\d+)"([^>]*)>([\s\S]*?)<\/a>/g;
            var m;
            while ((m = re.exec(html))) {
                var mid = m[2];
                var inner = m[4];
                var attrs = m[1] + m[3];
                var name = '';
                var al = attrs.match(/aria-label="([^"]+)"/);
                if (al) {
                    name = al[1].replace('播放', '').replace('焦点图', '').replace('当前推荐', '').replace('默认', '').replace('最近', '').trim();
                }
                if (name === '' || name.indexOf('封面') > -1) {
                    var av = inner.match(/aria-label="([^"]+?)封面"/);
                    name = av ? av[1].trim() : '';
                }
                if (name === '' || name.indexOf('封面') > -1) {
                    var ps = inner.match(/<p[^>]*>([^<]+)<\/p>/g);
                    if (ps && ps.length) name = ps[ps.length - 1].replace(/<[^>]+>/g, '').trim();
                }
                if (name === '' || name.indexOf('封面') > -1) continue;
                var pic = '';
                var p1 = inner.match(/src="(https:\/\/img[0-9a-z.]*funshion\.com\/sdw\?oid=[0-9a-f]+[^"]*)"/);
                if (p1) pic = p1[1].replace(/&amp;/g, '&');
                var vip = inner.indexOf('alt="VIP"') > -1;
                var at = idx[mid];
                if (at === undefined) {
                    idx[mid] = list.length;
                    list.push({ title: name, pic_url: pic, url: EP + mid, desc: vip ? 'VIP' : '' });
                } else {
                    if (pic !== '' && list[at].pic_url === '') list[at].pic_url = pic;
                    if (vip && list[at].desc === '') list[at].desc = 'VIP';
                }
            }
            return list;
        }
        var out = [];
        try {
            var ch = 'movie';
            var mm = ('' + input).match(/channel\/([a-z0-9\-]+)/);
            if (mm) ch = mm[1];
            var html = request(HOST + '/channel/' + ch);
            out = parseList(html);
        } catch (e) { out = []; }
        setResult(out);
    }),

    // 搜索：input 为 searchUrl 替换 ** 后的地址，本规则自行做本地标题匹配
    搜索: $js.toString(() => {
        var HOST = 'https://www.funshion.com';
        var EP = 'https://pm.funshion.com/v5/media/episode?id=';
        var CHS = ['movie', 'tv', 'cartoon', 'child', 'chunwan', 'vipmovie'];
        function parseList(html) {
            var list = [];
            var idx = {};
            var re = /<a([^>]*)href="\/mediapage\?mid=(\d+)"([^>]*)>([\s\S]*?)<\/a>/g;
            var m;
            while ((m = re.exec(html))) {
                var mid = m[2];
                var inner = m[4];
                var attrs = m[1] + m[3];
                var name = '';
                var al = attrs.match(/aria-label="([^"]+)"/);
                if (al) {
                    name = al[1].replace('播放', '').replace('焦点图', '').replace('当前推荐', '').replace('默认', '').replace('最近', '').trim();
                }
                if (name === '' || name.indexOf('封面') > -1) {
                    var av = inner.match(/aria-label="([^"]+?)封面"/);
                    name = av ? av[1].trim() : '';
                }
                if (name === '' || name.indexOf('封面') > -1) {
                    var ps = inner.match(/<p[^>]*>([^<]+)<\/p>/g);
                    if (ps && ps.length) name = ps[ps.length - 1].replace(/<[^>]+>/g, '').trim();
                }
                if (name === '' || name.indexOf('封面') > -1) continue;
                var pic = '';
                var p1 = inner.match(/src="(https:\/\/img[0-9a-z.]*funshion\.com\/sdw\?oid=[0-9a-f]+[^"]*)"/);
                if (p1) pic = p1[1].replace(/&amp;/g, '&');
                var vip = inner.indexOf('alt="VIP"') > -1;
                var at = idx[mid];
                if (at === undefined) {
                    idx[mid] = list.length;
                    list.push({ title: name, pic_url: pic, url: EP + mid, desc: vip ? 'VIP' : '' });
                } else {
                    if (pic !== '' && list[at].pic_url === '') list[at].pic_url = pic;
                    if (vip && list[at].desc === '') list[at].desc = 'VIP';
                }
            }
            return list;
        }
        var out = [];
        var seen = {};
        try {
            var kw = '';
            try { kw = decodeURIComponent(('' + input).split('kw=')[1].split('&')[0]); } catch (e) { kw = ''; }
            if (kw !== '') {
                var low = kw.toLowerCase();
                for (var ci = 0; ci < CHS.length; ci++) {
                    var list = [];
                    try { list = parseList(request(HOST + '/channel/' + CHS[ci])); } catch (e) { list = []; }
                    for (var i = 0; i < list.length; i++) {
                        var it = list[i];
                        if (it.title.toLowerCase().indexOf(low) > -1 && !seen[it.url]) {
                            seen[it.url] = 1;
                            out.push(it);
                        }
                    }
                    if (out.length >= 40) break;
                }
            }
        } catch (e) { out = []; }
        setResult(out.slice(0, 40));
    }),

    // 二级：input 为剧集表 https://pm.funshion.com/v5/media/episode?id=<媒体ID>
    二级: $js.toString(() => {
        var EP = 'https://pm.funshion.com/v5/media/episode?id=';
        var PROFILE = 'https://pm.funshion.com/v5/media/profile?id=';
        var PLAY = 'https://pm.funshion.com/v5/media/play?id=';
        var MPLAY = 'https://m.fun.tv/mplay?mid=';
        var ANTIFRAUD = '快手号济宁裁缝大叔提醒：不要相信任何广告，以防被骗';
        var DISCLAIM = '快手号：济宁裁缝大叔 提醒：请勿用于商业用途，仅供交流学习，请于24小时之内删除。';
        var media = '';
        var mm = ('' + input).match(/id=(\d+)/);
        if (mm) media = mm[1];
        if (media === '') {
            VOD.vod_id = '';
            VOD.vod_name = '未知影片';
            VOD.vod_pic = '';
            VOD.vod_year = '';
            VOD.vod_area = '';
            VOD.vod_actor = '';
            VOD.vod_director = '';
            VOD.vod_remarks = '防骗·仅供学习交流';
            VOD.vod_content = ANTIFRAUD + '\n' + DISCLAIM;
            VOD.type_name = '';
            VOD.vod_play_from = '风行网';
            VOD.vod_play_url = '';
            return;
        }
        var name = '';
        var isvip = false;
        var eps = [];
        try {
            var ep = JSON.parse(request(EP + media));
            name = ep.name || '';
            isvip = ('' + ep.isvip) === '1' || ('' + ep.isfee) === '1';
            eps = ep.episodes || [];
        } catch (e) { eps = []; }
        var pic = '';
        var score = '';
        var actor = '';
        var director = '';
        var area = '';
        var year = '';
        var cate = '';
        var intro = '';
        try {
            var p = JSON.parse(request(PROFILE + media));
            if (p.name) name = p.name;
            pic = p.poster || p.still || '';
            score = p.score || '';
            actor = p.actor || '';
            director = p.director || '';
            area = p.area || '';
            year = ('' + (p.release || '')).replace(/^(\d{4}).*/, '$1');
            if (year === p.release) year = '';
            cate = p.category || '';
            intro = p.description || p.aword || '';
        } catch (e) { }
        if (pic === '') pic = '';
        var parts = [];
        var multi = eps.length > 1;
        for (var i = 0; i < eps.length; i++) {
            var e = eps[i];
            var nm = multi ? ('第' + (e.num || (i + 1)) + '集') : (name || '正片');
            if (('' + e.isvip) === '1' || ('' + e.need_pay) === '1' || ('' + e.isfee) === '1') nm += ' [VIP]';
            if (e.duration && ('' + e.duration) !== '' && ('' + e.duration) !== '0') nm += '（' + e.duration + '）';
            parts.push(nm + '$' + PLAY + e.id + '&mid=' + media);
        }
        if (parts.length === 0) {
            parts.push('正片$' + MPLAY + media);
        }
        var content = (intro === '' ? (name || '暂无简介') : intro) + '\n\n' + ANTIFRAUD + '\n' + DISCLAIM;
        var remark = (score === '' ? '' : score + '分') + (isvip ? ' VIP' : '');
        remark = (remark === '' ? '' : remark + '·') + '防骗·仅供学习交流';
        VOD.vod_id = media;
        VOD.vod_name = (name === '' ? '未知影片' : name);
        VOD.vod_pic = pic;
        VOD.vod_year = year;
        VOD.vod_area = area;
        VOD.vod_remarks = remark;
        VOD.vod_actor = actor;
        VOD.vod_director = director;
        VOD.vod_content = content;
        VOD.type_name = cate;
        VOD.vod_play_from = '风行网';
        VOD.vod_play_url = parts.join('#');
    }),

    // 播放：input 为取流表 https://pm.funshion.com/v5/media/play?id=<剧集ID>&mid=<媒体ID>
    // 优先 POST /api/play/ticket 取官方带 token 直链；失败时回退旧 jobsfe 清单
    lazy: $js.toString(() => {
        if (('' + input).indexOf('/v5/media/play') < 0) {
            return;
        }
        var s = '' + input;
        var em = s.match(/[?&]id=(\d+)/);
        var mm = s.match(/[?&]mid=(\d+)/);
        var eid = em ? em[1] : '';
        var mid = mm ? mm[1] : '';
        var url = '';
        var HD = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Referer': 'https://www.funshion.com/',
            'Content-Type': 'application/json'
        };

        if (eid !== '' && mid !== '') {
            var body = { mid: mid, eid: eid, playType: 'media' };
            var opts = [
                { method: 'post', headers: HD, data: body },
                { method: 'post', headers: HD, data: JSON.stringify(body) },
                { method: 'post', headers: HD, body: JSON.stringify(body) }
            ];
            var txt = '';
            for (var o = 0; o < opts.length && txt === ''; o++) {
                try {
                    var r = request('https://www.funshion.com/api/play/ticket', opts[o]);
                    if (typeof r === 'object' && r !== null) r = r.content || '';
                    if (r && r.indexOf('sources') > -1) txt = r;
                } catch (e1) { }
            }
            if (txt === '' && typeof post === 'function') {
                try {
                    var r1 = post('https://www.funshion.com/api/play/ticket', body);
                    if (typeof r1 === 'object' && r1 !== null) r1 = r1.content || '';
                    if (r1 && r1.indexOf('sources') > -1) txt = r1;
                } catch (e11) { }
            }
            if (txt !== '') {
                try {
                    var j = JSON.parse(txt);
                    var d = j.data || j;
                    var srcs = d.sources || [];
                    var ok = [];
                    // vf base64 前两位：MC 对应 "0,"（实测 206），MS 对应 "1,"（实测 401）
                    for (var i = 0; i < srcs.length; i++) {
                        var u = srcs[i].url || '';
                        if (u === '') continue;
                        var qm = u.match(/[?&]vf=([^&]+)/);
                        if (!qm || qm[1].substr(0, 2) === 'MC') ok.push(srcs[i]);
                    }
                    var pool = ok.length ? ok : srcs;
                    var pref = [d.defaultDefinition || '', 'fhd', 'hd', 'uhd', 'sd'];
                    for (var p = 0; p < pref.length && url === ''; p++) {
                        if (!pref[p]) continue;
                        for (var k = 0; k < pool.length; k++) {
                            if (pool[k].definition === pref[p]) { url = pool[k].url; break; }
                        }
                    }
                    if (url === '' && pool.length) url = pool[0].url;
                } catch (e2) { }
            }
        }

        // 兜底：旧取流表 + jobsfe 清单
        if (url === '') {
            try {
                var j0 = JSON.parse(request('https://pm.funshion.com/v5/media/play?id=' + eid));
                var cands = [];
                var keys = ['mp4', 'h265', 'h265_hls_ts'];
                for (var ki = 0; ki < keys.length; ki++) {
                    var arr = j0[keys[ki]] || [];
                    for (var ai = 0; ai < arr.length; ai++) {
                        if (arr[ai] && arr[ai].http) cands.push(arr[ai].http);
                    }
                }
                for (var n = 0; n < cands.length && url === ''; n++) {
                    try {
                        var jf = JSON.parse(request(cands[n]));
                        var pl = jf.playlist || [];
                        if (pl.length && pl[0].urls && pl[0].urls.length) url = pl[0].urls[0];
                    } catch (e3) { }
                }
            } catch (e4) { }
        }
        if (url !== '') input = url;
    })
};
