var rule = {
    title: '骚火电影',
    host: 'https://www.saohuody.com',
    homeUrl: '/',
    url: '/list/fyfilter-fypage.html',
    filterable: 1,
    filter_url: '{{fl.cateId}}',
    filter: {
        "1": [{"key":"cateId","name":"类型","value":[
            {"v":"1","n":"全部"},{"v":"5","n":"动作片"},{"v":"6","n":"喜剧片"},{"v":"7","n":"爱情片"},
            {"v":"8","n":"科幻片"},{"v":"9","n":"恐怖片"},{"v":"10","n":"剧情片"},{"v":"11","n":"战争片"}]}],
        "2": [{"key":"cateId","name":"类型","value":[
            {"v":"2","n":"全部"},{"v":"12","n":"国产剧"},{"v":"13","n":"香港剧"},{"v":"14","n":"台湾剧"},
            {"v":"15","n":"日本剧"},{"v":"16","n":"韩国剧"},{"v":"17","n":"欧美剧"},{"v":"18","n":"海外剧"},
            {"v":"19","n":"泰国剧"},{"v":"27","n":"短剧"}]}],
        "4": [{"key":"cateId","name":"类型","value":[
            {"v":"4","n":"全部"},{"v":"28","n":"国产动漫"},{"v":"29","n":"港台动漫"},{"v":"30","n":"日韩动漫"},
            {"v":"31","n":"欧美动漫"},{"v":"32","n":"海外动漫"},{"v":"33","n":"动画片"}]}],
        "23": [{"key":"cateId","name":"类型","value":[
            {"v":"23","n":"全部"},{"v":"24","n":"港台综艺"},{"v":"25","n":"日韩综艺"},{"v":"26","n":"欧美综艺"}]}]
    },
    filter_def: {1: {cateId: '1'}, 2: {cateId: '2'}, 4: {cateId: '4'}, 23: {cateId: '23'}},
    searchUrl: '/index.php/ajax/suggest?mid=1&wd=**',
    searchable: 2,
    quickSearch: 0,
    searchNoPage: 1,
    headers: {'User-Agent': 'MOBILE_UA'},
    class_name: '电影&电视剧&动漫&综艺',
    class_url: '1&2&4&23',
    推荐: '*',
    一级: '.v_list li;a&&title;.lazyload&&data-original;.v_note&&Text;a&&href',
    二级: {
        "title": "h1&&Text;",
        "img": ".m_background&&style",
        "desc": ";;;.v_info_box&&p&&Text",
        "content": ".p_txt.show_part&&Text",
        "tabs": ".from_list li",
        "lists": "#play_link li:eq(#id) a"
    },
    搜索: 'js:(function(){var u=encodeURI(input);var r=request(u);if(typeof r!=="string"){r=JSON.stringify(r||{})}var j={};try{j=JSON.parse(r)}catch(e){j={}}var l=j.list||[];var o=[];for(var i=0;i<l.length;i++){o.push({url:"/movie/"+l[i].id+".html",title:l[i].name,desc:"",pic_url:l[i].pic})}setResult(o)})()',
    play_parse: 1,
    play_json: [],
    lazy: 'js:var h=request(input)||"";var m=h.match(/dplayer\\/\\?url=([^"\'\\s>]+)/);if(m){input={parse:0,jx:0,url:m[1],flag:flag}}',
    pagecount: {1: 8, 2: 8, 4: 8, 23: 8},
    图片来源: ''
};
