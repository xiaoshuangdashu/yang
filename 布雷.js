// ================================================================
// 555电影 · 网页版规则（适配当前站点站群 www.555k*.com）
// 类型：type:3（drpy2 / TVBox）
// ----------------------------------------------------------------
// 首页推荐： 取「电影」+「连续剧」两个分类页（/vodshow/1-----------.html、
//            /vodshow/2-----------.html，默认按时间最新）各前 12 条合并，每天刷新
// 分类筛选： /vodshow/{分类id}-{地区}-{排序}-{类型}-{语言}----{页码}---{年份}.html
// 搜索： /vodsearch/**----------{页码}---.html
// 详情： /voddetail/{id}.html
// 播放： /vodplay/{id}-{sid}-{nid}.html → player_aaaa.url 即 m3u8 直链
// 以上路径与选择器均按站点真实页面逐项核对
// ----------------------------------------------------------------
// 【本次修复·多域名轮换扩到全部页面】站点是一批互为镜像的域名（www.555k1~555k40.com，
// 同一后端、同一份内容），但同一时刻只有少数几个能正常响应，其余会返回
// 502 / 连接挂起 / “搜索服务暂时繁忙”的系统错误页 —— 这就是偶尔提示
// “搜索服务暂时繁忙”的来源，与规则解析无关。
// 因此 推荐 / 分类列表 / 搜索 / 详情 / 播放 五处，都改成对同一路径逐个镜像域名轮换，
// 命中有效页面即停：播放页看 player_aaaa，列表页看 module-poster-item，搜索页看
// module-card-item，详情页看 module-play-list；错误页（System Error）一律跳过。
// 筛选、分类导航、选择器本身、解析字段一律未动。
// ----------------------------------------------------------------
// 【本次新增·短剧筛选】filter 里补上 126（短剧）一组：类型/地区/语言/年份/排序，
// 选项按站点短剧页真实内容录入，地址格式与其余分类一致（fyclass-地区-排序-类型-语言----页码---年份），
// 已实测短剧分类取数与筛选均正常。除新增该组外，本文件其它内容未做任何改动。
// 注意：镜像域名列表在本文件中出现 5 处，换域名请全部一起替换（搜 555k23.com 可定位 5 处）。
// ================================================================
var rule = {
    title: '555电影[网页]',
    host: 'https://www.555k40.com',
    homeUrl: '/',
    url: '/vodshow/fyfilter',
    searchUrl: '/vodsearch/**----------fypage---.html',
    searchable: 2,
    quickSearch: 0,
    filterable: 1,
    headers: {
        'User-Agent': 'MOBILE_UA'
    },
    timeout: 5000,
    // 分类导航（多分类分组）
    class_name: '电影&连续剧&综艺纪录&动漫&短剧',
    class_url: '1&2&3&4&126',
    play_parse: true,
    limit: 6,
    // 分类筛选：路径式苹果CMS，用 fyfilter 占位
    filter_url: 'fyclass-{{fl.area}}-{{fl.by}}-{{fl.class}}-{{fl.lang}}----fypage---{{fl.year}}.html',
    filter: {
    "1":[
        {
            "key":"class",
            "name":"类型",
            "value":[
            {"n":"全部","v":""},
            {"n":"Netflix","v":"Netflix"},
            {"n":"仙侠","v":"仙侠"},
            {"n":"剧情","v":"剧情"},
            {"n":"科幻","v":"科幻"},
            {"n":"动作","v":"动作"},
            {"n":"喜剧","v":"喜剧"},
            {"n":"爱情","v":"爱情"},
            {"n":"冒险","v":"冒险"},
            {"n":"儿童","v":"儿童"},
            {"n":"歌舞","v":"歌舞"},
            {"n":"音乐","v":"音乐"},
            {"n":"奇幻","v":"奇幻"},
            {"n":"动画","v":"动画"},
            {"n":"恐怖","v":"恐怖"},
            {"n":"惊悚","v":"惊悚"},
            {"n":"丧尸","v":"丧尸"},
            {"n":"战争","v":"战争"},
            {"n":"传记","v":"传记"},
            {"n":"纪录","v":"纪录"},
            {"n":"犯罪","v":"犯罪"},
            {"n":"悬疑","v":"悬疑"},
            {"n":"西部","v":"西部"},
            {"n":"灾难","v":"灾难"},
            {"n":"古装","v":"古装"},
            {"n":"武侠","v":"武侠"},
            {"n":"家庭","v":"家庭"},
            {"n":"短片","v":"短片"},
            {"n":"校园","v":"校园"},
            {"n":"文艺","v":"文艺"},
            {"n":"运动","v":"运动"},
            {"n":"青春","v":"青春"},
            {"n":"同性","v":"同性"},
            {"n":"励志","v":"励志"},
            {"n":"人性","v":"人性"},
            {"n":"美食","v":"美食"},
            {"n":"女性","v":"女性"},
            {"n":"治愈","v":"治愈"},
            {"n":"历史","v":"历史"},
            {"n":"真人秀","v":"真人秀"},
            {"n":"脱口秀","v":"脱口秀"}
            ]
        },
        {
            "key":"area",
            "name":"地区",
            "value":[
            {"n":"全部","v":""},
            {"n":"大陆","v":"大陆"},
            {"n":"香港","v":"香港"},
            {"n":"台湾","v":"台湾"},
            {"n":"美国","v":"美国"},
            {"n":"日本","v":"日本"},
            {"n":"韩国","v":"韩国"},
            {"n":"英国","v":"英国"},
            {"n":"法国","v":"法国"},
            {"n":"德国","v":"德国"},
            {"n":"印度","v":"印度"},
            {"n":"泰国","v":"泰国"},
            {"n":"丹麦","v":"丹麦"},
            {"n":"瑞典","v":"瑞典"},
            {"n":"巴西","v":"巴西"},
            {"n":"加拿大","v":"加拿大"},
            {"n":"俄罗斯","v":"俄罗斯"},
            {"n":"意大利","v":"意大利"},
            {"n":"比利时","v":"比利时"},
            {"n":"爱尔兰","v":"爱尔兰"},
            {"n":"西班牙","v":"西班牙"},
            {"n":"澳大利亚","v":"澳大利亚"}
            ]
        },
        {
            "key":"lang",
            "name":"语言",
            "value":[
            {"n":"全部","v":""},
            {"n":"英语","v":"英语"},
            {"n":"法语","v":"法语"},
            {"n":"国语","v":"国语"},
            {"n":"粤语","v":"粤语"},
            {"n":"日语","v":"日语"},
            {"n":"韩语","v":"韩语"},
            {"n":"泰语","v":"泰语"},
            {"n":"德语","v":"德语"},
            {"n":"俄语","v":"俄语"},
            {"n":"闽南语","v":"闽南语"},
            {"n":"丹麦语","v":"丹麦语"},
            {"n":"波兰语","v":"波兰语"},
            {"n":"瑞典语","v":"瑞典语"},
            {"n":"印地语","v":"印地语"},
            {"n":"挪威语","v":"挪威语"},
            {"n":"意大利语","v":"意大利语"},
            {"n":"西班牙语","v":"西班牙语"}
            ]
        },
        {
            "key":"year",
            "name":"年份",
            "value":[
            {"n":"全部","v":""},
            {"n":"2026","v":"2026"},
            {"n":"2025","v":"2025"},
            {"n":"2024","v":"2024"},
            {"n":"2023","v":"2023"},
            {"n":"2022","v":"2022"},
            {"n":"2021","v":"2021"},
            {"n":"2020","v":"2020"},
            {"n":"2019","v":"2019"},
            {"n":"2018","v":"2018"},
            {"n":"2017","v":"2017"},
            {"n":"2016","v":"2016"},
            {"n":"2015","v":"2015"},
            {"n":"2014","v":"2014"},
            {"n":"2013","v":"2013"},
            {"n":"2012","v":"2012"},
            {"n":"2011","v":"2011"},
            {"n":"2010","v":"2010"},
            {"n":"2009","v":"2009"},
            {"n":"2008","v":"2008"},
            {"n":"2007","v":"2007"},
            {"n":"2006","v":"2006"},
            {"n":"2005","v":"2005"},
            {"n":"2004","v":"2004"},
            {"n":"2003","v":"2003"},
            {"n":"2002","v":"2002"},
            {"n":"2001","v":"2001"},
            {"n":"2000","v":"2000"},
            {"n":"90年代","v":"90年代"},
            {"n":"80年代","v":"80年代"},
            {"n":"70年代","v":"70年代"},
            {"n":"更早","v":"更早"}
            ]
        },
        {
            "key":"by",
            "name":"排序",
            "value":[
            {"n":"时间排序","v":"time"},
            {"n":"人气排序","v":"hits"},
            {"n":"评分排序","v":"score"}
            ]
        }
    ],
    "2":[
        {
            "key":"class",
            "name":"类型",
            "value":[
            {"n":"全部","v":""},
            {"n":"Netflix","v":"Netflix"},
            {"n":"短剧","v":"短剧"},
            {"n":"剧情","v":"剧情"},
            {"n":"丧尸","v":"丧尸"},
            {"n":"仙侠","v":"仙侠"},
            {"n":"穿越","v":"穿越"},
            {"n":"惊悚","v":"惊悚"},
            {"n":"恐怖","v":"恐怖"},
            {"n":"言情","v":"言情"},
            {"n":"科幻","v":"科幻"},
            {"n":"动作","v":"动作"},
            {"n":"喜剧","v":"喜剧"},
            {"n":"爱情","v":"爱情"},
            {"n":"偶像","v":"偶像"},
            {"n":"都市","v":"都市"},
            {"n":"军旅","v":"军旅"},
            {"n":"谍战","v":"谍战"},
            {"n":"罪案","v":"罪案"},
            {"n":"宫廷","v":"宫廷"},
            {"n":"冒险","v":"冒险"},
            {"n":"儿童","v":"儿童"},
            {"n":"歌舞","v":"歌舞"},
            {"n":"音乐","v":"音乐"},
            {"n":"奇幻","v":"奇幻"},
            {"n":"动画","v":"动画"},
            {"n":"战争","v":"战争"},
            {"n":"传记","v":"传记"},
            {"n":"记录","v":"记录"},
            {"n":"犯罪","v":"犯罪"},
            {"n":"悬疑","v":"悬疑"},
            {"n":"西部","v":"西部"},
            {"n":"灾难","v":"灾难"},
            {"n":"古装","v":"古装"},
            {"n":"武侠","v":"武侠"},
            {"n":"家庭","v":"家庭"},
            {"n":"短片","v":"短片"},
            {"n":"校园","v":"校园"},
            {"n":"文艺","v":"文艺"},
            {"n":"运动","v":"运动"},
            {"n":"青春","v":"青春"},
            {"n":"同性","v":"同性"},
            {"n":"励志","v":"励志"},
            {"n":"人性","v":"人性"},
            {"n":"美食","v":"美食"},
            {"n":"女性","v":"女性"},
            {"n":"治愈","v":"治愈"},
            {"n":"历史","v":"历史"},
            {"n":"真人秀","v":"真人秀"},
            {"n":"脱口秀","v":"脱口秀"}
            ]
        },
        {
            "key":"area",
            "name":"地区",
            "value":[
            {"n":"全部","v":""},
            {"n":"大陆","v":"大陆"},
            {"n":"香港","v":"香港"},
            {"n":"韩国","v":"韩国"},
            {"n":"美国","v":"美国"},
            {"n":"日本","v":"日本"},
            {"n":"法国","v":"法国"},
            {"n":"英国","v":"英国"},
            {"n":"德国","v":"德国"},
            {"n":"台湾","v":"台湾"},
            {"n":"泰国","v":"泰国"},
            {"n":"印度","v":"印度"},
            {"n":"其他","v":"其他"}
            ]
        },
        {
            "key":"year",
            "name":"年份",
            "value":[
            {"n":"全部","v":""},
            {"n":"2026","v":"2026"},
            {"n":"2025","v":"2025"},
            {"n":"2024","v":"2024"},
            {"n":"2023","v":"2023"},
            {"n":"2022","v":"2022"},
            {"n":"2021","v":"2021"},
            {"n":"2020","v":"2020"},
            {"n":"2019","v":"2019"},
            {"n":"2018","v":"2018"},
            {"n":"2017","v":"2017"},
            {"n":"2016","v":"2016"},
            {"n":"2015","v":"2015"},
            {"n":"2014","v":"2014"},
            {"n":"2013","v":"2013"},
            {"n":"2012","v":"2012"},
            {"n":"2011","v":"2011"},
            {"n":"2010","v":"2010"},
            {"n":"2009","v":"2009"},
            {"n":"2008","v":"2008"},
            {"n":"2007","v":"2007"},
            {"n":"2006","v":"2006"},
            {"n":"2005","v":"2005"},
            {"n":"2004","v":"2004"},
            {"n":"2003","v":"2003"},
            {"n":"2002","v":"2002"},
            {"n":"2001","v":"2001"},
            {"n":"2000","v":"2000"},
            {"n":"90年代","v":"90年代"},
            {"n":"80年代","v":"80年代"},
            {"n":"70年代","v":"70年代"},
            {"n":"更早","v":"更早"}
            ]
        },
        {
            "key":"by",
            "name":"排序",
            "value":[
            {"n":"时间排序","v":"time"},
            {"n":"人气排序","v":"hits"},
            {"n":"评分排序","v":"score"}
            ]
        }
    ],
    "3":[
        {
            "key":"class",
            "name":"类型",
            "value":[
            {"n":"全部","v":""},
            {"n":"Netflix","v":"Netflix"},
            {"n":"脱口秀","v":"脱口秀"},
            {"n":"真人秀","v":"真人秀"},
            {"n":"选秀","v":"选秀"},
            {"n":"八卦","v":"八卦"},
            {"n":"访谈","v":"访谈"},
            {"n":"情感","v":"情感"},
            {"n":"生活","v":"生活"},
            {"n":"晚会","v":"晚会"},
            {"n":"搞笑","v":"搞笑"},
            {"n":"音乐","v":"音乐"},
            {"n":"时尚","v":"时尚"},
            {"n":"游戏","v":"游戏"},
            {"n":"少儿","v":"少儿"},
            {"n":"体育","v":"体育"},
            {"n":"纪实","v":"纪实"},
            {"n":"科教","v":"科教"},
            {"n":"曲艺","v":"曲艺"},
            {"n":"歌舞","v":"歌舞"},
            {"n":"财经","v":"财经"},
            {"n":"汽车","v":"汽车"},
            {"n":"播报","v":"播报"},
            {"n":"其他","v":"其他"}
            ]
        },
        {
            "key":"area",
            "name":"地区",
            "value":[
            {"n":"全部","v":""},
            {"n":"大陆","v":"大陆"},
            {"n":"韩国","v":"韩国"},
            {"n":"香港","v":"香港"},
            {"n":"台湾","v":"台湾"},
            {"n":"美国","v":"美国"},
            {"n":"其它","v":"其它"}
            ]
        },
        {
            "key":"lang",
            "name":"语言",
            "value":[
            {"n":"全部","v":""},
            {"n":"国语","v":"国语"},
            {"n":"英语","v":"英语"},
            {"n":"粤语","v":"粤语"},
            {"n":"闽南语","v":"闽南语"},
            {"n":"韩语","v":"韩语"},
            {"n":"日语","v":"日语"},
            {"n":"其它","v":"其它"}
            ]
        },
        {
            "key":"year",
            "name":"年份",
            "value":[
            {"n":"全部","v":""},
            {"n":"2026","v":"2026"},
            {"n":"2025","v":"2025"},
            {"n":"2024","v":"2024"},
            {"n":"2023","v":"2023"},
            {"n":"2022","v":"2022"},
            {"n":"2021","v":"2021"},
            {"n":"2020","v":"2020"},
            {"n":"2019","v":"2019"},
            {"n":"2018","v":"2018"},
            {"n":"2017","v":"2017"},
            {"n":"2016","v":"2016"},
            {"n":"2015","v":"2015"},
            {"n":"2014","v":"2014"},
            {"n":"2013","v":"2013"},
            {"n":"2012","v":"2012"},
            {"n":"2011","v":"2011"},
            {"n":"2010","v":"2010"},
            {"n":"2009","v":"2009"},
            {"n":"2008","v":"2008"},
            {"n":"2007","v":"2007"},
            {"n":"2006","v":"2006"},
            {"n":"2005","v":"2005"},
            {"n":"2004","v":"2004"},
            {"n":"2003","v":"2003"},
            {"n":"2002","v":"2002"},
            {"n":"2001","v":"2001"},
            {"n":"2000","v":"2000"},
            {"n":"90年代","v":"90年代"},
            {"n":"80年代","v":"80年代"},
            {"n":"70年代","v":"70年代"},
            {"n":"更早","v":"更早"}
            ]
        },
        {
            "key":"by",
            "name":"排序",
            "value":[
            {"n":"时间排序","v":"time"},
            {"n":"人气排序","v":"hits"},
            {"n":"评分排序","v":"score"}
            ]
        }
    ],
    "4":[
        {
            "key":"class",
            "name":"类型",
            "value":[
            {"n":"全部","v":""},
            {"n":"Netflix","v":"Netflix"},
            {"n":"热血","v":"热血"},
            {"n":"科幻","v":"科幻"},
            {"n":"美少女","v":"美少女"},
            {"n":"魔幻","v":"魔幻"},
            {"n":"经典","v":"经典"},
            {"n":"励志","v":"励志"},
            {"n":"少儿","v":"少儿"},
            {"n":"冒险","v":"冒险"},
            {"n":"搞笑","v":"搞笑"},
            {"n":"推理","v":"推理"},
            {"n":"恋爱","v":"恋爱"},
            {"n":"治愈","v":"治愈"},
            {"n":"幻想","v":"幻想"},
            {"n":"校园","v":"校园"},
            {"n":"动物","v":"动物"},
            {"n":"机战","v":"机战"},
            {"n":"亲子","v":"亲子"},
            {"n":"儿歌","v":"儿歌"},
            {"n":"运动","v":"运动"},
            {"n":"悬疑","v":"悬疑"},
            {"n":"怪物","v":"怪物"},
            {"n":"战争","v":"战争"},
            {"n":"益智","v":"益智"},
            {"n":"青春","v":"青春"},
            {"n":"童话","v":"童话"},
            {"n":"竞技","v":"竞技"},
            {"n":"动作","v":"动作"},
            {"n":"社会","v":"社会"},
            {"n":"友情","v":"友情"},
            {"n":"真人版","v":"真人版"},
            {"n":"电影版","v":"电影版"},
            {"n":"OVA版","v":"OVA版"},
            {"n":"TV版","v":"TV版"},
            {"n":"新番动画","v":"新番动画"},
            {"n":"完结动画","v":"完结动画"}
            ]
        },
        {
            "key":"area",
            "name":"地区",
            "value":[
            {"n":"全部","v":""},
            {"n":"大陆","v":"大陆"},
            {"n":"日本","v":"日本"},
            {"n":"欧美","v":"欧美"},
            {"n":"其他","v":"其他"}
            ]
        },
        {
            "key":"lang",
            "name":"语言",
            "value":[
            {"n":"全部","v":""},
            {"n":"国语","v":"国语"},
            {"n":"英语","v":"英语"},
            {"n":"粤语","v":"粤语"},
            {"n":"闽南语","v":"闽南语"},
            {"n":"韩语","v":"韩语"},
            {"n":"日语","v":"日语"},
            {"n":"其它","v":"其它"}
            ]
        },
        {
            "key":"year",
            "name":"年份",
            "value":[
            {"n":"全部","v":""},
            {"n":"2026","v":"2026"},
            {"n":"2025","v":"2025"},
            {"n":"2024","v":"2024"},
            {"n":"2023","v":"2023"},
            {"n":"2022","v":"2022"},
            {"n":"2021","v":"2021"},
            {"n":"2020","v":"2020"},
            {"n":"2019","v":"2019"},
            {"n":"2018","v":"2018"},
            {"n":"2017","v":"2017"},
            {"n":"2016","v":"2016"},
            {"n":"2015","v":"2015"},
            {"n":"2014","v":"2014"},
            {"n":"2013","v":"2013"},
            {"n":"2012","v":"2012"},
            {"n":"2011","v":"2011"},
            {"n":"2010","v":"2010"},
            {"n":"2009","v":"2009"},
            {"n":"2008","v":"2008"},
            {"n":"2007","v":"2007"},
            {"n":"2006","v":"2006"},
            {"n":"2005","v":"2005"},
            {"n":"2004","v":"2004"},
            {"n":"2003","v":"2003"},
            {"n":"2002","v":"2002"},
            {"n":"2001","v":"2001"},
            {"n":"2000","v":"2000"},
            {"n":"90年代","v":"90年代"},
            {"n":"80年代","v":"80年代"},
            {"n":"70年代","v":"70年代"},
            {"n":"更早","v":"更早"}
            ]
        },
        {
            "key":"by",
            "name":"排序",
            "value":[
            {"n":"时间排序","v":"time"},
            {"n":"人气排序","v":"hits"},
            {"n":"评分排序","v":"score"}
            ]
        }
    ],
    // 短剧分类筛选（本次新增）：站点 126 分类本身带「类型/地区/语言/年份/排序」五个维度，
    // 原规则只配了 1/2/3/4 四组，导致客户端里短剧分类下没有筛选面板。这里按站点真实选项补齐，
    // 地址格式与其余分类完全一致（fyclass-地区-排序-类型-语言----页码---年份），已逐项实测可用。
    "126":[
        {
            "key":"class",
            "name":"类型",
            "value":[
            {"n":"全部","v":""},
            {"n":"古代","v":"古代"},
            {"n":"现代","v":"现代"},
            {"n":"穿越","v":"穿越"},
            {"n":"玄幻","v":"玄幻"},
            {"n":"霸总","v":"霸总"},
            {"n":"英雄救美","v":"英雄救美"},
            {"n":"未婚妻","v":"未婚妻"},
            {"n":"师姐","v":"师姐"},
            {"n":"绝美","v":"绝美"},
            {"n":"逆袭","v":"逆袭"},
            {"n":"幻想","v":"幻想"},
            {"n":"美女","v":"美女"},
            {"n":"爱情","v":"爱情"},
            {"n":"甜宠","v":"甜宠"},
            {"n":"虐恋","v":"虐恋"},
            {"n":"爽剧","v":"爽剧"},
            {"n":"搞笑","v":"搞笑"},
            {"n":"情感","v":"情感"},
            {"n":"动漫","v":"动漫"},
            {"n":"萌宝","v":"萌宝"},
            {"n":"抖音","v":"抖音"},
            {"n":"快手","v":"快手"},
            {"n":"都市","v":"都市"},
            {"n":"言情","v":"言情"},
            {"n":"重生","v":"重生"},
            {"n":"乡村","v":"乡村"},
            {"n":"神医","v":"神医"}
            ]
        },
        {
            "key":"area",
            "name":"地区",
            "value":[
            {"n":"全部","v":""},
            {"n":"大陆","v":"大陆"},
            {"n":"香港","v":"香港"},
            {"n":"韩国","v":"韩国"},
            {"n":"美国","v":"美国"},
            {"n":"日本","v":"日本"},
            {"n":"法国","v":"法国"},
            {"n":"英国","v":"英国"},
            {"n":"德国","v":"德国"},
            {"n":"台湾","v":"台湾"},
            {"n":"泰国","v":"泰国"},
            {"n":"印度","v":"印度"},
            {"n":"其他","v":"其他"}
            ]
        },
        {
            "key":"lang",
            "name":"语言",
            "value":[
            {"n":"全部","v":""},
            {"n":"国语","v":"国语"},
            {"n":"英语","v":"英语"},
            {"n":"粤语","v":"粤语"},
            {"n":"闽南语","v":"闽南语"},
            {"n":"韩语","v":"韩语"},
            {"n":"日语","v":"日语"},
            {"n":"其它","v":"其它"}
            ]
        },
        {
            "key":"year",
            "name":"年份",
            "value":[
            {"n":"全部","v":""},
            {"n":"2026","v":"2026"},
            {"n":"2025","v":"2025"},
            {"n":"2023","v":"2023"},
            {"n":"2022","v":"2022"},
            {"n":"2021","v":"2021"},
            {"n":"2020","v":"2020"},
            {"n":"10年代","v":"10年代"},
            {"n":"00年代","v":"00年代"},
            {"n":"90年代","v":"90年代"},
            {"n":"80年代","v":"80年代"},
            {"n":"更早","v":"更早"}
            ]
        },
        {
            "key":"by",
            "name":"排序",
            "value":[
            {"n":"按时间排序","v":"time"},
            {"n":"按人气排序","v":"hits"},
            {"n":"按评分排序","v":"score"}
            ]
        }
    ]
    },
    // 首页推荐：只取「电影」+「连续剧」两个分类的最新更新（各前 12 条），不再混入短剧/综艺/动漫。
    // 站点分类页 /vodshow/{id}-----------.html 默认即为时间排序（最新在前），天然每天刷新。
    // 跨镜像域名轮换，命中有效列表页即停。
    推荐: `js:
        let hs = ["https://www.555k29.com","https://5kp6.top","https://www.555k7.com","https://www.555k31.com","https://www.555k38.com","https://www.555k28.com","https://www.555k37.com","https://www.555k16.com","https://www.555k32.com","https://www.555k36.com","https://5kp10.top","https://www.555k17.com","https://www.555k40.com","https://www.555k35.com","https://www.555k26.com","https://www.555k13.com","https://www.555k20.com","https://www.555k23.com"];
        try { if (typeof HOST !== "undefined" && HOST && !/amj|aimeiju/i.test(HOST) && hs.indexOf(HOST) < 0) { hs.unshift(HOST); } } catch (e) {}
        let paths = ["/vodshow/1-----------.html", "/vodshow/2-----------.html"];
        let d = [];
        for (let k = 0; k < paths.length; k++) {
            let hh = '', html = '';
            for (let i = 0; i < hs.length; i++) {
                let t = '';
                try { t = request(hs[i] + paths[k], { headers: { "User-Agent": MOBILE_UA }, timeout: 2500 }); } catch (e) { t = ''; }
                if (t && t.length > 2000 && t.indexOf('module-poster-item') >= 0 && t.indexOf('System Error') < 0 && t.indexOf('502 Bad Gateway') < 0) { hh = hs[i]; html = t; break; }
            }
            if (!html) { continue; }
            let parts = html.split('href="/voddetail/');
            let cnt = 0;
            for (let i = 1; i < parts.length && cnt < 12; i++) {
                let seg = parts[i];
                let idm = seg.match(/^([0-9]+)[.]html/);
                let tm = seg.match(/title="([^"]*)"/);
                if (!idm || !tm) { continue; }
                let im = seg.match(/data-original="([^"]*)"/);
                let nm = seg.match(/module-item-note">([^<]*)</);
                let img = im ? im[1] : '';
                if (img && img.indexOf('http') !== 0) {
                    img = img.indexOf('//') === 0 ? 'https:' + img : hh + (img.charAt(0) === '/' ? '' : '/') + img;
                }
                d.push({ url: hh + '/voddetail/' + idm[1] + '.html', title: tm[1], img: img, desc: nm ? nm[1] : '' });
                cnt++;
            }
        }
        setResult(d);
    `,
    double: false,
    // 分类列表：跨镜像域名轮换 + 沿用原来同一套选择器解析
    一级: `js:
        let hs = ["https://www.555k29.com","https://5kp6.top","https://www.555k7.com","https://www.555k31.com","https://www.555k38.com","https://www.555k28.com","https://www.555k37.com","https://www.555k16.com","https://www.555k32.com","https://www.555k36.com","https://5kp10.top","https://www.555k17.com","https://www.555k40.com","https://www.555k35.com","https://www.555k26.com","https://www.555k13.com","https://www.555k20.com","https://www.555k23.com"];
        try { if (typeof HOST !== "undefined" && HOST && !/amj|aimeiju/i.test(HOST) && hs.indexOf(HOST) < 0) { hs.unshift(HOST); } } catch (e) {}
        let s = String(input).trim();
        if (s.indexOf('http') === 0) { let a = s.split('/'); s = '/' + a.slice(3).join('/'); }
        let hh = '', html = '';
        for (let i = 0; i < hs.length; i++) {
            let t = '';
            try { t = request(hs[i] + s, { headers: { "User-Agent": MOBILE_UA }, timeout: 2500 }); } catch (e) { t = ''; }
            if (t && t.length > 2000 && t.indexOf('module-poster-item') >= 0 && t.indexOf('System Error') < 0 && t.indexOf('502 Bad Gateway') < 0) { hh = hs[i]; html = t; break; }
        }
        let d = [];
        if (html) {
            let list = pdfa(html, 'body a.module-poster-item.module-item');
            for (let i = 0; i < list.length; i++) {
                let it = list[i];
                let title = pdfh(it, 'a&&title');
                let href = pdfh(it, 'a&&href');
                let img = pdfh(it, '.lazyload&&data-original');
                let desc = pdfh(it, '.module-item-note&&Text');
                if (href && href.indexOf('http') !== 0) { href = href.indexOf('//') === 0 ? 'https:' + href : hh + (href.charAt(0) === '/' ? '' : '/') + href; }
                if (img && img.indexOf('http') !== 0) { img = img.indexOf('//') === 0 ? 'https:' + img : hh + (img.charAt(0) === '/' ? '' : '/') + img; }
                if (!href) { continue; }
                d.push({ url: href, title: title, img: img, desc: desc });
            }
            if (!d.length) {
                let parts = html.split('href="/voddetail/');
                for (let i = 1; i < parts.length; i++) {
                    let seg = parts[i];
                    let idm = seg.match(/^([0-9]+)[.]html/);
                    let tm = seg.match(/title="([^"]*)"/);
                    if (!idm || !tm) { continue; }
                    let im = seg.match(/data-original="([^"]*)"/);
                    let nm = seg.match(/module-item-note">([^<]*)</);
                    let img = im ? im[1] : '';
                    if (img && img.indexOf('http') !== 0) { img = img.indexOf('//') === 0 ? 'https:' + img : hh + (img.charAt(0) === '/' ? '' : '/') + img; }
                    d.push({ url: hh + '/voddetail/' + idm[1] + '.html', title: tm[1], img: img, desc: nm ? nm[1] : '' });
                }
            }
        }
        setResult(d);
    `,
    // 详情页：选择器与原来完全一致；多域名轮换交给「二级访问前」——
    // 先在镜像域名里找到一个真正含播放列表(module-play-list)的详情页，
    // 把 MY_URL 换成该域名、并把源码直接塞给 html，引擎就不必再自己取一次。
    二级访问前: `js:
        let hs = ["https://www.555k29.com","https://5kp6.top","https://www.555k7.com","https://www.555k31.com","https://www.555k38.com","https://www.555k28.com","https://www.555k37.com","https://www.555k16.com","https://www.555k32.com","https://www.555k36.com","https://5kp10.top","https://www.555k17.com","https://www.555k40.com","https://www.555k35.com","https://www.555k26.com","https://www.555k13.com","https://www.555k20.com","https://www.555k23.com"];
        try { if (typeof HOST !== "undefined" && HOST && !/amj|aimeiju/i.test(HOST) && hs.indexOf(HOST) < 0) { hs.unshift(HOST); } } catch (e) {}
        let s = String(MY_URL).trim();
        if (s.indexOf('http') === 0) { let a = s.split('/'); s = '/' + a.slice(3).join('/'); }
        let hh = '', t2 = '';
        for (let i = 0; i < hs.length; i++) {
            let t = '';
            try { t = request(hs[i] + s, { headers: { "User-Agent": MOBILE_UA }, timeout: 2500 }); } catch (e) { t = ''; }
            if (t && t.length > 2000 && t.indexOf('module-tab-item') >= 0 && t.indexOf('module-play-list') >= 0 && t.indexOf('amj-source-option') < 0 && t.indexOf('amj-player-data') < 0 && t.indexOf('film-card') < 0 && t.indexOf('System Error') < 0 && t.indexOf('502 Bad Gateway') < 0) { hh = hs[i]; t2 = t; break; }
        }
        if (t2) { MY_URL = hh + s; t2 = t2.split('href="/vodplay/').join('href="' + hh + '/vodplay/'); try { html = t2; } catch (e) {} }
    `,
    二级: {
        title: 'h1&&Text;.module-info-tag&&Text',
        img: '.lazyload&&data-original',
        desc: '.module-info-item:eq(1)&&Text;.module-info-item:eq(2)&&Text;.module-info-item:eq(3)&&Text',
        content: '.module-info-introduction&&Text',
        tabs: '.module-tab-item',
        lists: '.module-play-list:eq(#id) a'
    },
    // 搜索结果：跨镜像域名轮换 + 沿用原来同一套选择器解析
    搜索: `js:
        let hs = ["https://www.555k29.com","https://5kp6.top","https://www.555k7.com","https://www.555k31.com","https://www.555k38.com","https://www.555k28.com","https://www.555k37.com","https://www.555k16.com","https://www.555k32.com","https://www.555k36.com","https://5kp10.top","https://www.555k17.com","https://www.555k40.com","https://www.555k35.com","https://www.555k26.com","https://www.555k13.com","https://www.555k20.com","https://www.555k23.com"];
        try { if (typeof HOST !== "undefined" && HOST && !/amj|aimeiju/i.test(HOST) && hs.indexOf(HOST) < 0) { hs.unshift(HOST); } } catch (e) {}
        let s = String(input).trim();
        if (s.indexOf('http') === 0) { let a = s.split('/'); s = '/' + a.slice(3).join('/'); }
        let hh = '', html = '';
        for (let i = 0; i < hs.length; i++) {
            let t = '';
            try { t = request(hs[i] + s, { headers: { "User-Agent": MOBILE_UA }, timeout: 2500 }); } catch (e) { t = ''; }
            if (t && t.length > 2000 && t.indexOf('module-card-item') >= 0 && t.indexOf('amj-source-option') < 0 && t.indexOf('amj-player-data') < 0 && t.indexOf('film-card') < 0 && t.indexOf('System Error') < 0 && t.indexOf('502 Bad Gateway') < 0) { hh = hs[i]; html = t; break; }
        }
        let d = [];
        if (html) {
            let list = pdfa(html, 'body .module-item');
            for (let i = 0; i < list.length; i++) {
                let it = list[i];
                let title = pdfh(it, '.module-card-item-title&&Text');
                let href = pdfh(it, 'a&&href');
                let img = pdfh(it, '.lazyload&&data-original');
                let desc = pdfh(it, '.module-item-note&&Text');
                let content = pdfh(it, '.module-info-item-content&&Text');
                if (href && href.indexOf('http') !== 0) { href = href.indexOf('//') === 0 ? 'https:' + href : hh + (href.charAt(0) === '/' ? '' : '/') + href; }
                if (img && img.indexOf('http') !== 0) { img = img.indexOf('//') === 0 ? 'https:' + img : hh + (img.charAt(0) === '/' ? '' : '/') + img; }
                if (!href) { continue; }
                d.push({ url: href, title: title, img: img, desc: desc, content: content });
            }
        }
        setResult(d);
    `,
    // 播放：跨镜像域名轮换，取播放页 player_aaaa 的 m3u8 直链。
    // 站点有多个互为镜像的域名，同一时刻只有少数能正常响应，其余返回 502 / 挂起 /
    // “搜索服务暂时繁忙”系统错误页。这里对同一播放页逐个域名重试，取到 player_aaaa 即停。
    lazy: 'js:let hosts=["https://www.555k29.com","https://5kp6.top","https://www.555k7.com","https://www.555k31.com","https://www.555k38.com","https://www.555k28.com","https://www.555k37.com","https://www.555k16.com","https://www.555k32.com","https://www.555k36.com","https://5kp10.top","https://www.555k17.com","https://www.555k40.com","https://www.555k35.com","https://www.555k26.com","https://www.555k13.com","https://www.555k20.com","https://www.555k23.com"];let h0=String(input).split("/").slice(0,3).join("/");let path=String(input).replace(h0,"");let list=[];if(!/amj|aimeiju/i.test(h0)){list.push(h0)}for(let i=0;i<hosts.length;i++){if(hosts[i]!==h0){list.push(hosts[i])}}let html="";for(let n=0;n<list.length;n++){let hh=list[n];let u=hh+path;try{html=request(u,{headers:{"User-Agent":MOBILE_UA,"Referer":hh+"/"},timeout:4000})}catch(e){html=""};if(html&&html.indexOf("player_aaaa={")>=0&&html.indexOf("amj-player-data")<0&&html.indexOf("502 Bad Gateway")<0)break;html=""}let m=html?html.match(/player_aaaa=(\\{[\\s\\S]*?\\})\\s*<\\/script>/):null;if(m){try{let d=JSON.parse(m[1]);if(d&&d.url){input={parse:0,url:d.url,flag:flag}}}catch(e){}}'
}
