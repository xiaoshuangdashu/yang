/*
 * 腾云驾雾（腾讯视频）· drpy2 JS 规则 —— 按原版修好版（v5）
 * 声明：快手号 济宁裁缝大叔。仅供交流学习，请于 24 小时内删除，不要用于商业用途，版权归原创者所有。
 * ---------------------------------------------------------------------------
 * 本文件以你给的「原版」腾云驾雾.js 为底本，只修不改风格：
 *   · 保留原字段与写法：title / host / homeUrl / class_name / class_url / cate_exclude /
 *     searchable / quickSearch / timeout / limit，函数一律写成 js: 字符串
 *   · 修复 1：顶层同名 key 重复（原版两处「二级」同名）→ 只留一份
 *   · 修复 2：换掉原版已失效的列表 / 搜索 / 播放接口（见下表）
 *   · 修复 3：所有网络请求加兜底，任何一步失败都不抛异常、不让壳崩
 *   · 修复 4（v4）：分类映射改为「任意传参形态都能命中」，并在每条结果上标出所属分类
 *   · 修复 5（v4）：二级只保留正片线路，去掉「腾讯视频·花絮」线路
 *   · 修复 6（v5）：分类值改从壳注入的 MY_CATE 取，并恢复一级模板 url，修掉 v2~v4
 *     「点哪个分类都落回精选」的真因（详见第三节第 1 条）
 * ---------------------------------------------------------------------------
 * 一、原版哪里坏、本版换成什么（2026-12-25 于本环境逐条实测）
 *   原版列表  /x/bu/pagesheet/list?_all=1&...        -> HTTP 404（GET / POST 都是 404）
 *   原版搜索  /x/search/?q=**&stag=fypage            -> 200，但已是纯 SPA 空壳，无影片条目
 *   原版备选  node.video.qq.com/x/api/msearch        -> HTTP 404
 *   原版 lazy  cache.json.icu/home/api?...           -> HTTP 502（第三方解析站已挂）
 *   -----------------------------
 *   本版列表  pbaccess.video.qq.com ...PageService/getPage              (POST JSON) -> 200
 *   本版搜索  pbaccess.video.qq.com ...HttpMobileRecall/MbSearchHttp   (POST JSON) -> 200
 *   本版详情  node.video.qq.com/x/api/float_vinfo2?cid=                 (GET)      -> 200
 *   本版分集  union.video.qq.com/fcgi-bin/data?...idlist=               (GET)      -> 200
 *   本版播放  v.qq.com/x/cover/<影片ID>/<分集ID>.html                   (GET)      -> 200，交壳解析
 * ---------------------------------------------------------------------------
 * 二、实测条数（2026-12-25，均为接口原样返回）
 *   精选 100101 -> 32 条    电视剧 100113 -> 35 条    电影 100173 -> 32 条
 *   综艺 100109 -> 36 条    动漫 100119 -> 44 条      少儿 100150 -> 34 条
 *   纪录片 100105 -> 33 条   电视剧第 2 页 -> 10 条（游标翻页，与第 1 页不重复）
 *   搜索「庆余年」-> totalNum 400，首屏 20 条；详情「开端」-> 15 个分集 id
 * ---------------------------------------------------------------------------
 * 三、说明
 *   1) 分类「点哪个都一样」的真因（v5 才定位到）：v2~v4 把一级模板写成 url:''，壳构造 input 时
 *      就不再带分类值，一级里 resolve(input) 每次拿到空串，于是全部落回 PIDS[0]（精选）。
 *      本版两手一起上：① 恢复一级模板 url:'/channel/fyclass/fypage.html'，让 input 无论如何
 *      都带上分类与页码；② 分类值优先从壳注入的 MY_CATE 取（input 作兜底），页码同理
 *      优先 MY_PAGE、再从 input 片段解析。解析同时认 频道号 / 中文名 / 英文名 / 序号（0 起）/
 *      URL 片段，五种形态都能落到正确频道。
 *   2) 每条结果 desc 前带上所属分类，例如「[电影] 动作片·9.0分」，方便一眼核对分类是否生效。
 *   3) 二级只保留正片线路；原「腾讯视频·花絮」线路已按你的要求去掉（预告/花絮不再单列）。
 *   4) 不提供筛选（filterable:0）：新版列表接口实测忽略 sort / year / pay 与 filter_params，
 *      给出筛选只会是「点了不生效」的假选项；原版的 filter 定义保留在文件末尾注释里备查。
 *   5) 播放返回官方播放页 + parse:1，交壳的外挂解析：不绕会员、不搬 Cookie、不破解 DRM，VIP 片照常显示。
 *   6) 翻页是游标式（拿上一页 page_context 换下一页）。因每翻第 N 页都要从第 1 页串行重取，
 *      单次最多推进 6 页；页码超过 6 视为没有更多内容，返回空列表（不会重复最后一页）。
 *   7) 逻辑全部内联在各属性里，不引用外部变量，被壳单独取出也不会找不到变量。
 *   8) 用法：站点 type 填 3、api 指向本文件（放接口目录后换源重载）。
 * ---------------------------------------------------------------------------
 * 四、版本记录
 *   v1  换用仍在服务的官方接口，去掉重复的「二级」键
 *   v2  修正正片集名（仅纯数字集号才拼「第N集」），去掉无效的一级模板 url
 *   v3  按原版格式重写：函数改回 js: 字符串写法；补全分类兜底与二级兜底；lazy 改交壳解析
 *   v4  分类映射全覆盖（频道号/中文/英文/序号四形态）；desc 标出所属分类；二级去掉花絮线路
 *   v5  修掉分类真因：一级模板 url 由空串改回 /channel/fyclass/fypage.html；分类值优先取
 *       MY_CATE（input 兜底）；页码优先取 MY_PAGE（input 片段兜底）。实测 7 个分类各不相同的片单
 */
var rule = {
    title:'腾云驾雾',
    host:'https://v.qq.com',
    homeUrl:'/channel/choice',
    class_name:'精选&电视剧&电影&综艺&动漫&少儿&纪录片',
    class_url:'100101&100113&100173&100109&100119&100150&100105',
    cate_exclude:'会员|游戏|全部',
    url:'/channel/fyclass/fypage.html',
    searchUrl:'https://v.qq.com/x/search/?q=**',
    searchable:1,
    quickSearch:1,
    filterable:0,
    headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36','Referer':'https://v.qq.com/'},
    timeout:15000,
    limit:20,
    play_parse:true,
    isVideo:'http((?!http).){12,}\\.(m3u8|mp4|flv|mkv|ts|mp3|m4a|aac)',
    lazy:'js:input={parse:1,url:input}',
    推荐:'js:var PIDS=[100101,100113,100173,100109,100119,100150,100105];var NAMES=["精选","电视剧","电影","综艺","动漫","少儿","纪录片"];var UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";var RG="https://v.qq.com/";var CNAME="精选";function gd(){var c="abcdefghijklmnopqrstuvwxyz0123456789",s="",i,j,t;for(i=0;i<4;i++){t="";for(j=0;j<7;j++){t+=c.charAt(Math.floor(Math.random()*36));}s+=(i?"-":"")+t;}return s;}function cl(x){return (""+x).replace(/<[^>]+>/g,"").replace(/&amp;/g,"&").trim();}function wk(x,o){if(x===null||x===undefined||typeof x!=="object"){return;}if(Object.prototype.toString.call(x)==="[object Array]"){for(var i=0;i<x.length;i++){wk(x[i],o);}return;}var p=x.params;if(p&&typeof p==="object"&&p.title&&p.cid){var tt=cl(p.title);if(tt!==""){o.push({title:tt,pic_url:p.cut_image_url||p.image_url||"",url:"https://node.video.qq.com/x/api/float_vinfo2?cid="+p.cid,desc:(CNAME?("["+CNAME+"] "):"")+cl(p.mz_type_name||p.rec_subtitle||"")});}}for(var k in x){if(Object.prototype.hasOwnProperty.call(x,k)){wk(x[k],o);}}}var out=[];try{var pid=PIDS[0];var g=gd();var u="https://pbaccess.video.qq.com/trpc.vector_layout.page_view.PageService/getPage?video_appid=3000010&vversion_platform=2&vdevice_guid="+g;var pp={page_type:"channel",page_id:(""+pid),scene:"channel",new_mark_label_enabled:"1",vl_to_mvl:"",ad_exp_ids:"",ams_cookies:"",ad_trans_data:JSON.stringify({ad_request_id:g,game_sessions:[]}),skip_privacy_types:"0",support_click_scan:"1"};var bp={platform_id:"2",caller_id:"3000010",data_mode:"default",user_mode:"default",specified_strategy:"",page_type:"channel",page_id:(""+pid),scene:"channel",new_mark_label_enabled:"1"};var body={page_params:pp,page_bypass_params:{params:bp,scene:"channel",app_version:"",abtest_bypass_id:g},page_context:null};var txt=request(u,{method:"POST",headers:{"User-Agent":UA,"Referer":RG,"Content-Type":"application/json"},body:JSON.stringify(body)});var j=JSON.parse(txt);var d=j.data||{};wk(d.CardList||[],out);}catch(e){out=[];}setResult(out);',
    一级:'js:var PIDS=[100101,100113,100173,100109,100119,100150,100105];var NAMES=["精选","电视剧","电影","综艺","动漫","少儿","纪录片"];var ALIAS={"choice":100101,"tv":100113,"movie":100173,"variety":100109,"cartoon":100119,"child":100150,"doco":100105,"精选":100101,"电视剧":100113,"电影":100173,"综艺":100109,"动漫":100119,"少儿":100150,"纪录片":100105};var UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";var RG="https://v.qq.com/";var CNAME="";function gd(){var c="abcdefghijklmnopqrstuvwxyz0123456789",s="",i,j,t;for(i=0;i<4;i++){t="";for(j=0;j<7;j++){t+=c.charAt(Math.floor(Math.random()*36));}s+=(i?"-":"")+t;}return s;}function cl(x){return (""+x).replace(/<[^>]+>/g,"").replace(/&amp;/g,"&").trim();}function has(o,k){return Object.prototype.hasOwnProperty.call(o,k);}function one(raw){var s=(""+raw).trim();if(s===""){return 0;}for(var pi=0;pi<PIDS.length;pi++){if(s===(""+PIDS[pi])){return PIDS[pi];}}if(has(ALIAS,s)){return ALIAS[s];}var low=s.toLowerCase();if(has(ALIAS,low)){return ALIAS[low];}if(/^[0-9]+$/.test(s)){var n=parseInt(s,10);if(s.length>=5){return n;}if(n>=0&&n<=6){return PIDS[n];}return 0;}var m=s.match(/[0-9]{5,}/);if(m){return parseInt(m[0],10);}for(var ni=0;ni<NAMES.length;ni++){if(s.indexOf(NAMES[ni])>=0){return PIDS[ni];}}return 0;}function pickCat(){var cands=[];try{if(typeof MY_CATE!=="undefined"&&MY_CATE!==null&&((""+MY_CATE).trim()!=="")){cands.push(""+MY_CATE);}}catch(e0){}try{if(typeof input!=="undefined"&&input!==null&&((""+input).trim()!=="")){cands.push(""+input);}}catch(e1){}for(var ci=0;ci<cands.length;ci++){var v=one(cands[ci]);if(v){return v;}}return PIDS[0];}function pickPage(){var p=0;try{p=parseInt(MY_PAGE,10);}catch(e0){}if(!(p>0)){try{var s=(""+input);var a=s.lastIndexOf("/");if(a>=0){var seg=s.substring(a+1);var b=seg.indexOf(".html");if(b>0){seg=seg.substring(0,b);}var n=parseInt(seg,10);if(n>0){p=n;}}}catch(e1){}}if(!(p>0)){p=1;}return p;}function wk(x,o){if(x===null||x===undefined||typeof x!=="object"){return;}if(Object.prototype.toString.call(x)==="[object Array]"){for(var i=0;i<x.length;i++){wk(x[i],o);}return;}var p=x.params;if(p&&typeof p==="object"&&p.title&&p.cid){var tt=cl(p.title);if(tt!==""){o.push({title:tt,pic_url:p.cut_image_url||p.image_url||"",url:"https://node.video.qq.com/x/api/float_vinfo2?cid="+p.cid,desc:(CNAME?("["+CNAME+"] "):"")+cl(p.mz_type_name||p.rec_subtitle||"")});}}for(var k in x){if(Object.prototype.hasOwnProperty.call(x,k)){wk(x[k],o);}}}var out=[];try{var pid=pickCat();var cn="";for(var qi=0;qi<PIDS.length;qi++){if(PIDS[qi]===pid){cn=NAMES[qi];break;}}CNAME=cn;var page=pickPage();var pctx=null;if(page<=6){for(var i=1;i<=page;i++){var g=gd();var u="https://pbaccess.video.qq.com/trpc.vector_layout.page_view.PageService/getPage?video_appid=3000010&vversion_platform=2&vdevice_guid="+g;var pp={page_type:"channel",page_id:(""+pid),scene:"channel",new_mark_label_enabled:"1",vl_to_mvl:"",ad_exp_ids:"",ams_cookies:"",ad_trans_data:JSON.stringify({ad_request_id:g,game_sessions:[]}),skip_privacy_types:"0",support_click_scan:"1"};if(pctx){pp.page_context=pctx;}var bp={platform_id:"2",caller_id:"3000010",data_mode:"default",user_mode:"default",specified_strategy:"",page_type:"channel",page_id:(""+pid),scene:"channel",new_mark_label_enabled:"1"};var body={page_params:pp,page_bypass_params:{params:bp,scene:"channel",app_version:"",abtest_bypass_id:g},page_context:pctx};var txt=request(u,{method:"POST",headers:{"User-Agent":UA,"Referer":RG,"Content-Type":"application/json"},body:JSON.stringify(body)});var j=JSON.parse(txt);var d=j.data||{};var o=[];wk(d.CardList||[],o);if(i===page){out=o;break;}var hn=d.has_next_page;if(!(hn===true||hn==="true"||hn===1)){out=[];break;}pctx=d.page_context||null;if(!pctx){out=[];break;}}}}catch(e){out=[];}setResult(out);',
    搜索:'js:var UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";var RG="https://v.qq.com/";var out=[];try{var kw="";try{var m=(""+input).match(/q=([^&]+)/);if(m){kw=decodeURIComponent(m[1]);}else{kw=(""+input);}}catch(e1){kw="";}kw=(""+kw).replace(/[^0-9a-zA-Z%\\u4e00-\\u9fa5]/g,"");if(kw!==""){var pg=1;try{pg=parseInt(MY_PAGE,10)||1;}catch(e2){pg=1;}if(pg<1){pg=1;}if(pg>10){pg=10;}var bd={query:kw,pagenum:pg-1,isPrefetch:false,pagesize:20,queryFrom:"0",filterValue:"",sceneId:"0",searchDatakey:"",transInfo:"",isneedQc:false,preQid:"",adClientInfo:"",extraInfo:{isNewMarkLabel:"0","multi_terminal_pc":"1",themeType:"0",sugRelatedIds:"{}",appVersion:"",frontVersion:"26120311"}};var txt=request("https://pbaccess.video.qq.com/trpc.videosearch.mobile_search.HttpMobileRecall/MbSearchHttp",{method:"POST",headers:{"User-Agent":UA,"Referer":RG,"Content-Type":"application/json"},body:JSON.stringify(bd)});var j=JSON.parse(txt);var nl=(j.data||{}).normalList||{};var its=nl.itemList||[];for(var i=0;i<its.length;i++){var vi=its[i].videoInfo||{};var cid="";if(vi.videoDoc&&vi.videoDoc.cid){cid=vi.videoDoc.cid;}if(cid===""&&vi.mvideoDoc&&vi.mvideoDoc.cid){cid=vi.mvideoDoc.cid;}if(cid===""&&its[i].doc&&its[i].doc.id){cid=its[i].doc.id;}if(cid===""){continue;}out.push({title:(""+(vi.title||"")).replace(/<[^>]+>/g,"").replace(/&amp;/g,"&").trim(),pic_url:vi.imgUrl||vi.dynamicImgUrl||"",url:"https://node.video.qq.com/x/api/float_vinfo2?cid="+cid,desc:(""+(vi.typeName||""))});}}}catch(e){out=[];}setResult(out);',
    二级:'js:var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"; var RG = "https://v.qq.com/"; var ANT = "快手号济宁裁缝大叔提醒：不要相信任何广告，以防被骗"; var DIS = "快手号：济宁裁缝大叔 提醒：请勿用于商业用途，仅供交流学习，请于24小时之内删除。"; var v = {}; var cid = ""; try { var m1 = ("" + input).match(/cid=([^&]+)/); if (m1) { cid = m1[1]; } else { m1 = ("" + input).match(/cover\\/([a-z0-9]+)/); if (m1) { cid = m1[1]; } else { cid = ("" + input).replace(/[^a-z0-9]/g, ""); } } } catch (e0) { cid = ""; } try { var info = {}; try { info = JSON.parse(request("https://node.video.qq.com/x/api/float_vinfo2?cid=" + cid, { headers: { "User-Agent": UA, "Referer": RG } })); } catch (e1) { info = {}; } var c = info.c || {}; var title = c.title || "未知影片"; var froms = []; var urls = []; var vids = c.video_ids || []; try { if (vids && vids.length > 0) { var zp = []; for (var i = 0; i < vids.length; i += 30) { var ch = vids.slice(i, i + 30); var u2 = "https://union.video.qq.com/fcgi-bin/data?otype=json&tid=682&appid=20001238&appkey=6c03bbe9658448a4&union_platform=1&idlist=" + ch.join(","); var j2 = null; try { var t2 = "" + request(u2, { headers: { "User-Agent": UA, "Referer": RG } }); var a1 = t2.indexOf("{"); var a2 = t2.lastIndexOf("}"); if (a1 >= 0 && a2 > a1) { j2 = JSON.parse(t2.substring(a1, a2 + 1)); } } catch (e2) { j2 = null; } if (j2 && j2.results) { for (var k = 0; k < j2.results.length; k++) { var f = j2.results[k].fields || {}; var vid = "" + (f.vid || ""); if (vid === "") { continue; } var vu = "https://v.qq.com/x/cover/" + cid + "/" + vid + ".html"; var cm = f.category_map || []; var isz = false; for (var z = 0; z < cm.length; z++) { if (("" + cm[z]) === "正片") { isz = true; break; } } if (!isz) { continue; } var ep = ("" + (f.c_title_output || f.episode || "")).trim(); var nm = ""; if (/^[0-9]+$/.test(ep)) { nm = "第" + (ep.replace(/^0+/, "") || ep) + "集"; } else if (ep !== "") { nm = ep; } else { nm = "第" + (zp.length + 1) + "集"; } zp.push(nm + "$" + vu); } } } if (zp.length > 0) { froms.push("腾讯视频"); urls.push(zp.join("#")); } } } catch (e3) { } if (froms.length === 0) { froms.push("腾讯视频"); urls.push("正片$https://v.qq.com/x/cover/" + cid + ".html"); } var pic = "" + (c.pic || ""); if (pic !== "" && !/^http/.test(pic)) { pic = (pic.charAt(0) === "/") ? ("https://v.qq.com" + pic) : ("https://v.qq.com/" + pic); } var intro = "" + (c.description || ""); v.vod_id = cid; v.vod_name = title; v.vod_pic = pic; v.vod_year = "" + (c.year || ""); v.vod_area = ""; v.vod_actor = (Object.prototype.toString.call(info.nam) === "[object Array]") ? (info.nam.join(",")) : ("" + (info.nam || "")); v.vod_director = ""; v.vod_remarks = (info.rec ? ("" + info.rec + "·") : "") + "防骗·仅供交流学习"; v.vod_content = (intro === "" ? (title + "：暂无简介") : intro) + "\\n" + ANT + "\\n" + DIS; v.type_name = (Object.prototype.toString.call(info.typ) === "[object Array]") ? (info.typ.join(",")) : ("" + (info.typ || "")); v.vod_play_from = froms.join("$$$"); v.vod_play_url = urls.join("$$$"); } catch (e9) { } if (!v.vod_name) { v.vod_name = "未知影片"; } if (!v.vod_id) { v.vod_id = cid; } if (!v.vod_remarks) { v.vod_remarks = "防骗·仅供学习交流"; } if (!v.vod_content) { v.vod_content = ANT + "\\n" + DIS; } if (!v.vod_play_from) { v.vod_play_from = "腾讯视频"; } if (!v.vod_play_url) { v.vod_play_url = "正片$https://v.qq.com/x/cover/" + cid + ".html"; } try { for (var kk in v) { VOD[kk] = v[kk]; } } catch (ea) { try { VOD = v; } catch (eb) { try { globalThis.VOD = v; } catch (ec) { } } }'
    // 原版 filter 定义保留备查（新版列表接口实测不认这些参数，放了也是假选项，故 filterable:0）：
    // filter:{'choice':[{'key':'sort','name':'排序','value':[{'n':'最热','v':'18'},{'n':'最新','v':'19'}]},{'key':'pay','name':'资费','value':[{'n':'全部','v':'-1'},{'n':'免费','v':'867'},{'n':'会员','v':'6'}]}],'movie':[...],'tv':[...]}
    // filter_url:'sort={{fl.sort or 18}}&year={{fl.year}}&pay={{fl.pay}}'
};
