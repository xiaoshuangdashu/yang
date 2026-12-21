var rule = {
    title:'360影视-强制解析',
    host:'https://www.360kan.com',
    homeUrl:'https://api.web.360kan.com/v1/rank?cat=2&size=9',
    detailUrl:'https://api.web.360kan.com/v1/detail?cat=fyclass&id=fyid',
    searchUrl:'https://api.so.360kan.com/index?force_v=1&kw=**&from=&pageno=fypage&v_ap=1&tab=all',
    url:'https://api.web.360kan.com/v1/filter/list?catid=fyclass&rank=rankhot&cat=&year=&area=&act=&size=35&pageno=fypage&callback=',
    headers:{
        'User-Agent':'MOBILE_UA'
    },
    timeout:5000,
    class_name:'电视剧&电影&综艺&动漫',
    class_url:'2&1&3&4',
    limit:5,
    multi:1,
    searchable:2,
    play_parse:true,
    play_json:[],
    lazy:'js:input={parse:1,jx:1,url:String(input)};',
    推荐:'json:data;title;cover;comment;cat+ent_id;description',
    一级:'json:data.movies;title;cover;pubdate;id;description',
    二级:'js:var _q=""+input;var _cat="",_id="";var _i=_q.indexOf("cat=");if(_i>=0){var _j=_q.indexOf("&",_i);_cat=(_j>=0)?_q.slice(_i+4,_j):_q.slice(_i+4)}var _k=_q.indexOf("id=");if(_k>=0){var _l=_q.indexOf("&",_k);_id=(_l>=0)?_q.slice(_k+3,_l):_q.slice(_k+3)}try{_id=decodeURIComponent(_id)}catch(e){}var _sp=_id.split(",");if(_sp.length>1){_cat=_sp[0];_id=_sp[1]}var _R=function(u){if(typeof request==="function"){return request(u)}return fetch(u)};var _cand=[];if(/^[1-4][0-9A-Za-z]{11,}$/.test(_id)){_cand.push([_id.charAt(0),_id.slice(1)])}if(!_cat){_cat="1"}_cand.push([_cat,_id]);var _dt=null,_uc=_cat,_ui=_id;for(var _x=0;_x<_cand.length;_x++){ try{var _r=JSON.parse(_R("https://api.web.360kan.com/v1/detail?cat="+_cand[_x][0]+"&id="+_cand[_x][1])); if(_r&&_r.data){_dt=_r.data;_uc=_cand[_x][0];_ui=_cand[_x][1];break}}catch(e){}}var _V={vod_id:_uc+","+_ui};if(_dt){ var _pic=""+(_dt.cdncover||"");if(_pic.indexOf("//")===0){_pic="https:"+_pic} _V.vod_name=""+(_dt.title||"");_V.vod_pic=_pic; _V.vod_content=""+(_dt.description||""); _V.vod_year=(""+(_dt.pubdate||"")).slice(0,4); _V.vod_area=(_dt.area||[]).join(","); _V.vod_actor=(_dt.actor||[]).join(","); _V.vod_director=(_dt.director||[]).join(","); _V.vod_remarks=""+(_dt.total||_dt.comment||""); var _D="https://api.web.360kan.com/v1/detail?cat="+_uc+"&id="+_ui; var _sites=_dt.playlink_sites||[];var _from=[],_urls=[]; for(var _s=0;_s<_sites.length;_s++){  var _st=""+_sites[_s];  var _tot=parseInt((_dt.allupinfo||{})[_st]||0,10);  var _arr=[];  if(_tot>0){   for(var _a=1;_a<=_tot&&_a<=2000;_a+=200){    var _b=Math.min(_a+199,_tot);    try{     var _rr=JSON.parse(_R(_D+"&site="+_st+"&start="+_a+"&end="+_b));var _dd=_rr&&_rr.data;     if(_dd){      var _ae2=(_dd.allepidetail||{})[_st];      if(_ae2&&_ae2.length){       for(var _t2=0;_t2<_ae2.length;_t2++){var _i2=_ae2[_t2];var _u2=""+(_i2.url||"");if(_u2){_arr.push((_i2.playlink_num||(_t2+1))+"$"+_u2)}}      }else{       var _de=_dd.defaultepisode;       if(_de&&_de.length){for(var _t3=0;_t3<_de.length;_t3++){var _i3=_de[_t3];var _u3=""+(_i3.url||"");if(_u3){_arr.push((_i3.period||"")+(_i3.name||"")+"$"+_u3)}}}      }     }    }catch(e){}   }  }else{   var _pd=(_dt.playlinksdetail||{})[_st];   if(_pd&&_pd.default_url){_arr.push("正片$"+_pd.default_url)}  }  if(_arr.length){_from.push(_st);_urls.push(_arr.join("#"))} } if(_from.length){_V.vod_play_from=_from.join("$$$");_V.vod_play_url=_urls.join("$$$")}}VOD=_V;',
    搜索:'json:data.longData.rows;titleTxt||titlealias;cover;cat_name;cat_id+en_id;description',
}
