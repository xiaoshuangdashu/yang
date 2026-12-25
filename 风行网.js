/*
 * 风行网 · TVBox / 影视仓 drpy2 JS 规则 —— v7
 * 快手号：济宁裁缝大叔
 * 仅供交流学习，请于 24 小时内删除；不要用于商业用途，版权归原创者所有。
 * ---------------------------------------------------------------------------
 * 一、本版相对 v6 修了什么（针对「点分类无数据 / 反复请求不停」）
 *   1. 去掉与引擎重名的变量。v6 每个函数里都写了 var HOST="..."，而 HOST 是
 *      drpy 引擎自己的保留变量（等于 rule.host）。规则字符串在不少壳里是
 *      eval 到全局作用域执行的，var HOST 会把引擎的 HOST 覆盖掉，分类取数随之
 *      异常。同目录「腾云驾雾.js」能用，正是因为它全程没碰 HOST 这个名字。
 *      本版统一改为 __H / __EP / __UA / __HD / __PL / __ONE / __PICK / __CHS / __NM，
 *      与引擎保留字（input、MY_PAGE、MY_CATE、MY_URL、HOST、VOD、request、setResult…）
 *      全部错开。
 *   2. 每次 request 都显式带完整请求头，并显式声明 Accept-Encoding: identity。
 *      实测：带 Accept-Encoding: gzip 时风行网只回 28KB 压缩包，壳若不解压，
 *      正则一条都匹配不到、分类就是空的；声明 identity 才回 228KB 明文。
 *   3. limit 由 12 改为 120。风行网每个频道页只有一页（最多 100 条），
 *      limit 大于最大条目数后壳会算出 pagecount=1、不再翻页——这是「防无限
 *      请求」的关键；一级对第 2 页起仍返回空，作双保险。
 *   4. 一级双兜底：分类值认不出就回落「电影」；连电影页都取不到就再取一次；
 *      仍失败才返回空。不会因为一次请求抖动就把整个分类判成「无数据」。
 *   5. 播放只给官方落地页、交壳的第三方解析；本规则内部不含任何 CDN 明文地址，
 *      不搬 Cookie、不伪造 token、不破解加密。
 * ---------------------------------------------------------------------------
 * 二、接口链路（2026-12-26 实测，均为风行网官方公开地址、状态 200）
 *   列表   https://www.funshion.com/channel/{movie,tv,cartoon,child,chunwan,vipmovie}
 *   剧集   https://pm.funshion.com/v5/media/episode?id=<mid>
 *   详情   https://pm.funshion.com/v5/media/profile?id=<mid>
 *   落地页 https://download.funshion.com/vplay/g-<mid>.v-<eid>/   实测不跳转
 *          https://m.fun.tv/mplay/?mid=<mid>&vid=<eid>          实测不跳转
 *   弃用   https://www.funshion.com/vplay/g-<mid>.v-<eid>/      实测跨域跳转
 *          （跳转链 www.funshion.com/vplay -> www.fun.tv/mediapage -> m.fun.tv/mplay，
 *            壳拿到跳转后的别的域名，表现就是「点开跳别的源」）
 * ---------------------------------------------------------------------------
 * 三、实测条数（2026-12-26 于本环境实测，按 mid 去重）
 *   电影 61 / 电视剧 73 / 动漫 27 / 少儿 15 / 新时代 20 / VIP电影 100
 *   服务端稳定性：空 UA / App UA / 无 Referer / 连续 8 次请求，全部 200 且体量一致。
 *   搜索为本地标题匹配（风行网 /search 实测 404，无对外搜索接口）。
 * ---------------------------------------------------------------------------
 * 四、用法
 *   站点 type 填 3，api 指向本文件；放入接口目录后换源重载即可，三端通用。
 *   播放交壳：请在壳里为本源配一条可用的解析线路（第三方解析）。
 */
var rule = {
    title:'风行网',
    host:'https://www.funshion.com',
    homeUrl:'/channel/movie',
    class_name:'电影&电视剧&动漫&少儿&新时代&VIP电影',
    class_url:'movie&tv&cartoon&child&chunwan&vipmovie',
    url:'/channel/fyclass',
    searchUrl:'/channel/movie?kw=**',
    searchable:1,
    quickSearch:1,
    filterable:0,
    headers:{
        'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Referer':'https://www.funshion.com/',
        'Accept-Encoding':'identity'
    },
    timeout:15000,
    limit:120,
    play_parse:true,
    isVideo:'http((?!http).){12,}\\.(m3u8|mp4|flv|mkv|ts|mp3|m4a|aac)',
    推荐:'js:var __H="https://www.funshion.com";var __EP="https://pm.funshion.com/v5/media/episode?id=";var __UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";var __HD={"User-Agent":__UA,"Referer":"https://www.funshion.com/","Accept-Encoding":"identity"};function __PL(h){var list=[];var idx={};var re=/<a([^>]*)href="([^"]*mediapage[^"]*)"([^>]*)>/gi;var m;while((m=re.exec(h))){var at=m[1]+m[3];var hr=m[2];var md=hr.match(/mid=([0-9]+)/);if(!md){continue;}var id=md[1];var st=m.index+m[0].length;var en=h.indexOf("</a>",st);var inn=(en>=0)?h.substring(st,en):"";var nm="";var al=at.match(/aria-label="([^"]+)"/);if(al){nm=al[1].replace("播放","").replace("焦点图","").replace("当前推荐","").replace("默认","").replace("最近","").trim();}if(nm===""||nm.indexOf("封面")>-1){var av=at.match(/aria-label="([^"]+)封面"/);if(av){nm=av[1].trim();}}if(nm===""||nm.indexOf("封面")>-1){var a2=at.match(/alt="([^"]+)封面"/);if(a2){nm=a2[1].trim();}}if(nm===""||nm.indexOf("封面")>-1){var ps=inn.match(/<p[^>]*>([^<]{2,})/);if(ps){nm=ps[1].replace(/<[^>]+>/g,"").trim();}}if(nm===""||nm.indexOf("封面")>-1){continue;}var pc="";var p1=inn.match(/src="(https:[^"]*funshion[^"]*)"/);if(!p1){p1=at.match(/src="(https:[^"]*funshion[^"]*)"/);}if(p1){pc=p1[1].replace(/&amp;/g,"&");}var vp=inn.indexOf("alt=\\"VIP\\"")>-1;var w=idx[id];if(w===undefined){idx[id]=list.length;list.push({title:nm,pic_url:pc,url:__EP+id,desc:vp?"VIP":""});}else{if(pc!==""&&list[w].pic_url===""){list[w].pic_url=pc;}if(vp&&list[w].desc===""){list[w].desc="VIP";}}}return list;}var out=[];try{out=__PL(request(__H+"/channel/movie",{headers:__HD}));}catch(e){out=[];}setResult(out.slice(0,24));',
    一级:'var __H="https://www.funshion.com";var __EP="https://pm.funshion.com/v5/media/episode?id=";var __UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";var __HD={"User-Agent":__UA,"Referer":"https://www.funshion.com/","Accept-Encoding":"identity"};var __CHS=["movie","tv","cartoon","child","chunwan","vipmovie"];var __NM=["电影","电视剧","动漫","少儿","新时代","VIP电影"];function __PL(h){var list=[];var idx={};var re=/<a([^>]*)href="([^"]*mediapage[^"]*)"([^>]*)>/gi;var m;while((m=re.exec(h))){var at=m[1]+m[3];var hr=m[2];var md=hr.match(/mid=([0-9]+)/);if(!md){continue;}var id=md[1];var st=m.index+m[0].length;var en=h.indexOf("</a>",st);var inn=(en>=0)?h.substring(st,en):"";var nm="";var al=at.match(/aria-label="([^"]+)"/);if(al){nm=al[1].replace("播放","").replace("焦点图","").replace("当前推荐","").replace("默认","").replace("最近","").trim();}if(nm===""||nm.indexOf("封面")>-1){var av=at.match(/aria-label="([^"]+)封面"/);if(av){nm=av[1].trim();}}if(nm===""||nm.indexOf("封面")>-1){var a2=at.match(/alt="([^"]+)封面"/);if(a2){nm=a2[1].trim();}}if(nm===""||nm.indexOf("封面")>-1){var ps=inn.match(/<p[^>]*>([^<]{2,})/);if(ps){nm=ps[1].replace(/<[^>]+>/g,"").trim();}}if(nm===""||nm.indexOf("封面")>-1){continue;}var pc="";var p1=inn.match(/src="(https:[^"]*funshion[^"]*)"/);if(!p1){p1=at.match(/src="(https:[^"]*funshion[^"]*)"/);}if(p1){pc=p1[1].replace(/&amp;/g,"&");}var vp=inn.indexOf("alt=\\"VIP\\"")>-1;var w=idx[id];if(w===undefined){idx[id]=list.length;list.push({title:nm,pic_url:pc,url:__EP+id,desc:vp?"VIP":""});}else{if(pc!==""&&list[w].pic_url===""){list[w].pic_url=pc;}if(vp&&list[w].desc===""){list[w].desc="VIP";}}}return list;}function __ONE(raw){var s=(""+raw).trim();if(s===""){return "";}for(var i=0;i<__CHS.length;i++){if(s===__CHS[i]){return __CHS[i];}}var lo=s.toLowerCase();for(var j=0;j<__CHS.length;j++){if(lo===__CHS[j]){return __CHS[j];}}if(/^[0-9]+$/.test(s)){var n=parseInt(s,10);if(n>=0&&n<__CHS.length){return __CHS[n];}}var p=s.indexOf("/channel/");if(p>=0){var rest=s.substring(p+9);var e2=rest.search(/[^a-z0-9]/);if(e2<0){e2=rest.length;}var c=rest.substring(0,e2).toLowerCase();if(__CHS.indexOf(c)>=0){return c;}}for(var k=0;k<__NM.length;k++){if(s.toUpperCase().indexOf(__NM[k].toUpperCase())>=0){return __CHS[k];}}return "";}function __PICK(){var cd=[];try{if(typeof MY_CATE!=="undefined"&&MY_CATE!==null&&((""+MY_CATE).trim()!=="")){cd.push(""+MY_CATE);}}catch(e0){}try{if(typeof input!=="undefined"&&input!==null&&((""+input).trim()!=="")){cd.push(""+input);}}catch(e1){}for(var i=0;i<cd.length;i++){var v=__ONE(cd[i]);if(v){return v;}}return __CHS[0];}var out=[];try{var pg=1;try{pg=parseInt(MY_PAGE,10)||1;}catch(e3){pg=1;}if(pg>1){out=[];}else{var ch=__PICK();try{out=__PL(request(__H+"/channel/"+ch,{headers:__HD}));}catch(eq){out=[];}if(out.length===0){try{out=__PL(request(__H+"/channel/movie",{headers:__HD}));}catch(eq2){out=[];}}}}catch(e){out=[];}setResult(out);',
    搜索:'js:var __H="https://www.funshion.com";var __EP="https://pm.funshion.com/v5/media/episode?id=";var __UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";var __HD={"User-Agent":__UA,"Referer":"https://www.funshion.com/","Accept-Encoding":"identity"};var __CHS=["movie","tv","cartoon","child","chunwan","vipmovie"];function __PL(h){var list=[];var idx={};var re=/<a([^>]*)href="([^"]*mediapage[^"]*)"([^>]*)>/gi;var m;while((m=re.exec(h))){var at=m[1]+m[3];var hr=m[2];var md=hr.match(/mid=([0-9]+)/);if(!md){continue;}var id=md[1];var st=m.index+m[0].length;var en=h.indexOf("</a>",st);var inn=(en>=0)?h.substring(st,en):"";var nm="";var al=at.match(/aria-label="([^"]+)"/);if(al){nm=al[1].replace("播放","").replace("焦点图","").replace("当前推荐","").replace("默认","").replace("最近","").trim();}if(nm===""||nm.indexOf("封面")>-1){var av=at.match(/aria-label="([^"]+)封面"/);if(av){nm=av[1].trim();}}if(nm===""||nm.indexOf("封面")>-1){var a2=at.match(/alt="([^"]+)封面"/);if(a2){nm=a2[1].trim();}}if(nm===""||nm.indexOf("封面")>-1){var ps=inn.match(/<p[^>]*>([^<]{2,})/);if(ps){nm=ps[1].replace(/<[^>]+>/g,"").trim();}}if(nm===""||nm.indexOf("封面")>-1){continue;}var pc="";var p1=inn.match(/src="(https:[^"]*funshion[^"]*)"/);if(!p1){p1=at.match(/src="(https:[^"]*funshion[^"]*)"/);}if(p1){pc=p1[1].replace(/&amp;/g,"&");}var vp=inn.indexOf("alt=\\"VIP\\"")>-1;var w=idx[id];if(w===undefined){idx[id]=list.length;list.push({title:nm,pic_url:pc,url:__EP+id,desc:vp?"VIP":""});}else{if(pc!==""&&list[w].pic_url===""){list[w].pic_url=pc;}if(vp&&list[w].desc===""){list[w].desc="VIP";}}}return list;}var out=[];var seen={};try{var kw="";try{kw=(""+input).split("kw=")[1].split("&")[0];kw=decodeURIComponent(kw);}catch(e1){kw="";}if(kw!==""){var lo=kw.toLowerCase();for(var ci=0;ci<__CHS.length;ci++){var list=[];try{list=__PL(request(__H+"/channel/"+__CHS[ci],{headers:__HD}));}catch(e2){list=[];}for(var i=0;i<list.length;i++){var it=list[i];if(it.title.toLowerCase().indexOf(lo)>-1&&!seen[it.url]){seen[it.url]=1;out.push(it);}}if(out.length>=60){break;}}}}catch(e){out=[];}setResult(out.slice(0,60));',
    二级:'js:var __EP="https://pm.funshion.com/v5/media/episode?id=";var __PR="https://pm.funshion.com/v5/media/profile?id=";var __V1="https://download.funshion.com/vplay/g-";var __V2="https://m.fun.tv/mplay/?mid=";var __UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";var __HD={"User-Agent":__UA,"Referer":"https://www.funshion.com/","Accept-Encoding":"identity"};var __ANT="快手号济宁裁缝大叔提醒：不要相信任何广告，以防被骗";var __DIS="快手号：济宁裁缝大叔 提醒：请勿用于商业用途，仅供交流学习，请于24小时之内删除。";var media="";var mm=(""+input).match(/id=([0-9]+)/);if(mm){media=mm[1];}var v={};if(media===""){v.vod_id="";v.vod_name="未知影片";v.vod_pic="";v.vod_year="";v.vod_area="";v.vod_actor="";v.vod_director="";v.vod_remarks="防骗·仅供学习交流";v.vod_content=__ANT+"\\n"+__DIS;v.type_name="";v.vod_play_from="风行网";v.vod_play_url="";}else{var name="";var isvip=false;var eps=[];try{var ep=JSON.parse(request(__EP+media,{headers:__HD}));name=ep.name||"";isvip=(""+ep.isvip)==="1"||(""+ep.isfee)==="1";eps=ep.episodes||[];}catch(e){eps=[];}var pic="";var score="";var actor="";var director="";var area="";var year="";var cate="";var intro="";try{var pr=JSON.parse(request(__PR+media,{headers:__HD}));if(pr.name){name=pr.name;}pic=pr.poster||pr.still||"";score=pr.score||"";actor=pr.actor||"";director=pr.director||"";area=pr.area||"";var yr=(""+(pr.release||""));var ym=yr.match(/^([0-9]{4})/);year=ym?ym[1]:"";cate=pr.category||"";intro=pr.description||pr.aword||"";}catch(e){}var pa=[];var pb=[];var multi=eps.length>1;for(var i=0;i<eps.length;i++){var e=eps[i];var nm=multi?("第"+(e.num||(i+1))+"集"):(name||"正片");if((""+e.isvip)==="1"||(""+e.need_pay)==="1"||(""+e.isfee)==="1"){nm+=" [VIP]";}if(e.duration&&(""+e.duration)!==""&&(""+e.duration)!=="0"){nm+="（"+e.duration+"）";}nm=nm.split("$").join("＄").split("#").join("＃");pa.push(nm+"$"+__V1+media+".v-"+e.id+"/");pb.push(nm+"$"+__V2+media+"&vid="+e.id);}if(pa.length===0){pa.push("正片$"+__V1+media+"/");pb.push("正片$"+__V2+media);}var content=(intro===""?(name||"暂无简介"):intro)+"\\n"+__ANT+"\\n"+__DIS;var remark=(score===""?"":score+"分")+(isvip?" VIP":"");remark=(remark===""?"":remark+"·")+"防骗·仅供交流学习";v.vod_id=media;v.vod_name=(name===""?"未知影片":name);v.vod_pic=pic;v.vod_year=year;v.vod_area=area;v.vod_remarks=remark;v.vod_actor=actor;v.vod_director=director;v.vod_content=content;v.type_name=cate;v.vod_play_from="风行网$$$风行网移动";v.vod_play_url=pa.join("#")+"$$$"+pb.join("#");}try{for(var kk in v){VOD[kk]=v[kk];}}catch(ea){try{VOD=v;}catch(eb){try{globalThis.VOD=v;}catch(ec){}}}',
    lazy:'js:input={parse:1,url:input}'
};
