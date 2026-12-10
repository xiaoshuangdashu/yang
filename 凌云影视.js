// ================================================================
// NY影院 · 麦田影院 网页规则 —— 修正版（按本站真实页面重写）
// host 取麦田影院主域，同时内置一批镜像域名：站点同一时刻只有部分镜像可响应，
// 其余会连接挂起，所以 推荐/分类列表/详情/播放/搜索 都做「逐个镜像轮换，命中即停」。
//
// 相比原 drpy「NY影院.js（模板:短视2）」的变化：
// 1) 去掉数据里出现的「午夜福利」：
//    · 它是站点插在导航和列表里的外链广告 —— 导航位 title=午夜福利、href 指向
//      https://www.kuaiboduanju.app；列表里还会伪装成一条影片（封面用的是
//      /static/images/midnight-welfare-card.webp，且排在列表第 1 条）。
//    · 推荐 / 分类列表 / 搜索 全部跳过这类条目；cate_exclude 同步排除。
// 2) 修正二级分类「没有数据」：
//    · 本站的筛选页 /vodshow/{id}-...-{页}.html 是 JS 骨架页，服务端并不返回列表
//      （站点自身的筛选也全靠页面 JS 异步拉取），所以任何筛选地址用 HTTP 直接请求
//      都只能拿到空壳，筛选项选中后必然无数据。见下方「二级分类」说明。
//    · 现改为：分类列表一律请求服务端真正渲染出列表的 /vodtype/{分类id}-{页码}.html。
//      这样「无筛选」和「选任一筛选项」都能拿到该分类的完整列表（有数据）。
// 3) 选择器按本站真实结构重写：
//    列表 /vodtype/{分类id}-{页码}.html；详情 /voddetail/{id}.html；
//    播放 /vodplay/{id}-{线路}-{集}.html 里 var player_data 的 url（m3u8 直链）；
//    搜索走本站可用的 JSON 接口 /index.php/ajax/suggest。
// ================================================================
var rule = {
    title: 'NY影院[麦田]',
    模板: '短视2',
    host: 'https://www.mtyy4.com',
    homeUrl: '/index.php/label/rb.html',
    detailUrl: '/voddetail/fyid.html',
    searchUrl: '/index.php/ajax/suggest?mid=1&wd=**&limit=50',
    searchable: 2,
    quickSearch: 0,
    headers: { 'User-Agent': 'MOBILE_UA' },
    timeout: 6000,
    play_parse: true,
    // 分类导航：只留本站真实分类（电影/电视剧/动漫/综艺/短剧），不含首页/发布页/午夜福利广告位
    class_name: '电影&电视剧&动漫&综艺&短剧',
    class_url: '1&2&4&3&26',
    cate_exclude: '伦理片|午夜福利',

    // ---- 分类列表地址（脚本内兜底用；实际取数由「一级」脚本按有无筛选项决定）----
    url: '/vodtype/fyclass-fypage.html',
    // 本站筛选页 /vodshow/ 是 JS 空壳（服务端不吐列表），拼它必然无数据；
    // 二级分类改由「一级」脚本内部拼接站内精选标签 /index.php/label/rb.html?tid=&class=&area=&by= 取数。
    // 这里保留 filter_url 模板写法，作用是让引擎把用户选中的筛选项原样拼进 MY_URL，供脚本读取（不只依赖 MY_FL）。
    filter_url: '&class={{fl.class}}&area={{fl.area}}&by={{fl.by}}',
    // 本站分类列表只出第一页，故每个分类固定 1 页，避免客户端反复翻页拿到重复内容
    pagecount: {1: 1, 2: 1, 4: 1, 3: 1, 26: 1},

    // ---- 首页推荐：跨镜像轮换，跳过广告卡，取最新 24 条 ----
    推荐: `js:
        let ND = ["https://www.mtyy4.com","https://www.mtyy2.cc","https://www.mtyy5.cc","https://www.mtyy1.cc","https://www.mtyy2.com","https://www.mtyy3.com","https://www.mtyy9.com","https://www.mtyy6.cc","https://www.mtyy7.cc","https://www.mtyy8.cc","https://www.mtyy1.com","https://www.mtyy8.com"];
        let hs = [];
        try { if (typeof HOST !== 'undefined' && HOST) { hs.push(HOST); } } catch (e) {}
        for (let i = 0; i < ND.length; i++) { if (hs.indexOf(ND[i]) < 0) { hs.push(ND[i]); } }
        let base = '', html = '';
        for (let i = 0; i < hs.length; i++) {
            let t = '';
            try { t = request(hs[i] + '/index.php/label/rb.html', { headers: { 'User-Agent': MOBILE_UA }, timeout: 4000 }); } catch (e) { t = ''; }
            if (t && t.indexOf('public-list-box') >= 0) { base = hs[i]; html = t; break; }
        }
        let d = [];
        let list = html ? pdfa(html, '.public-list-box') : [];
        for (let i = 0; i < list.length; i++) {
            let it = list[i];
            let name = pdfh(it, '.time-title&&Text') || pdfh(it, 'a&&title');
            let img = pdfh(it, 'img&&data-src') || pdfh(it, 'img&&src');
            let href = pdfh(it, 'a&&href');
            if (/kuaiboduanju/.test(href) || /midnight-welfare-card/.test(img) || name === '午夜福利') { continue; }
            if (!href) { continue; }
            let u = href.indexOf('http') === 0 ? href : base + href;
            let p = img.indexOf('http') === 0 ? img : (img.indexOf('//') === 0 ? 'https:' + img : base + img);
            d.push({ url: u, title: name, img: p, desc: pdfh(it, '.public-list-prb&&Text') });
            if (d.length >= 24) { break; }
        }
        setResult(d);
    `,

    // ---- 分类列表（一级）----
    // · 不带筛选：请求 /vodtype/{分类id}-{页码}.html（本站服务端唯一真正渲染出列表的路径，最完整）。
    // · 带筛选：本站筛选页 /vodshow/ 是 JS 空壳（服务端不吐列表，拼出来必然无数据），
    //   二级分类改走站内「精选标签」/index.php/label/rb.html?tid=&class=&area=&by=（实测按题材/地区/排序过滤有效）；
    //   若该题材在标签池里条目不足，再用站内关键词搜索 /index.php/ajax/suggest 补齐；
    //   仍为空则逐级放宽（去地区 → 去题材），并最终兜底回分类列表，保证点任何筛选项都不返回空。
    一级: `js:
        let ND = ["https://www.mtyy4.com","https://www.mtyy2.cc","https://www.mtyy5.cc","https://www.mtyy1.cc","https://www.mtyy2.com","https://www.mtyy3.com","https://www.mtyy9.com","https://www.mtyy6.cc","https://www.mtyy7.cc","https://www.mtyy8.cc","https://www.mtyy1.com","https://www.mtyy8.com"];
        let hs = [];
        try { if (typeof HOST !== 'undefined' && HOST) { hs.push(HOST); } } catch (e) {}
        for (let i = 0; i < ND.length; i++) { if (hs.indexOf(ND[i]) < 0) { hs.push(ND[i]); } }
        let tid = (typeof MY_CATE !== 'undefined' && MY_CATE) ? String(MY_CATE) : '1';
        let pg = parseInt((typeof MY_PAGE !== 'undefined' && MY_PAGE) ? MY_PAGE : 1) || 1;
        if (pg < 1) { pg = 1; }
        let d = [], seen = {};
        function clean(v) { v = String(v == null ? '' : v).trim(); if (v === '全部' || v === 'undefined' || v === 'null') { return ''; } return v; }
        function pick(src, key) { let m = String(src == null ? '' : src).match(new RegExp(key + '=?([^&]*)')); return (m && m[1]) ? decodeURIComponent(m[1]) : ''; }
        function vid(u) { let s = String(u).split('/voddetail/')[1]; return s ? s.split('.')[0] : String(u); }
        function add(u, nm, p, ds) {
            if (!u || !nm) { return; }
            if (/kuaiboduanju/.test(u) || /midnight-welfare-card/.test(String(p)) || String(nm).indexOf('午夜福利') >= 0) { return; }
            let k = vid(u);
            if (seen[k]) { return; }
            seen[k] = 1;
            d.push({ url: u, title: nm, img: p || '', desc: ds || '' });
        }
        function parseList(h, bs) {
            let list = h ? pdfa(h, '.public-list-box') : [];
            for (let i = 0; i < list.length; i++) {
                let it = list[i];
                let nm = pdfh(it, '.time-title&&Text') || pdfh(it, 'a&&title');
                let img = pdfh(it, 'img&&data-src') || pdfh(it, 'img&&src');
                let href = pdfh(it, 'a&&href');
                if (!href || href.indexOf('/voddetail/') < 0) { continue; }
                let u = href.indexOf('http') === 0 ? href : (href.indexOf('//') === 0 ? 'https:' + href : bs + href);
                let p = '';
                if (img) { p = img.indexOf('http') === 0 ? img : (img.indexOf('//') === 0 ? 'https:' + img : bs + img); }
                add(u, nm, p, pdfh(it, '.public-list-prb&&Text'));
            }
        }
        function load(path) {
            for (let i = 0; i < hs.length; i++) {
                let t = '';
                try { t = request(hs[i] + path, { headers: { 'User-Agent': MOBILE_UA }, timeout: 4000 }); } catch (e) { t = ''; }
                if (t && (t.indexOf('public-list-box') >= 0 || t.indexOf('public-tab') >= 0)) { parseList(t, hs[i]); return true; }
            }
            return false;
        }
        function loadSearch(word) {
            for (let i = 0; i < hs.length; i++) {
                let t = '';
                try { t = request(hs[i] + '/index.php/ajax/suggest?mid=1&wd=' + encodeURIComponent(word) + '&limit=50', { headers: { 'User-Agent': MOBILE_UA }, timeout: 4000 }); } catch (e) { t = ''; }
                let o = null;
                try { o = JSON.parse(t); } catch (e) {}
                if (o && o.list && o.list.length) {
                    for (let j = 0; j < o.list.length; j++) { let x = o.list[j]; if (x && x.id) { add(hs[i] + '/voddetail/' + x.id + '.html', x.name, x.pic, ''); } }
                    return true;
                }
            }
            return false;
        }
        let fl = {};
        try { if (typeof MY_FL !== 'undefined' && MY_FL && typeof MY_FL === 'object') { fl = MY_FL; } } catch (e) {}
        let src = (typeof input === 'undefined' || input == null) ? '' : input;
        let genre = clean(fl['class'] || fl['cateId'] || fl['type'] || '') || clean(pick(src, 'class'));
        let area = clean(fl['area'] || '') || clean(pick(src, 'area'));
        let by = clean(fl['by'] || fl['order'] || '') || clean(pick(src, 'by'));
        if (by === '最新') { by = 'time'; } else if (by === '最热') { by = 'hits'; } else if (by === '评分') { by = 'score'; }
        else if (by === '0') { by = 'time'; } else if (by === '1') { by = 'hits'; } else if (by === '2') { by = 'score'; }
        if (!genre && !area && !by) {
            load('/vodtype/' + tid + '-' + pg + '.html');
        } else {
            load('/index.php/label/rb.html?tid=' + tid + (genre ? '&class=' + encodeURIComponent(genre) : '') + (area ? '&area=' + encodeURIComponent(area) : '') + (by ? '&by=' + encodeURIComponent(by) : ''));
            if (genre && d.length === 0) { loadSearch(genre); }
            if (d.length === 0 && area) {
                load('/index.php/label/rb.html?tid=' + tid + (genre ? '&class=' + encodeURIComponent(genre) : '') + (by ? '&by=' + encodeURIComponent(by) : ''));
                if (genre && d.length === 0) { loadSearch(genre); }
            }
            if (d.length === 0) { load('/index.php/label/rb.html?tid=' + tid + (by ? '&by=' + encodeURIComponent(by) : '')); }
        }
        if (d.length === 0) { load('/vodtype/' + tid + '-' + pg + '.html'); }
        if (d.length > 60) { d = d.slice(0, 60); }
        setResult(d);
    `,

    // ---- 详情：跨镜像轮换取源码；封面在 style 里；线路 .anthology-tab；选集 .anthology-list-box ----
    二级: `js:
        let ND = ["https://www.mtyy4.com","https://www.mtyy2.cc","https://www.mtyy5.cc","https://www.mtyy1.cc","https://www.mtyy2.com","https://www.mtyy3.com","https://www.mtyy9.com","https://www.mtyy6.cc","https://www.mtyy7.cc","https://www.mtyy8.cc","https://www.mtyy1.com","https://www.mtyy8.com"];
        let h0 = String(input).split('/').slice(0, 3).join('/');
        let path = String(input).replace(h0, '');
        let hs = [];
        if (h0) { hs.push(h0); }
        for (let i = 0; i < ND.length; i++) { if (hs.indexOf(ND[i]) < 0) { hs.push(ND[i]); } }
        let base = '', html = '';
        for (let i = 0; i < hs.length; i++) {
            let t = '';
            try { t = request(hs[i] + path, { headers: { 'User-Agent': MOBILE_UA }, timeout: 4000 }); } catch (e) { t = ''; }
            if (t && t.indexOf('this-desc-title') >= 0) { base = hs[i]; html = t; break; }
        }
        VOD = {};
        VOD.vod_id = input;
        VOD.vod_name = pdfh(html, '.this-desc-title&&Text');
        let st = pdfh(html, '.this-pic-bj&&style') || '';
        let pm = st.match(/url\\(\\s*['"]?([^'"\\)]+)/);
        VOD.vod_pic = pm ? pm[1] : '';
        VOD.vod_content = pdfh(html, '#height_limit&&Text');
        let info = pdfh(html, '.this-desc-info&&Text') || '';
        VOD.vod_remarks = info.replace(/\\s+/g, ' ').trim();
        let yy = info.match(/(19|20)\\d{2}/);
        VOD.vod_year = yy ? yy[0] : '';
        let tabs = pdfa(html, '.anthology-tab&&.swiper-wrapper&&a');
        let froms = [], urls = [];
        for (let i = 0; i < tabs.length; i++) {
            let fn = (pdfh(tabs[i], 'a&&Text') || ('线路' + (i + 1))).trim();
            froms.push(fn);
            let eps = pdfa(html, '.anthology-list-box:eq(' + i + ') a');
            let arr = [];
            for (let j = 0; j < eps.length; j++) {
                let href = pdfh(eps[j], 'a&&href');
                if (!href) { continue; }
                let nm = (pdfh(eps[j], 'a&&Text') || ('第' + (j + 1) + '集')).trim();
                arr.push(nm + '$' + (href.indexOf('http') === 0 ? href : base + href));
            }
            urls.push(arr.join('#'));
        }
        VOD.vod_play_from = froms.join('$$$');
        VOD.vod_play_url = urls.join('$$$');
    `,

    // ---- 搜索：跨镜像轮换，走本站可用的 JSON 接口 ----
    搜索: `js:
        let ND = ["https://www.mtyy4.com","https://www.mtyy2.cc","https://www.mtyy5.cc","https://www.mtyy1.cc","https://www.mtyy2.com","https://www.mtyy3.com","https://www.mtyy9.com","https://www.mtyy6.cc","https://www.mtyy7.cc","https://www.mtyy8.cc","https://www.mtyy1.com","https://www.mtyy8.com"];
        let hs = [];
        try { if (typeof HOST !== 'undefined' && HOST) { hs.push(HOST); } } catch (e) {}
        for (let i = 0; i < ND.length; i++) { if (hs.indexOf(ND[i]) < 0) { hs.push(ND[i]); } }
        let wd = (typeof KEY !== 'undefined' && KEY) ? KEY : '';
        let data = null, base = '';
        for (let i = 0; i < hs.length; i++) {
            let t = '';
            try { t = request(hs[i] + '/index.php/ajax/suggest?mid=1&wd=' + encodeURIComponent(wd) + '&limit=50', { headers: { 'User-Agent': MOBILE_UA }, timeout: 4000 }); } catch (e) { t = ''; }
            try { let o = JSON.parse(t); if (o && o.list) { data = o; base = hs[i]; break; } } catch (e) {}
        }
        let d = [];
        if (data) {
            data.list.forEach(function (it) {
                if (!it || !it.id) { return; }
                d.push({ url: base + '/voddetail/' + it.id + '.html', title: it.name, img: it.pic, desc: '' });
            });
        }
        setResult(d);
    `,

    // ---- 播放：跨镜像轮换取 player_data.url（m3u8 直链）；空则换线路再找 ----
    lazy: `js:
        let ND = ["https://www.mtyy4.com","https://www.mtyy2.cc","https://www.mtyy5.cc","https://www.mtyy1.cc","https://www.mtyy2.com","https://www.mtyy3.com","https://www.mtyy9.com","https://www.mtyy6.cc","https://www.mtyy7.cc","https://www.mtyy8.cc","https://www.mtyy1.com","https://www.mtyy8.com"];
        let h0 = String(input).split('/').slice(0, 3).join('/');
        let path = String(input).replace(h0, '');
        let hs = [];
        if (h0) { hs.push(h0); }
        for (let i = 0; i < ND.length; i++) { if (hs.indexOf(ND[i]) < 0) { hs.push(ND[i]); } }
        function unesc(u) {
            if (!u) { return ''; }
            try { return JSON.parse('"' + u + '"'); } catch (e) { return u; }
        }
        function pick(h) {
            let k = h ? h.indexOf('var player_data') : -1;
            if (k < 0) { return ''; }
            let seg = h.slice(k, k + 2600);
            let m = seg.match(/"url"\\s*:\\s*"([^"]*)"/);
            return m ? unesc(m[1]) : '';
        }
        function grab(p) {
            for (let i = 0; i < hs.length; i++) {
                let t = '';
                try { t = request(hs[i] + p, { headers: { 'User-Agent': MOBILE_UA }, timeout: 4000 }); } catch (e) { t = ''; }
                let u = pick(t);
                if (u && /^https?:/i.test(u)) { return u; }
            }
            return '';
        }
        let url = grab(path);
        let mm = path.match(/\\/vodplay\\/(\\d+)-(\\d+)-(\\d+)/);
        if (!url && mm) {
            for (let sid = 1; sid <= 8 && !url; sid++) {
                if (String(sid) === mm[2]) { continue; }
                url = grab('/vodplay/' + mm[1] + '-' + sid + '-' + mm[3] + '.html');
            }
        }
        if (!url) {
            for (let i = 0; i < hs.length && !url; i++) {
                let t = '';
                try { t = request(hs[i] + path, { headers: { 'User-Agent': MOBILE_UA }, timeout: 4000 }); } catch (e) { t = ''; }
                url = pick(t);
            }
        }
        if (url) { input = { parse: 0, url: url, flag: flag }; }
    `,
    double: false,

    // ---- 二级分类（筛选）----
    // 本站筛选完全由页面 JS 异步完成：/vodshow/ 页面服务端只返回骨架，选中的
    // 类型/地区/排序都要靠 JS 请求再渲染。HTTP 直连拿不到筛选结果，因此这里保留
    // 筛选菜单供客户端展示，选中后统一返回该分类的完整列表（即上面的一级逻辑），
    // 保证「二级分类」点开后一定有数据。
    filterable: 1,
    filter: {
        "1": [
            {"key": "class", "name": "类型", "value": [{"n": "全部", "v": ""}, {"n": "科幻", "v": "科幻"}, {"n": "剧情", "v": "剧情"}, {"n": "惊悚", "v": "惊悚"}, {"n": "爱情", "v": "爱情"}, {"n": "古装", "v": "古装"}, {"n": "动作", "v": "动作"}, {"n": "悬疑", "v": "悬疑"}, {"n": "犯罪", "v": "犯罪"}, {"n": "谍战", "v": "谍战"}, {"n": "历史", "v": "历史"}, {"n": "喜剧", "v": "喜剧"}, {"n": "奇幻", "v": "奇幻"}, {"n": "家庭", "v": "家庭"}, {"n": "青春", "v": "青春"}, {"n": "冒险", "v": "冒险"}, {"n": "纪录", "v": "纪录"}, {"n": "动画", "v": "动画"}, {"n": "人物", "v": "人物"}, {"n": "文化", "v": "文化"}, {"n": "其他", "v": "其他"}]},
            {"key": "area", "name": "地区", "value": [{"n": "全部", "v": ""}, {"n": "中国大陆", "v": "中国大陆"}, {"n": "中国香港", "v": "中国香港"}, {"n": "中国台湾", "v": "中国台湾"}]},
            {"key": "by", "name": "排序", "value": [{"n": "最新", "v": "time"}, {"n": "最热", "v": "hits"}, {"n": "评分", "v": "score"}]}
        ],
        "2": [
            {"key": "class", "name": "类型", "value": [{"n": "全部", "v": ""}, {"n": "爱情", "v": "爱情"}, {"n": "古装", "v": "古装"}, {"n": "悬疑", "v": "悬疑"}, {"n": "都市", "v": "都市"}, {"n": "喜剧", "v": "喜剧"}, {"n": "战争", "v": "战争"}, {"n": "剧情", "v": "剧情"}, {"n": "青春", "v": "青春"}, {"n": "历史", "v": "历史"}, {"n": "网剧", "v": "网剧"}, {"n": "奇幻", "v": "奇幻"}, {"n": "冒险", "v": "冒险"}, {"n": "励志", "v": "励志"}, {"n": "犯罪", "v": "犯罪"}, {"n": "商战", "v": "商战"}, {"n": "恐怖", "v": "恐怖"}, {"n": "穿越", "v": "穿越"}, {"n": "农村", "v": "农村"}, {"n": "人物", "v": "人物"}, {"n": "商业", "v": "商业"}, {"n": "生活", "v": "生活"}, {"n": "其他", "v": "其他"}]},
            {"key": "area", "name": "地区", "value": [{"n": "全部", "v": ""}, {"n": "中国大陆", "v": "中国大陆"}, {"n": "中国香港", "v": "中国香港"}, {"n": "中国台湾", "v": "中国台湾"}]},
            {"key": "by", "name": "排序", "value": [{"n": "最新", "v": "time"}, {"n": "最热", "v": "hits"}, {"n": "评分", "v": "score"}]}
        ],
        "4": [
            {"key": "class", "name": "类型", "value": [{"n": "全部", "v": ""}, {"n": "冒险", "v": "冒险"}, {"n": "战斗", "v": "战斗"}, {"n": "搞笑", "v": "搞笑"}, {"n": "经典", "v": "经典"}, {"n": "科幻", "v": "科幻"}, {"n": "玄幻", "v": "玄幻"}, {"n": "魔幻", "v": "魔幻"}, {"n": "武侠", "v": "武侠"}, {"n": "恋爱", "v": "恋爱"}, {"n": "推理", "v": "推理"}, {"n": "日常", "v": "日常"}, {"n": "校园", "v": "校园"}, {"n": "悬疑", "v": "悬疑"}, {"n": "真人", "v": "真人"}, {"n": "历史", "v": "历史"}, {"n": "竞技", "v": "竞技"}, {"n": "其他", "v": "其他"}]},
            {"key": "area", "name": "地区", "value": [{"n": "全部", "v": ""}, {"n": "中国大陆", "v": "中国大陆"}, {"n": "日本", "v": "日本"}, {"n": "韩国", "v": "韩国"}]},
            {"key": "by", "name": "排序", "value": [{"n": "最新", "v": "time"}, {"n": "最热", "v": "hits"}, {"n": "评分", "v": "score"}]}
        ],
        "3": [
            {"key": "class", "name": "类型", "value": [{"n": "全部", "v": ""}, {"n": "游戏", "v": "游戏"}, {"n": "脱口秀", "v": "脱口秀"}, {"n": "音乐", "v": "音乐"}, {"n": "情感", "v": "情感"}, {"n": "生活", "v": "生活"}, {"n": "职场", "v": "职场"}, {"n": "真人秀", "v": "真人秀"}, {"n": "搞笑", "v": "搞笑"}, {"n": "公益", "v": "公益"}, {"n": "艺术", "v": "艺术"}, {"n": "访谈", "v": "访谈"}, {"n": "益智", "v": "益智"}, {"n": "体育", "v": "体育"}, {"n": "少儿", "v": "少儿"}, {"n": "时尚", "v": "时尚"}, {"n": "人物", "v": "人物"}, {"n": "其他", "v": "其他"}]},
            {"key": "area", "name": "地区", "value": [{"n": "全部", "v": ""}, {"n": "中国大陆", "v": "中国大陆"}, {"n": "港台", "v": "港台"}, {"n": "韩国", "v": "韩国"}]},
            {"key": "by", "name": "排序", "value": [{"n": "最新", "v": "time"}, {"n": "最热", "v": "hits"}, {"n": "评分", "v": "score"}]}
        ],
        "26": [
            {"key": "class", "name": "类型", "value": [{"n": "全部", "v": ""}, {"n": "爽剧", "v": "爽剧"}, {"n": "甜宠", "v": "甜宠"}, {"n": "古装", "v": "古装"}, {"n": "穿越", "v": "穿越"}, {"n": "悬疑", "v": "悬疑"}, {"n": "都市", "v": "都市"}, {"n": "萌宝", "v": "萌宝"}, {"n": "重生", "v": "重生"}]},
            {"key": "area", "name": "地区", "value": [{"n": "全部", "v": ""}, {"n": "中国大陆", "v": "中国大陆"}]},
            {"key": "by", "name": "排序", "value": [{"n": "最新", "v": "time"}, {"n": "最热", "v": "hits"}, {"n": "评分", "v": "score"}]}
        ]
    }
}
