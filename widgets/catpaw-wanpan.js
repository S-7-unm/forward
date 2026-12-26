var WidgetMetadata = {"id":"catpaw.wanpan","title":"猫 · 万盘","author":"balge","version":"2.2.14","requiredVersion":"0.0.1","detailCacheDuration":1800,"description":"万盘影视资源搜索与网盘播放。可使用共用账号或本模块账号，UC、移动免登录。","globalParams":[{"name":"credentialSource","title":"网盘账号来源","type":"enumeration","value":"shared","enumOptions":[{"title":"共用账号","value":"shared"},{"title":"仅本模块","value":"local"}]},{"name":"quarkCookie","title":"夸克 Cookie","type":"input","value":"","description":"共用账号模式下留空使用通用配置；仅本模块模式不回退通用配置。"},{"name":"baiduCookie","title":"百度 Cookie","type":"input","value":"","description":"共用账号模式下留空使用通用配置；仅本模块模式不回退通用配置。"},{"name":"cookie115","title":"115 Cookie","type":"input","value":"","description":"共用账号模式下留空使用通用配置；仅本模块模式不回退通用配置。"},{"name":"subtitles","title":"同版本外挂字幕","type":"enumeration","value":"auto","enumOptions":[{"title":"自动（最多 3 条）","value":"auto"},{"title":"关闭","value":"off"}]},{"name":"pan123AccessToken","title":"123 accessToken（需会员）","type":"input","value":"","description":"共用账号模式下123 accessToken 留空使用通用配置；仅本模块模式不回退通用配置。"}],"search":{"title":"万盘搜索","functionName":"search","params":[{"name":"keyword","title":"关键词","type":"input"},{"name":"page","title":"页码","type":"page"}]},"modules":[{"id":"clearRexCatalogCache","title":"刷新网盘目录缓存","functionName":"clearRexCatalogCache","cacheDuration":0,"params":[]},{"id":"loadResource","title":"加载网盘资源","functionName":"loadResource","type":"stream","cacheDuration":0,"params":[]}]};
var WanpanEngine = (function(){var WidgetMetadata;
WidgetMetadata = {"id":"catpaw.wanpan.pan.rex","title":"万盘","version":"2.2.4","requiredVersion":"0.0.1","description":"全盘影视搜索，支持夸克、百度、UC、115、123、移动、光鸭网盘及外挂字幕。","author":"balge","site":"https://quanpan.xyz","detailCacheDuration":1800,"globalParams":[{"name":"pan123AccessToken","title":"123 accessToken","type":"input","value":"","placeholders":[{"title":"填写 123 网页登录的 accessToken；留空时使用通用配置","value":""}]}, {"name":"site","title":"站点地址（留空使用全盘搜索）","type":"input","value":"https://quanpan.xyz"}, {"name":"quarkCookie","title":"垮 Cookie","type":"input"}, {"name":"baiduCookie","title":"佰 Cookie","type":"input"}, {"name":"cookie115","title":"伍 Cookie","type":"input"}, {"name":"guangyaRefreshToken","title":"光鸭刷新令牌","type":"input","value":"","placeholders":[{"title":"填写光鸭 refreshToken，模块自动获取访问令牌并续期；留空使用通用光鸭配置","value":""}]}, {"name":"multiSource","title":"聚合搜索","type":"enumeration","value":"enabled","enumOptions":[{"title":"启用","value":"enabled"},{"title":"禁用","value":"disabled"}]}],"modules":[{"id":"searchResources","title":"搜索网盘资源","functionName":"search","cacheDuration":0,"params":[{"name":"keyword","title":"关键词","type":"input"}]},{"id":"refreshCatalog","title":"刷新目录缓存","functionName":"clearRexCatalogCache","cacheDuration":0,"params":[]},{"id":"loadResource","title":"加载资源","functionName":"loadResource","type":"stream","cacheDuration":0,"params":[]}],"search":{"title":"全盘搜索","functionName":"search","params":[{"name":"keyword","title":"关键词","type":"input"},{"name":"page","title":"页码","type":"page"}]}};

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
const CACHE_FOLDER = "CatpawCache";
const STORAGE_COOKIE_KEY = "catpaw.wanpan.pan.quark.cookie";
const STORAGE_SITE_KEY = "catpaw.wanpan.pan.quark.site";
const STORAGE_PRELOAD_KEY = "catpaw.wanpan.pan.quark.preloadCount";
let CURRENT_COOKIE = "";

function getSite(params) {
  const incoming=params&&typeof params.site==="string"?params.site.trim():"";
  if(incoming){const site=qpOrigin(incoming);safeStorageSet(STORAGE_SITE_KEY,site);return site;}
  return qpOrigin(safeStorageGet(STORAGE_SITE_KEY)||"https://quanpan.xyz");
}

function safeStorageGet(key) {
  try {
    return Widget && Widget.storage && Widget.storage.get ? Widget.storage.get(key) : "";
  } catch (e) {
    
    return "";
  }
}

function safeStorageSet(key, value) {
  try {
    if (Widget && Widget.storage && Widget.storage.set) Widget.storage.set(key, value);
  } catch (e) {
    
  }
}

function normalizeCookie(cookie) {
  return String(cookie || "").trim();
}

function ensureCookie(cookie) {
  const incoming = normalizeCookie(cookie);
  if (incoming) {
    CURRENT_COOKIE = incoming;
    safeStorageSet(STORAGE_COOKIE_KEY, incoming);
    return CURRENT_COOKIE;
  }
  if (CURRENT_COOKIE) return CURRENT_COOKIE;
  CURRENT_COOKIE = normalizeCookie(safeStorageGet(STORAGE_COOKIE_KEY));
  return CURRENT_COOKIE;
}

function getPreloadCount(params) {
  const incoming = params && params.preloadCount !== undefined ? Number(params.preloadCount) : NaN;
  if (!Number.isNaN(incoming)) {
    const n = Math.max(0, Math.floor(incoming));
    safeStorageSet(STORAGE_PRELOAD_KEY, String(n));
    return n;
  }
  const saved = Number(safeStorageGet(STORAGE_PRELOAD_KEY));
  if (!Number.isNaN(saved)) return Math.max(0, Math.floor(saved));
  return 3;
}

function bindForwardParams(params = {}) {
  getSite(params);
  getPreloadCount(params);
  if(Object.prototype.hasOwnProperty.call(params,"cookie115")) safeStorageSet("catpaw.wanpan.pan.115.cookie",normalizeCookie(params.cookie115));
  if (params.multiSource === "enabled" || params.multiSource === "disabled") {
    safeStorageSet("catpaw.wanpan.pan.multiSource", params.multiSource);
  }
  /* legacy-forward-alias-removed-v1 */
const ck = params.quarkCookie || "";
  if(Object.prototype.hasOwnProperty.call(params,"quarkCookie")) {
    CURRENT_COOKIE=normalizeCookie(params.quarkCookie);
    safeStorageSet(STORAGE_COOKIE_KEY,CURRENT_COOKIE);
  } else ensureCookie(ck);
  if (Object.prototype.hasOwnProperty.call(params, "baiduCookie")) {
    safeStorageSet("catpaw.wanpan.pan.baidu.cookie", normalizeCookie(params.baiduCookie));
  }
}

function toQuery(obj) {
  return Object.keys(obj || {}).map(k => k + "=" + encodeURIComponent(obj[k])).join("&");
}

function absUrl(url, site) {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith("//")) return "https:" + url;
  if (url.startsWith("/")) return site + url;
  return site + "/" + url;
}

function pickText($, el, selector) {
  return $(el).find(selector).text().trim();
}

function idFromHref(href) {
  const s = String(href || "");
  const m = s.match(/\/detail\/id\/(\d+)\.html/) || s.match(/\/vod\/detail\/id\/(\d+)\.html/) || s.match(/id\/(\d+)/);
  return m ? m[1] : s;
}

function encodeLink(obj) {
  return "wanppan:" + encodeURIComponent(JSON.stringify(obj));
}

function decodeLink(link) {
  const raw = String(link || "");
  if (!raw.startsWith("wanppan:")) return null;
  try { return JSON.parse(decodeURIComponent(raw.slice(8))); } catch (_) { return null; }
}

async function httpTextFresh(url, options) {
  rexAssertWithinUsagePeriod();
  const res = await cpHttpGet(url, Object.assign({ timeout: 8000, headers: { "User-Agent": UA, Referer: getSite() + "/" } }, options || {}));
  return typeof res.data === "string" ? res.data : JSON.stringify(res.data || "");
}

async function httpJsonCore(method, url, data, headers, readToken) {
  const baseHeaders = headers || quarkHeaders();
  const cpQuarkRequestProfile=cpActiveProfile||cpProfile,cpQuarkRequestCookie=String(Object.entries(baseHeaders).find(([name])=>name.toLowerCase()==="cookie")?.[1]||"");
  let res;
  if (method === "POST") {
    res = await cpHttpPost(url, JSON.stringify(data || {}), {
      timeout: 8000,
      headers: Object.assign({}, baseHeaders, { "Content-Type": "application/json" })
    });
  } else {
    res = await cpHttpGet(url, Object.assign({headers:baseHeaders,timeout:8000},readToken?{cpB6Token:readToken}:{}));
    if(readToken){const status=Number(res.status||res.statusCode||0);if(status===401||status===429){const error=cpError(status===401?'AUTH_FAILED':'RATE_LIMITED');error.status=status;throw error;}}
  }
  /* Cookie rotation is committed by cpQuarkAcceptResponse below. */
  cpQuarkAcceptResponse(url,res,cpQuarkRequestProfile,cpQuarkRequestCookie);
  const json=typeof res.data === "string" ? JSON.parse(res.data) : res.data;
  const httpStatus=Number(res.status || res.statusCode || 0);
  qpAssertShareResponse(url,json,httpStatus);
  if(httpStatus>=400) {
    const error=new Error("网盘接口 HTTP 错误");
    error.status=httpStatus;
    error.code=json && (json.errno !== undefined ? json.errno : json.error_code !== undefined ? json.error_code : json.code);
    throw error;
  }
  
  return json;
}

function quarkHeaders(cookie) {
  const ck = ensureCookie(cookie);
  return {
    "User-Agent": UA,
    "Cookie": ck,
    "Referer": "https://pan.quark.cn/"
  };
}

function playHeaders() {
  return { "User-Agent": UA, "Cookie": CURRENT_COOKIE };
}

// Explicit drive expiry is terminal; password/auth ambiguity remains retryable.
function qpAssertShareResponse(url,json,status){
 if(!/^https:\/\/(?:drive(?:-[a-z]+)?\.quark\.cn|pc-api\.uc\.cn|pan\.baidu\.com|(?:webapi|proapi)\.115\.com|(?:www\.)?123pan\.(?:com|cn))\//i.test(String(url)))return;
 if(!/\/(?:share\/|file\/download|app\/share\/)/.test(url)||!json||typeof json!=='object')return;
 const failed=Number(status)>=400||json.state===false||json.success===false||['errno','error_code','code'].some(k=>json[k]!=null&&String(json[k])!=='0'&&String(json[k])!=='200')||Number(json.status)>=400;
 const message=[json.message,json.msg,json.errmsg,json.error_msg,json.error].filter(v=>typeof v==='string').join(' ');
 if(!failed||/提取码|提取碼|密码|密碼|验证码|驗證碼|password|passcode|captcha|token|登录|登陆|login|或|or /i.test(message))return;
 if(/(?:分享|共享|链接|連結)[^。\n]{0,20}(?:过期|失效|取消|删除|不存在)|share(?:d)?(?: link)?[^.\n]{0,30}(?:expired|cancelled|canceled|deleted|not found)/i.test(message))throw cpError('SHARE_EXPIRED');
}
// Protocol source: quanpan.xyz/api.min.js (2026-10-20). Search tokens never leave this origin.
const QP_PROVIDERS=["quark", "baidu", "uc", "115", "123", "yidong"];
const qpTokens=new Map();
function qpError(status,kind){
 const code=status===403?"QUANPAN_ACCESS_DENIED":status===429?"QUANPAN_RATE_LIMITED":"QUANPAN_UPSTREAM_ERROR";
 const error=new Error("全盘搜索"+(kind||"接口")+(status?" HTTP "+status:"返回数据异常"));
 error.code=code;error.status=status||undefined;return error;
}
function qpCheck(signal){cpCheck(cpActiveProfile||cpProfile);if(signal&&signal.aborted)throw cpError("ABORTED");}
async function qpResponse(work){
 try{return await work();}catch(error){
  const status=Number(error?.response?.status||error?.status||error?.statusCode||String(error?.message||"").match(/^HTTP\s+([45]\d{2})(?::|\s|$)/i)?.[1]);
  if(status>=400)return {status,data:error?.response?.data};
  throw error;
 }
}
// Rex's JavaScriptCore context has no browser URL/URLSearchParams globals.
function qpParseUrl(value){
 const match=/^(https?):\/\/([a-z0-9.-]+)(?::([0-9]{1,5}))?(\/[^?#\\]*)?(?:\?([^#]*))?(?:#(.*))?$/i.exec(String(value));
 if(!match||!match[2].split(".").every(label=>/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i.test(label)))return null;
 const protocol=match[1].toLowerCase()+":",hostname=match[2].toLowerCase();
 if(match[3]&&Number(match[3])>65535)return null;
 const port=match[3]&&Number(match[3])!==(protocol==="https:"?443:80)?String(Number(match[3])):"";
 const origin=protocol+"//"+hostname+(port?":"+port:""),pathname=match[4]||"/",query=match[5]||"",hash=match[6]||"";
 return {origin,hostname,port,pathname,search:query,hash,href:origin+pathname+(match[5]===undefined?"":"?"+query)+(match[6]===undefined?"":"#"+hash),param(name){
  for(const part of query.split("&")){const at=part.indexOf("="),key=at<0?part:part.slice(0,at),value=at<0?"":part.slice(at+1);
   try{if(decodeURIComponent(key.replace(/\+/g," "))===name)return decodeURIComponent(value.replace(/\+/g," "));}catch(_){}
  }return null;
 }};
}
function qpOrigin(value){
 const url=qpParseUrl(String(value).trim());
 if(!url||url.pathname!=="/"||url.search||url.hash)throw qpError(0,"站点地址");
 return url.origin;
}
function qpData(response,kind){
 const status=Number(response&&(response.status||response.statusCode)||200);
 if(status<200||status>=300)throw qpError(status,kind);
 let json;try{json=typeof response.data==="string"?JSON.parse(response.data):response.data;}catch(_){throw qpError(0,kind);}
 if(!json||typeof json!=="object"||Array.isArray(json)||(json.code!=null&&Number(json.code)!==0))throw qpError(0,kind);
 return json.data&&typeof json.data==="object"&&!Array.isArray(json.data)?json.data:json;
}
async function qpGetToken(site,force=false){
 const cpMatchingTokenContext=cpMatchingCaptureContext(),denied=cpMatchingTokenContext.quanpan?.tokenFailures?.get(site);if(denied)throw denied;
 const current=qpTokens.get(site);
 if(current&&current.pending)return await current.pending;
 if(!force&&current&&Date.now()<current.refreshAt)return current.token;
 const entry={};
 entry.pending=(async()=>{
  const response=await qpResponse(()=>cpHttpGet(site+"/api/auth/token",{timeout:15000,headers:{"User-Agent":UA,Referer:site+"/",Accept:"application/json"}}));
  cpMatchingCheckContext(cpMatchingTokenContext);const data=qpData(response,"令牌接口"),ttl=data.ttl_ms==null?900000:Number(data.ttl_ms);
  if(typeof data.token!=="string"||!data.token.trim()||data.token.length>8192||/[\x00-\x20\x7f]/.test(data.token)||!Number.isFinite(ttl)||ttl<=0)throw qpError(0,"令牌接口");
  entry.token=data.token;entry.refreshAt=Date.now()+ttl-Math.min(180000,ttl/5);
  return entry.token;
 })();
 qpTokens.set(site,entry);
 try{return await entry.pending;}catch(error){if(qpTokens.get(site)===entry)qpTokens.delete(site);if(error.status===403||error.status===429)cpMatchingTokenContext.quanpan?.tokenFailures?.set(site,error);throw error;}
 finally{delete entry.pending;}
}
async function qpDirectSearchData(site,keyword,signal){
 const providers=QP_PROVIDERS.filter(cpDriveEnabled);if(!providers.length)return {merged_by_type:{},results:[]};
 qpCheck(signal);let token=await qpGetToken(site);qpCheck(signal);
 const request=()=>qpResponse(()=>cpHttpPost(site+"/api/search",JSON.stringify({kw:keyword,res:"merge",src:"all",cloud_types:providers}),{
  timeout:30000,headers:{"User-Agent":UA,Referer:site+"/",Accept:"application/json","Content-Type":"application/json","X-QP-K":token}
 }));
 let response=await request();qpCheck(signal);
 if(Number(response.status||response.statusCode)===403){token=await qpGetToken(site,true);qpCheck(signal);response=await request();qpCheck(signal);}
 if(Number(response.status||response.statusCode)===403)qpOperation?.tokenFailures?.set(site,qpError(403,"搜索接口"));
 return qpData(response,"搜索接口");
}
async function qpSearchData(site,keyword,signal){
 qpCheck(signal);const data=await qpDirectSearchData(site,keyword,signal);
 if(data.merged_by_type!=null&&(typeof data.merged_by_type!=="object"||Array.isArray(data.merged_by_type)))throw qpError(0,"搜索接口");
 if(data.results!=null&&!Array.isArray(data.results))throw qpError(0,"搜索接口");
 for(const provider of QP_PROVIDERS)if(data.merged_by_type&&Object.prototype.hasOwnProperty.call(data.merged_by_type,provider)&&!Array.isArray(data.merged_by_type[provider]))throw qpError(0,"搜索接口");
 if(!(data.merged_by_type&&typeof data.merged_by_type==="object"&&!Array.isArray(data.merged_by_type))&&!Array.isArray(data.results))throw qpError(0,"搜索接口");
 return data;
}
function qpShare(entry){
 if(!entry||typeof entry.url!=="string"||/\s/.test(entry.url))return null;
 const url=qpParseUrl(entry.url);if(!url||url.port)return null;
 const host=url.hostname.toLowerCase();
 const provider=host==="pan.quark.cn"?"quark":host==="pan.baidu.com"?"baidu":host==="drive.uc.cn"?"uc":/^(115|anxia|115cdn)\.com$/.test(host)?"115":/^(?:[a-z0-9-]+\.)*(?:123pan|123684|123865|123912|123952|123592)\.(?:com|cn)$/.test(host)?"123":"";
 const init=provider==="baidu"&&url.pathname==="/share/init"?url.param("surl"):null;
 const id=init?"1"+init:url.pathname.match(/^\/(?:s|ps|123pan)\/([A-Za-z0-9_-]+)\/?$/)?.[1];
 if(!QP_PROVIDERS.includes(provider)||!id||!/^[A-Za-z0-9_-]+$/.test(id))return null;
 const explicit=["pwd","password","passcode","receive_code"].map(key=>url.param(key)).find(Boolean);
 const nearby=String(entry.note||"").match(/(?:提取码|提取密碼|密码|密碼)\s*[:：]?\s*([A-Za-z0-9]{4,8})/)?.[1];
 const bare=/^[A-Za-z0-9]{4,8}$/.test(url.search)?url.search:"";
 const raw=explicit||entry.password||nearby||bare||"";
 if(typeof raw!=="string"||raw.length>128||/[\x00-\x1f\x7f]/.test(raw))return null;
 return {key:provider+":"+id,provider,shareId:id,passcode:raw,url:url.href};
}
const qpLinkChecks=new Map(),qpLinkPending=new Map(),qpCheckQueues=new Map();
function qpCheckKey(share,site){return JSON.stringify([site,share.provider,share.shareId,share.passcode]);}
async function qpCheckBatch(entries,site,keyword,cpMatchingContext=cpMatchingCaptureContext()){
 try{
  cpMatchingCheckContext(cpMatchingContext);let token=await cpMatchingWithContext(cpMatchingContext,()=>qpGetToken(site));cpMatchingCheckContext(cpMatchingContext);
  const request=()=>cpMatchingWithContext(cpMatchingContext,()=>qpResponse(()=>cpHttpPost(site+"/api/check/links",JSON.stringify({items:entries.map(({share})=>({disk_type:share.provider,url:share.url,password:share.passcode||""}))}),{
   headers:{"User-Agent":UA,Referer:site+"/?q="+encodeURIComponent(keyword||""),"Content-Type":"application/json","X-QP-K":token}
  })));
  let response=await request();cpMatchingCheckContext(cpMatchingContext);
  if(Number(response.status||response.statusCode)===403){token=await cpMatchingWithContext(cpMatchingContext,()=>qpGetToken(site,true));cpMatchingCheckContext(cpMatchingContext);response=await request();cpMatchingCheckContext(cpMatchingContext);}
  const data=qpData(response,"链接有效性检测"),rows=Array.isArray(data.data)?data.data:data.results;
  if(!Array.isArray(rows))throw qpError(0,"链接有效性检测");
  for(const entry of entries){
   const share=entry.share,row=rows.find(row=>row.disk_type===share.provider&&qpShare({url:row.url})?.shareId===share.shareId);
   const validity=["ok","bad","invalid","expired","locked","uncertain"].includes(row?.state)?row.state:"uncertain";
   const normalized=qpShare({url:row?.normalized_url});
   const passcode=!share.passcode&&normalized?.provider===share.provider&&normalized.shareId===share.shareId?normalized.passcode:share.passcode;
   const value={until:Date.now()+60000,validity,summary:String(row?.summary||""),passcode};
   qpLinkChecks.set(entry.key,value);entry.resolve(value);
  }
  while(qpLinkChecks.size>500)qpLinkChecks.delete(qpLinkChecks.keys().next().value);
 }catch(error){for(const entry of entries)entry.reject(error);}
 finally{for(const entry of entries)qpLinkPending.delete(entry.key);}
}
function qpCheckedShare(share,site,keyword){
 const key=qpCheckKey(share,site),cached=qpLinkChecks.get(key);
 if(cached&&cached.until>Date.now())return Promise.resolve(cached);
 if(qpLinkPending.has(key))return qpLinkPending.get(key);
 let resolve,reject;const pending=new Promise((yes,no)=>{resolve=yes;reject=no;});qpLinkPending.set(key,pending);
 const cpMatchingContext=cpMatchingCaptureContext(),queueKey=JSON.stringify([cpMatchingOwnerId(),site,keyword||""]);let queue=qpCheckQueues.get(queueKey);
 if(!queue){
  queue=[];qpCheckQueues.set(queueKey,queue);
  // Combine ready callers in this microtask; no timer, waiting window or result cutoff.
  Promise.resolve().then(()=>{
   qpCheckQueues.delete(queueKey);
   // The checker does not always echo the separate password field. Keep
   // conflicting passwords for one share in separate requests, so identity
   // matching cannot borrow the status of a different extraction code.
   const waiting=queue.slice();
   while(waiting.length){
    const batch=[],identities=new Set();
    for(let index=0;index<waiting.length&&batch.length<5;){
     const entry=waiting[index],identity=entry.share.key||entry.share.provider+":"+entry.share.shareId;
     if(identities.has(identity)){index++;continue;}
     identities.add(identity);batch.push(entry);waiting.splice(index,1);
    }
    cpMatchingWithContext(cpMatchingContext,()=>qpCheckBatch(batch,site,keyword,cpMatchingContext));
   }
  });
 }
 queue.push({key,share,resolve,reject});return pending;
}
async function qpCheckShares(shares,site,keyword){
 return await Promise.all(shares.map(async share=>{
  const value=await qpCheckedShare(share,site,keyword);qpCheck();
  return Object.assign({},share,{passcode:value.passcode||share.passcode,validity:value.validity,validitySummary:value.summary});
 }));
}
function parseQuanpanResults(data,keyword,site){
 const entries=[];
 for(const provider of QP_PROVIDERS){const values=data.merged_by_type&&data.merged_by_type[provider];if(Array.isArray(values))entries.push(...values);}
 if(Array.isArray(data.results))entries.push(...data.results);
 const unique=[],buckets=new Map();
 for(const entry of entries){
  const share=qpShare(entry);if(!share||!cpDriveEnabled(share.provider))continue;
  const title=typeof entry.note==="string"&&entry.note.trim()?entry.note.trim():keyword;
  const bucket=buckets.get(share.key)||[];
  const previous=bucket.find(row=>!row.share.passcode||!share.passcode||row.share.passcode===share.passcode);
  if(previous){if(!previous.share.passcode&&share.passcode)previous.share=share;continue;}
  const row={share,title};unique.push(row);bucket.push(row);buckets.set(share.key,bucket);
 }
 return unique.map(({share,title})=>{
  const info={action:"detail",id:share.key,site,title,description:providerName(share.provider),poster:"",shares:[share]};
  return {id:"wanpan-pan-"+baiduSha1(JSON.stringify([share.key,share.passcode])),type:"url",title,posterPath:"",description:providerName(share.provider),link:encodeLink(info)};
 });
}
async function search(params={},siteOverride){
 rexAssertWithinUsagePeriod();bindForwardParams(params);qpCheck(params.signal);
 const keyword=String(params.keyword||"").trim();if(!keyword||Number(params.page||1)>1)return [];
 if(keyword.length>100)throw qpError(0,"关键词");
 const site=qpOrigin(siteOverride||getSite(params));
 const load=async()=>{
  try{if(typeof params.cpSiteSearch==='function')return await params.cpSiteSearch(params);return parseQuanpanResults(await qpSearchData(site,keyword,params.signal),keyword,site);}
  catch(error){qpCheck(params.signal);if(typeof params.cpSiteSearch==='function')throw error;if(/^QUANPAN_/.test(error?.code)||["ABORTED","ACCOUNT_CHANGED","OPERATION_TIMEOUT"].includes(error?.code))throw error;throw qpError(0,"网络请求");}
 };
 // A caller-specific cancellation must not reject another caller joined to the same cached flight.
 const rows=params.signal?await load():await rexCached((typeof params.cpSiteSearch==="function"?"site-search-v2:":"search:")+site+":"+keyword+":"+cpMatchingDiscoveryIdentity(params)+(typeof params.cpSiteSearch==="function"?":"+baiduSha1(JSON.stringify([params.cpSiteIdentity,params.tmdbId||params.tmdbID||"",cpRequestedYear(params),params.type,params.season,cpRelevanceTitles(params)])):""),45000,load,rows=>rows.length>0);
 qpCheck(params.signal);return rows;
}

async function loadDetail(link) {
  rexAssertWithinUsagePeriod();

  ensureCookie();
  const info = decodeLink(link);
  if (!info) return null;
  return await buildDetailItem(info);
}

// 不同网盘独立请求；同一网盘按顺序处理，避免共享状态和 Cookie 串用。
async function runProviderTasks(items, work) {
  const groups = new Map();
  for (const item of items) {
    const provider = item.provider || "quark";
    if (!groups.has(provider)) groups.set(provider, []);
    groups.get(provider).push(item);
  }
  await Promise.all(Array.from(groups.values()).map(async group => {
    for (const item of group) await work(item);
  }));
}

async function buildDetailItem(info) {
  rexAssertWithinUsagePeriod();
  const site=info.site||getSite(),tid=String(info.id||"");
  const message=info;
  const title=message.title||info.title||"全盘资源",poster=message.poster||info.poster||"",desc=message.description||info.description||"";
  const shares=(message.shares||[]).filter(share=>quanpanProviderEnabled(share.provider));
  const channelUsername="",channelDisplayName="";

  const episodeItems = [];
  const failures = [];
  const counts = {};
  const cpCatalogReads=cpPrimeCatalogs(shares,share=>rexShareCatalog(share));
  await runProviderTasks(shares, async share => {
    counts[share.provider] = (counts[share.provider] || 0) + 1;
    const lineName = providerName(share.provider) + "#" + counts[share.provider];
    try {
      const cpCatalogRead=await cpCatalogReads.get(share);
      if(!cpCatalogRead.ok)throw cpCatalogRead.error;
      const detail=cpCatalogRead.value;

      ((detail && detail.list) || []).forEach((v, idx) => {
        const epTitle = formatVideoName(v.file_name, v.size) || `视频 ${idx + 1}`;
        episodeItems.push({
          id: `${share.provider}-${share.shareId}-${v.fid}`,
          type: "url", title: epTitle, description: lineName,
          link: encodeLink({ action: "play", provider: share.provider, lineName, channelUsername, channelDisplayName, packageSizeBytes:Number(detail.packageSizeBytes||0), videoInfo: v, title: epTitle })
        });
      });
    } catch (e) {
      
      failures.push(`${lineName}: ${e.message || e}`);
      
    }
  });

  return {
    id: `wanpan-pan-${tid}`,
    type: "url",
    title,
    posterPath: absUrl(poster, site),
    description: [desc || (shares.length ? `已发现 ${shares.length} 个网盘分享链接` : "未发现支持的网盘分享链接"), ...failures].filter(Boolean).join("\n"),
    episodeItems: groupEpisodeLines(episodeItems, tid),
    link: encodeLink(Object.assign({},info,{action:"detail"}))
  };
}

async function loadResource(params = {}) {
  rexAssertWithinUsagePeriod(); return await loadResourceImpl(params); }

async function loadResourceImpl(params) {
  const cpOwnedResource=cpResourceParams.get(params);
  rexAssertWithinUsagePeriod();bindForwardParams(params || {});
  let info=decodeLink(params&&params.link),failure=null;
  const resources=[],resourceOrder=new Map(),resolvedFiles=new Set(),reads=new Set(),deferredIssues=[];
  const compareResources=(a,b)=>Number(b.packageSizeBytes||0)-Number(a.packageSizeBytes||0)||resourceOrder.get(a)-resourceOrder.get(b);
  if(cpOwnedResource)cpOwnedResource.snapshot=()=>resources.slice().sort(compareResources);
  const enqueue=source=>{
    const provider=source.provider||"quark",v=source.videoInfo||{};
    const key=JSON.stringify([provider,String(v.shareId??v.shareid??v.share_id??""),String(v.uk??""),String(v.fid??v.fs_id??v.file_name??"")]);
    if(resolvedFiles.has(key)||!quanpanProviderEnabled(provider))return false;
    const task=Promise.resolve().then(async()=>{
      cpCheck(cpActiveProfile||cpProfile);if(cpBlockedProviders.has(provider))return false;
      const issues=[],items=await cpResolveCandidate(source,issues);cpCheck(cpActiveProfile||cpProfile);
      const ordinaryIssues=issues.filter(issue=>issue.code!=="SHARE_EXPIRED");
      if(provider==="quark")cpApplyCandidateIssues(ordinaryIssues);else deferredIssues.push(...ordinaryIssues);
      if(issues.some(issue=>issue.code==="SHARE_EXPIRED"))return "expired";
      const resource=items.find(item=>item.url);if(!resource)return false;
      const formatted=formatPlaybackResource(resource,source,params||{});
      if(resources.some(item=>item.id===formatted.id))formatted.id+="_"+baiduSha1(key);
      resolvedFiles.add(key);resourceOrder.set(formatted,source.qpCandidateOrder||0);resources.push(formatted);
      return true;
    }).catch(error=>{if(cpModuleQuotaCancelled(error))return "quota-stop";failure=failure||error;return false;});
    reads.add(task);task.finally(()=>reads.delete(task));
    return task;
  };
  try{
    let streamed=false;
    if(!info||info.action!=="play"){
      if(!info&&(safeStorageGet("catpaw.wanpan.pan.multiSource")||"enabled")!=="enabled")return [];
      streamed=true;info=await findEpisodeResource(params||{},info,enqueue);
    }
    if(!info){if(failure)throw failure;cpWrite("last-error",null);return [];}
    if(Array.isArray(info.sources)){
      if(!streamed){
        const groups=new Map();
        for(const source of info.sources){const provider=source.provider||"quark";if(!groups.has(provider))groups.set(provider,[]);groups.get(provider).push(source);}
        await Promise.all(Array.from(groups.values(),sources=>enqueue(sources[0])));
      }
      await Promise.all([...reads]);if(failure)throw failure;
      resources.sort(compareResources);
      if(!resources.length)cpWrite("last-error",null);
      return resources;
    }
    const items=(await cpResolveCandidate(info)).filter(item=>item.url);
    if(!items.length)cpWrite("last-error",null);
    return items.map(item=>formatPlaybackResource(item,info,params||{}));
  }finally{await Promise.allSettled([...reads]);if(resources.length)cpApplyCandidateIssues(deferredIssues);}
}

async function resolvePlaySource(info) {
  if(info.provider==="123")return await getPan123Resource(info);
  if(!quanpanProviderEnabled(info.provider||"quark"))return [];
  const videoInfo = info.videoInfo || {};

  try {
    if (info.provider === "115") return await get115Resource(info);
    if (info.provider === "uc") return await getUcResource(info);
    if (info.provider === "baidu") return await serialBaidu(() => getBaiduResource(info));
    const fid = await saveShareFile(videoInfo);
    if (!fid) throw new Error("转存失败");
    const urls = await getPlayUrl(fid);
    const best = urls.find(v => v.resolution === "4k") || urls.find(v => v.resolution === "2k") || urls[0];
    if (best && best.url) {
      return [{
        name: "垮",
        customHeaders: playHeaders(),
        description: best.resolution ? `清晰度: ${best.resolution}` : "",
        url: best.url
      }];
    }
  } catch (e) {

  }
  return [{
    name: info.title || "垮视频",
    description: info.provider === "uc" ? "优免登直链获取失败，请重开详情刷新分享信息" : "获取播放地址失败，请检查对应网盘 Cookie 和提取码",
    url: ""
  }];
}

async function getStoken(shareId, passcode) {
  const url = "https://drive-h.quark.cn/1/clouddrive/share/sharepage/token?pr=ucpro&fr=pc&uc_param_str=";
  const json = await cpQueueCatalogRead("quark",()=>httpJson("POST", url, { pwd_id: shareId, passcode: passcode || "" }, quarkHeaders()));
  return json && json.status === 200 && json.data ? json.data.stoken : "";
}

function qpFileBytes(value){const bytes=Number(value);return Number.isFinite(bytes)&&bytes>0?bytes:0;}
// Walk independent folders concurrently; pages within a folder remain ordered.
// Drain every in-flight read before propagating failure to the next operation.
async function getVideosFromShareLink(shareLink, passcode, scope) {
  const match = String(shareLink || "").match(/\/s\/([a-zA-Z0-9]+)/);
  const shareId = match ? match[1] : "";
  if (!shareId) return { movieName: "", list: [] };
  const stoken = await getStoken(shareId, passcode || "");
  if (!stoken) throw new Error("垮分享令牌获取失败，请检查分享和 Cookie");
  return await getShareDetail(shareId, stoken,undefined,scope);
}

// ==================== 夸克网盘缓存文件夹管理 ====================

// 检查缓存文件夹是否存在，返回 fid
async function checkFolderExists(folderName) {
  const url = "https://drive-pc.quark.cn/1/clouddrive/file/sort?pr=ucpro&fr=pc&uc_param_str=&pdir_fid=0&_page=1&_size=50&_fetch_total=1&_fetch_sub_dirs=0&_sort=file_type:asc,updated_at:desc&fetch_all_file=1&fetch_risk_file_name=1";
  const json = await httpJson("GET", url, null, quarkHeaders());
  const list = (json && json.data && json.data.list) || [];
  const folder = list.find(x => x.dir && x.file_name === folderName);
  return folder ? folder.fid : "";
}

// 删除文件/文件夹列表


// 复用缓存文件夹，避免生成多条夸克线路时删除前一条资源的文件。
async function createFolder(folderName, pdirFid = "0") {
  // 检查是否已存在
  const existingFid = await checkFolderExists(folderName);
  if (existingFid) {
    return existingFid;
  }
  // 创建新文件夹
  const url = "https://drive-pc.quark.cn/1/clouddrive/file?pr=ucpro&fr=pc&uc_param_str=";
  try {
    const json = await httpJson("POST", url, {
      pdir_fid: pdirFid,
      file_name: folderName,
      dir_path: "",
      dir_init_lock: false
    }, quarkHeaders());
    if (json && json.status === 200 && json.code === 0 && json.data) {
      
      return json.data.fid;
    }
    
    return "0";
  } catch (e) {
    if(e&&["AUTH_FAILED","RATE_LIMITED","ABORTED","ACCOUNT_CHANGED","OPERATION_TIMEOUT","TRANSFER_UNCERTAIN"].includes(e.code))throw e;
    
    return "0";
  }
}

// 转存分享文件到缓存文件夹
async function saveShareFile(videoInfo) {
  const toFid=await createFolder(CACHE_FOLDER);
  if(!toFid || toFid === "0")return "";
  const base="https://drive-h.quark.cn/1/clouddrive/";
  const query="pr=ucpro&fr=pc&uc_param_str=";
  const body={fid_list:[videoInfo.fid],fid_token_list:[videoInfo.share_fid_token],
    pdir_fid:videoInfo.pdir_fid||"0",pwd_id:videoInfo.shareId,scene:"link",stoken:videoInfo.stoken,to_pdir_fid:toFid};
  const savedFid=json=>{
    const data=json&&json.data;
    const candidates=[data,data&&data.task_resp&&data.task_resp.data];
    for(const entry of candidates){
      const saved=entry&&entry.save_as;
      const fids=saved&&(saved.save_as_top_fids||saved.save_as_select_top_fids);
      if(Array.isArray(fids)&&fids.length)return String(fids[0]);
    }
    return "";
  };
  const successful=json=>!!json&&(json.code==null||Number(json.code)===0)&&(json.status==null||Number(json.status)===200);
  try{
    const json=await httpJson("POST",base+"share/sharepage/save?"+query,body,quarkHeaders());
    if(!successful(json))return "";
    const immediate=savedFid(json);if(immediate)return immediate;
    const taskId=json.data&&json.data.task_id;if(!taskId)return "";
    // 与猫源一致，异步转存任务最多查询6次，成功后再调用file/v2/play转码。
    for(let retry=0;retry<6;retry++){
      const task=await httpJson("GET",base+"task?"+query+"&task_id="+encodeURIComponent(String(taskId))+"&retry_index="+retry,null,quarkHeaders());
      if(!successful(task))return "";
      const fid=savedFid(task);if(fid)return fid;
      if(retry<5&&typeof setTimeout==="function")await new Promise(resolve=>setTimeout(resolve,1000));
    }
    return "";
  }catch(e){throw e;}
}

// 获取播放 URL
async function getPlayUrl(myFid) {
  const url = "https://drive-pc.quark.cn/1/clouddrive/file/v2/play?pr=ucpro&fr=pc&uc_param_str=";
  const json = await httpJson("POST", url, { fid: myFid, resolutions: "normal,low,high,super,2k,4k" }, quarkHeaders());
  const arr = json && json.status === 200 && json.code === 0 && json.data ? (json.data.video_list || []) : [];
  const source = json?.data?.meta || {}, size = json?.data?.size ?? source.size;
  return arr.filter(row => {
    const stream = row?.video_info;
    if (!stream?.url || row.accessable === false) return false;
    const sameSource = Number.isSafeInteger(size) && size > 0 && stream.size === size &&
      (source.size == null || source.size === size) && source.codec && stream.codec === source.codec &&
      ['width','height','bitrate'].every(key => Number.isFinite(source[key]) && source[key] > 0 && stream[key] === source[key]);
    return !sameSource;
  }).map(row => ({resolution:row.resolution,file_name:json.data.file_name,url:row.video_info.url}));
}

function formatVideoName(fileName, size) {
  if (!fileName) return "视频";
  const gb = Number(size || 0) / 1024 / 1024 / 1024;
  const sizeText = gb > 0 ? ` ${gb >= 1 ? gb.toFixed(2) + "GB" : Math.round(gb * 1024) + "MB"}` : "";
  return String(fileName).trim() + sizeText;
}

// ==================== 多网盘线路 ====================
function playbackLineName(provider) {
  return { quark: "夸克", baidu: "百度", uc: "UC", "115":"115", "123":"123" }[provider] || "网盘";
}

function providerName(provider) {
  return playbackLineName(provider);
}

function extractShareLinks($) {
  const shares = [];
  const seen = new Set();
  $(".tgme_widget_message_text, .tgme_widget_message_inline_button, a, p").each((i, el) => {
    const text = cpShareExtractionText($,el);
    const regex = /https?:\/\/(pan\.quark\.cn|drive\.uc\.cn|pan\.baidu\.com|115\.com|anxia\.com|115cdn\.com|(?:[A-Za-z0-9-]+\.)*(?:123pan|123684|123865|123912|123952|123592)\.(?:com|cn))\/((?:s|ps|123pan)\/[A-Za-z0-9_-]+(?:\?[^\s\x00-\x1f\x7f<>"'，。]*)?|share\/init\?[^\s\x00-\x1f\x7f<>"'，。]+)/g;
    let m;
    while ((m = regex.exec(text))) {
      const provider = /(?:^|\.)(?:123pan|123684|123865|123912|123952|123592)\.(?:com|cn)$/.test(m[1]) ? "123" : m[1] === "pan.baidu.com" ? "baidu" : m[1] === "drive.uc.cn" ? "uc" : /^(115|anxia|115cdn)\.com$/.test(m[1]) ? "115" : "quark";
      const id = m[2].match(/^(?:s|ps|123pan)\/([^?&#]+)/) || m[2].match(/[?&]surl=([^&#]+)/);
      if (!id) continue;
      const queryPwd = m[0].match(/[?&](?:pwd|password|passcode)=([^&#\s\x00-\x1f\x7f]+)/);
      const nearbyPwd = text.slice(m.index + m[0].length, m.index + m[0].length + 80).split(/https?:\/\/|\u0001/,1)[0].match(/(?:提取码|提取密碼|密码|密碼)\s*[:：]?\s*([A-Za-z0-9]{4,8})/);
      const passcode = queryPwd ? decodeURIComponent(queryPwd[1]) : nearbyPwd ? nearbyPwd[1] : "";
      const key = provider + ":" + id[1];
      const existing = shares.find(x => x.key === key);
      if (existing) { if (!existing.passcode && passcode) existing.passcode = passcode; continue; }
      if (!seen.has(key)) {
        seen.add(key);
        shares.push({ key, provider, shareId: id[1], passcode, url: m[0] });
      }
    }
  });
  return shares;
}

function isVideoFile(item) {
  return item.obj_category === "video" || String(item.category) === "1" ||
    /\.(mp4|mkv|avi|mov|flv|wmv|ts|m2ts|webm|m4v)$/i.test(item.file_name || item.server_filename || "");
}

const UC_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) uc-cloud-drive/2.5.20 Chrome/100.0.4896.160 Electron/18.3.5.4-b478491100 Safari/537.36 Channel/pckk_other_ch";
function ucHeaders() { return { "User-Agent": UC_UA, Referer: "https://drive.uc.cn" }; }
async function ucApi(path, data) {
  const json = await httpJson(data ? "POST" : "GET", "https://pc-api.uc.cn/1/clouddrive/" + path, data, ucHeaders());
  if (!json || (json.status && json.status !== 200) || (json.code && json.code !== 0)) {
    const error=new Error("优分享请求失败");
    error.code=json && json.code; error.status=json && json.status;
    throw error;
  }
  // Some UC responses put catalog totals outside data. Preserve them for all page readers.
  if(path.startsWith("share/sharepage/detail?")&&json.data&&json.metadata)return Object.assign({},json.data,{metadata:json.metadata});
  return json.data;
}
async function getUcToken(shareId, passcode) {
  const data = await cpQueueCatalogRead("uc",()=>ucApi("share/sharepage/token?pr=UCBrowser&fr=wechat", { pwd_id: shareId, passcode: passcode || "" }));
  if (!data || !data.stoken) throw new Error("优分享失效或提取码错误");
  return data.stoken;
}
async function getUcResource(info) {
  let v = info.videoInfo || {};
  const started = Date.now();

  const download = async video => {
    
    const data = await ucApi("file/download?pr=UCBrowser&fr=wechat", {
      fids:[video.fid], fids_token:[video.share_fid_token], pwd_id:video.shareId,
      stoken:video.stoken, speedup_session:""
    });
    return Array.isArray(data) ? data[0] : data;
  };
  try {
    let item;
    if (v.stoken && v.share_fid_token) {
      try { item=await download(v); } catch(e) { if(e&&["AUTH_FAILED","RATE_LIMITED","ABORTED","ACCOUNT_CHANGED","OPERATION_TIMEOUT","SHARE_EXPIRED"].includes(e.code))throw e; }
    }
    if (!item || !item.download_url) {
      
      if(info.qpFreshCatalog)throw new Error("优免登下载地址获取失败");
      const detail=await getUcVideos({shareId:v.shareId,passcode:v.passcode},v.pdir_fid!=null?v:undefined);
      v=detail.list.find(file=>String(file.fid)===String(v.fid));
      if(!v) throw new Error("优分享文件已失效");
      item=await download(v);
      // Renew the raw index's selected file as well, so subsequent loads do not repeat this refresh.
      if(item?.download_url&&info.videoInfo)Object.assign(info.videoInfo,v);
    }
    if(!item || !/^https?:\/\//i.test(item.download_url || "")) throw new Error("优免登下载地址为空或格式无效");
    // 完整保留参考实现：Referer 为原始下载地址加一个反斜杠，不解码、不规范化。
    const headers={"User-Agent":UC_UA,Referer:item.download_url+"\\","Accept-Encoding":"identity"};
    const resource={name:"优",description:"原画",url:item.download_url,customHeaders:headers,headers:Object.assign({},headers)};

    return [resource];
  } catch(e) {
      throw e;
  }
}

// Each Baidu workflow owns its share cookie and signature; no global read queue.
async function serialBaidu(work){return await work();}
function baiduHeaders(share, randsk) {
  let cookie = normalizeCookie(safeStorageGet("catpaw.wanpan.pan.baidu.cookie"));
  if (!cookie) throw new Error("请先在插件设置填写佰 Cookie");
  // BDCLND 属于单个分享，用户粘贴的 Cookie 中可能包含其他分享的值。
  cookie = cookie.split(";").map(p => p.trim()).filter(p => p && !/^BDCLND\s*=/i.test(p)).join("; ");
  if (randsk) cookie += "; BDCLND=" + randsk;
  return { "User-Agent": BAIDU_WEB_UA, Cookie: cookie, Referer: share.url || "https://pan.baidu.com/share/init?surl=" + encodeURIComponent(baiduShortId(share.shareId)) };
}
function baiduShortId(shareId) { return shareId.charAt(0) === "1" ? shareId.slice(1) : shareId; }
async function baiduVerifyCore(share) {
  // 空提取码也请求验证，以获取本分享的 sekey；只携带账号基础 Cookie。
  const res = await cpHttpPost("https://pan.baidu.com/share/verify?" + toQuery({ surl: baiduShortId(share.shareId), pwd: share.passcode || "" }),
    toQuery({ pwd: share.passcode || "", vcode: "", vcode_str: "" }),
    { timeout: 8000, headers: Object.assign(baiduHeaders(share), { "Content-Type": "application/x-www-form-urlencoded" }) });
  const json = typeof res.data === "string" ? JSON.parse(res.data) : res.data;
  qpAssertShareResponse("https://pan.baidu.com/share/verify",json,Number(res.status||res.statusCode||0));
  
  if (!json || Number(json.errno) !== 0 || !json.randsk) {
    const error=new Error("佰提取码验证失败或需要验证码");
    error.status=Number(res.status || res.statusCode || 0) || undefined;
    error.code=json && json.errno;
    throw error;
  }
  return json.randsk;
}
const BAIDU_WEB_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";
const BAIDU_PLAY_UA = "netdisk;P2SP;2.2.91.136;android-android;";
const BAIDU_APP_VERSION = "12.0.0";
function baiduSha1(message) {
  const encoded = encodeURIComponent(String(message));
  const bytes = [];
  for (let i = 0; i < encoded.length; i++) {
    if (encoded[i] === "%") { bytes.push(parseInt(encoded.slice(i + 1, i + 3), 16)); i += 2; }
    else bytes.push(encoded.charCodeAt(i));
  }
  const bitLength = bytes.length * 8;
  bytes.push(128);
  while (bytes.length % 64 !== 56) bytes.push(0);
  const high = Math.floor(bitLength / 4294967296);
  for (let i = 3; i >= 0; i--) bytes.push((high >>> (i * 8)) & 255);
  for (let i = 3; i >= 0; i--) bytes.push((bitLength >>> (i * 8)) & 255);
  const rotate = (n, count) => (n << count) | (n >>> (32 - count));
  let h0 = 0x67452301, h1 = 0xefcdab89, h2 = 0x98badcfe, h3 = 0x10325476, h4 = 0xc3d2e1f0;
  for (let offset = 0; offset < bytes.length; offset += 64) {
    const w = [];
    for (let i = 0; i < 16; i++) {
      const start = offset + i * 4;
      w[i] = (bytes[start] << 24) | (bytes[start + 1] << 16) | (bytes[start + 2] << 8) | bytes[start + 3];
    }
    for (let i = 16; i < 80; i++) w[i] = rotate(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1);
    let a = h0, b = h1, c = h2, d = h3, e = h4;
    for (let i = 0; i < 80; i++) {
      const f = i < 20 ? (b & c) | (~b & d) : i < 40 ? b ^ c ^ d : i < 60 ? (b & c) | (b & d) | (c & d) : b ^ c ^ d;
      const k = i < 20 ? 0x5a827999 : i < 40 ? 0x6ed9eba1 : i < 60 ? 0x8f1bbcdc : 0xca62c1d6;
      const next = (rotate(a, 5) + f + e + k + w[i]) | 0;
      e = d; d = c; c = rotate(b, 30); b = a; a = next;
    }
    h0 = (h0 + a) | 0; h1 = (h1 + b) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0; h4 = (h4 + e) | 0;
  }
  return [h0, h1, h2, h3, h4].map(n => (n >>> 0).toString(16).padStart(8, "0")).join("");
}

async function getBaiduResource(info) {
  const v = info.videoInfo || {};

  try {
    
    if (!v.shareid || !v.uk || !v.fid) throw new Error("佰分享文件信息不完整，请重新打开详情");
    const headers = baiduHeaders(v);
    const bduss = headers.Cookie.match(/(?:^|;)\s*BDUSS=([^;]+)/);
    if (!bduss) throw new Error("佰 Cookie 缺少 BDUSS");
    
    let randsk = await baiduVerify(v);
    
    const account = await httpJson("GET", "https://mbd.baidu.com/userx/v1/info/get?" + toQuery({
      appname:"baiduboxapp", fields:'        ["bg_image","member","uid","avatar", "avatar_member"]',
      client:"", clientfrom:"", lang:"zh-cn", tpl:"", ttt:""
    }), null, headers);
    const accountUid = account && account.data && account.data.fields && account.data.fields.uid;
    const uid = accountUid || "default_uid";
    const devuid = "73CED981D0F186D12BC18CAE1684FFD5|VSRCQTF6W";
    const requestDlink = async () => {
      // verify 的 randsk 可能已经转义；toQuery 统一编码一次，避免 %2B 变成 %252B。
      let sekey = randsk;
      try { sekey = decodeURIComponent(randsk); } catch (_) {}
      const time = String(Date.now());
      const rand = baiduSha1(baiduSha1(bduss[1]) + uid + "ebrcUYiuxaZv2XGu7KIYKxUrqfnOfpDF" + time + devuid + BAIDU_APP_VERSION + "ae5821440fab5e1a61a025f014bd8972");
      
      return await httpJson("GET", "https://pan.baidu.com/share/list?" + toQuery({
        shareid:v.shareid, uk:v.uk, fid:v.fid, sekey, origin:"dlna", devuid,
        clienttype:1, channel:"android_12_zhao_bd-netdisk_1024266h", version:BAIDU_APP_VERSION, time, rand
      }), null, Object.assign(baiduHeaders(v, randsk), {"User-Agent":BAIDU_PLAY_UA, Referer:"https://pan.baidu.com/"}));
    };
    let json = await requestDlink();
    if (json && Number(json.errno) === -9) {
      
      randsk = await cpRefreshBaiduVerify(v,randsk);
      json = await requestDlink();
    }
    if(json&&Number(json.errno)===-9)cpReadInvalidate("baidu",v.shareId,v.passcode,"verify");
    const items = json && (Array.isArray(json.list) ? json.list : Array.isArray(json.info) ? json.info : []) || [];
    const fileId = file => file && (file.fs_id || file.fsid || file.fid);
    // 单文件接口有时只返回 dlink；返回明确 fid 时必须匹配，不能误播其他集。
    const item = items.find(file => String(fileId(file)) === String(v.fid)) ||
      (items.length === 1 && !fileId(items[0]) ? items[0] : null);

    if (!json || Number(json.errno) !== 0 || !item || !/^https?:\/\//i.test(item.dlink || "")) {
      const error = new Error("佰不转存直链获取失败");
      if (json && Number.isFinite(Number(json.errno))) error.code = Number(json.errno);
      throw error;
    }
    // 对齐 baidu.js 的原画播放头：签名直链仅携带 UA/Referer，账号 Cookie 只用于取链。
    const playbackHeaders = {"User-Agent":BAIDU_PLAY_UA, Referer:"https://pan.baidu.com/"};
    // iOS 遇到未转义的 | 会重新编码整条 URL，使签名中的 %2F/%3D 变成 %252F/%253D。
    // 只转义 devuid 的分隔符，保留百度已经编码的签名和其他查询参数。
    const playbackUrl = item.dlink.replace(/\|/g, "%7C");

    return [{name:"佰", description:"原画", url:playbackUrl, customHeaders:playbackHeaders, headers:playbackHeaders}];
  } catch (error) {

    throw error;
  }
}

// 用明确的季/集编号匹配跨网盘版本；无法识别编号时只合并同名文件。
function episodeIdentity(fileName) {
  const name = String(fileName || "").replace(/\.[a-z0-9]{2,5}$/i, "");
  const seasonMatch = name.match(/s(\d{1,2})[ ._-]*e(\d{1,3})(?!\d)/i);
  if (seasonMatch) return { key: `s${Number(seasonMatch[1])}e${Number(seasonMatch[2])}`, season: Number(seasonMatch[1]), episode: Number(seasonMatch[2]) };
  const season = name.match(/第\s*(\d+)\s*季/);
  const episode = name.match(/第\s*(\d{1,3})\s*[集话]/) || name.match(/(?:^|[^a-z])(?:ep?|episode)[ ._-]*(\d{1,3})(?!\d)/i) || name.match(/^\s*(\d{1,3})(?:$|[ ._\-])/);
  if (episode) return { key: `s${season ? Number(season[1]) : 1}e${Number(episode[1])}`, season: season ? Number(season[1]) : 1, episode: Number(episode[1]) };
  return { key: "name:" + name.toLowerCase().replace(/[\s._\-]+/g, "") };
}

function groupEpisodeLines(items, tid) {
  const groups = new Map();
  for (const item of items) {
    const source = decodeLink(item.link);
    if (!source) continue;
    const identity = episodeIdentity(source.videoInfo.file_name);
    if (!groups.has(identity.key)) groups.set(identity.key, { identity, item, sources: [] });
    groups.get(identity.key).sources.push(source);
  }
  return Array.from(groups.values()).sort((a, b) => {
    if (a.identity.episode !== undefined && b.identity.episode !== undefined) return a.identity.season - b.identity.season || a.identity.episode - b.identity.episode || (a.identity.part ?? -1) - (b.identity.part ?? -1);
    return a.item.title.localeCompare(b.item.title, "zh-CN", { numeric: true });
  }).map((group,groupIndex,groupList) => {const partSeq=groupList.slice(0,groupIndex+1).filter(g=>g.identity.part!==undefined&&g.identity.season===group.identity.season).length;const episodeNumber=group.identity.part!==undefined?partSeq:group.identity.episode;return {
    id: `wanpan-pan-${tid}-${group.identity.key}`, type: "url",
    title: group.identity.label || (group.identity.episode !== undefined ? `第${group.identity.episode}集` : group.item.title),
    ...(episodeNumber !== undefined ? { season: group.identity.season, episode: episodeNumber } : {}),
    description: Array.from(new Set(group.sources.map(source => playbackLineName(source.provider || "quark")))).join(" / "),
    link: encodeLink({ action: "play", title: group.item.title, sources: group.sources })
  };});
}

// Website fuzzy search owns discovery; no external metadata or alias search requests.
function qpCleanQuery(value){
 let title=String(value||"").replace(/[\u200b-\u200f\u202a-\u202e\ufeff]/g,"").trim();
 for(let i=0;i<2;i++)title=title.replace(/\s*[（(]\s*(?:19|20)\d{2}\s*[）)]\s*$/,"").replace(/\s*(?:第\s*[一二三四五六七八九十百\d]+\s*季|season\s*\d+|\bS\d{1,2})\s*$/i,"").trim();
 return title.length<=100&&!/[\x00-\x1f\x7f]/.test(title)?title:"";
}
async function qpDiscoverCandidates(params,onCandidate,options={}){
 const keyword=qpCleanQuery(options.keyword)||[params.seriesName,params.title,params.name,params.keyword].map(qpCleanQuery).find(Boolean);
 if(!keyword)return [];
 const rows=options.rows||await search(Object.assign({},params,{keyword,page:1,alternativeTitles:cpRelevanceTitles(params).concat(options.titles||[])}));qpCheck(params.signal);
 if(options.onCoverageRows)options.onCoverageRows(rows);
 if(options.onRows){const localMatching=Object.assign({},params,{alternativeTitles:cpB12LocalTitles(params)});options.onRows(rows.filter(row=>!cpSearchResultMatches(row.title,localMatching)));}
 const candidates=[],buckets=new Map(),passwords=new Map();
 for(const row of rows)for(const share of decodeLink(row.link)?.shares||[]){
  if(share.passcode){const key=share.provider+':'+share.shareId,set=passwords.get(key)||new Set();set.add(share.passcode);passwords.set(key,set);}
 }
 const collect=(batch,titles)=>{
  const start=candidates.length;
  for(const row of batch){const info=decodeLink(row.link);if(!info)continue;
   for(const share of info.shares||[]){
    const key=share.provider+':'+share.shareId,bucket=buckets.get(key)||[];
    const existing=bucket.find(c=>!c.shares[0].passcode||!share.passcode||c.shares[0].passcode===share.passcode);
    if(existing){if(!existing.shares[0].passcode&&share.passcode)existing.shares=[share];continue;}
    const candidate=Object.assign({},info,{shares:[share],cpB7MatchTitles:titles});bucket.push(candidate);buckets.set(key,bucket);candidates.push(candidate);
   }
  }
  // Access codes describe the same share regardless of the card's title.
  // Complete unambiguous codes before starting either batch's catalog reads.
  for(const candidate of candidates.slice(start)){
   const share=candidate.shares[0],codes=passwords.get(share.provider+':'+share.shareId);
   if(!share.passcode&&codes?.size===1)candidate.shares=[Object.assign({},share,{passcode:[...codes][0]})];
  }
  if(onCandidate)candidates.slice(start).forEach(onCandidate);
 };
 const readBatch=async(batch,titles)=>{
  if(typeof params.cpSiteRead!=='function')return collect(batch,titles);
  if(options.prepare)options.prepare(batch.filter(row=>quanpanProviderEnabled(row.provider)));
  await readSiteCandidates(batch,{read:row=>cpSiteReadCandidate(row,params),ready:info=>collect([{link:encodeLink(info)}],titles),canRead:provider=>quanpanProviderEnabled(provider)&&(options.canRead?options.canRead(provider):candidates.filter(c=>c.shares[0]?.provider===provider).length<qpCandidateLimit()),check:()=>cpResourceCheck(cpResourceOwner),failed:()=>cpB12DiscoveryFailed(),finished:provider=>options.finished?.(provider)});
 };
 await cpB7SearchMatches(rows,Object.assign({},params,{alternativeTitles:cpRelevanceTitles(params).concat(options.titles||[])}),readBatch);qpCheck(params.signal);
 return candidates;
}
// Both adapters share relevance predicates; Quanpan retains one selected file per candidate.
function qpSelectVideo(files,params){
 if(params.type==="movie"){
  let largest=null;const titles=cpRelevanceTitles(params);
  for(const file of files)if(cpMovieVideoMatches(file,params,titles)&&(!largest||Number(file.size||0)>Number(largest.size||0)))largest=file;
  return largest;
 }
 return files.find(file=>cpEpisodeVideoMatches(file,params))||null;
}
function qpCandidateLimit(){const n=Number(cpSetting("maxShareCandidates","2"));return [1,2,3,5].includes(n)?n:2;}
function qpCandidateKey(share){return JSON.stringify([share.provider,share.shareId,share.passcode||""]);}
async function findEpisodeResource(params, linkInfo, onSource, phase = cpCreateMatchingPhase()) {
  // Website adapters supply candidates. The shared run owns their asynchronous lifecycle.
  if (params.type === 'movie' && cpRequestedYear(params).conflict)
    return null;
  const counts = new Map(), sources = [], deadShares = phase.deadShares, limit = qpCandidateLimit();
  if (params.refresh)
    cpCoverageClear();
  const indexKey = qpSeriesIndexKey(params, linkInfo), index = phase.index || qpSeriesIndexRead(indexKey), generation = rexCacheGeneration;
  const cachedCandidates = index.candidates.length;
  const batchedSearch = params.cpSiteSearchBatches;
  cpModuleQuotaRemember(() => qpSeriesIndexWrite(indexKey, index, generation));
  const state = {
    deadShares,
    failure: null,
    hadError: false,
    matched: 0,
    unmatchedRows: phase.unmatchedRows || [],
    coverageRows: phase.coverageRows || (batchedSearch ? undefined : index.cpQuotaRows),
    coverageMode: false
  };
  if (typeof params.cpSiteRead === 'function') {
    const nativeRead = params.cpSiteRead;
    params = Object.assign({}, params, {
      cpSiteRead: async (row, query) => {
        const info = decodeLink(row.link), known = index.candidates.find(c => !c.qpExpired && c.id && c.id === info?.id && c.shares[0]?.provider === row.provider);
        return known || nativeRead(row, query);
      }
    });
  }
  const run = cpCreateMatchingRun({
    context: cpMatchingCaptureContext(),
    check: cpMatchingCheckContext,
    counts,
    attempts: phase.attempts,
    limit: () => state.coverageMode ? 1 : limit,
    blocked: p => cpBlockedProviders.has(p),
    stopped: () => !!state.failure,
    onVacancy: async provider => {
      if (linkInfo?.action === 'detail') {
        submit(linkInfo);
        return;
      }
      const rows = state.coverageRows || await search(Object.assign({}, params, {
        keyword: qpCleanQuery(params.seriesName || params.title || params.name || params.keyword || ''),
        page: 1
      }));
      const canRead = p => p === provider && !cpBlockedProviders.has(p) && run.canRead(p);
      await qpDiscoverCandidates(params, candidate => {
        if (canRead(candidate.shares[0]?.provider))
          submit(candidate);
      }, {
        rows,
        canRead
      });
    }
  });
  const quota = run.quota, claimed = run.claimed;
  const submit = cpCreateEmbeddedCandidateConsumer({
    params,
    index,
    state,
    run,
    sources,
    onSource,
    phase
  });
  const discover = async options => {
    if (typeof batchedSearch !== 'function' || options.rows)
      return qpDiscoverCandidates(params, candidate => submit(candidate), options);
    const keyword = qpCleanQuery(options.keyword) || [params.seriesName, params.title, params.name, params.keyword].map(qpCleanQuery).find(Boolean);
    if (!keyword) return;
    options.onCoverageRows?.([]);
    const unmatched = [];
    const query = Object.assign({}, params, {keyword, page: 1, alternativeTitles: cpRelevanceTitles(params).concat(options.titles || [])});
    await batchedSearch(query, rows => qpDiscoverCandidates(params, candidate => submit(candidate), Object.assign({}, options, {
      rows,
      prepare: batch => options.prepare?.(batch, true),
      onRows: options.onRows && (batch => { unmatched.push(...batch); options.onRows(unmatched); })
    })));
  };
  const discoverInitial = () => discover({
    prepare: (rows, append) => run.prepare(rows, append),
    finished: provider => run.finished(provider),
    canRead: provider => run.canRead(provider),
    onRows: rows => { state.unmatchedRows = rows; },
    onCoverageRows: rows => { state.coverageRows = (state.coverageRows || []).concat(rows); }
  });
  try {
    if (index.candidates.length) {
      for (const candidate of index.candidates)
        submit(candidate, index.entries[qpCandidateKey(candidate.shares[0])]?.catalog, false);
      await run.drain();
      cpResourceCheck(run.context.resource);
      run.prepareShares();
    } else if (linkInfo?.action === 'detail')
      submit(linkInfo);
    else if (!phase.aliases)
      await discoverInitial();
    if (!phase.aliases && !linkInfo && cachedCandidates) {
      if (batchedSearch && !run.context.resource?.moduleQuota?.full)
        await discoverInitial();
      else if (state.coverageRows)
        await discover({rows: state.coverageRows, canRead: provider => run.canRead(provider)});
    }
    await run.drain();
    if (state.failure)
      throw state.failure;
    for (let round = 1; round < 5 && !quota.failure(); round++) {
      quota.sync();
      const canRead = provider => !cpBlockedProviders.has(provider) && run.canRead(provider);
      if (![
          'quark', 'uc', 'baidu', '115', '123', 'guangya', 'yidong'
        ].some(p => quanpanProviderEnabled(p) && canRead(p)))
        break;
      const previous = claimed.size;
      try {
        if (linkInfo?.action === 'detail')
          submit(linkInfo);
        else {
          const rows = state.coverageRows || await search(Object.assign({}, params, {
            keyword: qpCleanQuery(params.seriesName || params.title || params.name || params.keyword || ''),
            page: 1
          }));
          await qpDiscoverCandidates(params, candidate => submit(candidate), {
            rows,
            canRead
          });
        }
        await run.drain();
        if (state.failure)
          throw state.failure;
      } catch (error) {
        if ([
            'ABORTED',
            'ACCOUNT_CHANGED',
            'OPERATION_TIMEOUT'
          ].includes(error?.code))
          throw error;
        quota.stopDiscovery(error);
        break;
      }
      if (claimed.size === previous)
        break;
    }
    const cleanMiss = () => phase.aliases && !phase.discoveryFailed && !state.matched && !state.hadError && !deadShares.size && cpB12CanSearch();
    if (!linkInfo && cleanMiss()) {
      let titles = cpB12LocalTitles(params);
      if (!cpB12Alternate(params, titles))
        titles = await cpB7TrustedTitles(params);
      run.check();
      const alternate = cpB12Alternate(params, titles);
      if (alternate) {
        quota.sync();
        if (state.unmatchedRows.length) {
          await qpDiscoverCandidates(params, candidate => submit(candidate), {
            rows: state.unmatchedRows,
            titles,
            prepare: rows => run.prepare(rows),
            finished: provider => run.finished(provider),
            canRead: provider => run.canRead(provider)
          });
          await run.drain();
          if (state.failure)
            throw state.failure;
        }
        if (cleanMiss()) {
          quota.sync();
          await discover({
            keyword: alternate,
            titles,
            prepare: (rows, append) => run.prepare(rows, append),
            finished: provider => run.finished(provider),
            canRead: provider => run.canRead(provider),
            onCoverageRows: rows => {
              state.coverageRows = (state.coverageRows || []).concat(rows);
            }
          });
          await run.drain();
        }
      }
    }
    if (!linkInfo && cleanMiss() && cpCoverageEligible(params)) {
      if (params.refresh)
        cpCoverageClear();
      const rows = state.coverageRows || await search(Object.assign({}, params, {
        keyword: qpCleanQuery(params.seriesName || params.title || params.name || params.keyword || ''),
        page: 1
      }));
      run.check();
      if (typeof params.cpSiteRead === 'function') {
        quota.sync();
        state.coverageMode = true;
        const matching = cpCoverageParams(params);
        const providers = new Map(rows.filter(row => cpCoverageCard(row.title, matching) && quanpanProviderEnabled(row.provider)).map(row => [row.provider, row]));
        run.prepare([...providers.values()]);
      }
      const candidates = await cpCoverageCandidates(rows, params, row => typeof params.cpSiteRead === 'function' ? cpSiteReadCandidate(row, params) : Promise.resolve(decodeLink(row.link)), share => claimed.has(qpCandidateKey(share)), typeof params.cpSiteRead === 'function' ? candidate => submit(candidate) : undefined);
      quota.sync();
      state.coverageMode = true;
      for (const candidate of candidates)
        submit(candidate);
      await run.drain();
      if (state.failure)
        throw state.failure;
    }
  } catch (error) {
    state.failure = state.failure || error;
  } finally {
    await run.close();
  }
  if (state.failure && !(typeof params.cpSiteRead === 'function' && state.failure.code === 'RATE_LIMITED' && sources.length))
    throw state.failure;
  index.candidates = index.candidates.filter(c => cpCoverageKeep(cpSiteCandidateParams(params, c), c.shares[0]));
  if (quota.failure() && !sources.length)
    throw quota.failure();
  index.cpQuotaRows = batchedSearch ? undefined : state.coverageRows;
  qpSeriesIndexWrite(indexKey, index, generation);
  if (!phase.aliases && !sources.length && !cpResourceOwner?.moduleQuota?.rows.length) {
    run.check();
    phase.aliases = true;
    phase.index = index;
    phase.discoveryFailed = state.hadError;
    phase.unmatchedRows = state.unmatchedRows;
    phase.coverageRows = state.coverageRows;
    return findEpisodeResource(params, linkInfo, onSource, phase);
  }
  return sources.length ? {
    action: 'play',
    sources
  } : null;
}

// 对齐荐片返回的资源结构：各网盘独立 id/name/type，播放头保留。
function formatPlaybackResource(resource, source, params) {
  const provider = source.provider || "quark";
  const video = source.videoInfo || {};
  const channelName=source.channelDisplayName||source.channelUsername||"";
  const name=playbackLineName(provider);
  const title = params.seriesName || params.title || source.title || video.file_name || "木偶";
  const episode = params.episode ? ` 第${params.episode}集` : "";
  return Object.assign({}, resource, {
    id: ["tg", tgChannelIdentity(source), provider, video.shareId || "", video.fid || "", params.season || 1, params.episode || ""].map(part => encodeURIComponent(String(part))).join("_"),
    name,
    type: params.type === "movie" ? "movie" : "tv",
    description: `${title}${episode} [${name}]` + (resource.description ? ` · ${resource.description}` : "")
  });
}

async function httpJson(method, url, data, headers) { return await httpJsonCore(method, url, data, headers); }

async function baiduVerify(share) { return await cpQueueCatalogRead("baidu",()=>baiduVerifyCore(share)); }

const P115_UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36 115Browser/36.0.0 Chromium/125.0";
function headers115(required=false){
  const cookie=normalizeCookie(safeStorageGet("catpaw.wanpan.pan.115.cookie"));
  if(required&&!cookie)throw new Error("请在插件设置填写伍 Cookie");
  const headers={"User-Agent":P115_UA,Referer:"https://115.com/"};
  if(cookie)headers.Cookie=cookie;
  return headers;
}
async function get115Resource(info){
  const v=info.videoInfo||{},start=Date.now();

  try{
    
    const headers=headers115(true);
    if(!v.shareId||!v.fid)throw new Error("伍分享文件信息缺失");
    
    const encoded=p115Encrypt(JSON.stringify({share_code:v.shareId,receive_code:v.passcode||"",file_id:String(v.fid)}));
    const body=toQuery({data:encoded});
    
    const response=await cpHttpPost("https://proapi.115.com/app/share/downurl",body,{timeout:8000,headers:Object.assign({},headers,{"Content-Type":"application/x-www-form-urlencoded"})});
    const json=typeof response.data==="string"?JSON.parse(response.data):response.data;
    qpAssertShareResponse("https://proapi.115.com/app/share/downurl",json,Number(response.status||response.statusCode||0));
    
    if(!json||!json.state||typeof json.data!=="string"){
      const error=new Error("伍下载接口拒绝请求");error.code=json&&(json.errno||json.errcode);error.status=response.status;throw error;
    }
    
    const data=JSON.parse(p115Decrypt(json.data));
    const url=typeof data.url==="string"?data.url:data.url&&data.url.url;
    if(!/^https?:\/\//i.test(url||""))throw new Error("伍原画地址为空");
    const playHeaders={"User-Agent":P115_UA,Referer:"https://115.com/"};
    const auth=data.url&&data.url.auth_cookie||data.auth_cookie;
    if(auth&&auth.name&&auth.value)playHeaders.Cookie=auth.name+"="+auth.value;
    const resource={name:"伍",description:"原画",url,headers:playHeaders,customHeaders:Object.assign({},playHeaders)};
    
    return [resource];
  }catch(error){throw error;}
}

function combineSameTitleDetails(details){
  const items=[],seen=new Set();
  for(const detail of details)for(const episode of detail.episodeItems||[]){
    const info=decodeLink(episode.link);
    for(const source of info&&info.sources||[]){
      const v=source.videoInfo||{},key=tgSourceIdentity(source);if(seen.has(key))continue;seen.add(key);
      items.push({title:source.title||v.file_name,link:encodeLink(source)});
    }
  }
  return {episodeItems:groupEpisodeLines(items,"aggregate")};
}
function p115Utf8Encode(text){
  const encoded=encodeURIComponent(text),bytes=[];
  for(let i=0;i<encoded.length;i++){if(encoded[i]==="%"){bytes.push(parseInt(encoded.slice(i+1,i+3),16));i+=2;}else bytes.push(encoded.charCodeAt(i));}
  return new Uint8Array(bytes);
}
function p115Utf8Decode(bytes){return decodeURIComponent(Array.from(bytes,b=>"%"+b.toString(16).padStart(2,"0")).join(""));}
const P115_BASE64="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function p115Base64Encode(bytes){
  let text="";for(let i=0;i<bytes.length;i+=3){const n=(bytes[i]<<16)|((bytes[i+1]||0)<<8)|(bytes[i+2]||0);
    text+=P115_BASE64[(n>>>18)&63]+P115_BASE64[(n>>>12)&63]+(i+1<bytes.length?P115_BASE64[(n>>>6)&63]:"=")+(i+2<bytes.length?P115_BASE64[n&63]:"=");}return text;
}
function p115Base64Decode(text){
  const clean=String(text).replace(/\s/g,"");if(!/^[A-Za-z0-9+/]*={0,2}$/.test(clean)||clean.length%4)throw new Error("伍加密响应Base64无效");
  const bytes=[];for(let i=0;i<clean.length;i+=4){const n=(P115_BASE64.indexOf(clean[i])<<18)|(P115_BASE64.indexOf(clean[i+1])<<12)|((P115_BASE64.indexOf(clean[i+2])&63)<<6)|(P115_BASE64.indexOf(clean[i+3])&63);
    bytes.push((n>>>16)&255);if(clean[i+2]!=="=")bytes.push((n>>>8)&255);if(clean[i+3]!=="=")bytes.push(n&255);}return new Uint8Array(bytes);
}

// 115 RSA/XOR 算法移植自用户指定猫源 util/115.js；移除 Node Buffer/TextEncoder 依赖。
const p115G_kts = new Uint8Array([
  0xf0, 0xe5, 0x69, 0xae, 0xbf, 0xdc, 0xbf, 0x8a,
  0x1a, 0x45, 0xe8, 0xbe, 0x7d, 0xa6, 0x73, 0xb8,
  0xde, 0x8f, 0xe7, 0xc4, 0x45, 0xda, 0x86, 0xc4,
  0x9b, 0x64, 0x8b, 0x14, 0x6a, 0xb4, 0xf1, 0xaa,
  0x38, 0x01, 0x35, 0x9e, 0x26, 0x69, 0x2c, 0x86,
  0x00, 0x6b, 0x4f, 0xa5, 0x36, 0x34, 0x62, 0xa6,
  0x2a, 0x96, 0x68, 0x18, 0xf2, 0x4a, 0xfd, 0xbd,
  0x6b, 0x97, 0x8f, 0x4d, 0x8f, 0x89, 0x13, 0xb7,
  0x6c, 0x8e, 0x93, 0xed, 0x0e, 0x0d, 0x48, 0x3e,
  0xd7, 0x2f, 0x88, 0xd8, 0xfe, 0xfe, 0x7e, 0x86,
  0x50, 0x95, 0x4f, 0xd1, 0xeb, 0x83, 0x26, 0x34,
  0xdb, 0x66, 0x7b, 0x9c, 0x7e, 0x9d, 0x7a, 0x81,
  0x32, 0xea, 0xb6, 0x33, 0xde, 0x3a, 0xa9, 0x59,
  0x34, 0x66, 0x3b, 0xaa, 0xba, 0x81, 0x60, 0x48,
  0xb9, 0xd5, 0x81, 0x9c, 0xf8, 0x6c, 0x84, 0x77,
  0xff, 0x54, 0x78, 0x26, 0x5f, 0xbe, 0xe8, 0x1e,
  0x36, 0x9f, 0x34, 0x80, 0x5c, 0x45, 0x2c, 0x9b,
  0x76, 0xd5, 0x1b, 0x8f, 0xcc, 0xc3, 0xb8, 0xf5,
]);
const p115RSA_e = 0x8686980c0f5a24c4b9d43020cd2c22703ff3f450756529058b1cf88f09b8602136477198a6e2683149659bd122c33592fdb5ad47944ad1ea4d36c6b172aad6338c3bb6ac6227502d010993ac967d1aef00f0c8e038de2e4d3bc2ec368af2e9f10a6f1eda4f7262f136420c07c331b871bf139f74f3010e3c4fe57df3afb71683n;
const p115RSA_n = 0x10001n;

function p115ToBytes(value, length) {
  if (length == undefined)
    length = Math.ceil(value.toString(16).length / 2);
  const buffer = new Uint8Array(length);
  for (let i = length - 1; i >= 0; i--) {
    buffer[i] = Number(value & 0xffn);
    value >>= 8n;
  }
  return buffer;
}

function p115FromBytes(bytes) {
  let intVal = 0n;
  for (const b of bytes)
    intVal = (intVal << 8n) | BigInt(b);
  return intVal;
}

function* p115AccStep(start, stop, step = 1) {
  for (let i = start + step; i < stop; i += step) {
    yield [start, i, step];
    start = i;
  }
  if (start !== stop)
    yield [start, stop, stop - start];
}

function p115BytesXor(v1, v2) {
  const result = new Uint8Array(v1.length);
  for (let i = 0; i < v1.length; i++)
    result[i] = v1[i] ^ v2[i];
  return result;
}

function p115GenKey(randKey, skLen) {
  const xorKey = new Uint8Array(skLen);
  let length = skLen * (skLen - 1);
  let index = 0;
  for (let i = 0; i < skLen; i++) {
    const x = (randKey[i] + p115G_kts[index]) & 0xff;
    xorKey[i] = p115G_kts[length] ^ x;
    length -= skLen;
    index += skLen;
  }
  return xorKey;
}

function p115PadPkcs1V1_5(message) {
  const msg_len = message.length
  const buffer = new Uint8Array(128);
  buffer.fill(0x02, 1, 127 - msg_len);
  buffer.set(message, 128 - msg_len);
  return p115FromBytes(buffer);
}

function p115Xor(src, key) {
  const buffer = new Uint8Array(src.length);
  const i = src.length & 0b11;
  if (i)
    buffer.set(p115BytesXor(src.subarray(0, i), key.subarray(0, i)));
  for (const [j, k] of p115AccStep(i, src.length, key.length))
    buffer.set(p115BytesXor(src.subarray(j, k), key), j);
  return buffer;
}

function p115Pow(base, exponent, modulus) {
  if (modulus === 1n)
    return 0n;
  let result = 1n;
  base %= modulus;
  while (exponent) {
    if (exponent & 1n)
      result = (result * base) % modulus;
    exponent = exponent >> 1n;
    base = (base * base) % modulus;
  }
  return result;
}

function p115Encrypt(data) {
  if (typeof data === "string" || data instanceof String)
    data = p115Utf8Encode(data);
  const xorText = new Uint8Array(16 + data.length);
  xorText.set(p115Xor(
    p115Xor(data, new Uint8Array([0x8d, 0xa5, 0xa5, 0x8d])).reverse(),
    new Uint8Array([0x78, 0x06, 0xad, 0x4c, 0x33, 0x86, 0x5d, 0x18, 0x4c, 0x01, 0x3f, 0x46])
  ), 16);
  const cipherData = new Uint8Array(Math.ceil(xorText.length / 117) * 128);
  let start = 0;
  for (const [l, r] of p115AccStep(0, xorText.length, 117))
    cipherData.set(p115ToBytes(p115Pow(p115PadPkcs1V1_5(xorText.subarray(l, r)), p115RSA_n, p115RSA_e), 128), start, start += 128);
  return p115Base64Encode(cipherData);
}

function p115Decrypt(cipherData) {
  const cipher_data = p115Base64Decode(cipherData);
  let data = [];
  for (const [l, r] of p115AccStep(0, cipher_data.length, 128)) {
    const p = p115Pow(p115FromBytes(cipher_data.subarray(l, r)), p115RSA_n, p115RSA_e);
    const b = p115ToBytes(p);
    data.push(...b.subarray(b.indexOf(0) + 1));
  }
  data = new Uint8Array(data);
  const keyL = p115GenKey(data.subarray(0, 16), 12);
  const tmp = p115Xor(data.subarray(16), keyL).reverse();
  return p115Utf8Decode(p115Xor(tmp, new Uint8Array([0x8d, 0xa5, 0xa5, 0x8d])));
}


// 搜索结果标题包含年份、清晰度、更新状态等；仅用于匹配，不修改展示原文。
function normalizeQuanpanTitle(value) {
  let title=String(value||"").trim();
  title=title.replace(/^(?:名称|片名)\s*[:：]\s*/,"");
  // 有明确年份时，只取年份之前的片名，兼容 (2026)、（2026）及独立年份。
  title=title.replace(/\s*[（(]\s*(?:19|20)\d{2}\s*[）)][\s\S]*$/,"");
  title=title.replace(/\s+(?:19|20)\d{2}(?=\s|$)[\s\S]*$/,"");
  // 无年份时，删除明确的资源状态；保留片名本身中的数字和括号。
  title=title.replace(/\s*(?:更新至|更至|更新到|全\s*\d+\s*[集期]|完结|已完结)[\s\S]*$/,"");
  title=title.replace(/\s+(?:4K|8K|1080[Pp]|2160[Pp]|720[Pp]|HDR|杜比|蓝光)(?=\s|$)[\s\S]*$/i,"");
  title=title.replace(/\s*\[[^\]]*\]\s*$/,"");
  title=title.replace(/\s*(?:第\s*[一二三四五六七八九十百\d]+\s*季|season\s*\d+)\s*$/i,"");
  return title.replace(/[\s·:：._\-]/g,"").toLowerCase();
}

const rexMemoryCache=new Map(),rexPending=new Map();
let rexCacheGeneration=0;
function rexClone(value){return JSON.parse(JSON.stringify(value));}
async function rexCached(key,ttl,loader,accept) {
  const hash=baiduSha1(key),storageKey="catpaw.wanpan.pan.catalog."+hash;
  let entry=rexMemoryCache.get(hash);
  if(!entry){try{entry=JSON.parse(safeStorageGet(storageKey)||"null");}catch(_){}}
  if(entry&&entry.expires>Date.now())return rexClone(entry.value);
  if(rexPending.has(hash))return rexClone(await rexPending.get(hash));
  const generation=rexCacheGeneration;
  const pending=(async()=>{
    const value=await loader();
    if(generation===rexCacheGeneration&&accept(value)){
      const entry={expires:Date.now()+ttl,value:rexClone(value)};
      rexMemoryCache.set(hash,entry);
      while(rexMemoryCache.size>32)rexMemoryCache.delete(rexMemoryCache.keys().next().value);
      let keys=[];try{keys=JSON.parse(safeStorageGet("catpaw.wanpan.pan.catalog.keys")||"[]");}catch(_){}
      keys=keys.filter(k=>k!==hash);keys.push(hash);
      while(keys.length>16)safeStorageSet("catpaw.wanpan.pan.catalog."+keys.shift(),"");
      safeStorageSet(storageKey,JSON.stringify(entry));safeStorageSet("catpaw.wanpan.pan.catalog.keys",JSON.stringify(keys));
    }
    return value;
  })();rexPending.set(hash,pending);
  try{return rexClone(await pending);}finally{if(rexPending.get(hash)===pending)rexPending.delete(hash);}
}
async function httpText(url,options) {
  rexAssertWithinUsagePeriod();
  return rexCached("page:"+url,120000,()=>httpTextFresh(url,options),html=>typeof html==="string"&&html.length>1000&&!/页面不存在|>404</.test(html));
}
function qpShareCatalogKey(share){
  const cookie=share.provider==="baidu"?safeStorageGet("catpaw.wanpan.pan.baidu.cookie"):
    share.provider==="115"?safeStorageGet("catpaw.wanpan.pan.115.cookie"):share.provider==="quark"?ensureCookie():"";
  return [share.provider==="quark"?"share-video-v3":"share-package-v2",share.provider,share.shareId,share.passcode||"",baiduSha1(String(cookie||""))].join(":");
}
function qpInvalidateShareCatalog(share){
  const hash=baiduSha1(qpShareCatalogKey(share));rexMemoryCache.delete(hash);safeStorageSet("catpaw.wanpan.pan.catalog."+hash,"");
}
async function rexShareCatalog(share) {
  const key=qpShareCatalogKey(share);
  return rexCached(key,180000,()=>{
    qpOperation?.catalogReads?.add(key);
    return share.provider==="123"?getPan123Videos(share):share.provider==="uc"?getUcVideos(share):share.provider==="115"?get115Videos(share):share.provider==="baidu"?getBaiduVideos(share):getVideosFromShareLink(share.url,share.passcode);
  },result=>!!(result&&result.list&&result.list.length));
}
async function clearRexCatalogCache() {
  rexCacheGeneration++;rexMemoryCache.clear();rexPending.clear();
  qpClearSeriesIndexes();
  let keys=[];try{keys=JSON.parse(safeStorageGet("catpaw.wanpan.pan.catalog.keys")||"[]");}catch(_){}
  keys.forEach(key=>safeStorageSet("catpaw.wanpan.pan.catalog."+key,""));safeStorageSet("catpaw.wanpan.pan.catalog.keys","[]");
  return [{id:"tg-cache-cleared",type:"url",title:"目录缓存已清除",description:"重新打开详情即可获取最新集数。"}];
}

function quanpanProviderEnabled(provider) {
  if(!cpDriveEnabled(provider))return false; return ["quark","baidu","uc","115","123"].includes(provider); }


const PAN123_HEADERS={
  "User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36",
  platform:"android","app-version":"3",Referer:"https://www.123pan.cn/",Origin:"https://www.123pan.cn"
};
function pan123RawUrl(url) {
  return String(url||"").replace("_24_24","")
    .replace("&cache_type=1&w=24&h=24&trade_key=123pan-thumbnail&type=video","")
    .replace("?cache_type=1&w=24&h=24&trade_key=123pan-thumbnail&type=video","");
}
function pan123RedirectUrl(location,base) {
  if(/^https?:\/\//i.test(location))return location;
  const match=base.match(/^(https?:)\/\/([^/]+)([^?#]*)/);if(!match)throw new Error("123重定向地址无效");
  if(location.startsWith("//"))return match[1]+location;
  if(location.startsWith("?"))return match[1]+"//"+match[2]+(match[3]||"/")+location;
  const path=location.startsWith("/")?location:(match[3]||"/").replace(/[^/]*$/,"")+location;
  return match[1]+"//"+match[2]+path;
}
async function getPan123Resource(info) {
  const profile = cpActiveProfile || cpProfile;
  cp123Guard(profile);
  let video = info.videoInfo || {};
  if (video.etag == null || video.s3KeyFlag == null) {
    const fresh = await getPan123Videos(
      { shareId: video.shareId, passcode: video.passcode },
      video.parentId != null ? video : null,
    );
    video = fresh.list.find((item) => String(item.fid) === String(video.fid));
  }
  cp123Guard(profile);
  if (!video) throw cpError("FILE_NOT_FOUND");
  if (video.etag == null || video.s3KeyFlag == null)
    throw cpError("UPSTREAM_ERROR");
  const response = await cp123Request(
    "POST",
    "https://www.123684.com/b/api/share/download/info",
    {
      ShareKey: video.shareId,
      FileID: String(video.fid),
      S3KeyFlag: video.s3KeyFlag,
      Size: Number(video.size || 0),
      Etag: video.etag,
    },
    true,
  );
  const json =
    typeof response.data === "string"
      ? JSON.parse(response.data)
      : response.data;
  const url = cp123DownloadUrl(
    json.data?.DownloadURL || json.data?.DownloadUrl,
  );
  const headers = {
    "User-Agent": CP123_WEB_UA,
    Referer: "https://www.123684.com/",
  };
  return [
    {
      name: "123",
      description: "原画",
      url,
      headers,
      customHeaders: Object.assign({}, headers),
    },
  ];
}



function rexAssertWithinUsagePeriod(){}

function tgChannelIdentity(source) {
  return source.channelUsername ? String(source.channelUsername).replace(/^@/,"").trim().toLowerCase() : String(source.channelDisplayName||"").trim();
}
function tgSourceIdentity(source) {
  const video=source.videoInfo||{};
  return JSON.stringify([tgChannelIdentity(source),source.provider||"quark",String(video.shareId||""),String(video.fid||video.file_name||"")]);
}

// 夸克在API响应中轮换__puus；播放地址必须使用更新后的登录Cookie。
function syncQuarkPlaybackCookie(url,response) {
  if(!/^https:\/\/drive(?:-[a-z]+)?\.quark\.cn\//i.test(String(url||"")))return;
  const headers=response&&response.headers||{};
  const key=Object.keys(headers).find(name=>name.toLowerCase()==="set-cookie");
  if(!key)return;
  const lines=Array.isArray(headers[key])?headers[key].join(";"):String(headers[key]||"");
  const match=lines.match(/(?:^|[;,]\s*)__puus=([^;,\s]+)/);
  if(!match)return;
  const cookie=ensureCookie();if(!cookie)return;
  const old=cookie.match(/(?:^|;)\s*__puus=([^;]+)/);if(old&&old[1]===match[1])return;
  CURRENT_COOKIE=cookie.split(";").map(part=>part.trim()).filter(part=>part&&!/^__puus\s*=/.test(part)).concat("__puus="+match[1]).join("; ");
  safeStorageSet(STORAGE_COOKIE_KEY,CURRENT_COOKIE);
}

WidgetMetadata.globalParams=WidgetMetadata.globalParams.concat([{"name": "credentialSource", "title": "网盘账号来源", "type": "enumeration", "value": "shared", "enumOptions": [{"title": "默认共用（本模块非空 Cookie 优先）", "value": "shared"}, {"title": "仅本模块", "value": "local"}]}, {"name": "subtitles", "title": "同版本外挂字幕", "type": "enumeration", "value": "auto", "enumOptions": [{"title": "自动（最多 3 条）", "value": "auto"}, {"title": "关闭", "value": "off"}]}]);
// Visible wording follows the earlier secondary-development edition; parameter identities stay native.
WidgetMetadata.globalParams.forEach(function(param){
 const titles={"quarkCookie": "夸克 Cookie（非空优先，留空继承共用）", "baiduCookie": "百度 Cookie（非空优先，留空继承共用）", "cookie115": "115 Cookie（非空优先，留空继承共用）", "woniuCookie": "蜗牛站点 Cookie", "channels": "TG 频道用户名（逗号分隔）", "resultCount": "每个频道搜索结果数", "showPictures": "显示搜索封面"};
 if(titles[param.name])param.title=titles[param.name];
 if(WidgetMetadata.id==="catpaw.upstream-enhanced.tgsou"&&param.name==="site")param.title="TG 搜索接口地址（必填）";
 if(param.name==="resultCount")param.enumOptions.forEach(function(option){option.title=option.value+" 条";});
 if(["quarkCookie","baiduCookie","cookie115"].includes(param.name))(param.placeholders||[]).forEach(function(item){item.title=item.title.replace(/垮/g,"夸克").replace(/佰/g,"百度").replace(/伍/g,"115");});
});

// 原版内增强：完整代码保留在本模块。未替换原版搜索、目录和整剧缓存实现。
const CP_PREFIX="enhanced:"+WidgetMetadata.id+":";
const CP_COOKIE_ROOT=STORAGE_COOKIE_KEY.replace(/quark\.cookie$/,""),CP_FIELDS=["quarkCookie", "baiduCookie", "cookie115", "guangyaAuth", "pan123Auth"];
const cpNativeBind=bindForwardParams,cpNativeFormat=formatPlaybackResource,cpNativeResolve=resolvePlaySource;
const cpNativeJson=httpJson,cpNativeEpisode=episodeIdentity;
// Shared cookie validation and response decoding for settings and playback.
function cpQuarkSessionCookie(entry){
 return entry&&typeof entry.cookie==='string'&&entry.cookie.trim()&&!/[\x00-\x1f\x7f]/.test(entry.cookie)?entry.cookie:'';
}
function cpQuarkResponseCookie(previous,response){
 const headers=response?.headers||{},key=Object.keys(headers).find(k=>k.toLowerCase()==='set-cookie');
 const lines=key?(Array.isArray(headers[key])?headers[key].join(';'):String(headers[key]||'')):'';
 const match=lines.match(/(?:^|[;,]\s*)__puus=([^;,\s]+)/);if(!match)return '';
 const cookie=previous.split(';').map(s=>s.trim()).filter(s=>s&&!/^__puus\s*=/.test(s)).concat('__puus='+match[1]).join('; ');
 return cpQuarkSessionCookie({cookie});
}
// Derived cookies belong to the configured Quark account, independently of
// the other drive credentials and of the resource module that rotated them.
function cpQuarkReadSession(configured,profile){
 if(!configured)return null;
 const key='quark:'+baiduSha1(configured);let entry,readable=false;
 try{if(typeof Widget.sharedCache?.get==='function'){entry=JSON.parse(Widget.sharedCache.get('catpaw.drive-auth.v1',key)||'null');readable=true;}}catch(_){}
 const local=cpRead('quark-session:'+key),sharedCookie=cpQuarkSessionCookie(entry),localCookie=cpQuarkSessionCookie(local);
 // Retry an unacknowledged write only while the shared session still agrees
 // with its predecessor. A different shared cookie belongs to a newer writer.
 if(localCookie&&local.pending&&(!sharedCookie||sharedCookie===local.previous||sharedCookie===localCookie)){
  if(readable)cpQuarkSaveSession(configured,localCookie,local.previous);return local;
 }
 if(sharedCookie&&localCookie&&local.pending)cpWrite('quark-session:'+key,{cookie:sharedCookie});
 if(cpQuarkSessionCookie(entry))return entry;
 entry=local;
 if(cpQuarkSessionCookie(entry))return entry;
 // Adopt the old local session only for its exact original account profile.
 entry=cpRead('session:'+profile);
 if(!cpQuarkSessionCookie(entry))return null;
 cpQuarkSaveSession(configured,entry.cookie);return entry;
}
function cpQuarkSaveSession(configured,cookie,previous=configured){
 if(!configured||!cpQuarkSessionCookie({cookie}))return;
 const key='quark:'+baiduSha1(configured),entry={cookie};
 const local=cpRead('quark-session:'+key);
 if(local&&local.pending&&cpQuarkSessionCookie(local)===previous)previous=local.previous;
 cpWrite('quark-session:'+key,{cookie,previous,pending:true});
 try{
  if(typeof Widget.sharedCache?.get==='function'&&typeof Widget.sharedCache?.set==='function'){
   const current=cpQuarkSessionCookie(JSON.parse(Widget.sharedCache.get('catpaw.drive-auth.v1',key)||'null'));
   if(current&&current!==previous&&current!==cookie)return;
   Widget.sharedCache.set('catpaw.drive-auth.v1',key,JSON.stringify(entry));
   cpWrite('quark-session:'+key,entry);
  }
 }catch(_){}
}
function cpQuarkAcceptResponse(url,response,profile,previous,check=()=>cpCheck(profile)){
 if(!/^https:\/\/drive(?:-[a-z]+)?\.quark\.cn\//i.test(String(url||'')))return;
 check();
 const configured=cpAccounts()[0];if(!configured||!previous)return;
 const shared=cpQuarkSessionCookie(cpQuarkReadSession(configured,profile)),local=ensureCookie();
 // A response dispatched with an older cookie cannot replace a rotation that
 // another request or module has already committed, even without Set-Cookie.
 const winner=shared&&shared!==previous?shared:local!==previous?local:'';
 if(winner){CURRENT_COOKIE=winner;safeStorageSet(STORAGE_COOKIE_KEY,winner);return;}
 const cookie=cpQuarkResponseCookie(previous,response);if(!cookie||cookie===previous)return;
 CURRENT_COOKIE=cookie;safeStorageSet(STORAGE_COOKIE_KEY,cookie);cpQuarkSaveSession(configured,cookie,previous);
}

let cpSaveNative=saveShareFile;
let cpNativeFind=findEpisodeResource,cpProfile="",cpActiveProfile="",cpDeadline=Infinity,cpSignal=null;
const cpFlights=new Map(),cpBlockedProviders=new Set();
function cpRead(key){try{if(key.startsWith("transfer:")&&Widget.sharedCache){const raw=Widget.sharedCache.get("catpaw.upstream-enhanced.transfers.v1",key);if(raw){const v=JSON.parse(raw);if(v===null||["succeeded","known","uncertain","failed","preparing"].includes(v.state))return v;}}return JSON.parse(safeStorageGet(CP_PREFIX+key)||"null");}catch(_){return null;}}
function cpWrite(key,value){const raw=JSON.stringify(value);safeStorageSet(CP_PREFIX+key,raw);if(key.startsWith("transfer:")){try{if(Widget.sharedCache)Widget.sharedCache.set("catpaw.upstream-enhanced.transfers.v1",key,raw);}catch(_){}}}
function cpSetting(key,fallback){if(key==="indexTimeoutSeconds"){const value=cpShared().indexTimeoutSeconds;return typeof value==="string"&&/^(?:[5-9]|[12]\d|30)$/.test(value)?value:"10";}if(key==="maxShareCandidates"){const value=cpShared().maxShareCandidates;return ["1","2","3","5"].includes(value)?value:"2";}if(key==="quality"){const quality=cpShared().quarkQuality;return ["auto","origin","transcode"].includes(quality)?quality:"auto";}const value=cpRead("setting:"+key);return value==null?fallback:value;}
function cpError(code){const e=new Error({ACCOUNT_CHANGED:"账号已更换，请重新加载",ABORTED:"操作已取消",OPERATION_TIMEOUT:"请求超时",AUTH_FAILED:"网盘登录失效",RATE_LIMITED:"网盘请求受限",ORIGIN_ACCESS_DENIED:"原画受网盘权限或大小限制",QUALITY_UNAVAILABLE:"所选画质不可用",FILE_NOT_FOUND:"所选文件不存在，请刷新详情",TRANSFER_UNCERTAIN:"转存回执未确认，请检查网盘后重试",SHARE_EXPIRED:"分享已失效或过期",UPSTREAM_ERROR:"网盘请求失败"}[code]||"资源请求失败");e.code=code;return e;}
function cpShared(){try{const raw=Widget.sharedCache&&Widget.sharedCache.get("catpaw.drive-accounts.v1","credentials");if(typeof raw!=="string")return {};const v=JSON.parse(raw);return v.schemaVersion===1&&Number.isSafeInteger(v.revision)&&v.revision>0&&CP_FIELDS.every((k,i)=>(i>=3&&v[k]===undefined)||typeof v[k]==="string"&&!/[\x00-\x1f\x7f]/.test(v[k]))?Object.assign({pan123Auth:"", guangyaAuth:""},Object.fromEntries([...CP_FIELDS,"schemaVersion","revision","quarkQuality","resourceCategory","maxShareCandidates","indexTimeoutSeconds","candidateFailureFallback","driveQuarkEnabled","driveBaiduEnabled","driveUcEnabled","drive115Enabled","drive123Enabled","driveGuangyaEnabled","driveYidongEnabled"].filter(key=>Object.prototype.hasOwnProperty.call(v,key)).map(key=>[key,v[key]]))):{};}catch(_){return {};}}
function cpAccounts(){
 const shared=cpSetting("credentialSource","shared")==="local"?{}:cpShared();
 const accounts=CP_FIELDS.map(k=>String(cpRead("local:"+k)||shared[k]||"").trim());accounts.splice(3,0,"");accounts.splice(5,0,"");return accounts;
}
function cpCheck(profile){if(cpSignal&&cpSignal.aborted)throw cpError("ABORTED");if(profile&&profile!==baiduSha1(JSON.stringify(cpAccounts())))throw cpError("ACCOUNT_CHANGED");if(Date.now()>=cpDeadline)throw cpError("OPERATION_TIMEOUT");}
bindForwardParams=function(params={}){
 params=cp123CredentialParams(params,cpRead('local:pan123Auth'));
 params=cpGuangyaCredentialParams(params,cpRead('local:guangyaAuth')||'');
 cpPlaybackInitializeAccounts();
 for(const key of ["credentialSource","subtitles"]){if(Object.prototype.hasOwnProperty.call(params,key))cpWrite("setting:"+key,String(params[key]));}
 
 for(const key of CP_FIELDS)if(Object.prototype.hasOwnProperty.call(params,key)){if(typeof params[key]!=="string"||/[\x00-\x1f\x7f]/.test(params[key]))throw cpError("AUTH_FAILED");cpWrite("local:"+key,params[key].trim());}
 const accounts=cpAccounts(),profile=baiduSha1(JSON.stringify(accounts));
 const session=cpQuarkReadSession(accounts[0],profile),quark=session&&session.cookie||accounts[0];
 cpProfile=profile;
 const result=cpNativeBind(Object.assign({},params,{quarkCookie:quark,baiduCookie:accounts[1],cookie115:accounts[2]}));
 // 登录配置身份保持稳定；__puus轮换只更新会话，不使原版整剧缓存失效。
 safeStorageSet(STORAGE_COOKIE_KEY.replace(/cookie$/,"configHash"),baiduSha1(normalizeCookie(accounts[0])));return result;
};

// Shared switches apply independently of the module's credential source.
function cpDriveEnabled(provider){
 const fields={quark:"driveQuarkEnabled", baidu:"driveBaiduEnabled", uc:"driveUcEnabled", "115":"drive115Enabled", "123":"drive123Enabled", guangya:"driveGuangyaEnabled", yidong:"driveYidongEnabled"};
 if(!Object.prototype.hasOwnProperty.call(fields,provider))return false;
 const value=cpShared()[fields[provider]];
 return ["guangya", "yidong"].includes(provider)?value==="enabled":value!=="disabled";
}
function cpSize(value){const n=Number(value);return n>0?(n>=1073741824?(n/1073741824).toFixed(2)+" GB":(n/1048576).toFixed(1)+" MB"):"";}
// Filename hints describe labels supplied by the publisher, never a probed
// stream or a list of real cpMedia_audio tracks. Contradictory cpMedia_scalar labels are unknown.
const cpMedia_boundary = pattern => new RegExp(`(?:^|[^\\p{L}\\p{N}])(?:${pattern})(?=$|[^\\p{L}\\p{N}])`, 'iu');
const cpMedia_video = [ ['H.264', 'h[ ._-]?264|x264|avc'], ['H.265', 'h[ ._-]?265|x265|hevc'], ['AV1','av1'], ['VP9','vp9'] ];
const cpMedia_range = [['SDR','sdr'], ['HDR10+', 'hdr10\\+'], ['HDR10','hdr10(?!\\+)'], ['Dolby Vision','dolby[ ._-]?vision|dovi|dv']];
const cpMedia_audio = [['AAC','aac'], ['AC3','(?<!e[ ._-])ac[ ._-]?3'], ['EAC3','e[ ._-]?ac[ ._-]?3|ddp|dd\\+'], ['TrueHD','true[ ._-]?hd'], ['DTS-HD','dts[ ._-]?hd(?:[ ._-]?ma)?'], ['DTS','dts(?![ ._-]?hd)']];
const cpMedia_depths = [[8,'8[ ._-]?bit'], [10,'10[ ._-]?bit'], [12,'12[ ._-]?bit']];
const cpMedia_channels = [['7.1.4','7\\.1\\.4'], ['5.1.2','5\\.1\\.2'], ['2.0','2\\.0|2[ ._-]?ch'], ['5.1','5\\.1|6[ ._-]?ch'], ['7.1','7\\.1|8[ ._-]?ch'], ['1.0','1\\.0|mono|1[ ._-]?ch']].map(([value, pattern]) => [value, `(?<!\\d\\.)(?:${pattern})(?!\\.\\d)`]);
const cpMedia_languages = [['zh','国语|国語|普通话|普通話|mandarin|zh|zho|chi'], ['en','英语|英語|英文|english|eng|en'], ['yue','粤语|粵語|cantonese|yue'], ['ja','日语|日語|日文|japanese|jpn|ja'], ['ko','韩语|韓語|korean|kor|ko'], ['fr','法语|法語|french|fra|fre'], ['de','德语|德語|german|deu|ger'], ['es','西班牙语|spanish|spa']];
// Release names commonly attach a depth or channel count to a codec token.
// Split only known complete combinations, never arbitrary numeric suffixes.
function cpMedia_releaseText(value) {
  return value.replace(/(^|[^\p{L}\p{N}])(hevc|avc|h[ ._-]?26[45]|x26[45])(?=(?:8|10|12)[ ._-]?bit(?:$|[^\p{L}\p{N}]))/giu, '$1$2 ')
    .replace(/(^|[^\p{L}\p{N}])(ddp|dd\+|aac|e[ ._-]?ac[ ._-]?3|ac[ ._-]?3|true[ ._-]?hd|dts[ ._-]?hd|dts)(?=(?:2\.0|5\.1|7\.1)(?:$|[^\p{L}\p{N}]))/giu, '$1$2 ');
}
function cpMedia_scalar(text, definitions) {
  const values = definitions.filter(([,pattern]) => cpMedia_boundary(pattern).test(text)).map(([value]) => value);
  return values.length === 1 ? values[0] : null;
}
function cpMediaInfo(filename) {
  const text = cpMedia_releaseText(typeof filename === 'string' ? filename : '');
  return {
    videoCodec: cpMedia_scalar(text, cpMedia_video), dynamicRange: cpMedia_scalar(text, cpMedia_range), bitDepth: cpMedia_scalar(text, cpMedia_depths),
    audioCodec: cpMedia_scalar(text, cpMedia_audio), audioChannels: cpMedia_scalar(text, cpMedia_channels), atmos: cpMedia_boundary('atmos').test(text),
    languageHints: cpMedia_languages.filter(([,pattern]) => cpMedia_boundary(pattern).test(text)).map(([value]) => value),
  };
}
function cpResolutionInfo(value) {
  const found = new Set(), aliases = { '8k':'4320p', '4k':'2160p', uhd:'2160p', '2k':'1440p' };
  // Underscores and Chinese titles commonly touch resolution labels. Require
  // ASCII token boundaries so 18K and 8Kbps cannot become resolution hints.
  const pattern = /(?:^|[^a-z0-9])((?:4320|2160|1440|1080|720|576|540|480|360)[pi]|[248]k|uhd|\d{3,5}\s*[x×]\s*(?:4320|2160|1440|1080|720|576|540|480|360))(?=$|[^a-z0-9])/gi;
  for (const match of String(value || '').matchAll(pattern)) {
    const label = match[1].toLowerCase();
    found.add(aliases[label] || (/[x×]/.test(label) ? label.split(/[x×]/)[1].trim()+'p' : label.replace(/i$/, 'p')));
  }
  return {present:found.size>0, value:found.size===1?[...found][0]:null};
}
function cpOriginResolution(resource, video) {
  // These are original video dimensions. video_max_resolution is a service's
  // transcode ceiling and must never describe the original file.
  const w = Number(video.video_width), h = Number(video.video_height);
  if (Number.isSafeInteger(w) && Number.isSafeInteger(h) && w > 0 && h > 0 && w <= 32768 && h <= 32768) {
    const wide=Math.max(w,h), short=Math.min(w,h);
    // Use both axes for cropped widescreen releases and rotated videos.
    for (const [height,width] of [[4320,7680],[2160,3840],[1440,2560],[1080,1920],[720,1280],[576,1024],[540,960],[480,854],[360,640]]) {
      if (wide>=width || short>=height) return height+'p';
    }
  }
  for (const value of [resource.resolution, video.file_name, resource.description]) {
    const hint=cpResolutionInfo(value);
    if (hint.present) return hint.value;
  }
  return null;
}
function cpMedia(name,resolution=cpResolutionInfo(name).value){const info=cpMediaInfo(name),labels=[resolution,info.videoCodec,info.dynamicRange,info.bitDepth?info.bitDepth+"bit":null,info.audioCodec,info.audioChannels,info.atmos?"Atmos":null,info.languageHints.length?"语言标签: "+info.languageHints.join("/"):null].filter(Boolean);return labels;}
// Quanpan discovers shares in JSON. Slots belong to native catalog requests,
// never the lifetime of a recursive share or a whole provider.
const qpCatalogWaiting=[],qpCatalogRunning=new Map();let qpCatalogActive=0;
function qpPumpCatalog(){
 for(let i=0;i<qpCatalogWaiting.length&&qpCatalogActive<4;){
  const job=qpCatalogWaiting[i],count=qpCatalogRunning.get(job.provider)||0;
  if(count>=2){i++;continue;}
  qpCatalogWaiting.splice(i,1);qpCatalogActive++;qpCatalogRunning.set(job.provider,count+1);
  Promise.resolve().then(()=>{cpCheck(job.profile);return job.work();}).then(v=>{cpCheck(job.profile);return v;})
   .then(job.resolve,job.reject).finally(()=>{qpCatalogActive--;const left=(qpCatalogRunning.get(job.provider)||1)-1;if(left)qpCatalogRunning.set(job.provider,left);else qpCatalogRunning.delete(job.provider);qpPumpCatalog();});
 }
}
function cpQueueCatalogRead(provider,work){
 const profile=cpActiveProfile||cpProfile;
 return new Promise((resolve,reject)=>{qpCatalogWaiting.push({provider,profile,work,resolve,reject});qpPumpCatalog();});
}
function cpQueueCatalogShare(provider,work){const profile=cpActiveProfile||cpProfile;return Promise.resolve().then(()=>{cpCheck(profile);return work();}).then(v=>{cpCheck(profile);return v;});}
function cpPrimeCatalogs(shares,read){return new Map(shares.map(share=>[share,cpQueueCatalogShare(share.provider||'quark',()=>read(share)).then(value=>({ok:true,value}),error=>({ok:false,error}))]));}
function cpCatalogTotal(data,json){
 for(const value of [data?.total,data?._total,data?.total_count,data?.metadata?._total,json?.metadata?._total])if(value!=null&&value!==''&&Number.isFinite(Number(value))&&Number(value)>=0)return Number(value);
 return null;
}
function cpCatalogPageEnd(items,total,received,seen,key,scanned){
 if(!items.length){if(total!==null&&(scanned??seen.size)<total)throw cpError('UPSTREAM_ERROR');return true;}
 let added=0;for(const item of items){const id=String(key(item));if(!seen.has(id)){seen.add(id);added++;}}
 if(!added)throw cpError('UPSTREAM_ERROR');
 return total!==null&&(scanned??seen.size)>=total;
}
async function qpCatalogPages(provider,read,size,key,readSchedulesRequests=false,onPage,readToken){
 const rows=[],seen=new Set();let next=0,scanned=0,hasNativeCount=false;
 const pending=new Map();let parallelTotal=null,lastPage=0,scheduled=1,pageFailure;
 const request=(page,cursor)=>Promise.resolve().then(()=>{const run=()=>{if(pageFailure)throw pageFailure;return read(page,cursor);};return readSchedulesRequests?run():cpTargetQueue(readToken,provider,run);}).then(value=>({value}),error=>{pageFailure=pageFailure||error;return {error};});
 try{for(let page=1;;page++){
  const outcome=await (pending.get(page)||request(page,next));pending.delete(page);
  if(pageFailure)throw pageFailure;const value=outcome.value;
  if(!value||!Array.isArray(value.items))throw cpError('UPSTREAM_ERROR');
  const total=value.total==null?null:Number(value.total);
  if(total!==null&&(!Number.isFinite(total)||total<0))throw cpError('UPSTREAM_ERROR');
  // UC may filter rows after pagination: 98 visible items can consume 100 slots.
  const count=value.count==null?value.items.length:Number(value.count);
  if(!Number.isInteger(count)||count<value.items.length)throw cpError('UPSTREAM_ERROR');
  if(parallelTotal!==null&&(total!==parallelTotal||count!==Math.min(size,parallelTotal-(page-1)*size)))throw cpError('UPSTREAM_ERROR');
  hasNativeCount=hasNativeCount||value.count!=null;scanned+=count;
  const consumed=hasNativeCount?scanned:undefined;
  const filteredEmpty=!value.items.length&&value.count!=null&&count>0;
  const end=filteredEmpty?total!==null&&scanned>=total:cpCatalogPageEnd(value.items,total,rows.length+value.items.length,seen,key,consumed);
  rows.push(...value.items);if(onPage)onPage(value.items);
  if(parallelTotal!==null&&page===lastPage&&!end)throw cpError('UPSTREAM_ERROR');
  if(end)break;
  if(String(value.next)==='-1'){if(total!==null&&(consumed??seen.size)<total)throw cpError('UPSTREAM_ERROR');break;}
  if(total===null&&value.next==null&&count<size)break;
  next=value.next??0;
  // Only these providers expose independent fixed-size numbered pages. Short
  // first pages retain the serial path because their page geometry is unknown.
  if(page===1&&(provider==='quark'||provider==='uc')&&value.next==null&&Number.isInteger(total)&&total>size&&count===size){parallelTotal=total;lastPage=Math.ceil(total/size);}
  if(parallelTotal!==null)while(pending.size<2&&scheduled<lastPage){scheduled++;pending.set(scheduled,request(scheduled,0));}
 }}catch(error){pageFailure=pageFailure||error;throw error;}finally{await Promise.all(pending.values());}
 return rows;
}
// Discover folders after each validated page so later parent pages do not idle
// the existing second worker. Keep full-catalog completion before flattening.
// Folder completion can be out of order. Flatten the recorded tree in original
// breadth-first order only after every started read has settled.
async function qpCatalogTree(root,read,child,onItem){
 const nodes=new Map(),queue=[];let active=0,failure;
 return await new Promise((resolve,reject)=>{
  function discover(id){const key=String(id);if(nodes.has(key))return;const node={id,items:[]};nodes.set(key,node);queue.push(node);pump();}
  function finish(){
   if(active||queue.length&&!failure)return;
   if(failure){reject(failure);return;}
   const result=[],pending=[root],visited=new Set();
   for(let i=0;i<pending.length;i++){
    const parent=pending[i],key=String(parent);if(visited.has(key))continue;visited.add(key);
    for(const item of nodes.get(key).items){const id=child(item);if(id!==undefined&&id!==null)pending.push(id);result.push({item,parent});}
   }
   resolve(result);
  }
  function pump(){
   while(!failure&&active<2&&queue.length){const node=queue.shift();active++;
    Promise.resolve().then(()=>{
     let emitted=false;
     const append=items=>{if(failure)throw failure;emitted=true;for(const item of items){node.items.push(item);const id=child(item);if(id!==undefined&&id!==null)discover(id);else if(onItem)onItem(item,node.id);}};
     return Promise.resolve(read(node.id,append)).then(items=>{if(!emitted)append(items);});
    })
     .catch(error=>{failure=failure||error;queue.length=0;}).finally(()=>{active--;pump();finish();});
   }
  }
  discover(root);
 });
}
function qpCatalogResult(entries,key,folder,video,convert){
 const seen=new Set(),list=[];let packageSizeBytes=0;
 for(const {item,parent} of entries){if(folder(item))continue;const id=String(key(item));if(seen.has(id))continue;seen.add(id);
  packageSizeBytes+=qpFileBytes(item.size??item.Size??item.s);if(video(item))list.push(convert(item,parent));
 }
 return {list,packageSizeBytes};
}
async function getShareDetail(shareId,stoken,target,scope){
 const cpTargetToken=undefined;
 const folder=item=>!!item.dir;
 const entries=await cpTargetQpWalk(cpTargetFilter(scope,item=>cpQuarkCandidateVideo(item)),target?.pdir_fid??'0',(parent,emit,cpTargetToken)=>qpCatalogPages('quark',async page=>{
  cpCoveragePage(scope||cpCoverageFor('quark',Object.assign({shareId},target)));
  const json=await httpJson('GET','https://drive-h.quark.cn/1/clouddrive/share/sharepage/detail?'+toQuery({pr:'ucpro',fr:'pc',uc_param_str:'',ver:'2',pwd_id:shareId,stoken,pdir_fid:parent,force:0,_page:page,_size:200,_fetch_total:1,_sort:'file_type:asc,file_name:asc'}),null,quarkHeaders());
  if(!json||(json.status!=null&&Number(json.status)!==200)||(json.code!=null&&Number(json.code)!==0))throw cpError('UPSTREAM_ERROR');
  return {items:json.data?.list,total:cpCatalogTotal(json.data,json),count:json.metadata?._count??json.data?.metadata?._count};
 },200,item=>item.fid,false,emit,cpTargetToken),item=>!target&&folder(item)?item.fid:undefined);
 const result=qpCatalogResult(entries,item=>item.fid,folder,item=>cpQuarkCandidateVideo(item),(item,parent)=>Object.assign({},item,{shareId,stoken,pdir_fid:item.pdir_fid??parent,dir:false,file:true}));
 result.movieName=entries.find(({item})=>folder(item))?.item.file_name||result.list[0]?.file_name||'';return result;
}
async function getUcVideos(share,target){
 const cpTargetToken=undefined;
 const stoken=await getUcToken(share.shareId,share.passcode),folder=item=>!!item.dir;
 const entries=await cpTargetQpWalk(cpTargetFilter(share.cpTargetDirectory,item=>isVideoFile(item)),target?.pdir_fid??'0',(parent,emit,cpTargetToken)=>qpCatalogPages('uc',async page=>{
  cpCoveragePage(share.cpTargetDirectory||cpCoverageFor('uc',share));
  const data=await ucApi('share/sharepage/detail?'+toQuery({pr:'UCBrowser',fr:'wechat',pwd_id:share.shareId,stoken,pdir_fid:parent,force:0,_page:page,_size:100,_fetch_total:1,_sort:'file_type:asc,file_name:asc'}));
  return {items:data?.list,total:cpCatalogTotal(data),count:data?.metadata?._count};
 },100,item=>item.fid,false,emit,cpTargetToken),item=>!target&&folder(item)?item.fid:undefined,(item,parent)=>{if(!folder(item)&&isVideoFile(item)&&(!target||String(item.fid)===String(target.fid)))cpB6EmitFile('uc',share,Object.assign({},item,{shareId:share.shareId,passcode:share.passcode,stoken,pdir_fid:item.pdir_fid??parent}),{root:parent==='0'});});
 return qpCatalogResult(entries,item=>item.fid,folder,item=>isVideoFile(item)&&(!target||String(item.fid)===String(target.fid)),(item,parent)=>Object.assign({},item,{shareId:share.shareId,passcode:share.passcode,stoken,pdir_fid:item.pdir_fid??parent}));
}
async function getBaiduVideos(share){
 const cpTargetToken=undefined;
 let randsk=await baiduVerify(share),headers=baiduHeaders(share,randsk),refreshing=null,rejectedToken=null;const folder=item=>item.isdir!=null?Number(item.isdir)===1:String(item.category)==='6';let {uk,shareid}=cpLocationBaidu(share.cpTargetDirectory);
 const entries=await cpTargetQpWalk(cpTargetFilter(share.cpTargetDirectory,item=>isVideoFile(item)),null,(dir,emit,cpTargetToken)=>qpCatalogPages('baidu',async page=>{
  cpCoveragePage(share.cpTargetDirectory||cpCoverageFor('baidu',share));
  const size=dir===null?20:100,params={app_id:250528,web:1,channel:'chunlei',view_mode:1,showempty:0,page,num:size,order:dir===null?'time':'name',desc:dir===null?1:0};
  if(dir===null)Object.assign(params,{root:1,clienttype:0,shorturl:baiduShortId(share.shareId)});else Object.assign(params,{dir,uk,shareid,is_from_web:true});
  const usedToken=randsk,usedHeaders=headers;let json=await cpTargetQueue(cpTargetToken,'baidu',()=>httpJson('GET','https://pan.baidu.com/share/list?'+toQuery(params),null,usedHeaders));
  if(json&&Number(json.errno)===-9){
   if(!refreshing){rejectedToken=usedToken;refreshing=cpRefreshBaiduVerify(share,usedToken).then(value=>{randsk=value;headers=baiduHeaders(share,value);});}
   if(usedToken===rejectedToken){await refreshing;json=await cpTargetQueue(cpTargetToken,'baidu',()=>httpJson('GET','https://pan.baidu.com/share/list?'+toQuery(params),null,headers));}
  }
  if(json&&Number(json.errno)===-9)cpReadInvalidate("baidu",share.shareId,share.passcode,"verify");
  if(json&&Number(json.errno)===-9)cpLocationDenied(share.cpTargetDirectory);if(!json||Number(json.errno)!==0)throw cpError('UPSTREAM_ERROR');if(dir===null){uk=json.uk||uk;shareid=json.share_id||json.shareid||shareid;}
  return {items:json.list,total:cpCatalogTotal(json)};
 },dir===null?20:100,item=>item.fs_id||item.fsid||item.path,true,emit,cpTargetToken),item=>folder(item)?item.path:undefined,(item,parent)=>{if(!folder(item)&&isVideoFile(item))cpB6EmitFile('baidu',share,{fid:String(item.fs_id||item.fsid||item.path),file_name:item.server_filename,size:item.size,path:item.path,uk,shareid,shareId:share.shareId,passcode:share.passcode},{root:parent===null});});
 return qpCatalogResult(entries,item=>item.fs_id||item.fsid||item.path,folder,isVideoFile,item=>({fid:String(item.fs_id||item.fsid||item.path),file_name:item.server_filename,size:item.size,path:item.path,uk,shareid,shareId:share.shareId,passcode:share.passcode}));
}
async function get115Videos(share){
 const cpTargetToken=undefined;
 const key=item=>String(item.fc)+':'+String(item.fid||item.cid),folder=item=>Number(item.fc)===0;
 const entries=await cpTargetQpWalk(cpTargetFilter(share.cpTargetDirectory,item=>Number(item.fc)===1&&isVideoFile({file_name:item.n})),'',(cid,emit,cpTargetToken)=>{let offset=0;return qpCatalogPages('115',async()=>{
  cpCoveragePage(share.cpTargetDirectory||cpCoverageFor('115',share));
  const json=await httpJson('GET','https://webapi.115.com/share/snap?'+toQuery({share_code:share.shareId,receive_code:share.passcode||'',cid,limit:100,offset}),null,headers115());
  if(!json?.state||!json.data)throw cpError('UPSTREAM_ERROR');const items=json.data.list;offset+=Array.isArray(items)?items.length:0;
  return {items,total:json.data.count??null};
 },100,key,false,emit,cpTargetToken);},item=>folder(item)?item.cid:undefined,(item,cid)=>{if(Number(item.fc)===1&&isVideoFile({file_name:item.n}))cpB6EmitFile('115',share,{fid:String(item.fid),file_name:item.n,size:Number(item.s||0),cid,shareId:share.shareId,passcode:share.passcode||''},{root:cid===''});});
 return qpCatalogResult(entries,key,folder,item=>Number(item.fc)===1&&isVideoFile({file_name:item.n}),(item,cid)=>({fid:String(item.fid),file_name:item.n,size:Number(item.s||0),cid,shareId:share.shareId,passcode:share.passcode||''}));
}
async function getPan123Videos(share,target){
 const cpTargetToken=undefined;
 const folder=item=>Number(item.Type)===1;
 const entries=await cpTargetQpWalk(cpTargetFilter(share.cpTargetDirectory,item=>Number(item.Category)===2),target?.parentId??0,(parent,emit,cpTargetToken)=>qpCatalogPages('123',async(page,next)=>{
  cpCoveragePage(share.cpTargetDirectory||cpCoverageFor('123',share));
  const response=await cp123Get('https://www.123684.com/b/api/share/get?'+toQuery({limit:100,next,orderBy:'file_name',orderDirection:'asc',shareKey:share.shareId,SharePwd:share.passcode||'',ParentFileId:parent,Page:page}),{timeout:10000,headers:PAN123_HEADERS,cp123ReadToken:typeof cpTargetToken==='undefined'?undefined:cpTargetToken});
  const json=typeof response.data==='string'?JSON.parse(response.data):response.data;
  if(Number(response.status||response.statusCode||200)>=400||!json||(json.code!=null&&Number(json.code)!==0))throw cpError('UPSTREAM_ERROR');
  return {items:json.data?.InfoList,total:cpCatalogTotal(json.data,json),next:json.data?.Next};
 },100,item=>item.FileId,false,emit,cpTargetToken),item=>!target&&folder(item)?item.FileId:undefined);
 return qpCatalogResult(entries,item=>item.FileId,folder,item=>Number(item.Category)===2&&(!target||String(item.FileId)===String(target.fid)),(item,parent)=>({fid:String(item.FileId),parentId:parent,file_name:item.FileName,size:Number(item.Size||0),shareId:share.shareId,passcode:share.passcode||'',etag:item.Etag,s3KeyFlag:item.S3KeyFlag,downloadUrl:item.DownloadUrl||item.DownloadURL||''}));
}
// Display classification is independent of account overrides and playback quality.
// An explicit empty value restores the original resolution detection path.
function cpResourceCategory(){
 const value=cpShared().resourceCategory;
 return ["8k","4k","1080p","other", ""].includes(value)?value:"";
}
function cpWithoutResolution(value){
 return String(value||"").replace(/(?<![a-z0-9])(?:\d{3,5}\s*[x×]\s*\d{3,5}|\d{3,5}[pi]|(?:4320|2160|1440|1080|720|576|540|480|360)|[248]k|uhd|fhd)(?=$|[^a-z0-9])/gi,"").replace(/\s+/g," ").trim();
}
formatPlaybackResource=function(resource,source,params){
 const result=cpNativeFormat(resource,source,params),v=source.videoInfo||{};
 const origin=resource.quality==="origin"||(!resource.quality&&/原画|直链/.test(resource.description||""));
 const category=cpResourceCategory(),forced=category!=="";
 const resolution=forced?({"8k":"4320p","4k":"2160p","1080p":"1080p"}[category]||null):origin?cpOriginResolution(resource,v):cpResolutionInfo(resource.resolution).value;
 const facts=origin?cpMedia(v.file_name,resolution):resource.quality==="preview"?(forced&&resolution?["展示分类 "+resolution]:[]):resolution?[resolution]:[];
 const size=cpSize(resource.sizeBytes!=null?resource.sizeBytes:origin?v.size:0);
 const provider={quark:"夸克", baidu:"百度", uc:"UC", "115":"115", "123":"123", guangya:"光鸭", yidong:"移动"}[source.provider||"quark"]||"网盘";
 const quality=resource.quality==="preview"?"预览":origin?"原画":resource.quality==="transcode"||/转码/.test(resource.description||"")?"转码":"";
 const rawTitle=params.seriesName||params.title||(resource.quality==="preview"?"视频":source.title||v.file_name||"视频");
 const title=forced?cpWithoutResolution(rawTitle)||"视频":rawTitle;
 const episode=params.type!=="movie"&&params.episode?" 第"+(params.season||1)+"季 第"+params.episode+"集":"";
 const station=(forced?cpWithoutResolution(WidgetMetadata.title):WidgetMetadata.title).replace(/^猫\s*·\s*/, "");
 result.name=(size?"["+size+"] ":"")+[provider,quality,station].filter(Boolean).join(" · ");
 result.description=[title+episode,...facts,size].filter(Boolean).join(" · ");
 if(forced)result.resolution=resolution;
 if(resource.quality)result.quality=resource.quality;
 if(resource.subtitles)result.subtitles=resource.subtitles;
 return result;
};
function cpTitleKey(value){return String(value||"").replace(/[（(]\s*(?:真彩|臻彩)\s*[）)]|[-－]\s*(?:真彩|臻彩)\s*$/g,"").replace(/\s*[（(](?:19|20)\d{2}[）)]\s*$/,"").replace(/\s*(?:第\s*[一二三四五六七八九十百\d]+\s*季|season\s*\d+)\s*$/i,"").replace(/[\s·:：._\-]/g,"").toLowerCase();}
function cpTitlesEqual(a,b){return cpTitleKey(a)===cpTitleKey(b);}
episodeIdentity=function(name){
 name=cpNormalizeEpisodeLabel(name);
 const original=cpNativeEpisode(name);if(original.episode!=null||/特别篇|番外|预告|花絮|\b(?:OVA|OAD|SP)\b/i.test(name))return original;
 const stem=String(name||"").replace(/\.[a-z0-9]{2,5}$/i,"");
 const explicit=/s(\d{1,2})[ ._-]*e(\d{4})(?!\d)/i.exec(stem);if(explicit)return {key:"s"+Number(explicit[1])+"e"+Number(explicit[2]),season:Number(explicit[1]),episode:Number(explicit[2])};
 const m=/\s-\s*(\d{1,3})(?=\s|\[|$)/.exec(stem)||/\]\[(\d{1,3})\](?=\[|$)/.exec(stem)||/第\s*(\d{1,3})\s*期/.exec(stem);
 if(!m||Number(m[1])<1)return original;const s=/第\s*(\d+)\s*季|\bS(\d+)\b/i.exec(stem),season=s?Number(s[1]||s[2]):1;
 return {key:"s"+season+"e"+Number(m[1]),season,episode:Number(m[1])};
};
// Shared pure relevance rules; provider I/O and discovery policies stay in their adapters.
function cpMovieHostYear(value){return /[（(]\s*((?:19|20)\d{2})\s*[）)]\s*$/.exec(value||'');}
// Rex forwards airDate rather than year. Keep all supplied year evidence in
// agreement, and only strip an unbracketed year when it is that release year.
function cpRequestedYear(params){
 const year=v=>/^(?:19|20)\d{2}$/.test(String(v??""))?Number(v):null;
 const embedded=cpMovieHostYear(params.seriesName||params.title||""),values=[year(params.year),year(params.releaseYear),params.type==="movie"?year(String(params.airDate||"").slice(0,4)):null,embedded?Number(embedded[1]):null].filter(v=>v!==null);
 return {year:values[0]||null,conflict:new Set(values).size>1};
}
function cpMovieName(value,year){
 let name=String(value||"").replace(/^[🎬🎥📺]\s*/u,"").replace(/^(?:名称|片名)\s*[:：]\s*/,"").replace(/[\u200b-\u200f\u202a-\u202e\ufeff]/g,"").replace(/[（(]\s*(?:真彩|臻彩)\s*[）)]/g,"").trim();
 const bracket=cpMovieHostYear(name);if(bracket)return {name:name.slice(0,bracket.index).trim(),year:Number(bracket[1])};
 const suffix=year&&new RegExp("^(.*?)[ ._-]*"+year+"$").exec(name);
 if(suffix&&suffix[1].trim()&&!/^\d+$/.test(suffix[1].trim()))return {name:suffix[1].trim(),year};
 return {name,year:null};
}
function cpMovieCandidate(value,params){
 const requested=cpRequestedYear(params);if(requested.conflict)return false;
 const host=cpMovieName(params.seriesName||params.title||params.name||params.keyword),full=cpMovieName(value),candidate=cpTitlesEqual(host.name,full.name)?full:cpMovieName(value,requested.year);
 return (!requested.year||!candidate.year||requested.year===candidate.year)&&cpTitlesEqual(host.name,candidate.name);
}
function cpMovieCacheIdentity(params){const r=cpRequestedYear(params);return JSON.stringify([3,params.tmdbId||params.tmdbID||"",r.year,r.conflict,params.imdbId||""]);}
function cpMovieVideoMatches(video,params,titles=cpRelevanceTitles(params)){return cpFileMatchDecision(video,params.type==="movie"?params:Object.assign({},params,{type:"movie"}),titles).matched;}
function cpRelevanceTitles(params){
 return [...new Set([params.seriesName||params.title||params.name||params.keyword,params.originalName,params.originalTitle,params.original_name,params.original_title,...(Array.isArray(params.alternativeTitles)?params.alternativeTitles:[]),...(Array.isArray(params.aliases)?params.aliases:[])].filter(v=>typeof v==="string"&&v.trim()).map(v=>v.trim()))];
}
// Remove known title words before interpreting labels such as "Trailer" or "Sample".
function cpWithoutKnownTitles(value,titles){
 let text=String(value||"");
 const names=[...new Set(titles.filter(Boolean).map(t=>cpMovieName(t).name))].sort((a,b)=>b.length-a.length);
 for(const title of names){
  const tokens=title.split(/[\s·:：._\-()[\]（）]+/).filter(Boolean).map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"));
  if(tokens.length)text=text.replace(new RegExp("(^|[\\s·:：._\\-()[\\]（）/\\\\])"+tokens.join("[\\s·:：._\\-()[\\]（）]*")+"(?=$|[^a-z0-9]|S\\d{1,2}E\\d+)","i"),"$1");
 }
 return text;
}
function cpHasExtraMarker(video,titles){
 return [video?.file_name,video?.parentPath||video?.parent_path].some(value=>{
  const text=cpWithoutKnownTitles(String(value||"").replace(/\.[a-z0-9]{2,5}$/i,""),titles);
  return /特别篇|番外|预告|花絮|(?:^|[^a-z0-9])(?:trailer|sample|extras?|featurettes?|OVA|OAD|SP)(?=$|[^a-z0-9])/i.test(text);
 });
}
function cpSearchMetadataLabel(value){
 const label=String(value||'').trim();
 const rest=label.replace(/(?:内封|外挂)?(?:简繁|简|繁|中英|中|英|双语|多语)?(?:中字|字幕|双字|中)|国语|粤语|多音轨|已完结|完结|(?:全\s*\d+|\d+)\s*[集期](?:全)?|剧情|爱情|喜剧|悬疑|动作|科幻|惊悚|犯罪|冒险|动画|奇幻|[248]K|\d{3,4}P|HDR(?:10\+?)?|DV|H26[45]|\d+(?:\.\d+)?fps|WEB[ ._-]*DL|BluRay|REMUX/gi,'');
 return rest!==label&&/^[ ._+&\/-]*$/.test(rest);
}
function cpRelevanceSearchName(value){
 let text=String(value||"").replace(/^[🎬🎥📺]\s*/u,"").replace(/^(?:名称|片名)\s*[:：]\s*/,"").replace(/[\u200b-\u200f\u202a-\u202e\ufeff]/g,"").trim();
 text=text.replace(/^[\[【](?:电影|剧集|电视剧|动漫|短剧)[·・](?:光鸭|移动|夸克|百度|UC|115|123)[\]】]\s*/i,'');
 // Only recognized metadata labels are removable; bracketed sequel names stay meaningful.
 let previous;
 do{previous=text;text=text.replace(/\s*[\[【（(]([^\]】）)]+)[\]】）)]\s*$/, (whole,label)=>cpSearchMetadataLabel(label)?"":whole).trim();}while(text!==previous);
 text=text.replace(/\s*(?:更新至|更至|更新到|全\s*\d+\s*[集期]|完结|已完结)[\s\S]*$/,"");
 return text.replace(/[ ._-]+(?:[248]K|\d{3,4}[Pp]|HDR|杜比|蓝光|WEB[ ._-]*DL|BluRay|REMUX)(?=$|[ ._-])[\s\S]*$/i,(whole,offset)=>{
  const prefix=text.slice(0,offset);
  return (prefix.match(/[\[【（(]/g)||[]).length===(prefix.match(/[\]】）)]/g)||[]).length?'':whole;
 }).trim();
}
function cpExplicitSeason(value){
 const m=/第\s*([一二三四五六七八九十百\d]+)\s*季|(?:^|[^a-z0-9])Season[ ._-]*(\d+)(?=$|[^a-z0-9])|S(\d{1,2})[ ._-]*E\d+|(?:^|[^a-z0-9])S(\d{1,2})(?=$|[^a-z0-9])/i.exec(String(value||""));if(!m)return null;
 const raw=m[1]||m[2]||m[3]||m[4];if(/^\d+$/.test(raw))return Number(raw);const nums={一:1,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};if(raw==="十")return 10;if(raw.includes("十")){const parts=raw.split("十");return (nums[parts[0]]||1)*10+(nums[parts[1]]||0);}return nums[raw]||null;
}
function cpSearchTitleMatches(value,params){
 const requested=cpRequestedYear(params);if(requested.conflict)return false;
 if(!String(value||"").trim())return true;
 const titles=cpRelevanceTitles(params),evidence=cpWithoutKnownTitles(value,titles);
 const explicitSeason=params.type==="movie"?null:cpExplicitSeason(value);
 if(explicitSeason!==null&&explicitSeason!==Number(params.season||1))return false;
 const years=[...evidence.matchAll(/(?:^|[^a-z0-9])((?:19|20)\d{2})(?=$|[^a-z0-9])/gi)].map(m=>Number(m[1]));
 if(requested.year&&years.some(year=>year!==requested.year))return false;
 const clean=cpRelevanceSearchName(value);
 if(params.type==="movie")return titles.some(title=>cpMovieCandidate(clean,Object.assign({},params,{seriesName:title,title,year:requested.year||params.year})));
 const season=cpExplicitSeason(clean);if(season!==null&&season!==Number(params.season||1))return false;
 // Season and year suffixes may be in either order. Conflict checks above
 // remain authoritative; normalize only the already-validated trailing season.
 const name=clean.replace(/\s*(?:第\s*[一二三四五六七八九十百\d]+\s*季|Season[ ._-]*\d+|(?:^|[ ._-])S\d{1,2})\s*$/i,'');
 let candidate=cpMovieName(name,requested.year);
 if(requested.year&&candidate.year&&requested.year!==candidate.year)return false;
 const key=value=>cpTitleKey(value).replace(/s\d{1,2}$/i,"");
 const matches=name=>titles.some(title=>key(name)===key(cpRelevanceSearchName(title)));
 if(matches(candidate.name))return true;
 // TV hosts need not supply a release year. Strip a bare result year only
 // when the remaining name matches; titles such as 1984 retain their identity.
 const suffix=/^(.*?)[ ._-]+((?:19|20)\d{2})$/.exec(candidate.name);
 return !!suffix&&(!requested.year||Number(suffix[2])===requested.year)&&matches(suffix[1]);
}
function cpEpisodeVideoMatches(video,params,titles=cpRelevanceTitles(params)){return cpFileMatchDecision(video,params,titles).matched;}
function cpToken(value){return typeof value==="string"&&/^[A-Za-z0-9+/_-]+={0,2}$/.test(value)?value.replace(/\+/g,"-").replace(/\//g,"_"):value;}
function cpNativeRequest(method,url,data){
 if(/https:\/\/(?:pc-api\.uc\.cn|drive-(?:h|pc)\.quark\.cn)\/1\/clouddrive\//.test(url)){
  if(method==="GET"&&/\/share\/sharepage\/detail\?/.test(url))url=url.replace(/([?&]stoken=)([^&#]*)/g,(all,p,v)=>{try{return p+encodeURIComponent(cpToken(decodeURIComponent(v)));}catch(_){return all;}});
  if(method==="POST"&&/\/(?:file\/download|share\/sharepage\/save)\?/.test(url)&&data&&typeof data.stoken==="string")data=Object.assign({},data,{stoken:cpToken(data.stoken)});
 }
 return {method,url,data};
}
// Reuse successful Baidu preparation briefly across modules; signed playback URLs stay fresh.
const CP_BAIDU_READ_NAMESPACE="catpaw.drive-read.v1";
function cpIoReuseEnabled(){return !/(?:^|\.)(?:tgsou|tg-channels)$/.test(WidgetMetadata.id);}
function cpBaiduCacheState(){
 try{const raw=Widget.sharedCache&&Widget.sharedCache.get(CP_BAIDU_READ_NAMESPACE,"baidu"),state=raw?JSON.parse(raw):cpRead("baidu-read:cache");if(state?.schema===1&&typeof state.generation==="string"&&state.entries&&typeof state.entries==="object"&&!Array.isArray(state.entries))return state;}catch(_){}
 return {schema:1,generation:"",entries:{}};
}
function cpBaiduCacheGet(key){const state=cpBaiduCacheState();return key.startsWith("epoch:")?state.generation:state.entries[key]||null;}
function cpBaiduCacheSet(key,value){
 const state=cpBaiduCacheState();
 if(key.startsWith("epoch:")){state.generation=String(value);state.entries={};}
 else{
  delete state.entries[key];if(value!==null)state.entries[key]=value;
  const keys=Object.keys(state.entries);for(let i=0;i<keys.length-64;i++)delete state.entries[keys[i]];
 }
 cpWrite("baidu-read:cache",state);try{if(Widget.sharedCache)Widget.sharedCache.set(CP_BAIDU_READ_NAMESPACE,"baidu",JSON.stringify(state));}catch(_){}
}
function cpBaiduCacheKey(label,identity){const profile=cpActiveProfile||cpProfile;cpCheck(profile);const epoch=cpBaiduCacheGet("epoch:"+profile);return profile+":"+String(epoch||"")+":"+baiduSha1(JSON.stringify([label,identity]));}
function cpBaiduCached(key,ttl){
 if(!cpIoReuseEnabled())return null;const entry=cpBaiduCacheGet(key),now=Date.now();
 return entry&&Number.isFinite(entry.at)&&Number.isFinite(entry.until)&&entry.at<=now&&entry.until>now&&entry.until-entry.at<=ttl?entry.value:null;
}
function cpBaiduRemember(key,value,ttl){if(cpIoReuseEnabled()){const now=Date.now();cpBaiduCacheSet(key,{at:now,until:now+ttl,value});}}
function cpBaiduInvalidateAccount(){if(cpIoReuseEnabled())cpBaiduCacheSet("epoch:"+(cpActiveProfile||cpProfile),String(Date.now())+":"+String(Math.random()));}
// Only a serialized public loadResource owns this response cache.
let cpBaiduUidScope=null;
function cpBaiduUidKey(method,url,headers){
 if(!cpBaiduUidScope||method!=="GET"||!/^https:\/\/mbd\.baidu\.com\/userx\/v1\/info\/get(?:\?|$)/.test(url))return null;
 const normalized=Object.keys(headers||{}).filter(k=>k.toLowerCase()!=="referer").map(k=>[k.toLowerCase(),headers[k]]).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:JSON.stringify(a).localeCompare(JSON.stringify(b)));
 return JSON.stringify([url,normalized]);
}
function cpValidBaiduUid(json){
 const uid=json&&json.data&&json.data.fields&&json.data.fields.uid;
 return (typeof uid==="string"&&/^[1-9]\d*$/.test(uid)||typeof uid==="number"&&Number.isSafeInteger(uid)&&uid>0)&&["errno","code","error_code"].every(k=>json[k]==null||Number(json[k])===0)&&(json.status==null||[0,200].includes(Number(json.status)));
}
async function cpReadBaiduIdentity(scope,key,request,profile){
 if(!scope.inflight)scope.inflight=new Map();
 const previous=scope.inflight.get(key)||Promise.resolve();
 const task=previous.catch(error=>{if(error&&["AUTH_FAILED","RATE_LIMITED","ABORTED","ACCOUNT_CHANGED","OPERATION_TIMEOUT"].includes(error.code))throw error;}).then(async()=>{
  cpCheck(profile);if(scope.has(key))return JSON.parse(scope.get(key));
  const cacheKey=cpBaiduCacheKey("uid",key),cached=cpBaiduCached(cacheKey,300000);
  if(cpValidBaiduUid(cached)){scope.set(key,JSON.stringify(cached));return JSON.parse(JSON.stringify(cached));}
  let json;try{json=await request();}catch(error){const status=Number(error&&error.status);if(status===401||status===429){const fatal=cpError(status===401?"AUTH_FAILED":"RATE_LIMITED");fatal.status=status;throw fatal;}throw error;}cpCheck(profile);
  if(cpValidBaiduUid(json)){scope.set(key,JSON.stringify(json));cpBaiduRemember(cacheKey,{errno:0,data:{fields:{uid:json.data.fields.uid}}},300000);}return json;
 });
 scope.inflight.set(key,task);
 try{return await task;}finally{if(scope.inflight.get(key)===task)scope.inflight.delete(key);}
}
httpJson=async function(method,url,data,headers){
 const profile=cpActiveProfile||cpProfile;cpCheck(profile);const fixed=cpNativeRequest(method,url,data);
 const save=method==="POST"&&/^https:\/\/drive-h\.quark\.cn\/1\/clouddrive\/share\/sharepage\/save(?:\?|$)/.test(url);
 const key=save?cpTransferKey({shareId:data.pwd_id,fid:(data.fid_list||[])[0]}):null;
 if(save&&cpOwnedTransfers.has(key)){
  const phase=cpRead(key);if(phase?.state==="succeeded")return {status:200,code:0,data:{save_as:{save_as_top_fids:[phase.fid]}}};
  if(phase?.state!=="preparing"||phase.owner!==cpTransferOwner||phase.until<=Date.now())throw cpError("TRANSFER_UNCERTAIN");
 }
 if(save)cpWrite(key,{state:"uncertain"});
 try{
  const uidKey=cpBaiduUidKey(fixed.method,fixed.url,headers),scope=cpBaiduUidScope;
  const request=()=>cpNativeJson(fixed.method,fixed.url,fixed.data,headers);
  const json=uidKey!==null?await cpReadBaiduIdentity(scope,uidKey,request,profile):await request();cpCheck(profile);
  if(save){const fid=cpSavedFid(json),ok=json&&(json.code==null||Number(json.code)===0)&&(json.status==null||Number(json.status)===200);
   const parent=String(data.to_pdir_fid||"");
   if(fid&&ok)cpWrite(key,{state:"succeeded",fid,parent});else if(ok&&json.data&&json.data.task_id)cpWrite(key,{state:"known",taskId:String(json.data.task_id),parent});else if(!ok)cpWrite(key,{state:"failed"});}
  if(fixed.method==="GET"&&fixed.url.startsWith("https://drive-h.quark.cn/1/clouddrive/task?")){
   const fid=cpSavedFid(json);
   if(fid&&!cpQuarkTaskFailed(json))cpQuarkRecordSavedTask(fixed.url,fid);
  }
  if(cpIoReuseEnabled()&&fixed.method==="GET"&&/^https:\/\/drive-h\.quark\.cn\/1\/clouddrive\/task\?/.test(fixed.url)&&!cpSavedFid(json)){
   const taskId=decodeURIComponent((/[?&]task_id=([^&#]*)/.exec(fixed.url)||[])[1]||""),retry=Number((/[?&]retry_index=(\d+)/.exec(fixed.url)||[])[1]||"0");
   if(retry>=5||cpQuarkTaskFailed(json))for(const transferKey of cpOwnedTransfers){const receipt=cpRead(transferKey);if(receipt?.state==="known"&&receipt.taskId===taskId)cpWrite(transferKey,Object.assign({},receipt,{nextPollAt:Date.now()+5000}));}
  }
  cpObserve(fixed.url,json);return json;
 }catch(e){
  if(/^https:\/\/(?:pan|mbd)\.baidu\.com\//.test(fixed.url)&&(e?.code==="AUTH_FAILED"||e?.code==="SHARE_EXPIRED"||Number(e?.status)===401))cpBaiduInvalidateAccount();
  if(e&&["ACCOUNT_CHANGED","ABORTED","OPERATION_TIMEOUT","AUTH_FAILED","RATE_LIMITED","ORIGIN_ACCESS_DENIED","QUALITY_UNAVAILABLE","TRANSFER_UNCERTAIN","UPSTREAM_ERROR","SHARE_EXPIRED"].includes(e.code))throw e;
  const status=Number(e&&e.status)||Number((/HTTP (\d{3})/.exec(String(e&&e.message))||[])[1]);
  if(save&&[400,401,403,404,429].includes(status))cpWrite(key,{state:"failed"});
  const error=cpError(status===401?"AUTH_FAILED":status===429?"RATE_LIMITED":"UPSTREAM_ERROR");error.status=status||undefined;throw error;
 }
};

async function cpQuarkOriginSession(){
 const base="https://drive-pc.quark.cn/1/clouddrive/";
 const flush=await cpReadReuse("quark","session","","flush",()=>httpJson("GET",base+"auth/pc/flush?pr=ucpro&fr=pc&sys=win32&ve=3.1.8",null,quarkHeaders()),json=>!!json&&(json.code==null||Number(json.code)===0)&&(json.status==null||Number(json.status)===200));
 if(!flush||(flush.code!=null&&Number(flush.code)!==0)||(flush.status!=null&&Number(flush.status)!==200))throw cpError("UPSTREAM_ERROR");
}
async function cpOrigin(fid){
 const signingOwner=cpTransferCleanupOwner(cpResourceOwner);
 const base="https://drive-pc.quark.cn/1/clouddrive/";
 await cpQuarkOriginSession();
 let json;
 try{json=await httpJson("POST",base+"file/download?pr=ucpro&fr=pc&uc_param_str=",{fids:[String(fid)]},quarkHeaders());}
 catch(e){if(e.status===403){e.code="ORIGIN_ACCESS_DENIED";}else if(e.status===400){e.code="QUALITY_UNAVAILABLE";}throw e;}
 if(Number(json&&json.code)===23018)throw cpError("ORIGIN_ACCESS_DENIED");
 if(!json||(json.code!=null&&Number(json.code)!==0)||(json.status!=null&&Number(json.status)!==200))throw cpError("UPSTREAM_ERROR");
 const list=Array.isArray(json.data)?json.data:[];
 const item=list.find(v=>!v.fid||String(v.fid)===String(fid));
 if(!item||!/^https:\/\//i.test(item.download_url||""))throw cpError("QUALITY_UNAVAILABLE");
 cpQuarkRememberSignedCopy(signingOwner,item,fid);
 return {name:"垮",description:"原画",url:item.download_url,quality:"origin",headers:playHeaders(),customHeaders:playHeaders()};
}
function cpTransferKey(video){return "transfer:"+cpProfile+":"+baiduSha1(JSON.stringify([CACHE_FOLDER,String(video.shareId),String(video.fid)]));}
function cpSavedFid(json){for(const data of [json&&json.data,json&&json.data&&json.data.task_resp&&json.data.task_resp.data]){const ids=data&&data.save_as&&(data.save_as.save_as_top_fids||data.save_as.save_as_select_top_fids);if(Array.isArray(ids)&&ids.length===1&&String(ids[0])!=="0")return String(ids[0]);}return "";}
function cpQuarkTaskFailed(json){return !!json&&((json.code!=null&&Number(json.code)!==0)||(json.status!=null&&Number(json.status)!==200));}
async function cpResumeTransfer(key,taskId,profile){
 const receipt=cpRead(key),now=Date.now();
 if(cpIoReuseEnabled()&&Number.isFinite(receipt?.nextPollAt)&&receipt.nextPollAt>now&&receipt.nextPollAt<=now+5000)throw cpError("TRANSFER_UNCERTAIN");
 for(let retry=0;retry<6;retry++){
  cpCheck(profile);const json=await httpJson("GET","https://drive-h.quark.cn/1/clouddrive/task?pr=ucpro&fr=pc&task_id="+encodeURIComponent(taskId)+"&retry_index="+retry,null,quarkHeaders());
  if(cpIoReuseEnabled()&&cpQuarkTaskFailed(json)){const receipt=cpRead(key);if(receipt?.state==="known"&&receipt.taskId===taskId)cpWrite(key,Object.assign({},receipt,{nextPollAt:Date.now()+5000}));throw cpError("UPSTREAM_ERROR");}
  const fid=cpSavedFid(json);if(fid){if(!cpQuarkTransferConfirmed(key,fid,taskId))cpWrite(key,{state:"succeeded",fid,parent:cpQuarkTaskFailed(json)?undefined:receipt?.parent});return fid;}
  if(retry<5&&typeof setTimeout==="function")await new Promise(resolve=>setTimeout(resolve,300));
 }
 if(cpIoReuseEnabled()){const receipt=cpRead(key);if(receipt?.state==="known"&&receipt.taskId===taskId)cpWrite(key,Object.assign({},receipt,{nextPollAt:Date.now()+5000}));}
 throw cpError("TRANSFER_UNCERTAIN");
}
const cpTransferOwner=String(Date.now())+"-"+String(Math.random()),cpOwnedTransfers=new Set();
async function cpWaitTransfer(key,profile){
 for(let i=0;i<75;i++){
  cpCheck(profile);const state=cpRead(key);
  if(state?.state==='succeeded')return state.fid;
  if(!state||state.state==='failed')return null;
  if(state.state==='preparing'&&(!Number.isFinite(state.until)||state.until<=Date.now())){cpWrite(key,{state:'failed'});return null;}
  if(state.state==='known')return cpResumeTransfer(key,state.taskId,profile);
  // 在本次等待期间，POST 已提交但尚未回执时继续等；独立新请求仍拒绝盲目重发。
  if(typeof setTimeout!=='function')throw cpError('TRANSFER_UNCERTAIN');
  await new Promise(resolve=>setTimeout(resolve,200));
 }throw cpError('TRANSFER_UNCERTAIN');
}
saveShareFile=async function(video){
 const profile=cpProfile;cpCheck(profile);const key=cpTransferKey(video);
 if(cpFlights.has(key))return cpFlights.get(key);
 let saved=cpRead(key);
 if(saved?.cleanup&&saved.fid)saved=await cpQuarkTransferAfterCleanup(key,video,profile);
 if(saved?.state==='preparing'){const fid=await cpWaitTransfer(key,profile);if(fid)return fid;saved=cpRead(key);}
 if(saved?.state==='succeeded')return saved.fid;
 if(saved?.state==='uncertain')throw cpError('TRANSFER_UNCERTAIN');
 // 先登记正在准备，再进入原版建目录流程，其他模块等待回执。
 if(saved?.state!=='known'){cpWrite(key,{state:'preparing',owner:cpTransferOwner,until:Date.now()+60000});cpOwnedTransfers.add(key);}
 const task=(async()=>{
  try{
   const fid=saved?.state==='known'?await cpResumeTransfer(key,saved.taskId,profile):await cpSaveNative(video);
   cpCheck(profile);if(!fid){const state=cpRead(key);throw cpError(state&&['known','uncertain'].includes(state.state)?'TRANSFER_UNCERTAIN':'UPSTREAM_ERROR');}
   if(!cpQuarkTransferConfirmed(key,fid))cpWrite(key,{state:'succeeded',fid:String(fid)});return String(fid);
  }catch(e){const pending=cpRead(key);if(pending?.state==='preparing'&&pending.owner===cpTransferOwner)cpWrite(key,{state:'failed'});throw e;}
 })();cpFlights.set(key,task);
 try{return await task;}finally{cpOwnedTransfers.delete(key);if(cpFlights.get(key)===task)cpFlights.delete(key);}
};
function cpApplyCandidateIssues(issues){
 for(const issue of issues){
  if(["AUTH_FAILED","RATE_LIMITED","TRANSFER_UNCERTAIN"].includes(issue.code))cpBlockedProviders.add(issue.provider);
  if(issue.lastError)cpWrite("last-error",{code:issue.code,provider:issue.provider,at:Date.now()});
 }
}
function cpCandidateIssue(provider,code,lastError,deferredIssues){
 const issue={provider,code:typeof code==="string"?code:"UPSTREAM_ERROR",lastError};
 cpAuthNoticeRemember(issue,arguments[4]);
 if(deferredIssues)deferredIssues.push(issue);if(!deferredIssues||['AUTH_FAILED','RATE_LIMITED','TRANSFER_UNCERTAIN'].includes(issue.code))cpApplyCandidateIssues([issue]);
}
async function cpResolveCandidate(info,deferredIssues){try{return await cpPlaybackResolveOwned(info,deferredIssues);}catch(e){if(["ACCOUNT_CHANGED","ABORTED","OPERATION_TIMEOUT"].includes(e.code))throw e;cpCandidateIssue(info.provider||"quark",e.code,true,deferredIssues,/* auth-notice-evidence */e);return [];}}

resolvePlaySource=async function(info,deferredIssues){
 const profile=cpProfile;cpCheck(profile);const provider=info.provider||"quark";let items;
 const readVideo=async()=>{ if(provider==="uc")items=await getUcResource(info);
 else if(provider==="baidu")items=await getBaiduResource(info);
 else if(provider==="115")items=await get115Resource(info);
 else if(provider!=="quark")items=await cpNativeResolve(info);
 else items=await cpQuarkPlayback(info,profile);
 return items;};
 const videoTask=readVideo();
 const subtitleTask=['uc','baidu','115'].includes(provider)&&cpSetting('subtitles','auto')!=='off'?cpTrackRead(Promise.resolve().then(()=>cpSubtitles(info,profile,deferredIssues))):null;
 items=await videoTask;
 cpCheck(profile);
 if(cpSetting("subtitles","auto")!=="off"&&items&&items.some(i=>i.url)){
  const subtitles=await (subtitleTask||cpSubtitles(info,profile,deferredIssues));cpCheck(profile);items=items.map(item=>item.url?Object.assign({},item,{subtitles}):item);
 }
 return items||[];
};
function cpSubtitleInfo(name){
 const m=/\.(srt|ass|ssa|vtt)$/i.exec(String(name||""));if(!m)return null;
 let stem=name.slice(0,-m[0].length),language;const suffix=/(?:[._ -]+|\[|（|\()(zh-Hans|zh-Hant|zh-cn|zh-tw|chs|cht|sc|tc|简体|繁体|简中|繁中|zh|en|eng|ja|jpn|forced|sdh|cc)[\]）)]?$/i;
 const stems=[stem];for(;;){const s=suffix.exec(stem);if(!s)break;const tag=s[1].toLowerCase();if(!["forced","sdh","cc"].includes(tag))language=({chs:"zh-Hans",sc:"zh-Hans","zh-cn":"zh-Hans","zh-hans":"zh-Hans",cht:"zh-Hant",tc:"zh-Hant","zh-tw":"zh-Hant","zh-hant":"zh-Hant",简体:"zh-Hans",简中:"zh-Hans",繁体:"zh-Hant",繁中:"zh-Hant",eng:"en",jpn:"ja"})[tag]||tag;stem=stem.slice(0,s.index);stems.push(stem);}
 return {stems,format:m[1].toLowerCase(),language};
}
function cpParent(v){if(v.pdir_fid!=null)return "id:"+String(v.pdir_fid);if(v.cid!=null)return "id:"+String(v.cid);if(v.path)return "path:"+String(v.path).replace(/\/[^/]*$/,"");return null;}
function cpMatchSubtitles(video,files){
 const stem=String(video.file_name||"").replace(/\.(mkv|mp4|avi|mov|m4v|ts|m2ts|webm|flv|wmv)$/i,""),groups=new Map();
 for(const f of files){if(cpParent(video)===null||cpParent(video)!==cpParent(f))continue;const info=cpSubtitleInfo(f.file_name);if(!info||!info.stems.includes(stem))continue;const key=String(f.file_name);if(!groups.has(key))groups.set(key,new Map());groups.get(key).set(String(f.fid),f);}
 return Array.from(groups.values()).filter(g=>g.size===1).map(g=>g.values().next().value).slice(0,3);
}
function cpObserve(url,json){
 if(!/\/share\/(?:sharepage\/detail|list|snap)\?/.test(url))return;
 const list=json&&((json.data&&json.data.list)||json.list);if(!Array.isArray(list))return;
 const query=name=>{const m=new RegExp("[?&]"+name+"=([^&#]*)").exec(url);try{return m?decodeURIComponent(m[1]):null;}catch(_){return null;}};
 const provider=/quark\.cn/.test(url)?"quark":/uc\.cn/.test(url)?"uc":/baidu\.com/.test(url)?"baidu":"115";
 const share=query("pwd_id")||query("shorturl")||query("share_code")||(provider==="baidu"?"id:"+String(json.share_id||json.shareid||query("shareid")||""):"");if(!share||share==="id:")return;
 const parent=query("pdir_fid")??query("cid"),stoken=query("stoken");
 const key="subtitles:"+cpProfile+":"+provider+":"+baiduSha1(share),previous=cpRead(key),files=previous&&previous.expires>Date.now()?previous.files:[];
 for(const item of list){const name=item.file_name||item.server_filename||item.n;if(!cpSubtitleInfo(name))continue;
  const v=Object.assign({},item,{fid:String(item.fid||item.fs_id||item.fsid||""),file_name:name});
  if(provider!=="baidu")v.shareId=share;
  if(parent!=null&&v.pdir_fid==null)v.pdir_fid=parent;if(stoken)v.stoken=stoken;
  if(provider==="baidu"){if(json.uk!=null)v.uk=json.uk;if(json.share_id||json.shareid)v.shareid=json.share_id||json.shareid;}
  const at=files.findIndex(f=>f.fid===v.fid);if(at<0)files.push(v);else files[at]=v;
 }
 if(files.length)cpWrite(key,{expires:Date.now()+86400000,files:files.slice(-128)});
}
async function cpUcSubtitle(info,profile,getter=getUcResource){
 try{return await getter(info);}catch(e){
  if(e&&["AUTH_FAILED","RATE_LIMITED","ABORTED","ACCOUNT_CHANGED","OPERATION_TIMEOUT"].includes(e.code))throw e;
  cpCheck(profile);const v=info.videoInfo||{},record=cpRead("subtitles:"+profile+":uc:"+baiduSha1(String(v.shareId))),fresh=record?.files?.find(f=>String(f.fid)===String(v.fid));
  if(!fresh||!fresh.stoken||!fresh.share_fid_token||(fresh.stoken===v.stoken&&fresh.share_fid_token===v.share_fid_token))throw e;
  return await getter({provider:"uc",videoInfo:Object.assign({},v,fresh)});
 }
}
async function cpSubtitles(info,profile,deferredIssues,policy){
 try{
  const v=info.videoInfo||{},provider=info.provider||"quark",keys=[v.shareId];if(provider==="baidu")keys.push(String(v.shareId||"").replace(/^1/,""),"id:"+v.shareid);
  const files=[];for(const share of keys){const r=cpRead("subtitles:"+profile+":"+provider+":"+baiduSha1(String(share)));if(r&&r.expires>Date.now())files.push(...r.files);}
  const selected=cpMatchSubtitles(v,files),result=[];for(const subtitle of selected){try{cpCheck(profile);const sub=Object.assign({},v,subtitle),sinfo=cpSubtitleInfo(sub.file_name);let resources;
   if(provider==="quark"){const fid=await saveShareFile(sub);resources=[await cpOrigin(fid)];}
   else resources=await cpSubtitleRead(provider,{provider,videoInfo:sub},profile,policy);
   cpCheck(profile);const r=resources&&resources.find(r=>r.url);if(r)result.push({url:r.url,headers:r.headers||r.customHeaders||{},name:sub.file_name,...(sinfo.language?{language:sinfo.language}:{}),isDefault:false});
  }catch(e){cpCheck(profile);if(e&&["AUTH_FAILED","RATE_LIMITED","TRANSFER_UNCERTAIN"].includes(e.code)){(policy?.issue||cpCandidateIssue)(provider,e.code,false,deferredIssues);break;}}}return result;
 }catch(e){cpCheck(profile);return [];}
}
// Keep the native detail cover fields without installing title verification or alias lookups.
let cpLastDetail=null;
const qpDetailEntry=buildDetailItem;
buildDetailItem=async function(info,...args){
 const detail=await qpDetailEntry(info,...args);
 if(detail){
  const poster=detail.posterPath||info.poster||"";detail.posterPath=poster;
  for(const episode of detail.episodeItems||[])Object.assign(episode,{coverUrl:episode.coverUrl||poster,posterPath:episode.posterPath||poster,backdropPath:episode.backdropPath||poster});
 }
 cpLastDetail=detail;return detail;
};
// Read preparation belongs to one serialized public resource operation, never storage.
let cpReadOperation=null;
function cpReadKey(provider,shareId,passcode,label){
 const profile=cpActiveProfile||cpProfile;cpCheck(profile);
 return JSON.stringify([profile,provider,String(shareId||""),String(passcode||""),label]);
}
function cpTrackRead(task,operation=cpReadOperation){
 if(operation&&operation.pending){operation.pending.add(task);task.then(()=>operation.pending.delete(task),()=>operation.pending.delete(task));}
 // Attach a rejection observer even when a caller abandons preparation on an error.
 task.catch(()=>{});return task;
}
async function cpWithReadOperation(work){
 const previous=cpReadOperation,operation=new Map(),owner=cpResourceOwner;operation.pending=new Set();cpReadOperation=operation;
 if(owner?.moduleQuota&&!owner.moduleQuota.requiredReadOperation)owner.moduleQuota.requiredReadOperation=operation;
 try{return await work();}
 finally{if(operation.betaQuarkFolder&&!operation.betaQuarkFolder.used)operation.betaQuarkFolder.token.cancel();if(operation.betaBaiduUid)for(const entry of operation.betaBaiduUid.values())if(!entry.used)entry.token.cancel();cpSubtitleRequiredEnd(owner,operation);while(operation.pending.size)await Promise.allSettled(Array.from(operation.pending));cpReadOperation=previous;}
}
function cpReadReuse(provider,shareId,passcode,label,work,valid=value=>!!value){
 const operation=cpReadOperation,profile=cpActiveProfile||cpProfile,key=cpReadKey(provider,shareId,passcode,label);
 if(!operation)return Promise.resolve().then(()=>{cpCheck(profile);return work();}).then(value=>{cpCheck(profile);return value;});
 let pending=operation.get(key);
 if(!pending){
  pending=Promise.resolve().then(()=>{cpCheck(profile);return work();}).then(value=>{cpCheck(profile);if(!valid(value)&&operation.get(key)===pending)operation.delete(key);return value;}).catch(error=>{if(operation.get(key)===pending)operation.delete(key);throw error;});
  operation.set(key,pending);cpTrackRead(pending,operation);
 }
 return pending.then(value=>{cpCheck(profile);return value;});
}
function cpReadInvalidate(provider,shareId,passcode,label){if(provider==="baidu"&&label==="verify"&&cpIoReuseEnabled())cpBaiduCacheSet(cpBaiduCacheKey("verify",[String(shareId||""),String(passcode||"")]),null);if(cpReadOperation)cpReadOperation.delete(cpReadKey(provider,shareId,passcode,label));}
// A slot encloses just the native URL getter. Subtitle work obtains its own slot afterwards.
const cpReadWaiting=[],cpReadRunning=new Map();let cpReadActive=0,cpSubtitleReadActive=0;
function cpPumpRead(){
 // Remove closed early jobs even when all native slots are occupied.
 for(let i=cpReadWaiting.length-1;i>=0;i--){const job=cpReadWaiting[i];if(job.policy)try{job.policy.check();}catch(error){cpReadWaiting.splice(i,1);job.reject(error);}}
 cpReadWaiting.sort((a,b)=>Number(!!a.policy)-Number(!!b.policy));
 for(let index=0;index<cpReadWaiting.length&&cpReadActive<4;){
  const job=cpReadWaiting[index],count=cpReadRunning.get(job.provider)||0;
  if(count>=(job.provider==="quark"&&job.optional?1:2)||job.policy&&(cpSubtitleReadActive>=1||cpReadActive===0||cpReadActive>=3)){index++;continue;}
  cpReadWaiting.splice(index,1);cpReadActive++;if(job.policy)cpSubtitleReadActive++;cpReadRunning.set(job.provider,count+1);
  Promise.resolve().then(()=>{cpCheck(job.profile);if(job.policy)job.policy.check();return job.work();}).then(value=>{cpCheck(job.profile);return value;}).then(job.resolve,job.reject).finally(()=>{cpReadActive--;if(job.policy)cpSubtitleReadActive--;const left=(cpReadRunning.get(job.provider)||1)-1;if(left)cpReadRunning.set(job.provider,left);else cpReadRunning.delete(job.provider);cpPumpRead();});
 }
}
function cpScheduleRead(provider,work,policy){
 const profile=cpActiveProfile||cpProfile;
 return cpTrackRead(new Promise((resolve,reject)=>{cpReadWaiting.push({provider,work,profile,resolve,reject,policy,optional:cpResourceOwner?.optional===true});cpPumpRead();}));
}
const cpSessionStoken=getStoken,cpSessionUcToken=getUcToken,cpSessionBaiduVerify=baiduVerify,cpSessionCreateFolder=createFolder;
getStoken=function(shareId,passcode){return cpReadReuse("quark",shareId,passcode,"token",()=>cpSessionStoken(shareId,passcode));};
getUcToken=function(shareId,passcode){return cpReadReuse("uc",shareId,passcode,"token",()=>cpSessionUcToken(shareId,passcode));};
baiduVerify=function(share){return cpReadReuse("baidu",share.shareId,share.passcode,"verify",async()=>{
 const key=cpBaiduCacheKey("verify",[String(share.shareId||""),String(share.passcode||"")]),cached=cpBaiduCached(key,60000);
 if(typeof cached==="string"&&cached)return cached;
 try{const value=await cpSessionBaiduVerify(share);cpCheck(cpActiveProfile||cpProfile);if(typeof value==="string"&&value)cpBaiduRemember(key,value,60000);return value;}
 catch(error){if(error?.code==="AUTH_FAILED"||error?.code==="SHARE_EXPIRED")cpBaiduInvalidateAccount();throw error;}
 });};
createFolder=function(name,parent="0"){return cpReadReuse("quark","folder:"+parent,"",name,()=>cpSessionCreateFolder(name,parent),fid=>!!fid&&String(fid)!=="0");};
const cpSessionUcResource=getUcResource,cpSessionBaiduResource=getBaiduResource,cpSession115Resource=get115Resource;
getUcResource=function(info){return cpScheduleRead("uc",()=>cpSessionUcResource(info));};
getBaiduResource=function(info){return cpScheduleRead("baidu",()=>cpSessionBaiduResource(info));};
get115Resource=function(info){return cpScheduleRead("115",()=>cpSession115Resource(info));};
// A known file may refresh only its known parent. Read all parent pages but never recurse.
async function cpRefreshShareFile(provider,video){
 const parent=video.pdir_fid;
 if(!video.shareId||!video.fid||parent==null)throw cpError("FILE_NOT_FOUND");
 const list=await cpReadReuse(provider,video.shareId,video.passcode,"refresh-parent:"+String(parent),async()=>{
  const stoken=await cpReadReuse(provider,video.shareId,video.passcode,"refresh-token",()=>{
   cpReadInvalidate(provider,video.shareId,video.passcode,"token");
   return provider==="uc"?getUcToken(video.shareId,video.passcode):getStoken(video.shareId,video.passcode);
  });
  const files=[],seen=new Set();let received=0;
  for(let page=1;;page++){
   cpCoveragePage(cpCoverageFor(provider,video));
   const params={pr:provider==="uc"?"UCBrowser":"ucpro",fr:provider==="uc"?"wechat":"pc",pwd_id:video.shareId,stoken,pdir_fid:parent,force:0,_page:page,_size:provider==="uc"?100:200,_fetch_total:1,_sort:"file_type:asc,file_name:asc"};
   let data,json;
   if(provider==="uc")data=await cpQueueCatalogRead(provider,()=>ucApi("share/sharepage/detail?"+toQuery(params)));
   else{json=await cpQueueCatalogRead(provider,()=>httpJson("GET","https://drive-h.quark.cn/1/clouddrive/share/sharepage/detail?"+toQuery(Object.assign({uc_param_str:"",ver:"2"},params)),null,quarkHeaders()));
    if(!json||(json.status!=null&&Number(json.status)!==200)||(json.code!=null&&Number(json.code)!==0))throw cpError("UPSTREAM_ERROR");data=json.data;}
   if(!data||!Array.isArray(data.list))throw cpError("UPSTREAM_ERROR");
   received+=data.list.length;
   files.push(...data.list.map(item=>Object.assign({},item,{shareId:video.shareId,passcode:video.passcode,stoken,pdir_fid:item.pdir_fid==null?parent:item.pdir_fid})));
   if(cpCatalogPageEnd(data.list,cpCatalogTotal(data,json),received,seen,item=>item.fid))break;
  }
  return files;
 });
 const selected=list.find(item=>!item.dir&&String(item.fid)===String(video.fid));
 if(!selected)throw cpError("FILE_NOT_FOUND");return Object.assign({},video,selected);
}

function cpRefreshBaiduVerify(video,rejected){return cpReadReuse("baidu",video.shareId,video.passcode,"verify-refresh:"+baiduSha1(String(rejected)),()=>{cpReadInvalidate("baidu",video.shareId,video.passcode,"verify");return baiduVerify(video);});}
async function cpQuarkPlayback(info,profile){
 if(!quanpanProviderEnabled("quark"))return [];let video=info.videoInfo||{};
 for(let attempt=0;attempt<2;attempt++){
  let fid;
  try{
   fid=await saveShareFile(video);
   const key=cpTransferKey(video),receipt=cpRead(key);
   if(receipt?.cleanup&&(!receipt.fid||receipt.fid===fid)){
    if(!attempt)continue;
    throw cpError("TRANSFER_UNCERTAIN");
   }
   const choices=await getPlayUrl(fid),best=choices.find(v=>v.resolution==="4k")||choices.find(v=>v.resolution==="2k")||choices[0];
   if(!best&&!attempt){
    const current=cpRead(key);
    if(current&&(current.cleanup||current.fid!==fid))continue;
   }
   return best?[{name:"垮",description:"转码",url:best.url,resolution:({"4k":"2160p","2k":"1440p",super:"1080p",high:"720p",normal:"480p",low:"360p"})[best.resolution]||"",quality:"transcode",headers:playHeaders(),customHeaders:playHeaders()}]:[];
  }catch(e){
   cpCheck(profile);if(!fid||attempt||(e.code!=="FILE_NOT_FOUND"&&e.status!==404))throw e;
   const key=cpTransferKey(video),receipt=cpRead(key);
   if(receipt?.state==="succeeded"&&receipt.fid===fid)cpQuarkRetireTransferCopy(key,receipt,video,profile,e);
   video=await cpRefreshShareFile("quark",video);
  }
 }
 return [];
}

// The shared presenter predates named 123 lines; keep this new module's five-provider labels explicit.
const qpFormatResource=formatPlaybackResource;
formatPlaybackResource=function(resource,source,params){
 const result=qpFormatResource(resource,source,params);
 if(source.provider==="123")result.name=result.name.replace(" · 网盘", " · 123");
 result.packageSizeBytes=Number(source.packageSizeBytes||0);
 if(result.packageSizeBytes)result.description=[result.description,(source.packageSizeScope==='directory'?'目标目录 ':'分享包 ')+(result.packageSizeBytes/1073741824).toFixed(2)+" GB"].filter(Boolean).join(" · ");
 return result;
};

// Transfer mutations remain serialized, including subtitle saves and retries.
// Once a saved fid is available, read-only origin/transcode requests can overlap.
const qpSaveShareFile=saveShareFile;let qpMutationQueue=Promise.resolve();
saveShareFile=function(video){
 const profile=cpActiveProfile||cpProfile;
 const task=qpMutationQueue.then(()=>{cpCheck(profile);return qpSaveShareFile(video);});
 qpMutationQueue=task.catch(()=>{});return task;
};

// Reuse the Quanpan page reader for a known parent, including short pages without totals.
cpRefreshShareFile=async function(provider,video){
 const parent=video.pdir_fid;
 if(!video.shareId||!video.fid||parent==null)throw cpError("FILE_NOT_FOUND");
 const list=await cpReadReuse(provider,video.shareId,video.passcode,"refresh-parent:"+String(parent),async()=>{
  const stoken=await cpReadReuse(provider,video.shareId,video.passcode,"refresh-token",()=>{
   cpReadInvalidate(provider,video.shareId,video.passcode,"token");
   return provider==="uc"?getUcToken(video.shareId,video.passcode):getStoken(video.shareId,video.passcode);
  });
  const catalog=provider==="uc"?await getUcVideos({shareId:video.shareId,passcode:video.passcode},video):await getShareDetail(video.shareId,stoken,video);
  return catalog.list;
 });
 const selected=list.find(item=>String(item.fid)===String(video.fid));
 if(!selected)throw cpError("FILE_NOT_FOUND");return Object.assign({},video,selected);
};
// Same policy as the existing film modules: cache file indexes, never playback URLs.
const QP_INDEX_PREFIX="catpaw.wanpan.pan.selected-index.",QP_INDEX_KEYS=QP_INDEX_PREFIX+"keys";
function qpSeriesIndexKey(params,linkInfo){
 const title=[params.seriesName,params.title,params.name,params.keyword,params.originalName,params.originalTitle,params.original_name,params.original_title].map(qpCleanQuery).find(Boolean)||"";
 return QP_INDEX_PREFIX+'search-v2-matching-v1:'+baiduSha1(JSON.stringify([getSite(params),cpMatchingDiscoveryIdentity(params),params.type||"tv",Number(params.season||1),title,params.tmdbId||params.tmdbID||"",params.imdbId||"",params.year||params.releaseYear||(params.type==="movie"?params.airDate:"")||"",linkInfo?.action==="detail"?linkInfo:params.cpSiteIdentity?{siteIdentity:params.cpSiteIdentity}:null,qpCandidateLimit(),cpRelevanceTitles(params),cpMovieCacheIdentity(params)]));
}
function qpSeriesIndexRead(key){
 let current;try{current=JSON.parse(safeStorageGet(key)||'null');}catch(_){}
 if(!(current?.expires>Date.now())){
  const previous=key.replace(QP_INDEX_PREFIX+'coverage-v1:',QP_INDEX_PREFIX).replace(QP_INDEX_PREFIX+'target-directory-v1:',QP_INDEX_PREFIX);
  if(previous!==key){const legacy=qpSeriesIndexRead(previous);if(legacy.candidates.length&&!Object.values(legacy.entries).some(entry=>entry.catalog?.cpTargetDirectory)){legacy.expires=Math.min(legacy.expires,Date.now()+14400000);qpSeriesIndexWrite(previous,legacy,rexCacheGeneration);return legacy;}}
 }
 try{const value=JSON.parse(safeStorageGet(key)||"null");
  if(value?.schemaVersion===4&&value.expires>Date.now()&&Array.isArray(value.candidates)&&value.candidates.every(c=>Array.isArray(c.shares)&&c.shares.length===1&&c.shares[0]?.provider&&c.shares[0]?.shareId)&&value.entries&&typeof value.entries==="object"&&Object.values(value.entries).every(entry=>Array.isArray(entry.catalog?.list)))return value;
 }catch(_){}
 return {candidates:[],entries:{}};
}
function qpSeriesIndexWrite(key,value,generation){
 cpCheck(cpActiveProfile||cpProfile);
 if(generation!==rexCacheGeneration)return;
 if(!value.candidates.length||!Object.keys(value.entries).length){safeStorageSet(key,"");return;}
 const entries=rexClone(value.entries);
 for(const entry of Object.values(entries))cpTargetStripUrls(entry.catalog);
 // Cache hits (including missing episodes) cannot postpone seeing future updates forever.
 const expires=Math.min(Number(value.expires)||Infinity,Date.now()+86400000);
 safeStorageSet(key,JSON.stringify({schemaVersion:4,expires,candidates:value.candidates,entries,cpMediaSchema:1,cpQuotaRows:value.cpQuotaRows}));
 let keys=[];try{keys=JSON.parse(safeStorageGet(QP_INDEX_KEYS)||"[]");}catch(_){}
 keys=keys.filter(item=>item!==key);keys.push(key);
 while(keys.length>16)safeStorageSet(keys.shift(),"");
 safeStorageSet(QP_INDEX_KEYS,JSON.stringify(keys));
}
function qpClearSeriesIndexes(){
 let keys=[];try{keys=JSON.parse(safeStorageGet(QP_INDEX_KEYS)||"[]");}catch(_){}
 keys.forEach(key=>safeStorageSet(key,""));safeStorageSet(QP_INDEX_KEYS,"[]");
}
// One serialized resource owner covers matching, native reads and all cleanup.
let qpOperation=null,qpOperationQueue=Promise.resolve();
function qpCheckOwner(owner){
 if(!owner)return;
 if(owner.signal?.aborted)throw cpError("ABORTED");
 if(owner.profile&&owner.profile!==baiduSha1(JSON.stringify(cpAccounts())))throw cpError("ACCOUNT_CHANGED");
}
const qpCheckNative=cpCheck;
cpCheck=function(profile){qpCheckOwner(qpOperation);return qpCheckNative(profile);};
const qpPublicDetail=loadDetail;
loadDetail=async function(...args){bindForwardParams({});return await qpPublicDetail.apply(this,args);};
const qpResourceEntry=loadResource;
loadResource=function(params={}){
 const owner={signal:params.signal||null,profile:null,tokenFailures:new Map(),catalogReads:new Set()};
 const task=qpOperationQueue.then(async()=>{
  const oldOwner=qpOperation,oldSignal=cpSignal,oldActive=cpActiveProfile,oldUid=cpBaiduUidScope;
  qpOperation=owner;
  try{
   bindForwardParams(params);owner.profile=cpProfile;cpActiveProfile=cpProfile;cpSignal=owner.signal;cpBaiduUidScope=new Map();
   cpWrite("last-error",null);cpBlockedProviders.clear();qpCheckOwner(owner);
   return await cpWithReadOperation(async()=>{
    cpCheck(owner.profile);const rows=await qpResourceEntry(params);cpCheck(owner.profile);
    const issue=cpRead("last-error");if(issue&&Array.isArray(rows)&&!rows.some(row=>row.url))throw cpError(issue.code);
    return rows;
   });
  }finally{qpOperation=oldOwner;cpSignal=oldSignal;cpActiveProfile=oldActive;cpBaiduUidScope=oldUid;}
 });
 qpOperationQueue=task.catch(()=>{});return task;
};
// Shared new-drive protocols. Local crypto and wire shapes adapted from the supplied reference.
// No catalog writes, previews, deletion, Node APIs, or remotely loaded code.
function cpNPUtf8Encode(text) {
  const encoded = encodeURIComponent(text),
    bytes = [];
  for (let i = 0; i < encoded.length; i++) {
    if (encoded[i] === "%") {
      bytes.push(parseInt(encoded.slice(i + 1, i + 3), 16));
      i += 2;
    } else bytes.push(encoded.charCodeAt(i));
  }
  return new Uint8Array(bytes);
}
function cpNPUtf8Decode(bytes) {
  return decodeURIComponent(Array.from(bytes, (b) => "%" + b.toString(16).padStart(2, "0")).join(""));
}
const cpNPP115_BASE64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function cpNPBase64Encode(bytes) {
  let text = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const n = (bytes[i] << 16) | ((bytes[i + 1] || 0) << 8) | (bytes[i + 2] || 0);
    text +=
      cpNPP115_BASE64[(n >>> 18) & 63] +
      cpNPP115_BASE64[(n >>> 12) & 63] +
      (i + 1 < bytes.length ? cpNPP115_BASE64[(n >>> 6) & 63] : "=") +
      (i + 2 < bytes.length ? cpNPP115_BASE64[n & 63] : "=");
  }
  return text;
}
function cpNPBase64Decode(text) {
  const clean = String(text).replace(/\s/g, "");
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(clean) || clean.length % 4) throw new Error("伍加密响应Base64无效");
  const bytes = [];
  for (let i = 0; i < clean.length; i += 4) {
    const n =
      (cpNPP115_BASE64.indexOf(clean[i]) << 18) |
      (cpNPP115_BASE64.indexOf(clean[i + 1]) << 12) |
      ((cpNPP115_BASE64.indexOf(clean[i + 2]) & 63) << 6) |
      (cpNPP115_BASE64.indexOf(clean[i + 3]) & 63);
    bytes.push((n >>> 16) & 255);
    if (clean[i + 2] !== "=") bytes.push((n >>> 8) & 255);
    if (clean[i + 3] !== "=") bytes.push(n & 255);
  }
  return new Uint8Array(bytes);
}


function cpNPPanJwt(token) {
  try {
    let payload = String(token || "")
      .replace(/^Bearer\s+/i, "")
      .split(".")[1]
      .replace(/-/g, "+")
      .replace(/_/g, "/");
    while (payload.length % 4) payload += "=";
    return JSON.parse(cpNPUtf8Decode(cpNPBase64Decode(payload)));
  } catch (_) {
    return {};
  }
}

function cpNPPanTokenExpired(auth) {
  const expires = Number(cpNPPanJwt(auth.accessToken).exp || 0) * 1000;
  return !auth.accessToken || (expires > 0 && expires <= Date.now() + 60000);
}


function cpNPMd5(text) {
  const bytes = Array.from(cpNPUtf8Encode(String(text)));
  const length = bytes.length;
  bytes.push(128);
  while (bytes.length % 64 !== 56) bytes.push(0);
  for (let i = 0; i < 8; i++) bytes.push(Math.floor((length * 8) / Math.pow(256, i)) & 255);
  const shifts = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
  let h0 = 0x67452301,
    h1 = 0xefcdab89,
    h2 = 0x98badcfe,
    h3 = 0x10325476;
  for (let offset = 0; offset < bytes.length; offset += 64) {
    const words = [];
    for (let i = 0; i < 16; i++) {
      const pos = offset + i * 4;
      words.push(bytes[pos] | (bytes[pos + 1] << 8) | (bytes[pos + 2] << 16) | (bytes[pos + 3] << 24));
    }
    let a = h0,
      b = h1,
      c = h2,
      d = h3;
    for (let i = 0; i < 64; i++) {
      let f, g;
      if (i < 16) {
        f = (b & c) | (~b & d);
        g = i;
      } else if (i < 32) {
        f = (d & b) | (~d & c);
        g = (5 * i + 1) % 16;
      } else if (i < 48) {
        f = b ^ c ^ d;
        g = (3 * i + 5) % 16;
      } else {
        f = c ^ (b | ~d);
        g = (7 * i) % 16;
      }
      const sum = (a + f + Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) + words[g]) | 0;
      const shift = shifts[Math.floor(i / 16) * 4 + (i % 4)];
      const previousD = d;
      d = c;
      c = b;
      b = (b + ((sum << shift) | (sum >>> (32 - shift)))) | 0;
      a = previousD;
    }
    h0 = (h0 + a) | 0;
    h1 = (h1 + b) | 0;
    h2 = (h2 + c) | 0;
    h3 = (h3 + d) | 0;
  }
  return [h0, h1, h2, h3]
    .map((word) => [0, 8, 16, 24].map((shift) => ((word >>> shift) & 255).toString(16).padStart(2, "0")).join(""))
    .join("");
}

function cpNPGfMultiply(a, b) {
  let value = 0;
  while (b) {
    if (b & 1) value ^= a;
    a = ((a << 1) ^ (a & 128 ? 0x11b : 0)) & 255;
    b >>= 1;
  }
  return value;
}

const cpNPAesTables = (() => {
  const sbox = [],
    inverse = [];
  for (let x = 0; x < 256; x++) {
    let inv = 0;
    if (x) {
      inv = 1;
      for (let i = 0; i < 254; i++) inv = cpNPGfMultiply(inv, x);
    }
    let value = inv ^ 0x63;
    for (let shift = 1; shift <= 4; shift++) value ^= ((inv << shift) | (inv >>> (8 - shift))) & 255;
    sbox[x] = value;
    inverse[value] = x;
  }
  const key = Array.from(cpNPUtf8Encode("PVGDwmcvfs1uV3d1"));
  let rcon = 1;
  while (key.length < 176) {
    let word = key.slice(-4);
    if (key.length % 16 === 0) {
      word = [sbox[word[1]] ^ rcon, sbox[word[2]], sbox[word[3]], sbox[word[0]]];
      rcon = cpNPGfMultiply(rcon, 2);
    }
    for (const value of word) key.push(key[key.length - 16] ^ value);
  }
  return { sbox, inverse, key };
})();

function cpNPAesBlock(block, decrypt) {
  let state = Array.from(block);
  const { sbox, inverse, key } = cpNPAesTables;
  const addKey = (round) => {
    state = state.map((value, i) => value ^ key[round * 16 + i]);
  };
  const sub = (table) => {
    state = state.map((value) => table[value]);
  };
  const shiftRows = (reverse) => {
    const before = state.slice();
    for (let row = 0; row < 4; row++)
      for (let col = 0; col < 4; col++) {
        state[row + col * 4] = before[row + ((col + (reverse ? 4 - row : row)) % 4) * 4];
      }
  };
  const mixColumns = (reverse) => {
    const factors = reverse ? [14, 11, 13, 9] : [2, 3, 1, 1];
    const before = state.slice();
    for (let col = 0; col < 4; col++)
      for (let row = 0; row < 4; row++) {
        let value = 0;
        for (let i = 0; i < 4; i++) value ^= cpNPGfMultiply(before[col * 4 + i], factors[(i - row + 4) % 4]);
        state[col * 4 + row] = value;
      }
  };
  addKey(decrypt ? 10 : 0);
  for (let round = 1; round < 10; round++) {
    if (decrypt) {
      shiftRows(true);
      sub(inverse);
      addKey(10 - round);
      mixColumns(true);
    } else {
      sub(sbox);
      shiftRows(false);
      mixColumns(false);
      addKey(round);
    }
  }
  if (decrypt) {
    shiftRows(true);
    sub(inverse);
    addKey(0);
  } else {
    sub(sbox);
    shiftRows(false);
    addKey(10);
  }
  return state;
}

function cpNPYidongEncrypt(value) {
  const bytes = Array.from(cpNPUtf8Encode(typeof value === "string" ? value : JSON.stringify(value)));
  const padding = 16 - (bytes.length % 16);
  for (let i = 0; i < padding; i++) bytes.push(padding);
  const iv = Array.from({ length: 16 }, () => Math.floor(Math.random() * 256));
  const output = iv.slice();
  let previous = iv;
  for (let offset = 0; offset < bytes.length; offset += 16) {
    previous = cpNPAesBlock(
      bytes.slice(offset, offset + 16).map((value, i) => value ^ previous[i]),
      false
    );
    output.push(...previous);
  }
  return cpNPBase64Encode(output);
}

function cpNPYidongDecrypt(value) {
  const bytes = Array.from(cpNPBase64Decode(String(value)));
  if (bytes.length < 32 || bytes.length % 16) throw new Error("移动网盘返回的加密数据无效");
  const output = [];
  for (let offset = 16; offset < bytes.length; offset += 16) {
    output.push(...cpNPAesBlock(bytes.slice(offset, offset + 16), true).map((byte, i) => byte ^ bytes[offset - 16 + i]));
  }
  const padding = output[output.length - 1];
  if (padding < 1 || padding > 16 || output.slice(-padding).some((byte) => byte !== padding))
    throw new Error("移动网盘数据解密失败");
  return cpNPUtf8Decode(output.slice(0, -padding));
}








function cpNPGuangyaHeaders(auth) {
  const headers = {
    "User-Agent": UA,
    Accept: "application/json, text/plain, */*",
    Origin: "https://www.guangyapan.com",
    Referer: "https://www.guangyapan.com/",
    Did: (auth && auth.deviceId) || "0123456789abcdef0123456789abcdef",
    Dt: "4"
  };
  if (auth && auth.accessToken) headers.Authorization = "Bearer " + auth.accessToken;
  return headers;
}





function cpNPGuangyaDownloadUrl(data) {
  const url = data && (data.signedURL || data.signedUrl || data.downloadUrl || data.url);
  if (typeof url === "string" && /^https?:\/\//i.test(url)) return url;
  for (const key of [
    "downloadInfo",
    "fileInfo",
    "resource",
    "normal",
    "data",
    "list",
    "urls",
    "downloadUrls",
    "resources"
  ]) {
    const nested = data && data[key];
    if (!nested || typeof nested !== "object") continue;
    for (const item of Array.isArray(nested) ? nested : [nested]) {
      const found =
        typeof item === "string" ? item : item && (item.signedURL || item.signedUrl || item.downloadUrl || item.url);
      if (/^https?:\/\//i.test(found || "")) return found;
    }
  }
  return "";
}


const cpNPYIDONG_API = "https://share-kd-njs.yun.139.com/yun-share/richlifeApp/devapp/IOutLink/";

function cpNPYidongHeaders(payload, signed) {
  const headers = {
    "User-Agent": UA,
    Accept: "application/json, text/plain, */*",
    "Content-Type": "application/json",
    Referer: "https://yun.139.com/shareweb/",
    "hcy-cool-flag": "1",
    "x-deviceinfo": "||3|12.27.0|chrome|131.0.0.0|5c7c68368f048245e1ce47f1c0f8f2d0||windows 10|1536X695|zh-CN|||"
  };
  if (signed) {
    const now = new Date(),
      pad = (value) => String(value).padStart(2, "0");
    const time =
      now.getFullYear() +
      "-" +
      pad(now.getMonth() + 1) +
      "-" +
      pad(now.getDate()) +
      " " +
      pad(now.getHours()) +
      ":" +
      pad(now.getMinutes()) +
      ":" +
      pad(now.getSeconds());
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    const nonce = Array.from({ length: 16 }, () => chars.charAt(Math.floor(Math.random() * chars.length))).join("");
    const body = encodeURIComponent(JSON.stringify(payload)).split("").sort().join("");
    const sign = cpNPMd5(cpNPMd5(cpNPBase64Encode(cpNPUtf8Encode(body))) + cpNPMd5(time + ":" + nonce)).toUpperCase();
    Object.assign(headers, {
      "X-Requested-With": "XMLHttpRequest",
      "CMS-DEVICE": "default",
      "x-yun-channel-source": "10230043",
      "x-huawei-channelSrc": "10230043",
      "x-yun-svc-type": "1",
      "x-SvcType": "1",
      "x-m4c-caller": "PC",
      "x-m4c-src": "10002",
      "x-inner-ntwk": "2",
      "mcloud-route": "001",
      "mcloud-version": "12.27.0",
      "mcloud-channel": "1000101",
      "mcloud-client": "1001000021",
      "mcloud-sign": time + "," + nonce + "," + sign,
      "INNER-HCY-ROUTER-HTTPS": "1",
      "x-yun-module-type": "100",
      "x-yun-api-version": "v1",
      "x-yun-app-channel": "10230043",
      "x-yun-client-info": "||9|12.27.0|chrome|131.0.0.0|visitor||windows 10||zh-CN|||Y2hyb21l||"
    });
  }
  return headers;
}


function cpNPYidongDownloadUrl(data) {
  if (typeof data === "string" && /^https?:\/\//i.test(data)) return data;
  const ext = (data && data.extInfo) || {};
  const item = (Array.isArray(ext.item) ? ext.item : []).find((item) => item.key === "cdnDownloadUrl" && item.value);
  return String(
    ext.cdnDownloadUrl ||
      (item && item.value) ||
      (data && (data.downloadURL || data.downloadUrl || data.redrUrl || data.url)) ||
      ""
  ).trim();
}


function cpNPGuard(provider, profile) {
 cpCheck(profile);
 const active = cpNewPanAssert(provider);
 cpCheck(profile);
 if (active !== profile) throw cpError('ACCOUNT_CHANGED');
}
function cpNPReadAuth(provider) {
 const raw=String(cpNewPanAuthValue(provider)||'').trim();if(!raw)throw cpError('AUTH_FAILED');
 let auth;try{auth=raw.startsWith('{')?JSON.parse(raw):{accessToken:raw};}catch(_){throw cpError('AUTH_FAILED');}
 if(!auth||typeof auth!=='object'||Array.isArray(auth))throw cpError('AUTH_FAILED');
 
 const headers=auth.headers||{};
 auth.accessToken=String(auth.accessToken||auth.access_token||auth.auth||auth.authorization||headers.Authorization||headers.authorization||'').replace(/^Bearer\s+/i,'').trim();
 auth.refreshToken=String(auth.refreshToken||auth.refresh_token||'').trim();auth.deviceId=String(auth.deviceId||auth.device_id||'').trim();
 if(!auth.accessToken&&!auth.refreshToken)throw cpError('AUTH_FAILED');
 // A website Cookie is not a bearer token. There is no Cookie bootstrap path.
 
 return auth;
}
function cpNPFailure(status, code, message) {
 const n=Number(code),text=String(message||'');
 const kind=status===429||n===429||/rate.?limit|too many|频繁|限流/i.test(text)?'RATE_LIMITED':
 [401,403].includes(status)||[10,16,117,401,403,4121,4122].includes(n)||/unauthori[sz]ed|invalid.?token|token.?expired|登录失效|登录过期|鉴权失败|captcha_invalid|captcha_required/i.test(text)?'AUTH_FAILED':'UPSTREAM_ERROR';
 const error=cpError(kind);error.status=status;error.apiCode=code;return error;
}
async function cpNPHttp(provider,profile,method,url,body,headers,beforeDispatch,readToken) {
 cpNPGuard(provider,profile);
 const work=()=>{cpNPGuard(provider,profile);const options={timeout:15000,headers:Object.assign({'User-Agent':UA,'Content-Type':'application/json'},headers||{})};if(readToken)options.cpB6Token=readToken;const claim=()=>{cpNPGuard(provider,profile);if(beforeDispatch)beforeDispatch();};if(method==='GET'&&typeof cpHttpGet==='function')return cpHttpGet(url,options,claim);if(method!=='GET'&&typeof cpHttpPost==='function')return cpHttpPost(url,body,options,claim);claim();return method==='GET'?Widget.http.get(url,options):Widget.http.post(url,body,options);};
 let response;
 try {response=await (typeof cpQueueCatalogRead==='function'?cpQueueCatalogRead(provider,work):work());}
 catch(error){if(readToken?.cancelled)throw cpB6Unused();cpNPGuard(provider,profile);if(error&&['ACCOUNT_CHANGED','ABORTED','OPERATION_TIMEOUT','AUTH_FAILED','RATE_LIMITED','TRANSFER_UNCERTAIN'].includes(error.code))throw error;/* native-error-evidence */throw cpNPNativeFailure(error);}
 if(readToken?.cancelled)throw cpB6Unused();
 cpNPGuard(provider,profile);
 const status=Number(response&&(response.status||response.statusCode)||200);
 if(status>=400){const details=cpNPErrorDetails({status,data:response?.data});throw cpNPFailure(details.status,details.code,details.message);}
 return response&&response.data;
}
async function cpNPJson(provider,profile,method,url,body,headers,beforeDispatch,readToken) {
 let data=await cpNPHttp(provider,profile,method,url,method==='GET'?null:JSON.stringify(body||{}),headers,beforeDispatch,readToken);
 try {if(typeof data==='string')data=JSON.parse(data);}catch(_){throw cpError('UPSTREAM_ERROR');}
 const code=data&&(data.error_code??data.errorCode??data.code);
 if(!data||typeof data!=='object'||data.error||(code!==undefined&&![0,200].includes(Number(code))))throw cpNPFailure(200,code,data&&(data.error_description||data.msg||data.message||data.error));
 return data;
}
function cpNPQuery(value){return Object.keys(value).map(key=>encodeURIComponent(key)+'='+encodeURIComponent(String(value[key]))).join('&');}
function cpNPVideo(name){return /\.(?:mkv|mp4|m4v|avi|mov|wmv|flv|ts|m2ts|webm|mpg|mpeg|rmvb|iso)$/i.test(String(name||''));}
function cpNPItem(share,fid,name,size,parentPath,extra){return Object.assign({provider:share.provider,fid:String(fid),file_name:String(name||''),size:Number(size||0),shareId:share.shareId,passcode:share.passcode||'',parentPath},extra||{});}
function cpNPResource(provider,url,headers){if(!/^https?:\/\//i.test(String(url||'')))throw cpError('QUALITY_UNAVAILABLE');return [{name:{guangya:'光鸭', yidong:'移动云盘'}[provider],description:'原画',url,headers,customHeaders:Object.assign({},headers)}];}
function cpNPWrite(profile,provider,key,value){cpNPGuard(provider,profile);cpWrite(key,value);cpNPGuard(provider,profile);}
function cpNPKey(profile,provider,parts){cpNPGuard(provider,profile);return 'transfer:'+provider+':'+cpNewPanIdentity(provider)+':'+cpNPMd5(JSON.stringify([CACHE_FOLDER,...parts]));}
function cpNPLimit(count){if(count>1000)throw cpError('UPSTREAM_ERROR');}
function cpNPRows(data,key){if(!data||!Array.isArray(data[key]))throw cpError('UPSTREAM_ERROR');return data[key];}
function cpNPSeenPage(items,seen,id){let added=0;for(const item of items){const value=String(id(item)||'');if(!value)throw cpError('UPSTREAM_ERROR');if(!seen.has(value)){seen.add(value);added++;}}if(items.length&&!added)throw cpError('UPSTREAM_ERROR');return added;}
function cpParseNewPanLinks(text) {
 const input=String(text||''),matches=[...input.matchAll(/https?:\/\/[^\s\u0001<>"'，。；（()）]+/gi)],list=[],seen=new Set();
 for(let i=0;i<matches.length;i++){
  const match=matches[i],url=match[0].replace(/[.,;!]+$/,''),domain=(/^https?:\/\/([^/?#]+)/i.exec(url)||[])[1]?.toLowerCase();let provider,id;
  if(['guangyapan.com','www.guangyapan.com'].includes(domain)){provider='guangya';id=(/\/s\/([A-Za-z0-9_-]+)/.exec(url)||[])[1];}
  else if(['yun.139.com','caiyun.139.com'].includes(domain)){provider='yidong';id=(/\/(?:w|m)\/i(?:\/|\?)([A-Za-z0-9_-]+)/.exec(url)||[])[1];}
  else {}
  if(!id)continue;
  const after=input.slice(match.index+match[0].length,i+1<matches.length?matches[i+1].index:input.length).slice(0,100).split('\u0001',1)[0];
  const passcode=(/[?&](?:pwd|password|passcode|accessCode)=([A-Za-z0-9]{4,8})(?:[&#]|$)/i.exec(url)||[])[1]||(provider==='guangya'&&(/#([A-Za-z0-9]{4,8})$/.exec(url)||[])[1])||(((/[?&]code=([A-Za-z0-9]{4,8})(?:[&#]|$)/i.exec(url)||[])[1]))||(/(?:提取码|访问码|密码)\s*[:：]?\s*([A-Za-z0-9]{4,8})(?![A-Za-z0-9])/i.exec(after)||[])[1]||'';
  const identity=JSON.stringify([provider,id,passcode]);if(seen.has(identity))continue;seen.add(identity);list.push({key:provider+':'+id,provider,shareId:id,passcode,url});
 }
 return list;
}
// Refresh tokens can be single-use. Commit the response inside the physical
// request work, before the host pool's operation-profile postguard can reject it.
// This exception only preserves the same provider's session; no resource escapes
// the individual waiter's cancellation/account guard.
function cpNPIdentityGuard(provider,identity){if(cpNewPanIdentity(provider)!==identity)throw cpError('ACCOUNT_CHANGED');}
async function cpNPRefreshRequest(provider,profile,url,body,headers,previous,identity,update){
 cpNPGuard(provider,profile);
 const work=async()=>{
  cpNPGuard(provider,profile);
  let response;
  // A consumed one-use refresh must retain its successful rotation for the same
  // configured drive, even if this owner expires. Use the bounded raw transport;
  // the pool and individual waiter still fence every resource continuation.
  try{const options={timeout:15000,headers:Object.assign({'User-Agent':UA,'Content-Type':'application/json'},headers||{})};response=await (typeof cpResourceRequest==='function'?cpResourceRequest('post',url,JSON.stringify(body),options):Widget.http.post(url,JSON.stringify(body),options));}
  catch(error){cpNPIdentityGuard(provider,identity);if(['ACCOUNT_CHANGED','ABORTED','OPERATION_TIMEOUT'].includes(error?.code))throw error;/* native-error-evidence */throw cpNPNativeFailure(error);}
  cpNPIdentityGuard(provider,identity);
  const status=Number(response&&(response.status||response.statusCode)||200);
  let data=response&&response.data;try{if(typeof data==='string')data=JSON.parse(data);}catch(_){throw cpError('UPSTREAM_ERROR');}
  const code=data&&(data.error_code??data.errorCode??data.code);
  if(status>=400||!data||typeof data!=='object'||data.error||(code!==undefined&&![0,200].includes(Number(code))))throw cpNPFailure(status,code,data&&[data.error,data.error_description,data.msg,data.message].filter(Boolean).join(' '));
  const auth=update(data);cpNPIdentityGuard(provider,identity);
  cpNewPanCommitSession(provider,JSON.stringify(auth),previous,identity);
  cpNPIdentityGuard(provider,identity);return cpNPReadAuth(provider);
 };
 return work();
}
// Share only refresh work for the same configured drive identity. Every waiter
// keeps its own operation profile and must pass its own cancellation/account guard.
const cpNPRefreshes=new Map();
async function cpNPRefreshAuth(provider,profile,work,restarted=false){
 const resourceOwner=cpResourceOwner;
 cpNPGuard(provider,profile);const identity=cpNewPanIdentity(provider),key=provider+':'+identity;
 let job=cpNPRefreshes.get(key);
 if(!job){
  const previous=cpNewPanAuthValue(provider);job={profile};
  job.promise=Promise.resolve().then(()=>work(identity)).catch(error=>{
   cpNPIdentityGuard(provider,identity);
   // A different module may have rotated the one-use refresh token first.
   // Reuse only an actually changed, valid session under the captured config.
   if(['AUTH_FAILED','ACCOUNT_CHANGED','ABORTED','OPERATION_TIMEOUT'].includes(error?.code)&&cpNewPanAuthValue(provider)!==previous){const winner=cpNPReadAuth(provider);if(!cpNPPanTokenExpired(winner))return winner;}
   throw error;
  }).finally(()=>{if(cpNPRefreshes.get(key)===job)cpNPRefreshes.delete(key);});
  cpNPRefreshes.set(key,job);
 }
 try {await cpResourceAwait(resourceOwner,job.promise); }
 catch(error){
  cpNPGuard(provider,profile);
  // A newer operation may share config but have a new overall profile. A stale
  // owner's account guard must not poison this valid operation's refresh.
  if(!restarted&&error?.code==='ACCOUNT_CHANGED'&&job.profile!==profile&&cpNewPanIdentity(provider)===identity)return cpNPRefreshAuth(provider,profile,work,true);
  throw error;
 }
 cpNPGuard(provider,profile);if(cpNewPanIdentity(provider)!==identity)throw cpError('ACCOUNT_CHANGED');
 const auth=cpNPReadAuth(provider);if(cpNPPanTokenExpired(auth))throw cpError('AUTH_FAILED');return auth;
}

function cpNPRefreshGuangyaAuth(profile){return cpNPRefreshAuth('guangya',profile,identity=>cpNPDoRefreshGuangyaAuth(profile,identity));}



async function cpNPDoRefreshGuangyaAuth(profile,identity) {
 const provider='guangya';cpNPGuard(provider,profile);const previous=cpNewPanAuthValue(provider),auth=cpNPReadAuth(provider);if(!auth.refreshToken)throw cpError('AUTH_FAILED');const id=auth.deviceId||'0123456789abcdef0123456789abcdef';
 const headers={'X-Client-Id':'aMe-8VSlkrbQXpUR','X-Client-Version':'0.0.1','X-Device-Id':id,'X-Device-Model':'chrome%2F147.0.0.0','X-Device-Name':'PC-Chrome','X-Device-Sign':'wdi10.'+id+'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx','X-Net-Work-Type':'NONE','X-OS-Version':'Win32','X-Platform-Version':'1','X-Protocol-Version':'301','X-Provider-Name':'NONE','X-SDK-Version':'9.0.2'};
 return cpNPRefreshRequest(provider,profile,'https://account.guangyapan.com/v1/auth/token',{client_id:'aMe-8VSlkrbQXpUR',grant_type:'refresh_token',refresh_token:auth.refreshToken},headers,previous,identity,data=>{
  if(!data.access_token&&!data.accessToken)throw cpError('AUTH_FAILED');return Object.assign(auth,{accessToken:data.access_token||data.accessToken,refreshToken:data.refresh_token||data.refreshToken||auth.refreshToken,deviceId:data.device_id||data.deviceId||id});
 });
}
async function cpNPGuangyaApi(path,body,own,profile,retry=true,beforeDispatch,readToken) {
 cpNPGuard('guangya',profile);let auth=cpNPReadAuth('guangya');if(own&&cpNPPanTokenExpired(auth))auth=await cpNPRefreshGuangyaAuth(profile);
 const readonly=!/\/(?:restore_share|create_dir)$/.test(path);
 try {const data=await cpNPJson('guangya',profile,'POST','https://api.guangyapan.com'+path,body,cpNPGuangyaHeaders(own?auth:null),beforeDispatch,readToken);if(own&&path==='/userres/v1/file/get_file_list'&&data.msg==='success'&&data.data&&typeof data.data==='object'&&!Array.isArray(data.data)&&Object.keys(data.data).length===0)return {list:[],total:0};return data.data||{};}
 catch(error){if(own&&readonly&&retry&&error.code==='AUTH_FAILED'&&auth.refreshToken){await cpNPRefreshGuangyaAuth(profile);return cpNPGuangyaApi(path,body,own,profile,false,beforeDispatch,readToken);}throw error;}
}
async function cpNPGuangyaShareToken(share,profile){const data=await cpNPGuangyaApi('/userres/v1/get_share_access_token',Object.assign({shareId:share.shareId},share.passcode?{code:share.passcode}:{}),false,profile);if(!data.accessToken)throw cpError('AUTH_FAILED');return data.accessToken;}

async function cpNPGuangyaPages(parentId,token,own,profile,onPage,readToken,scope){
 const rows=[],seen=new Set(),pages=new Set();let cursor='';
 for(let page=0;;page++){
  cpCoveragePage(scope);cpNPLimit(page);
  const body=own?{parentId:parentId||'',page,pageSize:200,orderBy:3,sortType:1,fileTypes:[]}:{accessToken:token,parentId:parentId||'',pageSize:200,orderBy:0,sortType:0};if(!own&&cursor)body.cursor=cursor;
  const data=await cpNPGuangyaApi(own?'/userres/v1/file/get_file_list':'/userres/v1/get_share_page_files_list',body,own,profile,true,undefined,readToken);
  const items=cpNPRows(data,'list'),prior=new Set(seen);cpNPSeenPage(items,seen,x=>x.fileId||x.id||x.resId);
  for(const item of items){const id=String(item.fileId||item.id||item.resId);if(!prior.has(id)){prior.add(id);rows.push(item);}}
  if(!own&&onPage)onPage(items);
  const total=data.total==null?null:Number(data.total);
  if(total!==null&&(!Number.isFinite(total)||total<0))throw cpError('UPSTREAM_ERROR');
  // The API can return a numeric cursor even on its final page. Count distinct
  // IDs before stopping, and preserve cursor types in subsequent request bodies.
  const explicit=own?'':data.nextCursor||data.next_cursor||data.cursor||'';
  if(total!==null&&seen.size>=total)break;
  const next=explicit||(total!==null&&total>seen.size?seen.size:'');
  if(!next){if(total!==null&&seen.size<total||total===null&&items.length>=200)throw cpError('UPSTREAM_ERROR');break;}
  if(!items.length||pages.has(String(next))||String(next)===String(cursor))throw cpError('UPSTREAM_ERROR');pages.add(String(next));cursor=next;
 }
 return rows;
}
let cpNPGuangyaCatalog;
async function cpNPYidongRequest(path,payload,encrypted,signed,profile,readToken){
 const body=encrypted?cpNPYidongEncrypt(payload):JSON.stringify(payload);
 let data=await cpNPHttp('yidong',profile,'POST',cpNPYIDONG_API+path,body,cpNPYidongHeaders(payload,signed),undefined,readToken);
 if(readToken?.cancelled)throw cpB6Unused();
 if(typeof data==='string'){try{data=JSON.parse(data);}catch(_){}if(path==='dlFromOutLinkV3'&&/^https?:\/\//i.test(data))return data;if(typeof data==='string'){try{data=JSON.parse(cpNPYidongDecrypt(data));}catch(_){throw cpError('UPSTREAM_ERROR');}}}
 if(!data||typeof data!=='object')throw cpError('UPSTREAM_ERROR');const code=data.resultCode??data.code??data.mcsCode;if(code!==undefined&&!['0','0000','200'].includes(String(code)))throw cpNPFailure(200,code,data.desc||data.message||data.resultDesc);return data.data!==undefined?data.data:data;
}
let cpNPYidongCatalog;
const cpNPQueues=new Map();
function cpNPSerial(key,work){const prior=cpNPQueues.get(key)||Promise.resolve();const next=prior.catch(()=>{}).then(work);cpNPQueues.set(key,next);return next.finally(()=>{if(cpNPQueues.get(key)===next)cpNPQueues.delete(key);});}
async function cpNPWriteOnce(provider,profile,key,work){const prior=cpRead(key);if(prior?.state==='succeeded')return prior.value;if(prior)throw cpError('TRANSFER_UNCERTAIN');let dispatched=false;const claim=()=>{cpNPGuard(provider,profile);if(cpRead(key))throw cpError('TRANSFER_UNCERTAIN');cpNPGuard(provider,profile);cpWrite(key,{state:'uncertain'});dispatched=true;};let value;try{value=await work(claim);}catch(error){cpNPGuard(provider,profile);if(error&&['AUTH_FAILED','RATE_LIMITED','ACCOUNT_CHANGED','ABORTED','OPERATION_TIMEOUT'].includes(error.code))throw error;throw cpError('TRANSFER_UNCERTAIN');}cpNPGuard(provider,profile);if(!dispatched||!value)throw cpError('TRANSFER_UNCERTAIN');cpNPWrite(profile,provider,key,{state:'succeeded',value});return value;}

async function cpNPEnsureFolder(provider,name,parentId,profile,listedChildren){const own=listedChildren??((await cpNPGuangyaPages(parentId,'',true,profile)));const existing=own.find(file=>(Number(file.resType)===2&&file.fileName===name));if(existing)return String(existing.id||existing.fileId);const key=cpNPKey(profile,provider,['folder',parentId,name]);return cpNPWriteOnce(provider,profile,key,async claim=>{const data=await cpNPGuangyaApi('/userres/v1/file/create_dir',{parentId,dirName:name},true,profile,true,claim);return data.fileId||data.id||data.folderId||data.resId||null;});}
async function cpPlaybackPrepareTransfer(provider,video,profile){const root=await cpNPEnsureFolder(provider,CACHE_FOLDER,'',profile);const key=cpNPKey(profile,provider,['file',video.shareId,video.passcode||'',video.fid]),phase=cpRead(key);
   const restoreDirectoryName=attempt=>cpNPMd5('guangya-restore:'+attempt);
   const isolated=receipt=>!!receipt?.restoreAttempt&&typeof receipt.parent==='string'&&receipt.parent!==root&&
    receipt.restoreDirectory===restoreDirectoryName(receipt.restoreAttempt);
   const legacyName=cpNPMd5(video.shareId+':'+video.fid);
   let folder,children;
   if(provider==='guangya'){
    if(isolated(phase))folder=phase.parent;
    else{
     children=await cpNPGuangyaPages(root,'',true,profile);
     const legacy=children.find(file=>Number(file.resType)===2&&file.fileName===legacyName);
     if(legacy)folder=String(legacy.fileId||legacy.id||legacy.resId);
    }
   }else folder=await cpNPEnsureFolder(provider,legacyName,root,profile);
   const own=()=>!folder?[]:(cpNPGuangyaPages(folder,'',true,profile));
   const matches=file=>(Number(file.resType)===1&&file.fileName===video.file_name&&(!Number(video.size)||Number(file.fileSize)===Number(video.size)));let ownRows=await own(),saved=ownRows.find(matches);
   let restoreTask=phase?.taskId,restoreAttempt=phase?.restoreAttempt,restoreDirectory=phase?.restoreDirectory;
   let confirmedCopy,parentProof=false,taskSettled=false;
   const restoreFileId=file=>String(file.fileId||file.id||file.resId||'');
   const inRestoreFolder=file=>file?.parentId==null||String(file.parentId)===folder;
   const hasCopyIds=receipt=>['savedFileId','targetFileId','fileId','file_id','savedFileIds','fileIds']
    .some(field=>receipt?.[field]!=null);
   const pollRestore=async taskId=>{
    const status=await cpNPGuangyaApi('/userres/v1/get_task_status',{taskId},true,profile);
    const current=cpRead(key);
    if(current?.state!=='known'||current.taskId!==String(taskId)||current.restoreAttempt!==restoreAttempt||
       current.restoreDirectory!==restoreDirectory||restoreDirectory&&current.parent!==folder)
     throw cpError('TRANSFER_UNCERTAIN');
    if(Number(status.status)===3||Number(status.status)===2&&status.detail?.code!=null&&Number(status.detail.code)!==0){
     cpNPWrite(profile,provider,key,{state:'failed',taskId:String(taskId)});
     throw cpError('UPSTREAM_ERROR');
    }
    if(Number(status.status)===2){
     taskSettled=true;
     const detailCopy=cpNPConfirmedSavedId(status.detail),taskCopy=cpNPConfirmedSavedId(status);
     const conflictingIds=hasCopyIds(status.detail)&&!detailCopy||hasCopyIds(status)&&!taskCopy||
      detailCopy&&taskCopy&&detailCopy!==taskCopy;
     if(current.parent===folder&&inRestoreFolder(status)&&inRestoreFolder(status.detail)){
      if(!conflictingIds)confirmedCopy=detailCopy||taskCopy||current.copyId;
      if(confirmedCopy&&confirmedCopy!==folder&&confirmedCopy!==String(video.fid))saved={fileId:confirmedCopy};
      parentProof=!confirmedCopy&&!conflictingIds&&isolated(current)&&current.emptyRestoreDirectory===true&&
       String(status.detail?.parentId??'')===folder;
     }
    }
   };
   // A listed file may become visible while the isolated restore is still running.
   if(provider==='guangya'&&isolated(phase))saved=undefined;
   else if(saved&&provider==='guangya'&&restoreTask&&phase.parent===folder)await pollRestore(restoreTask);
 if(!saved&&phase?.state==='succeeded')saved=({fileId:phase.value});
 if(!saved){if(phase?.state==='uncertain')throw cpError('TRANSFER_UNCERTAIN');let taskId=phase?.taskId;
  if(!phase){let token;token=await cpNPGuangyaShareToken(video,profile);if(!token)throw cpError('AUTH_FAILED');
   let emptyRestoreDirectory;
   if(provider==='guangya'){
    restoreAttempt=cpTransferOwner+':'+Date.now()+':'+Math.random();
    restoreDirectory=restoreDirectoryName(restoreAttempt);
    if(children.some(row=>row.fileName===restoreDirectory))throw cpError('TRANSFER_UNCERTAIN');
    const createKey=cpNPKey(profile,provider,['folder',root,restoreDirectory]);
    folder=await cpNPWriteOnce(provider,profile,createKey,async claim=>{
     const use=cpTransferCleanupOwner(cpResourceOwner)?.transferUses?.get(key);
     const intent=use?{attempt:restoreAttempt,name:restoreDirectory,root,stage:'creating',beforeIds:children.map(restoreFileId)}:null;
     const begin=()=>{
      claim();
      if(use&&(cpTransferJournalGet(use.lease)?.token!==use.token||!cpGuangyaRememberFolder(key,'creating:'+restoreDirectory,intent)))
       throw cpError('TRANSFER_UNCERTAIN');
     };
     const data=await cpNPGuangyaApi('/userres/v1/file/create_dir',{parentId:root,dirName:restoreDirectory},true,profile,false,begin);
     const created=data.fileId||data.id||data.folderId||data.resId;
     if(!created)return null;
     const id=String(created);
     if(id!==root&&!children.some(row=>restoreFileId(row)===id)){
      const saved=cpGuangyaRememberFolder(key,id,{attempt:restoreAttempt,name:restoreDirectory,root,stage:'created'},undefined,intent);
      if(use&&!saved)throw cpError('TRANSFER_UNCERTAIN');
     }
     return id;
    });
    if(!folder||folder===root||children.some(file=>restoreFileId(file)===folder))throw cpError('TRANSFER_UNCERTAIN');
    // A parent-only task cannot establish ownership in a shared restore folder.
    emptyRestoreDirectory=(await own()).length===0;
   }
   const claim=()=>{cpNPGuard(provider,profile);if(cpRead(key))throw cpError('TRANSFER_UNCERTAIN');cpNPGuard(provider,profile);
    if(provider==='guangya')cpGuangyaRememberFolder(key,folder,{submitted:true,emptyBefore:emptyRestoreDirectory===true});
    cpWrite(key,{state:'uncertain',restoreAttempt,restoreDirectory,parent:restoreDirectory?folder:undefined});};let data;
   try{data=(await cpNPGuangyaApi('/userres/v1/restore_share',{accessToken:token,fileIds:[video.fid],parentId:folder},true,profile,true,claim));}
   catch(error){cpNPGuard(provider,profile);if(error&&['AUTH_FAILED','RATE_LIMITED','ACCOUNT_CHANGED','ABORTED','OPERATION_TIMEOUT'].includes(error.code))throw error;throw cpError('TRANSFER_UNCERTAIN');}
   taskId=data.taskId||data.task_id;const fid=(null);
   if(provider==='guangya'){
    const claimed=cpRead(key);
    if(claimed?.state!=='uncertain'||claimed.restoreAttempt!==restoreAttempt||
       claimed.restoreDirectory!==restoreDirectory||claimed.parent!==folder)throw cpError('TRANSFER_UNCERTAIN');
   }
   const copyId=provider==='guangya'?cpNPConfirmedSavedId(data):null;
   if(provider==='guangya'&&(taskId||hasCopyIds(data)))cpGuangyaRememberFolder(key,folder,{hasReceipt:true});
   restoreTask=taskId?String(taskId):undefined;
   if(fid||copyId&&!taskId){
    const value=String(fid||copyId);saved=({fileId:value});
    cpNPWrite(profile,provider,key,{state:'succeeded',value,parent:folder});
   }else if(taskId)cpNPWrite(profile,provider,key,{state:'known',taskId:restoreTask,parent:folder,
    copyId:copyId||undefined,restoreAttempt,restoreDirectory,
    emptyRestoreDirectory:!hasCopyIds(data)&&emptyRestoreDirectory||undefined});
  }
  for(let attempt=0;!saved&&attempt<5;attempt++){if(taskId&&provider==='guangya'&&!taskSettled)await pollRestore(taskId);if(provider!=='guangya'||!restoreDirectory||taskSettled){ownRows=await own();saved=saved||ownRows.find(matches);}if(!saved&&attempt<4&&typeof setTimeout==='function')await new Promise(resolve=>setTimeout(resolve,500));cpNPGuard(provider,profile);}
  if(!saved)throw cpError('TRANSFER_UNCERTAIN');
 }
 const confirmed=cpRead(key),size=Number(video.size);
 // A parent-only completion proves a copy only with a unique exact new file.
 if(parentProof&&Number.isSafeInteger(size)&&size>0&&ownRows.every(inRestoreFolder)){
  const candidates=ownRows.filter(file=>{
   const id=restoreFileId(file);
   return id&&id!==folder&&id!==String(video.fid)&&matches(file);
  });
  if(candidates.length===1){
   confirmedCopy=restoreFileId(candidates[0]);
   saved={fileId:confirmedCopy};
  }
 }
 const fid=String(saved.id||saved.fileId);
 if(confirmed?.cleanup||confirmed?.state==='succeeded'&&String(confirmed.value)!==fid||
    confirmed?.state==='known'&&(confirmed.taskId!==restoreTask||confirmed.restoreAttempt!==restoreAttempt||
     confirmed.restoreDirectory!==restoreDirectory||restoreDirectory&&confirmed.parent!==folder)||
    restoreTask&&!['known','succeeded'].includes(confirmed?.state))throw cpError('TRANSFER_UNCERTAIN');
 const proven=confirmed?.parent===folder&&(confirmed.state==='succeeded'||taskSettled&&confirmedCopy===fid);
 if(proven&&provider==='guangya')cpGuangyaRememberFolder(key,folder,{copy:fid});
 if(confirmed?.state!=='uncertain'&&!(confirmed?.state==='known'&&provider==='guangya'&&!taskSettled)){
  cpNPWrite(profile,provider,key,{state:'succeeded',value:fid,parent:proven?folder:undefined});
 }
 return fid;
}
async function cpPlaybackTransferUrl(provider,fid,profile){
 if(provider==='guangya'){const data=await cpNPGuangyaApi('/userres/v1/get_res_download_url',{fileId:fid},true,profile);return cpNPResource(provider,cpNPGuangyaDownloadUrl(data),{'User-Agent':UA,Referer:'https://www.guangyapan.com/',Origin:'https://www.guangyapan.com'});}
 
 throw cpError('QUALITY_UNAVAILABLE');
}
// Anonymous share playback: preview first, signed download only with a verified path.
async function cpNPYidongResolve(video,profile){
 let path=String(video.path||'').trim(),content={};
 try{
  const data=await cpNPYidongRequest('getContentInfoFromOutLink',{getContentInfoFromOutLinkReq:{contentId:video.fid,linkID:video.shareId,account:''},commonAccountInfo:{account:'',accountType:1}},true,false,profile);
  content=data.contentInfo||{};
 }catch(error){
  // Cancellation, changed accounts, disabled drives and rate limits must stop here.
  cpNPGuard('yidong',profile);
  if(!path||error.code!=='UPSTREAM_ERROR')throw error;
 }
 for(const key of ['presentUURL','presentHURL','presentURL','presentLURL']){
  const url=content[key];if(typeof url==='string'&&/^https?:\/\//i.test(url)){
   const resources=cpNPResource('yidong',url,{'User-Agent':UA,Referer:'https://yun.139.com/'});
   resources[0].quality='preview';resources[0].description='预览';return resources;
  }
 }
 if(!path){const parent=content.parentCatalogId||content.parentCatalogID,id=content.contentID||content.contentId;if(parent&&id&&String(id)===String(video.fid))path=parent+'/'+id;}
 if(!path)throw cpError('QUALITY_UNAVAILABLE');
 const shapes=[{linkID:video.shareId,coIDLst:{items:[path]},caIDLst:{items:[]}},{dlFromOutLinkReqV3:{linkID:video.shareId,account:'',coIDLst:{item:[path]}}}];
 for(const payload of shapes){
  try{const data=await cpNPYidongRequest('dlFromOutLinkV3',payload,true,true,profile),url=cpNPYidongDownloadUrl(data);if(url)return cpNPResource('yidong',url,{'User-Agent':UA,Referer:'https://yun.139.com/'});}
  catch(error){cpNPGuard('yidong',profile);if(!['UPSTREAM_ERROR','QUALITY_UNAVAILABLE'].includes(error.code))throw error;}
 }
 throw cpError('QUALITY_UNAVAILABLE');
}
async function cpNewPanCatalog(share){const provider=share&&share.provider;if(!['guangya', 'yidong'].includes(provider))throw cpError('UPSTREAM_ERROR');const profile=cpNewPanAssert(provider);cpNPGuard(provider,profile);if(!share.shareId)throw cpError('SHARE_EXPIRED');const result=await ((provider==='guangya'?cpNPGuangyaCatalog(share,profile):(cpNPYidongCatalog(share,profile))));cpNPGuard(provider,profile);return result;}
async function cpNewPanResolve(info){const provider=info&&info.provider;if(!['guangya', 'yidong'].includes(provider))throw cpError('UPSTREAM_ERROR');const profile=cpNewPanAssert(provider),video=info.videoInfo||{};cpNPGuard(provider,profile);if(!video.shareId||!video.fid||!['yidong'].includes(provider)&&!video.file_name)throw cpError('FILE_NOT_FOUND');const read=async()=>{cpNPGuard(provider,profile);const result=await (provider==='yidong'?cpNPYidongResolve(video,profile):(cpNPTransferResolve(provider,video,profile)));cpNPGuard(provider,profile);return result;};return read();}

// -> signed accessToken -> signed original download URL. No transfer or login.































const CP_NEW_PANS={guangya:{field:'guangyaAuth',index:4,label:'光鸭'}, yidong:{anonymous:true,label:'移动云盘'}};
function cpIsNewPan(provider){return Object.prototype.hasOwnProperty.call(CP_NEW_PANS,provider);}
function cpNewPanConfig(provider){return cpIsNewPan(provider)?String(cpAccounts()[CP_NEW_PANS[provider].index]||''):'';}
function cpNewPanIdentity(provider){return baiduSha1(CP_NEW_PANS[provider]?.anonymous?'anonymous-v1':cpNewPanConfig(provider));}
function cpNewPanSessionKey(provider){return provider+':'+cpNewPanIdentity(provider);}
function cpNewPanSession(provider){
 const key=cpNewPanSessionKey(provider);
 try{const raw=Widget.sharedCache&&Widget.sharedCache.get('catpaw.drive-auth.v1',key);if(raw){const entry=JSON.parse(raw);if(typeof entry.auth==='string')return entry.auth;}}catch(_){}
 const local=cpRead('pan-session:'+key);return local&&typeof local.auth==='string'?local.auth:'';
}
function cpNewPanAuthValue(provider){const configured=cpNewPanConfig(provider);return configured?cpNewPanSession(provider)||configured:'';}
function cpNewPanSaveAuth(provider,raw,previous,identity){
 cpCheck(cpActiveProfile||cpProfile);return cpNewPanCommitSession(provider,raw,previous,identity===undefined?cpNewPanIdentity(provider):identity);
}
// Refreshing a one-use token is a session side effect. Keep its successful
// rotation for the same drive even when the initiating operation was cancelled.
function cpNewPanCommitSession(provider,raw,previous,identity){
 if(!cpIsNewPan(provider)||typeof raw!=='string'||!raw.trim()||/[\x00-\x1f\x7f]/.test(raw))throw cpError('AUTH_FAILED');
 if(!cpNewPanConfig(provider)||identity!==cpNewPanIdentity(provider))throw cpError('ACCOUNT_CHANGED');
 const current=cpNewPanAuthValue(provider);
 if(current!==previous)return current;
 const key=cpNewPanSessionKey(provider),value={auth:raw};
 try{if(Widget.sharedCache&&typeof Widget.sharedCache.set==='function')Widget.sharedCache.set('catpaw.drive-auth.v1',key,JSON.stringify(value));}catch(_){throw cpError('UPSTREAM_ERROR');}
 cpWrite('pan-session:'+key,value);return raw;
}
function cpCandidateNewProviderEnabled(provider){return cpIsNewPan(provider)&&cpDriveEnabled(provider)&&(CP_NEW_PANS[provider].anonymous||!!cpNewPanAuthValue(provider));}
function cpNewPanAssert(provider){
 const profile=cpActiveProfile||cpProfile;cpCheck(profile);
 if(!cpCandidateNewProviderEnabled(provider))throw cpError('AUTH_FAILED');return profile;
}
for(const [provider,entry] of Object.entries(CP_NEW_PANS)){
 if(!entry.field||!/(?:^|\.)(?:tgsou|tg-channels|quanpan)(?:\.rex|\.v[0-9]+)?$/.test(WidgetMetadata.id))continue;
 if(WidgetMetadata.globalParams.some(param=>param.name===entry.field))continue;
 WidgetMetadata.globalParams.push({name:entry.field,title:entry.label+(provider==='guangya'?' accessToken':' Cookie')+'（非空优先，留空继承共用）',type:'input',value:'',description:'在通用配置中启用对应网盘后使用。'});
}
const cpNPProviderName=providerName,cpNPLineName=playbackLineName;
providerName=function(provider){return CP_NEW_PANS[provider]?.label||cpNPProviderName(provider);};
playbackLineName=function(provider){return CP_NEW_PANS[provider]?.label||cpNPLineName(provider);};
if(typeof rexProviderEnabled==='function'){
 const native=rexProviderEnabled;rexProviderEnabled=function(provider){return cpIsNewPan(provider)?cpCandidateNewProviderEnabled(provider):native(provider);};
}
if(typeof tgsouProviderEnabled==='function'){
 const native=tgsouProviderEnabled;tgsouProviderEnabled=function(provider){return cpIsNewPan(provider)?cpCandidateNewProviderEnabled(provider):native(provider);};
}
if(typeof quanpanProviderEnabled==='function'){
 const native=quanpanProviderEnabled;quanpanProviderEnabled=function(provider){return cpIsNewPan(provider)?cpCandidateNewProviderEnabled(provider):native(provider);};
}
function cpNewPanMergeShares(current,extra){
 for(const share of extra){
  if(!cpCandidateNewProviderEnabled(share.provider))continue;
  const existing=current.find(s=>s.provider===share.provider&&s.shareId===share.shareId&&(!s.passcode||!share.passcode||s.passcode===share.passcode));
  if(existing){if(!existing.passcode&&share.passcode)existing.passcode=share.passcode;}
  else current.push(share);
 }return current;
}
if(typeof parseShareLinks==='function'){
 const native=parseShareLinks;parseShareLinks=function(text){return cpNewPanMergeShares(native(text),cpParseNewPanLinks(text));};
}
const cpNPExtractShares=extractShareLinks;
extractShareLinks=function($){
 const shares=cpNPExtractShares($),elements=$('[data-clipboard-text],a,p,.down-card,.down-card-url').get();
 for(const el of elements){const node=$(el);cpNewPanMergeShares(shares,cpParseNewPanLinks(cpShareExtractionText($,el)));}
 return cpNewPanMergeShares(shares,cpParseNewPanLinks(cpShareExtractionText($,$.root().get(0))));
};
function cpNewPanCatalogKey(share){return [share.provider==="quark"?"share-video-v3":"share",share.provider,share.shareId,share.passcode||'',cpNewPanIdentity(share.provider)].join(':');}
function cpNewPanInvalidateCatalog(share){
 const key=cpNewPanCatalogKey(share);
 if(typeof huajuanInvalidateCache==='function')huajuanInvalidateCache(key);
 if(typeof rexMemoryCache!=='undefined'){const hash=baiduSha1(key);rexMemoryCache.delete(hash);safeStorageSet(CP_COOKIE_ROOT+'catalog.'+hash,'');}
}
async function cpNewPanCatalogCached(share,refresh=false){
 const profile=cpNewPanAssert(share.provider);if(refresh)cpNewPanInvalidateCatalog(share);
 const cache=typeof huajuanCached==='function'?huajuanCached:rexCached;
 const result=await cache(cpNewPanCatalogKey(share),180000,()=>cpNewPanCatalog(share),result=>!share.cpB8ReadToken?.cancelled&&!!result&&Array.isArray(result.list)&&result.list.length>0);
 if(share.cpB8ReadToken?.cancelled)throw cpB6Unused();
 cpCheck(profile);cpNewPanAssert(share.provider);return result;
}
if(typeof huajuanShareCatalog==='function'){
 const native=huajuanShareCatalog;huajuanShareCatalog=function(share,refresh=false){return cpIsNewPan(share.provider)?cpNewPanCatalogCached(share,refresh):native(share,refresh);};
}
if(typeof rexShareCatalog==='function'){
 const native=rexShareCatalog;rexShareCatalog=function(share,refresh=false){return cpIsNewPan(share.provider)?cpNewPanCatalogCached(share,refresh):native(share,refresh);};
}
const cpNPResolveSource=resolvePlaySource;
resolvePlaySource=async function(info,deferredIssues){
 if(!cpIsNewPan(info.provider))return cpNPResolveSource(info,deferredIssues);
 if(!cpCandidateNewProviderEnabled(info.provider))return [];
 const profile=cpNewPanAssert(info.provider),result=await cpNewPanResolve(info);cpCheck(profile);cpNewPanAssert(info.provider);return result;
};
// Discovery support is separate from the upstream search API's cloud_types.
if(typeof qpShare==='function'){
 const native=qpShare;qpShare=function(entry){
  const old=native(entry);if(old||!entry||typeof entry.url!=='string'||/\s/.test(entry.url))return old;
  const shares=cpParseNewPanLinks(entry.url),share=shares[0];if(!share)return null;
  const nearby=String(entry.note||'').match(/(?:提取码|提取密碼|密码|密碼)\s*[:：]?\s*([A-Za-z0-9]{4,8})/);
  if(!share.passcode)share.passcode=entry.password||(nearby&&nearby[1])||'';
  if(typeof share.passcode!=='string'||share.passcode.length>128||/[\x00-\x1f\x7f]/.test(share.passcode))return null;return share;
 };
 const parse=parseQuanpanResults;parseQuanpanResults=function(data,keyword,site){
  const extra=[];for(const provider of Object.keys(CP_NEW_PANS)){const rows=data.merged_by_type?.[provider];if(Array.isArray(rows))extra.push(...rows);}
  return parse(Object.assign({},data,{results:[...(data.results||[]),...extra]}),keyword,site);
 };
}
// The outermost entry includes queueing, discovery and direct preparation in one budget.
// Keep its owner until logical work has drained; raw HTTP may outlive the host timeout,
// but a response must pass the captured owner before any native parser sees it.
let cpResourceOwner=null,cpResourceQueue=Promise.resolve();
const cpResourceParams=new WeakMap();
function cpResourceForwardParams(params,extra){
 const copy=Object.assign({},params,extra),owner=cpResourceParams.get(params);
 if(owner)cpResourceParams.set(copy,owner);return copy;
}
function cpResourceIdentity(owner){
 if(owner.signal?.aborted)throw cpError('ABORTED');
 if(owner.profile&&owner.profile!==baiduSha1(JSON.stringify(cpAccounts())))throw cpError('ACCOUNT_CHANGED');
}
function cpResourceCheck(owner){
 if(!owner)return;
 cpResourceIdentity(owner);
 if(owner.closed||Date.now()>=owner.deadline)throw cpError('OPERATION_TIMEOUT');
}
function cpResourceLines(rows){
 const seen=new Set(),ids=new Set(),result=[];
 for(const row of rows.flat().filter(Boolean)){
  if(!/^https?:\/\//i.test(row.url||''))continue;
  const identity=JSON.stringify([row.id,row.url]);if(seen.has(identity))continue;seen.add(identity);
  const item=JSON.parse(JSON.stringify(row));
  if(ids.has(item.id))item.id+='_'+baiduSha1(identity);ids.add(item.id);result.push(item);
 }
 return result;
}
function cpResourceRequest(method,url,data,options,beforeDispatch,owner=cpResourceOwner){
 cpResourceCheck(owner);
 const bounded=owner?Object.assign({},options,{timeout:Math.max(1,Math.min(Number(options?.timeout)||8000,owner.deadline-Date.now()))}):options;
 if(beforeDispatch)beforeDispatch();
 // Rex helpers discard timeout; request forwards it in seconds to the native bridge.
 return owner&&typeof Widget.http.request==='function'?Widget.http.request(Object.assign({zlibMode:false,decodable:true,base64Data:false},bounded,{url,method:method.toUpperCase(),timeout:bounded.timeout/1000},method==='post'?{data}:{})):method==='get'?Widget.http.get(url,bounded):Widget.http.post(url,data,bounded);
}
function cpResourceHttp(method,url,data,options,beforeDispatch){
 const owner=cpResourceOwner;
 return cpResourceAwait(owner,cpResourceRequest(method,url,data,options,beforeDispatch));
}
function cpResourceAwait(owner,task){
 if(!owner)return task;
 // Race before parsing. The losing raw promise remains observed by Promise.race.
 return Promise.race([task,owner.expired]).then(response=>{cpResourceCheck(owner);return response;},error=>{cpResourceCheck(owner);throw error;});
}
function cpHttpGet(url,options,beforeDispatch){return cpResourceHttp('get',url,null,options,beforeDispatch);}
function cpHttpPost(url,data,options,beforeDispatch){return cpResourceHttp('post',url,data,options,beforeDispatch);}
function cpTmdbGet(path,options){
 // Some native TMDB bridges discard timeout; without host timers this await
 // cannot be independently interrupted. Always fence its late continuation.
 const owner=cpResourceOwner;cpResourceCheck(owner);
 const bounded=owner?Object.assign({},options,{timeout:Math.max(0.001,(owner.deadline-Date.now())/1000)}):options;
 return cpResourceAwait(owner,Widget.tmdb.get(path,bounded));
}
const cpBudgetEntry=loadResource;
loadResource=function(params={}){
 params=Object.assign({},params);
 const manual=decodeLink(params.link)?.action==='play';
 const owner={manual,refresh:params.refresh===true||params.forceRefresh===true,deadline:Date.now()+(manual?30000:Number(cpSetting('indexTimeoutSeconds','10'))*1000),signal:params.signal||null,profile:null,closed:false,snapshot:null};
 let timer;
 if(owner){
  owner.expired=new Promise((_,reject)=>{
   if(typeof setTimeout==='function')timer=setTimeout(()=>{owner.closed=true;reject(cpError('OPERATION_TIMEOUT'));},Math.max(0,owner.deadline-Date.now()));
  });
  owner.expired.catch(()=>{});
 }
 const execute=async()=>{
  cpResourceCheck(owner);
  const previous=cpResourceOwner,deadline=cpDeadline;cpResourceOwner=owner;cpDeadline=owner?owner.deadline:Infinity;
  try{
   bindForwardParams(params);if(owner){owner.profile=cpProfile;owner.betaInitialQuality=cpSetting('quality','auto');owner.betaInitialSubtitles=cpSetting('subtitles','auto');cpResourceParams.set(params,owner);}cpResourceCheck(owner);if(owner)owner.transferRecovery=cpResumeAbandonedTransfers(owner.profile).catch(()=>{});
   let result=await cpModuleQuotaRequired(owner,params,()=>cpBudgetEntry(params));cpResourceCheck(owner);result=await cpPlaybackComplete(owner,result);cpResourceCheck(owner);cpSharedPlaybackCommit(owner,result);cpBetaCommitPlayback(owner,result);return result;
  }finally{cpResourceParams.delete(params);cpResourceOwner=previous;cpDeadline=deadline;}
 };
 const work=cpResourceQueue.then(execute,execute);
 const result=owner?Promise.race([work,owner.expired]).catch(error=>{
  if(error?.code!=='OPERATION_TIMEOUT')throw error;
  owner.closed=true;cpResourceIdentity(owner);
  const rows=cpResourceLines(owner.snapshot?owner.snapshot():[]);
  if(rows.length){cpSharedPlaybackCommit(owner,rows,true);return rows;}
  throw cpError('OPERATION_TIMEOUT');
 }):work;
 const completed=result.then(cpSortDisplayedResources).then(rows=>cpAuthNoticeResult(rows,owner,params),error=>cpAuthNoticeFailure(error,owner,params)).finally(()=>{if(timer!==undefined&&typeof clearTimeout==='function')clearTimeout(timer);return cpWaitForTransferCleanup(owner);});
 cpResourceQueue=Promise.allSettled([work,completed]);return completed;
};
// Public details share native global scopes. Queue them outside an automatic
// owner; internal buildDetailItem discovery and direct preparation still overlap.
const cpBudgetDetail=loadDetail;
loadDetail=function(link,...args){
 const info=decodeLink(link);
 if(info){
  const supported=cpPlaybackPublicDetail(info);
  if(!supported)return Promise.resolve(null);
  if(supported!==info)link=(typeof cpEncodeSelectionNative==='function'?cpEncodeSelectionNative:encodeLink)(supported);
  if(info.action==='play')return cpPlaybackDetail(()=>cpBudgetDetail.call(this,link,...args));
 }
 const execute=()=>cpBudgetDetail.call(this,link,...args),work=cpResourceQueue.then(execute,execute);
 cpResourceQueue=work.catch(()=>{});return work;
};

// Rex uses a flat parameter list. Keep supported drive controls contiguous and
// preserve the relative order of the remaining site/search preferences.
const CP_CONFIG_DRIVES=["credentialSource", "driveQuarkEnabled", "quarkCookie", "quarkQuality", "driveBaiduEnabled", "baiduCookie", "drive115Enabled", "cookie115", "driveUcEnabled", "drive123Enabled", "driveGuangyaEnabled", "guangyaRefreshToken", "driveYidongEnabled", "quality"];
const CP_CONFIG_CREDENTIALS={quarkCookie:["夸克 Cookie","填写夸克网页登录 Cookie"], baiduCookie:["百度 Cookie","填写百度网页登录 Cookie"], cookie115:["115 Cookie","填写 115 网页登录 Cookie"], guangyaAuth:["光鸭访问令牌","填写 accessToken"], guangyaRefreshToken:["光鸭刷新令牌","填写光鸭 refreshToken，模块自动获取访问令牌并续期"], guangyaDeviceId:["光鸭设备号","填写 deviceId；留空使用默认设备号"]};
for(const provider of ["guangya"]){
 const index=WidgetMetadata.globalParams.findIndex(param=>param.name===provider+"Auth");
 if(index>=0)for(const [offset,suffix] of (provider==="guangya"?["RefreshToken"]:["RefreshToken","DeviceId"]).entries()){
  const name=provider+suffix;if(!WidgetMetadata.globalParams.some(param=>param.name===name))WidgetMetadata.globalParams.splice(index+offset+1,0,{name,title:CP_CONFIG_CREDENTIALS[name][0],type:"input",value:""});
 }
}
WidgetMetadata.globalParams=WidgetMetadata.globalParams.filter(param=>!['guangyaAuth','guangyaDeviceId'].includes(param.name));

for(const param of WidgetMetadata.globalParams){
 param.title=param.title.replace(/^(?:通用|全盘\/TG)\s*·\s*/,"");
 const entry=CP_CONFIG_CREDENTIALS[param.name];
 if(entry){
  param.title=entry[0];
  param.placeholders=[{title:entry[1]+(WidgetMetadata.modules.some(module=>module.id==="saveAccounts")?"":param.name.startsWith("guangya")?"；留空使用通用光鸭配置":("；留空使用通用配置")),value:""}];
  delete param.description;
 }
 if(param.name==="credentialSource")param.enumOptions=[{title:"共用账号",value:"shared"},{title:"仅本模块",value:"local"}];
 if(param.name==="driveYidongEnabled")param.title="移动网盘";
 if(param.name.startsWith("drive")&&param.name.endsWith("Enabled"))delete param.description;
 if(param.name==="indexTimeoutSeconds"){
  param.title="资源匹配超时（秒）";param.placeholders=[{title:"5～30 秒，默认 10",value:""}];delete param.description;
 }
}
WidgetMetadata.globalParams.sort((a,b)=>{
 const left=CP_CONFIG_DRIVES.indexOf(a.name),right=CP_CONFIG_DRIVES.indexOf(b.name);
 return (left<0?Infinity:left)-(right<0?Infinity:right);
});

// B3 only: successful-path preparation, preserving final selection and order.
function cpBetaSourceKey(source){const v=source.videoInfo||{};return JSON.stringify([source.provider||'quark',v.shareId,v.passcode||'',String(v.fid)]);}
function cpBetaPrepareMovies(descriptor,files,operation){
 if(!files.length)return;
 const prepared=operation.betaPrepared||(operation.betaPrepared=new Map());
 for(const file of files){
  const source=cpCandidateSource(descriptor,file),key=cpBetaSourceKey(source);
  if(prepared.has(key))continue;
  const entry={issues:[]};prepared.set(key,entry);
  entry.task=cpTrackRead(cpBetaQueueSource(source.provider,async()=>{
   try{return {items:await cpPlaybackResolveOwned(source,entry.issues)};}catch(error){return {error};}
  }));
 }
}
async function cpBetaResolvePrepared(source,issues,operation){
 const entry=operation.betaPrepared?.get(cpBetaSourceKey(source));
 if(!entry)return await cpPlaybackResolveOwned(source,issues);
 const outcome=await entry.task;
 if(issues)issues.push(...entry.issues);else cpApplyCandidateIssues(entry.issues);
 if(outcome.error)throw outcome.error;
 return outcome.items;
}
const cpBetaSourceWaiting=[],cpBetaSourceRunning=new Map();let cpBetaSourceActive=0;
function cpBetaPumpSources(){
 for(let i=0;i<cpBetaSourceWaiting.length&&cpBetaSourceActive<4;){
  const job=cpBetaSourceWaiting[i],count=cpBetaSourceRunning.get(job.provider)||0;
  if(count>=(['quark', 'uc', 'baidu', '115', 'yidong', 'guangya'].includes(job.provider)?2:1)){i++;continue;}
  cpBetaSourceWaiting.splice(i,1);cpBetaSourceActive++;cpBetaSourceRunning.set(job.provider,count+1);
  Promise.resolve().then(()=>{cpCheck(job.profile);return job.work();}).then(job.resolve,job.reject).finally(()=>{
   cpBetaSourceActive--;cpBetaSourceRunning.set(job.provider,(cpBetaSourceRunning.get(job.provider)||1)-1);cpBetaPumpSources();
  });
 }
}
function cpBetaQueueSource(provider,work){const profile=cpActiveProfile||cpProfile;return new Promise((resolve,reject)=>{cpBetaSourceWaiting.push({provider,profile,work,resolve,reject});cpBetaPumpSources();});}
async function cpBetaRunSources(items,work){
 let cursor=0,failure;
 const worker=async()=>{while(!failure&&cursor<items.length){const item=items[cursor++];try{await cpBetaQueueSource(item.provider||'quark',()=>work(item));}catch(error){failure=failure||error;}}};
 await Promise.all([worker(),worker()]);
 if(failure)throw failure;
}

// Directory lookup/creation and transfer acknowledgement remain one mutation owner.
const cpBetaSaveNative=saveShareFile;let cpBetaMutationQueue=Promise.resolve();
saveShareFile=function(video){
 const profile=cpActiveProfile||cpProfile;
 const task=cpBetaMutationQueue.then(()=>{cpCheck(profile);return cpBetaSaveNative(video);});
 cpBetaMutationQueue=task.catch(()=>{});return cpTrackRead(task);
};
const cpBetaOriginNative=cpOrigin;
cpOrigin=function(fid){return cpScheduleRead('quark',()=>cpBetaOriginNative(fid));};
const cpBetaPlayUrlNative=getPlayUrl;
getPlayUrl=function(fid){return cpScheduleRead('quark',()=>cpBetaPlayUrlNative(fid));};

// Only confirmed root preparation is reused, within the current operation.
const cpBetaEnsureFolderNative=cpNPEnsureFolder;
cpNPEnsureFolder=function(provider,name,parentId,profile){
 if(name!==CACHE_FOLDER||parentId!=='')return cpBetaEnsureFolderNative(provider,name,parentId,profile);
 return cpReadReuse(provider,cpNewPanIdentity(provider),'','beta-root:'+name,
  ()=>cpBetaEnsureFolderNative(provider,name,parentId,profile),fid=>typeof fid==='string'&&!!fid&&!['0','undefined','null'].includes(fid));
};

// Native URL getters keep the existing global four / provider two request slots.
// Memoize exact file reads only for this operation, including repeated subtitles.
// One native recovery flow per exact read, including empty/error outcomes.
// This map dies with the operation; no failure enters persistent caches.
// A directory retry owns only the URL outcomes that it created. Token/auth
// reuse belongs to the native readers and is deliberately outside this ledger.
function cpBetaReadAttempt(){
 return {operation:cpReadOperation,owner:cpResourceOwner,discarded:false,seen:new Set(),outcomes:new Map()};
}
function cpBetaCheckReadAttempt(attempt){
 if(!attempt)return;
 if(attempt.discarded||cpReadOperation!==attempt.operation)throw cpB6Unused();
 cpResourceCheck(attempt.owner);
}
function cpBetaDiscardReadAttempt(attempt){
 if(!attempt||attempt.discarded)return;
 attempt.discarded=true;
 const outcomes=attempt.operation?.betaReadOutcomes;
 for(const [key,task] of attempt.outcomes)if(outcomes?.get(key)===task)outcomes.delete(key);
 attempt.outcomes.clear();
}
function cpBetaReadOutcome(provider,shareId,passcode,label,work,attempt){
 const operation=cpReadOperation,profile=cpActiveProfile||cpProfile;
 const check=()=>{cpCheck(profile);cpBetaCheckReadAttempt(attempt);};
 check();
 if(!operation)return Promise.resolve().then(()=>{check();return work();}).then(value=>{check();return value;});
 const outcomes=operation.betaReadOutcomes||(operation.betaReadOutcomes=new Map()),key=cpReadKey(provider,shareId,passcode,label);
 if(!outcomes.has(key)){
  const task=Promise.resolve().then(()=>{check();return work();}).then(value=>({value}),error=>({error}));
  outcomes.set(key,task);
  if(attempt)attempt.outcomes.set(key,task);
  cpTrackRead(task,operation);
 }
 return outcomes.get(key).then(outcome=>{check();if(outcome.error)throw outcome.error;return outcome.value;});
}
function cpBetaMemoGetter(provider,native){return function(info,attempt){
 const v=info.videoInfo||{},key=JSON.stringify([v.fid,v.shareId,v.shareid,v.uk,v.stoken,v.share_fid_token,v.passcode]);
 return cpBetaReadOutcome(provider,v.shareId,v.passcode,'beta-file:'+key,()=>native(info),attempt);
};}
getUcResource=cpBetaMemoGetter('uc',getUcResource);
getBaiduResource=cpBetaMemoGetter('baidu',getBaiduResource);
get115Resource=cpBetaMemoGetter('115',get115Resource);
const cpBetaSubtitlesNative=cpSubtitles;
cpSubtitles=async function(info,profile,deferredIssues,policy){
 const provider=info.provider||'quark';
 if(!['uc','baidu','115'].includes(provider))return await cpBetaSubtitlesNative(info,profile,deferredIssues,policy);
 const v=info.videoInfo||{},keys=[v.shareId],files=[];
 if(provider==='baidu')keys.push(String(v.shareId||'').replace(/^1/,''),'id:'+v.shareid);
 for(const share of keys){const record=cpRead('subtitles:'+profile+':'+provider+':'+baiduSha1(String(share)));if(record&&record.expires>Date.now())files.push(...record.files);}
 const selected=cpMatchSubtitles(v,files),rows=[],issues=selected.map(()=>[]);let cursor=0,stop=false;
 const worker=async()=>{while(!stop&&cursor<selected.length){
  const index=cursor++,sub=Object.assign({},v,selected[index]);
  try{
   cpCheck(profile);const sinfo=cpSubtitleInfo(sub.file_name),source={provider,videoInfo:sub};
   const resources=await cpSubtitleRead(provider,source,profile,policy);
   cpCheck(profile);const row=resources?.find(r=>r.url);
   if(row)rows[index]={url:row.url,headers:row.headers||row.customHeaders||{},name:sub.file_name,...(sinfo.language?{language:sinfo.language}:{}),isDefault:false};
  }catch(error){
   cpCheck(profile);if(['AUTH_FAILED','RATE_LIMITED','TRANSFER_UNCERTAIN'].includes(error?.code)){stop=true;(policy?.issue||cpCandidateIssue)(provider,error.code,false,issues[index]);}
  }
 }};
 // Start after the video's getter has claimed its native slot.
 await Promise.all([worker(),worker()]);
 for(const list of issues)if(deferredIssues)deferredIssues.push(...list);else cpApplyCandidateIssues(list);
 return rows.filter(Boolean);
};

// Short successful URL reuse is separate from the 24-hour raw directory index.
// Stage until the complete public result accepts the resource; never commit late
// successes from expired shares, cancelled owners or failed final selection.
const CP_BETA_PLAY_TTL=30000;
let cpBetaPlayGeneration=0;
function cpBetaPlayKey(info){
 const v=info.videoInfo||{};if(!v.shareId||!v.fid)return null;
 return 'beta-b3-play:'+baiduSha1(JSON.stringify([cpActiveProfile||cpProfile,info.provider||'quark',v.shareId,String(v.fid),v.passcode||'',v.file_name,cpParent(v),cpSetting('quality','auto'),cpSetting('subtitles','auto'),ensureCookie()]));
}
function cpBetaValidRows(rows){return Array.isArray(rows)&&rows.length>0&&rows.every(row=>row&&/^https?:\/\//i.test(row.url||'')&&(!row.subtitles||row.subtitles.every(sub=>/^https?:\/\//i.test(sub.url||''))));}
function cpBetaPlayUntil(rows,at){
 let until=at+CP_BETA_PLAY_TTL;
 for(const row of rows)for(const item of [row,...(row.subtitles||[])]){
  try{const url=new URL(item.url);for(const name of ['expires','expire','e']){
   const value=url.searchParams.get(name);if(/^\d{10,13}$/.test(value||''))until=Math.min(until,Number(value)*(value.length===10?1000:1)-5000);
  }const auth=url.searchParams.get('auth_key');if(/^\d{10}-/.test(auth||''))until=Math.min(until,Number(auth.slice(0,10))*1000-5000);}catch(_){return at;}
 }
 return until;
}
function cpBetaDiscardShare(provider,shareId){
 const owner=cpResourceOwner;if(owner)(owner.betaExpired||(owner.betaExpired=new Set())).add(JSON.stringify([provider,shareId]));
 for(const key of cpRead('beta-b3-play-keys')||[]){const entry=cpRead(key);if(entry?.provider===provider&&String(entry.shareId)===String(shareId))cpWrite(key,null);}
}
function cpBetaClearPlayback(){cpBetaPlayGeneration++;for(const key of cpRead('beta-b3-play-keys')||[])cpWrite(key,null);cpWrite('beta-b3-play-keys',[]);}
function cpBetaCommitPlayback(owner,result){
 if(!owner||!Array.isArray(result))return;cpResourceCheck(owner);
 if(owner.betaInitialQuality!==cpSetting('quality','auto')||owner.betaInitialSubtitles!==cpSetting('subtitles','auto'))return;
 const urls=new Set(result.map(row=>row.url)),now=Date.now();
 for(const entry of owner.betaPlayback||[]){
  if(entry.generation!==cpBetaPlayGeneration||entry.expires<=now||!urls.has(entry.rows[0].url)||owner.betaExpired?.has(JSON.stringify([entry.provider,entry.shareId])))continue;
  cpWrite(entry.key,entry);let keys=(cpRead('beta-b3-play-keys')||[]).filter(key=>key!==entry.key);keys.push(entry.key);
  while(keys.length>64)cpWrite(keys.shift(),null);cpWrite('beta-b3-play-keys',keys);
 }
}
const cpBetaResolveNative=resolvePlaySource;
resolvePlaySource=async function(info,deferredIssues){
 const owner=cpResourceOwner,profile=cpActiveProfile||cpProfile,provider=info.provider||'quark';cpCheck(profile);cpResourceCheck(owner);
 if(!cpDriveEnabled(provider)||cpBlockedProviders.has(provider))return [];
 const manualTransferEpoch=cpManualTransferPlayEpoch(provider),key=cpManualTransferPlayKey(cpBetaPlayKey(info),manualTransferEpoch),generation=cpBetaPlayGeneration,automatic=!!owner&&!owner.manual&&!owner.refresh,quality=cpSetting('quality','auto'),subtitles=cpSetting('subtitles','auto'),issueCount=deferredIssues?.length||0;
 if(key){
  if(!automatic)cpWrite(key,null);
  else{const cached=cpRead(key),now=Date.now();if(cached&&cached.at<=now&&cached.expires>now&&cached.expires-cached.at<=CP_BETA_PLAY_TTL&&cpBetaValidRows(cached.rows)&&cpBetaPlayUntil(cached.rows,now)>now)return JSON.parse(JSON.stringify(cached.rows));}
 }
 const rows=await cpBetaResolveNative(info,deferredIssues);cpCheck(profile);cpResourceCheck(owner);
 const currentKey=cpManualTransferPlayKey(cpBetaPlayKey(info),manualTransferEpoch);
 if(automatic&&currentKey&&manualTransferEpoch===cpManualTransferPlayEpoch(provider)&&generation===cpBetaPlayGeneration&&quality===cpSetting('quality','auto')&&subtitles===cpSetting('subtitles','auto')&&!cpBlockedProviders.has(provider)&&(deferredIssues?.length||0)===issueCount&&cpBetaValidRows(rows)){
  const at=Date.now(),expires=cpBetaPlayUntil(rows,at);
  (owner.betaPlayback||(owner.betaPlayback=[])).push({key:currentKey,provider,shareId:info.videoInfo.shareId,at,expires,generation,rows:JSON.parse(JSON.stringify(rows))});
 }
 return rows;
};
if(typeof qpInvalidateShareCatalog==='function'){
 const native=qpInvalidateShareCatalog;qpInvalidateShareCatalog=function(share,...args){cpBetaDiscardShare(share.provider||'quark',share.shareId,args[0]);return native(share,...args);};
}
if(typeof clearRexCatalogCache==='function'){
 const native=clearRexCatalogCache;clearRexCatalogCache=async function(...args){cpBetaClearPlayback();return await native(...args);};
}
if(typeof clearHuajuanCache==='function'){
 const native=clearHuajuanCache;clearHuajuanCache=async function(...args){cpBetaClearPlayback();return await native(...args);};
}

// B6: only read-only speculation; final native selection remains authoritative.
function cpB6Unused(){const error=new Error('Unused read preparation');error.code='BETA_READ_UNUSED';return error;}
function cpB6Token(){
 let close;const token={cancelled:false,used:false,closed:new Promise(resolve=>{close=resolve;})};
 token.cancel=()=>{if(!token.cancelled){token.cancelled=true;close();}};return token;
}
function cpB6Await(token,task){
 if(!token)return task;
 return Promise.race([task,token.closed.then(()=>{throw cpB6Unused();})]).then(value=>{if(token.cancelled)throw cpB6Unused();return value;});
}
function cpB6DetailOptions(info){return info?.cpB6DetailToken?{cpB6Token:info.cpB6DetailToken}:undefined;}
const cpB6HttpGetNative=cpHttpGet;
cpHttpGet=function(url,options,beforeDispatch){
 const token=options?.cpB6Token;if(!token)return cpB6HttpGetNative(url,options,beforeDispatch);
 if(token.cancelled)return Promise.reject(cpB6Unused());
 const clean=Object.assign({},options);delete clean.cpB6Token;
 // Stop before HTML decoding, parsing, page caching or candidate admission.
 return cpB6Await(token,cpB6HttpGetNative(url,clean,beforeDispatch));
};

function cpB6CatalogKey(share){return JSON.stringify([share.provider,share.shareId,share.passcode||'']);}
function cpB6EmitFile(provider,share,file,position){
 const listeners=cpReadOperation?.betaCatalogs?.get(cpB6CatalogKey(Object.assign({},share,{provider})));
 if(listeners)for(const notify of listeners)notify(file,position);
}
async function cpB6ReadCatalog(params,share,work){
 const operation=cpReadOperation;
 if(!operation||!['uc', 'baidu', '115', 'yidong'].includes(share.provider))return await work();
 const map=operation.betaCatalogs||(operation.betaCatalogs=new Map()),key=cpB6CatalogKey(share),seen=new Set(),attempts=new Set();
 const listeners=map.get(key)||new Set();map.set(key,listeners);
 const quanpan=typeof qpSelectVideo==='function',limit=quanpan?1:2;
 let ambiguity=params.cpFileContextAmbiguous,match=cpCreateMatchingFileMatcher(params);
 const rolling=!quanpan&&['uc','baidu','115'].includes(share.provider)?cpB11Rolling(share.provider,operation):null;
 const notify=(file,position)=>{
  // The existing Quanpan ordered-directory emitter lends this proof only
  // synchronously. Unscoped roots and ordinary preparation retain their ledger.
  const attempt=quanpan&&['uc','baidu','115'].includes(share.provider)?share.cpTargetDirectory?.cpTargetObservation?.preparing?.attempt:null;
  const prepared=attempt?attempt.seen:seen;
  if(attempt){cpBetaCheckReadAttempt(attempt);attempts.add(attempt);}
  if(cpReadOperation!==operation||!rolling&&prepared.size>=limit||cpBlockedProviders.has(share.provider)||!cpDriveEnabled(share.provider))return;
  const observed=share.cpTargetDirectory?.cpTargetObservation?.preparing;
  if(observed)file=Object.assign({},file,{parentPath:cpCoverageNormalize(file.parentPath||observed.path)});
  // Directory discovery can make the live rule ambiguous between pages.
  if(ambiguity!==params.cpFileContextAmbiguous){ambiguity=params.cpFileContextAmbiguous;match=cpCreateMatchingFileMatcher(params);}
  const matches=match(file).matched;
  if(!matches||prepared.has(String(file.fid)))return;
  if(quanpan){
   // A later page can contain a larger movie or an earlier BFS episode.
   // Only the first matching root episode is already the final selection.
   if(params.type==='movie'){
    
    return;
   }
   if(!position?.root&&!observed)return;
  }
  prepared.add(String(file.fid));
  const info={provider:share.provider,videoInfo:Object.assign({},file,{passcode:file.passcode||share.passcode||''}),qpFreshCatalog:true};
  if(rolling){rolling.offer(info);return;}
  // Do not resolve subtitles until the complete directory has been observed.
  const task=Promise.resolve().then(()=>{
   cpBetaCheckReadAttempt(attempt);cpCheck(cpActiveProfile||cpProfile);if(cpBlockedProviders.has(share.provider)||!cpDriveEnabled(share.provider))return [];
   return share.provider==='uc'?getUcResource(info,attempt):share.provider==='baidu'?getBaiduResource(info,attempt):share.provider==='115'?get115Resource(info,attempt):cpNewPanResolve(info);
  });cpTrackRead(task,operation).catch(()=>{});
 };
 listeners.add(notify);
 try{return await work();}
 catch(error){for(const attempt of attempts)cpBetaDiscardReadAttempt(attempt);throw error;}
 finally{if(rolling)rolling.close();listeners.delete(notify);if(!listeners.size)map.delete(key);}
}
const cpB6NPItemNative=cpNPItem;
cpNPItem=function(share,...args){const file=cpB6NPItemNative(share,...args);cpB6EmitFile(share.provider,share,file,{root:args[3]===''});return file;};
const cpB6NPResolveNative=cpNewPanResolve;
cpNewPanResolve=function(info){
 if(!['yidong'].includes(info.provider))return cpB6NPResolveNative(info);
 const v=info.videoInfo||{},key=JSON.stringify([v.fid,null,v.path,v.parentPath]);
 return cpBetaReadOutcome(info.provider,v.shareId,v.passcode,'b6-file:'+key,()=>cpB6NPResolveNative(info));
};

if(typeof panMonitorSites==='function'){
 const serialPrepare=panPrepareSite;
 panPrepareSite=async function(params,probe){
  const input=params&&typeof params==='object'?params:{};
  const configured=Object.prototype.hasOwnProperty.call(input,'site')?String(input.site||''):String(safeStorageGet(STORAGE_SITE_KEY+'.manual')||'');
  let previous;try{previous=JSON.parse(safeStorageGet(STORAGE_SITE_KEY+'.resolved')||'null');}catch(_){}
  // Manual domains, healthy resolved caches and non-search entries stay native.
  if(configured||!probe||previous?.expires>Date.now())return await serialPrepare(params,probe);
  if(Object.prototype.hasOwnProperty.call(input,'site'))safeStorageSet(STORAGE_SITE_KEY+'.manual','');
  if(panMonitorPending)return await panMonitorPending;
  const profile=cpActiveProfile||cpProfile,seed=panOrigin(previous?.site)||PAN_FALLBACKS.map(panOrigin).find(Boolean);
  if(!seed)return await serialPrepare(params,probe);
  let finished=false;const reads=new Map();
  const verify=site=>{
   if(!site||finished)return Promise.resolve(null);
   if(!reads.has(site))reads.set(site,(async()=>{
    try{
     cpCheck(profile);let ok=false;
     try{ok=await probe(site);}catch(error){if(['ABORTED','ACCOUNT_CHANGED','OPERATION_TIMEOUT','AUTH_FAILED','RATE_LIMITED'].includes(error?.code))throw error;}
     cpCheck(profile);if(ok)return site;
     if(finished)return null;
     // An empty search is not a dead domain: retain native home validation so
     // later alias searches can still use a healthy site.
     const response=await cpHttpGet(site+'/',{timeout:8000,headers:{'User-Agent':UA}});
     cpCheck(profile);return /(?:\/vod\/detail\/|\/voddetail\/|module-item-pic)/i.test(panDecodePage(response.data))?site:null;
    }
    catch(error){if(['ABORTED','ACCOUNT_CHANGED','OPERATION_TIMEOUT','AUTH_FAILED','RATE_LIMITED'].includes(error?.code))throw error;return null;}
   })());
   return reads.get(site);
  };
  panMonitorPending=(async()=>{
   const monitoring=panMonitorSites(),first=verify(seed);
   const rest=monitoring.then(async sites=>{
    const record=sites[PAN_SITE_NAME]||{};
    const urls=[record.best_url,...(record.urls||[]).filter(x=>x.has_keyword!==false).map(x=>x.url),previous?.site,...PAN_FALLBACKS];
    for(const site of Array.from(new Set(urls.map(panOrigin).filter(site=>site&&site!==seed)))){
     if(finished)return null;
     const found=await verify(site);if(found)return found;
    }
    return await first;
   });
   const site=await Promise.race([first.then(value=>value||rest),rest.then(value=>value||first)]);
   cpCheck(profile);if(!site)throw new Error(PAN_SITE_NAME+'当前域名均无法访问，请稍后重试或手动指定域名');
   finished=true;safeStorageSet(STORAGE_SITE_KEY,site);safeStorageSet(STORAGE_SITE_KEY+'.resolved',JSON.stringify({site,expires:Date.now()+3600000}));return site;
  })();
  try{return await panMonitorPending;}finally{finished=true;panMonitorPending=null;}
 };
}

// B7: no alternate-name site searches. Trusted names stay inside matching.
async function cpB7TrustedTitles(params){
 if(typeof cpTrustedTitles==='function')return await cpTrustedTitles(params);
 // Quanpan already has one-query discovery. Supplement only a known TMDB ID,
 // through the Rex bridge, using the same verified identity/cache as the peers.
 const id=String(params.tmdbId||params.tmdbID||''),type=params.type==='movie'?'movie':'tv',season=Number(params.season||1);
 const name=params.seriesName||params.title||params.name||'',requested=cpRequestedYear(params),profile=cpActiveProfile||cpProfile;
 if(!/^\d+$/.test(id)||!Widget.tmdb?.get||requested.conflict)return [];
 const signature=JSON.stringify([4,id,type,season,name,requested.year,params.imdbId||'']),key='identity:'+baiduSha1(signature);
 const valid=record=>record&&record.signature===signature&&record.expires>Date.now()&&Array.isArray(record.titles)&&record.titles.length<=16&&record.titles.every(t=>typeof t==='string'&&t.length<=200);
 try{
  const record=await cpBetaReadOutcome('identity',signature,'','b7-titles',async()=>{
   let cached=cpRead(key);try{const raw=Widget.sharedCache?.get('catpaw.upstream-enhanced.identity.v1',key);if(raw)cached=JSON.parse(raw);}catch(_){}
   if(valid(cached)&&(!params.cpSiteRead||Object.hasOwn(cached,'seasonYear')))return cached;
   const d=await cpTmdbGet('/'+type+'/'+id,{params:{language:'zh-CN',append_to_response:'alternative_titles,translations,external_ids'}});cpCheck(profile);
   if(String(d?.id)!==id)return null;
   const year=Number((d.first_air_date||d.release_date||'').slice(0,4)),seasonYear=Number((d.seasons||[]).find(s=>s.season_number===season)?.air_date?.slice(0,4));
   if(requested.year&&![year,seasonYear].includes(requested.year)||params.imdbId&&d.external_ids?.imdb_id&&params.imdbId!==d.external_ids.imdb_id)return null;
   const countries=new Set(['CN','TW','HK','SG','US','GB',...(d.origin_country||[]),...(d.production_countries||[]).map(c=>c.iso_3166_1)]);
   const native=[d.name||d.title,d.original_name||d.original_title,...(d.translations?.translations||[]).filter(t=>['zh','en',d.original_language].includes(t.iso_639_1)).map(t=>t.data?.name||t.data?.title),...(d.alternative_titles?.results||d.alternative_titles?.titles||[]).filter(t=>!t.iso_3166_1||countries.has(t.iso_3166_1)).map(t=>t.title)].filter(t=>typeof t==='string'&&t.trim()&&t.length<=200&&!/[\x00-\x1f\x7f]/.test(t));
   const supplied=[params.originalName,params.originalTitle,...(Array.isArray(params.alternativeTitles)?params.alternativeTitles:[])].filter(t=>typeof t==='string'&&t.trim());
   if(!native.concat(supplied).some(t=>cpTitlesEqual(t,name)))return null;
   const record={signature,expires:Date.now()+300000,titles:[...new Set(cpRelevanceTitles(params).concat(native))].slice(0,16),originalTitle:d.original_name||d.original_title,seriesYear:year,seasonYear:seasonYear||null};
   cpCheck(profile);cpWrite(key,record);try{Widget.sharedCache?.set('catpaw.upstream-enhanced.identity.v1',key,JSON.stringify(record));}catch(_){}return record;
  });
  return record?.titles||[];
 }catch(_){cpCheck(profile);return [];}
}

let cpB7SearchMatches;

async function cpB7SelectVideo(files,params,titles=[]){
 const matching=Object.assign({},params,{alternativeTitles:[...new Set(cpRelevanceTitles(params).concat(titles||[]))]});
 const selected=qpSelectVideo(files,matching);
 const largerUnknown=params.type==='movie'&&selected&&files.some(file=>isVideoFile(file)&&Number(file.size||0)>Number(selected.size||0)&&!cpMovieVideoMatches(file,matching,matching.alternativeTitles));
 if(selected&&!largerUnknown||!files.length)return selected;
 matching.alternativeTitles.push(...await cpB7TrustedTitles(params));
 return qpSelectVideo(files,matching);
}

const cpB7SearchTitleNative=cpSearchTitleMatches;
cpSearchTitleMatches=function(value,params){
 if(cpB7SearchTitleNative(value,params))return true;
 if(params.type==='movie')return false;
 // A fully recognized quality/update suffix may touch a bracketed year.
 // Keep that year, title, sequel and season for the native identity predicate.
 const match=/^(.+?[（(]\s*(?:19|20)\d{2}\s*[）)])[ ._-]*(?:[248]K|\d{3,4}P)[ ._-]*(?:高码(?:率)?)?[ ._-]*(?:(?:更新(?:至|到)?|全)\s*\d+\s*[集话]|已完结|完结)?$/i.exec(String(value||'').trim());
 return !!match&&cpB7SearchTitleNative(match[1],params);
};

// Private token handling for anonymous Yidong POST catalog reads only.
const cpB8HttpPostNative=cpHttpPost;
cpHttpPost=function(url,data,options,beforeDispatch){
 const token=options?.cpB6Token;if(!token)return cpB8HttpPostNative(url,data,options,beforeDispatch);
 if(token.cancelled)return Promise.reject(cpB6Unused());
 const clean=Object.assign({},options);delete clean.cpB6Token;
 return cpB6Await(token,cpB8HttpPostNative(url,data,clean,beforeDispatch));
};

// B8: independent folder work overlaps; final native breadth-first order is stable.
async function cpB8Walk(provider,root,read,child,onFile,profile,max=1001,readToken){
 const check=()=>{if(readToken?.cancelled)throw cpB6Unused();cpNPGuard(provider,profile);};
 const nodes=new Map(),queue=[];let active=0,failure;
 return new Promise((resolve,reject)=>{
  const discover=folder=>{
   check();const key=String(folder.id);if(nodes.has(key))return;
   if(nodes.size>=max)throw cpError('UPSTREAM_ERROR');
   const node={...folder,items:[]};nodes.set(key,node);queue.push(node);pump();
  };
  function finish(){
   if(active||queue.length&&!failure)return;
   if(failure){reject(failure);return;}
   const result=[],pending=[root],visited=new Set();
   for(let i=0;i<pending.length;i++){
    const folder=pending[i],key=String(folder.id);if(visited.has(key))continue;visited.add(key);
    for(const item of nodes.get(key).items){const next=child(item,folder);if(next)pending.push(next);else result.push({item,path:folder.path});}
   }
   resolve(result);
  }
  function pump(){
   while(!failure&&active<2&&queue.length){
    const node=queue.shift();active++;
    Promise.resolve().then(()=>{check();return read(node,items=>{
     if(failure)throw failure;check();
     for(const item of items){node.items.push(item);const next=child(item,node);if(next)discover(next);else if(onFile)onFile(item,node.path);}
    });}).catch(error=>{failure=failure||error;queue.length=0;}).finally(()=>{active--;pump();finish();});
   }
  }
  discover(root);
 });
}
function cpB8Folder(item,parent,id,name,extra){return Object.assign({id:String(id),path:[parent.path,name||''].filter(Boolean).join('/'),depth:(parent.depth||0)+1},extra);}
function cpB8Files(rows,build,key){const seen=new Set(),list=[];for(const row of rows){const id=String(key(row.item));if(seen.has(id))continue;seen.add(id);const file=build(row.item,row.path);if(file)list.push(file);}return {list};}


cpNPGuangyaCatalog=async function(share,profile){
 const token=await cpNPGuangyaShareToken(share,profile);
 const child=(item,parent)=>Number(item.resType)===2?cpB8Folder(item,parent,item.fileId||item.id||item.resId,item.fileName||item.name):null;
 const rows=await cpTargetB8Walk(cpTargetFilter(share.cpTargetDirectory,item=>Number(item.resType)===1&&(Number(item.fileType)===2||/^video\//i.test(item.mineType||item.mimeType||"")||cpNPVideo(item.fileName||item.name))),'guangya',{id:'',path:'',depth:0},(folder,emit,cpTargetToken)=>cpNPGuangyaPages(folder.id,token,false,profile,emit,cpTargetToken,share.cpTargetDirectory),child,null,profile);
 return cpB8Files(rows,(item,path)=>Number(item.resType)===1&&(Number(item.fileType)===2||/^video\//i.test(item.mineType||item.mimeType||'')||cpNPVideo(item.fileName||item.name))?cpNPItem(share,item.fileId||item.id||item.resId,item.fileName||item.name,item.fileSize||item.size,path):null,x=>x.fileId||x.id||x.resId);
};
cpNPYidongCatalog=async function(share,profile){
 const child=(item,parent)=>item.cpB8Folder?cpB8Folder(item,parent,item.caID,item.caName||item.catalogName):null;
 const build=(item,path)=>Number(item.coType)===3||cpNPVideo(item.coName)?cpNPItem(share,item.coID,item.coName,item.coSize,path,{path:item.path||''}):null;
 const read=async(folder,emit,cpTargetToken)=>{
  const readToken=cpTargetToken||share.cpB8ReadToken;
  const pages=new Set();
  for(let page=1;;page++){
   cpCoveragePage(share.cpTargetDirectory);
   cpNPGuard('yidong',profile);cpNPLimit(page);
   const data=await cpNPYidongRequest('getOutLinkInfoV6',{getOutLinkInfoReq:{account:'',linkID:share.shareId,passwd:share.passcode||'',caSrt:0,coSrt:0,srtDr:1,bNum:page,pCaID:folder.id,eNum:200},commonAccountInfo:{account:'',accountType:1}},true,false,profile,readToken);
   if(readToken?.cancelled)throw cpB6Unused();
   const folders=Array.isArray(data.caLst)?data.caLst:[],files=Array.isArray(data.coLst)?data.coLst:[];
   if(!Array.isArray(data.caLst)&&!Array.isArray(data.coLst))throw cpError('UPSTREAM_ERROR');
   cpNPSeenPage(folders.concat(files),pages,x=>x.caID?'d:'+x.caID:'f:'+x.coID);
   emit(folders.filter(x=>x.caID).map(item=>Object.assign({},item,{cpB8Folder:true})).concat(files.filter(x=>x.coID)));
   if(folders.length+files.length<200)break;
  }
 };
 const rows=await cpTargetB8Walk(cpTargetFilter(share.cpTargetDirectory,item=>Number(item.coType)===3||cpNPVideo(item.coName)),'yidong',{id:'root',path:'',depth:0},read,child,build,profile,1001,share.cpB8ReadToken);
 return cpB8Files(rows,build,x=>x.coID);
};


// Share tokens are reusable only after verification in this operation. Raw
// 24-hour catalog entries (including video.passCodeToken) cannot seed this map.
function cpBetaShareTokenKey(provider,share){return cpReadKey(provider,share.shareId,share.passcode,'beta-share-token');}
function cpBetaRememberShareToken(provider,share,token,profile){
 cpNPGuard(provider,profile);if(token&&cpReadOperation)cpReadOperation.set(cpBetaShareTokenKey(provider,share),Promise.resolve(token));
}

const cpBetaGuangyaShareTokenNative=cpNPGuangyaShareToken;
cpNPGuangyaShareToken=function(share,profile){return cpReadReuse('guangya',share.shareId,share.passcode,'beta-share-token',()=>cpBetaGuangyaShareTokenNative(share,profile));};

// Auth is independent of share contents. Unused speculation is cancellable and
// never enters the operation's mandatory pending set or persistent storage.



const cpB8ReadCatalogNative=cpB6ReadCatalog;
cpB6ReadCatalog=function(params,share,work){return cpB8ReadCatalogNative(params,share,work);};

// Only providers with token-aware anonymous catalog requests may speculate.
// No streamed file getter runs until validity and access attributes are approved.
async function cpB8CheckedCatalog(share,cached,site,keyword,params,titles=[]){
 const profile=cpActiveProfile||cpProfile;
 if(cached)cached=cpTargetCached(cached,params,titles);
 const speculative=!cached&&!!share.passcode&&['yidong'].includes(share.provider);
 let entry,accepted=false;
 if(speculative){
  const token=cpB6Token(),input=Object.assign({},share,{cpB8ReadToken:token,cpTargetDirectory:cpTargetScope(params,titles,share.cpCoverageFallback)});
  entry={token,cacheKey:cpNewPanCatalogKey(share)};
  entry.task=Promise.resolve().then(()=>{cpCheck(profile);if(token.cancelled)throw cpB6Unused();return rexShareCatalog(input);}).then(value=>({value}),error=>({error}));
 }
 try{
  const checked=(await qpCheckShares([share],site,keyword))[0];cpCheck(profile);
  if(['bad','invalid','expired'].includes(checked.validity)){
   if(entry)entry.token.cancel();
   return {checked,catalog:null};
  }
  let catalog=cached;
  if(entry&&checked.passcode===share.passcode){
   const outcome=await entry.task;cpCheck(profile);if(outcome.error)throw outcome.error;catalog=outcome.value;accepted=true;
  }else if(entry)entry.token.cancel();
  if(!catalog)catalog=await cpQueueCatalogShare(checked.provider,()=>cpTargetRead(params,checked,titles));
  return {checked,catalog};
 }finally{if(entry){entry.token.cancel();if(!accepted)cpB8DiscardCatalog(entry.cacheKey);}}
}

function cpB8DiscardCatalog(key){
 // Capture the native cache key before starting I/O, so account changes cannot
 // make cleanup erase another profile's catalog instead of this preparation.
 if(typeof huajuanInvalidateCache==='function')huajuanInvalidateCache(key);
 if(typeof rexMemoryCache!=='undefined'){const hash=baiduSha1(key);rexMemoryCache.delete(hash);safeStorageSet(CP_COOKIE_ROOT+'catalog.'+hash,'');}
}

// B10: account UID is independent of share verification and catalog contents.
// Stage only within the current operation; native demand owns validation/cache
// admission and error observation. Unused preparation never delays completion.
function cpB10BaiduUidUrl(){return 'https://mbd.baidu.com/userx/v1/info/get?'+toQuery({
 appname:'baiduboxapp',fields:'        ["bg_image","member","uid","avatar", "avatar_member"]',
 client:'',clientfrom:'',lang:'zh-cn',tpl:'',ttt:''
});}
function cpB10StartBaiduUid(share){
 const operation=cpReadOperation,profile=cpActiveProfile||cpProfile;
 if(!operation||!cpBaiduUidScope||!cpDriveEnabled('baidu')||cpBlockedProviders.has('baidu'))return;
 cpCheck(profile);
 let headers;try{headers=baiduHeaders(share);}catch(_){return;}
 if(!/(?:^|;)\s*BDUSS=[^;]+/.test(headers.Cookie||''))return;
 const url=cpB10BaiduUidUrl(),key=cpBaiduUidKey('GET',url,headers);
 if(key===null||cpBaiduUidScope.has(key))return;
 const entries=operation.betaBaiduUid||(operation.betaBaiduUid=new Map());if(entries.has(key))return;
 const cached=cpBaiduCached(cpBaiduCacheKey('uid',key),300000);if(cpValidBaiduUid(cached))return;
 const entry={token:cpB6Token(),used:false};entries.set(key,entry);
 entry.task=Promise.resolve().then(()=>{
  cpCheck(profile);if(entry.token.cancelled)throw cpB6Unused();
  return httpJsonCore('GET',url,null,headers,entry.token);
 }).then(value=>({value}),error=>({error}));
}
const cpB10ReadBaiduIdentityNative=cpReadBaiduIdentity;
cpReadBaiduIdentity=function(scope,key,request,profile){
 const entry=cpReadOperation?.betaBaiduUid?.get(key);
 if(!entry||entry.token.cancelled)return cpB10ReadBaiduIdentityNative(scope,key,request,profile);
 return cpB10ReadBaiduIdentityNative(scope,key,()=>{
  entry.used=true;
  if(!entry.demanded)entry.demanded=entry.task.then(outcome=>{
   cpCheck(profile);
   if(!outcome.error)return outcome.value;
   const error=outcome.error,status=Number(error?.status);
   if(status===401||status===429||['AUTH_FAILED','RATE_LIMITED','ABORTED','ACCOUNT_CHANGED','OPERATION_TIMEOUT','BETA_READ_UNUSED'].includes(error?.code))throw error;
   // A single foreground recovery for a transient speculative failure, shared
   // by all files/subtitles. No failure enters persistent identity caches.
   return request();
  });
  return entry.demanded;
 },profile);
};
const cpB10ReadCatalogNative=cpB6ReadCatalog;
cpB6ReadCatalog=function(params,share,work){if(share.provider==='baidu')cpB10StartBaiduUid(share);return cpB10ReadCatalogNative(params,share,work);};
// Known-file/manual paths can overlap UID with share verification as well.
const cpB10BaiduResourceNative=getBaiduResource;
getBaiduResource=function(info){const v=info.videoInfo||{};if(v.shareid&&v.uk&&v.fid)cpB10StartBaiduUid(v);return cpB10BaiduResourceNative(info);};

const CP_B11_QUARK_FOLDER_URL="https://drive-pc.quark.cn/1/clouddrive/file/sort?pr=ucpro&fr=pc&uc_param_str=&pdir_fid=0&_page=1&_size=50&_fetch_total=1&_fetch_sub_dirs=0&_sort=file_type:asc,updated_at:desc&fetch_all_file=1&fetch_risk_file_name=1";
// B11: stage the raw read-only response. Only native foreground lookup may
// decode it, sync response cookies, observe errors, or create a missing folder.
function cpB11StartQuarkFolder(){
 const operation=cpReadOperation,profile=cpActiveProfile||cpProfile;
 if(!operation||operation.betaQuarkFolder||!cpDriveEnabled('quark')||cpBlockedProviders.has('quark')||!ensureCookie())return;
 cpCheck(profile);
 const entry={token:cpB6Token(),profile,used:false};operation.betaQuarkFolder=entry;
 entry.task=Promise.resolve().then(()=>{
  cpCheck(profile);if(entry.token.cancelled)throw cpB6Unused();
  entry.cookieAtDispatch=ensureCookie();
  return cpHttpGet(CP_B11_QUARK_FOLDER_URL,{headers:quarkHeaders(),timeout:8000,cpB6Token:entry.token});
 }).then(value=>({value}),error=>({error}));
}
const cpB11HttpGetNative=cpHttpGet;
cpHttpGet=function(url,options,beforeDispatch){
 const entry=cpReadOperation?.betaQuarkFolder;
 if(url!==CP_B11_QUARK_FOLDER_URL||options?.cpB6Token||beforeDispatch||!entry?.used||entry.token.cancelled)return cpB11HttpGetNative(url,options,beforeDispatch);
 if(!entry.response)entry.response=entry.task.then(outcome=>{
  cpCheck(entry.profile);
  if(!outcome.error)return outcome.value;
  if(['AUTH_FAILED','RATE_LIMITED','ABORTED','ACCOUNT_CHANGED','OPERATION_TIMEOUT','BETA_READ_UNUSED'].includes(outcome.error?.code))throw outcome.error;
  // Only one native foreground recovery of a failed speculative transport.
  entry.recovered=true;
  return cpB11HttpGetNative(url,options,beforeDispatch);
 }).then(response=>{
  cpCheck(entry.profile);
  const status=Number(response.status||response.statusCode||0);
  if(status===401||status===429){const error=cpError(status===401?'AUTH_FAILED':'RATE_LIMITED');error.status=status;throw error;}
  // A staged response may precede a newer foreground cookie rotation. Preserve
  // that newer session instead of replaying the older response's Set-Cookie.
  if(!entry.recovered&&entry.cookieAtDispatch!==undefined&&ensureCookie()!==entry.cookieAtDispatch){
   const headers={};for(const key of Object.keys(response.headers||{}))if(key.toLowerCase()!=='set-cookie')headers[key]=response.headers[key];
   return Object.assign({},response,{headers});
  }
  return response;
 });
 return entry.response;
};
const cpB11CheckFolderNative=checkFolderExists;
checkFolderExists=function(name){
 const entry=cpReadOperation?.betaQuarkFolder;
 if(name!==CACHE_FOLDER||!entry||entry.token.cancelled)return cpB11CheckFolderNative(name);
 cpCheck(entry.profile);entry.used=true;
 if(!entry.lookup)entry.lookup=Promise.resolve().then(()=>{cpCheck(entry.profile);return cpB11CheckFolderNative(name);});
 return entry.lookup;
};
const cpB11ReadCatalogNative=cpB6ReadCatalog;
cpB6ReadCatalog=function(params,share,work){if(share.provider==='quark')cpB11StartQuarkFolder();return cpB11ReadCatalogNative(params,share,work);};

// Refill two local-certain read-only preparations while the catalog is open.
// Native URL getter limits and outcome memoization remain authoritative.
function cpB11Rolling(provider,operation){
 const profile=cpActiveProfile||cpProfile,waiting=[];let active=0,closed=false,failed=false;
 const pump=()=>{
  while(!closed&&!failed&&active<2&&waiting.length){
   const info=waiting.shift();active++;
   const task=Promise.resolve().then(()=>{
    cpCheck(profile);
    if(cpReadOperation!==operation||cpBlockedProviders.has(provider)||!cpDriveEnabled(provider))return [];
    return provider==='uc'?getUcResource(info):provider==='baidu'?getBaiduResource(info):get115Resource(info);
   });
   cpTrackRead(task,operation).then(()=>{},()=>{failed=true;waiting.length=0;}).finally(()=>{active--;pump();});
  }
 };
 return {offer(info){if(closed||failed)return;waiting.push(info);pump();},close(){closed=true;waiting.length=0;}};
}

// B12: local card filtering, plus at most one clean-miss alternate query.
function cpB12IdentityRecord(params){
 const requested=cpRequestedYear(params);if(requested.conflict)return null;
 const signature=typeof cpTrustedTitleSignature==='function'?cpTrustedTitleSignature(params):JSON.stringify([4,String(params.tmdbId||params.tmdbID||''),params.type==='movie'?'movie':'tv',Number(params.season||1),params.seriesName||params.title||params.name||'',requested.year,params.imdbId||'']);
 const key='identity:'+baiduSha1(signature),valid=r=>r&&r.signature===signature&&r.expires>Date.now()&&Array.isArray(r.titles)&&r.titles.length<=16&&r.titles.every(t=>typeof t==='string'&&t.length<=200&&!/[\x00-\x1f\x7f]/.test(t));
 let record=cpRead(key);try{const raw=Widget.sharedCache?.get('catpaw.upstream-enhanced.identity.v1',key);if(raw){const shared=JSON.parse(raw);if(valid(shared))record=shared;}}catch(_){}
 return valid(record)?record:null;
}
function cpB12LocalTitles(params){
 return [...new Set(cpRelevanceTitles(params).concat(cpB12IdentityRecord(params)?.titles||[]))];
}
function cpB12CanSearch(){
 if(cpResourceOwner?.betaB12DiscoveryFailed)return false;
 const enabled=typeof cpCandidateEnabled==='function'?cpCandidateEnabled:quanpanProviderEnabled;
 return ['quark', 'baidu', 'uc', '115', '123', 'guangya', 'yidong'].some(p=>enabled(p)&&!cpBlockedProviders.has(p));
}
function cpB12DiscoveryFailed(){if(cpResourceOwner)cpResourceOwner.betaB12DiscoveryFailed=true;}
// Failure results are shared only within this owner, never persisted as a miss.
// A catalog lookup followed by fallback must not repeat a failed metadata call.
const cpB12HasTrustedNative=typeof cpTrustedTitles==='function';
const cpB12TrustedNative=cpB12HasTrustedNative?cpTrustedTitles:cpB7TrustedTitles;
function cpB12Trusted(params){
 const owner=cpResourceOwner||cpReadOperation;
 if(!owner)return cpB12TrustedNative(params);
 const key=JSON.stringify([params.type,params.season||1,params.tmdbId||params.tmdbID||'',cpRequestedYear(params),cpRelevanceTitles(params),params.imdbId||'']);
 const memo=owner.betaB12Titles||(owner.betaB12Titles=new Map());
 if(!memo.has(key))memo.set(key,Promise.resolve().then(()=>cpB12TrustedNative(params)));
 return memo.get(key);
}
if(cpB12HasTrustedNative)cpTrustedTitles=cpB12Trusted;else cpB7TrustedTitles=cpB12Trusted;
function cpB12Alternate(params,titles){
 if(cpRequestedYear(params).conflict)return '';
 const clean=typeof cpCandidateSearchTitle==='function'?cpCandidateSearchTitle:qpCleanQuery;
 const primary=clean(params.seriesName||params.title||params.name||params.keyword||'');
 // Validated native records put the original immediately after the main name.
 // Host-supplied original names take precedence over regional translations.
 const ordered=[params.originalName,params.originalTitle,params.original_name,params.original_title,cpB12IdentityRecord(params)?.originalTitle,...titles];
 return ordered.filter(t=>typeof t==='string'&&t.trim()&&t.length<=200&&!/[\x00-\x1f\x7f]/.test(t)).map(clean).find(t=>t&&!cpTitlesEqual(t,primary))||'';
}
cpB7SearchMatches=async function(rows,params,onReady,canStart=()=>true){
 const verified=cpB14VerifiedSiteIdentity(params),titles=[...new Set(cpB12LocalTitles(params).concat(verified?.titles||[]))],matching=Object.assign({},params,verified?{year:verified.year}:{},{alternativeTitles:titles});
 const accepted=rows.filter(row=>cpSearchResultMatches(row.title,matching));
 const immediate=accepted.filter(row=>!cpCoverageCard(row.title,matching));
 if(onReady&&immediate.length&&canStart())await onReady(immediate,titles);
 return {rows:accepted,titles};
};

const cpB12SearchTitleNative=cpSearchTitleMatches;
cpSearchTitleMatches=function(value,params){
 const requested=cpRequestedYear(params);if(requested.conflict)return false;
 const raw=String(value||''),titles=cpRelevanceTitles(params),evidence=cpWithoutKnownTitles(raw,titles);
 if(requested.year&&[...evidence.matchAll(/(?:^|[^a-z0-9])((?:19|20)\d{2})(?=$|[^a-z0-9])/gi)].some(m=>Number(m[1])!==requested.year))return false;
 // Check every season marker, including bilingual cards with contradictory ones.
 const seasons=raw.match(/第\s*[一二三四五六七八九十百\d]+\s*季|(?:^|[^a-z0-9])Season[ ._-]*\d+(?=$|[^a-z0-9])|S\d{1,2}[ ._-]*E\d+|(?:^|[^a-z0-9])S\d{1,2}(?=$|[^a-z0-9])/gi)||[];
 if(params.type==='movie'&&seasons.length||seasons.some(s=>cpExplicitSeason(s)!==Number(params.season||1)))return false;
 if(cpB12SearchTitleNative(value,params))return true;
 const quality=/[ ._-](?:[248]K|\d{3,4}P|HDR|杜比|蓝光|WEB[ ._-]*DL|BluRay|REMUX)(?=$|[ ._-])/i.exec(raw);
 if(quality&&!cpSearchMetadataLabel(raw.slice(quality.index).replace(/\bSDR\b|\bHHWEB版本/gi,'')))return false;
 const text=cpRelevanceSearchName(raw);
 for(const title of titles){
  if(!/[a-z]/i.test(title)||/[\u3400-\u9fff]/.test(title))continue;
  const words=title.split(/[\s·:：._\-()[\]（）]+/).filter(Boolean).map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
  if(!words.length)continue;
  const match=new RegExp('(^|[ \\t])('+words.join('[ ._-]+')+')(?=$|[^a-z0-9])','i').exec(text);if(!match||match.index===0)continue;
  const prefix=text.slice(0,match.index).replace(/第\s*[一二三四五六七八九十百\d]+\s*季/g,'').replace(/[（(]\s*(?:19|20)\d{2}\s*[）)]/g,'').trim();
  // A Chinese title followed by an exact trusted original is a bilingual card.
  // Extra editions, sequels and arbitrary suffixes remain meaningful evidence.
  if(!/^[\u3400-\u9fff·\s]{1,40}$/.test(prefix)||/真人|剧场|特[别典]|番外|预告|花絮|续[作集篇]|第.*[部篇]|前传|后传|外传/.test(prefix))continue;
  const original=text.slice(match.index+match[1].length);
  if(cpB12SearchTitleNative(original,params))return true;
 }
 return false;
};


function cpB14VerifiedSiteIdentity(params){
 const requested=cpRequestedYear(params),id=String(params.tmdbId||params.tmdbID||'');
 if(id!=='273240'||params.type!=='tv'||Number(params.season||1)!==1||requested.conflict||requested.year&&requested.year!==2026)return null;
 const names=['校外','Off Campus','校園戀曲','校园之外'];
 const primary=params.seriesName||params.title||params.name||params.keyword||'';
 if(!names.some(name=>cpTitlesEqual(name,primary)))return null;
 return {year:2026,titles:['校园之外','Off Campus','校園戀曲']};
}

// A target catalog covers one complete directory, never the complete share.
// Scope travels with the share; concurrent shares cannot overwrite one another.
const CP_TARGET_FILE_IDENTITY=2;
function cpTargetScope(params,titles=[],probe=false){
 const episode=Number(params?.episode),season=Number(params?.season||1);
 if(params?.type==='movie'||!Number.isInteger(episode)||episode<1||episode>=1000||!Number.isInteger(season)||season<1)return null;
 const names=[...new Set(cpRelevanceTitles(params).concat(titles||[]))];if(!names.length)return null;
 return cpCoverageScope({params:{...params,season,episode},titles:names,key:JSON.stringify(['season-priority-v1',season,episode,names])},probe);
}
function cpTargetCached(catalog,params,titles){
 if(!catalog||params?.refresh||params?.forceRefresh)return null;
 const coverage=catalog?.cpTargetDirectory;if(!coverage)return catalog;
 const scope=cpTargetScope(params,titles);
 if(!scope||!(coverage.expires>Date.now()))return null;
 if(coverage.completeShare)return catalog;
 // Earlier rules could stop directory traversal before the actual match.
 if(coverage.fileIdentity!==CP_TARGET_FILE_IDENTITY)return null;
 if(coverage.directories&&coverage.reuseKey===JSON.stringify([scope.params.season,scope.titles])){
  const selected=coverage.directories.find(directory=>directory.list.some(file=>cpEpisodeVideoMatches(file,scope.params,scope.titles)));
  return selected?Object.assign({},catalog,selected):null;
 }
 if(coverage.key===scope.key)return catalog;
 // A partial share can cross episodes only when every earlier visited
 // directory was empty and this complete directory already contains the hit.
 return coverage.reusable===true&&coverage.reuseKey===JSON.stringify([scope.params.season,scope.titles])&&Array.isArray(catalog.list)&&catalog.list.some(file=>cpEpisodeVideoMatches(file,scope.params,scope.titles))?catalog:null;
}
function cpTargetCacheMatches(catalog,params,titles){return !!cpTargetCached(catalog,params,titles);}
function cpTargetFilter(scope,accept){return scope?{...scope,accept,cpTargetObservation:scope.cpTargetObservation||(scope.cpTargetObservation={})}:null;}
function cpTargetFolderSeason(item){
 const name=item.file_name||item.server_filename||item.n||item.FileName||item.name||item.fileName||item.caName||item.catalogName||item.coName||'';
 // Normalize only whitespace between a season label and its number. Keep the
 // native season parser's number boundaries and Chinese/episode-pack support.
 return cpExplicitSeason(String(name).replace(/((?:^|[^a-z0-9])(?:season|s))\s+(?=\d)/gi,'$1'));
}
function cpTargetHit(scope,item,path){
 const name=item.file_name??item.server_filename??item.n??item.FileName??item.name??item.fileName??item.coName??'';
 const video={...item,file_name:String(name),parentPath:item.parentPath||path||''};
 if(scope.cpCoverageProbe){video.file_name=cpCoverageNormalize(video.file_name);video.parentPath=cpCoverageNormalize(video.parentPath);if(!cpCoverageFileMatches(video,scope.params,scope.titles))return false;}
 return (scope.accept?scope.accept(item):isVideoFile(video))&&cpEpisodeVideoMatches(video,scope.params,scope.titles);
}
function cpTargetItemId(item){return String(item.fid||item.fs_id||item.fsid||item.FileId||item.fileId||item.coID||item.id||item.resId||item.path||'');}
// Native readers own pagination and validation. Jobs may read concurrently;
// only the ordered, complete prefix can affect selection or cached evidence.
async function cpTargetCollect(scope,root,read,child,onItem,check=()=>{},max=Infinity,path=()=>undefined,includeFolders=false){
 const queue=[root],seen=new Set(),result=[],jobs=new Map(),priorities=new Map(),groups=[];result.directories=[];let current,lookahead,stopped=false;
 const attempt=cpBetaReadAttempt();
 const folder=scope.folder||((item,node)=>{const next=child(item,node);return next!==undefined&&next!==null;});
 const key=node=>String(node?.id??node),rank=node=>priorities.get(key(node))||0;
 const emitFile=(item,node)=>{
  if(!onItem||folder(item,node)||scope.cpCoverageProbe&&!cpTargetHit(scope,item,cpCoveragePath(scope,node,path(node))))return;
  const observation=scope.cpTargetObservation,previous=observation?.preparing;
  if(observation&&!scope.cpCoverageProbe)observation.preparing={attempt,path:cpCoverageNormalize(path(node)||scope.cpCoveragePaths.get(cpCoverageNodeKey(node))||'')};
  try{onItem(item,node);}finally{if(observation)observation.preparing=previous;}
 };
 // Bounded coverage probes reserve every directory/page for logical work.
 const canPrefetch=()=>!scope.cpCoverageProbe&&jobs.size<max;
 const start=(node,priority=0)=>{
  const id=key(node);if(jobs.has(id))return jobs.get(id);
  if(jobs.size>=max)throw cpError('UPSTREAM_ERROR');cpCoverageDirectory(scope);
  priority=priorities.get(id)??priority;priorities.set(id,priority);
  const job={node,priority,items:[],token:cpB6Token(),active:false,emitted:false,error:null};jobs.set(id,job);
  if(scope.cpTargetReadToken){if(scope.cpTargetReadToken.cancelled)job.token.cancel();else scope.cpTargetReadToken.closed.then(()=>job.token.cancel());}
  job.task=Promise.resolve().then(()=>{if(job.token.cancelled)throw cpB6Unused();return cpB6Await(job.token,read(node,rows=>{
   if(stopped||job.token.cancelled)throw cpB6Unused();check();job.emitted=true;job.items.push(...rows);
   if(job.active){for(const item of rows)emitFile(item,node);preview(job,rows);}
  },job.token));}).then(rows=>{if(!job.emitted&&Array.isArray(rows))job.items.push(...rows);},error=>{job.error=error;});
  return job;
 };
 const preview=(job,rows)=>{
  if(lookahead||stopped||!canPrefetch()||job.items.some(item=>!folder(item,job.node)&&cpTargetHit(scope,item,path(job.node))))return;
  // Before parent pagination completes, never speculate into another season.
  const candidates=rows.filter(item=>folder(item,job.node)&&cpTargetFolderSeason(item)===scope.params.season);
  if(candidates.length){const next=child(candidates[0],job.node);lookahead=start(next,1);}
 };
 const close=()=>{stopped=true;for(const job of jobs.values())if(job!==current)job.token.cancel();};
 try{
 for(let cursor=0;cursor<queue.length;cursor++){
  check();const node=queue[cursor],id=key(node);if(seen.has(id))continue;seen.add(id);
  current=start(node);if(lookahead===current)lookahead=null;current.active=true;
  for(const item of current.items)emitFile(item,node);
  const next=queue[cursor+1];
  if(!lookahead&&canPrefetch()&&next!==undefined&&rank(next)===current.priority&&!current.items.some(item=>!folder(item,node)&&cpTargetHit(scope,item,path(node))))lookahead=start(next,rank(next));
  await current.task;current.active=false;check();if(current.error)throw current.error;
  const items=current.items,emitted=current.emitted;
  const files=[],folders=[];
  for(const item of items){if(folder(item,node))folders.push(item);else files.push(item);}
  // Multiple meaningful work branches cannot lend an unknown folder the
  // resource card's identity. Season/quality/role folders carry no work name.
  if(typeof cpFileCatalogParams==='function'&&folders.length>1){
   const labels=folders.map(item=>({parentPath:item.file_name||item.server_filename||item.n||item.FileName||item.name||item.fileName||item.caName||item.catalogName||item.coName||''}));
   if(cpFileCatalogParams(scope.params,labels).cpFileContextAmbiguous){scope.params.cpFileContextAmbiguous=true;if(scope.cpTargetObservation)scope.cpTargetObservation.ambiguous=true;}
  }
  for(const item of folders){const season=cpTargetFolderSeason(item);if(season)scope.cpCoverageSeasons.add(season);}
  // Existing read-only file preparation may overlap later pages. A catalog
  // hit is committed only after every page has completed successfully.
  for(const item of files)scope.cpCoverageParents.set(cpCoverageItemKey(item),path(node)||scope.cpCoveragePaths.get(cpCoverageNodeKey(node))||'');
  if(!emitted&&onItem)for(const item of files)emitFile(item,node);
  const hit=files.some(item=>cpTargetHit(scope,item,cpCoveragePath(scope,node,path(node))));
  const rows=(includeFolders?items:files).map(item=>({item,parent:node,path:path(node)}));
  groups.push({...cpLocationGroup(scope,node,files,folders),ids:files.map(cpTargetItemId),packageSizeBytes:typeof qpFileBytes==='function'?files.reduce((total,item)=>total+qpFileBytes(item.size??item.Size??item.s),0):undefined});
  if(hit){
   if(scope.cpTargetObservation)Object.assign(scope.cpTargetObservation,{groups,selected:groups.length-1});
   if(scope.cpTargetCommit)scope.cpTargetCommit(groups.at(-1).ids);
   result.push(...rows);result.directories.push(...folders);return result;
  }
  result.push(...rows);result.directories.push(...folders);
  // A directory name is a scheduling hint, never evidence of a file hit.
  // Stable sorting keeps all fallback folders and equal-priority versions.
  folders.sort((a,b)=>Number(cpTargetFolderSeason(b)===scope.params.season)-Number(cpTargetFolderSeason(a)===scope.params.season));
  queue.push(...folders.filter(item=>!scope.cpCoverageProbe||cpTargetFolderSeason(item)===null||cpTargetFolderSeason(item)===scope.params.season).map(item=>{const next=cpCoverageChild(scope,node,item,child(item,node),path(node));priorities.set(key(next),Number(cpTargetFolderSeason(item)===scope.params.season));return next;}));
 }
 if(scope.cpTargetObservation)Object.assign(scope.cpTargetObservation,{groups,selected:null});
 return result;
 }catch(error){
  cpBetaDiscardReadAttempt(attempt);
  throw error;
 }finally{close();}
}
function cpTargetWalk(scope,provider,root,read,child,onItem){
 if(!scope)return cpWalkCatalog(provider,root,read,child,onItem);
 return cpTargetCollect(scope,root,read,child,onItem,()=>cpCheck(cpActiveProfile||cpProfile));
}
function cpTargetQpWalk(scope,root,read,child,onItem){
 if(!scope)return qpCatalogTree(root,read,child,onItem);
 return cpTargetCollect(scope,root,read,child,onItem,()=>cpCheck(cpActiveProfile||cpProfile),Infinity,()=>undefined,true);
}
function cpTargetB8Walk(scope,provider,root,read,child,onFile,profile,max=1001,readToken){
 if(!scope)return cpB8Walk(provider,root,read,child,onFile,profile,max,readToken);
 const check=()=>{if(readToken?.cancelled)throw cpB6Unused();cpNPGuard(provider,profile);};
 const target={...scope,cpTargetReadToken:readToken,...(({}))};
 return cpTargetCollect(target,root,read,child,onFile?(item,node)=>onFile(item,node.path):null,check,max,node=>node.path);
}
async function cpTargetRaw(share){
 cpCoverageRegister(share.cpTargetDirectory,share);
 if(typeof qpShareCatalogKey==='function')qpOperation?.catalogReads?.add(qpShareCatalogKey(share));
 const scope=share.cpTargetDirectory;
 const admissions=cpReadOperation&&(cpReadOperation.targetAdmissions||(cpReadOperation.targetAdmissions=new Map()));
 scope.cpTargetCommit=ids=>admissions?.set(cpB6CatalogKey(share),new Set(ids));
 let result;
 if(cpIsNewPan(share.provider))result=await cpNewPanCatalog(share);
 else if(share.provider==='uc')result=await getUcVideos(share);
 else if(share.provider==='baidu')result=await getBaiduVideos(share);
 else if(share.provider==='115')result=await get115Videos(share);
 else if(share.provider==='123'&&typeof getPan123Videos==='function')result=await getPan123Videos(share);
 else result=await getVideosFromShareLink(share.url,share.passcode,share.cpTargetDirectory);
 cpCheck(cpActiveProfile||cpProfile);
 cpCoverageRemember(share.cpTargetDirectory,share,result);
 const observation=scope.cpTargetObservation,all=result.list;
 if(observation?.ambiguous)for(const file of all)file.cpFileContextAmbiguous=true;
 const directories=observation?.groups?.map(group=>{const members=new Set(group.ids);return {list:all.filter(file=>members.has(String(file.fid))),...(group.packageSizeBytes===undefined?{}:{packageSizeBytes:group.packageSizeBytes})};});
 if(observation?.selected!=null)Object.assign(result,directories[observation.selected]);
 result.cpTargetDirectory={fileIdentity:CP_TARGET_FILE_IDENTITY,key:share.cpTargetDirectory.key,reuseKey:JSON.stringify([share.cpTargetDirectory.params.season,share.cpTargetDirectory.titles]),...(!scope.cpCoverageProbe&&directories?{directories}:{}),completeShare:false,expires:Date.now()+14400000};
 return result;
}
function cpTargetRead(params,share,titles=[],refresh=false){
 refresh=refresh||params?.refresh===true||params?.forceRefresh===true;
 const scope=cpTargetScope(params,titles,share.cpCoverageFallback);
 if(!scope)return cpB6ReadCatalog(cpColdMatchParams(params,titles),share,()=>typeof cpReadRawCatalog==='function'?cpReadRawCatalog(share,refresh):rexShareCatalog(share));
 if(refresh&&typeof cpInvalidateCandidateShare==='function')cpInvalidateCandidateShare(share);
 const input={...share,cpTargetDirectory:scope};
 return cpB6ReadCatalog(cpColdMatchParams(params,titles),input,()=>typeof cpReadRawCatalog==='function'?cpReadRawCatalog(input,refresh):rexShareCatalog(input));
}

// Keep native routing (and its refresh/invalidation contract) as the public
// catalog seam. Scoped reads can reuse a proven complete native snapshot.
if(typeof rexShareCatalog==='function'){
 const native=rexShareCatalog;rexShareCatalog=function(share,...args){return share.cpTargetDirectory?(cpTargetWholeCache(share)||cpTargetRaw(share)):native(share,...args);};
}
if(typeof huajuanShareCatalog==='function'){
 const native=huajuanShareCatalog;huajuanShareCatalog=function(share,...args){return share.cpTargetDirectory?(cpTargetWholeCache(share)||cpTargetRaw(share)):native(share,...args);};
}
function cpTargetQueue(token,provider,work){return cpQueueCatalogRead(provider,()=>{if(token?.cancelled)throw cpB6Unused();return cpB6Await(token,work());});}
const cpTargetEmitNative=cpB6EmitFile;
cpB6EmitFile=function(provider,share,file,...args){
 if(share.cpTargetDirectory?.params.cpFileContextAmbiguous)file={...file,cpFileContextAmbiguous:true};
 const admitted=cpReadOperation?.targetAdmissions?.get(cpB6CatalogKey(Object.assign({},share,{provider})));
 if(admitted&&!admitted.has(String(file.fid)))return;
 return cpTargetEmitNative(provider,share,file,...args);
};
function cpTargetWholeCache(share){
 if(share.cpTargetDirectory?.cpCoverageProbe||share.cpTargetDirectory?.params.refresh||share.cpTargetDirectory?.params.forceRefresh)return null;
 const accounts=cpAccounts(),cookie=share.provider==='baidu'?accounts[1]:share.provider==='115'?accounts[2]:share.provider==='quark'?ensureCookie():'';
 const raw=cpIsNewPan(share.provider)?cpNewPanCatalogKey(share):typeof qpShareCatalogKey==='function'?qpShareCatalogKey(share):[share.provider==="quark"?"share-video-v3":"share",share.provider,share.shareId,share.passcode||'',baiduSha1(String(cookie||''))].join(':');
 const hash=baiduSha1(raw),memory=typeof huajuanMemoryCache!=='undefined'?huajuanMemoryCache:typeof rexMemoryCache!=='undefined'?rexMemoryCache:null;
 let record=memory?.get(hash);if(!record)try{record=JSON.parse(safeStorageGet(CP_COOKIE_ROOT+'catalog.'+hash)||'null');}catch(_){}
 if(!(record?.expires>Date.now())||!Array.isArray(record.value?.list)||record.value.cpTargetDirectory)return null;
 const catalog=JSON.parse(JSON.stringify(record.value));catalog.cpTargetDirectory={completeShare:true,expires:Date.now()+14400000};return catalog;
}
function cpTargetCandidateIndex(key){
 const current=cpRead(key);if(current?.expires>Date.now())return current;
 const previous=key.replace(/^candidate-index-(?:coverage|target)-v1:/,'candidate-index-v2:'),legacy=cpRead(previous);
 if(!(legacy?.expires>Date.now())||!legacy.complete||!Array.isArray(legacy.descriptors)||!legacy.catalogs||Object.values(legacy.catalogs).some(record=>record.catalog?.cpTargetDirectory))return null;
 legacy.expires=Math.min(legacy.expires,Date.now()+14400000);for(const record of Object.values(legacy.catalogs))record.expires=Math.min(record.expires,legacy.expires);
 cpWrite(previous,legacy);return legacy;
}

// Only persisted clones pass here. Fresh 123 URLs remain available for the
// current operation, while every stored directory must refresh signed URLs.
function cpTargetStripUrls(catalog){
 for(const video of catalog.list||[])delete video.downloadUrl;
 for(const directory of catalog.cpTargetDirectory?.directories||[])for(const video of directory.list||[])delete video.downloadUrl;
}

// Cross-season cards are a bounded last resort. The original request identity
// and native file predicates remain authoritative throughout catalog/playback.
function cpCoverageParams(params){
 const verified=cpB14VerifiedSiteIdentity(params);
 return {...params,...(verified?{year:verified.year}:{}),alternativeTitles:[...new Set(cpB12LocalTitles(params).concat(verified?.titles||[]))]};
}
function cpCoverageEligible(params){return !!cpTargetScope(params)&&!cpRequestedYear(params).conflict;}
function cpCoverageCard(title,params){
 if(!cpCoverageEligible(params)||!cpSearchResultMatches(title,params))return false;
 const labels=String(title||'').match(/第\s*[一二三四五六七八九十百\d]+\s*季|(?:^|[^a-z0-9])Season[ ._-]*\d+(?=$|[^a-z0-9])|S\d{1,2}[ ._-]*E\d+|(?:^|[^a-z0-9])S\d{1,2}(?=$|[^a-z0-9])/gi)||[];
 const seasons=labels.map(cpExplicitSeason);
 if(!seasons.length||seasons.some(n=>!Number.isInteger(n)||n<1||n!==seasons[0])||seasons[0]===Number(params.season||1))return false;
 let clean=String(title);for(const label of labels)clean=clean.replace(label,' ');
 return !!clean.trim()&&cpSearchResultMatches(clean,params);
}
function cpCoverageKey(params,share){
 return 'season-coverage-v1:'+baiduSha1(JSON.stringify([getSite(),cpActiveProfile||cpProfile,share.provider,share.shareId,baiduSha1(share.passcode||''),cpIsNewPan(share.provider)?cpNewPanIdentity(share.provider):'',params.tmdbId||params.tmdbID||'',cpRequestedYear(params),cpRelevanceTitles(params).map(cpTitleKey).sort()]));
}
function cpCoverageEvidence(params,share){
 const value=cpRead(cpCoverageKey(params,share));
 return value&&value.expires>Date.now()&&Array.isArray(value.seasons)&&Array.isArray(value.confirmed)?value:null;
}
function cpCoverageRank(params,share){
 const value=cpCoverageEvidence(params,share);if(!value)return 0;
 return value.confirmed.includes(Number(params.season||1)+':'+Number(params.episode))?2:value.seasons.includes(Number(params.season||1))?1:0;
}
let cpCoverageEpoch=0;
function cpCoverageClear(){cpCoverageEpoch++;for(const key of cpRead('season-coverage-keys')||[])cpWrite(key,null);cpWrite('season-coverage-keys',[]);}
function cpCoverageName(item){return item.file_name||item.server_filename||item.n||item.FileName||item.name||item.fileName||item.caName||item.catalogName||item.coName||'';}
function cpCoverageItemKey(item){return String(item.fid??item.fs_id??item.fsid??item.FileId??item.coID??item.id??item.path??'');}
function cpCoverageNodeKey(node){return String(node?.id??node);}
function cpCoverageScope(scope,probe){
 if(!scope)return scope;
 return {...scope,cpCoverageProbe:!!probe,cpCoverageEpoch,cpCoverageBudget:{pages:0,directories:0},cpCoverageSeasons:new Set(),cpCoverageParents:new Map(),cpCoveragePaths:new Map()};
}
function cpCoverageRegister(scope,share){
 if(!scope?.cpCoverageProbe||!cpReadOperation)return;
 const budgets=cpReadOperation.coverageBudgets||(cpReadOperation.coverageBudgets=new Map()),key=cpB6CatalogKey(share);
 if(budgets.has(key))scope.cpCoverageBudget=budgets.get(key);else budgets.set(key,scope.cpCoverageBudget);
}
function cpCoverageEnsure(params,share,titles){if(share.cpCoverageFallback)cpCoverageRegister(cpTargetScope(params,titles,true),share);}
function cpCoverageFor(provider,video){
 const budget=cpReadOperation?.coverageBudgets?.get(cpB6CatalogKey({provider,shareId:video.shareId,passcode:video.passcode}));
 return budget?{cpCoverageProbe:true,cpCoverageBudget:budget}:null;
}
function cpCoveragePage(scope){
 if(!scope?.cpCoverageProbe)return;
 cpCheck(cpActiveProfile||cpProfile);
 if(scope.cpCoverageBudget.pages>=8)throw cpError('COVERAGE_BUDGET');scope.cpCoverageBudget.pages++;
}
function cpCoverageDirectory(scope){
 if(scope.cpCoverageProbe&&scope.cpCoverageBudget.directories>=4)throw cpError('COVERAGE_BUDGET');scope.cpCoverageBudget.directories++;
}
function cpCoveragePath(scope,node,path){return path||(scope.cpCoverageProbe?scope.cpCoveragePaths.get(cpCoverageNodeKey(node)):'')||'';}
function cpCoverageChild(scope,node,item,next,path){
 const season=cpTargetFolderSeason(item);if(season)scope.cpCoverageSeasons.add(season);
 const label=String(cpCoverageName(item)).replace(/((?:^|[^a-z0-9])(?:season|s))\s+(?=\d)/gi,'$1');
 scope.cpCoveragePaths.set(cpCoverageNodeKey(next),[path||scope.cpCoveragePaths.get(cpCoverageNodeKey(node)),label].filter(Boolean).join('/'));
 return next;
}
function cpCoverageNormalize(value){return String(value||'').replace(/((?:^|[^a-z0-9])(?:season|s))\s+(?=\d)/gi,'$1');}
function cpCoverageFileMatches(file,params,titles){
 const video={...file,file_name:cpCoverageNormalize(file.file_name),parentPath:cpCoverageNormalize(file.parentPath||file.parent_path)};
 const labels=(video.file_name+'/'+video.parentPath).match(/第\s*[一二三四五六七八九十百\d]+\s*季|(?:^|[^a-z0-9])Season[ ._-]*\d+(?=$|[^a-z0-9])|S\d{1,2}[ ._-]*E\d+|(?:^|[^a-z0-9])S\d{1,2}(?=$|[^a-z0-9])/gi)||[];
 return labels.length>0&&labels.every(label=>cpExplicitSeason(label)===Number(params.season||1))&&cpEpisodeVideoMatches(video,params,titles);
}
function cpCoverageRemember(scope,share,catalog){
 if(!scope||!catalog?.list)return;
 const files=catalog.list.map(file=>({...file,parentPath:cpCoverageNormalize(file.parentPath||scope.cpCoverageParents.get(String(file.fid)))}));
 catalog.list=scope.cpCoverageProbe?files.filter(file=>cpCoverageFileMatches(file,scope.params,scope.titles)):files;
 const confirmed=files.some(file=>cpCoverageFileMatches(file,scope.params,scope.titles));
 const key=cpCoverageKey(scope.params,share),previous=cpCoverageEvidence(scope.params,share);
 const value={expires:previous?.expires||Date.now()+14400000,seasons:[...new Set([...(previous?.seasons||[]),...scope.cpCoverageSeasons])].slice(0,100),confirmed:[...new Set([...(previous?.confirmed||[]),...(confirmed?[scope.params.season+':'+scope.params.episode]:[])])].slice(-100)};
 cpCheck(cpActiveProfile||cpProfile);if(scope.cpCoverageEpoch!==cpCoverageEpoch)return;cpWrite(key,value);
 let keys=(cpRead('season-coverage-keys')||[]).filter(k=>k!==key);keys.push(key);while(keys.length>64)cpWrite(keys.shift(),null);cpWrite('season-coverage-keys',keys);
}
function cpCoverageKeep(params,share){return !share.cpCoverageFallback||cpCoverageRank(params,share)===2;}
async function cpCoverageCandidates(rows,params,read,claimed,onReady){
 const matching=cpCoverageParams(params);if(!cpCoverageEligible(matching))return [];
 const seen=new Set(),cards=new Map();
 for(const row of rows||[]){
  if(seen.has(row.link)||!cpCoverageCard(row.title,matching))continue;seen.add(row.link);
  const key=row.cpSiteCardId||row.link;if(!cards.has(key))cards.set(key,[]);cards.get(key).push(row);
 }
 const candidates=[],providers=new Set();
 const accept=(info,grouped=false)=>{
  for(const share of info?.shares||[]){
   const enabled=typeof cpCandidateEnabled==='function'?cpCandidateEnabled:quanpanProviderEnabled;
   if(!share.shareId||!enabled(share.provider)||cpBlockedProviders.has(share.provider)||claimed(share)||grouped&&providers.has(share.provider))continue;
   if(grouped)providers.add(share.provider);const candidate={...info,shares:[{...share,cpCoverageFallback:true}],cpB7MatchTitles:cpRelevanceTitles(matching)};candidates.push(candidate);if(grouped&&onReady)onReady(candidate);
  }
 };
 for(const group of [...cards.values()].slice(0,3)){
  if(group[0].cpSiteCardId&&typeof readSiteCandidates==='function'){
   await readSiteCandidates(group,{read,ready:info=>accept(info,true),canRead:provider=>!providers.has(provider),check:()=>cpCheck(cpActiveProfile||cpProfile),failed:()=>cpB12DiscoveryFailed()});
  }else{const info=await read(group[0]);cpCheck(cpActiveProfile||cpProfile);accept(info);}
 }
 candidates.sort((a,b)=>cpCoverageRank(cpSiteCandidateParams(params,b),b.shares[0])-cpCoverageRank(cpSiteCandidateParams(params,a),a.shares[0]));
 const emitted=new Set();return candidates.filter(candidate=>{const provider=candidate.shares[0].provider;if(emitted.has(provider))return false;emitted.add(provider);return true;});
}
if(typeof cpClearCandidateCache==='function'){
 const native=cpClearCandidateCache;cpClearCandidateCache=function(...args){cpCoverageClear();return native(...args);};
}
if(typeof clearRexCatalogCache==='function'){
 const native=clearRexCatalogCache;clearRexCatalogCache=async function(...args){cpCoverageClear();return await native(...args);};
}

// Reuse only within one synchronous continuation. Never memoize mutable
// transfer/auth outcomes here; each network boundary checks fresh settings.
let cpColdConfig=null;
function cpColdResetConfig(){cpColdConfig=null;}
function cpColdConfigValue(key,read){
 let snapshot=cpColdConfig;
 if(!snapshot){snapshot=cpColdConfig=new Map();Promise.resolve().then(()=>{if(cpColdConfig===snapshot)cpColdResetConfig();});}
 if(!snapshot.has(key))snapshot.set(key,read());
 return snapshot.get(key);
}
const cpColdReadNative=cpRead,cpColdSharedNative=cpShared,cpColdAccountsNative=cpAccounts,cpColdSetNative=safeStorageSet;
cpRead=function(key){return /^(?:local:|setting:)/.test(key)?cpColdConfigValue('read:'+key,()=>cpColdReadNative(key)):cpColdReadNative(key);};
cpShared=function(){return cpColdConfigValue('shared',cpColdSharedNative);};
cpAccounts=function(){return cpColdConfigValue('accounts',cpColdAccountsNative).slice();};
safeStorageSet=function(...args){cpColdResetConfig();return cpColdSetNative(...args);};
const cpColdRequestNative=cpResourceRequest,cpColdHttpNative=cpResourceHttp;
cpResourceRequest=function(...args){cpColdResetConfig();return cpColdRequestNative(...args);};
cpResourceHttp=function(...args){return cpColdHttpNative(...args).finally(cpColdResetConfig);};
function cpColdMatchParams(params,titles){
 return Object.assign({},params,{alternativeTitles:[...new Set(cpRelevanceTitles(params).concat(titles||[]))]});
}

const CP_COLD_ACCESS_TTL=60000;
function cpColdAccessEpoch(){return cpRead('cold-share-access-epoch')||'';}
function cpColdBumpAccessEpoch(){cpWrite('cold-share-access-epoch',String(Date.now())+':'+String(Math.random()));}
function cpColdClearOperationAccess(){
 if(cpReadOperation)for(const key of cpReadOperation.keys())try{const parts=JSON.parse(key);if(['quark','uc'].includes(parts[1])&&parts[4]==='token')cpReadOperation.delete(key);}catch(_){}
}
function cpColdAccessKey(provider,shareId,passcode){
 return 'cold-share-access-v1:'+baiduSha1(JSON.stringify([cpActiveProfile||cpProfile,provider,String(shareId||''),String(passcode||'')]));
}
function cpColdAccessRecord(key){
 const record=cpRead(key),now=Date.now();
 return record&&record.at<=now&&record.expires>now&&record.expires-record.at===CP_COLD_ACCESS_TTL&&typeof record.value==='string'&&record.value.length>0&&record.value.length<=8192&&!/[\x00-\x1f\x7f]/.test(record.value)?record:null;
}
async function cpColdAccess(provider,shareId,passcode,work){
 const profile=cpActiveProfile||cpProfile;cpCheck(profile);
 const generation=cpColdAccessEpoch();
 if(cpReadOperation&&cpReadOperation.coldAccessEpoch!==generation){cpColdClearOperationAccess();cpReadOperation.coldAccessEpoch=generation;}
 const key=cpColdAccessKey(provider,shareId,passcode),cached=cpColdAccessRecord(key);
 if(cached)return cached.value;
 const value=await work();cpCheck(profile);
 if(generation===cpColdAccessEpoch()&&typeof value==='string'&&value.length>0&&value.length<=8192&&!/[\x00-\x1f\x7f]/.test(value)){
  const at=Date.now();cpWrite(key,{provider,shareId:String(shareId),at,expires:at+CP_COLD_ACCESS_TTL,value});
  const keys=(cpRead('cold-share-access-keys')||[]).filter(k=>k!==key);keys.push(key);
  while(keys.length>64)cpWrite(keys.shift(),null);cpWrite('cold-share-access-keys',keys);
 }
 return value;
}
const cpColdStokenNative=getStoken,cpColdUcTokenNative=getUcToken,cpColdInvalidateNative=cpReadInvalidate;
getStoken=function(shareId,passcode){return cpColdAccess('quark',shareId,passcode,()=>cpColdStokenNative(shareId,passcode));};
getUcToken=function(shareId,passcode){return cpColdAccess('uc',shareId,passcode,()=>cpColdUcTokenNative(shareId,passcode));};
cpReadInvalidate=function(provider,shareId,passcode,label){
 if(label==='token'&&['quark','uc'].includes(provider)){cpColdBumpAccessEpoch();cpWrite(cpColdAccessKey(provider,shareId,passcode),null);}
 return cpColdInvalidateNative(provider,shareId,passcode,label);
};
function cpColdClearAccess(){
 cpColdBumpAccessEpoch();
 for(const key of cpRead('cold-share-access-keys')||[])cpWrite(key,null);cpWrite('cold-share-access-keys',[]);
 cpColdClearOperationAccess();
}
for(const name of ['clearRexCatalogCache','clearHuajuanCache']){
 const native=name==='clearRexCatalogCache'?typeof clearRexCatalogCache==='function'&&clearRexCatalogCache:typeof clearHuajuanCache==='function'&&clearHuajuanCache;
 if(!native)continue;
 const clear=async function(...args){cpColdClearAccess();return native(...args);};
 if(name==='clearRexCatalogCache')clearRexCatalogCache=clear;else clearHuajuanCache=clear;
}
const cpColdTargetReadNative=cpTargetRead;
cpTargetRead=function(params,share,titles,refresh=false){
 if((refresh||params?.refresh||params?.forceRefresh)&&['quark','uc'].includes(share.provider))cpReadInvalidate(share.provider,share.shareId,share.passcode,'token');
 return cpColdTargetReadNative(params,share,titles,refresh);
};
async function cpColdAccessCatalog(provider,shareId,passcode,read){
 const cached=cpColdAccessRecord(cpColdAccessKey(provider,shareId,passcode));
 try{return await read();}catch(error){
  const retry=cached&&(error?.code==='AUTH_FAILED'||error?.code==='UPSTREAM_ERROR'&&!error?.status||Number(error?.status)===401||/目录读取失败|分享请求失败/.test(String(error?.message||'')));
  if(!retry||['ABORTED','ACCOUNT_CHANGED','OPERATION_TIMEOUT','RATE_LIMITED','SHARE_EXPIRED','BETA_READ_UNUSED'].includes(error?.code)||Number(error?.status)===429)throw error;
  cpReadInvalidate(provider,shareId,passcode,'token');return read();
 }
}
const cpColdUcCatalogNative=getUcVideos,cpColdQuarkCatalogNative=getVideosFromShareLink;
getUcVideos=function(share,...args){return cpColdAccessCatalog('uc',share.shareId,share.passcode,()=>cpColdUcCatalogNative(share,...args));};
getVideosFromShareLink=function(url,passcode,...args){
 const id=String(url||'').match(/\/s\/([a-zA-Z0-9]+)/)?.[1];
 return id?cpColdAccessCatalog('quark',id,passcode,()=>cpColdQuarkCatalogNative(url,passcode,...args)):cpColdQuarkCatalogNative(url,passcode,...args);
};

// Link checking and native access are independent reads. Stage raw bytes only;
// the existing foreground decoder owns cookies, validation and cache admission.
function cpColdStageKey(url,body,options){
 const headers=Object.entries(options?.headers||{}).map(([k,v])=>[k.toLowerCase(),v]).sort((a,b)=>a[0].localeCompare(b[0]));
 return JSON.stringify([url,body,headers]);
}
function cpColdAccessSpec(share){
 if(share.provider==='baidu'){
  if(cpBaiduCached(cpBaiduCacheKey('verify',[String(share.shareId||''),String(share.passcode||'')]),60000))return null;
  return {url:'https://pan.baidu.com/share/verify?'+toQuery({surl:baiduShortId(share.shareId),pwd:share.passcode||''}),body:toQuery({pwd:share.passcode||'',vcode:'',vcode_str:''}),options:{timeout:8000,headers:Object.assign(baiduHeaders(share),{'Content-Type':'application/x-www-form-urlencoded'})}};
 }
 if(!['quark','uc'].includes(share.provider)||cpColdAccessRecord(cpColdAccessKey(share.provider,share.shareId,share.passcode)))return null;
 return {url:share.provider==='quark'?'https://drive-h.quark.cn/1/clouddrive/share/sharepage/token?pr=ucpro&fr=pc&uc_param_str=':'https://pc-api.uc.cn/1/clouddrive/share/sharepage/token?pr=UCBrowser&fr=wechat',body:JSON.stringify({pwd_id:share.shareId,passcode:share.passcode||''}),options:{timeout:8000,headers:Object.assign({},share.provider==='quark'?quarkHeaders():ucHeaders(),{'Content-Type':'application/json'})}};
}
const cpColdPostNative=cpHttpPost;
function cpColdStartAccess(share){
 const operation=cpReadOperation,profile=cpActiveProfile||cpProfile;
 if(!operation||!['baidu','quark','uc'].includes(share.provider)||!cpDriveEnabled(share.provider)||cpBlockedProviders.has(share.provider))return null;
 let spec;try{spec=cpColdAccessSpec(share);}catch(_){return null;}
 if(!spec)return null;
 const stages=operation.coldAccessStages||(operation.coldAccessStages=new Map()),key=cpColdStageKey(spec.url,spec.body,spec.options);
 if(stages.has(key))return null;
 const entry={token:cpB6Token(),profile,provider:share.provider,epoch:cpColdAccessEpoch(),used:false};stages.set(key,entry);
 entry.task=Promise.resolve().then(()=>{
  cpCheck(profile);if(entry.token.cancelled)throw cpB6Unused();
  if(share.provider==='quark')entry.cookieAtDispatch=ensureCookie();
  return cpColdPostNative(spec.url,spec.body,Object.assign({},spec.options,{cpB6Token:entry.token}));
 }).then(value=>({value}),error=>({error}));
 return entry;
}
cpHttpPost=function(url,body,options,beforeDispatch){
 const entry=!beforeDispatch&&!options?.cpB6Token&&cpReadOperation?.coldAccessStages?.get(cpColdStageKey(url,body,options));
 if(!entry||entry.token.cancelled)return cpColdPostNative(url,body,options,beforeDispatch);
 cpReadOperation.coldAccessStages.delete(cpColdStageKey(url,body,options));
 if(entry.epoch!==cpColdAccessEpoch()){entry.token.cancel();entry.task=null;return cpColdPostNative(url,body,options,beforeDispatch);}
 entry.used=true;
 if(!entry.response)entry.response=entry.task.then(outcome=>{
  cpCheck(entry.profile);
  if(entry.epoch!==cpColdAccessEpoch())return cpColdPostNative(url,body,options,beforeDispatch);
  if(!outcome.error){
   if(entry.provider==='quark'&&entry.cookieAtDispatch!==undefined&&ensureCookie()!==entry.cookieAtDispatch){
    const headers={};for(const key of Object.keys(outcome.value.headers||{}))if(key.toLowerCase()!=='set-cookie')headers[key]=outcome.value.headers[key];
    return Object.assign({},outcome.value,{headers});
   }
   return outcome.value;
  }
  if(['AUTH_FAILED','RATE_LIMITED','ABORTED','ACCOUNT_CHANGED','OPERATION_TIMEOUT','BETA_READ_UNUSED'].includes(outcome.error?.code)||[401,429].includes(Number(outcome.error?.status)))throw outcome.error;
  return cpColdPostNative(url,body,options,beforeDispatch);
 }).finally(()=>{entry.task=null;entry.response=null;});
 return entry.response;
};
const cpColdCheckedNative=cpB8CheckedCatalog;
cpB8CheckedCatalog=async function(share,cached,site,keyword,params,titles=[]){
 const usable=cpTargetCached(cached,params,titles);
 if(!usable&&share.provider==='baidu')cpB10StartBaiduUid(share);
 const entry=!usable?cpColdStartAccess(share):null;
 try{return await cpColdCheckedNative(share,cached,site,keyword,params,titles);}
 finally{if(entry){entry.token.cancel();if(cpReadOperation?.coldAccessStages)for(const [key,value] of cpReadOperation.coldAccessStages)if(value===entry)cpReadOperation.coldAccessStages.delete(key);entry.task=null;}}
};

// These caches supplement the native protocol. Every cached value remains
// tied to its original origin, profile, fixed lifetime and invalidation epoch.
const CP_QP_FAST_AUTH_MAX=900000,CP_QP_FAST_CHECK_TTL=60000;
let cpQpFastObserved='';
function cpQpFastEpoch(){return cpRead('qp-fast-epoch')||'';}
function cpQpFastProfile(){return cpActiveProfile||cpProfile;}
function cpQpFastObserve(){
 const epoch=cpQpFastEpoch(),identity=JSON.stringify([epoch,cpQpFastProfile()]);
 if(cpQpFastObserved!==identity){qpTokens.clear();qpLinkChecks.clear();cpQpFastObserved=identity;}
 return epoch;
}
function cpQpFastKey(kind,identity){return 'qp-fast-'+kind+'-v1:'+baiduSha1(JSON.stringify([cpQpFastProfile(),identity]));}
function cpQpFastRecord(kind,key){
 const value=cpRead(key),now=Date.now();
 if(!value||value.epoch!==cpQpFastEpoch()||!Number.isFinite(value.at)||!Number.isFinite(value.expires)||value.at>now||value.expires<=now)return null;
 const ttl=value.expires-value.at;
 if(kind==='auth')return ttl>0&&ttl<=CP_QP_FAST_AUTH_MAX&&typeof value.token==='string'&&value.token.length>0&&value.token.length<=8192&&!/[\x00-\x20\x7f]/.test(value.token)?value:null;
 return ttl===CP_QP_FAST_CHECK_TTL&&value.value?.validity==='ok'&&value.value.until===value.expires&&typeof value.value.summary==='string'&&value.value.summary.length<=2000&&typeof value.value.passcode==='string'&&value.value.passcode.length<=128&&!/[\x00-\x1f\x7f]/.test(value.value.passcode)?value:null;
}
function cpQpFastSave(kind,key,record){
 cpWrite(key,record);const index='qp-fast-'+kind+'-keys',stored=cpRead(index),keys=(Array.isArray(stored)?stored:[]).filter(k=>typeof k==='string'&&k!==key);keys.push(key);
 while(keys.length>(kind==='auth'?16:256))cpWrite(keys.shift(),null);cpWrite(index,keys);
}
function cpQpFastInvalidate(){
 cpWrite('qp-fast-epoch',String(Date.now())+':'+String(Math.random()));
 for(const kind of ['auth','check']){const index='qp-fast-'+kind+'-keys',keys=cpRead(index);for(const key of Array.isArray(keys)?keys:[])if(typeof key==='string'&&(key.startsWith('qp-fast-'+kind+'-v1:')||key.startsWith('qp-fast-'+kind+'-v2:')))cpWrite(key,null);cpWrite(index,[]);}
 cpQpFastObserve();
}
const cpQpFastTokenNative=qpGetToken;
qpGetToken=async function(site,force=false){
 const cpMatchingContext=cpMatchingCaptureContext(),profile=cpQpFastProfile();cpMatchingCheckContext(cpMatchingContext);
 // Preserve native denial/rate-limit suppression even on a persisted hit.
 const cpMatchingTokenContext=cpMatchingCaptureContext(),denied=cpMatchingTokenContext.quanpan?.tokenFailures?.get(site);if(denied)throw denied;
 if(force)cpQpFastInvalidate();
 const epoch=cpQpFastObserve(),key=cpQpFastKey('auth',site),cached=!force&&cpQpFastRecord('auth',key);
 if(cached){qpTokens.set(site,{token:cached.token,refreshAt:cached.expires,cpFastAt:cached.at});return cached.token;}
 const token=await cpQpFastTokenNative(site,force);cpMatchingCheckContext(cpMatchingContext);
 const native=qpTokens.get(site),now=Date.now();
 if(epoch===cpQpFastEpoch()&&native?.token===token){
  if(native.cpFastAt===undefined)native.cpFastAt=now;
  const expires=Math.min(native.refreshAt,native.cpFastAt+CP_QP_FAST_AUTH_MAX),record={epoch,at:native.cpFastAt,expires,token};
  native.refreshAt=expires;
  if(expires>now&&typeof token==='string'&&token.length<=8192&&!/[\x00-\x20\x7f]/.test(token))cpQpFastSave('auth',key,record);
 }
 return token;
};
const cpQpFastCheckKeyNative=qpCheckKey,cpQpFastCheckedNative=qpCheckedShare;
// Native pending checks and completed status memos use the same epoch/profile
// fence, so their late cleanup can never erase a newer generation's pending key.
qpCheckKey=function(share,site){return JSON.stringify([cpQpFastProfile(),cpQpFastEpoch(),cpQpFastCheckKeyNative(share,site)]);};
qpCheckedShare=async function(share,site,keyword){
 const cpMatchingContext=cpMatchingCaptureContext(),profile=cpQpFastProfile();cpMatchingCheckContext(cpMatchingContext);const epoch=cpQpFastObserve(),key=cpQpFastKey('check',cpQpFastCheckKeyNative(share,site)),cached=cpQpFastRecord('check',key);
 if(cached)return Object.assign({},cached.value);
 const value=await cpQpFastCheckedNative(share,site,keyword);cpMatchingCheckContext(cpMatchingContext);
 if(epoch===cpQpFastEpoch()&&value.validity==='ok'){
  const record={epoch,at:value.until-CP_QP_FAST_CHECK_TTL,expires:value.until,value:Object.assign({},value)};
  if(record.expires>Date.now()&&typeof value.summary==='string'&&value.summary.length<=2000&&typeof value.passcode==='string'&&value.passcode.length<=128&&!/[\x00-\x1f\x7f]/.test(value.passcode))cpQpFastSave('check',key,record);
 }
 return value;
};
const cpQpFastClearNative=clearRexCatalogCache;
clearRexCatalogCache=async function(...args){cpQpFastInvalidate();return cpQpFastClearNative(...args);};

/* directory-read-attempts-v1 */
const cpQpFastLoadNative=loadResource;
loadResource=function(params={}){if(params.refresh||params.forceRefresh)cpQpFastInvalidate();return cpQpFastLoadNative(params);};

async function readSiteCandidates(rows,{read,ready,canRead,check,failed,finished}){
 const groups=new Map(),running=new Set();let fatal=null,failure=null;
 for(const row of rows){
  if(!groups.has(row.provider))groups.set(row.provider,{entries:[],cursor:0,active:false,complete:false});
  groups.get(row.provider).entries.push(row);
 }
 const worker=async(provider,group)=>{
  while(group.cursor<group.entries.length){
   if(fatal||!canRead(provider))break;
   const row=group.entries[group.cursor++];
   try{check();const info=await read(row);check();if(fatal)break;if(info)await ready(info);}
   catch(error){
    if(['ABORTED','OPERATION_TIMEOUT','ACCOUNT_CHANGED','LOGIN_REQUIRED','RATE_LIMITED','INVALID_CONFIG','ACCESS_DENIED','SESSION_UNAVAILABLE'].includes(error?.code)){fatal??=error;throw error;}
    if(error?.code!=='INVALID_SHARE')failed(error);
   }
  }
  if(!group.complete&&group.cursor===group.entries.length){group.complete=true;finished?.(provider);}
 };
 const pump=()=>{
  for(const [provider,group] of groups){
   if(fatal||group.active||group.complete||!canRead(provider))continue;
   group.active=true;
   let task;task=Promise.resolve().then(()=>worker(provider,group)).catch(error=>{failure??=error;}).finally(()=>{
    group.active=false;running.delete(task);pump();
   });
   running.add(task);
  }
 };
 pump();
 while(running.size)await Promise.all([...running]);
 if(fatal)throw fatal;
 if(failure)throw failure;
}
async function cpSiteReadCandidate(row,params){
 const candidate=await params.cpSiteRead(row,params);if(!candidate)return candidate;
 const target=Number(params.season||1),record=cpB12IdentityRecord(params);
 const year=candidate.verifiedSeason===target?candidate.verifiedYear:record?.seasonYear;
 return Object.assign({},candidate,{verifiedTargetYear:Number.isInteger(year)&&year>=1800&&year<=2200?year:null,verifiedYears:cpSiteYears(params)});
}
function cpSiteYears(params){
 if(params.type==='movie')return [];
 const record=cpB12IdentityRecord(params);return record?[...new Set([record.seriesYear,record.seasonYear].filter(y=>Number.isInteger(y)&&y>=1800&&y<=2200))]:[];
}
async function cpSiteYearMatches(year,params){
 const requested=cpRequestedYear(params);if(requested.conflict)return false;
 if(!requested.year||year===requested.year)return true;
 if(params.type==='movie')return false;
 await cpB7TrustedTitles(params);return cpSiteYears(params).includes(year);
}
function cpSiteMatchingParams(value,params){
 const allowed=params.cpSiteVerifiedYears||cpSiteYears(params);if(!allowed.length)return params;
 const evidence=cpWithoutKnownTitles(value,cpRelevanceTitles(params)),years=[...evidence.matchAll(/(?:^|[^a-z0-9])((?:19|20)\d{2})(?=$|[^a-z0-9])/gi)].map(m=>Number(m[1]));
 if(!years.length||years.some(year=>!allowed.includes(year)))return params;
 return cpResourceForwardParams(params,{year:years[0],releaseYear:undefined,seriesName:cpMovieName(params.seriesName||params.title||params.name||params.keyword).name});
}
const cpSiteNativeTitleMatch=cpSearchTitleMatches;
cpSearchTitleMatches=function(value,params){return cpSiteNativeTitleMatch(value,typeof params.cpSiteRead==='function'?cpSiteMatchingParams(value,params):params);};
function cpSiteCandidateParams(params,candidate){
 if(typeof params.cpSiteRead!=='function')return params;
 const extra={cpSiteVerifiedYears:candidate.verifiedYears||[]};
 if(!cpRequestedYear(params).year&&Number.isInteger(candidate.verifiedTargetYear))extra.year=candidate.verifiedTargetYear;
 return cpResourceForwardParams(params,extra);
}

episodeIdentity=function(name){
 name=cpNormalizeEpisodeLabel(name);
 const stem=String(name||"").replace(/\.[a-z0-9]{2,5}$/i,"");
 const explicit=/s(\d{1,2})[ ._-]*e(\d{4})(?!\d)/i.exec(stem);if(explicit)return {key:"s"+Number(explicit[1])+"e"+Number(explicit[2]),season:Number(explicit[1]),episode:Number(explicit[2])};
 // Variety shows split one period into 上/中/下 parts; the part must join
 // the identity or 上 and 下 collapse into a single episode group. Check
 // this before the native parser and the 特别篇/番外 exclusion below: the
 // show title itself may contain 特别篇 (e.g. 哈哈哈哈哈特别篇) while its
 // files are still 第X期上/下.
 const period=/第\s*(\d{1,3})\s*期\s*(?:[（(]\s*)?(上下|上|中|下)(?:\s*[）)])?(?:集)?(?=$|[\s._\-【\[(（：:，,、|｜/\\])/.exec(stem);
 if(period&&Number(period[1])>=1){const s=/第\s*(\d+)\s*季|\bS(\d+)\b/i.exec(stem),season=s?Number(s[1]||s[2]):1,part={"上":0,"中":1,"下":2,"上下":3}[period[2]];
  return {key:"s"+season+"e"+Number(period[1])+"p"+part,season,episode:Number(period[1]),part,label:"第"+Number(period[1])+"期"+period[2]};}
 const original=cpNativeEpisode(name);if(original.episode!=null||/特别篇|番外|预告|花絮|\b(?:OVA|OAD|SP)\b/i.test(name))return original;
 const m=/\s-\s*(\d{1,3})(?=\s|\[|$)/.exec(stem)||/\]\[(\d{1,3})\](?=\[|$)/.exec(stem)||/第\s*(\d{1,3})\s*期/.exec(stem);
 if(!m||Number(m[1])<1)return original;const s=/第\s*(\d+)\s*季|\bS(\d+)\b/i.exec(stem),season=s?Number(s[1]||s[2]):1;
 return {key:"s"+season+"e"+Number(m[1]),season,episode:Number(m[1])};
};

// Numbered episode labels may use a tilde before a quality tag.
function cpNormalizeEpisodeLabel(name){
 let value=String(name||"").normalize("NFKC").replace(/[\u200b-\u200f\u202a-\u202e\ufeff]/g,"");
 const original=value;
 // Erase only understood presentation fields before a numeric label. Unknown
 // bracketed words may be another work's title and remain identity evidence.
 for(let i=0;i<8;i++){
  const prefix=/^\s*(?:\[([^\]]+)\]|【([^】]+)】|\(([^)]+)\))\s*/.exec(value);
  if(!prefix||typeof cpFileMetadata!=="function"||cpFileKey(cpFileMetadata(prefix[1]||prefix[2]||prefix[3])))break;
  value=value.slice(prefix[0].length);
 }
 // Removing a decoration must not turn an ambiguous numeric range/list into
 // the native parser's otherwise valid leading number.
 if(value!==original&&/^\s*\d/.test(value)){
  const numeric=cpFileMetadata(value.replace(/\.[a-z0-9]{2,5}$/i,""));
  if(!/^[\p{P}\p{S}\s]*\d{1,3}[\p{P}\p{S}\s]*$/u.test(numeric))return original;
 }
 const bracket=/^\s*(?:\[\s*(\d{1,3})\s*\]|【\s*(\d{1,3})\s*】|\(\s*(\d{1,3})\s*\))(?=$|[ ._-])/.exec(value);
 if(bracket){
  const tail=value.slice(bracket[0].length).replace(/\.[a-z0-9]{2,5}$/i,"");
  if(typeof cpFileMetadata!=="function"||cpFileKey(cpFileMetadata(tail)))return original;
  value="E"+(bracket[1]||bracket[2]||bracket[3])+value.slice(bracket[0].length);
 }
 return value.replace(/^(\s*\d{1,3})[~～](?=(?:[248]K|\d{3,4}P)(?:[ ._~-]|$))/i,"$1-");
}

function cpSortDisplayedResources(rows){
 if(!Array.isArray(rows))return rows;
 const size=row=>{const m=/^\s*\[(\d+(?:\.\d+)?)\s*(GB|MB)\]/i.exec(String(row?.name||''));const n=m?Number(m[1])*(m[2].toUpperCase()==='GB'?1024:1):-1;return Number.isFinite(n)?n:-1;};
 return rows.map((row,index)=>({row,index,size:size(row)})).sort((a,b)=>b.size-a.size||a.index-b.index).map(item=>item.row);
}

const cpSearchIndexNative=qpSeriesIndexRead;
qpSeriesIndexRead=function(key){
 const current=cpSearchIndexNative(key);if(current.candidates.length)return current;
 const previous=key.replace(QP_INDEX_PREFIX+'search-v2:',QP_INDEX_PREFIX+'coverage-v1:');
 if(previous===key)return current;
 const legacy=cpSearchIndexNative(previous);
 return legacy.candidates.length?Object.assign({},legacy,{candidates:[]}):current;
};

// Search cards are discovery hints. Catalog and file predicates retain their
// own season, episode and identity checks after this inexpensive admission step.
function cpSearchResultKey(value){
 return String(value||'').replace(/[\s·:：._\-()[\]（）【】《》〈〉「」『』\u200b-\u200f\u202a-\u202e\ufeff]/g,'').toLowerCase();
}
function cpSearchResultMatches(value,params){
 const requested=cpRequestedYear(params);if(requested.conflict)return false;
 const raw=String(value||''),key=cpSearchResultKey(raw);
 const titles=cpRelevanceTitles(params).map(title=>{
  const name=cpMovieName(title,requested.year).name.replace(/\s*(?:第\s*[一二三四五六七八九十百\d]+\s*季|Season[ ._-]*\d+|(?:^|[ ._-])S\d{1,2})\s*$/i,'');
  return cpMovieName(name,requested.year).name;
 }).filter(Boolean);
 if(!key||!titles.some(title=>{const name=cpSearchResultKey(title);return name&&key.includes(name);}))return false;
 if(!requested.year)return true;
 let identity=null;
 // Numeric names such as 1984 are identity evidence, not release years.
 for(const title of titles){
  const name=cpSearchResultKey(title);if(!name)continue;
  const numeric=/^\d+$/.test(name);
  // Use the same optional separators as containment, including a number
  // joined to the host name but separated on the site (银翼杀手 2049).
  const pattern=Array.from(name,character=>character.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('[\\s·:：._\\-()[\\]（）【】《》〈〉「」『』\\u200b-\\u200f\\u202a-\\u202e\\ufeff]*');
  const match=new RegExp((numeric?'(^|[^0-9])':'')+pattern+(numeric?'(?![0-9])':''),'i').exec(raw);
  if(match&&(!identity||match.index<identity.index||match.index===identity.index&&match[0].length>identity[0].length))identity=match;
 }
 // Mask one actual name occurrence, preserving separate release-year labels.
 let evidence=identity?raw.slice(0,identity.index)+' '+raw.slice(identity.index+identity[0].length):raw;
 // Explicit pixel dimensions and scan labels cannot supply a release year.
 evidence=evidence.replace(/\d{3,5}\s*[x×*]\s*\d{3,5}|(?:^|[^0-9])\d{3,4}\s*[pi](?=$|[^a-z])/gi,' ');
 const years=Array.from(evidence.matchAll(/(?:^|[^0-9])([0-9]{4})(?![0-9])/g),match=>Number(match[1])).filter(year=>year>=1970);
 return !years.length||years.includes(requested.year);
}

// Pure catalog matching: normalize presentation, retain identity-bearing text,
// and report why a file was selected. No provider calls or directory traversal.
function cpFileText(value){return String(value||'').normalize('NFKC').replace(/[\u200b-\u200f\u202a-\u202e\ufeff]/g,'');}
function cpFileKey(value){return cpFileText(value).replace(/[\p{P}\p{S}\s]/gu,'').toLowerCase();}
const CP_FILE_TMDB_TAG=/\{tmdb(?:id)?[ ._:=\-]+(\d+)\}|\[tmdb(?:id)?[ ._:=\-]+(\d+)\]/gi;
function cpFileTitlePattern(title){
 return Array.from(cpFileKey(title),c=>c.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('[\\p{P}\\p{S}\\s]*');
}
function cpFileTechnicalLabel(value){
 // Read compact quality/audio labels as complete known fields. Unmarked
 // unknown suffixes may be another work, so never erase them as publishers.
 const cores=[String(value||'')];
 for(const core of cores){
  let key=cpFileKey(core),count=0,resolution=false;
  while(key){
   const atom=/^(?:\d{3,4}[pi]|[248]k|webdl|webrip|bluray|remux|hdtv|uhd|fhd|hq|hdr10|hdr|sdr|dv|dolbyvision|[xh]26[45]|hevc|avc|av1|(?:aac|ddp?|dtshd|dts|truehd|eac3|ac3)(?:[257]1|20)?|hifi|flac|atmos|无损声|无损音轨|高码率|高码|\d{2,3}fps)/i.exec(key);
   if(!atom)break;
   resolution=resolution||/^(?:\d{3,4}[pi]|[248]k)$/i.test(atom[0]);count++;key=key.slice(atom[0].length);
  }
  if(!key&&resolution&&count>=2)return true;
 }
 return false;
}
function cpFileMetadata(value){
 if(cpFileTechnicalLabel(value))return ' ';
 return value
  // Release groups follow a technical field, never a bare film name. Keep
  // explicit sequel ordinals even when they occur after an encoding label.
  .replace(/((?:[xh][ ._-]*26[45]|hevc|avc|av1|aac(?:\d(?:\.\d)?)?))[ ._]*-([a-z][a-z0-9]{1,30})$/gi,(all,codec,group)=>/^(?:(?:part|vol|chapter)?(?:[ivx]+|\d+))$/i.test(group)?all:codec)
  .replace(/\d{3,5}\s*[x×*]\s*\d{3,5}|\b\d{3,4}\s*[pi]\b|\b[248]k\b/gi,' ')
  .replace(/\b(?:av3a|aac|ddp?|dts(?:[ ._-]*hd)?|truehd|eac3|ac3)(?:[ ._-]*(?:ma[ ._-]*)?\d(?:\.\d){0,2})?\b/gi,' ')
  .replace(/\b(?:web[ ._-]*dl|web[ ._-]*rip|blu[ ._-]*ray|bd[ ._-]*rip|remux|hdtv|uhd|fhd|hq|hdr(?:10\+?)?|sdr|dv|dolby[ ._-]*vision|[xh][ ._-]*26[45]|hevc|avc|av1|aac|flac|dts(?:[ ._-]*hd)?|truehd|ddp?|eac3|ac3|atmos|amzn|nf|dsnp|hmax|atvp|dual|multi[ ._-]*audio|proper|repack|internal|extended(?:[ ._-]*cut)?|director['’]?s[ ._-]*cut|unrated|uncut|remastered)\b/gi,' ')
  .replace(/\b\d+(?:\.\d+)?\s*(?:fps|bit|gb|mb)\b|\b[257]\.1\b/gi,' ')
  .replace(/\b(?:hd[ ._-]?)?(?:tc|ts|cam)(?:版)?(?=$|[^a-z0-9])/gi,' ')
  .replace(/(?:更新(?:至|到)?|更至|全)\s*\d+\s*[集话期]|高码率|高码|高清|超清/g,' ')
  .replace(/(?:官方|内封|外挂)?(?:简繁|简体|繁体|中英|简中|繁中|双语|多语)?(?:中文字幕|英文字幕|字幕|中字|双字)|国粤双语|[中英日韩德法西俄泰粤国]+语|多音轨|加长版|导演剪辑版|未删减版|修复版|完整版|无广分享|推荐|正片|合集|电视剧|剧集|国漫|动漫|电影|更新中|已完结|完结|蓝光|杜比|原盘|真彩|臻彩/g,' ');
}
// One content-checked context per live params object. No files or final decisions
// are retained; parent facts have a deterministic FIFO bound. Oversized alias
// sets use the original uncached path rather than retaining unbounded patterns.
const cpFileMatchingContexts=new WeakMap();
function cpFileMatchingContext(params,titles){
 const requested=cpRequestedYear(params),hostTitles=cpRelevanceTitles(params);
 if(titles.length>64||hostTitles.length>64)return null;
 const signature=JSON.stringify([params.type,params.season,params.episode,requested,params.cpFileContextTitle,params.cpFileContextSeason,params.cpFileContextAmbiguous,titles,hostTitles]);
 const previous=cpFileMatchingContexts.get(params);if(previous?.signature===signature)return previous;
 const patterns=new Map(),descriptor=title=>{
  if(!patterns.has(title))patterns.set(title,Object.assign({key:cpFileKey(title)},cpFileTitleRegex(title)));
  return patterns.get(title);
 };
 // These orders intentionally differ: extra-marker masking sorts raw aliases,
 // while identity evidence deduplicates and sorts their parsed movie names.
 const without=[...titles].filter(Boolean).sort((a,b)=>cpFileKey(b).length-cpFileKey(a).length).map(title=>descriptor(cpMovieName(title).name));
 const names=[...new Set(titles.filter(t=>typeof t==='string'&&t.trim()).map(t=>cpMovieName(t).name))].sort((a,b)=>cpFileKey(b).length-cpFileKey(a).length).map(descriptor);
 const context={signature,requested,without,names,parents:new Map()};
 cpFileMatchingContexts.set(params,context);return context;
}
function cpCreateMatchingFileMatcher(params,titles=cpRelevanceTitles(params)){
 const snapshot=Object.assign({},params),names=[...titles];
 if(Array.isArray(params.alternativeTitles))snapshot.alternativeTitles=[...params.alternativeTitles];
 if(Array.isArray(params.aliases))snapshot.aliases=[...params.aliases];
 const context=cpFileMatchingContext(snapshot,names);
 return video=>cpFileMatchDecision(video,snapshot,names,context);
}
function cpFileParentEvidence(value,titles,context){
 const cached=context?.parents.get(value);
 if(cached)return {...cached,years:[...cached.years]};
 let evidence=cpFileTitleEvidence(value,titles,context);
 // Alphabetic catalog indexes precede Chinese titles; do not erase suffixes.
 if(evidence.matched&&/^[a-z]$/i.test(evidence.residual)&&/^[a-z][ ._-]+(?=\p{Script=Han})/iu.test(cpFileText(value)))evidence=cpFileTitleEvidence(cpFileText(value).replace(/^[a-z][ ._-]+/i,''),titles,context);
 // Folder roles must be whole labels; a movie called "Video" retains its name.
 if(!evidence.matched&&/^(?:视频|正片|资源|video|videos|media|mp4|mkv|movies|tv)$/i.test(cpFileKey(value)))evidence.residual='';
 if(context){
  if(context.parents.size>=128)context.parents.delete(context.parents.keys().next().value);
  context.parents.set(value,{...evidence,years:[...evidence.years]});
 }
 return evidence;
}
function cpFileTitleRegex(title){
 const key=cpFileKey(title),left=/^[a-z0-9]/i.test(key)?'(^|[^a-z0-9])':'',right=/[a-z0-9]$/i.test(key)?'(?=$|[^a-z0-9]|S\\d{1,2}[ ._-]*E\\d+)':'';
 return {left,re:new RegExp(left+cpFileTitlePattern(title)+right,'iu')};
}
function cpFileWithoutTitles(value,titles,context){
 let text=cpFileText(value);
 const patterns=context?context.without:[...titles].filter(Boolean).sort((a,b)=>cpFileKey(b).length-cpFileKey(a).length).map(title=>cpFileTitleRegex(cpMovieName(title).name));
 for(const {re,left} of patterns)text=text.replace(re,(_,boundary)=>left?(boundary||'')+' ':' ');
 return text;
}
function cpFileTitleEvidence(value,titles,context){
 let text=cpFileText(value).replace(CP_FILE_TMDB_TAG,' '),matched=false;
 const names=context?context.names:[...new Set(titles.filter(t=>typeof t==='string'&&t.trim()).map(t=>cpMovieName(t).name))].sort((a,b)=>cpFileKey(b).length-cpFileKey(a).length).filter(title=>cpFileKey(title)).map(title=>Object.assign({key:cpFileKey(title)},cpFileTitleRegex(title)));
 for(const {key,re,left} of names){
  if(!key)continue;
  // Non-global/non-sticky expressions can be reused without lastIndex state.
  // Latin words and numeric film names cannot match inside another word/number.
  const hit=re.exec(text);
  if(!hit)continue;
  // A release-group prefix is presentation only when a real name follows it.
  if(!matched){const start=hit.index+(left?hit[1].length:0);text=text.slice(0,start).replace(/^[\s\p{S}]*(?:(?:\[[^\]]+\]|【[^】]+】)\s*)+/u,'')+text.slice(start);}
  text=text.replace(re,(_,boundary)=>left?(boundary||'')+' ':' ');matched=true;
 }
 const years=Array.from(text.replace(/\d{3,5}\s*[x×*]\s*\d{3,5}|\b\d{3,4}\s*[pi]\b/gi,' ').matchAll(/(?:^|[^0-9])([0-9]{4})(?![0-9])/g),m=>Number(m[1])).filter(y=>y>=1970);
 const residual=cpFileKey(cpFileMetadata(text)
  .replace(/(?:^|[^0-9])[0-9]{4}(?![0-9])/g,m=>Number(m.replace(/\D/g,''))>=1970?' ':m)
  .replace(/S\d{1,2}[ ._-]*E\d+|(?:^|[^a-z0-9])(?:Season|S)[ ._-]*\d+(?=$|[^a-z0-9])|第\s*[一二三四五六七八九十百\d]+\s*季|第\s*\d+\s*[集话期]|(?:^|[^a-z0-9])(?:Episode|EP?)[ ._-]*\d+/gi,' '));
 return {matched,years,residual};
}
// A verified single-work resource can identify numeric episode files. Unknown
// directory spelling is missing evidence, not evidence of another work.
function cpFileResourceContext(params,titles,context){
 if(context&&context.resource!==undefined)return context.resource;
 const result=()=>{
 const value=cpFileText(params.cpFileContextTitle).replace(CP_FILE_TMDB_TAG,' ').trim();
 if(!value)return false;
 if(!cpSearchTitleMatches(value,Object.assign({},params,{alternativeTitles:titles}))){
  // Recognize media labels around a title without masking an unknown bracketed prefix.
  const identity=cpFileTitleEvidence(value.replace(/[\[\]【】]/g,' '),titles,context);
  const season=params.type==='movie'?null:cpExplicitSeason(value),requested=context?context.requested:cpRequestedYear(params);
  if(!identity.matched||identity.residual||requested.conflict||
    requested.year&&identity.years.some(year=>year!==requested.year)||
    season!==null&&season!==Number(params.season||1))return false;
 }
 // A single-work site card owns the identity. Explicit multi-work collections
 // still need a named branch; arbitrary catalog spelling is never a veto.
 return !/合集/.test(value)||!cpFileTitleEvidence(value,titles,context).residual;
 };
 const verified=result();if(context)context.resource=verified;return verified;
}
function cpFileCatalogParams(params,files){
 if(params.type==='movie'||cpFileResourceContext(params,cpRelevanceTitles(params))||params.cpFileContextAmbiguous)return params;
 const titles=cpRelevanceTitles(params),context=cpFileMatchingContext(params,titles),branches=new Set();
 for(const file of files){
  const part=String(file.parentPath||file.parent_path||'').split(/[/\\]/).filter(Boolean).find(p=>{const e=cpFileParentEvidence(p,titles,context);return e.matched||e.residual;});
  if(part)branches.add(cpFileKey(part));
 }
 return branches.size>1?Object.assign({},params,{cpFileContextAmbiguous:true}):params;
}
function cpFileMatchDecision(video,params,titles=cpRelevanceTitles(params),context=cpFileMatchingContext(params,titles)){
 video=cpCandidateEpisodeVideo(video,params,titles);
 const rawParent=video?.parentPath||video?.parent_path;
 const name=cpFileText(video?.file_name).replace(/\.[a-z0-9]{2,5}$/i,''),parent=cpFileText(params.cpFileNormalizeParent?.(rawParent)??rawParent),requested=context?context.requested:cpRequestedYear(params);
 const evidence={fileSeason:cpExplicitSeason(name),parentSeason:cpExplicitSeason(parent.replace(/\bS\s+(\d+)/gi,'S$1')),contextSeason:params.cpFileContextSeason??null};
 const result=(matched,reason)=>({matched,reason,evidence});
 if(requested.conflict)return result(false,'requested-year-conflict');
 const tmdbId=String(params.tmdbId||params.tmdbID||'');
 if(/^\d+$/.test(tmdbId)){
  for(const value of [name,parent,cpFileText(params.cpFileContextTitle)]){
   for(const tag of value.matchAll(CP_FILE_TMDB_TAG))if((tag[1]||tag[2])!==tmdbId)return result(false,'tmdb-id-conflict');
  }
 }
 if(cpHasExtraMarker({file_name:cpFileWithoutTitles(video?.file_name,titles,context),parentPath:cpFileWithoutTitles(parent,titles,context)},[]))return result(false,'extra');
 const verifiedResource=cpFileResourceContext(params,titles,context);
 if(verifiedResource&&params.type==='movie'){
  if(/S\d+[ ._-]*E\d+|第\s*\d+\s*[集话]/i.test(name))return result(false,'episode-in-movie');
  return result(true,'resource-title');
 }
 const file=verifiedResource?{matched:false,years:[],residual:''}:cpFileTitleEvidence(name,titles,context);evidence.file=file;
 const parents=verifiedResource?[]:parent.split(/[/\\]/).filter(Boolean).map(p=>cpFileParentEvidence(p,titles,context));evidence.parents=parents;
 const namedParent=[...parents].reverse().find(p=>p.matched);
 if(namedParent?.residual)return result(false,'parent-identity-conflict');
 for(const title of verifiedResource?[]:titles){
  const key=cpFileKey(cpMovieName(title).name),number=/^(.*?)(\d+)$/.exec(key);
  if(number&&number[1]&&parent.split(/[/\\]/).filter(Boolean).some((p,i)=>{if(parents[i].matched)return false;const other=cpFileKey(cpFileMetadata(p));return other.startsWith(number[1])&&/^\d+$/.test(other.slice(number[1].length))&&other!==key;}))return result(false,'parent-identity-conflict');
 }
 if(params.type==='movie'){
  if(/S\d+[ ._-]*E\d+|第\s*\d+\s*[集话]/i.test(name))return result(false,'episode-in-movie');
  if(file.residual)return result(false,file.matched?'identity-conflict':'unverified-file-title');
  const meaningful=[...parents].reverse().find(p=>p.matched||p.residual);
  if(!file.matched&&meaningful&&!meaningful.matched)return result(false,'parent-identity-conflict');
  const resource=cpFileTitleEvidence(params.cpFileContextTitle||'',titles,context);evidence.resource=resource;
  const identity=file.matched?file:([...parents].reverse().find(p=>p.matched)||resource);
  if(!identity?.matched||identity.residual)return result(false,'missing-title-evidence');
  if(requested.year&&[...file.years,...identity.years].some(y=>y!==requested.year))return result(false,'year-conflict');
  return result(true,file.matched?'file-title':identity===resource?'resource-title':'parent-title');
 }
 const episode=Number(params.episode),season=Number(params.season||1);
 if(!Number.isFinite(episode)||episode<=0)return result(true,'episode-not-requested');
 if(evidence.fileSeason!==null&&evidence.parentSeason!==null&&evidence.fileSeason!==evidence.parentSeason)return result(false,'season-conflict');
 if(evidence.contextSeason!==null&&evidence.contextSeason!==season)return result(false,'season-conflict');
 if((evidence.fileSeason??evidence.parentSeason??evidence.contextSeason??1)!==season)return result(false,'season-conflict');
 // A combined episode file has no reliable start offset for the requested card.
 if(/(?:S\d+[ ._-]*E|\bE|第)\d+\s*[-~～]\s*(?:S\d+E|E)?\d+/i.test(name))return result(false,'ambiguous-episode-range');
 const markers=Array.from(name.matchAll(/S(\d{1,2})[ ._-]*E(\d+)|第\s*(\d+)\s*[集话期]|(?:^|[^a-z0-9])(?:Episode|EP?)[ ._-]*(\d+)/gi));
 if(markers.some(m=>m[1]&&Number(m[1])!==season))return result(false,'season-conflict');
 if(markers.some(m=>Number(m[2]||m[3]||m[4])!==episode))return result(false,'episode-conflict');
 const id=episodeIdentity(cpFileText(video?.file_name));evidence.episode=id.episode;
 if(id.episode!==episode)return result(false,'episode-conflict');
 // Empty titles are the existing cheap plausibility probe before alias lookup.
 if(!titles.length)return result(true,'episode-probe');
 if(verifiedResource)return result(true,'resource-title-and-episode');
 // Text after an explicit episode marker can be an episode subtitle. Identity
 // before that marker must still agree; a matching suffix cannot rescue it.
 const marker=/(?:S\d{1,2}[ ._-]*E\d+|第\s*\d+\s*[集话期]|(?:^|[ ._-])(?:Episode|EP?)[ ._-]*\d+|\s-\s*\d+)/i.exec(name);
 const prefix=marker?cpFileTitleEvidence(name.slice(0,marker.index),titles,context):file;
 if(prefix.residual&&(prefix.matched||!/^\d+$/.test(prefix.residual)))return result(false,prefix.matched?'identity-conflict':'unverified-file-title');
 if(!prefix.matched){
  if((params.cpFileContextAmbiguous||video.cpFileContextAmbiguous)&&!parents.some(p=>p.matched&&!p.residual))return result(false,'ambiguous-resource-context');
  const meaningful=[...parents].reverse().find(p=>p.matched||p.residual);
  if(meaningful&&(!meaningful.matched||meaningful.residual)){
   const unresolved=parents.filter(p=>p.residual&&!p.matched),path=cpFileWithoutTitles(parent,titles,context);
   const ambiguous=params.cpFileContextAmbiguous||video.cpFileContextAmbiguous||namedParent||unresolved.length>1||/(?:多部|多剧|影视|电视剧|电影)合集|其他(?:影视|电影|剧)/.test(path);
   if(ambiguous||!cpFileResourceContext(params,titles,context))return result(false,'parent-identity-conflict');
  }
  if(String(params.cpFileContextTitle||'').trim()&&!namedParent)return result(false,'missing-title-evidence');
 }
 return result(true,prefix.matched?'file-title-and-episode':'context-and-episode');
}

// Success quotas belong to shares, not files or attempted catalogs. Keep the
// native HTTP/source/transfer queues as the only concurrency owners.
function cpSuccessQuota({counts,limit,blocked,check,stopped,onVacancy}){
 const states=new Map(),seen=new Set(),running=new Set();let closed=false,error=null,refillError=null,total=0;
 const state=provider=>{if(!states.has(provider))states.set(provider,{success:0,active:0,attempts:0,queue:[],refilling:false,discoveryDone:false});return states.get(provider);};
 const goal=()=>Math.max(1,Number(limit())||1);
 const full=()=>cpResourceOwner?.moduleQuota?cpResourceOwner.moduleQuota.full:total>=goal();
 // One extra extraction attempt per provider, shared by all failed primary slots.
 // A different passcode is another real attempt; identical candidates are deduplicated.
 // Missing/legacy settings retain the default enabled behavior.
 const extra=cpShared()?.candidateFailureFallback==='disabled'?0:1;
 const budget=()=>goal()+extra;
 const sync=()=>{
  for(const [provider,s] of states)counts.set(provider,full()||blocked(provider)||s.attempts>=budget()?goal():Math.min(goal(),s.success+s.active+s.queue.length));
  if(full())for(const provider of ["quark", "baidu", "uc", "115", "123", "guangya", "yidong"])counts.set(provider,goal());
 };
 const pump=()=>{
  sync();if(closed||error||stopped()||full())return;
  try{check();}catch(e){error=e;return;}
  // Empty providers enter native queues before providers filling later slots.
  const ordered=[...states].sort((a,b)=>a[1].success-b[1].success);
  for(const [provider,s] of ordered){
   while(!closed&&!stopped()&&!full()&&!blocked(provider)&&s.queue.length&&s.success+s.active<goal()&&s.attempts<budget()){
    const {key,work}=s.queue.shift();s.active++;s.attempts++;sync();
    let task;task=Promise.resolve().then(()=>{check();if(closed||stopped()||full()||blocked(provider))return false;return work();}).then(ok=>{if(ok==='skip')s.attempts--;else if(ok&&total<goal()&&(!cpResourceOwner?.moduleQuota||cpResourceOwner.moduleQuota.acceptedAttempts.has(key))){s.success++;total++;}},e=>{error=error||e;}).finally(()=>{s.active--;running.delete(task);pump();});running.add(task);
   }
  }
  sync();
  if(onVacancy&&!refillError)for(const [provider,s] of ordered){
   if(closed||error||stopped()||full()||blocked(provider)||s.refilling||s.discoveryDone||!s.attempts||s.attempts>=budget()||s.success+s.active+s.queue.length>=goal())continue;
   s.refilling=true;const before=seen.size;let task;
   task=Promise.resolve().then(()=>onVacancy(provider)).then(()=>{if(seen.size===before)s.discoveryDone=true;},e=>{if(['ABORTED','ACCOUNT_CHANGED','OPERATION_TIMEOUT'].includes(e?.code))error=error||e;else refillError=refillError||e;}).finally(()=>{s.refilling=false;running.delete(task);pump();});running.add(task);
  }
 };
 return {
  has:key=>seen.has(key),
  successes:provider=>state(provider).success,
  offer(provider,key,work){if(closed||full()||seen.has(key)||blocked(provider)||state(provider).attempts>=budget())return;seen.add(key);state(provider).queue.push({key,work});pump();},
  sync,
  failure:()=>refillError,
  stopDiscovery:reason=>{refillError=refillError||reason;},
  async drain(){pump();while(running.size)await Promise.all([...running]);check();if(error)throw error;},
  close(){closed=true;for(const s of states.values())s.queue.length=0;sync();return Promise.allSettled([...running]);}
 };
}

const cpMediaIndexRead=qpSeriesIndexRead;
qpSeriesIndexRead=function(key){const value=cpMediaIndexRead(key);if(value.cpMediaSchema===1||!key.includes('selected-index.search-v2:'))return value;
 for(const candidate of value.candidates||[])if(candidate.shares[0]?.provider==='quark'){qpInvalidateShareCatalog(candidate.shares[0]);delete value.entries[qpCandidateKey(candidate.shares[0])];}
 return Object.assign({},value,{candidates:[],cpMediaSchema:1});};


function cpQuarkCandidateVideo(item){
 if(!item||item.dir===true||String(item.dir)==='1'||item.file_type==='folder'||item.obj_category==='folder')return false;
 return String(item.file_type||'').includes('video')||item.obj_category==='video'||/\.(mp4|mkv|avi|mov|flv|wmv|ts|m2ts|webm|m4v)$/i.test(String(item.file_name||''));
}
function cpCandidateEpisodeVideo(video,params,titles){
 if(params.type==='movie'||!video)return video;
 const original=cpFileText(video.file_name),stem=original.replace(/\.[a-z0-9]{2,5}$/i,'');
 if(episodeIdentity(original).episode!=null)return video;
 // Bare trailing numbers are accepted only after removing a verified title.
 // Keep unrecognized text, independent numbers, years and bare resolutions.
 const evidence=cpFileTitleEvidence(stem,titles);
 if(!evidence.matched)return video;
 const named=titles.find(title=>cpFileTitleEvidence(stem,[title]).matched);
 const remainder=cpFileMetadata(cpFileWithoutTitles(stem,titles));
 const number=/^[\p{P}\p{S}\s]*(\d{1,3})[\p{P}\p{S}\s]*$/u.exec(remainder);
 if(!number||Number(number[1])<1)return video;
 return Object.assign({},video,{file_name:named+'.E'+Number(number[1])+'.mkv'});
}

function cpShareExtractionText($,el){
 const element=$(el),href=element.attr('href')||'',own=element.attr('data-clipboard-text')||href;
 // Include sibling code text for hidden URLs. Preserve every neighboring href
 // so the password reader can stop at the next link rather than borrow its code.
 const node=href?element.parent():element;
 const markup=String(node.html()||'').replace(/<a\b[^>]*\bhref\s*=\s*(["'])(.*?)\1[^>]*>/gi,(_,quote,href)=>' '+href+' ')
  .replace(/<\/(?:p|li|tr|section)>/gi,'\u0001').replace(/<br\s*\/?\s*>/gi,'\n');
 // Only reparse contexts that may contain shares. Navigation otherwise causes
 // hundreds of redundant native HTML parses. Keep the original parent scope.
 // Keep encoded URL characters eligible; strip inline tags using existing markup.
 const contexts=cpShareExtractionText.contexts||(cpShareExtractionText.contexts=new WeakMap());
 let cache=contexts.get($);if(!cache){cache=new Map();contexts.set($,cache);}
 let saved=cache.get(markup);
 const possible=/(?:pan\.quark\.cn|drive\.uc\.cn|pan\.baidu\.com|(?:115|anxia|115cdn)\.com|(?:123pan|123684|123865|123912|123952|123592)\.(?:com|cn)|guangyapan\.com|(?:yun|caiyun)\.139\.com|&(?:#(?:x[\da-f]+|\d+);?|(?:colon|sol|period|Tab|NewLine);))/i;
 if(!saved){saved={possible:possible.test(markup.replace(/<!--[\s\S]*?-->|<(?:"[^"]*"|'[^']*'|[^'">])*>/g,''))};cache.set(markup,saved);}
 if(!saved.possible&&!possible.test(own+' '+href))return '';
 const text=saved.text===undefined?(saved.text=Widget.html.load(markup).text().replace(/&amp;/g,'&')):saved.text;
 return (own&&!text.includes(own)?own+' ':'')+text;
}

// Keep the established stored credential/session format. Only the form input
// changes: a local set is composed as a whole, never from shared account parts.
function cpGuangyaCredentialParams(params,previous=""){
 if(!params||typeof params!=='object'||Array.isArray(params))return params;
 const fields=['guangyaRefreshToken','guangyaDeviceId'];
 if(!fields.some(key=>Object.prototype.hasOwnProperty.call(params,key)))return params;
 for(const key of ['guangyaAuth',...fields])if(Object.prototype.hasOwnProperty.call(params,key)&&(typeof params[key]!=='string'||/[\x00-\x1f\x7f]/.test(params[key])))throw new Error('光鸭凭证格式无效');
 const refresh=String(params.guangyaRefreshToken||'').trim(),device=String(params.guangyaDeviceId||'').trim();
 // Keep the configured identity when its original refresh input is unchanged.
 // Rotated sessions are cached under that identity, independently of the form.
 if(Object.prototype.hasOwnProperty.call(params,'guangyaRefreshToken')&&!Object.prototype.hasOwnProperty.call(params,'guangyaAuth')&&!Object.prototype.hasOwnProperty.call(params,'guangyaDeviceId')){
  if(!refresh)return Object.assign({},params,{guangyaAuth:''});
  try{
   const saved=JSON.parse(previous),session=Object.assign({},saved,saved.appSession||saved.webSession);
   if((session.refreshToken||session.refresh_token)===refresh)return Object.assign({},params,{guangyaAuth:previous});
  }catch(_){}
  return Object.assign({},params,{guangyaAuth:JSON.stringify({refreshToken:refresh})});
 }
 // Old JSON configurations still arrive under the existing access-token key.
 if(!refresh&&!device)return params;
 const raw=String(params.guangyaAuth||'').trim();let auth;
 try{auth=raw.startsWith('{')?JSON.parse(raw):{accessToken:raw};}catch(_){throw new Error('光鸭凭证格式无效');}
 if(!auth||typeof auth!=='object'||Array.isArray(auth))throw new Error('光鸭凭证格式无效');
 if(Object.prototype.hasOwnProperty.call(params,'guangyaRefreshToken')){auth.refreshToken=refresh;delete auth.refresh_token;}
 if(Object.prototype.hasOwnProperty.call(params,'guangyaDeviceId')){auth.deviceId=device;delete auth.device_id;}
 return Object.assign({},params,{guangyaAuth:JSON.stringify(auth)});
}

// Compose a complete local credential without changing stored session identity
// or borrowing refresh/device values from the common account.


function cpPlaybackInitializeAccounts(){
 if(!cpRead("local-initialized")){
  [STORAGE_COOKIE_KEY,CP_COOKIE_ROOT+"baidu.cookie",CP_COOKIE_ROOT+"115.cookie",CP_COOKIE_ROOT+"guangya.auth"].forEach((k,i)=>cpWrite("local:"+CP_FIELDS[i],String(safeStorageGet(k)||"")));
  cpWrite("local-initialized",true);
 }
}
// Required video work finishes before optional subtitles borrow the serialized
// resource scope. Only bounded logical HTTP promises can reach native parsers.
const CP_SUBTITLE_BUDGET=1500,CP_CARD_SUBTITLE_BUDGET=250,CP_PLAYBACK_COMMIT_RESERVE=25;
// A successful cache-folder preparation can cross only the required/optional
// boundary of its own owner. Session flushes and pending reads never cross it.
function cpPlaybackFolderContext(owner){return {owner,profile:cpActiveProfile||cpProfile,cookie:ensureCookie()};}
function cpPlaybackFolderValid(record,owner){return record.owner===owner&&record.profile===owner.profile&&record.profile===(cpActiveProfile||cpProfile)&&record.cookie===ensureCookie();}
const cpPlaybackCreateFolderNative=createFolder;
createFolder=async function(name,parent='0'){
 const owner=cpResourceOwner,key=name===CACHE_FOLDER?cpReadKey('quark','folder:'+parent,'',name):null;
 const context=owner&&!owner.optional&&key?cpPlaybackFolderContext(owner):null;
 const seeded=owner?.optional&&owner.playbackFolders?.get(key);
 if(seeded&&!cpPlaybackFolderValid(seeded,owner.parent)){
  if(cpReadOperation)cpReadOperation.delete(key);owner.playbackFolders.delete(key);
 }
 const fid=await cpPlaybackCreateFolderNative(name,parent);
 if(context&&fid&&String(fid)!=='0'){
  cpResourceCheck(owner);
  if(cpPlaybackFolderValid(context,owner)){
   const folders=owner.playbackFolders||(owner.playbackFolders=new Map());folders.set(key,Object.assign(context,{value:fid}));
  }
 }
 return fid;
};
function cpPlaybackSeedFolders(parent,child){
 child.parent=parent;child.playbackFolders=new Map();
 for(const [key,record] of parent.playbackFolders||[])if(cpPlaybackFolderValid(record,parent)){
  cpReadOperation.set(key,Promise.resolve(record.value));child.playbackFolders.set(key,record);
 }
 delete parent.playbackFolders;
}
// Fence optional admission before a failed native getter releases its queue slot.
// Peers already in flight can finish, but cannot start another subtitle read.
function cpPlaybackSubtitleFailure(owner,provider,error){
 if(owner?.optional&&['AUTH_FAILED','RATE_LIMITED','TRANSFER_UNCERTAIN'].includes(error?.code)){
  const failures=owner.subtitleFailures||(owner.subtitleFailures=new Map());if(!failures.has(provider))failures.set(provider,error);
 }
}
function cpPlaybackSubtitleCheck(owner,provider){
 cpResourceCheck(owner);if(owner?.optional&&owner.subtitleFailures?.has(provider))throw owner.subtitleFailures.get(provider);
}
const cpPlaybackScheduleReadNative=cpScheduleRead;
cpScheduleRead=function(provider,work,policy){
 const owner=cpResourceOwner;
 return cpPlaybackScheduleReadNative(provider,async()=>{
  cpPlaybackSubtitleCheck(owner,provider);
  try{return await work();}catch(error){cpPlaybackSubtitleFailure(owner,provider,error);throw error;}
 },policy);
};
// Formal assemblies already wrap these native getters. Basic source shells
// need the same Quark slot, but must never acquire a second slot around it.
if(typeof cpBetaOriginNative==='undefined'){
 const native=cpOrigin;cpOrigin=function(...args){return cpScheduleRead('quark',()=>native(...args));};
}
if(typeof cpBetaPlayUrlNative==='undefined'){
 const native=getPlayUrl;getPlayUrl=function(...args){return cpScheduleRead('quark',()=>native(...args));};
}
const cpPlaybackSaveSubtitleNative=saveShareFile;let cpPlaybackSubtitleSaves=Promise.resolve();
saveShareFile=function(...args){
 const owner=cpResourceOwner;
 const prepare=async()=>{
  cpPlaybackSubtitleCheck(owner,'quark');
  try{
   cpTransferUsing('quark',cpTransferKey(args[0]),args[0],cpActiveProfile||cpProfile,owner);
   if(owner)cpQuarkTrackRetiredCopy(cpTransferKey(args[0]),args[0].fid,cpActiveProfile||cpProfile,owner);
   const fid=await cpPlaybackSaveSubtitleNative(...args);
   if(owner&&fid&&String(fid)!=='0')
    cpQuarkTrackTransferCleanup(cpTransferKey(args[0]),String(fid),args[0].fid,cpActiveProfile||cpProfile,owner);
   return fid;
  }catch(error){cpPlaybackSubtitleFailure(owner,'quark',error);throw error;}
 };
 if(!owner?.optional)return prepare();
 // Keep optional native writes serialized in source shells as well. Check the
 // captured owner again after waiting, before another save can be admitted.
 const task=cpPlaybackSubtitleSaves.then(prepare,prepare);cpPlaybackSubtitleSaves=task.catch(()=>{});return task;
};
const cpPlaybackSubtitleJsonNative=httpJson;
httpJson=async function(method,url,...args){
 const owner=cpResourceOwner,quark=/^https:\/\/drive-(?:h|pc)\.quark\.cn\//.test(url);
 if(quark)cpPlaybackSubtitleCheck(owner,'quark');
 try{return await cpPlaybackSubtitleJsonNative(method,url,...args);}catch(error){if(quark)cpPlaybackSubtitleFailure(owner,'quark',error);throw error;}
};
const cpPlaybackSubtitlesNative=cpSubtitles;
cpSubtitles=function(info,profile,issues){
 const owner=cpResourceOwner;
 if(owner&&!owner.optional){
  const entries=owner.subtitleEntries||(owner.subtitleEntries=new Map());
  owner.subtitleUidScope=cpBaiduUidScope;
  if(!entries.has(info))entries.set(info,{info,profile,issues,urls:[]});
  return Promise.resolve([]);
 }
 return cpPlaybackSubtitlesNative(info,profile,issues);
};
function cpPlaybackOwner(parent,deadline){
 const owner={optional:true,deadline,profile:parent.profile,signal:parent.signal,closed:false};
 owner.expired=new Promise((_,reject)=>{if(typeof setTimeout==='function')owner.timer=setTimeout(()=>{owner.closed=true;reject(cpError('OPERATION_TIMEOUT'));},Math.max(0,deadline-Date.now()));});
 owner.expired.catch(()=>{});return owner;
}
async function cpPlaybackComplete(parent,rows){
 // Quanpan details keep their native object shape; only URL rows carry subtitles.
 if(!Array.isArray(rows))return rows;
 const entries=Array.from(parent.subtitleEntries?.values()||[]),urls=new Set((rows||[]).map(row=>row.url||row.videoUrl).filter(Boolean));
 if(!entries.length||!urls.size||parent.deadline-Date.now()<=CP_PLAYBACK_COMMIT_RESERVE)return rows;
 const budget=!parent.manual&&typeof cpCreateMatchingRun==='function'?CP_CARD_SUBTITLE_BUDGET:CP_SUBTITLE_BUDGET;
 const child=cpPlaybackOwner(parent,Math.min(Date.now()+budget,parent.deadline-CP_PLAYBACK_COMMIT_RESERVE));
 const previous=cpResourceOwner,deadline=cpDeadline,uidScope=cpBaiduUidScope;cpResourceOwner=child;cpDeadline=child.deadline;cpBaiduUidScope=parent.subtitleUidScope||new Map();
 try{
  // All video read preparations have drained before changing the global scope.
  await cpWithReadOperation(async()=>{
   cpPlaybackSeedFolders(parent,child);
   let cursor=0,failure;const committed=new WeakMap(),cacheCommitted=new Map(),entryIssues=[];
   const enrich=(row,index,subtitles)=>{if((committed.get(row)??-1)<=index){row.subtitles=subtitles;committed.set(row,index);}};
   const worker=async()=>{while(!failure&&cursor<entries.length){
    const index=cursor++,entry=entries[index];
    try{
     const provider=entry.info.provider||'quark';
     if(cpBlockedProviders.has(provider)||child.subtitleFailures?.has(provider)||!entry.urls.some(url=>urls.has(url)))continue;
     cpResourceCheck(child);
     const issues=[],subtitles=await cpPlaybackSubtitlesNative(entry.info,entry.profile,issues,cpSubtitleReusePolicy(parent,entry));
     cpResourceCheck(child);entryIssues[index]=issues;cpApplyCandidateIssues(issues);
     for(const row of rows)if(entry.urls.includes(row.url||row.videoUrl))enrich(row,index,subtitles);
     // Formal playback is staged until the public result commits. Source shells
     // use their existing eager cache, which needs the same subtitle enrichment.
     for(const cached of parent.betaPlayback||[])for(const row of cached.rows)if(entry.urls.includes(row.url||row.videoUrl))enrich(row,index,subtitles);
     if(typeof cpPlayKey==='function'&&typeof cpSharedPlaybackCommit!=='function'){
      const key=cpPlayKey(entry.info),cached=key&&cpRead(key);
      if((cacheCommitted.get(key)??-1)<=index){
       cacheCommitted.set(key,index);
       if(issues.length)cpWrite(key,null);
       else if(cached?.rows){for(const row of cached.rows)if(entry.urls.includes(row.url||row.videoUrl))row.subtitles=subtitles;cpWrite(key,cached);}
      }
     }
    }catch(error){failure=failure||error;}
   }};
   // Drain both logical chains before any global scope can be restored.
   await Promise.all([worker(),worker()]);
   // A shared deferred issue list retains the original entry order even when
   // a later provider finishes first. Blocking admission happens immediately.
   for(let index=0;index<entries.length;index++)if(entries[index].issues&&entryIssues[index])entries[index].issues.push(...entryIssues[index]);
   if(failure)throw failure;
  });
 }catch(error){
  // Optional expiry cannot disguise a changed account, cancellation or the
  // parent deadline. Authentication/transfer failures retain native reporting.
  cpResourceCheck(parent);
  if(error?.code!=='OPERATION_TIMEOUT')throw error;
 }finally{
  child.closed=true;if(child.timer!==undefined&&typeof clearTimeout==='function')clearTimeout(child.timer);
  cpResourceOwner=previous;cpDeadline=deadline;cpBaiduUidScope=uidScope;
 }
 if(parent.betaPlayback)parent.betaPlayback=parent.betaPlayback.filter(entry=>!cpBlockedProviders.has(entry.provider));
 if(typeof cpPlayKey==='function')for(const entry of entries)if(cpBlockedProviders.has(entry.info.provider||'quark')){const key=cpPlayKey(entry.info);if(key)cpWrite(key,null);}
 cpResourceCheck(parent);return rows;
}
const cpPlaybackResolveNative=resolvePlaySource,cpPlaybackOwnedToken={};
async function cpPlaybackResolveInOwner(info,deferredIssues,owner){
 cpResourceCheck(owner);
 const rows=await cpPlaybackResolveNative(info,deferredIssues);
 const entry=owner?.subtitleEntries?.get(info);if(entry)entry.urls=(rows||[]).map(row=>row.url);
 return rows;
}
function cpPlaybackResolveOwned(info,deferredIssues){
 const owner=cpResourceOwner;
 if(!owner)return cpPlaybackDirect(()=>cpPlaybackResolveOwned(info,deferredIssues));
 // Keep dynamic resolver wrappers usable, but carry ownership explicitly across
 // this call. An ordinary external call cannot infer ownership from globals.
 return resolvePlaySource(info,deferredIssues,{token:cpPlaybackOwnedToken,owner});
}
resolvePlaySource=function(info,deferredIssues,owned){
 if(owned?.token===cpPlaybackOwnedToken&&owned.owner&&owned.owner===cpResourceOwner)return cpPlaybackResolveInOwner(info,deferredIssues,owned.owner);
 return cpPlaybackDirect(()=>cpPlaybackResolveInOwner(info,deferredIssues,cpResourceOwner));
};
// The cache identity follows the drive that actually supplies the URL/headers.
// UC/Yidong share reads are anonymous; unrelated account changes cannot
// invalidate them. Quark's own session still matters for its playback headers.
function cpPlaybackIdentity(provider){
 if(typeof cpIsNewPan==='function'&&cpIsNewPan(provider))return cpNewPanIdentity(provider);
 const index={quark:0,baidu:1,'115':2}[provider];
 return index===undefined?'anonymous-v1':baiduSha1(String(cpAccounts()[index]||''));
}
// Record observed permission transitions separately per drive, including disabled
// calls that never reach a resolver. The epoch survives a module reload.
function cpPlaybackPermissions(){
 const state=cpRead('playback-permissions')||{};let changed=false;
 for(const provider of ['quark', 'baidu', 'uc', '115', '123', 'guangya', 'yidong']){
  const enabled=cpDriveEnabled(provider),previous=state[provider];
  if(!previous||previous.enabled!==enabled){state[provider]={enabled,generation:(previous?.generation||0)+(previous?1:0)};changed=true;}
 }
 if(changed)cpWrite('playback-permissions',state);return state;
}
const cpPlaybackBindNative=bindForwardParams;
bindForwardParams=function(...args){const result=cpPlaybackBindNative.apply(this,args);cpPlaybackPermissions();if(typeof cpColdResetConfig==='function')cpColdResetConfig();return result;};
function cpPlaybackKey(info){
 const v=info.videoInfo||{},provider=info.provider||'quark';if(!v.shareId||!v.fid)return null;
 // Quark identifies the file by its share and file IDs. Adapter display
 // names and parent hints can differ for that same file across modules.
 const quark=provider==='quark',position=quark?[]:[v.file_name,cpParent(v)];
 const session=quark?ensureCookie():'';
 const generation=quark?0:cpPlaybackPermissions()[provider]?.generation||0;
 return 'playback-v2:'+baiduSha1(JSON.stringify([provider,cpPlaybackIdentity(provider),quark?String(v.shareId):v.shareId,String(v.fid),v.passcode||'',...position,quark?'quark-transcode-v1':cpSetting('quality','auto'),cpSetting('subtitles','auto'),session,generation]));
}
if(typeof cpBetaPlayKey==='function')cpBetaPlayKey=cpPlaybackKey;
if(typeof cpPlayKey==='function')cpPlayKey=cpPlaybackKey;
function cpPlaybackMissing(error){return !['AUTH_FAILED','RATE_LIMITED','TRANSFER_UNCERTAIN','ABORTED','ACCOUNT_CHANGED','OPERATION_TIMEOUT'].includes(error?.code)&&(error?.code==='FILE_NOT_FOUND'||error?.apiCode==='FILE_NOT_FOUND'||Number(error?.status)===404);}
async function cpNPTransferResolve(provider,video,profile){
 const owner=cpResourceOwner,operation=owner||cpReadOperation,key=cpNPKey(profile,provider,['file',video.shareId,video.passcode||'',video.fid]),lock=provider+':'+cpNewPanIdentity(provider);
 const check=(dispatch=false)=>{cpResourceCheck(owner);cpNPGuard(provider,profile);if(dispatch&&operation?.playbackFailures?.has(provider))throw cpRead(key)?.state==='uncertain'?cpError('TRANSFER_UNCERTAIN'):operation.playbackFailures.get(provider);};
 // Fence admission before releasing a failed write/read slot. Native candidate
 // issue handling still owns visible error ordering; already-running reads may
 // finish, but queued work cannot start another write after auth/uncertain state.
 const fail=error=>{if(operation&&['AUTH_FAILED','RATE_LIMITED','TRANSFER_UNCERTAIN'].includes(error?.code)){const failures=operation.playbackFailures||(operation.playbackFailures=new Map());if(!failures.has(provider))failures.set(provider,error);}throw error;};
 const serial=work=>cpNPSerial(lock,async()=>{check(true);try{return await work();}catch(error){return fail(error);}});
 return cpNPSerial('direct-copy:'+key,async()=>{
  const queued=!!owner&&provider==='guangya';
  if(queued)cpTransferUsing(provider,key,video,profile,owner);
  if(queued)cpNPTrackRetiredCopy(provider,key,video.fid,profile,owner);
  const receipt=await cpNPDirectTransferReceipt(provider,key,video.fid,profile,owner);
  const prepare=()=>serial(async()=>{
   const phase=cpRead(key);
   if(phase?.state==='succeeded'&&phase.value)return String(phase.value);
   if(phase?.cleanup)throw cpError('TRANSFER_UNCERTAIN');
   return cpPlaybackPrepareTransfer(provider,video,profile);
  });
  let fid;
  const read=()=>cpScheduleRead(provider,async()=>{
   check(true);try{const rows=await cpPlaybackTransferUrl(provider,fid,profile);check();return rows;}catch(error){return fail(error);}
  });
  const track=()=>cpNPTrackTransferCleanup(provider,key,fid,video.fid,profile,owner);
  try{
   fid=receipt?.state==='succeeded'&&receipt.value?String(receipt.value):await prepare();
   if(queued)track();
   try{return await read();}catch(error){
    check();if(!cpPlaybackMissing(error))throw error;
    // Reconcile a parallel module's cleanup before retiring a missing receipt.
    await cpNPDirectTransferReceipt(provider,key,video.fid,profile,owner);
    fid=await serial(async()=>{
     check();const phase=cpRead(key);
     if(phase?.state==='succeeded'&&String(phase.value)!==fid)return String(phase.value);
     if(phase&&phase.state!=='succeeded')throw cpError('TRANSFER_UNCERTAIN');
     if(queued&&phase?.parent){
      const retiredKey=cpRetiredTransferKey(key),retired=cpRead(retiredKey);
      if(retired?.value&&retired.value!==fid)throw error;
      cpNPWrite(profile,provider,retiredKey,phase);
      cpNPTrackRetiredCopy(provider,key,video.fid,profile,owner);
     }
     cpNPWrite(profile,provider,key,null);
     cpReadInvalidate(provider,cpNewPanIdentity(provider),'','cache-root');
     return cpPlaybackPrepareTransfer(provider,video,profile);
    });
    if(queued)track();
    return await read();
   }
  }finally{
   if(!queued&&fid)await track();
  }
 });
}

// Native detail modules may return the incoming descriptor in the next public
// link. Drop unavailable sources before that link or a site request is made.
function cpPlaybackPublicDetail(info){
 const playable=info.action==='play';
 if(!playable&&info.action!=='detail')return info;
 const key=playable?'sources':'shares',entries=info[key];
 const supported=entry=>entry&&typeof entry==='object'&&
  (entry.provider===undefined||cpSharedPlaybackSupports(entry.provider));
 if(!supported(info))return null;
 if(Array.isArray(entries)&&entries.length){
  const kept=entries.filter(supported);
  if(!kept.length)return null;
  if(kept.length!==entries.length)return {...info,[key]:kept};
 }
 return info;
}
// Direct public resolution and movie-play details also get finite ownership.
// Creation occurs before queueing so waiting consumes the same 30-second budget.
function cpPlaybackDetail(work){
 const deadline=Date.now()+30000;
 // Sample current settings at arrival without binding another operation's scope.
 // Native detail binding runs only after this request owns the public queue.
 if(typeof cpColdResetConfig==='function')cpColdResetConfig();
 // Initialize storage once without changing the active profile or native bind.
 cpPlaybackInitializeAccounts();
 return cpPlaybackDirect(work,baiduSha1(JSON.stringify(cpAccounts())),deadline);
}
function cpPlaybackDirect(work,profile=cpProfile,expiresAt=Date.now()+30000){
 const owner=cpPlaybackOwner({profile,signal:null},expiresAt);owner.optional=false;owner.manual=true;
 const execute=async()=>{
  cpResourceCheck(owner);
  const previous=cpResourceOwner,deadline=cpDeadline;cpResourceOwner=owner;cpDeadline=owner.deadline;
  try{const result=await cpPlaybackComplete(owner,await cpWithReadOperation(work));cpSharedPlaybackCommit(owner,result);return result;}
  finally{cpResourceOwner=previous;cpDeadline=deadline;}
 };
 const task=cpResourceQueue.then(execute,execute);
 const completed=cpResourceAwait(owner,task).finally(()=>{if(owner.timer!==undefined&&typeof clearTimeout==='function')clearTimeout(owner.timer);return cpWaitForTransferCleanup(owner);});
 cpResourceQueue=Promise.allSettled([task,completed]);return completed;
}
// Identity hashing is pure; keep exact bounded string inputs in memory only.
// Changed credentials still hash immediately and every account guard still runs.
const cpIdentityHashNative=baiduSha1,cpIdentityHashMemo=new Map();
baiduSha1=function(message){
 if(typeof message!=='string'||message.length>8192)return cpIdentityHashNative(message);
 const cached=cpIdentityHashMemo.get(message);
 if(cached!==undefined){cpIdentityHashMemo.delete(message);cpIdentityHashMemo.set(message,cached);return cached;}
 const digest=cpIdentityHashNative(message);cpIdentityHashMemo.set(message,digest);
 if(cpIdentityHashMemo.size>32)cpIdentityHashMemo.delete(cpIdentityHashMemo.keys().next().value);
 return digest;
};
// A fresh read preserves intervening host changes; never retain storage values.
// Even a no-op write remains a configuration snapshot boundary.
const cpPlaybackStorageSetNative=safeStorageSet;
safeStorageSet=function(...args){
 if(typeof cpColdResetConfig==='function')cpColdResetConfig();
 const [key,value]=args;
 if(args.length===2&&typeof key==='string'&&typeof value==='string')try{
  if(Widget.storage?.get?.(key)===value)return;
 }catch(_){}
 return cpPlaybackStorageSetNative(...args);
};

/* CatPaw transfer folder CatpawCache */

/* CatPaw manual transfer playback epoch */
// Only successful URLs depend on saved transfer files. Share catalogs retain
// their existing keys. A request keeps its starting epoch across every await.
function cpManualTransferPlayEpoch(provider){
 if(!['quark', 'guangya'].includes(provider))return '';
 try{
  if(typeof Widget.sharedCache?.get!=='function')return null;
  const value=Widget.sharedCache.get('catpaw.upstream-enhanced.transfers.v1','playback-epoch:'+provider);
  return value==null||value===''?CACHE_FOLDER:typeof value==='string'?CACHE_FOLDER+':'+value:null;
 }catch(_){return null;}
}
function cpManualTransferPlayKey(key,epoch){return epoch===null?null:key&&epoch?key+':'+epoch:key;}

// Each automatic module owns a total quota. The required-video child can be
// closed permanently without closing its parent's optional subtitle scope.
function cpModuleQuotaResourceKey(row,source){
 const video=source?.videoInfo||{},provider=source?.provider||'quark';
 const share=video.shareId??video.shareid??video.share_id;
 const file=video.fid??video.fs_id??video.fileId;
 return share==null||file==null?JSON.stringify([row.id,row.url]):JSON.stringify([provider,String(share),String(file)]);
}
function cpModuleQuotaDiscard(owner,entries){
 const quota=owner?.moduleQuota;if(!quota||quota.full)return;
 const removed=new Set(entries.map(entry=>entry.row));
 quota.rows=quota.rows.filter(row=>!removed.has(row));
 for(const {row,source} of entries){
  quota.shares.delete(cpModuleQuotaResourceKey(row,source));
  const video=source.videoInfo||{},share=video.shareId??video.shareid??video.share_id;
  if(share!=null)quota.acceptedAttempts.delete(JSON.stringify([source.provider||'quark',String(share),video.passcode||'']));
 }
}
function cpModuleQuotaResource(row,source){
 const owner=cpResourceOwner,quota=owner?.moduleQuota;
 if(!quota||!/^https?:\/\//i.test(row?.url||''))return row;
 cpResourceCheck(owner);
 const video=source?.videoInfo||{},provider=source?.provider||'quark';
 const share=video.shareId??video.shareid??video.share_id,key=cpModuleQuotaResourceKey(row,source);
 if(!quota.shares.has(key)){
  quota.shares.add(key);quota.rows.push(row);
  if(quota.rows.length<quota.limit)cpSubtitleAccepted(owner,source,row);
  if(share!=null)quota.acceptedAttempts.add(JSON.stringify([provider,String(share),video.passcode||'']));
  if(quota.rows.length>=quota.limit){
   cpResourceCheck(quota.parent);
   quota.full=true;owner.closed=true;quota.stop(cpError('OPERATION_TIMEOUT'));
  }
 }
 return row;
}
const cpModuleQuotaFormatNative=formatPlaybackResource;
formatPlaybackResource=function(resource,source,...args){
 cpResourceCheck(cpResourceOwner);
 return cpModuleQuotaResource(cpModuleQuotaFormatNative(resource,source,...args),source);
};
function cpModuleQuotaCancelled(error){
 return cpResourceOwner?.moduleQuota?.full===true&&error?.code==='OPERATION_TIMEOUT';
}
function cpModuleQuotaRemember(persist){
 const quota=cpResourceOwner?.moduleQuota;if(quota)quota.persist.push(persist);
}
async function cpModuleQuotaRequired(parent,params,work){
 if(!parent||parent.manual)return work();
 const value=Number(cpSetting('maxShareCandidates','2'));
 const quota={parent,limit:[1,2,3,5].includes(value)?value:2,shares:new Set(),acceptedAttempts:new Set(),rows:[],persist:[],full:false};
 const stopped=new Promise((_,reject)=>{quota.stop=reject;});
 const child={profile:parent.profile,signal:parent.signal,deadline:parent.deadline,refresh:parent.refresh,manual:false,closed:false,moduleQuota:quota,expired:Promise.race([parent.expired,stopped])};
 child.expired.catch(()=>{});
 // Snapshot only accepted successful shares, including a partial budget result.
 parent.snapshot=()=>quota.rows.length?quota.rows:child.snapshot?child.snapshot():[];
 cpResourceOwner=child;cpResourceParams.set(params,child);
 let result;
 try{
  try{result=await work();}
  catch(error){
   cpResourceCheck(parent);
   if(!quota.full||error?.code!=='OPERATION_TIMEOUT')throw error;
  }
  cpResourceCheck(parent);
  // Count usable target cards, never failed attempts or repeated target files.
  // A completed pipeline can restore its catalog order after local-first work.
  // Snapshot references identify accepted rows even when URLs or IDs repeat.
  if(!quota.full&&child.snapshot){
   const positions=new Map(child.snapshot().flat().filter(Boolean).map((row,index)=>[row,index]));
   quota.rows.sort((a,b)=>(positions.get(a)??Infinity)-(positions.get(b)??Infinity));
  }
  result=quota.rows.length?cpResourceLines(quota.rows):result;
 }finally{
  child.closed=true;cpResourceOwner=parent;cpResourceParams.set(params,parent);
  // All logical required work has drained before globals or optional ownership
  // change. Raw HTTP still holds the permanently closed child, never the parent.
  for(const key of ['subtitleEntries','subtitleUidScope','betaPlayback','betaExpired','sharedPlayback'])if(child[key])parent[key]=child[key];
  if(child.playbackFolders){
   parent.playbackFolders=new Map();
   for(const [key,record] of child.playbackFolders)if(record.owner===child&&record.profile===parent.profile)parent.playbackFolders.set(key,Object.assign({},record,{owner:parent}));
  }
 }
 // Quota cancellation is successful partial discovery, never a negative cache.
 // Persist observed catalogs only under the still-valid parent, after all
 // canceled logical work has settled. The closed child is never reactivated.
 cpResourceCheck(parent);
 if(quota.full)for(const persist of quota.persist)persist();
 return result;
}

/* subtitle-pipeline-v1 */
// Early subtitles share the required owner, never a concurrent global scope.
// Only successful cloned values survive its close; optional final work gets a
// fresh read operation and the unchanged 1500 ms / 25 ms commit budget.
function cpSubtitleSourceKey(info){
 const v=info.videoInfo||{};
 return JSON.stringify([info.provider||'quark',String(v.shareId||''),v.passcode||'',String(v.fid||'')]);
}
function cpSubtitleFileKey(info){
 const v=info.videoInfo||{};
 // Native token renewal does not change the accepted file's identity.
 return JSON.stringify([cpSubtitleSourceKey(info),v.file_name,cpParent(v),v.shareid,v.uk]);
}
function cpSubtitleContext(info){
 return JSON.stringify([cpActiveProfile||cpProfile,cpPlaybackKey(info),cpSharedPlaybackEpoch(info)]);
}
function cpSubtitleNativeRead(provider,source){
 if(provider==='uc')return getUcResource(source);
 if(provider==='baidu')return getBaiduResource(source);
 return get115Resource(source);
}
function cpSubtitleRead(provider,source,profile,policy){
 const read=policy?.read?info=>policy.read(provider,info):info=>cpSubtitleNativeRead(provider,info);
 return provider==='uc'?cpUcSubtitle(source,profile,read):read(source);
}
function cpSubtitleRequiredEnd(owner,operation){
 const quota=owner?.moduleQuota;
 if(!quota||quota.requiredReadOperation!==operation)return;
 // This is the primary work-settled boundary, before pending preparation drain.
 // Ordinary exhaustion is not quota success and must not persist partial indexes.
 if(!owner.closed){quota.requiredEnded=true;owner.closed=true;quota.stop(cpError('OPERATION_TIMEOUT'));}
 // Quota closure can leave an idle low-priority queue with no running getter
 // whose finally would pump it. Reject those jobs before the pending drain too.
 cpPumpRead();
}
function cpSubtitleAccepted(owner,source,row){
 if(!owner?.moduleQuota||!['uc','baidu','115'].includes(source?.provider)||cpSetting('subtitles','auto')==='off')return;
 const parent=owner.moduleQuota.parent,key=cpSubtitleSourceKey(source);
 const coordinator=parent.subtitlePreparation||(parent.subtitlePreparation={entries:new Map(),failures:new Map()});
 if(coordinator.entries.has(key)||coordinator.failures.has(source.provider))return;
 const entry=Array.from(owner.subtitleEntries?.values()||[]).find(item=>cpSubtitleSourceKey(item.info)===key&&item.urls.includes(row.url));
 if(!entry)return;
 const info=JSON.parse(JSON.stringify(entry.info)),context=cpSubtitleContext(info),values=new Map();
 const record={context,values};coordinator.entries.set(key,record);
 const check=()=>{
  cpResourceCheck(owner);
  if(!cpDriveEnabled(info.provider)||cpSetting('subtitles','auto')==='off'||cpSubtitleContext(info)!==context)throw cpError('OPERATION_TIMEOUT');
  if(coordinator.failures.has(info.provider))throw coordinator.failures.get(info.provider);
 };
 const failure=error=>{if(['AUTH_FAILED','RATE_LIMITED','TRANSFER_UNCERTAIN'].includes(error?.code)&&!coordinator.failures.has(info.provider))coordinator.failures.set(info.provider,error);};
 const policy={
  read:async(provider,subtitle)=>{
   check();const fileKey=cpSubtitleFileKey(subtitle);
   if(values.has(fileKey))return JSON.parse(JSON.stringify(values.get(fileKey)));
   const native={uc:cpSessionUcResource,baidu:cpSessionBaiduResource,'115':cpSession115Resource}[provider];
   const resources=await cpScheduleRead(provider,async()=>{
    check();
    try{return await native(subtitle);}catch(error){failure(error);throw error;}
   },{check});
   check();
   if(resources?.some(resource=>/^https?:\/\//i.test(resource.url||'')))values.set(fileKey,JSON.parse(JSON.stringify(resources)));
   return resources;
  },
  // Formal candidate issues eagerly block providers even with a deferred list.
  // An early optional failure fences only this coordinator's early admissions.
  issue:(provider,code,lastError,issues)=>{if(issues)issues.push({provider,code,lastError});}
 };
 // Matching executes synchronously up to the first read, snapshotting selected
 // records at admission. Track the entire collector before changing any scope.
 cpTrackRead(cpPlaybackSubtitlesNative(info,entry.profile,[],policy).catch(()=>{}));
}
function cpSubtitleReusePolicy(parent,entry){
 const record=parent.subtitlePreparation?.entries.get(cpSubtitleSourceKey(entry.info));
 if(!record)return;
 return {read:(provider,subtitle)=>{
  cpResourceCheck(parent);cpResourceCheck(cpResourceOwner);
  const value=record.context===cpSubtitleContext(entry.info)&&record.values.get(cpSubtitleFileKey(subtitle));
  return value&&cpSharedPlaybackUntil(value,Date.now())>Date.now()?Promise.resolve(JSON.parse(JSON.stringify(value))):cpSubtitleNativeRead(provider,subtitle);
 }};
}

/* share-query-boundaries-v1 */

/* shared-playback-v3 */
// Completed automatic playback only. Fixed single-record slots bound storage to
// 4 MiB plus small provider/fence controls, without an index read/modify/write.
const CP_SHARED_PLAYBACK_PROVIDERS=['quark', 'baidu', 'uc', '115', '123', 'guangya', 'yidong'];
const CP_SHARED_PLAYBACK_NS='catpaw.playback.v3';
const CP_SHARED_PLAYBACK_SLOTS=64,CP_SHARED_PLAYBACK_BYTES=65536;
const cpSharedPlaybackPendingInvalidations=new Set(),cpSharedPlaybackCleanupToken={};
function cpSharedPlaybackRead(key,limit=1024){
 try{
  if(typeof Widget.sharedCache?.get!=='function'||typeof Widget.sharedCache?.set!=='function')return null;
  const raw=Widget.sharedCache.get(CP_SHARED_PLAYBACK_NS,key);
  if(raw==null||raw==='')return '';
  return typeof raw==='string'&&raw.length<=limit&&cpSharedPlaybackBytes(raw)<=limit?raw:null;
 }catch(_){return null;}
}
function cpSharedPlaybackBytes(value){
 return value.length+(value.match(/[\u0080-\u07ff]/g)||[]).length+2*(value.match(/[\u0800-\uffff]/g)||[]).length-2*(value.match(/[\ud800-\udbff][\udc00-\udfff]/g)||[]).length;
}
function cpSharedPlaybackWrite(key,value){
 try{return Widget.sharedCache.set(CP_SHARED_PLAYBACK_NS,key,value)!==false;}catch(_){return false;}
}
function cpSharedPlaybackFence(key){
 const raw=cpSharedPlaybackRead(key,100);
 return raw===''?'0':raw!==null&&/^[\x20-\x7e]{1,100}$/.test(raw)?raw:null;
}
function cpSharedPlaybackBump(key='clear'){
 const previous=cpSharedPlaybackFence(key),count=Number(previous?.split(':').at(-1));
 const next=Date.now()+':'+Math.random()+':'+(Number.isSafeInteger(count)&&count>=0&&count<Number.MAX_SAFE_INTEGER?count+1:1);
 return cpSharedPlaybackWrite(key,next)&&cpSharedPlaybackFence(key)===next;
}
// Optional cache publication may miss. Explicit invalidation must either
// persist its fence or report failure to its caller before native work starts.
function cpSharedPlaybackInvalidate(key='clear',cleanup){
 if(typeof Widget.sharedCache?.get!=='function'||typeof Widget.sharedCache?.set!=='function')return;
 if(!cpSharedPlaybackBump(key)){
  cpSharedPlaybackPendingInvalidations.add(key);
  // An already-failed native request keeps its original outcome. The pending
  // key still disables local reuse/publication until durable invalidation wins.
  if(cleanup===cpSharedPlaybackCleanupToken)return;
  const error=new Error('共享播放缓存清理失败，请重试');
  error.code='PLAYBACK_CACHE_INVALIDATION_FAILED';
  throw error;
 }
 if(key==='clear')cpSharedPlaybackPendingInvalidations.clear();
 else cpSharedPlaybackPendingInvalidations.delete(key);
}
function cpSharedPlaybackShare(info){
 const video=info.videoInfo||info,provider=info.provider||'quark';
 return baiduSha1(JSON.stringify([provider,String(video.shareId||''),String(video.passcode||'')]));
}
function cpSharedPlaybackShard(info){return 'share:'+parseInt(cpSharedPlaybackShare(info).slice(0,8),16)%CP_SHARED_PLAYBACK_SLOTS;}
function cpSharedPlaybackScope(provider){
 return baiduSha1(JSON.stringify([cpPlaybackIdentity(provider),!!cpDriveEnabled(provider),provider==='quark'?'quark-transcode-v1':cpSetting('quality','auto'),cpSetting('subtitles','auto')]));
}
function cpSharedPlaybackSupports(provider){
 return CP_SHARED_PLAYBACK_PROVIDERS.includes(provider)&&(provider!=='123'||typeof cp123Enabled==='function');
}
function cpSharedPlaybackObserve(provider){
 if(!cpSharedPlaybackSupports(provider))return null;
 const key='provider:'+provider,raw=cpSharedPlaybackRead(key),scope=cpSharedPlaybackScope(provider);
 if(raw===null)return null;
 if(raw&&raw!==scope)cpSharedPlaybackInvalidate('epoch:'+provider);
 if(raw!==scope&&!cpSharedPlaybackWrite(key,scope))return null;
 return scope;
}
function cpSharedPlaybackTransferEpoch(provider){
 if(!['quark', 'guangya'].includes(provider))return '';
 try{
  const value=Widget.sharedCache.get('catpaw.upstream-enhanced.transfers.v1','playback-epoch:'+provider);
  return value==null||value===''?CACHE_FOLDER:typeof value==='string'&&value.length<=100?CACHE_FOLDER+':'+value:null;
 }catch(_){return null;}
}
function cpSharedPlaybackEpoch(info){
 const provider=info.provider||'quark',values=[cpSharedPlaybackFence('clear'),cpSharedPlaybackFence('epoch:'+provider),cpSharedPlaybackFence(cpSharedPlaybackShard(info)),cpSharedPlaybackTransferEpoch(provider)];
 return values.includes(null)?null:JSON.stringify(values);
}
function cpSharedPlaybackContext(info){
 if(cpSharedPlaybackPendingInvalidations.size)return null;
 const provider=info.provider||'quark',scope=cpSharedPlaybackObserve(provider),epoch=cpSharedPlaybackEpoch(info);
 return scope===null||epoch===null?null:{scope,epoch};
}
function cpSharedPlaybackValid(context,info){
 return !cpSharedPlaybackPendingInvalidations.size&&context&&context.scope===cpSharedPlaybackScope(info.provider||'quark')&&context.epoch===cpSharedPlaybackEpoch(info);
}
function cpSharedPlaybackSlot(key){return 'record:'+parseInt(baiduSha1(key).slice(0,8),16)%CP_SHARED_PLAYBACK_SLOTS;}
function cpSharedPlaybackRows(rows){
 return Array.isArray(rows)&&rows.length>0&&rows.every(row=>row&&typeof row==='object'&&!Array.isArray(row)&&/^https?:\/\//i.test(row.url||'')&&
  ['headers','customHeaders'].every(key=>row[key]===undefined||row[key]&&typeof row[key]==='object'&&!Array.isArray(row[key])&&Object.values(row[key]).every(value=>typeof value==='string'))&&
  (row.subtitles===undefined||Array.isArray(row.subtitles)&&row.subtitles.every(sub=>sub&&/^https?:\/\//i.test(sub.url||''))));
}
// Rex JavaScriptCore does not provide browser URL/URLSearchParams globals.
// Inspect signed expiry locally; malformed transport URLs conservatively miss.
function cpSharedPlaybackUntil(rows,at){
 let until=at+30000;
 for(const row of rows)for(const item of [row,...(row.subtitles||[])]){
  const url=item.url,match=typeof url==='string'&&/^https?:\/\/([A-Za-z0-9._~-]+|\[[a-fA-F0-9:]+\])(?::(\d{1,5}))?(?:[/?#][^\s\\]*)?$/i.exec(url);
  if(!match||match[2]&&Number(match[2])>65535)return at;
  try{
   decodeURI(url); // Reject broken escapes before publishing a reusable record.
   const transport=url.split('#')[0],query=transport.indexOf('?');
   if(query<0)continue;
   for(const field of transport.slice(query+1).split('&')){
    const equal=field.indexOf('='),name=decodeURIComponent((equal<0?field:field.slice(0,equal)).replace(/\+/g,' '));
    const value=decodeURIComponent((equal<0?'':field.slice(equal+1)).replace(/\+/g,' '));
    if(['expires','expire','e'].includes(name)&&/^\d{10,13}$/.test(value))until=Math.min(until,Number(value)*(value.length===10?1000:1)-5000);
    if(name==='auth_key'&&/^\d{10}-/.test(value))until=Math.min(until,Number(value.slice(0,10))*1000-5000);
   }
  }catch(_){return at;}
 }
 return until;
}
function cpSharedPlaybackGet(key,context,info,owner){
 if(!key||!context)return null;
 try{
  const raw=cpSharedPlaybackRead(cpSharedPlaybackSlot(key),CP_SHARED_PLAYBACK_BYTES);
  if(!raw)return null;
  const entry=JSON.parse(raw),now=Date.now();
  // A manual caller can use another module's completed Quark signature.
  // Repeated manual resolutions inside the publishing module stay fresh.
  if(owner?.manual&&(typeof entry?.publisher!=='string'||entry.publisher===WidgetMetadata.id))return null;
  if(entry?.schema!==3||entry.key!==key||entry.epoch!==context.epoch||entry.scope!==context.scope||
   !Number.isFinite(entry.at)||!Number.isFinite(entry.expires)||entry.at>now||
   entry.expires<=now||entry.expires-entry.at>30000||entry.expires<=entry.at||
   !cpSharedPlaybackRows(entry.rows)||cpSharedPlaybackUntil(entry.rows,entry.at)<entry.expires||
   !cpSharedPlaybackValid(context,info))return null;
  return entry.rows;
 }catch(_){return null;}
}
function cpSharedPlaybackReusable(owner,provider){
 return !!owner&&!owner.refresh&&(!owner.manual||provider==='quark');
}
// Resolve the maintained native protocol, bypassing every legacy module URL
// cache. A clear in another VM can never be undone by a local fallback hit.
const cpSharedPlaybackNative=typeof cpBetaResolveNative==='function'?cpBetaResolveNative:cpPlayResolveNative;
cpPlaybackResolveInOwner=async function(info,deferredIssues,owner){
 const profile=cpActiveProfile||cpProfile,provider=info.provider||'quark';
 cpCheck(profile);
 cpResourceCheck(owner);
 if(!cpDriveEnabled(provider)||cpBlockedProviders.has(provider))return [];
 const reusable=cpSharedPlaybackReusable(owner,provider);
 if(!reusable)cpSharedPlaybackInvalidate(cpSharedPlaybackShard(info));
 const context=cpSharedPlaybackContext(info),key=cpPlaybackKey(info);
 if(reusable){
  const rows=cpSharedPlaybackGet(key,context,info,owner);
  if(rows){
   cpCheck(profile);
   cpResourceCheck(owner);
   return rows;
  }
 }
 const issueCount=deferredIssues?.length||0;
 let rows;
 try{rows=await cpSharedPlaybackNative(info,deferredIssues);}
 catch(error){
  if(error?.code==='SHARE_EXPIRED')cpSharedPlaybackInvalidate(cpSharedPlaybackShard(info),cpSharedPlaybackCleanupToken);
  throw error;
 }
 cpCheck(profile);
 cpResourceCheck(owner);
 const subtitle=owner?.subtitleEntries?.get(info);
 if(subtitle)subtitle.urls=(rows||[]).map(row=>row.url);
 if(reusable&&key&&cpSharedPlaybackValid(context,info)&&!cpBlockedProviders.has(provider)&&(deferredIssues?.length||0)===issueCount&&cpSharedPlaybackRows(rows)){
  try{
   const at=Date.now();
   const entry={
    schema:3,key:cpPlaybackKey(info),scope:context.scope,epoch:context.epoch,
    ...(provider==='quark'?{publisher:WidgetMetadata.id}:{}),
    at,expires:cpSharedPlaybackUntil(rows,at),rows:JSON.parse(JSON.stringify(rows))
   };
   const video=info.videoInfo;
   const file=JSON.stringify([provider,String(video.shareId),String(video.fid)]);
   const staged={info,context,entry,file,quota:owner.moduleQuota};
   if(provider==='quark'){
    const parent=owner.moduleQuota?.parent||owner;
    (parent.sharedQuarkPlayback||(parent.sharedQuarkPlayback=[])).push(staged);
   }else (owner.sharedPlayback||(owner.sharedPlayback=[])).push(staged);
  }catch(_){}
 }
 return rows;
};
function cpSharedPlaybackRowKey(row){
 const headers=value=>Object.entries(value||{}).sort(([first],[second])=>first.localeCompare(second));
 return JSON.stringify([row.url||row.videoUrl,headers(row.headers),headers(row.customHeaders)]);
}
function cpSharedPlaybackPublish(info,context,entry){
 if(entry.expires<=Date.now()||!cpSharedPlaybackValid(context,info))return false;
 const raw=JSON.stringify(entry);
 if(cpSharedPlaybackBytes(raw)>CP_SHARED_PLAYBACK_BYTES)return false;
 if(cpSharedPlaybackWrite(cpSharedPlaybackSlot(entry.key),raw))return true;
 cpSharedPlaybackBump();
 return false;
}
function cpSharedPlaybackRekeyQuark(owner){
 for(const {info,context,entry} of owner.sharedQuarkPublished||[]){
  try{
   const key=cpPlaybackKey(info);
   if(key&&key!==entry.key&&!cpSharedPlaybackGet(key,context,info))
    cpSharedPlaybackPublish(info,context,{...entry,key});
  }catch(_){}
 }
}
function cpSharedPlaybackCommit(owner,result,afterDeadline=false){
 if(!owner||owner.refresh||!Array.isArray(result))return;
 const candidates=afterDeadline?owner.sharedQuarkPlayback||[]:[...(owner.sharedPlayback||[]),...(owner.sharedQuarkPlayback||[])];
 if(!candidates.length)return;
 if(afterDeadline)cpResourceIdentity(owner);
 else cpResourceCheck(owner);
 const accepted=new Map();
 for(const row of result){
  const key=cpSharedPlaybackRowKey(row),previous=accepted.get(key);
  // Distinct accepted files can have identical transport facts. Without exact
  // provenance, differing completed subtitles make that key uncacheable.
  if(accepted.has(key)&&(previous===null||JSON.stringify(previous.subtitles||[])!==JSON.stringify(row.subtitles||[])))accepted.set(key,null);
  else accepted.set(key,row);
 }
 for(const staged of candidates){
  const {info,context,entry,file,quota}=staged;
  const provider=info.provider||'quark';
  if(!cpSharedPlaybackReusable(owner,provider)||cpBlockedProviders.has(provider)||owner.betaExpired?.has(JSON.stringify([provider,info.videoInfo.shareId]))||!cpSharedPlaybackValid(context,info)||entry.key!==cpPlaybackKey(info))continue;
  if(quota?.rows.length&&!quota.shares.has(file))continue;
  // Preserve raw names/quality/headers. Only selected URLs gain their final
  // subtitles, after the optional pipeline has completed under this owner.
  const rows=entry.rows.filter(row=>accepted.get(cpSharedPlaybackRowKey(row))).map(row=>{
   const selected=accepted.get(cpSharedPlaybackRowKey(row));
   return selected.subtitles===undefined?row:{...row,subtitles:selected.subtitles};
  });
  if(!cpSharedPlaybackRows(rows))continue;
  try{
   const value={...entry,rows,expires:Math.min(entry.expires,cpSharedPlaybackUntil(rows,entry.at))};
   if(cpSharedPlaybackPublish(info,context,value)&&provider==='quark'&&owner.quarkCleanupTasks?.size){
    (owner.sharedQuarkPublished||(owner.sharedQuarkPublished=[])).push({info,context,entry:value});
   }
  }catch(_){}
 }
 owner.sharedPlayback=[];
 owner.sharedQuarkPlayback=[];
}
const cpSharedPlaybackBindNative=bindForwardParams;
bindForwardParams=function(...args){
 const result=cpSharedPlaybackBindNative.apply(this,args);
 for(const provider of CP_SHARED_PLAYBACK_PROVIDERS)cpSharedPlaybackObserve(provider);
 if(typeof cpColdResetConfig==='function')cpColdResetConfig();return result;
};
function cpSharedPlaybackClear(native){
 return function(...args){
  cpSharedPlaybackInvalidate();
  return native(...args);
 };
}
if(typeof cpClearCandidateCache==='function')cpClearCandidateCache=cpSharedPlaybackClear(cpClearCandidateCache);
if(typeof clearRexCatalogCache==='function')clearRexCatalogCache=cpSharedPlaybackClear(clearRexCatalogCache);
if(typeof clearHuajuanCache==='function')clearHuajuanCache=cpSharedPlaybackClear(clearHuajuanCache);
if(typeof cpClearPlaybackCache==='function')cpClearPlaybackCache=cpSharedPlaybackClear(cpClearPlaybackCache);
if(typeof cpBetaClearPlayback==='function')cpBetaClearPlayback=cpSharedPlaybackClear(cpBetaClearPlayback);
if(typeof cpBetaDiscardShare==='function'){
 const native=cpBetaDiscardShare;
 cpBetaDiscardShare=function(provider,shareId,cleanup){
  if(CP_SHARED_PLAYBACK_PROVIDERS.includes(provider))cpSharedPlaybackInvalidate('epoch:'+provider,cleanup);
  return native(provider,shareId);
 };
}
if(typeof cpInvalidateCandidateShare==='function'){
 const native=cpInvalidateCandidateShare;
 cpInvalidateCandidateShare=function(share,...args){
  cpSharedPlaybackInvalidate(cpSharedPlaybackShard(share),args[0]);
  return native(share,...args);
 };
}

/* drive-auth-notices-v1 */
const CP_AUTH_NOTICE_URL="async:data:application/vnd.apple.mpegurl;base64,I0VYVE0zVQojRVhULVgtVkVSU0lPTjo3CiNFWFQtWC1UQVJHRVREVVJBVElPTjo1CiNFWFQtWC1NRURJQS1TRVFVRU5DRTowCiNFWFQtWC1QTEFZTElTVC1UWVBFOlZPRAojRVhULVgtTUFQOlVSST0iZGF0YTp2aWRlby9tcDQ7YmFzZTY0LEFBQUFIR1owZVhCcGMyODFBQUFDQUdsemJ6VnBjMjgyYlhBME1RQUFBMUZ0YjI5MkFBQUFiRzEyYUdRQUFBQUFBQUFBQUFBQUFBQUFBRHdBQUFBQUFBQUJBQUFCQUFBQUFBQUFBQUFBQUFBQUFRQUFBQUFBQUFBQUFBQUFBQUFBQUFFQUFBQUFBQUFBQUFBQUFBQUFBRUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQ0FBQUNKSFJ5WVdzQUFBQmNkR3RvWkFBQUFBTUFBQUFBQUFBQUFBQUFBQUVBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBUUFBQUFBQUFBQUFBQUFBQUFBQUFBRUFBQUFBQUFBQUFBQUFBQUFBQUVBQUFBQUZBQUFBQXRBQUFBQUFBQ1JsWkhSekFBQUFIR1ZzYzNRQUFBQUFBQUFBQVFBQUFBQUFBQUFBQUFFQUFBQUFBWnh0WkdsaEFBQUFJRzFrYUdRQUFBQUFBQUFBQUFBQUFBQUFBRHdBQUFBQUFGWEVBQUFBQUFBdGFHUnNjZ0FBQUFBQUFBQUFkbWxrWlFBQUFBQUFBQUFBQUFBQUFGWnBaR1Z2U0dGdVpHeGxjZ0FBQUFGSGJXbHVaZ0FBQUJSMmJXaGtBQUFBQVFBQUFBQUFBQUFBQUFBQUpHUnBibVlBQUFBY1pISmxaZ0FBQUFBQUFBQUJBQUFBREhWeWJDQUFBQUFCQUFBQkIzTjBZbXdBQUFDN2MzUnpaQUFBQUFBQUFBQUJBQUFBcTJGMll6RUFBQUFBQUFBQUFRQUFBQUFBQUFBQUFBQUFBQUFBQUFBRkFBTFFBRWdBQUFCSUFBQUFBQUFBQUFFVVRHRjJZell6TGpFdU1UQXhJR3hwWW5neU5qUUFBQUFBQUFBQUFBQUFBQUFZLy84QUFBQXhZWFpqUXdGQ3dCLy80UUFaWjBMQUg5bUFVQVc3QVJBQUFBTUFFQUFBQXdQQThZTW1nQUVBQldqSllKTElBQUFBRUhCaGMzQUFBQUFCQUFBQUFRQUFBQlJpZEhKMEFBQUFBQUFBVkpBQUFGU1FBQUFBRUhOMGRITUFBQUFBQUFBQUFBQUFBQkJ6ZEhOakFBQUFBQUFBQUFBQUFBQVVjM1J6ZWdBQUFBQUFBQUFBQUFBQUFBQUFBQkJ6ZEdOdkFBQUFBQUFBQUFBQUFBQW9iWFpsZUFBQUFDQjBjbVY0QUFBQUFBQUFBQUVBQUFBQkFBQUFBQUFBQUFBQUFBQUFBQUFBa1hWa2RHRUFBQUNKYldWMFlRQUFBQUFBQUFBaGFHUnNjZ0FBQUFBQUFBQUFiV1JwY21Gd2NHd0FBQUFBQUFBQUFBQUFBQUJjYVd4emRBQUFBRENwYm1GdEFBQUFLR1JoZEdFQUFBQUJBQUFBQU9lOWtlZWJtT2VadStXOWxlV2tzZWFWaU9hUGtPZWt1Z0FBQUNTcGRHOXZBQUFBSEdSaGRHRUFBQUFCQUFBQUFFeGhkbVkyTXk0eExqRXdNUT09PS5tcDQiCiNFWFRJTkY6NC45OTUwMDAsCmRhdGE6dmlkZW8vbXA0O2Jhc2U2NCxBQUFBR0hOMGVYQnRjMlJvQUFBQUFHMXpaR2h0YzJsNEFBQUFOSE5wWkhnQkFBQUFBQUFBQVFBQVBBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBUUFBTjZJQUFTd0FnQUFBQUFBQUFzQnRiMjltQUFBQUVHMW1hR1FBQUFBQUFBQUFBUUFBQXFoMGNtRm1BQUFBSEhSbWFHUUFBZ0E0QUFBQUFRQUFBZ0FBQUN6ZkFRRUFBQUFBQUJSMFptUjBBUUFBQUFBQUFBQUFBQUFBQUFBQ2NIUnlkVzRBQUFJRkFBQUFsZ0FBQXNnQ0FBQUFBQUFzM3dBQUFQa0FBQUFlQUFBQURBQUFBQXdBQUFBTUFBQUFEQUFBQUF3QUFBQU1BQUFBREFBQUFBd0FBQUFNQUFBQURBQUFBQXdBQUFBTUFBQUFEQUFBQUF3QUFBQU1BQUFBREFBQUFBd0FBQUFNQUFBQURBQUFBQXdBQUFBTUFBQUFEQUFBQUF3QUFBQU1BQUFBREFBQUFBd0FBQUFNQUFBQURBQUFBQXdBQUFBTUFBQUFEQUFBQUF3QUFBQU1BQUFBREFBQUFBd0FBQUFNQUFBQURBQUFBQXdBQUFBTUFBQUFEQUFBQUF3QUFBQU1BQUFBREFBQUFBd0FBQUFNQUFBQURBQUFBQXdBQUFBTUFBQUFEQUFBQUF3QUFBQU1BQUFBREFBQUFBd0FBQUFNQUFBQURBQUFBQXdBQUFBTUFBQUFEQUFBQUF3QUFBQU1BQUFBREFBQUFBd0FBQUFNQUFBQURBQUFBQXdBQUFBTUFBQUFEQUFBQUF3QUFBQU1BQUFBREFBQUFBd0FBQUFNQUFBQURBQUFBQXdBQUFBTUFBQUFEQUFBQUF3QUFBQU1BQUFBREFBQUFBd0FBQUFNQUFBQURBQUFBQXdBQUFBTUFBQUFEQUFBQUF3QUFBQU1BQUFBREFBQUFBd0FBQUFNQUFBQURBQUFBQXdBQUFBTUFBQUFEQUFBQUF3QUFBQU1BQUFBREFBQUFBd0FBQUFNQUFBQURBQUFBQXdBQUFBTUFBQUFEQUFBQUF3QUFBQU1BQUFBREFBQUFBd0FBQUFNQUFBQURBQUFBQXdBQUFBTUFBQUFEQUFBQUF3QUFBQU1BQUFBREFBQUFBd0FBQUFNQUFBQURBQUFBQXdBQUFBTUFBQUFEQUFBQUF3QUFBQU1BQUFBREFBQUFBd0FBQUFNQUFBQURBQUFBQXdBQUFBTUFBQUFEQUFBQUF3QUFBQU1BQUFBREFBQUFBd0FBQUFNQUFBQURBQUFBQXdBQUFBTUFBQUFEQUFBQUF3QUFBQU1BQUFBREFBQUFBd0FBQUFNQUFBQURBQUFBQXdBQUFBTUFBQTA0bTFrWVhRQUFBSnlCZ1gvLzI3Y1JlbTk1dGxJdDVZczJDRFpJKzd2ZURJMk5DQXRJR052Y21VZ01UWTFJSEl6TWpJeUlHSXpOVFl3TldFZ0xTQklMakkyTkM5TlVFVkhMVFFnUVZaRElHTnZaR1ZqSUMwZ1EyOXdlV3hsWm5RZ01qQXdNeTB5TURJMUlDMGdhSFIwY0RvdkwzZDNkeTUyYVdSbGIyeGhiaTV2Y21jdmVESTJOQzVvZEcxc0lDMGdiM0IwYVc5dWN6b2dZMkZpWVdNOU1DQnlaV1k5TlNCa1pXSnNiMk5yUFRFNk1Eb3dJR0Z1WVd4NWMyVTlNSGd4T2pCNE1URXhJRzFsUFdobGVDQnpkV0p0WlQwNElIQnplVDB4SUhCemVWOXlaRDB4TGpBd09qQXVNREFnYldsNFpXUmZjbVZtUFRFZ2JXVmZjbUZ1WjJVOU1UWWdZMmh5YjIxaFgyMWxQVEVnZEhKbGJHeHBjejB5SURoNE9HUmpkRDB3SUdOeGJUMHdJR1JsWVdSNmIyNWxQVEl4TERFeElHWmhjM1JmY0hOcmFYQTlNU0JqYUhKdmJXRmZjWEJmYjJabWMyVjBQUzB5SUhSb2NtVmhaSE05TVRVZ2JHOXZhMkZvWldGa1gzUm9jbVZoWkhNOU1pQnpiR2xqWldSZmRHaHlaV0ZrY3owd0lHNXlQVEFnWkdWamFXMWhkR1U5TVNCcGJuUmxjbXhoWTJWa1BUQWdZbXgxY21GNVgyTnZiWEJoZEQwd0lHTnZibk4wY21GcGJtVmtYMmx1ZEhKaFBUQWdZbVp5WVcxbGN6MHdJSGRsYVdkb2RIQTlNQ0JyWlhscGJuUTlNalV3SUd0bGVXbHVkRjl0YVc0OU1qVWdjMk5sYm1WamRYUTlOREFnYVc1MGNtRmZjbVZtY21WemFEMHdJSEpqWDJ4dmIydGhhR1ZoWkQwMU1DQnlZejFqY21ZZ2JXSjBjbVZsUFRFZ1kzSm1QVEk0TGpBZ2NXTnZiWEE5TUM0Mk1DQnhjRzFwYmowd0lIRndiV0Y0UFRZNUlIRndjM1JsY0QwMElHbHdYM0poZEdsdlBURXVOREFnWVhFOU1Ub3hMakF3QUlBQUFDcGxaWWlFQy9KaWdBQ1gzZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZlhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYLy8vQkNGc0FGM2FCTEtvQUtCdytCb0dtbGdLZmdaei8vOEVCOEJPT0MvNU1jeW4wUUhocUVhNi8vNzY0VkMyQUNJNURMQm1GcmQvb0M3ZmxES01vVVhyMXNBRnZRTHBCYUJPUkkzOWIvNS9nZ1BodGJMYTN2OS8vLzlZSWVBQkRLV1E9PT0ubXA0CiNFWFRJTkY6LjAwMTAwMCwKZGF0YTp2aWRlby9tcDQ7YmFzZTY0LG5vV1ZjakFCQkJxMDdmL0ZkVWhYZ081aG1oWDRyZExicy8vOGNLK0NRZW93ams5UHdjZEVPby9QL3crQ0RqZ3NnUitSK2YvL3d3cjRBRFBpRTUzcURLYTFXN0tZeVlyOEhUWmhSWDUvK3V1Q0RtcVVlRXVXLy80NFY3UUMwOVVZRDNpZXBnNExRaTlINS8rUHdRY0NLVEdwRFp6MkV2NFAvLzhFSmVBQkRLVEd0eEVkMC8rZjRJUkhBQkhMSmtESXFnQndDbC84VCtDRGpneUJpd3QrQVM5ajQ4VlJoSWl1MlVLeDBSLy80SmZqUEwvOWZnZ0hZQVF1UWZUK2dvdm9jODRBTzFGT095WFAvL1dDSGdBSG9iT1VMQ1NXZ0JGQVZVR1RSWEIranR5aE9wYTY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2LzRzSGg0b09RNzdnT01qSEFBQkFJZmhzOTBWaFo0RG1odm1PQkdDOVhuc2ZBRVRFcUs2SU9yaDlLcGcxMS9ocjh0eGE5bC9CV3phQngzb0FiZjE0QU9jMkVhbEN1VUI1andGMEN2d1Z3bm41RG5yTlhJTXNJR0xWL3prQnJ4bFF4bHVFTDEzVG44WHo0bzBDQXQxd1lBSnJoOWpRcHlQTUtsb2g5djhEMUNlZFdqemlLT1Zrc2UzaUZvZjRtQ3N1b0IweCtXQUpwalZpT1ZuMDhDZ05KVUpJOStDbnZmcHhwMC93ZjQxSk1lbU9VUC8vZ0VZZmpWT0JHQUJBQ3dIUHh6Z2twekNiRjRiUTlEVWRpZ0hBUmkzUzMyQUJsNHQ1T2NhbWdiWGw2elAzTVZZL0h6Y1paZzlLUWZBQWczSDZGak9kUUJqWlQ3QUtHM21aak9BQk93UEYyTWducVRaSDlWTVNFQmE1anZsci9BQ0xUaVpObTdSZ0h0N2pqalptaFo5VXhwWTJYWGtvQmttR2ZSbXI0UHdBT2MyS01sYXVlMkFmNFlIRm5BQWlDM0VVeDlFNGFhczV1VS8zU1kxNkVSMVF0TkdBNmFieWZsM1YrZ1h4OHppaVFBVHpGWmlLNEtVSmhMTXRWdTZEazZnU21jRVNiUUhGd0xCV2tKMEJTWWJvcTBnMm0zQS9PbnhxOUdodXFmdTBHSnM5OVd5QVBteE5ISzBJQUVTdHZjeDhDQnRGU1NGVkUvd3l1M3dGalFGTkgvaVd1Slh6ZHNoYnJXYWc3bjhnTHV2dDhWS2ozd1JKMklrbWd6dTdKNHFqclhWWlU2eVpsMUo4TXZDMzZ2dy80NjczbGcxRVI1K29CbXl0K05EQkNmdkpLMnl3QjdIZUx4dDlLYTQ4QnQ3d3BvYkhPOXNFOXpXV1QvMzFCM08rY25rWWQ2KytpYVAvK1gyVWZjRmgya2VnSy93MUphU1gyTU90OFA0cWY1ZWlWbXhOeEdSNVREOElBcFZpaFdIeWp2QTArNlgvaFIvbkdGRGpERElDQTFJT1FqTkxRQmhvbUdKb2xVc0lUUnNNWHhDdGpJZi8rLzVPdFNkOXAyV2ZhWnVnaXRxaUZSenRoOWpaS1dnSGE1YkswZC9IN1RoUW4vQUtGNEFBZ0I1TElVSzFHZTFYb0VkUnRKbktmdUgvK0V5anRHMEo0OTcwUi9HZVBlNVlOcm1lUGU4bzIyS2x6L1FQRDRSUko5cGtDd3k2ei9UYm5SUzJ2Z0JWRWxVUTlvaFY3Ly9oK0orcGFGYkwwZmdBTXZaRTJpTnNTQi82ZkRpdmYvd0FLV1ZGN3l6YU5LZUgvL2hNclNsQW1Tenk0bWQ2ai8vMlpraFFsd1VWTUFZYVBROEtGRnZhWkhnQTIvMG5lZ1llTVg3a3JBazlLUFpGZFFSamhqZkN0eHhSR1BLL0FOazlnNVRITXhIZm1HU2VoejlBLzRVeFZvUGhPS1NVYk5MbnY4QUR2a1VoVmpCWDhVUDVnRHc5eHRIWXp4NE5uMDlRN2x1QVZGT1pDTyt3elNVYlI0Z084MGVmeHZoaE11QTk0UmFrd2J6UnBQenlBQ0FJYlFEQm1zbjRIRlJjTHAvK1BoM3MzQURDV1pHQURVQXh6a2RzZ2V2bG9PcXpIM0lVTUgxOS9NTzBDYjlZRVlqbDZCVk9QclU2Zk5OUnZDR3h6MUQwd1lPVFE4VmlPeTdRZk5FRFBpdndKQmFYdFFBd1d0VEd1ZjJBRHRQZ1NEclUva0d2RzE2b0IzcHJaaE0xNEFBUFpEWm1nelNGOTRBalo2Q1BiOEFHKzJRditSbkxiNFVZMGdWYmdLb09xMDZESFY3Vjc0RDlwcnZYTm4xLzE1LzJsMjREN2h2OVc5VU9BRGhuUlNHSlFPL2ZMK2o0cGhzRFg3UUZycWRpWStwbjhBQ0JWSkdIdGp2Y1RRM0t4Z1k4M2EvSjlJYWgrdXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1T2hyL24vNmFNTHRSbWF1eUVpNXNENWdTUzVRcWdQY21RY1lyNG5XZktDdGxRYndZRXhaZ01IcE1acmFxN1lZL1lBMWZ4MDJ2OEJ4NVBzVDRucFFjV01PbmUydk5mZjlFN05GTE1TQmVsTlNaVUwvckhWZkgvbE12dTNDNC9idEFmNktEeW1IL0NSNkZtMjBJK2NvTG1hOHZyU3VMYzhwZDhmK2lPYjJlZzJDMlUvMFk4QUE3V25veWpDWHg2dy9BTXZrV0t4QnNNMGVaL0N5TWU3OXNITnpCTktGdGVBQVp0LzFmSktTM01mdlRFbytkQmdheTMzcm5wTU5SRUxQbmV3ZGkwV3QvN3ZDbGs0cFZOREozMTRHRFhnQlJQSUtPVnNEMURsN1l5Mll6ZlMzVHVjYXF2ZmVCaTV6VEhTRkVIeGQ2SDZ2LzFHMEttVmtlLy9SN3VYQ0tTSENPUjFOMnZCVFdtV3dBWDcvNHBnQmNDZ0NCaFdscVFwYkE1Z0pncXBZQVQwb2swYk42QkQzNS9sNjdKR0cwNzh3aGJ5L0UvNHRvbE1mUk9mY3NEekdMMU1UU1dzL3hDWGdUVDgzODBRdHYrS09jZ1hjTCtBRjJmQ1IzUUhlQ2pOcWJFVzd6aFZuN0lNMHpjaXMySm5nQUVKWk1yVGNOTnAwYThLbW1Bd2Z6UjhXdktNbHVlRWhiYUZKbFkrWE9YNytDN1NhdGQzanI5K3k4bE0yU2JIZkV6VkgxejM3UXA5RFFDL29iTmxyUzJENlhNRVlVWkxmMkFCbmNMM0p4Q0VBdGd1TzhyL3dzdkdQZUFCOXBvOFFhY0YxZGdIZm90UHdQbnY4QVpWWG1pZDFYVllBc1k5a0JvQWRHZTh6emdEUEwweUVYWSttM0c5eUZMeEhwTjUzZjZzOUxIQkpFa0tOSVlBWFc4MkluL0VVQ2w5QllNSE5CdHFNdC9RZi9oRER5YUt3QW9sbUVnWDNaNFZybVl0d2NRTk5YUzBMVHkyWDJBTG43VXdtSDlqSUFFVTk2RFVKejJ6UTB5QzdUZjUvenpoeFBJMTFMS244QUcyUmpoR0s3RzdRRHFVZ1FsOThJZkJYaXVBVVh5VXphVE9UeTN1L21pT1pFdzhBRzFtNGtacStDMVVmbUNETk1BaDFOeWVHL2JGR2NTQ01jcUJ1d2FWZUFIVFAwL0h4aWVwbmdBVDh0S0dtQi9PL0oyWTBQWmVTdnlXc21xc0lkVEo5bisvNXgvNFVLVGtwbWxneDNXVEpoVFA0RHpFNlo0aGdIRCtFNWdBSUlKN0xmTEFBRURmNEJoaDhJUXBnQVJsZW5ScHFod0J3RTl3NzQzLy9oK0U0Y2FUR0tpN21wUC90YXcrc1EyU0FEWFN0dEozMEtzc0ZoVXF5L0JQaEhHbis5Sys2ckVhc05FaGJWMGVEZ0FRdjMzcGE4ditUc3RMd3QzMEM0ZHhJZFpWSGlXSVlBMm5sNVpqOXpyL1Q4QXVBalE4SDlUZjRZQU9uM0FlQlVMTmpSa1d4ZjQweStBRjNiRjdQK2dleG9nNHBBQUM1K0dNTkVQcjhJYi82cG9CLzB0Z1FPWTBhWHY4cHZJTXRlVXpHMHZYVWY5bkxnck95WDRBTGp5TGdvRkpNSkJ4aFcvNE9WdXk4bE04aXlyZWdhditXaU5ld0FFSmFaVEp1R20xMGFoSjBDTUF3R1I3YSt1K29YRGREU2QycmJuL3diWVp2OVhnT0hlVVM1UGUwYTlZZy92VUVHaG56WlVZcjc5NWNDaGlFN1VkN2hLcG1mLzNJUHNHUUFoZDI0Q2RxQUhydndKZHRHbXM4QURuM1VpeGdVNE1YM1NkYWNiNXU5NmxzZHB4anVscnNjN3NnWWZWY1gxSWJzK0I5cEZRU0RvZ1h1M0Q3b09qeG5USGRURjZsSnhJTWFXaGk1VUFBYWd5L3dPRGZiUXYrUm5QQUdPVEdtRlhIb2VKaE5rYzhlY0tETGV4STgxbE0xSG1CTGNKMG1qYVNZWkQ1M3g5cmZDWldyOUI1cktwcGREZW5rbzg0NFNTZFk4VWFDc0pyYVltZ3piZkptQnFHNjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2dz09PS5tcDQKI0VYVElORjouMDAxMDAwLApkYXRhOnZpZGVvL21wNDtiYXNlNjQscnJycnJycnJycnJycnJycnJyL0QvOEtCcmdBZHEyZVFXZDBJTHFZakNwV3J0OCtEVllUdWxyVVJHWWcyN0lCVlcwQnV3QzlkSWJzTXRXOC8xeVM4OE9PK1ZyeTFBTVo5Z2F4aGRhd3JFNmJtb2ZIeTZIcjRDSkIvK0tXci8xLzMwQUQ1ZndSUlJNOEdTNS9QMmZvU1Nnamh1QXhEMXREL3RYeWtONEk1S25iN2lTODhPTDVYcjdUaXpvM1Q4ZGFzL2xTS2psaUEvV2ZPMnByWHZ5dTF2U2IvM29BSEExV2VWOTJsM0F2MGlSSjAvNGYvK0V5cXFmL2dBVFJ2MHRJekw0UDhQbjhaQU5rYVlsY3pLbzdDT3ZEUEFHWHlQb2pHQk4rc2lrNVRQUmY0Zi83SjhlRXd3VExBQWk5cHNXdkszMi84amJZaEJrUkFMTFkyeGpLLytHSDRkbCtBTXUyUzhhWEFNL2NoK1lqdjh3Z1FnVExlbkxTRDkvTkE4UG1zWDhBRHUzalZDWXBFdWdCckp0TmVkdy8yOEJHVWVuNStQL3dER0ZtWUFFUmZGYzNPNEFnVElBU0FwWlVsREhCOVUzNFFwdEd3ZnZSUEZpUGFZUHphQ0Y0WU1KZ0lEU3dZQWdpazJRdXBXUUREODVrWUE4UVhHdEtiRlZSMFpYaCs5N296UGhaNm5lLy9DVjZTakl5SythSjh4NGU4bjBnRUk4cnQrd01iemNpd21MNysyKzRkV2xsQUFpcnFEc1BDRWM2eDVMSGxyWmwzakFFWTFrdDIrVVExeFltamdBeWNOTVdNSlh3UXdNSHlBT21ieWZqQmRSTXc0ZGpFLzRuRHBjUWpEZkM3d1AveS9odjBBWlE2TWp3Z0tLZjlnQjlNMnNSZ0w1MjlEVFcyYjJZQU1DZklyNkRjR1llcUFUNzZ1VCs0S2VrUmpjalBmRTVCR21mSUNOOFo3Y0lDbDFrRGJjQ3dDaTVzcGtJdklIRmVaQ3ZmSys2ZFZJaWc5QkVDT3hWQXlocDI2ZnNwMlBqaUIwalU5NUMzVDlxcFY2K0szOEFDK0tzVi82Z09NZ0xuSUg5MkE0YzZiRHlLZkRjR1VYZnpCcnRIN3FXbzFVd0Z3d1BPbVlybGdZRzh5amwzWkR1aWR5K0FjWnppYUh4aTh2clJjOFhtNnFjTVE2d1lQQUtWVDc1Ly9IaFBsd05qa2RQVytYMHl6UDJqMXUzNEF0NjEzc2UzZjcvLy9PQ0hnazcrZi94REFJVlBnQXJpcFp1WUFLaEs4UXB0RzNDNS84QXdlRmZHdllEdW42ZmdHSEhwVVJEZy9mZWZzNXo4V2JBQXJidXpCTlhCU2tKdTQwbnQxckxrcWh2LzJEREFCelZJTXBBejNVOEFFVG9JbkJyTFo0ZkQvKzhLbjRBTnBud2tkVXZvQkhyN1lKUTZTc0lIN0tYck1GN24ybjd6N1JZaG9SRnMzZ0FYYmJFVHpRT2VFZER1dHVBdVdnZXlrR1VnWW0rY0FHRDNmUmFkN2VFREV6UkdrZ0FBTU1BUVVEZUFRZ1BML0FBZGtkbjZDZEFEQUFBZWFVR1lVcXFwdlRQRmkyVU9sWkMrdTRPMzFXNXFaUFFiZUg3NXFQZmlGOTdBaDFmNFVIUThxVTd6YjVkMkFNUXgxeHczM2dIU3lNV1VEMGtELzlZdm5peTM1T3JKLzYvMHdBUk1pR2RIZm1BczNCRjBwYUIrZ1Y4SGh6dDVTYU1KNFBZNkhOSEhQRUdCWjVCWjN3NEFCMDk4Q1lkYm41Z0JtMzF2L1luR251SC82bkE5OGg5Yll0cW93UGlPZS9Hd0djNnF4VE03SU5Ra2FGOWtmQkhWdHRnYjRLbFI3d2U4Zkh6SHc5ZDM0TjdERWNXYjdZSHB6ZzkzSEZ0ZU5YWm0vb0hMVjhKUjZZRjRBSHR0VkR0MDM2VEhkVjByYVVpZHNiNFRPSEd6K3A4WkRkL1pBSDFRZEdBdmdESUxxakgxQURWRnI0VXc3cjEvZitVdHZUOXY2OXZveW00ZEdZYTA4Q2J0Y05WRmxmdXcrWm11cHhaWlpXek1ReE4rdDRlNzVjdkwrdy96ajJCNlVwTmowL21VbHZIQUZmcFhUMC8vNEExK3VuT2loMnV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1djZZTi93a0dvQ00yMUhvRE51V2owYTFncG5tQ2dCQWtzQUl3dlVoVkViUkliRkhocWRQK0h3c0FCajkzZGMxVmFFNXhONHNBY0JnTlluOHh4WWM1UFhVWEwvOFBULzRBS1A1Q1J6MWpGT0NGNFQ1MzQ1UkVray9NVEVBdVArRWlEeEV1VER3QUJBWWdETDduWEJvSkpKK2NRRnptV0RMUUM0Qi84UGZVZkovazMvZ0hDWC9DUmNZWkNNclV6d0hJa3lZT25aQ3FQd3dhcTI4Qy8vQ1g3K0kyTWtlWUovWFIvLy8rRXRwbGpTdVc4dStibkg0WVpab1A2MjcvL3doLzRTbWdxbkRqeFBKK2ZyMytQNXhJZi9oSVR0UGNBZVNkMFZReEhGaHBxZ0FBQ3Y4ZmMzOFI0U0VlQUJXUnBoWGtyNEs2aG1JUUZkTEFUdi83QUM5QmF0U3c3Q00xRVJ1NWxFVDQ1Q0gvNGVLWkwwVFBsMTc5b3Zpdjl3ZWUzLzRTZ00vTmM1T1VRckRXT0pEWHJzSDltM2VSU01aLzlQLzlGRC93L0FEeDNyV2NsLzBacFlld2Y4RC8rcS8vOFBFTkpPVy9qOEJGKzM1LzRpWlU4Ly94TC8vaDRvR0g2VlliaGtGL3pUYi9xVWxmdC8rWWtMK1BoSWtEYWFoRjZvQ2FNZm43NEdCajFwV0RLTXB2ZUFBdVZQZWFFQ1laMlQ3NCs1Ri8vaDRTQ3pmcFliVmhiY0FNUCt2L3cvOEovQXJ1dXJULzhKR0J5dlBXVy8vOHphYjNIazFtam1UOWtYWStGbmg4Qms1RkQrRW9BWmxhYU5hdmUzWk12OEJLd2NEdi9vcHhsb2VSZFM5VjZtL3NYRWlLVEIwKzNtd3RzL0VITDNNLytINEkxNHRSckVxdWZxckY3bjcrLzJoRC9Wei85WG4wU3pzOFlBbUIvY28vL0NYc3ZKWDZScFFWcmtoRkhIUEZmTVNuYnU4RGI0LzIrSCtxVll6LzhKUUFzNkduU3JXS1QvalFwMi9QOFpjNU9CMGlpL01SRDN1ZzFpa3Uyb1pycnJycnJycnJycnJycnJycnJycnJycnJycnJycnJycnJycnJycnJycnJycnJycnJycnJycnJycnJycnZ2cnZ2dnJycnJycnZydnZycnJycnJycnJycnJycnJycnJycnJycnJycnJycnJycnJycnJycnJycnJycnJycnJycnJycnJyci8rcDh4aFVMQUFReXJaNkZsWFhsdUhIWmo4d1lXYUk1T0RhMThEc0ZkMmxISU43TjZmK0VNRGhXQUQ5NUFXRm9uU05YdkFRN0hVcUlGanYwdy9BTXRBQ0l2aVRhdmdBUzAwYlE5cTNycDBPRUxqUCtIK0ZlWDJSVzF2QUEydVJtRTFVVlQ0Qi9lak1nUlVHS0Z2LzUyd3J3V0FHTTgwMGg5NGNxRmtUYkFab0tFcXZnZTJqSHYvQkI2UXJBQW8zVXlRellLa2pCM0pPMFdnTEhGQUVscFFRQzZ4UCt3TVVhQjl5UUxlSFhnK09paVlTTmN2L3EvQ0ZZQVJGOFNOcStBblhzaXpESUZRNm1MRzVTQUF4blBOVjZSUjkvNFBqTjJoYUtxa1djZy8vRDhLK0FCTFd4enFjNHBnNUFSMXVqd2IxVC93RDRRckNHSDREVG1ndngwOEFITGpaQ1YwMWVJZ3plLytEYWhDdUFMY0NPd1YzVTJBWE9vTGJsd0tHcGZsaGxuWXBSeTcvL2drRndyd0FkNFdkNmpManJBY1Fqa2xzQXU4NGVJQWdLdytELytuNFY0QVBueUU5Qml2dnZjNEFTK3VJOHE0SW9YRUNPNE80UCtzUFdGZVhTL0FDMjZDZWdLR2Q5QTREbnNWQUFJbncvK1BFSVZnQU1PeHFpSnlub2RSZ2M3UkZ6bVo3am9QQUIxbVFoMldpeHhiLy8zMldGZUFSNisyQWVqWTlWSkRDcFp3QVMyV0JvT3hqdHI5Mk1QMlF3WENuK0NLM09jcjcvMFlzVGhXQUZYb0N3cldaTmE3Y3RVOExWRVVQa1lBakZ2bHZnQVpmcDA1cWYvWlI4SzRBRUh3N3JjSVRLcVUwZlhQVjlzTXhaYmVRaEc2QlFBSjdTeHhOOTc5b21PZlNvYWltbUZYbTJJSUlzYi8zeC8wbUdtRllZQVkvTzZId0lCM0dhQ04zZjRLdDdnRkJPUS85SHdLUXNWc094eU5iLy9GUHdRUUF3anhKdEQ3TDRZaGg1bFErUE5QL1dIYUZjRXUxNStBRE1scEFYRlBPQnFTSnV3QUlKY1BwZWhoN1YvOWJDOXQ0eGxndi9qVWZoV0g0dHFFcEVCN2QrUStKVEVzT3JtR0tvQUd0eTNwWnUxcFRiYU1rMGpPN0dndHBiLzFoOEs0QUlyMTdSeU1VUFVCRFE4QndBPT09Lm1wNAojRVhUSU5GOi4wMDEwMDAsCmRhdGE6dmlkZW8vbXA0O2Jhc2U2NCxSaTJTM2dQZ1pWR2NrWFYveGh4d3I0NGt5WThnNmc5TU5ETUVTZzZzUWdxd1l1TjFSaUFBa0FCOTFmK0gzaFhpRUNKeFN6QmRYNEFSZVlVdE9RQWtIdmhTY1pRKy8rQUdONFZ5eU9yRWt1Y0xTWVducUFLQXFoaDdZL0FNZnJLVXpHMy8yRDBMeGx4WDRoeUVsamY5SjlSaFgvQUJFNytVM0xBZDlEcTkzWUkwWVhwdWViLzFvSzhLd0ppZXBnNEQwTVBhbjRCWjZKc0p1VWZqTHlPVUlNNWpkQjRwV2JFL0FDUFJmdy95STgwR1hPL0RISDViLzBXdEFoV0dBQkRwWm5vV1ZVRWZxeU5DMG12OFhUUS96K2g2Y3d2S2pmeC8vK3M0SVlBRXVMU3FxT3dMeEg5UEJrYkplK2FnQ0xKVDc1YnhRbFBhZ1M5U2hldXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV2SVVBQWg5ZXcwQUZXVFpOSXVyZFc1Tyt3ejJ3aGtULzVlTXpVa0p5ZktNMERyWFV5U1pYSERmdW9UeWoxZU45UzM3ci9nSEIrTVRCQjJCTDNLMVQ3R1Fsd3Z4aGhhRzgzRmhZVGJtWGk1NWU2dE9FdVlJcGpodHFEbXFwSCtKcUF5cXZORThaVlhtUkVRYUdJT1ljZGdEd0swY2dqbXZjUUFPL3pnRVhFSGJBNGlBR2cwc2xpTHdWQjFIZ0FHVmRXUHhVb1RQTmNhTTlqb1QvTUhwRG5EemxMS1NGdzZWaXByQ0hLSDU0Z3dBT1g0QTBGYjZVeFNsYjRMWkZNWVd1dlFTTE1VQ3IxWHdMQ0Z2alloWUVIQS84MmdTZmVQZndBRHYxZ1BYREJGWTZta3lKQjFBOWRPams0endoQUQ3L3dTeEdid2UwNU5rdXZOcC9oVExZQU84R3F0QXpOMm9oVW9jaC9oM3p3R3FQQ0FrU1hRb1dvUlpIUEFWbm5aV0lWdFg3cFVZMWVHNHhLbXFoejlMUVlnUUlmaFVUL0JVUkJlQnlIUGVXakpRN3did0tYVjFSZzVBQTZFcXROdm1ZTGc5MzlXMWxUSXdMUFkvNmNRZmc4NTNaT2RxU2huQWxoVjhhQ2xEejMxVUREdzcvNFdzZUV0VFJsYVJBYndhWVh3QWkxNGFEb1VXWnN6UXZUWmYvK0FHcmtGSEsyUjJBRkJBSkVSR3ZEcmFYZGt4dDZFajQybkFDS2Qyd0VzSDJuK1JVbTNvdXlDYU5sQVVUYzhPQ3FZaHBmRld2ZVdObnBjeWViVDI1ZGZ0T2QvbEd5WmVnMlhMNEJpanI1cDN2ekZkYWRUd3dTS0pYdGxHSCtqUlVJc0ZMQjVXNWVDakJ4UlljaXJOZjRZd0NERXBpZ0dVYklYanovK2dEZG1nNU1MTkJJUk9IS2p4bU54TFdieHNHbmRyK0g4WVNmUUJjUHNDdDZ5SHc1R09wREhKZUFNSmhDQUlGOEFJbjN5bTBEcWlOaWFQU25xVERKZWVoNUNEcVBpOTQzUlFuU3JQeWlQTzBacGpwUE94amV4TWxUd0FZSFNqcGVCZ2RDMXVPUHRiVWw1aDFtWG5PSzNYRTRkWkZ2dmV6RWphQjN3ajhrd1FXNE9PeUg1aDh4S21UcWVYb1JOc0VXN21FemhYUDNBRWV2dHJTRlBCMzNlREN5QlRDMWdGZE4zUXRlaFI0RVhkd1BPRXovcUJ6UUt3VFkrZmdOdExlbEtBZm8zNEcwSUdWeVc3WDViSTNCaWJzakd5WkdaUnA2emJySU5UbGQ0cUlCSndkVy9KbVd5Z3lRVFpMNXRHSDNXMGNwQWh3bTdVYkNnbTBycTJwQlZsTmlkN3dCcUt3anNiVTBkRCtJaGoremZkclprTkVmOFlpT0E4dGJwQ2dmMEp4QzZwRi9VZ2EzbS8zWUh6ZDBDdGUrM3c1WjMrTnVoSnc3enFBSEJIOGZtTUdHZ1c4T2I0dENqQ3cvQUZDcWVnQUNBSnpnaGZQNVN1RXpRbHZnUk4yR2Q2Nm5rcnR3YU1SK3NGZ0FGRE8rNm1RSDFZNDNmcjIzZFZHa1FQT0luZU03dXdCUUNka1R6UUJGN1lLdGd0SUt0dW5pQlFBVXNQcllPTUoyczVnMXhWSFJoQnVQb0ZpQ2hvVFJGbG16eFpWLzdpT3BscUh1MkEwS3dOcktlbjV2R3RpMTVXZk0xQktFVmVSNEVXNXhPZHVUZU16SG9sZjMrRTgvRFlTSkgzcXp1YW5TQ0RUSUdERmtKb1lCTkI5cjJtYURmUGhuYTNnWU9tcVdjTVV0ck9RQU5HaUV2RWxtZXVBb2J0cDUyZUpOb2g3WGhKaDBzUVNOZEEvOG1DN3BqVVQyU1dMTW1RTTNHVUdoaHYzZEh2TEdWY2R3QURaeUUxOWNMNHBXclo3SWtSbjVwVGd6cXVNOVd4dE1jdGovWnN4aWQ4bmcwL2llNzhrZ0g0Z3FuUEFxS0V2SnprdGNZUVFKY3R2TFlPZXZMaW9OVzF2Q1E3NGNPZFBIbHlyOXozMFFXZyt0dFVERTNhK3hodzkyL1hYMTMxZTJxOThiOHQ2WlROcDMvQXA4RmRqNFhGN3pBSUR0TUJyT0FKVlQ2dk4vUTF5WTVKWGZyM2RyYVlPSDQrbGFBbHJnMTFreUdqc2VyM1RCK0FCRHBiZWlKbW0xQUE2QnY4d0FKQ3FMVlFlVm5YQ09oemMwbThGWWZlYWpYWlowQndxWFVFc1BlL0FIZnJOQlBWSVJ0eDRqcGxXRGxiVklkRENoa1h1QVFYbXBHeERMS0QydnM0Mmd1UktvM2x0bW1TSTRmQ2lCQU5nR0lkcDIrTmZJZlhCWWRydHF5QU5tUGhpT2F5Ynh6bXpCTUp3QXc4QUdQZlh1bE9vMU1RL2ZWK09TQldOVnJ0WTlJZUxhVkNETmNoUFVTZ0VLYlppS3cxbjIvRlFBYlpmQmgwNE1hQUtIT2RaOEcvUEFPOURUcmM0MXNHRU5ROHNmYVlIMy9VdzRjTy92ZWdBYnFUTmdRNUJVd0FKTjZGbmRERFFCRVJMQmdJTjVFTlpxOVljQUl3bEdTQnFiTDBYOTVnQTFHRnUvZ21mV1dBUnZkNkVuSzI2N1JNaXdkQ3pkbjdsUUFsTUZJYkltQWNPUGxrZmdTS3hZa0N5Nzk0WndDRklnMHRXblJSdUR3Q3RqNUlQQ3lWTkFhazBleFRVVm5kV3RBQiswVjhBRk9qUkhHUk9BQ0hUMGtZMkE5d0RCeERwQUJvQVNwUmpJVm1CRWhBR3FWbW85SEVXcno2NFBGQlBPclI2ZW9GTGlVMi80UTRCRjh2ditEYlJjTWU4WmZlRzhBRzB6NFNPcVgzdlNJMXB3a0Z3QWYwU01keWNsZFBIRWFNM1FlcDRqN242NEhBZ2NjZ0dBQkdENVlLcnFjcWwvUmNIZ0lJaVdBQ3pZbzRra3IrYngvOUxQaWtXUEJDc2pzbXhJcWlpL3IwVGJFT3FNbXhKK0tjcjQ2SitJNEdaN25nMEJvN3hXYkk3SnNTZmlpL3IwVDhRNEpNbXhJcW5PWCs5RTJ4RHZCRU1ja1ZrOEFOUHNyd25PUnJsVVlyNExTNHdtUzFmUGd3d0FtSGJid1NSUmFkN0FCYzVzUGpMS0IxdS9RRDF3eFdlbHZRV09VbWZmZlpqUzRBWW5XNTMrdG9CT0VYQUMrN3BhUGhnQ1ltYUJvYllENGpxdzZJMWlxejd1OVhrVGQ2QmdnVHdLT09EQ2ltd09HaEJSeFpFYkorSzZCNHFmN25RVXpDcC9vUmU1YTJVTit1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXZwVTJBZkR3a0ZvQUZwdndrWGxVVW80aGxpTUdtM1cvdU9sL2pmOEVTSXBpeU5ENjBQeUZGR0x1VlBmT0FWR0tMLysvYjhlRXU1SU1Wc2t4b2Q4Ry9SeEdzV0FCNHhCdXRvek5La3B1QUViT3hUdDF4eUxYY2xKZitFb0pIc1kyT0dOWStCWHVyQzZIN1hjbkczejNrcUExOVhTWFlpeTRQU3hua2VxUTQvL1lCdHRuRFEvR3U0Ty8vQ1VyTmdzVng3aEhxNU9aK0N4YXlvZ0lzaWtONkZKM09EQUFyL2Vva1BvdlIyNmRDRUNacGY4SlQrS1puZkFoYmlEQ1JCQUhneHh2OU5qVmJYYjJoUWpjUTE5TnI3T3U4c2lUMnc0bHhyZUQ5aWRESC9GZll3QXJYZ1BqTWJaY1lBWmpmMS8rMWdrVWZCZ1d6a1lzQ0pxK0htVkQvcW5Hcjk3cy92ZzR5Q0gvQ1JmeHFTTUI2WUJSY05qYVdTYVFmaDhnQVN1dkNVZ3NJYWpLZ0dGaU1SdTFqTmZId2tUQUsvMTVSUFgvNFRRc3RuT2hrMG93c0ZTUW5Bcm5iTUpGRFArME5tNnBMZmlHLy80U2gvdVJnOTVFUmlLdHU3RlZGVUVBOGlqditQa1dIOEpSa00zcjM5L0VkWUdQNVlIRExubnpZMVcycDQzOVdtNWpDUUZ5eEEvL0NXL0swNmRtbjc2SWlmdFgvRWplRU9xNjJ2eG9YcUFLS0E9PT0ubXA0CiNFWFRJTkY6LjAwMTAwMCwKZGF0YTp2aWRlby9tcDQ7YmFzZTY0LEFUK1IrZUNJbmYrLzlyYTRuZ0gvQ1h5bzJJcmRiSGdNVjJ3UVRFVjZwYnRvaDFndm9yMmprM3d6ZjhBd0QvaEtZSVJ5U3diTGlJOHUxL0xWVEllUUhtWTJJcE9wdkJpRzd2c1l3YWhCL2hMNEFmNENRRmtvNy9RN1RhVGp6RklDMU5iNERZcEJsVWlBZWxLQnJueHYvWUVCU1N2OHN0OHYvQ1g0ek02ZGdrQUdjQnBDTGdFdDhDZzZaUkgzeDJ0TTJaRzdNa0ZFOTRPUVFUai9oS0FCVEgzb1Jhd1l2WCttY2htQm9XQTRINFhqY2RXYXdkWWhYNy9mRVkvOEpRUmtMTmh5ZHg0UnFkQS9vTElrdlA4emIrdCtnSnBacU5pYXFWQU1YYU5NbWF3QUFjM0hnWC9DWGJSU1hnd0xPaFExcEpJM3ZEQVpDbkxJSFNDczR3QkhOSlRESXpGVEVUUGQyaWpJa1NqNlprcTMvRGhLNGptTEc0RTQ0REQ3UU9VVDErUjN3ZmdtMXpsNmYzOUdSbE90dlovQW9yUE1PakdINnNBOWZEd2xIb0VBdVN4bFB6VURVR0hscVA5ZkdBQ0dXZFpDTDJBR1lqRWhqeXdkbjZYb1JNalhvTmNwaC93bDdBK2VFeUQzWHY2ZFFmU1NTVDhNaTlMVC91QXhjZWt2RWZDbHh6bzBtcjRiekFQLzhKYk04TzErQ1lrUXIvNlRDdmJGb3JGSDh3WmdQOE9Fb0ZKaCtYQ0UyeC9nQ3plblJ6Vis0cFNxVXYrOVV3dC9PVkJqRXphWjBPb21ZZm12MWVWWnBlcjJBYi8vQ1VBNzB3TEFyVEFkM0RaSUJVYlY4MmhHQUp5aEtSM1RUb2R0RUF4SHVYemFOeC84SmVRQWlMNGsycjRCcy9xUzBscHBVUE11OXRmK3paakRLMlR5RE5yY0lBSC80U2loRjZnekQ3N3phOWdDR21MMmYrdDZydEdqRituUHh2c2IvOEphMmVOTk1mZVlqRkpkdDRBQnpmZ3VaU2lsZjY4ckdxeVZLR1RWakFIK3J0Z1NPQkRRZTRVVTIvNFM3cW14a0Ntb0tSMU1pOTZ4TmZ4LzFVZzVKZ2ZkdnRuUHNCSUg3RDMzdkFsUzNIQnRnTkF0S0YvWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYZmZmZmZmZmZmZmZmZmZmWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWGdBQUFBUFZCbWpnWDRBWFE1Z3B3aWVlbnk4Q0VHTlNUNmVUbTRFMjgzSG53ZDlqQUhWT1dCMVRsdkVUYTB4STBnd2tMdEwxUGZOZ091U1pCMXlUSHhac0p1RFNnSEszTFlPVnVXN3pTK0E1VzVZQ0p6RndJT3NEWEtlVGlEQU9xY3NEcW5MZURxbkxmZkVGZ09LbkxjSEZUbGdjVk9XL3g4SEZUbGdjVk9XOEhGVGx2OFBVenJtNHkwV0Q5U1ltSEZNK0FqOWNlKzFCM3MvSk1yMTRjZFArTjVTOEkvTzRQZTRIVnBqNzVNTWltZEY5WC9aNFF3SndpR2NSd0puS0ZPQ1Q1R3dTYTV1RTNpandhRHZpaEhJdkRLbXV1YncraXdJcmt3UFdtT0JGTDcvczRMWExmRTl3NHkzeThtQk52U3o1ZTRUZDVyNEFYQWdBQUFCcEJtbFFGK0FIQ3ZZV2grK0wvSmhKd2ErOENRSWhmRWNBTmV3QUFBQWhCbW5ZRitBRGhHQUFBQUFoQm1wSUJmZ0E0UmdBQUFBaEJtcUF2d0FjSXdBQUFBQWhCbXNBdndBY0l3QUFBQUFoQm11QXZ3QWNJd0FBQUFBaEJtd0F2d0FjSXdBQUFBQWhCbXlBdndBY0l3QUFBQUFoQm0wQXZ3QWNJd0FBQUFBaEJtMkF2d0FjSXdBQUFBQWhCbTRBdndBY0l3QUFBQUFoQm02QXZ3QWNJd0FBQUFBaEJtOEF2d0FjSXdBQUFBQWhCbStBdndBY0l3QUFBQUFoQm1nQXZ3QWNJd0FBQUFBaEJtaUF2d0FjSXdBQUFBQWhCbWtBdndBY0l3QUFBQUFoQm1tQXZ3QWNJd0FBQUFBaEJtb0F2d0FjSXdBQUFBQWhCbXFBdndBY0l3QUFBQUFoQm1zQXZ3QWNJd0FBQUFBaEJtdUF2d0FjSXdBQUFBQWhCbXdBdndBY0l3QUFBQUFoQm15QXZ3QWNJd0FBQUFBaEJtMEF2d0FjSXdBQUFBQWhCbTJBdndBY0l3QUFBQUFoQm00QXZ3QWNJd0FBQUFBaEJtNkF2d0FjSXdBQUFBQWhCbThBdndBY0l3QUFBQUFoQm0rQXZ3QWNJd0FBQUFBaEJtZ0F2d0FjSXdBQUFBQWhCbWlBdndBY0l3QUFBQUFoQm1rQXZ3QWNJd0FBQUFBaEJtbUF2d0FjSXdBQUFBQWhCbW9BdndBY0l3QUFBQUFoQm1xQXZ3QWNJd0FBQUFBaEJtc0F2d0FjSXdBQUFBQWhCbXVBdndBY0l3QUFBQUFoQm13QXZ3QWNJd0FBQUFBaEJteUF2d0FjSXdBQUFBQWhCbTBBdndBY0l3QUFBQUFoQm0yQXZ3QWNJd0FBQUFBaEJtNEF2d0FjSXdBQUFBQWhCbTZBdndBY0l3QUFBQUFoQm04QXZ3QWNJd0FBQUFBaEJtK0F2d0FjSXdBQUFBQWhCbWdBdndBY0l3QUFBQUFoQm1pQXZ3QWNJd0FBQUFBaEJta0F2d0FjSXdBQUFBQWhCbW1BdndBY0l3QUFBQUFoQm1vQXZ3QWNJd0FBQUFBaEJtZz09PS5tcDQKI0VYVElORjouMDAxMDAwLApkYXRhOnZpZGVvL21wNDtiYXNlNjQsb0MvQUJ3akFBQUFBQ0VHYXdDL0FCd2pBQUFBQUNFR2E0Qy9BQndqQUFBQUFDRUdiQUMvQUJ3akFBQUFBQ0VHYklDL0FCd2pBQUFBQUNFR2JRQy9BQndqQUFBQUFDRUdiWUMvQUJ3akFBQUFBQ0VHYmdDL0FCd2pBQUFBQUNFR2JvQy9BQndqQUFBQUFDRUdid0MvQUJ3akFBQUFBQ0VHYjRDL0FCd2pBQUFBQUNFR2FBQy9BQndqQUFBQUFDRUdhSUMvQUJ3akFBQUFBQ0VHYVFDL0FCd2pBQUFBQUNFR2FZQy9BQndqQUFBQUFDRUdhZ0MvQUJ3akFBQUFBQ0VHYW9DL0FCd2pBQUFBQUNFR2F3Qy9BQndqQUFBQUFDRUdhNEMvQUJ3akFBQUFBQ0VHYkFDL0FCd2pBQUFBQUNFR2JJQy9BQndqQUFBQUFDRUdiUUMvQUJ3akFBQUFBQ0VHYllDL0FCd2pBQUFBQUNFR2JnQy9BQndqQUFBQUFDRUdib0MvQUJ3akFBQUFBQ0VHYndDL0FCd2pBQUFBQUNFR2I0Qy9BQndqQUFBQUFDRUdhQUMvQUJ3akFBQUFBQ0VHYUlDL0FCd2pBQUFBQUNFR2FRQy9BQndqQUFBQUFDRUdhWUMvQUJ3akFBQUFBQ0VHYWdDL0FCd2pBQUFBQUNFR2FvQy9BQndqQUFBQUFDRUdhd0MvQUJ3akFBQUFBQ0VHYTRDL0FCd2pBQUFBQUNFR2JBQy9BQndqQUFBQUFDRUdiSUMvQUJ3akFBQUFBQ0VHYlFDL0FCd2pBQUFBQUNFR2JZQy9BQndqQUFBQUFDRUdiZ0MvQUJ3akFBQUFBQ0VHYm9DL0FCd2pBQUFBQUNFR2J3Qy9BQndqQUFBQUFDRUdiNEMvQUJ3akFBQUFBQ0VHYUFDL0FCd2pBQUFBQUNFR2FJQy9BQndqQUFBQUFDRUdhUUMvQUJ3akFBQUFBQ0VHYVlDL0FCd2pBQUFBQUNFR2FnQy9BQndqQUFBQUFDRUdhb0MvQUJ3akFBQUFBQ0VHYXdDL0FCd2pBQUFBQUNFR2E0Qy9BQndqQUFBQUFDRUdiQUMvQUJ3akFBQUFBQ0VHYklDL0FCd2pBQUFBQUNFR2JRQy9BQndqQUFBQUFDRUdiWUMvQUJ3akFBQUFBQ0VHYmdDL0FCd2pBQUFBQUNFR2JvQy9BQndqQUFBQUFDRUdid0MvQUJ3akFBQUFBQ0VHYjRDL0FCd2pBQUFBQUNFR2FBQy9BQndqQUFBQUFDRUdhSUMvQUJ3akFBQUFBQ0VHYVFDL0FCd2pBQUFBQUNFR2FZQy9BQndqQUFBQUFDRUdhZ0MvQUJ3akFBQUFBQ0VHYW9DL0FCd2pBQUFBQUNFR2F3Qy9BQndqQUFBQUFDRUdhNEMvQUJ3akFBQUFBQ0VHYkFDL0FCd2pBQUFBQUNFR2JJQy9BQndqQUFBQUFDRUdiUUMvQUJ3akFBQUFBQ0VHYllDL0FCd2pBQUFBQUNFR2JnQy9BQndqQUFBQUFDRUdib0MvQUJ3akFBQUFBQ0VHYndDL0FCd2pBQUFBQUNFR2I0Qy9BQndqQUFBQUFDRUdhQUMvQUJ3akFBQUFBQ0VHYUlDL0FCd2pBQUFBQUNFR2FRQy9BQndqQUFBQUFDRUdhWUMvQUJ3akFBQUFBQ0VHYWdDL0FCd2pBQUFBQUNFR2FvQy9BQndqQUFBQUFDRUdhd0MvQUJ3akFBQUFBQ0VHYTRDL0FCd2pBQUFBQUNFR2JBQy9BQndqQUFBQUFDRUdiSUMvQUJ3akFBQUFBQ0VHYlFDL0FCd2pBQUFBQUNFR2JZQy9BQndqQUFBQUFDRUdiZ0MvQUJ3akFBQUFBQ0VHYm9DL0FCd2pBQUFBQUNFR2J3Qy9BQndqQUFBQUFDRUdiNEMvQUJ3akFBQUFBQ0VHYUFDL0FCd2pBQUFBQUNFR2FJQy9BQndqQUFBQUFDRUdhUUMvQUJ3akFBQUFBQ0VHYVlDL0FCd2pBQUFBQUNFR2FnQ3ZBQndqQUFBQUFDRUdhb0NmQUJ3akE9Lm1wNAojRVhULVgtRU5ETElTVAo==/index.m3u8";
// Authentication notices belong to one resource request and never enter caches
// or the successful-video quota. Anonymous share readers have no login to expire.
const CP_AUTH_NOTICE_DRIVES={
 quark:{index:0,label:'夸克网盘'}, baidu:{index:1,label:'百度网盘'}, '115':{index:2,label:'115网盘'}, guangya:{index:4,label:'光鸭云盘'}
};
const CP_AUTH_NOTICE_EXCLUDED=/(?:invalid|expired|cancelled|canceled|deleted|not[_ .-]?found)[_ .-]*share(?:[_ .-]*(?:access[_ .-]*)?token)?|timeout|timed.?out|ETIMEDOUT|超时|提取码|提取碼|访问码|密码|密碼|验证码|captcha|pass.?code|password|rate.?limit|too many|频繁|限流|permission.?denied|access.?denied|权限不足|无权限|(?:分享|共享|链接)[^。\n]{0,20}(?:过期|失效|无效|取消|删除|不存在)|share(?:d)?(?: link)?[^.\n]{0,30}(?:expired|invalid|cancelled|canceled|deleted|not found)/i;
function cpAuthNoticeRoot(active){
 let owner=active;
 while(owner?.parent||owner?.moduleQuota?.parent)owner=owner.parent||owner.moduleQuota.parent;
 return owner;
}
function cpAuthNoticeRecovered(provider,active,session,evidence){
 const owner=cpAuthNoticeRoot(active);
 if(!owner||owner.closed||owner.signal?.aborted||owner.profile!==baiduSha1(JSON.stringify(cpAccounts())))return;
 if(session&&session!==baiduSha1(cpNewPanAuthValue(provider)))return;
 if(owner.authNoticeEvidence?.get(provider)!==evidence)return;
 owner.authNoticeProviders?.delete(provider);owner.authNoticeSessions?.delete(provider);owner.authNoticeEvidence?.delete(provider);
}
function cpAuthNoticeRemember(issue,evidence,active=cpResourceOwner){
 if(issue.code!=='AUTH_FAILED'||!CP_AUTH_NOTICE_DRIVES[issue.provider])return;
 if(!active||Date.now()>=active.deadline)return;
 if(active.closed&&active.moduleQuota?.full!==true)return;
 if(evidence?.cpAuthNoticeSuppressed)return;
 if(['guangya'].includes(issue.provider)&&evidence?.cpAuthNoticePrivate!==true)return;
 // A bare HTTP 403 or captcha rejection also uses the legacy AUTH_FAILED
 // category. It does not establish that a configured login has expired.
 const apiCode=String(evidence?.apiCode??'');
 if(/captcha|permission_denied/i.test(apiCode))return;
 if(Number(evidence?.status)===403&&evidence?.cpAuthNoticeConfirmed!==true&&!/^(?:401|10|16|117|4121|4122|4126|InvalidSessionKey|InvalidAccessToken|AccessTokenExpired|invalid_token|invalid_grant|unauthenticated)$/i.test(apiCode))return;
 const owner=cpAuthNoticeRoot(active);
 if(owner.closed||owner.signal?.aborted||owner.profile!==baiduSha1(JSON.stringify(cpAccounts())))return;
 const drive=CP_AUTH_NOTICE_DRIVES[issue.provider];
 if(!cpDriveEnabled(issue.provider)||!cpAccounts()[drive.index])return;
 if(['guangya'].includes(issue.provider)){
  const session=baiduSha1(cpNewPanAuthValue(issue.provider));
  if(evidence?.cpAuthNoticeSession&&evidence.cpAuthNoticeSession!==session)return;
  (owner.authNoticeSessions||(owner.authNoticeSessions=new Map())).set(issue.provider,session);
 }
 (owner.authNoticeEvidence||(owner.authNoticeEvidence=new Map())).set(issue.provider,evidence||issue);
 (owner.authNoticeProviders||(owner.authNoticeProviders=new Set())).add(issue.provider);
}
// Reuse authentication codes recognized by the account connection checker.
// Inspect responses already requested by the module, including HTTP 200 errors.
function cpAuthNoticeObserve(url,json,owner,status){
 if(!owner||!json||typeof json!=='object')return;
 const message=[json.message,json.msg,json.errmsg,json.error_msg,json.error_description,json.res_message].filter(v=>typeof v==='string').join(' ');
 const host=/^https:\/\/([^/?#]+)\//i.exec(String(url))?.[1]?.toLowerCase();
 const provider=/^drive(?:-[a-z]+)?\.quark\.cn$/.test(host||'')?'quark':
  ['pan.baidu.com','mbd.baidu.com'].includes(host)?'baidu':
  ['webapi.115.com','proapi.115.com'].includes(host)?'115':null;
 const code=json.error||(json.error_code??json.errorCode??json.code??json.errno??json.res_code);
 if(String(code)==='429'||CP_AUTH_NOTICE_EXCLUDED.test(String(code)+' '+message))return;
 const confirmed=typeof cpNPAuthRejected==='function'?cpNPAuthRejected(status,code,message):status===401||/^(?:401|-6|99|40101|41017|990009|InvalidSessionKey|InvalidAccessToken|AccessTokenExpired|user_unauthenticated|invalid_grant|unauthenticated|invalid_token|16)$/i.test(String(code));
 if(provider&&confirmed)
  cpAuthNoticeRemember({provider,code:'AUTH_FAILED'},{apiCode:code,status,cpAuthNoticeConfirmed:confirmed},owner);
}
const cpAuthNoticeJsonNative=httpJson;
httpJson=async function(method,url,...args){
 const owner=cpResourceOwner,value=await cpAuthNoticeJsonNative(method,url,...args);
 cpAuthNoticeObserve(url,value,owner);return value;
};
function cpAuthNoticeResponse(url,response,owner){
 const status=Number(response?.status??response?.statusCode);
 if(status===429)return;
 let json=response?.data;
 if(typeof json==='string'){
  // Authentication failures are small. Avoid parsing directory/media payloads
  // a second time just to observe account status.
  if(json.length>8192){if(status!==401)return;json={message:json};}
  else try{json=JSON.parse(json);}catch(_){if(status!==401)return;json={message:json};}
 }
 if(status===401&&(!json||typeof json!=='object'))json={};
 cpAuthNoticeObserve(url,json,owner,status);
}
function cpAuthNoticeTransport(url,owner,task,headers){
 if(!owner||!/^https:\/\/(?:drive(?:-[a-z]+)?\.quark\.cn|pan\.baidu\.com|mbd\.baidu\.com|webapi\.115\.com|proapi\.115\.com)\//i.test(String(url)))return task;
 return task.then(response=>{cpAuthNoticeResponse(url,response,owner);return response;},error=>{
  if(cpAuthNoticePrivateHeaders(headers)&&typeof cpNPErrorDetails==='function'){
   const details=cpNPErrorDetails(error);cpNPLogError('account HTTP request failed',error);
   cpAuthNoticeObserve(url,{error_code:details.code,message:details.message},owner,details.status);
  }
  throw error;
 });
}
const cpAuthNoticeGetNative=cpHttpGet,cpAuthNoticePostNative=cpHttpPost;
cpHttpGet=function(url,...args){
 if(typeof cpNPInstallNativeHttpErrors==='function')cpNPInstallNativeHttpErrors();
 return cpAuthNoticeTransport(url,cpResourceOwner,cpAuthNoticeGetNative(url,...args),args[0]?.headers);
};
cpHttpPost=function(url,...args){
 if(typeof cpNPInstallNativeHttpErrors==='function')cpNPInstallNativeHttpErrors();
 return cpAuthNoticeTransport(url,cpResourceOwner,cpAuthNoticePostNative(url,...args),args[1]?.headers);
};
function cpAuthNoticePrivateHeaders(headers){
 return Object.entries(headers||{}).some(([key,value])=>/^(?:authorization|cookie)$/i.test(key)&&String(value||'').trim());
}
const cpAuthNoticeNPFailure=cpNPFailure;
cpNPFailure=function(status,code,message){
 const error=cpAuthNoticeNPFailure(status,code,message);
 if(typeof cpNPAuthRejected==='function')error.cpAuthNoticeConfirmed=cpNPAuthRejected(status,code,message);
 if(CP_AUTH_NOTICE_EXCLUDED.test(String(code)+' '+String(message||'')))error.cpAuthNoticeSuppressed=true;
 return error;
};
// Public share tokens and captcha tokens must never be confused with a saved
// account. Annotate final private failures, allowing successful renewal first.
const cpAuthNoticeNPJson=cpNPJson;
cpNPJson=async function(provider,profile,method,url,body,headers,...args){
 try{return await cpAuthNoticeNPJson(provider,profile,method,url,body,headers,...args);}
 catch(error){
  if(error?.code==='AUTH_FAILED'&&!url.includes('/shield/captcha/init')&&(cpAuthNoticePrivateHeaders(headers)||body?.grant_type==='refresh_token'))error.cpAuthNoticePrivate=true;
  throw error;
 }
};
const cpAuthNoticeReadAuth=cpNPReadAuth;
cpNPReadAuth=function(...args){
 try{return cpAuthNoticeReadAuth(...args);}
 catch(error){if(error?.code==='AUTH_FAILED')error.cpAuthNoticeSuppressed=true;throw error;}
};
const cpAuthNoticeRefreshAuth=cpNPRefreshAuth;
cpNPRefreshAuth=async function(...args){
 const owner=cpResourceOwner;
 const session=baiduSha1(cpNewPanAuthValue(args[0]));
 const evidence=cpAuthNoticeRoot(owner)?.authNoticeEvidence?.get(args[0]);
 if(typeof cpNPInstallNativeHttpErrors==='function')cpNPInstallNativeHttpErrors();
 try{
  const result=await cpAuthNoticeRefreshAuth(...args);
  cpAuthNoticeRecovered(args[0],owner,null,evidence);
  return result;
 }
 catch(error){
  if(error?.code==='AUTH_FAILED'){
   error.cpAuthNoticePrivate=true;
   if(!error.cpAuthNoticeSession)error.cpAuthNoticeSession=session;
   if(error.status===undefined&&error.apiCode===undefined){
    try{const auth=cpAuthNoticeReadAuth(args[0]);const exp=Number(cpNPPanJwt(auth.accessToken).exp);if(!(exp>0&&exp*1000<=Date.now()))error.cpAuthNoticeSuppressed=true;}
    catch(_){error.cpAuthNoticeSuppressed=true;}
   }
   cpAuthNoticeRemember({provider:args[0],code:error.code},error,owner);
  }
  throw error;
 }
};
// Record the final API outcome before a speculative caller can discard it.
// The native API completes its refresh/retry branch before this catch runs.
const cpAuthNoticeGuangyaApi=cpNPGuangyaApi;

cpNPGuangyaApi=async function(...args){
 const owner=cpResourceOwner;
 const session=baiduSha1(cpNewPanAuthValue('guangya'));
 const evidence=cpAuthNoticeRoot(owner)?.authNoticeEvidence?.get('guangya');
 try{
  const result=await cpAuthNoticeGuangyaApi(...args);
  if(args[2])cpAuthNoticeRecovered('guangya',owner,session,evidence);
  return result;
 }
 catch(error){
  if(error&&!error.cpAuthNoticeSession)error.cpAuthNoticeSession=session;
  cpAuthNoticeRemember({provider:'guangya',code:error?.code},error,owner);
  throw error;
 }
};





function cpAuthNoticeRows(owner,params){
 if(!owner?.authNoticeProviders?.size)return [];
 cpResourceIdentity(owner);
 const accounts=cpAccounts();
 const category=typeof cpResourceCategory==='function'?cpResourceCategory():'';
 const resolution=({"8k":"4320p","4k":"2160p","1080p":"1080p"})[category]||null;
 return Object.entries(CP_AUTH_NOTICE_DRIVES).filter(([provider,drive])=>
  owner.authNoticeProviders.has(provider)&&cpDriveEnabled(provider)&&accounts[drive.index]&&(!owner.authNoticeSessions?.has(provider)||owner.authNoticeSessions.get(provider)===baiduSha1(cpNewPanAuthValue(provider)))
 ).map(([provider,drive])=>({
  id:WidgetMetadata.id+'.auth-invalid.'+provider,
  name:'⚠ '+drive.label+' · 登录失效',
  description:[drive.label+'登录失效，请更新对应网盘的登录配置后重新加载。',resolution].filter(Boolean).join(' · '),
  type:params.type==='movie'?'movie':'tv',
  resolution,
  url:CP_AUTH_NOTICE_URL.replace('/index.m3u8','/'+provider+'.m3u8')
 }));
}
function cpAuthNoticeResult(rows,owner,params){
 if(!Array.isArray(rows))return rows;
 const notices=cpAuthNoticeRows(owner,params);
 return notices.length?rows.concat(notices):rows;
}
function cpAuthNoticeFailure(error,owner,params){
 if(['ABORTED','ACCOUNT_CHANGED'].includes(error?.code))throw error;
 const notices=cpAuthNoticeRows(owner,params);
 if(notices.length)return notices;
 throw error;
}

// Receipts identify remote writes. The journal lets a later playback recover one
// even if it opens a different episode after a timeout or a host restart.
const cpTransferJournalNamespace='catpaw.transfer-cleanup.v1';
function cpTransferJournalSet(key,value){
 const cache=Widget.sharedCache;
 if(!cache)return;
 if(value==null&&typeof cache.remove==='function')cache.remove(cpTransferJournalNamespace,key);
 else{
  const raw=JSON.stringify(value);
  if(cache.set(cpTransferJournalNamespace,key,raw)===false||cache.get(cpTransferJournalNamespace,key)!==raw)throw cpError('TRANSFER_UNCERTAIN');
 }
}
function cpTransferJournalGet(key){
 try{return JSON.parse(Widget.sharedCache?.get(cpTransferJournalNamespace,key)||'null');}catch(_){return null;}
}
function cpTransferJournalKeys(){
 if(typeof Widget.sharedCache?.keys!=='function')return [];
 try{const keys=Widget.sharedCache.keys(cpTransferJournalNamespace);return Array.isArray(keys)?keys:null;}catch(_){return null;}
}
function cpTransferUsing(provider,key,video,profile,caller){
 const owner=cpTransferCleanupOwner(caller);
 if(!owner||typeof Widget.sharedCache?.keys!=='function')return;
 const entries=owner.transferUses||(owner.transferUses=new Map());
 if(entries.has(key))return;
 const prior=cpTransferJournalGet(key);
 const entry={...prior,provider,sourceFid:String(video.fid),account:cpPlaybackIdentity(provider),
  fileName:video.file_name,size:Number(video.size)||0,after:owner.deadline+5000};
 const lease='using:'+key+':'+cpTransferOwner;
 // Each Rex invocation that borrows the same file protects its own signing.
 // A VM that dies while signing stops blocking cleanup after its deadline.
 const token=cpTransferOwner+':'+Math.random();
 cpTransferJournalSet(lease,{token,until:entry.after});
 cpTransferJournalSet(key,entry);
 const use={lease,token,entry,profile};
 entries.set(key,use);
 // A competing source can win before this invocation reaches its finalizer.
 // The lease still has an independent expiry while this context is alive.
 if(typeof setTimeout==='function'){
  const recover=async()=>{
   for(let attempt=0;attempt<3;attempt++){
    const record=cpTransferJournalGet(key);
    if(!record||record.account!==entry.account||cpTransferBusy(key))return;
    try{await cpResumeAbandonedTransfers(profile,key);}catch(_){}
    if(!cpTransferJournalGet(key)||attempt===2)return;
    await new Promise(resolve=>setTimeout(resolve,1000));
   }
  };
  use.timer=setTimeout(()=>{recover().catch(()=>{});},Math.max(1,entry.after-Date.now()+100));
  use.timer?.unref?.();
 }
}
function cpTransferBusy(key){
 const prefix='using:'+key+':';
 const keys=cpTransferJournalKeys();
 return !keys||keys.some(k=>k.startsWith(prefix)&&cpTransferJournalGet(k)?.until>Date.now());
}
function cpReleaseTransferUses(owner){
 for(const [key,{lease,token}] of owner?.transferUses||[]){
  if(cpTransferJournalGet(lease)?.token===token)cpTransferJournalSet(lease,null);
 }
}
function cpStopTransferTimers(owner){
 for(const [key,use] of owner?.transferUses||[]){
  if(use.timer!==undefined&&!cpTransferJournalGet(key)&&typeof clearTimeout==='function')clearTimeout(use.timer);
 }
}
function cpTransferJournalDone(key){
 const r=cpRead(key);
 return (!r||r.state==='failed'&&!r.fid&&!r.value)&&!cpRead(cpRetiredTransferKey(key))&&!cpRead(key+':pending-purge');
}
// Once permanent deletion is acknowledged, the remaining proof belongs to the
// specific folder, not to the playback key (which another episode may reuse).
const cpDeferredPurgeChecks=new Set();
function cpDeferTransferVerification(key,entry,profile,id=entry.folder){
 try{
  if(!key.startsWith('transfer:')||!id||!cpTransferJournalKeys()?.includes(key)||cpTransferBusy(key))return false;
  const saved=cpTransferJournalGet(key);
  if(!saved||saved.provider!==entry.provider||saved.sourceFid!==entry.sourceFid||
     saved.account!==entry.account||saved.account!==cpPlaybackIdentity(saved.provider))return false;
  let proof;
  if(saved.provider==='quark'){
   if(!entry.folderPurgeConfirmed||!entry.folderPurge||saved.folderPurge!==entry.folderPurge||
      saved.folder!==id||saved.root!==entry.root||saved.folderName!==entry.folderName||saved.quarkTreeCopy!==entry.quarkTreeCopy||
      JSON.stringify(saved.quarkFilePurge)!==JSON.stringify(entry.quarkFilePurge))return false;
   proof={...saved,folderPurgeConfirmed:true};
  }else if(saved.provider==='guangya'){
   const folder=saved.guangyaFolders?.[id];
   if(!folder?.attempt||entry.guangyaFolders?.[id]?.attempt!==folder.attempt||folder.stage!=='purging'||!folder.taskId)return false;
   proof={provider:saved.provider,account:saved.account,sourceFid:saved.sourceFid,guangyaFolders:{[id]:folder}};
  }else return false;
  const folder=proof.guangyaFolders?.[id];
  const target='verify:'+baiduSha1(JSON.stringify([key,proof.provider,proof.account,id,
   folder?.attempt||proof.folderName,folder?.taskId||proof.folderPurge,folder?.filePurge||proof.quarkFilePurge||proof.quarkTreeCopy]));
  if(!cpTransferJournalGet(target))cpTransferJournalSet(target,{...proof,after:0});
  const archived=cpTransferJournalGet(target);
  if(!archived||!cpTransferJournalKeys()?.includes(target)||archived.provider!==proof.provider||
     archived.account!==proof.account||archived.sourceFid!==proof.sourceFid)return false;
  if(folder){
   if(JSON.stringify(archived.guangyaFolders?.[id])!==JSON.stringify(folder))return false;
  }else if(archived.root!==proof.root||archived.folder!==id||archived.folderName!==proof.folderName||
    archived.folderPurge!==proof.folderPurge||!archived.folderPurgeConfirmed||archived.quarkTreeCopy!==proof.quarkTreeCopy||
    JSON.stringify(archived.quarkFilePurge)!==JSON.stringify(proof.quarkFilePurge))return false;
  cpSchedulePurgeVerification(target,profile);
  return true;
 }catch(_){return false;}
}
function cpSchedulePurgeVerification(key,profile){
 const entry=cpTransferJournalGet(key);
 if(!entry||entry.after>Date.now()||cpDeferredPurgeChecks.has(key)||!cpDriveEnabled(entry.provider)||
    entry.account!==cpPlaybackIdentity(entry.provider))return;
 cpDeferredPurgeChecks.add(key);
 Promise.resolve().then(async()=>{
  if(JSON.stringify(cpTransferJournalGet(key))!==JSON.stringify(entry))return;
  const verifier=cpTransferOwner+':'+Math.random();
  const claim={...entry,verifier,after:Date.now()+30000};
  cpTransferJournalSet(key,claim);
  const done=entry.provider==='quark'?await cpFinishQuarkFolder(key,claim,profile):
   await cpFinishGuangyaFolder(key,claim,profile);
  if(done&&cpTransferJournalGet(key)?.verifier===verifier)cpTransferJournalSet(key,null);
 }).catch(()=>{}).finally(()=>cpDeferredPurgeChecks.delete(key));
}
async function cpTransferTaskRead(entry,profile,path,body){
 const owner=cpPlaybackOwner({profile,signal:null},Date.now()+2500);
 try{
  const quark=entry.provider==='quark';
  const headers=quark?quarkHeaders():{...cpNPGuangyaHeaders(cpNPReadAuth('guangya')),'Content-Type':'application/json'};
  const url=(quark?'https://drive-h.quark.cn':'https://api.guangyapan.com')+path;
  const res=await cpResourceAwait(owner,cpResourceRequest(quark?'get':'post',url,body?JSON.stringify(body):null,{headers},undefined,owner));
  const data=typeof res.data==='string'?JSON.parse(res.data):res.data;
  if(!data||Number(res.status??res.statusCode??200)>=400||![0,200].includes(Number(data.code??data.error_code??0))||data.error||
     entry.account!==cpPlaybackIdentity(entry.provider))throw cpError('UPSTREAM_ERROR');
  return data;
 }finally{owner.closed=true;if(owner.timer!==undefined)clearTimeout(owner.timer);}
}
async function cpRecoverTransferTask(key,entry,profile,receipt){
 const quark=entry.provider==='quark';
 let fid;
 if(quark){
  const data=await cpTransferTaskRead(entry,profile,'/1/clouddrive/task?pr=ucpro&fr=pc&task_id='+encodeURIComponent(receipt.taskId)+'&retry_index=0');
  if(!cpQuarkTaskFailed(data))fid=cpSavedFid(data);
 }else{
  const data=await cpTransferTaskRead(entry,profile,'/userres/v1/get_task_status',{taskId:receipt.taskId});
  const task=data.data;
  if(Number(task?.status)!==2||Number(task.detail?.code??0)!==0)return;
  const detail=task.detail||{};
  if([detail.parentId,task.parentId].some(parent=>parent!=null&&String(parent)!==receipt.parent))return;
  const refs=[detail,task].filter(row=>['savedFileId','targetFileId','fileId','file_id','savedFileIds','fileIds'].some(k=>row[k]!=null));
  const ids=refs.map(cpNPConfirmedSavedId);
  if(ids.some(id=>!id)||new Set(ids).size>1)return;
  fid=ids[0]||receipt.copyId;
  if(!fid&&receipt.emptyRestoreDirectory&&receipt.restoreAttempt&&receipt.restoreDirectory===cpNPMd5('guangya-restore:'+receipt.restoreAttempt)&&
     String(detail.parentId)===receipt.parent&&entry.size>0){
   const files=await cpTransferTaskRead(entry,profile,'/userres/v1/file/get_file_list',{parentId:receipt.parent,pageSize:200,orderBy:3,sortType:1,fileTypes:[]});
   const rows=files.data?.list;
   if(rows?.length===1&&Number(files.data.total??1)===1&&Number(rows[0].resType)===1&&rows[0].fileName===entry.fileName&&
      Number(rows[0].fileSize)===entry.size&&(rows[0].parentId==null||String(rows[0].parentId)===receipt.parent))fid=rows[0].fileId;
  }
 }
 if(fid&&String(fid)!==entry.sourceFid&&String(fid)!==receipt.parent&&JSON.stringify(cpRead(key))===JSON.stringify(receipt))
  cpWrite(key,{state:'succeeded',parent:receipt.parent,[quark?'fid':'value']:String(fid)});
}
function cpInterruptedFolderMove(entry){
 if(entry.provider==='quark')return entry.quarkFolderMoving&&!entry.folderPurge;
 return entry.provider==='guangya'&&Object.values(entry.guangyaFolders||{}).some(f=>f.stage==='moving'||f.stage==='purging'&&!f.taskId);
}
async function cpResumeAbandonedTransfers(profile,currentKey,foreground=false){
 if(!profile||profile!==baiduSha1(JSON.stringify(cpAccounts())))return;
 const now=Date.now();
 // Admit older receipts while the drive is responding promptly; never let a
 // long backlog start more network work past this sweep's time budget.
 const sweepDeadline=now+2500;
 const keys=currentKey?[currentKey]:cpTransferJournalKeys()||[];
 if(!currentKey){
  const checks=keys.filter(key=>key.startsWith('verify:')).map(key=>[key,cpTransferJournalGet(key)?.after])
   .filter(([,after])=>after<=now).sort((a,b)=>a[1]-b[1]);
  for(const [key] of checks){if(cpDeferredPurgeChecks.size>=2)break;cpSchedulePurgeVerification(key,profile);}
 }
 const pending=keys.filter(key=>key.startsWith('transfer:'))
  .map(key=>[key,cpTransferJournalGet(key)]).filter(([,entry])=>entry&&(currentKey||entry.after<=now))
  .sort((a,b)=>a[1].after-b[1].after);
 async function resume(key,entry){
  if(!entry||JSON.stringify(cpTransferJournalGet(key))!==JSON.stringify(entry)||!['quark','guangya'].includes(entry.provider)||!cpDriveEnabled(entry.provider)||
     entry.account!==cpPlaybackIdentity(entry.provider)||cpTransferBusy(key))return;
  if(cpTransferJournalDone(key)&&!entry.folderName&&!entry.guangyaFolders){cpTransferJournalSet(key,null);return;}
  // Keep one slow drive or a temporarily unavailable record from starving other jobs.
  cpTransferJournalSet(key,{...entry,after:now+(cpInterruptedFolderMove(entry)?5000:30000)});
  try{
   if(entry.provider==='quark'&&!entry.quarkTreeCopy){
    const receipt=cpRead(key);
    if(receipt?.state==='succeeded'&&cpQuarkArmFolderCleanup(key,entry.folder,receipt.fid,entry.sourceFid))
     entry.quarkTreeCopy=receipt.fid;
   }
   if(entry.provider==='quark'&&entry.quarkTreeCopy){
    const r=cpRead(key);
    if(r&&!(r.state==='succeeded'&&r.fid===entry.quarkTreeCopy&&r.parent===entry.folder)&&
       !(r.state==='failed'&&!r.fid&&!r.value))return;
    // The old copy may no longer be borrowed once directory cleanup starts.
    if(!r||r.state==='succeeded')cpWrite(key,{state:'failed',cleanup:true});
    if(await cpFinishQuarkFolder(key,entry,profile,foreground)){
     if(!cpTransferBusy(key))cpTransferJournalSet(key,null);
     return;
    }
    if(cpTransferJournalGet(key)?.quarkTreeCopy)return;
    // An unexpected child or an independently moved copy needs exact-file cleanup.
   }
   const receipt=cpRead(key);
   if(entry.provider==='quark'&&entry.folderName&&!entry.submitted&&receipt?.state==='preparing'&&
      Number.isFinite(receipt.until)&&receipt.until<=now){
    // This VM stopped after allocating a folder and before arming its save.
    cpWrite(key,{state:'failed'});
   }
   if(receipt?.state==='known'&&receipt.taskId&&receipt.parent)await cpRecoverTransferTask(key,entry,profile,receipt);
   if(entry.provider==='guangya'&&(!receipt||receipt.state==='uncertain'&&!receipt.cleanup))await cpRecoverGuangyaOrphan(key,entry,profile,receipt);
   if(entry.provider==='quark'&&(!receipt||receipt.state==='uncertain'&&!receipt.cleanup))await cpQuarkAttemptCopy(key,entry,profile,receipt);
   for(const target of [key,cpRetiredTransferKey(key),key+':pending-purge']){
    let r=cpRead(target);
    if(!r?.parent||cpTransferBusy(key))continue;
    const quark=entry.provider==='quark',id=quark?r.fid:r.value;
    if(!id)continue;
    const clean=recover=>quark?cpQuarkCleanDirectCopy(target,id,entry.sourceFid,profile,recover,null,target!==key):
     cpNPDirectCleanup('guangya',target,id,entry.sourceFid,profile,null,recover,Date.now()+4000,target!==key);
    if(r.cleanup){await clean(true);r=cpRead(target);}
    if(r?.state==='succeeded'&&!cpTransferBusy(key))await clean(false);
   }
   if(cpTransferJournalDone(key)){
    const finished=entry.provider==='guangya'?await cpFinishGuangyaFolder(key,entry,profile,foreground):await cpFinishQuarkFolder(key,entry,profile,foreground);
    if(finished&&!cpTransferBusy(key))cpTransferJournalSet(key,null);
   }
  }catch(_){/* Retain the receipt for the next invocation under this account. */}
 }
 // A cancelled episode can leave one drive waiting for a second HTTP write.
 // Admit one such job per drive concurrently before older maintenance uses up the sweep.
 const admitted=new Set();
 if(!currentKey){
  const drives=new Set(),jobs=[];
  for(const [key,entry] of pending){
   if(drives.has(entry.provider)||!cpInterruptedFolderMove(entry)||!cpDriveEnabled(entry.provider)||
      entry.account!==cpPlaybackIdentity(entry.provider)||cpTransferBusy(key))continue;
   drives.add(entry.provider);admitted.add(key);jobs.push(resume(key,entry));
  }
  await Promise.all(jobs);
 }
 for(const [key,entry] of pending){
  if(!currentKey&&Date.now()>=sweepDeadline)break;
  if(!admitted.has(key))await resume(key,entry);
 }
}

// Isolate new Quark writes under a freshly allocated directory. If the save
// reaches the service but its response is lost, the destination is still known.
async function cpQuarkAttemptRequest(entry,profile,path,body,guard){
 const owner=cpPlaybackOwner({profile,signal:null},Date.now()+4500);
 try{
  const opts={headers:{...quarkHeaders(),...(body?{'Content-Type':'application/json'}:{})}};
  const result=await cpResourceAwait(owner,cpResourceRequest(body?'post':'get',
   'https://drive-pc.quark.cn/1/clouddrive/'+path,body?JSON.stringify(body):null,opts,
   ()=>{if(entry.account!==cpPlaybackIdentity('quark'))throw cpError('ACCOUNT_CHANGED');guard?.();},owner));
  if(entry.account!==cpPlaybackIdentity('quark'))throw cpError('ACCOUNT_CHANGED');
  const json=typeof result.data==='string'?JSON.parse(result.data):result.data;
  if(Number(result.status??result.statusCode??200)>=400||Number(json?.status)!==200||Number(json?.code)!==0)throw cpError('UPSTREAM_ERROR');
  return json;
 }finally{owner.closed=true;if(owner.timer!==undefined)clearTimeout(owner.timer);}
}
const cpAttemptQuery='?pr=ucpro&fr=pc&uc_param_str=';
async function cpQuarkAttemptRows(entry,profile,parent,recycle=false){
 const path=recycle?'file/recycle/list':'file/sort',items=[],seen=new Set();
 let expected;
 for(let page=1;page<=50;page++){
  const params=cpAttemptQuery+'&_fetch_total=1&_page='+page+'&_size=100'+(recycle?'':'&pdir_fid='+encodeURIComponent(parent)+'&_fetch_sub_dirs=1');
  const result=await cpQuarkAttemptRequest(entry,profile,path+params);
  const rows=result.data?.list;
  if(!Array.isArray(rows))throw cpError('UPSTREAM_ERROR');
  for(const row of rows){
   const id=recycle?row?.record_id||row?.fid:row?.fid;
   if(!id||seen.has(id))throw cpError('TRANSFER_UNCERTAIN');
   seen.add(id);items.push(row);
  }
  const total=result.data.total??result.metadata?._total??result.metadata?.detail_meta?._total;
  if(total!=null){
   const count=Number(total);
   if(!Number.isSafeInteger(count)||count<items.length||expected!=null&&expected!==count)throw cpError('TRANSFER_UNCERTAIN');
   expected=count;
  }
  if(expected==null?rows.length<100:items.length===expected)return items;
  if(!rows.length)break;
 }
 throw cpError('TRANSFER_UNCERTAIN');
}
function cpQuarkModuleFolder(name){return /^transfer-[a-z0-9-]{1,48}-[a-f0-9]{40}$/.test(name);}
async function cpQuarkAttemptCopy(key,entry,profile,receipt){
 if(!entry.folder||!entry.fileName||!entry.submitted)return;
 if(!receipt){
  if(!entry.root||(!/^transfer-[a-f0-9]{40}$/.test(entry.folderName)&&!cpQuarkModuleFolder(entry.folderName))||!Number.isSafeInteger(entry.size)||entry.size<=0)return;
  const root=await cpQuarkAttemptRows(entry,profile,entry.root);
  if(!root.some(row=>String(row.fid)===entry.folder&&String(row.pdir_fid)===entry.root&&
     (row.dir===true||row.dir===1)&&row.file_name===entry.folderName))return;
 }
 const rows=await cpQuarkAttemptRows(entry,profile,entry.folder);
 const [file]=rows;
 const stillOwned=()=>cpTransferJournalGet(key)?.folder===entry.folder&&entry.account===cpPlaybackIdentity('quark')&&
  !cpTransferBusy(key)&&JSON.stringify(cpRead(key))===JSON.stringify(receipt);
 if(!rows.length&&receipt?.state==='uncertain'&&!receipt.cleanup&&!receipt.taskId&&!receipt.fid&&
    cpQuarkModuleFolder(entry.folderName)&&entry.root&&stillOwned()){
  // A timed-out save can leave only our directory. Its finalizer rechecks the
  // parent and every child before moving it, including a late-arriving copy.
  cpWrite(key,{state:'failed',cleanup:true,emptySubmission:entry.folder});
  return;
 }
 if(rows.length===1&&String(file.pdir_fid)===entry.folder&&(file.dir===false||file.dir===0)&&
    file.file_name===entry.fileName&&(!entry.size||Number(file.size)===entry.size)&&file.fid&&String(file.fid)!==entry.sourceFid&&
    stillOwned())
  cpWrite(key,{state:'succeeded',fid:String(file.fid),parent:entry.folder});
}
async function cpFinishQuarkFolder(key,entry,profile,foreground=false){
 if(!entry.folderName||entry.provider!=='quark')return true;
 const file=entry.quarkFilePurge,tree=entry.quarkTreeCopy;
 const closingEmpty=!!entry.folder&&cpRead(key)?.emptySubmission===entry.folder;
 const guard=()=>{
  const current=cpTransferJournalGet(key);
  if(current?.folderName!==entry.folderName||current.root!==entry.root||current.folder!==entry.folder||
     current.quarkTreeCopy!==tree||current.quarkFolderMoving!==entry.quarkFolderMoving||current.quarkMoveAfter!==entry.quarkMoveAfter||
     current.account!==entry.account||current.verifier!==entry.verifier||current.folderPurge!==entry.folderPurge||
     JSON.stringify(current.quarkFilePurge)!==JSON.stringify(file)||
     closingEmpty&&cpRead(key)?.emptySubmission!==entry.folder||
     entry.account!==cpPlaybackIdentity('quark')||cpTransferBusy(key))throw cpError('TRANSFER_UNCERTAIN');
 };
 const root=()=>cpQuarkAttemptRows(entry,profile,entry.root);
 const bin=()=>cpQuarkAttemptRows(entry,profile,null,true);
 const matchesFolder=r=>String(r.fid)===entry.folder;
 const matchesPurge=r=>matchesFolder(r)||String(r.record_id)===String(entry.folderPurge);
 const validRecord=r=>matchesFolder(r)&&(r.file_type===0||r.file_type==='0')&&String(r.pdir_fid)===entry.root&&
  (!cpQuarkModuleFolder(entry.folderName)||r.file_name==null||r.file_name===entry.folderName)&&
  typeof r.record_id==='string'&&!!r.record_id&&r.record_id!==file?.recordId;
 function ownedRecords(rows){
  if(!rows.length||!rows.every(validRecord))return false;
  if(rows.length===1&&(!entry.folderPurge||rows[0].record_id===entry.folderPurge))return true;
  // Quark can create separate recycle records for the same directory. Only a
  // recorded move of this unique attempt authorizes additional record IDs.
  return entry.quarkFolderMoving&&cpQuarkModuleFolder(entry.folderName)&&rows.every(r=>r.file_name===entry.folderName);
 }
 const validFolder=id=>typeof id==='string'&&id&&!['0','null','undefined',entry.root,entry.sourceFid].includes(id);
 guard();
 if(!entry.root||entry.folder&&!validFolder(entry.folder))return false;
 if(tree&&(!cpQuarkModuleFolder(entry.folderName)||!validFolder(tree)||tree===entry.folder||!entry.submitted||file))return false;
 if(file&&(!validFolder(file.fid)||file.fid===entry.folder||file.parent!==entry.folder||typeof file.recordId!=='string'||
    !file.recordId||file.recordId===entry.folderPurge))return false;
 const matchesFile=r=>String(r.fid)===file.fid||r.record_id===file.recordId;
 async function retryFile(trash){
  if(!file&&!tree)return false;
  const rows=trash.filter(file?matchesFile:r=>String(r.fid)===tree),r=rows[0];
  if(rows.length!==1||String(r.fid)!==(file?.fid||tree)||String(r.pdir_fid)!==entry.folder||
     typeof r.record_id!=='string'||!r.record_id||r.record_id===entry.folderPurge||
     file&&r.record_id!==file.recordId||!(r.file_type===1||r.file_type==='1'))return false;
  guard();
  await cpQuarkAttemptRequest(entry,profile,'file/recycle/remove'+cpAttemptQuery,{select_mode:2,record_list:[r.record_id]},guard);
  return true;
 }
 async function locations(retry=false){
  let [parent,trash]=await Promise.all([root(),bin()]);
  guard();
  // The original directory was checked empty immediately before moving it.
  // An absent directory and both absent recycle records complete its file proof.
  const inRoot=r=>matchesFolder(r)||file&&String(r.fid)===file.fid||tree&&String(r.fid)===tree;
  if(retry&&!parent.some(inRoot)&&await retryFile(trash)){
   [parent,trash]=await Promise.all([root(),bin()]);
   guard();
  }
  return {live:parent.some(inRoot),records:trash.filter(matchesPurge),fileAbsent:(!file||!trash.some(matchesFile))&&(!tree||!trash.some(r=>String(r.fid)===tree))};
 }
 let trashRecords;
 if(entry.folderPurge||entry.quarkFolderMoving){
  // After a move, the recycle record is sufficient. Listing children under a
  // deleted directory can stall until the next episode has already returned.
  if(entry.folderPurge&&(file&&!entry.quarkEmptyBeforeMove||tree&&!entry.quarkFolderMoving))return false;
  const {live,records,fileAbsent}=await locations(!!entry.folderPurge);
  if(!live){
   if(!records.length)return !!entry.folderPurge&&fileAbsent;
   trashRecords=records;
  }else if(entry.folderPurge||records.length||entry.quarkMoveAfter>Date.now())return false;
 }
 if(!trashRecords){
  // Check the exact directory and every child before a recursive move.
  const checkChildren=(foreground||tree)&&!!entry.folder;
  const [parent,children]=await Promise.all([root(),checkChildren?cpQuarkAttemptRows(entry,profile,entry.folder).catch(()=>null):null]);
  guard();
  if(!entry.folder){
   const matches=parent.filter(row=>row.file_name===entry.folderName&&String(row.pdir_fid)===entry.root&&(row.dir===true||row.dir===1));
   if(matches.length!==1||!validFolder(String(matches[0].fid)))return false;
   entry.folder=String(matches[0].fid);cpTransferJournalSet(key,entry);
  }
  const folder=parent.find(matchesFolder);
  if(file&&parent.some(r=>String(r.fid)===file.fid))return false;
  if(!folder&&cpQuarkModuleFolder(entry.folderName)&&!entry.quarkFolderMoving)return false;
  if(!folder&&file&&!entry.quarkEmptyBeforeMove){
   await retryFile(await bin());
   return false;
  }
  if(folder){
   if(!(folder.dir===true||folder.dir===1)||folder.file_name!==entry.folderName||String(folder.pdir_fid)!==entry.root)return false;
   let contents=checkChildren?children:await cpQuarkAttemptRows(entry,profile,entry.folder);
   if(!contents)return false;
   if(tree){
    if(!contents.length&&foreground&&typeof setTimeout==='function'){
     await new Promise(resolve=>setTimeout(resolve,150));
     contents=await cpQuarkAttemptRows(entry,profile,entry.folder);
     guard();
    }
    const child=contents[0];
    // Read all children before a recursive move. Any mismatch restores the
    // ordinary single-file receipt, which can never move a nonempty directory.
    if(contents.length!==1||child.fid!==tree||String(child.pdir_fid)!==entry.folder||!(child.dir===false||child.dir===0)){
     guard();
     cpWrite(key,{state:'succeeded',fid:tree,parent:entry.folder});
     delete entry.quarkTreeCopy;delete entry.quarkFolderMoving;delete entry.quarkMoveAfter;
     cpTransferJournalSet(key,entry);
     return false;
    }
   }else if(contents.length){
    const receipt=cpRead(key);
    if(!file&&receipt?.emptySubmission===entry.folder)
     await cpQuarkAttemptCopy(key,entry,profile,receipt);
    // A foreign child prevents moving the directory, but cannot strand a
    // separately acknowledged file purge in the recycle bin.
    if(file&&entry.quarkEmptyBeforeMove){delete entry.quarkEmptyBeforeMove;cpTransferJournalSet(key,entry);}
    if(file&&!contents.some(r=>String(r.fid)===file.fid))await retryFile(await bin());
    return false;
   }
   guard();
   if(file)entry.quarkEmptyBeforeMove=true;
   if(cpQuarkModuleFolder(entry.folderName)){
    entry.quarkFolderMoving=true;
    // Another Rex invocation may still see the directory while this write is in flight.
    entry.quarkMoveAfter=Date.now()+5000;entry.after=0;
   }
   if(file||entry.quarkFolderMoving)cpTransferJournalSet(key,entry);
   await cpQuarkAttemptRequest(entry,profile,'file/delete'+cpAttemptQuery,{action_type:2,filelist:[entry.folder],exclude_fids:[]},guard);
  }
  for(let poll=0;poll<8;poll++){
   guard();
   const trash=await bin(),records=trash.filter(matchesFolder);
   if(records.length){
    trashRecords=records;
    break;
   }
   if(!folder)break;
   if(poll<7&&typeof setTimeout==='function')await new Promise(resolve=>setTimeout(resolve,250));
  }
 }
 if(!trashRecords||!ownedRecords(trashRecords))return false;
 guard();
 entry.folderPurge=entry.folderPurge||trashRecords[0].record_id;cpTransferJournalSet(key,entry);
 await cpQuarkAttemptRequest(entry,profile,'file/recycle/remove'+cpAttemptQuery,{select_mode:2,record_list:trashRecords.map(r=>r.record_id)},guard);
 guard();
 entry.folderPurgeConfirmed=true;
 if(foreground&&cpDeferTransferVerification(key,entry,profile))return true;
 for(let poll=0;poll<5;poll++){
  const {live,records,fileAbsent}=await locations(poll===0);
  if(!live&&!records.length&&fileAbsent)return true;
  if(poll<4&&typeof setTimeout==='function')await new Promise(resolve=>setTimeout(resolve,200));
 }
 return false;
}
const cpQuarkAttemptJson=httpJson;
httpJson=async function(method,url,data,...rest){
 if(method==='POST'&&/^https:\/\/drive-h\.quark\.cn\/1\/clouddrive\/share\/sharepage\/save\?/.test(url)){
  const key=cpTransferKey({shareId:data.pwd_id,fid:data.fid_list[0]});
  const owner=cpTransferCleanupOwner(cpResourceOwner),use=owner?.transferUses?.get(key);
  if(use){
   // Finish an earlier directory before replacing its only durable reference.
   const entry=use.entry;
   if(entry.folderName)throw cpError('TRANSFER_UNCERTAIN');
   const root=String(data.to_pdir_fid);
   const moduleId=String(WidgetMetadata.id).replace(/^catpaw\.(?:beta\.)?|^forward\.(?:beta\.)?/,'').replace(/\.rex$/,'').replace(/[^a-z0-9-]/g,'-').slice(0,48);
   const name='transfer-'+moduleId+'-'+baiduSha1(cpTransferOwner+':'+Math.random()+':'+Date.now());
   const phase=cpRead(key);
   if(phase?.state!=='preparing'||!cpOwnedTransfers.has(key))return cpQuarkAttemptJson.call(this,method,url,data,...rest);
   Object.assign(entry,{root,folderName:name});
   cpTransferJournalSet(key,entry);
   const response=await cpQuarkAttemptJson('POST','https://drive-pc.quark.cn/1/clouddrive/file'+cpAttemptQuery,
    {pdir_fid:root,file_name:name,dir_path:'',dir_init_lock:false},...rest);
   const folder=String(response?.data?.fid||'');
   if(!folder||folder==='0'||folder===root||Number(response.code)!==0||Number(response.status)!==200)throw cpError('TRANSFER_UNCERTAIN');
   Object.assign(entry,{root,folder,folderName:name});
   cpTransferJournalSet(key,entry);
   cpResourceCheck(cpResourceOwner);
   entry.submitted=true;cpTransferJournalSet(key,entry);
   use.allocatedQuarkFolder=folder;
   data={...data,to_pdir_fid:folder};
  }
 }
 return cpQuarkAttemptJson.call(this,method,url,data,...rest);
};

// A server-confirmed save result belongs to this account even if the player
// cancelled before the native HTTP promise settled. Preserve only the receipt.
const cpTransferRequestNative=cpResourceRequest;
cpResourceRequest=function(method,url,data,options,beforeDispatch,owner=cpResourceOwner){
 // Polling and readback can overlap. Admit one destructive request per
 // provider/account at a time and recheck its owner at actual dispatch.
 if(method==='post'&&(/^https:\/\/drive-pc\.quark\.cn\/1\/clouddrive\/file\/(?:delete|recycle\/remove)\?/.test(url)||
    url==='https://api.guangyapan.com/userres/v1/file/delete_file')){
  const provider=url.includes('guangyapan.com')?'guangya':'quark';
  return cpNPSerial('purge:'+provider+':'+cpPlaybackIdentity(provider),()=>cpTransferRequestNative(method,url,data,options,beforeDispatch,owner));
 }
 const task=cpTransferRequestNative(method,url,data,options,beforeDispatch,owner);
 if(method!=='post'||!/^https:\/\/drive-h\.quark\.cn\/1\/clouddrive\/share\/sharepage\/save\?/.test(url))return task;
 let body;
 try{body=typeof data==='string'?JSON.parse(data):data;}catch(_){return task;}
 const uses=cpTransferCleanupOwner(owner)?.transferUses;
 if(!uses)return task;
 const key=cpTransferKey({shareId:body.pwd_id,fid:body.fid_list[0]}),folder=String(body.to_pdir_fid);
 const use=uses.get(key);
 if(!use||use.entry.folder!==folder)return task;
 const capture=response=>{
  const entry=cpTransferJournalGet(key),receipt=cpRead(key);
  if(entry?.folder!==folder||entry.account!==cpPlaybackIdentity('quark'))return;
  if(!(receipt?.state==='uncertain'&&!receipt.cleanup)&&
     !(receipt?.emptySubmission===folder&&!entry.quarkFolderMoving))return;
  let json=response?.data;
  if(typeof json==='string')try{json=JSON.parse(json);}catch(_){return;}
  if(!json)return;
  if(Number(json.code)===41017){
   // The service refuses transfers from the account's own share.
   cpWrite(key,{state:'failed'});return;
  }
  if(Number(response.status??response.statusCode??200)>=400||Number(json.status)!==200||Number(json.code)!==0)return;
  const fid=cpSavedFid(json),taskId=json.data?.task_id;
  if(fid)cpWrite(key,{state:'succeeded',fid,parent:folder});
  else if(taskId)cpWrite(key,{state:'known',taskId:String(taskId),parent:folder});
 };
 return Promise.resolve(task).then(response=>{capture(response);return response;},error=>{capture(error?.response||error);throw error;});
};

function cpQuarkRecordSavedTask(url,fid){
 const taskId=decodeURIComponent((/[?&]task_id=([^&#]*)/.exec(url)||[])[1]||'');
 for(const key of cpOwnedTransfers){
  const receipt=cpRead(key);
  if(receipt?.state==='known'&&receipt.taskId===taskId){
   cpWrite(key,{state:'succeeded',fid,parent:receipt.parent});
  }
 }
}

function cpQuarkTransferConfirmed(key,fid,taskId){
 const receipt=cpRead(key);
 if(receipt?.state==='succeeded'&&receipt.fid===String(fid))return true;
 const ownsTask=taskId&&receipt?.state==='known'&&receipt.taskId===taskId;
 const ownsSave=!taskId&&(receipt?.state==='preparing'&&receipt.owner===cpTransferOwner||
   receipt?.state==='uncertain'&&!receipt.cleanup&&receipt.owner?.startsWith(cpTransferOwner+':'));
 if(!ownsTask&&!ownsSave)throw cpError('TRANSFER_UNCERTAIN');
 return false;
}

async function cpQuarkTransferAfterCleanup(key,video,profile){
 for(let attempt=0;attempt<=15;attempt++){
  cpCheck(profile);
  const receipt=cpRead(key);
  if(!receipt?.cleanup||!receipt.fid)return receipt;
  if(receipt.state==='failed'||receipt.until<=Date.now()){
   await cpQuarkCleanDirectCopy(key,receipt.fid,video.fid,profile,true);
   const next=cpRead(key);
   if(next?.cleanup&&next.fid)throw cpError('TRANSFER_UNCERTAIN');
   return next;
  }
  if(attempt===15||typeof setTimeout!=='function')break;
  await new Promise(resolve=>setTimeout(resolve,200));
 }
 throw cpError('TRANSFER_UNCERTAIN');
}

function cpTransferCleanupOwner(owner){
 while(owner?.parent||owner?.moduleQuota?.parent)owner=owner.parent||owner.moduleQuota.parent;
 return owner;
}

// The download response can identify the new copy before a directory listing
// reflects the transfer. Keep this evidence local to the invocation that saved it.
function cpQuarkRememberSignedCopy(owner,item,fid){
 if(item.fid!==fid||item.file!==true||item.dir!==false||(item.file_type!==1&&item.file_type!=='1'))return;
 for(const [key,use] of owner?.transferUses||[]){
  if(!use.allocatedQuarkFolder||use.allocatedQuarkFolder!==item.pdir_fid)continue;
  const receipt=cpRead(key);
  if(receipt?.state==='succeeded'&&receipt.fid===fid&&receipt.parent===item.pdir_fid){
   use.signedCopy={fid,parent:item.pdir_fid,at:Date.now()};
   return;
  }
 }
}

// A signer 404 can require a replacement without proving the old copy is gone.
function cpRetiredTransferKey(key){return key+':retired-copy';}

function cpQuarkArmFolderCleanup(key,folder,fid,sourceFid){
 if(!folder||typeof fid!=='string'||!fid)return false;
 const entry=cpTransferJournalGet(key),receipt=cpRead(key);
 if(entry?.provider!=='quark'||entry.folder!==folder||!entry.submitted||entry.sourceFid!==String(sourceFid)||
    entry.account!==cpPlaybackIdentity('quark')||!cpQuarkModuleFolder(entry.folderName)||entry.quarkTreeCopy||
    entry.quarkFolderMoving||entry.quarkFilePurge||entry.folderPurge||receipt?.state!=='succeeded'||receipt.fid!==fid||
    receipt.parent!==folder||[entry.root,folder,entry.sourceFid,'0'].includes(fid)||cpRead(cpRetiredTransferKey(key))||
    cpRead(key+':pending-purge')||cpTransferBusy(key))return false;
 try{cpTransferJournalSet(key,{...entry,quarkTreeCopy:fid});}catch(_){}
 return cpTransferJournalGet(key)?.quarkTreeCopy===fid;
}

function cpQuarkTrackTransferCleanup(key,fid,sourceFid,profile,caller,originalKey){
 const owner=cpTransferCleanupOwner(caller);
 const jobs=owner.quarkCleanupTasks||(owner.quarkCleanupTasks=new Map());
 const identity=JSON.stringify([key,fid]);
 if(!jobs.has(identity))jobs.set(identity,async()=>{
  if(cpTransferBusy(originalKey||key))return;
  if(originalKey&&cpRead(originalKey)?.fid===fid){cpWrite(key,null);return;}
  if(!originalKey&&cpQuarkArmFolderCleanup(key,owner.transferUses?.get(key)?.allocatedQuarkFolder,fid,sourceFid))return;
  await cpQuarkCleanDirectCopy(key,fid,sourceFid,profile,false,caller,!!originalKey);
 });
}

function cpQuarkTrackRetiredCopy(key,sourceFid,profile,caller){
 const retiredKey=cpRetiredTransferKey(key),receipt=cpRead(retiredKey);
 if(receipt?.fid&&receipt.parent)cpQuarkTrackTransferCleanup(retiredKey,receipt.fid,sourceFid,profile,caller,key);
}

function cpQuarkRetireTransferCopy(key,receipt,video,profile,error){
 const owner=cpResourceOwner,retiredKey=cpRetiredTransferKey(key);
 if(owner&&receipt.parent){
  const retired=cpRead(retiredKey);
  cpQuarkTrackRetiredCopy(key,video.fid,profile,owner);
  if(retired?.fid&&retired.fid!==receipt.fid)throw error;
  cpWrite(retiredKey,receipt);
  cpQuarkTrackRetiredCopy(key,video.fid,profile,owner);
 }
 cpWrite(key,{state:'failed'});
}

async function cpWaitForTransferCleanup(owner){
 const groups=[owner?.quarkCleanupTasks,owner?.npCleanupTasks].filter(jobs=>jobs?.size);
 cpReleaseTransferUses(owner);
 const profile=owner?.profile;
 const cookie=owner?.sharedQuarkPublished?.length?ensureCookie():'';
 await Promise.all(groups.flatMap(jobs=>Array.from(jobs.values(),clean=>clean())));
 // Drain the writes made by this invocation before considering older receipts.
 // Rex can discard the context once the resource list is returned.
 await Promise.all(Array.from(owner?.transferUses||[],async([key])=>{
  const entry=cpTransferJournalGet(key);
  if(!entry||cpTransferBusy(key))return;
  const receipt=cpRead(key);
  if(!entry.folderName&&!entry.guangyaFolders){
   if(cpTransferJournalDone(key)||receipt?.state==='succeeded'&&!receipt.parent){
    cpTransferJournalSet(key,null);return;
   }
   if(receipt?.state!=='known'&&!receipt?.parent){
    cpTransferJournalSet(key,{...entry,after:Date.now()+5000});return;
   }
  }
  const deadline=Date.now()+6500;
  for(let attempt=0;attempt<3;attempt++){
   await cpResumeAbandonedTransfers(profile,key,true);
   if(!cpTransferJournalGet(key)||cpTransferBusy(key)||Date.now()>=deadline||attempt===2)return;
   if(typeof setTimeout==='function')await new Promise(resolve=>setTimeout(resolve,300*(attempt+1)));
  }
 }));
 cpStopTransferTimers(owner);
 if(owner?.transferRecovery)await owner.transferRecovery;
 if(profile)await cpResumeAbandonedTransfers(profile);
 if(!groups.length)return;
 cpResourceIdentity(owner);
 if(cookie&&cookie!==ensureCookie())cpSharedPlaybackRekeyQuark(owner);
}

async function cpQuarkCleanDirectCopy(key,fid,sourceFid,profile,recovering=false,caller=cpResourceOwner,retired=false){
 const receipt=cpRead(key),parent=receipt?.parent;
 const validId=id=>typeof id==='string'&&!!id&&!['0','null','undefined'].includes(id)&&!/[\s\x00-\x1f\x7f]/.test(id);
 const failedCleanup=receipt?.cleanup&&(receipt.state==='failed'||receipt.until<=Date.now());
 const eligible=recovering?failedCleanup:receipt?.state==='succeeded'||retired&&failedCleanup;
 if(!eligible||receipt.fid!==fid||
    !validId(fid)||!validId(parent)||fid===parent||fid===String(sourceFid))return;

 const use=cpTransferCleanupOwner(caller)?.transferUses?.get(key);
 const signed=use?.signedCopy,age=signed?Date.now()-signed.at:Infinity;
 const signedHere=!recovering&&!retired&&signed?.fid===fid&&signed.parent===parent&&
   use.allocatedQuarkFolder===parent&&use.entry.account===cpPlaybackIdentity('quark')&&age>=0&&age<=300;
 const deadline=recovering&&caller?Math.min(Date.now()+2500,cpDeadline-100):Date.now()+4000;
 if(deadline<=Date.now())return;
 // A confirmed copy still needs cleanup when the caller exits playback.
 const owner=cpPlaybackOwner({profile,signal:recovering&&caller?caller.signal:null},deadline);
 let claim,settled=false,onlyLiveFile=false,purgeRecord=receipt.purgeRecord;
 function check(){
  cpResourceCheck(owner);
  if(recovering)cpResourceCheck(caller);
 }
 const base='https://drive-pc.quark.cn/1/clouddrive/',query='?pr=ucpro&fr=pc&uc_param_str=';
 async function request(method,path,body=null){
  check();
  const headers=quarkHeaders();
  if(body)headers['Content-Type']='application/json';
  const url=base+path;
  const guard=body?()=>{check();if(!claim||cpRead(key)?.owner!==claim)throw cpError('TRANSFER_UNCERTAIN');}:undefined;
  const task=cpResourceRequest(method.toLowerCase(),url,body?JSON.stringify(body):null,{headers},guard,owner);
  const transport=await cpResourceAwait(owner,task);
  if(typeof cpQuarkAcceptResponse==='function')cpQuarkAcceptResponse(url,transport,profile,headers.Cookie,check);
  else{
   check();
   if(typeof syncQuarkPlaybackCookie==='function'&&headers.Cookie===ensureCookie())syncQuarkPlaybackCookie(url,transport);
   const cookie=ensureCookie();if(cookie)cpWrite('session:'+profile,{cookie});
  }
  const response=typeof transport?.data==='string'?JSON.parse(transport.data):transport?.data;
  if(Number(transport?.status??transport?.statusCode??200)>=400||Number(response?.status)!==200||Number(response?.code)!==0)
   throw cpError('UPSTREAM_ERROR');
  return response;
 }
 async function findCopy(recycle){
  const path=recycle?'file/recycle/list':'file/sort';
  const directory=recycle?'':'&pdir_fid='+encodeURIComponent(parent)+'&_fetch_sub_dirs=0';
  const size=200;
  let seen=0;
  for(let page=1;page<=10;page++){
   const response=await request('GET',path+query+directory+'&_page='+page+'&_size='+size+'&_fetch_total=1');
   const rows=response.data?.list;
   if(!Array.isArray(rows))throw cpError('UPSTREAM_ERROR');
   const total=response.data?.total??response.metadata?._total??response.metadata?.detail_meta?._total;
   const matches=rows.filter(row=>String(row?.fid)===fid||recycle&&purgeRecord&&row?.record_id===purgeRecord);
   if(matches.length>1)throw cpError('UPSTREAM_ERROR');
   if(matches.length){
    const [row]=matches;
    if(recycle){
     if(String(row.fid)!==fid||String(row.pdir_fid)!==parent||!(row.file_type===1||row.file_type==='1')||
        !validId(row.record_id)||purgeRecord&&row.record_id!==purgeRecord)throw cpError('TRANSFER_UNCERTAIN');
    }else if(row.pdir_fid!=null&&String(row.pdir_fid)!==parent||!(row.dir===false||row.dir===0))throw cpError('TRANSFER_UNCERTAIN');
    if(!recycle)onlyLiveFile=page===1&&rows.length===1&&(total==null||Number(total)===1);
    return row;
   }
   seen+=rows.length;
   if(!rows.length||(total==null?rows.length<size:seen>=Number(total)))return;
  }
  throw cpError('UPSTREAM_ERROR');
 }
 async function waitForCopy(recycle){
  for(let attempt=0;attempt<4;attempt++){
   const row=await findCopy(recycle);
   if(row)return row;
   if(attempt<3&&typeof setTimeout==='function')
    await new Promise(resolve=>setTimeout(resolve,150));
  }
 }
 function claimCopy(){
  check();
  // Fence reuse while the provider settles the delete.
  if(!recovering&&cpTransferBusy(key)||JSON.stringify(cpRead(key))!==JSON.stringify(receipt))return false;
  claim=cpTransferOwner+':'+Date.now()+':'+Math.random();
  cpWrite(key,{state:'uncertain',owner:claim,cleanup:true,fid,parent,purgeRecord,until:deadline});
  return cpRead(key)?.owner===claim;
 }
 async function clean(){
  let row;
  if(recovering||purgeRecord){
   if(!claimCopy())return;
   if(purgeRecord){
    const [live,recycled]=await Promise.all([findCopy(false),findCopy(true)]);
    if(live)return;
    if(!recycled){settled=true;return;}
    row=recycled;
   }else if(await findCopy(false)){
    // A previous move never took effect. Reuse this copy and retry after signing.
    if(cpRead(key)?.owner===claim)cpWrite(key,{state:'succeeded',fid,parent});
    return;
   }
  }else{
   const live=signedHere||await waitForCopy(false);
   if(!live)row=await findCopy(true);
   if(JSON.stringify(cpRead(key))!==JSON.stringify(receipt))return;
   if(!live&&!row){
    if(retired){
     const since=receipt.absentSince??Date.now();
     cpWrite(key,Date.now()-since>=10000?null:{...receipt,absentSince:since});
    }
    return;
   }
   if(!claimCopy())return;
   if(live){
    try{
     await request('POST','file/delete'+query,{action_type:2,filelist:[fid],exclude_fids:[]});
    }catch(_){
     // A recycle record can prove the move after a lost delete response.
     check();
    }
   }
  }
  row??=await waitForCopy(true);
  if(!row)return;
  if(cpRead(key)?.owner!==claim)return;
  purgeRecord=row.record_id;cpWrite(key,{...cpRead(key),purgeRecord});
  await request('POST','file/recycle/remove'+query,{select_mode:2,record_list:[row.record_id]});
  // Only the allocating invocation can hand off both IDs. Folder cleanup
  // independently checks for foreign children before moving the directory.
  if(!recovering&&!retired&&(onlyLiveFile||signedHere)&&use?.allocatedQuarkFolder===parent&&cpRead(key)?.owner===claim&&!cpTransferBusy(key)){
   const entry=cpTransferJournalGet(key);
   if(entry?.provider==='quark'&&entry.submitted&&entry.folder===parent&&entry.sourceFid===String(sourceFid)&&
      entry.account===cpPlaybackIdentity('quark')&&!entry.quarkFilePurge){
    const proof={fid,parent,recordId:purgeRecord};
    try{
     cpTransferJournalSet(key,{...entry,quarkFilePurge:proof});
     if(JSON.stringify(cpTransferJournalGet(key)?.quarkFilePurge)===JSON.stringify(proof)){settled=true;return;}
    }catch(_){/* Fall back to independent verification when storage rejects the handoff. */}
   }
  }
  const [inTrash,inParent]=await Promise.all([findCopy(true),findCopy(false)]);
  settled=!inTrash&&!inParent;
 }
 try{
  await cpResourceAwait(owner,clean());
 }catch(_){
  // Cleanup errors must not replace a successfully signed playback URL.
 }finally{
  owner.closed=true;
  if(owner.timer!==undefined&&typeof clearTimeout==='function')clearTimeout(owner.timer);
  if(settled&&!retired&&claim&&cpRead(key)?.owner===claim){
   const entry=cpTransferJournalGet(key);
   if(entry?.provider==='quark'&&entry.folder===parent&&entry.sourceFid===String(sourceFid)&&entry.account===cpPlaybackIdentity('quark')){
    // The next invocation can finish the empty directory if this host stops here.
    try{cpTransferJournalSet(key,{...entry,after:0});}catch(_){}
   }
  }
  if(claim&&cpRead(key)?.owner===claim)cpWrite(key,settled?(retired?null:{state:'failed',cleanup:true}):{state:'failed',cleanup:true,fid,parent,purgeRecord});
 }
}

// A directory match alone does not establish that this restore created a file.
function cpNPConfirmedSavedId(receipt){
 if(!receipt||typeof receipt!=='object')return null;
 const ids=[receipt.savedFileId,receipt.targetFileId,receipt.fileId,receipt.file_id,
  ...(Array.isArray(receipt.savedFileIds)?receipt.savedFileIds:[]),
  ...(Array.isArray(receipt.fileIds)?receipt.fileIds:[])].filter(id=>typeof id==='string'||typeof id==='number').map(String);
 const distinct=[...new Set(ids)];
 return distinct.length===1?distinct[0]:null;
}

function cpNPTrackTransferCleanup(provider,key,fid,sourceFid,profile,caller){
 const owner=cpTransferCleanupOwner(caller);
 if(provider!=='guangya')return;
 if(!owner)return cpNPFinishDirectCleanup(provider,key,fid,sourceFid,profile,caller);
 const jobs=owner.npCleanupTasks||(owner.npCleanupTasks=new Map());
 const identity=JSON.stringify([key,fid]);
 if(!jobs.has(identity))
  jobs.set(identity,()=>cpTransferBusy(key)?undefined:cpNPFinishDirectCleanup(provider,key,fid,sourceFid,profile,owner,Date.now()+4000));
}

function cpNPTrackRetiredCopy(provider,key,sourceFid,profile,caller){
 const retiredKey=cpRetiredTransferKey(key),receipt=cpRead(retiredKey);
 if(!receipt?.value||!receipt.parent)return;
 const owner=cpTransferCleanupOwner(caller),jobs=owner.npCleanupTasks||(owner.npCleanupTasks=new Map());
 const fid=receipt.value,identity=JSON.stringify([retiredKey,fid]);
 if(!jobs.has(identity))jobs.set(identity,()=>{
  if(cpRead(key)?.value===fid){cpWrite(retiredKey,null);return;}
  return cpNPDirectCleanup(provider,retiredKey,fid,sourceFid,profile,owner,false,Date.now()+4000,true);
 });
}

async function cpNPFinishDirectCleanup(provider,key,fid,sourceFid,profile,owner,cleanupDeadline){
 const pendingKey=key+':pending-purge',pending=cpRead(pendingKey);
 await cpNPDirectCleanup(provider,key,fid,sourceFid,profile,owner,false,cleanupDeadline);
 if(pending)await cpNPDirectCleanup(provider,pendingKey,pending.value,sourceFid,profile,owner,true,cleanupDeadline);
}

async function cpNPDirectTransferReceipt(provider,key,sourceFid,profile,owner){
 for(let attempt=0;attempt<=24;attempt++){
  cpResourceCheck(owner);cpNPGuard(provider,profile);
  const receipt=cpRead(key);
  if(!receipt?.cleanup)return receipt;
  if(provider!=='guangya'){
   if(receipt.state==='uncertain'&&(!Number.isFinite(receipt.until)||receipt.until>Date.now()))throw cpError('TRANSFER_UNCERTAIN');
   const next=!receipt.removed&&receipt.value?{state:'succeeded',value:receipt.value}:null;
   cpWrite(key,next);return next;
  }
  if(receipt.state==='failed'||receipt.until<=Date.now()){
   await cpNPDirectCleanup(provider,key,receipt.value,sourceFid,profile,owner,true);
   const resumed=cpRead(key);
   if(resumed?.cleanup){
    const pendingKey=key+':pending-purge';
    if(!resumed.removed||cpRead(pendingKey))throw cpError('TRANSFER_UNCERTAIN');
    // An unconfirmed purge may leave a trash entry, but no live file is needed.
    cpNPWrite(profile,provider,pendingKey,resumed);
    cpNPWrite(profile,provider,key,null);
    return null;
   }
   return resumed;
  }
  if(attempt===24||typeof setTimeout!=='function')break;
  await new Promise(resolve=>setTimeout(resolve,200));
 }
 throw cpError('TRANSFER_UNCERTAIN');
}

async function cpNPDirectCleanup(provider,key,fid,sourceFid,profile,owner,recovering=false,cleanupDeadline,retired=false){
 if(provider!=='guangya')return;
 const receipt=cpRead(key),parent=receipt?.parent;
 const failedCleanup=receipt?.cleanup&&(receipt.state==='failed'||receipt.until<=Date.now());
 const eligible=recovering?failedCleanup:receipt?.state==='succeeded'||retired&&failedCleanup;
 const validId=id=>typeof id==='string'&&!!id&&!['0','null','undefined'].includes(id)&&!/[\s\x00-\x1f\x7f]/.test(id);
 if(!eligible||receipt.value!==fid||!validId(fid)||!validId(parent)||fid===parent||fid===String(sourceFid))return;
 const budget=cleanupDeadline==null?Math.min(4000,cpDeadline-Date.now()-100):cleanupDeadline-Date.now();
 if(budget<=0)return;
 const deadline=Date.now()+budget;
 const cleanupOwner=cleanupDeadline==null?null:cpPlaybackOwner({profile,signal:null},deadline);
 let purgeSubmitted=receipt.purgeSubmitted===true,fileHandedOff=false,trashParentMatched=false;
 let closed=false,claim,timer,settled=false,removed=receipt.removed===true,absentSince=receipt.absentSince;
 function check(){
  if(closed||Date.now()>=deadline)throw cpError('OPERATION_TIMEOUT');
  if(cleanupOwner){
   cpResourceCheck(cleanupOwner);
   if(!cpDriveEnabled(provider))throw cpError('AUTH_FAILED');
  }else{cpResourceCheck(owner);cpNPGuard(provider,profile);}
 }
 function checkClaim(){
  check();
  if(!claim||cpRead(key)?.owner!==claim)throw cpError('TRANSFER_UNCERTAIN');
 }
 async function pause(){
  if(typeof setTimeout==='function')await new Promise(resolve=>setTimeout(resolve,180));
  check();
 }
 function write(value){check();cpWrite(key,value);}
 async function guangya(path,body,beforeDispatch){
  if(!cleanupOwner)return cpNPGuangyaApi(path,body,true,profile,false,beforeDispatch);
  check();
  const auth=cpNPReadAuth('guangya');
  if(!auth.accessToken)throw cpError('AUTH_FAILED');
  const options={headers:{...cpNPGuangyaHeaders(auth),'Content-Type':'application/json'}};
  const url='https://api.guangyapan.com'+path;
  const task=cpResourceRequest('post',url,JSON.stringify(body),options,beforeDispatch,cleanupOwner);
  const response=await cpResourceAwait(cleanupOwner,task);
  check();
  const data=typeof response?.data==='string'?JSON.parse(response.data):response?.data;
  const status=Number(response?.status??response?.statusCode??200),code=data?.error_code??data?.errorCode??data?.code;
  if(!data||typeof data!=='object'||status>=400||data.error||code!==undefined&&![0,200].includes(Number(code)))
   throw cpNPFailure(status,code,data?.msg||data?.message||data?.error);
  return data.data||{};
 }
 function claimCopy(){
  check();
  if(JSON.stringify(cpRead(key))!==JSON.stringify(receipt))return false;
  claim=cpTransferOwner+':'+Date.now()+':'+Math.random();
  write({state:'uncertain',cleanup:true,owner:claim,value:fid,parent,until:deadline,taskId:receipt.taskId});
  return cpRead(key)?.owner===claim;
 }
 function exactFile(rows,recycle=false){
  const matches=rows.filter(row=>String(row.fileId||row.id||row.resId)===fid);
  if(matches.length>1)throw cpError('UPSTREAM_ERROR');
  const [row]=matches;
  if(!row)return false;
  const originalParent=row.parentId;
  if(recycle)trashParentMatched=String(originalParent)===parent;
  return (originalParent==null||String(originalParent)===parent)&&Number(row.resType)===1;
 }
 async function live(){
  check();
  if(cleanupOwner)return containsGuangya(false);
  const rows=await cpNPGuangyaPages(parent,'',true,profile);
  check();
  return exactFile(rows);
 }
 async function containsGuangya(recycle){
  const pageSize=recycle?100:200,seen=new Set();
  for(let page=0;page<10;page++){
   const body={parentId:recycle?'':parent,...page?{page}:{},pageSize,orderBy:recycle?12:3,sortType:1,
    ...(recycle?{dirType:4}:{fileTypes:[]})};
   const data=await guangya('/userres/v1/file/get_file_list',body);
   check();
   const rows=data.list??(Number(data.total)===0||Object.keys(data).length===0?[]:null);
   if(!Array.isArray(rows))throw cpError('UPSTREAM_ERROR');
   if(exactFile(rows,recycle))return true;
   for(const row of rows)seen.add(String(row.fileId||row.id||row.resId));
   if(!rows.length||(data.total==null?rows.length<pageSize:seen.size>=Number(data.total)))return false;
  }
  throw cpError('UPSTREAM_ERROR');
 }
 async function recycled(){
  return containsGuangya(true);
 }
 async function deleteFile(permanent=false){
  checkClaim();
  const result=await guangya('/userres/v1/file/delete_file',{fileIds:[fid]},()=>{checkClaim();if(permanent)purgeSubmitted=true;});
  const taskId=result.taskId||result.task_id;
  if(taskId){
   checkClaim();
   write({...cpRead(key),taskId});
   if(permanent&&trashParentMatched&&!recovering&&!retired&&cpTransferCleanupOwner(owner)?.transferUses?.has(key)){
    const entry=cpTransferJournalGet(key),folder=entry?.guangyaFolders?.[parent];
    if(folder&&entry.sourceFid===String(sourceFid)&&cpGuangyaRecovery(key,entry,profile,parent,folder).recordFilePurge(fid,String(taskId))){
     fileHandedOff=true;return;
    }
   }
   await waitTask(taskId);
  }
 }
 async function waitTask(taskId){
  for(let attempt=0;attempt<12;attempt++){
   checkClaim();
   const task=await guangya('/userres/v1/get_task_status',{taskId});
   checkClaim();
   const state=Number(task.status);
   if(state===2||state===3){
    write({...cpRead(key),taskId:undefined});
    if(state===2&&(task.detail?.code==null||Number(task.detail.code)===0))return;
    throw cpError('UPSTREAM_ERROR');
   }
   if(![0,1].includes(state)||attempt===11)break;
   await pause();
  }
  throw cpError('TRANSFER_UNCERTAIN');
 }
 async function clean(){
  if(recovering){
   if(!claimCopy())return;
   if(receipt.taskId){
    const entry=cpTransferJournalGet(key),folder=entry?.guangyaFolders?.[parent];
    // The VM may have stopped after persisting the paired proof and before
    // clearing this receipt. Its task already belongs to that directory.
    if(folder?.filePurge&&entry.sourceFid===String(sourceFid)&&
      cpGuangyaRecovery(key,entry,profile,parent,folder).ownsFilePurge(fid,String(receipt.taskId))){
     fileHandedOff=true;return;
    }
    await waitTask(receipt.taskId);
   }
  }
  let active=await live();
  if(!recovering){
   for(let attempt=1;!active&&attempt<4;attempt++){await pause();active=await live();}
  }
  if(recovering&&active){
   checkClaim();
   write(receipt.removed?null:{state:'succeeded',value:fid,parent});
   return;
  }
  if(!recovering){
   if(!active&&!receipt.taskId&&!await recycled()){
    if(retired&&JSON.stringify(cpRead(key))===JSON.stringify(receipt)){
     const since=absentSince??Date.now();
     write(Date.now()-since>=10000?null:{...receipt,absentSince:since});
    }
    return;
   }
   if(!claimCopy())return;
   if(receipt.taskId)await waitTask(receipt.taskId);
   if(active){
    try{await deleteFile();}catch(error){
     checkClaim();
     if(cpRead(key)?.taskId)throw error;
    }
   }
  }
  for(let attempt=0;attempt<4;attempt++){
   const [inParent,inTrash]=await Promise.all([live(),recycled()]);
   if(!inParent){
    removed=true;absentSince??=Date.now();
    if(inTrash){
     await deleteFile(true);
     if(!fileHandedOff)settled=!await recycled();
     return;
    }
    if(recovering&&(purgeSubmitted||Date.now()-absentSince>=10000)){settled=true;return;}
   }
   if(attempt===3)return;
   await pause();
  }
 }
 try{
  const work=clean();
  await (cleanupOwner?cpResourceAwait(cleanupOwner,work):typeof setTimeout==='function'
   ?Promise.race([work,new Promise(resolve=>{timer=setTimeout(resolve,budget);})]):work);
 }catch(_){
  // A failed cleanup leaves a receipt for revalidation without replacing the URL.
 }finally{
  closed=true;
  if(cleanupOwner){cleanupOwner.closed=true;timer=cleanupOwner.timer;}
  if(timer!==undefined&&typeof clearTimeout==='function')clearTimeout(timer);
  const current=cpRead(key);
  if(claim&&current?.owner===claim){
   if(settled&&provider==='guangya')cpGuangyaRememberFolder(key.replace(/:(?:pending-purge|retired-copy)$/,''),parent,{cleaned:fid});
   cpWrite(key,settled||fileHandedOff?null:{state:'failed',cleanup:true,value:fid,parent,taskId:current.taskId,removed,absentSince,...purgeSubmitted?{purgeSubmitted:true}:{}});
  }
 }
}

const cpGuangyaDeleteGrace=10000;
// Promote a creation intent and retain its confirmed folder ID in one journal write.
function cpGuangyaRememberFolder(key,id,change,expected,intent){
 const journal=cpTransferJournalGet(key);
 if(journal?.provider!=='guangya'||journal.account!==cpPlaybackIdentity('guangya'))return false;
 const folders={...journal.guangyaFolders},previous=Object.prototype.hasOwnProperty.call(folders,id)?folders[id]:undefined;
 if(intent){
  const pending='creating:'+intent.name;
  if(previous||JSON.stringify(folders[pending])!==JSON.stringify(intent))return false;
  delete folders[pending];
 }
 if(expected&&JSON.stringify(expected)!==JSON.stringify(previous))return false;
 if(!previous&&!change?.attempt||previous&&change?.attempt&&previous.attempt!==change.attempt)return false;
 if(change)folders[id]={...previous,...change};else delete folders[id];
 const next={...journal,guangyaFolders:folders};
 // The sweep may have deferred this entry before the provider write was sent.
 if(expected&&change&&key.startsWith('transfer:')&&(change.stage||change.taskId)){
  const submitting=change.stage==='moving'||change.stage==='purging';
  const ready=submitting?change.submittedAt+cpGuangyaDeleteGrace:Date.now();
  next.after=Math.min(journal.after??ready,ready);
 }
 cpTransferJournalSet(key,next);
 const use=cpTransferCleanupOwner(cpResourceOwner)?.transferUses?.get(key);
 if(use)use.entry.guangyaFolders=folders;
 return true;
}

function cpGuangyaRecovery(key,entry,profile,id,folder){
 const valid=s=>typeof s==='string'&&!!s&&!['0','null','undefined','__proto__','prototype','constructor'].includes(s)&&!/[\s\x00-\x1f\x7f]/.test(s);
 const current=()=>cpTransferJournalGet(key);
 function guard(){
  const record=current();
  if(!valid(id)||!valid(folder.root)||id===folder.root||id===entry.sourceFid||!folder.attempt||
    folder.name!==cpNPMd5('guangya-restore:'+folder.attempt)||entry.provider!=='guangya'||
    !cpDriveEnabled('guangya')||record?.account!==entry.account||entry.account!==cpPlaybackIdentity('guangya')||
    cpTransferBusy(key)||JSON.stringify(record.guangyaFolders?.[id])!==JSON.stringify(folder))
   throw cpError('TRANSFER_UNCERTAIN');
 }
 function change(fields){
  guard();
  if(!cpGuangyaRememberFolder(key,id,fields,folder))throw cpError('TRANSFER_UNCERTAIN');
  folder={...folder,...fields};
 }
 async function api(path,body,beforeDispatch){
  guard();
  const owner=cpPlaybackOwner({profile,signal:null},Date.now()+2500);
  try{
   const headers={...cpNPGuangyaHeaders(cpNPReadAuth('guangya')),'Content-Type':'application/json'};
   const request=cpResourceRequest('post','https://api.guangyapan.com/userres/v1/'+path,JSON.stringify(body),{headers},()=>{
    guard();if(beforeDispatch)beforeDispatch();
   },owner);
   const res=await cpResourceAwait(owner,request);guard();
   const data=typeof res.data==='string'?JSON.parse(res.data):res.data;
   const status=Number(res.status??res.statusCode??200);
   if(!data||status<200||status>=300||data.error||Number(data.error_code??data.code??0)!==0||!data.data)throw cpError('UPSTREAM_ERROR');
   return data;
  }finally{owner.closed=true;if(owner.timer!==undefined&&typeof clearTimeout==='function')clearTimeout(owner.timer);}
 }
 async function list(parent,recycle=false){
  const seen=new Set(),rows=[],pageSize=recycle?100:200;
  for(let page=0;page<20;page++){
   const reply=await api('file/get_file_list',{parentId:parent,page,pageSize,orderBy:recycle?12:3,sortType:1,...recycle?{dirType:4}:{fileTypes:[]}});
   const d=reply.data,batch=d.list??(d.total!=null&&Number(d.total)===0||reply.msg==='success'&&!Object.keys(d).length?[]:null);
   if(!Array.isArray(batch))throw cpError('UPSTREAM_ERROR');
   for(const row of batch){const value=rowId(row);if(!valid(value)||seen.has(value))throw cpError('UPSTREAM_ERROR');seen.add(value);rows.push(row);}
   if(d.total!=null){
    const total=Number(d.total);
    if(!Number.isSafeInteger(total)||total<rows.length||!batch.length&&total>rows.length)throw cpError('UPSTREAM_ERROR');
    if(rows.length===total)return rows;
   }else if(batch.length<pageSize)return rows;
  }
  throw cpError('UPSTREAM_ERROR');
 }
 const rowId=row=>String(row?.fileId||row?.id||row?.resId||'');
 function matchesFolder(rows,requireParent=false){
  const row=rows.find(r=>rowId(r)===id);
  if(!row)return false;
  if(Number(row.resType)!==2||row.fileName!==folder.name||(requireParent||row.parentId!=null)&&String(row.parentId)!==folder.root)throw cpError('TRANSFER_UNCERTAIN');
  return true;
 }
 async function restoreOrphan(receipt){
  if(folder.emptyRestore&&folder.stage!=='created'){
   if(receipt&&(receipt.state!=='uncertain'||receipt.cleanup||receipt.parent!==id||receipt.restoreAttempt!==folder.attempt))return false;
   if(!await finish(true))return false;
   if(JSON.stringify(cpRead(key))===JSON.stringify(receipt))cpWrite(key,{state:'failed'});
   return true;
  }
  if(folder.stage!=='created'||folder.cleaned||!folder.submitted)return true;
  if(!folder.emptyBefore||folder.hasReceipt&&!folder.copy||!Number.isSafeInteger(entry.size)||entry.size<=0||!entry.fileName)return false;
  if(receipt&&(receipt.state!=='uncertain'||receipt.cleanup||receipt.parent!==id||receipt.restoreAttempt!==folder.attempt||receipt.restoreDirectory!==folder.name))return false;
  if(!matchesFolder(await list(folder.root)))return false;
  const rows=await list(id),row=rows[0],fid=rowId(row);
  // A cancelled restore can leave only its acknowledged private directory.
  // Recheck it at the move and retain the receipt if a late child appears.
  if(!rows.length&&!folder.hasReceipt&&!folder.copy){
   if(typeof setTimeout==='function')await new Promise(resolve=>setTimeout(resolve,300));
   guard();
   if(JSON.stringify(cpRead(key))!==JSON.stringify(receipt)||!await finish(true))return false;
   if(JSON.stringify(cpRead(key))===JSON.stringify(receipt))cpWrite(key,{state:'failed'});
   return true;
  }
  if(rows.length!==1||!valid(fid)||fid===id||fid===folder.root||fid===entry.sourceFid||folder.copy&&folder.copy!==fid||
     Number(row.resType)!==1||row.parentId!=null&&String(row.parentId)!==id||row.fileName!==entry.fileName||Number(row.fileSize)!==entry.size)return false;
  guard();if(JSON.stringify(cpRead(key))!==JSON.stringify(receipt))return false;
  change({copy:fid});cpWrite(key,{state:'succeeded',value:fid,parent:id});
  return true;
 }
 function ownsFilePurge(fid,taskId){
  guard();checkFileIdentity();
  return valid(taskId)&&folder.filePurge?.id===fid&&folder.filePurge.taskId===taskId;
 }
 function recordFilePurge(fid,taskId){
  if(folder.stage!=='created'||!folder.submitted||!folder.emptyBefore||folder.copy!==fid||folder.cleaned||folder.filePurge||
    !valid(taskId)||!valid(fid)||[id,folder.root,entry.sourceFid].includes(fid)||!cpTransferJournalKeys()?.includes(key))return false;
  change({filePurge:{id:fid,parent:id,taskId}});
  return JSON.stringify(current()?.guangyaFolders?.[id]?.filePurge)===JSON.stringify(folder.filePurge);
 }
 async function confirmTask(taskId){
  if(!valid(taskId))return 'unknown';
  for(let i=0;i<3;i++){
   const {data}=await api('get_task_status',{taskId});
   const status=Number(data.status);
   if(status===2)return Number(data.detail?.code??0)===0?'done':'failed';
   if(status===3)return 'failed';
   if(status!==0&&status!==1||i===2)return 'unknown';
   if(typeof setTimeout==='function')await new Promise(resolve=>setTimeout(resolve,180));
  }
 }
 async function submit(stage){
  const response=await api('file/delete_file',{fileIds:[id]},()=>change({stage,taskId:null,submittedAt:Date.now()}));
  const taskId=String(response.data.taskId||response.data.task_id||'');
  if(!valid(taskId))return false;
  change({taskId});return true;
 }
 async function inRecycleOnly(requireParent){
  const [live,trash]=await Promise.all([list(folder.root),list('',true)]);
  return !matchesFolder(live)&&matchesFolder(trash,requireParent);
 }
 // A new private directory can carry the accepted permanent deletion of its
 // exact former child. Only a terminal failure allows another delete request.
 async function settleFile(taskResult,trash){
  const file=folder.filePurge;
  const row=trash.find(r=>rowId(r)===file.id);
  if(taskResult==='done'&&!row)return true;
  if(taskResult==='failed'&&row&&Number(row.resType)===1&&String(row.parentId)===id){
   const response=await api('file/delete_file',{fileIds:[file.id]},()=>change({filePurge:{...file,taskId:null}}));
   const taskId=String(response.data.taskId||response.data.task_id||'');
   if(valid(taskId))change({filePurge:{...file,taskId}});
  }
  return false;
 }
 async function finishBlockedFile(){
  const file=folder.filePurge;
  if(!file||!valid(file.taskId))return;
  const root=await list(folder.root);
  if(matchesFolder(root)&&(await list(id)).some(row=>rowId(row)===file.id))return;
  const status=await confirmTask(file.taskId);
  if(await settleFile(status,await list('',true)))change({cleaned:file.id,filePurge:null});
 }
 function checkFileIdentity(){
  const file=folder.filePurge;
  if(file&&(!valid(file.id)||file.id!==folder.copy||file.parent!==id||[id,folder.root,entry.sourceFid].includes(file.id)||
    !folder.submitted||!folder.emptyBefore))throw cpError('TRANSFER_UNCERTAIN');
 }
 async function finish(emptyRestore=false,foreground=false){
  guard();checkFileIdentity();
  if(folder.stage==='creating'){
   if(id!=='creating:'+folder.name||!Array.isArray(folder.beforeIds)||!folder.beforeIds.every(valid))return false;
   const matches=(await list(folder.root)).filter(row=>row.fileName===folder.name);
   if(matches.length!==1)return false;
   const row=matches[0],createdId=rowId(row);
   if(!valid(createdId)||[id,folder.root,entry.sourceFid].includes(createdId)||folder.beforeIds.includes(createdId)||
      Number(row.resType)!==2||String(row.parentId)!==folder.root)return false;
   guard();
   const confirmed={attempt:folder.attempt,name:folder.name,root:folder.root,stage:'created'};
   if(!cpGuangyaRememberFolder(key,createdId,confirmed,undefined,folder))return false;
   return cpGuangyaRecovery(key,entry,profile,createdId,confirmed).finish(false,foreground);
  }
  if(folder.stage==='created'){
   if(folder.submitted&&!emptyRestore&&!folder.filePurge&&(!folder.cleaned||folder.copy&&folder.copy!==folder.cleaned))return false;
   if(!matchesFolder(await list(folder.root))||(await list(id)).length)return false;
   if(emptyRestore)change({emptyRestore:true});
   if(!await submit('moving'))return false;
  }
  if(folder.stage==='moving'){
   const result=folder.taskId?await confirmTask(folder.taskId):'unknown';
   if(result!=='done'){
    if(folder.taskId&&result!=='failed')return false;
    const [live,trash]=await Promise.all([list(folder.root),list('',true)]);
    const exists=matchesFolder(live,true),recycled=matchesFolder(trash,true);
    if(exists){
     // A delayed acknowledgement can hide a successful move. Check both
     // locations and every child before issuing another recursive operation.
     if(recycled||!Number.isFinite(folder.submittedAt))return false;
     const ready=folder.submittedAt+cpGuangyaDeleteGrace;
     if(ready>Date.now()){
      const journal=current();guard();
      if(key.startsWith('transfer:')&&journal.after>ready)cpTransferJournalSet(key,{...journal,after:ready});
      return false;
     }
     if((await list(id)).length)return false;
     if(!await submit('moving')||await confirmTask(folder.taskId)!=='done')return false;
    }else if(!recycled)return false;
   }
   change({stage:'moved',taskId:null});
  }
  if(folder.stage==='moved'){
   if(!await inRecycleOnly(false)||!await submit('purging'))return false;
   if(foreground&&cpDeferTransferVerification(key,entry,profile,id))
    return cpGuangyaRememberFolder(key,id,null,folder);
  }
  if(folder.stage!=='purging')return false;
  const file=folder.filePurge;
  const lostAck=folder.taskId==null;
  if(lostAck&&folder.submittedAt+cpGuangyaDeleteGrace>Date.now())return false;
  const [result,fileResult]=await Promise.all([confirmTask(folder.taskId),file?confirmTask(file.taskId):null]);
  if(result!=='done'&&result!=='failed'&&!file&&!lostAck)return false;
  const [live,trash]=await Promise.all([list(folder.root),list('',true)]);
  if(matchesFolder(live))return false;
  const fileDone=!file||await settleFile(fileResult,trash);
  if(!fileDone)return false;
  if(matchesFolder(trash)){
   if((result==='failed'||lostAck)&&matchesFolder(trash,true))await submit('purging');
   return false;
  }
  if(result!=='done'&&!lostAck)return false;
  guard();return cpGuangyaRememberFolder(key,id,null,folder);
 }
 return {recordFilePurge,ownsFilePurge,restoreOrphan,finish,finishBlockedFile};
}

async function cpRecoverGuangyaOrphan(key,entry,profile,receipt){
 const possible=Object.entries(cpTransferJournalGet(key)?.guangyaFolders||{}).filter(([,f])=>(f.stage==='created'||f.emptyRestore)&&f.submitted&&!f.cleaned&&!f.filePurge);
 if(!possible.length)return true;
 const candidates=receipt?.parent?possible.filter(([id])=>id===receipt.parent):possible;
 if(candidates.length!==1)return false;
 const [id,folder]=candidates[0];
 try{return await cpGuangyaRecovery(key,entry,profile,id,folder).restoreOrphan(receipt);}catch(_){return false;}
}

async function cpFinishGuangyaFolder(key,entry,profile,foreground=false){
 for(const [id,folder] of Object.entries(cpTransferJournalGet(key)?.guangyaFolders||{})){
  try{
   const recovery=cpGuangyaRecovery(key,entry,profile,id,folder);
   const finished=await recovery.finish(false,foreground);
   if(!finished&&cpTransferJournalGet(key)?.guangyaFolders?.[id]?.stage!=='purging')await recovery.finishBlockedFile();
  }catch(_){}
 }
 return !Object.keys(cpTransferJournalGet(key)?.guangyaFolders||{}).length;
}

/* matching-cache-scope-v1:start */
// Completed matching facts use only their owning drive/site identity. Pending
// work and cpCheck retain the original full-account operation profile.
function cpMatchingDriveIdentity(provider){
 if(typeof cpIsNewPan==='function'&&cpIsNewPan(provider))return cpNewPanIdentity(provider);
 const index={quark:0,baidu:1,'115':2}[provider];
 return baiduSha1(JSON.stringify(['matching-drive-v1',provider,index===undefined?'anonymous-v1':String(cpAccounts()[index]||'')]));
}
function cpMatchingSiteIdentity(params={}){
 const channels=typeof readChannels==='function'?readChannels():null;
 // Woniu's website login is independent of its configured drive accounts.
 const account=typeof woniuPage==='function'?[safeStorageGet('forward.woniu.account')||'',safeStorageGet('forward.woniu.session')||'']:null;
 return baiduSha1(JSON.stringify(['matching-site-v1',params.cpSiteIdentity||'',channels,account]));
}
function cpMatchingDiscoveryIdentity(params={}){
 const enabled=typeof cpCandidateEnabled==='function'?cpCandidateEnabled:quanpanProviderEnabled;
 const capabilities=['quark', 'baidu', 'uc', '115', '123', 'guangya', 'yidong'].map(provider=>[provider,!!enabled(provider)]);
 return baiduSha1(JSON.stringify(['matching-discovery-v1',cpMatchingSiteIdentity(params),capabilities]));
}
function cpMatchingCatalogIdentity(share){return cpMatchingDriveIdentity(share.provider||'quark');}
if(typeof cpColdAccessKey==='function')cpColdAccessKey=function(provider,shareId,passcode){
 return 'cold-share-access-v2:'+baiduSha1(JSON.stringify([getSite(),cpMatchingDriveIdentity(provider),provider,String(shareId||''),String(passcode||''),cpColdAccessEpoch()]));
};
if(typeof cpCoverageKey==='function')cpCoverageKey=function(params,share){
 return 'season-coverage-v2:'+baiduSha1(JSON.stringify([getSite(),cpMatchingSiteIdentity(params),cpMatchingCatalogIdentity(share),share.provider,share.shareId,baiduSha1(share.passcode||''),params.tmdbId||params.tmdbID||'',cpRequestedYear(params),cpRelevanceTitles(params).map(cpTitleKey).sort()]));
};
// Baidu's verified share sekey is a matching preparation. Keep its native
// bounded store/generation and leave private UID/transfer entries unchanged.
if(typeof cpBaiduCacheKey==='function'){
 const native=cpBaiduCacheKey;
 cpBaiduCacheKey=function(label,identity){
  if(label!=='verify')return native(label,identity);
  cpCheck(cpActiveProfile||cpProfile);
  return 'matching-verify-v1:'+cpMatchingDriveIdentity('baidu')+':'+String(cpBaiduCacheGet('epoch:matching')||'')+':'+baiduSha1(JSON.stringify(identity));
 };
}
const cpMatchingOwners=new WeakMap();let cpMatchingOwnerSequence=0;
function cpMatchingOwnerId(){
 const owner=(typeof qpOperation!=='undefined'&&qpOperation)||cpResourceOwner||cpReadOperation;
 if(!owner)return 0;
 if(!cpMatchingOwners.has(owner))cpMatchingOwners.set(owner,++cpMatchingOwnerSequence);
 return cpMatchingOwners.get(owner);
}
function cpMatchingCaptureContext(){return {read:cpReadOperation,resource:cpResourceOwner,quanpan:qpOperation,profile:cpActiveProfile||cpProfile,signal:cpSignal,deadline:cpDeadline};}
// Restore synchronously before any await. Deferred protocol guards/dispatches
// re-enter their captured context rather than borrowing another live owner.
function cpMatchingWithContext(context,work){
 const previous=cpMatchingCaptureContext(),active=cpActiveProfile;
 cpReadOperation=context.read;cpResourceOwner=context.resource;qpOperation=context.quanpan;cpActiveProfile=context.profile;cpSignal=context.signal;cpDeadline=context.deadline;
 try{return work();}
 finally{cpReadOperation=previous.read;cpResourceOwner=previous.resource;qpOperation=previous.quanpan;cpActiveProfile=active;cpSignal=previous.signal;cpDeadline=previous.deadline;}
}
function cpMatchingCheckContext(context){return cpMatchingWithContext(context,()=>cpCheck(context.profile));}
if(typeof cpQpFastKey==='function'){
 cpQpFastKey=function(kind,identity){
  // Native Quanpan auth sends no drive credentials: its token belongs to the
  // supplied website origin. Native check identity includes origin/password.
  const share=kind==='check'?JSON.parse(identity):null;
  return 'qp-fast-'+kind+'-v2:'+baiduSha1(JSON.stringify([kind==='check'?cpMatchingDriveIdentity(share[1]):'site-anonymous-v1',identity]));
 };
}
if(typeof qpGetToken==='function'){
 const token=qpGetToken,checkKey=qpCheckKey;let observedOwner=-1;
 qpGetToken=async function(site,force=false){
  const context=cpMatchingCaptureContext();cpMatchingCheckContext(context);
  const owner=cpMatchingOwnerId();
  if(owner!==observedOwner){for(const [origin,entry] of qpTokens)if(entry.pending)qpTokens.delete(origin);observedOwner=owner;}
  const value=await token(site,force);cpMatchingCheckContext(context);return value;
 };
 qpCheckKey=function(share,site){return JSON.stringify([cpMatchingOwnerId(),checkKey(share,site)]);};
}
// Reject unscoped/changed catalogs independently; descriptors retain website
// provenance and can be reused while native admission rechecks permissions.
if(typeof qpSeriesIndexRead==='function'){
 const read=qpSeriesIndexRead;
 qpSeriesIndexRead=function(key){
  const value=read(key);
  for(const candidate of value.candidates||[]){const share=candidate.shares[0],id=qpCandidateKey(share),record=value.entries[id];if(record&&record.cpMatchingIdentity!==cpMatchingCatalogIdentity(share))delete value.entries[id];}
  return value;
 };
}
/* matching-cache-scope-v1:end */

/* target-directory-location-v1:start */
// Completed folder-only ancestors are structural evidence, never file/absence
// evidence. Candidate directories always pass through their native page reader.
function cpLocationNodeKey(node){return JSON.stringify(node===null?null:typeof node==='object'?[node.id,node.path,node.depth]:node);}
function cpLocationShareKey(share){return baiduSha1(JSON.stringify([share.provider||'quark',share.shareId,share.passcode||'']));}
function cpLocationEpoch(share){return JSON.stringify([cpRead('target-location-epoch')||'',cpRead('target-location-share:'+cpLocationShareKey(share))||'']);}
function cpLocationKey(scope,share){
 const p=scope.params;
 return 'target-location-v1:'+baiduSha1(JSON.stringify([getSite(p),cpMatchingSiteIdentity(p),cpMatchingCatalogIdentity(share),cpLocationShareKey(share),p.season,scope.titles,p.tmdbId||p.tmdbID||'',cpRequestedYear(p),p.cpFileContextTitle||'',p.cpFileContextSeason??null,!!p.cpFileContextAmbiguous]));
}
function cpLocationClear(){
 cpWrite('target-location-epoch',String(Date.now())+':'+Math.random());
 for(const key of cpRead('target-location-keys')||[])cpWrite(key,null);cpWrite('target-location-keys',[]);
}
function cpLocationInvalidate(share){
 cpWrite('target-location-share:'+cpLocationShareKey(share),String(Date.now())+':'+Math.random());
}
// Only structural fields used by the native child/season callbacks persist.
// In particular no signed URL, share-file token, or operation token survives.
function cpLocationFolder(item){
 const value={};
 for(const key of ['fid','fs_id','fsid','cid','FileId','fileId','coID','caID','id','resId','path','file_name','server_filename','n','FileName','name','fileName','caName','catalogName','coName','dir','file_type','obj_category','isdir','category','fc','Type','Category','resType','kind','cpB8Folder'])if(['string','number','boolean'].includes(typeof item[key]))value[key]=item[key];
 return value;
}
function cpLocationGroup(scope,node,files,folders){
 if(!scope.cpLocation)return {};
 const value={key:cpLocationNodeKey(node)};
 if(!files.length&&folders.length)value.folders=folders.map(cpLocationFolder);
 return {location:value};
}
function cpLocationDenied(scope){if(scope?.cpLocation)scope.cpLocation.denied=true;}
function cpLocationBaidu(scope){return scope?.cpLocation?.proof?.baidu||{};}

function cpLocationRecord(value,epoch){
 return value&&value.epoch===epoch&&value.expires>Date.now()&&value.at<=Date.now()&&value.expires-value.at===14400000&&Array.isArray(value.nodes)&&value.nodes.length>1&&value.nodes.length<=64&&value.nodes[0].folders?.length&&JSON.stringify(value).length<=65536?value:null;
}
function cpLocationContext(){return {profile:cpActiveProfile||cpProfile,read:cpReadOperation,resource:cpResourceOwner,signal:cpSignal,deadline:cpDeadline};}
function cpLocationCheck(context){
 const previous=cpLocationContext(),active=cpActiveProfile;
 cpReadOperation=context.read;cpResourceOwner=context.resource;cpActiveProfile=context.profile;cpSignal=context.signal;cpDeadline=context.deadline;
 try{return cpCheck(context.profile);}
 finally{cpReadOperation=previous.read;cpResourceOwner=previous.resource;cpActiveProfile=active;cpSignal=previous.signal;cpDeadline=previous.deadline;}
}
const cpLocationCollectNative=cpTargetCollect;
cpTargetCollect=function(scope,root,read,...args){
 const state=scope.cpLocation,proof=state?.proof;
 if(!proof)return cpLocationCollectNative(scope,root,read,...args);
 const nodes=new Map(proof.nodes.map(node=>[node.key,node]));
 const located=(node,emit,token)=>{
  const saved=nodes.get(cpLocationNodeKey(node));
  if(!saved)throw Object.assign(new Error('Location prefix exhausted'),{code:'TARGET_LOCATION_MISS'});
  if(!saved.folders)return read(node,emit,token);
  state.replay?.(saved.folders);emit(saved.folders.map(item=>({...item})));return [];
 };
 return cpLocationCollectNative(scope,root,located,...args);
};
const cpLocationRawNative=cpTargetRaw;
cpTargetRaw=async function(share){
 const scope=share.cpTargetDirectory;
 
 // native; its auth token is deliberately not promoted to structural evidence.
 if((!scope||scope.cpCoverageProbe||scope.params.cpFileContextAmbiguous))return cpLocationRawNative(share);
 const context=cpLocationContext(),key=cpLocationKey(scope,share),epoch=cpLocationEpoch(share);
 const fresh=scope.params.refresh||scope.params.forceRefresh;
 let proof=!fresh&&cpLocationRecord(cpRead(key),epoch);
 if(share.provider==='baidu'&&(!proof?.baidu?.uk||!proof?.baidu?.shareid))proof=null;
 scope.cpLocation={proof};
 let catalog;
 try{
  catalog=await cpLocationRawNative(share);cpLocationCheck(context);
  if(proof&&scope.cpTargetObservation?.selected==null)throw Object.assign(new Error('Location did not prove requested episode'),{code:'TARGET_LOCATION_MISS'});
 }catch(error){
  cpLocationCheck(context);
  if(!proof)throw error;
  cpWrite(key,null);
  // Auth/permission/rate-limit and operation failures retain native policy.
  // Only ordinary catalog errors and a completed miss permit root fallback.
  if(scope.cpLocation.denied||!['TARGET_LOCATION_MISS','UPSTREAM_ERROR',undefined].includes(error?.code)||[401,403,429].includes(Number(error?.status))||/cookie|captcha|auth|login|令牌|登录|登錄|验证码|驗證碼/i.test(String(error?.message||'')))throw error;
  scope.cpLocation={proof:null};scope.cpTargetObservation={};
  catalog=await cpLocationRawNative(share);cpLocationCheck(context);proof=null;
 }
 const observation=scope.cpTargetObservation,nodes=observation?.groups?.map(group=>group.location);
 const at=proof?.at??Date.now(),record={at,expires:at+14400000,epoch,nodes};
 if(share.provider==='baidu'){
  const file=catalog.list.find(file=>file.uk&&file.shareid);if(file)record.baidu={uk:String(file.uk),shareid:String(file.shareid)};
 }
 if(observation?.selected>0&&!observation.ambiguous&&!scope.params.cpFileContextAmbiguous&&nodes?.every(Boolean)&&cpLocationRecord(record,epoch)&&epoch===cpLocationEpoch(share)){
  catalog.cpTargetDirectory.location=record;cpWrite(key,record);
  const keys=(cpRead('target-location-keys')||[]).filter(k=>k!==key);keys.push(key);while(keys.length>64)cpWrite(keys.shift(),null);cpWrite('target-location-keys',keys);
 }
 return catalog;
};
if(typeof cpInvalidateCandidateShare==='function'){
 const native=cpInvalidateCandidateShare;cpInvalidateCandidateShare=function(share,...args){cpLocationInvalidate(share);return native(share,...args);};
}
if(typeof cpClearCandidateCache==='function'){
 const native=cpClearCandidateCache;cpClearCandidateCache=function(...args){cpLocationClear();return native(...args);};
}
if(typeof clearRexCatalogCache==='function'){
 const native=clearRexCatalogCache;clearRexCatalogCache=function(...args){cpLocationClear();return native(...args);};
}
if(typeof clearHuajuanCache==='function'){
 const native=clearHuajuanCache;clearHuajuanCache=function(...args){cpLocationClear();return native(...args);};
}
const cpLocationReadNative=cpTargetRead;
cpTargetRead=function(params,share,titles,refresh=false){
 if(refresh||params?.refresh||params?.forceRefresh)cpLocationInvalidate(share);
 return cpLocationReadNative(params,share,titles,refresh);
};
/* target-directory-location-v1:end */

/* shared-catalog-v1:start */
// Fixed descriptor and body slots keep abandoned/contended writes bounded even
// on hosts offering only synchronous get/set. Reserve 192 KiB for 128 bounded
// descriptors, control, fences and keys. Each of 128 body slots uses <64,000
// bytes including its publication token and key. Legacy namespaces are ignored.
const CP_SHARED_CATALOG_NS='catpaw.catalog.v2',CP_SHARED_CATALOG_TTL=86400000,CP_SHARED_CATALOG_BYTES=8*1024*1024-192*1024,CP_SHARED_CATALOG_COUNT=128;
const CP_SHARED_CATALOG_PART_BYTES=63872,CP_SHARED_CATALOG_META_BYTES=1024;
function cpSharedCatalogBytes(text){
 // Native regexp scans avoid a JS callback for every cached JSON character.
 // Each UTF-16 surrogate contributes three bytes, then a valid pair saves two.
 const two=text.length-text.replace(/[\u0080-\u07ff]/g,'').length,three=text.length-text.replace(/[\u0800-\uffff]/g,'').length,paired=text.length-text.replace(/[\ud800-\udbff][\udc00-\udfff]/g,'').length;
 return text.length+two+2*three-paired;
}
// Cache only the byte validation of the last bounded raw value. Read the host
// every time and parse a fresh owned object, so other modules, expiry and local
// mutations remain visible without re-scanning unchanged megabytes in JS.
let cpSharedCatalogByteMemo=null;
function cpSharedCatalogBounded(raw){
 if(typeof raw!=='string'||raw.length>CP_SHARED_CATALOG_BYTES)return false;
 if(cpSharedCatalogByteMemo?.raw===raw)return true;
 if(cpSharedCatalogBytes(raw)>CP_SHARED_CATALOG_BYTES)return false;
 cpSharedCatalogByteMemo={raw};return true;
}
// Only permission/generation control lives here. Binding never loads catalogs.
function cpSharedCatalogState(){
 try{
  if(typeof Widget.sharedCache?.get!=='function'||typeof Widget.sharedCache?.set!=='function')return null;
  const raw=Widget.sharedCache.get(CP_SHARED_CATALOG_NS,'state');
  if(!raw)return {schema:2,generation:'0',permissions:{}};
  if(typeof raw!=='string'||raw.length>CP_SHARED_CATALOG_META_BYTES||!cpSharedCatalogBounded(raw))return null;
  const state=JSON.parse(raw);
  if(state?.schema!==2||typeof state.generation!=='string'||state.generation.length>100||!state.permissions||typeof state.permissions!=='object'||Array.isArray(state.permissions))return null;
  if(Object.keys(state.permissions).length>9||Object.values(state.permissions).some(value=>typeof value!=='boolean'))return null;
  return state;
 }catch(_){return null;}
}
function cpSharedCatalogSave(state){
 try{
  const raw=JSON.stringify(state);
  return cpSharedCatalogBytes(raw)<=CP_SHARED_CATALOG_META_BYTES&&Widget.sharedCache.set(CP_SHARED_CATALOG_NS,'state',raw)!==false;
 }catch(_){return false;}
}
function cpSharedCatalogSlot(key){return parseInt(key.slice(0,8),16)%CP_SHARED_CATALOG_COUNT;}
function cpSharedCatalogRecord(slot){
 try{
  const raw=Widget.sharedCache.get(CP_SHARED_CATALOG_NS,'record:'+slot);
  if(typeof raw!=='string'||raw.length>CP_SHARED_CATALOG_META_BYTES||cpSharedCatalogBytes(raw)>CP_SHARED_CATALOG_META_BYTES)return null;
  const entry=JSON.parse(raw);
  if(!entry||typeof entry.key!=='string'||!/^[a-f0-9]{40}$/.test(entry.key)||cpSharedCatalogSlot(entry.key)!==slot||typeof entry.share!=='string'||!/^[a-f0-9]{40}$/.test(entry.share))return null;
  if(typeof entry.token!=='string'||!/^[\x20-\x7e]{1,64}$/.test(entry.token)||typeof entry.epoch!=='string'||entry.epoch.length>200)return null;
  if(!Number.isFinite(entry.at)||entry.at>Date.now()||entry.expires-entry.at!==CP_SHARED_CATALOG_TTL||!Number.isFinite(entry.used))return null;
  if(entry.verifiedAt!==undefined&&(!Number.isFinite(entry.verifiedAt)||entry.verifiedAt<entry.at||entry.verifiedAt>Date.now()))return null;
  if(!Array.isArray(entry.parts)||!entry.parts.length||entry.parts.length>CP_SHARED_CATALOG_COUNT||new Set(entry.parts).size!==entry.parts.length||entry.parts.some(part=>!Number.isInteger(part)||part<0||part>=CP_SHARED_CATALOG_COUNT))return null;
  return {...entry,slot};
 }catch(_){return null;}
}
function cpSharedCatalogRecords(){
 const entries=[];
 for(let slot=0;slot<CP_SHARED_CATALOG_COUNT;slot++){
  const entry=cpSharedCatalogRecord(slot);
  if(entry)entries.push(entry);
 }
 return entries;
}
// Keep the original catalog timestamp immutable so body chunks never need to
// be rewritten when a selected file succeeds. Existing v2 records have no lease.
function cpSharedCatalogExpires(entry){
 return (entry.verifiedAt??entry.at)+CP_SHARED_CATALOG_TTL;
}
function cpSharedCatalogCurrent(catalog){
 const stamp=catalog?.cpSharedCatalog,state=cpSharedCatalogState();
 if(!stamp||!state||stamp.schema!==2||typeof stamp.key!=='string'||
    !/^[a-f0-9]{40}$/.test(stamp.key)||typeof stamp.share!=='string'||
    stamp.epoch!==cpSharedCatalogEpoch(state,stamp.share))return null;
 const entry=cpSharedCatalogRecord(cpSharedCatalogSlot(stamp.key));
 if(!entry||entry.token!==stamp.token||entry.key!==stamp.key||entry.share!==stamp.share||entry.epoch!==stamp.epoch||
    entry.at!==stamp.at||entry.expires!==stamp.expires||cpSharedCatalogExpires(entry)<=Date.now())return null;
 return entry;
}
function cpSharedCatalogObserve(catalog,entry,share){
 const owner=cpResourceOwner?.moduleQuota?.parent||cpResourceOwner;
 if(!owner&&!share)return;
 entry=entry||cpSharedCatalogCurrent(catalog);
 if(!entry)return;
 // Manual episode links resolve in a later owner or VM. Carry only bounded
 // provenance; the later getter must still verify the current payload/file.
 if((!owner||owner.manual)&&share){
  const lease={...catalog.cpSharedCatalog,token:entry.token,identity:cpMatchingCatalogIdentity(share)};
  for(const file of catalog.list)file.cpCatalogLease=lease;
 }
 if(!owner)return;
 const observations=owner.catalogObservations||(owner.catalogObservations=new Map());
 observations.set(entry.key,{entry,catalog});
 if(observations.size>CP_SHARED_CATALOG_COUNT)observations.delete(observations.keys().next().value);
}
function cpSharedCatalogWrite(key,value){
 try{return Widget.sharedCache.set(CP_SHARED_CATALOG_NS,key,value)!==false;}catch(_){return false;}
}
function cpSharedCatalogChunks(raw){
 const chunks=[];
 while(raw.length&&chunks.length<CP_SHARED_CATALOG_COUNT){
  let end=Math.min(raw.length,CP_SHARED_CATALOG_PART_BYTES);
  if(cpSharedCatalogBytes(raw.slice(0,end))>CP_SHARED_CATALOG_PART_BYTES){
   let lower=1,upper=end;
   while(lower<upper){
    const middle=Math.ceil((lower+upper)/2);
    if(cpSharedCatalogBytes(raw.slice(0,middle))<=CP_SHARED_CATALOG_PART_BYTES)lower=middle;
    else upper=middle-1;
   }
   end=lower;
  }
  chunks.push(raw.slice(0,end));raw=raw.slice(end);
 }
 return raw.length?null:chunks;
}
function cpSharedCatalogReadRecord(entry){
 try{
  let raw='';
  const prefix=entry.token+'\n';
  for(const part of entry.parts){
   const chunk=Widget.sharedCache.get(CP_SHARED_CATALOG_NS,'part:'+part);
   if(typeof chunk!=='string'||chunk.length>64000||!chunk.startsWith(prefix)||cpSharedCatalogBytes(chunk)>64000)return null;
   raw+=chunk.slice(prefix.length);
  }
  if(!cpSharedCatalogBounded(raw))return null;
  return JSON.parse(raw);
 }catch(_){return null;}
}
function cpSharedCatalogBindRecord(catalog,entry){
 const stamp=catalog?.cpSharedCatalog;
 if(!stamp||stamp.schema!==2||stamp.share!==entry.share||stamp.key!==entry.key||
    stamp.epoch!==entry.epoch||stamp.at!==entry.at||stamp.expires!==entry.expires)return false;
 // Legacy v2 bodies remain readable. Their part tokens bind this owned copy
 // to one publication before it can prove a later selected playback result.
 stamp.token=entry.token;
 return true;
}
function cpSharedCatalogNonce(){return String(Date.now())+':'+Math.random();}
function cpSharedCatalogShare(share){
 const provider=share.provider||'quark',id=String(share.shareId||'').trim();
 return baiduSha1(JSON.stringify([provider,provider==='baidu'?baiduShortId(id):id,String(share.passcode||'')]));
}
function cpSharedCatalogFence(key='fence'){
 try{const value=Widget.sharedCache.get(CP_SHARED_CATALOG_NS,key);return value==null||value===''?'0':typeof value==='string'&&/^[\x20-\x7e]{1,64}$/.test(value)?value:null;}catch(_){return null;}
}
function cpSharedCatalogFenceBump(key='fence'){
 // The counter also distinguishes repeated invalidations under a fixed clock.
 const previous=cpSharedCatalogFence(key),count=Number(previous?.split(':').at(-1)),next=cpSharedCatalogNonce()+':'+(Number.isSafeInteger(count)&&count>=0&&count<Number.MAX_SAFE_INTEGER?count+1:1);
 try{return Widget.sharedCache.set(CP_SHARED_CATALOG_NS,key,next)!==false&&cpSharedCatalogFence(key)===next;}catch(_){return false;}
}
function cpSharedCatalogShard(share){return 'fence:'+parseInt(share.slice(0,8),16)%128;}
function cpSharedCatalogEpoch(state,share){
 if(typeof share!=='string'||!/^[a-f0-9]{40}$/.test(share))return null;
 const global=cpSharedCatalogFence(),shard=cpSharedCatalogFence(cpSharedCatalogShard(share));
 return state&&global!==null&&shard!==null?JSON.stringify([global,shard]):null;
}
function cpSharedCatalogInvalidate(share){
 // Missing/unreadable shared storage retains the native local-cache fallback.
 // A functioning read store must acknowledge mandatory invalidation by readback.
 if(!cpSharedCatalogState())return;
 const key=share&&cpSharedCatalogShare(share);
 if(!cpSharedCatalogFenceBump(key?cpSharedCatalogShard(key):'fence')){
  const error=new Error('共享目录缓存清理失败，请重试');error.code='CATALOG_CACHE_INVALIDATION_FAILED';throw error;
 }
 for(const entry of cpSharedCatalogRecords()){
  if(!key||entry.share===key)cpSharedCatalogWrite('record:'+entry.slot,'');
 }
}
// Cleanup after a native failure cannot replace that already-decided error.
// Explicit clear, refresh and permission changes still require durable fences.
function cpSharedCatalogCleanup(share){try{cpSharedCatalogInvalidate(share);}catch(_){}}
function cpSharedCatalogPermission(provider){
 const state=cpSharedCatalogState();
 if(!state)return;
 let changed=false,invalidate=false;
 for(const drive of provider?[provider]:['quark', 'baidu', 'uc', '115', '123', 'guangya', 'yidong']){
  const enabled=!!cpDriveEnabled(drive);
  if(state.permissions[drive]!==enabled){
   invalidate=invalidate||state.permissions[drive]!==undefined;
   state.permissions[drive]=enabled;changed=true;
  }
 }
 if(invalidate){cpSharedCatalogInvalidate();state.generation=cpSharedCatalogNonce();}
 if(changed)cpSharedCatalogSave(state);
}
// Public resource binding runs even when disabled providers are filtered before
// catalog dispatch. Observe that transition so re-enabling cannot reuse it.
const cpSharedBindNative=bindForwardParams;
bindForwardParams=function(...args){
 const value=cpSharedBindNative.apply(this,args);
 try{cpSharedCatalogPermission();return value;}
 // Permission observation reads the synchronous account memo after the native
 // bind reset. Preserve that boundary for the next same-turn account binding.
 finally{if(typeof cpColdResetConfig==='function')cpColdResetConfig();}
};
function cpSharedCatalogContract(params,titles){
 const scope=cpTargetScope(params,titles);
 return [params?.type||'tv',scope?.params.season||params?.season||null,scope?.titles||cpRelevanceTitles(params||{}).concat(titles||[]),params?.tmdbId||params?.tmdbID||'',cpRequestedYear(params||{}),params?.cpFileContextTitle||'',params?.cpFileContextSeason??null,!!params?.cpFileContextAmbiguous];
}
// Saved candidate catalogs and structural hints from the old directory schema
// must reread native facts. Keep the owning-drive account identity underneath.
const cpSharedMatchingIdentityNative=cpMatchingCatalogIdentity;
cpMatchingCatalogIdentity=function(share){return 'catalog-v2:'+cpSharedMatchingIdentityNative(share);};
function cpSharedCatalogKey(params,share,titles){return baiduSha1(JSON.stringify([cpMatchingCatalogIdentity(share),cpSharedCatalogShare(share),cpSharedCatalogContract(params,titles)]));}
function cpSharedCatalogFile(file){
 return !!file&&typeof file==='object'&&!Array.isArray(file)&&
  (typeof file.fid==='string'&&!!file.fid.trim()||typeof file.fid==='number'&&Number.isFinite(file.fid))&&
  (typeof file.shareId==='string'&&!!file.shareId.trim()||typeof file.shareId==='number'&&Number.isFinite(file.shareId))&&
  typeof file.file_name==='string'&&!!file.file_name.trim()&&
  ['path','parentPath','cpFileContextTitle'].every(key=>file[key]===undefined||typeof file[key]==='string');
}
function cpSharedCatalogValid(catalog){
 if(!catalog||!Array.isArray(catalog.list)||!catalog.list.length||!catalog.list.every(cpSharedCatalogFile))return false;
 const coverage=catalog.cpTargetDirectory;
 if(coverage!==undefined&&(!coverage||typeof coverage!=='object'||Array.isArray(coverage)||typeof coverage.completeShare!=='boolean'||!Number.isFinite(coverage.expires)||!coverage.completeShare&&(typeof coverage.key!=='string'||typeof coverage.reuseKey!=='string')||coverage.reusable!==undefined&&typeof coverage.reusable!=='boolean'))return false;
 const directories=coverage?.directories;
 return directories===undefined||Array.isArray(directories)&&directories.every(directory=>directory&&Array.isArray(directory.list)&&directory.list.every(cpSharedCatalogFile));
}
function cpSharedCatalogMatches(catalog,params,titles){
 if(!cpSharedCatalogValid(catalog))return null;
 const usable=cpSharedTargetCachedNative(catalog,params,titles);if(!usable||!Array.isArray(usable.list)||!usable.list.length)return null;
 const names=cpRelevanceTitles(params||{}).concat(titles||[]);
 if(params?.type==='movie')return usable.list.some(file=>cpMovieVideoMatches(file,params,names))?usable:null;
 if(Number(params?.episode)>0)return usable.list.some(file=>cpEpisodeVideoMatches(file,params,names))?usable:null;
 return usable;
}
function cpSharedCatalogGet(params,share,titles){
 if(params?.refresh||params?.forceRefresh||!cpDriveEnabled(share.provider)||cpBlockedProviders.has(share.provider))return null;
 const state=cpSharedCatalogState();
 if(!state)return null;
 const key=cpSharedCatalogKey(params,share,titles),wholeKey=cpSharedCatalogKey({},share,[]);
 let entry=cpSharedCatalogRecord(cpSharedCatalogSlot(key));
 if(entry?.key!==key){
  entry=cpSharedCatalogRecord(cpSharedCatalogSlot(wholeKey));
  if(entry?.key!==wholeKey)return null;
 }
 if(cpSharedCatalogExpires(entry)<=Date.now()||entry.epoch!==cpSharedCatalogEpoch(state,entry.share))return null;
 const stored=cpSharedCatalogReadRecord(entry);
 if(!cpSharedCatalogBindRecord(stored,entry))return null;
 if(entry.key===wholeKey&&entry.key!==key&&stored.cpTargetDirectory)return null;
 if(stored.cpTargetDirectory)stored.cpTargetDirectory.expires=cpSharedCatalogExpires(entry);
 let catalog;
 try{catalog=cpSharedCatalogMatches(stored,params,titles);}catch(_){return null;}
 if(!catalog)return null;
 // Touch only this descriptor. Token validation makes a concurrent eviction or
 // overwritten descriptor a miss, including across independently running VMs.
 const current=cpSharedCatalogRecord(entry.slot);
 if(current?.token!==entry.token)return null;
 if(!cpSharedCatalogWrite('record:'+entry.slot,JSON.stringify({...current,used:Date.now()}))){
  cpSharedCatalogFenceBump(cpSharedCatalogShard(entry.share));return null;
 }
 const published=cpSharedCatalogRecord(entry.slot);
 if(entry.epoch!==cpSharedCatalogEpoch(cpSharedCatalogState(),entry.share)||published?.token!==entry.token)return null;
 cpSharedCatalogObserve(catalog,published,share);return catalog;
}
function cpSharedCatalogPut(params,share,titles,catalog,context,epoch){
 cpLocationCheck(context);
 if(context.resource?.closed||share.cpB8ReadToken?.cancelled||share.cpTargetDirectory?.cpTargetReadToken?.cancelled||!cpDriveEnabled(share.provider)||cpBlockedProviders.has(share.provider))return;
 const state=cpSharedCatalogState(),id=cpSharedCatalogShare(share);
 if(!state||epoch===null||epoch!==cpSharedCatalogEpoch(state,id)||!cpSharedCatalogMatches(catalog,{...params,refresh:false,forceRefresh:false},titles))return;
 const key=cpSharedCatalogKey(params,share,titles),at=Date.now();
 if(catalog.cpSharedCatalog?.schema===2&&catalog.cpSharedCatalog.epoch===epoch)return;
 // Persist only catalog metadata; never signed URLs or media payloads.
 let copy;
 try{copy=JSON.parse(JSON.stringify(catalog,(name,value)=>name==='cpCatalogLease'||/(?:url|thumbnail|cover|poster|backdrop|blob|base64)/i.test(name)?undefined:value));}catch(_){return;}
 copy.cpSharedCatalog={schema:2,share:id,epoch,key,at,expires:at+CP_SHARED_CATALOG_TTL};
 if(copy.cpTargetDirectory)copy.cpTargetDirectory.expires=at+CP_SHARED_CATALOG_TTL;
 const chunks=cpSharedCatalogChunks(JSON.stringify(copy));
 if(!chunks)return;
 const slot=cpSharedCatalogSlot(key),records=cpSharedCatalogRecords();
 const retained=records.filter(entry=>entry.slot!==slot&&cpSharedCatalogExpires(entry)>at&&entry.epoch===cpSharedCatalogEpoch(state,entry.share)).sort((a,b)=>b.used-a.used);
 const discarded=records.filter(entry=>!retained.includes(entry));
 let occupied=new Set(retained.flatMap(entry=>entry.parts));
 while(CP_SHARED_CATALOG_COUNT-occupied.size<chunks.length){
  discarded.push(retained.pop());occupied=new Set(retained.flatMap(entry=>entry.parts));
 }
 // Remove old publication before replacing any body bytes. Partial writes
 // cannot retain an earlier successful observation of this directory.
 for(const entry of discarded){
  if(!cpSharedCatalogWrite('record:'+entry.slot,'')){cpSharedCatalogFenceBump(cpSharedCatalogShard(id));return;}
 }
 const parts=[];
 for(let offset=0;parts.length<chunks.length&&offset<CP_SHARED_CATALOG_COUNT;offset++){
  const part=(slot+offset)%CP_SHARED_CATALOG_COUNT;
  if(!occupied.has(part))parts.push(part);
 }
 const token=cpSharedCatalogNonce(),entry={key,share:id,epoch,at,expires:at+CP_SHARED_CATALOG_TTL,used:at,token,parts};
 for(let index=0;index<parts.length;index++){
  if(!cpSharedCatalogWrite('part:'+parts[index],token+'\n'+chunks[index])){cpSharedCatalogFenceBump(cpSharedCatalogShard(id));return;}
 }
 if(epoch!==cpSharedCatalogEpoch(cpSharedCatalogState(),id))return;
 const raw=JSON.stringify(entry);
 if(cpSharedCatalogBytes(raw)>CP_SHARED_CATALOG_META_BYTES||!cpSharedCatalogWrite('record:'+slot,raw)){cpSharedCatalogFenceBump(cpSharedCatalogShard(id));return;}
 // The independent descriptor is the publication point. Read its token and
 // fences again before granting the in-memory native catalog a shared clock.
 if(epoch===cpSharedCatalogEpoch(cpSharedCatalogState(),id)&&cpSharedCatalogRecord(slot)?.token===token){catalog.cpSharedCatalog={...copy.cpSharedCatalog,token};cpSharedCatalogObserve(catalog,undefined,share);}
}
const cpSharedTargetCachedNative=cpTargetCached;
cpTargetCached=function(catalog,params,titles){
 const stamp=catalog?.cpSharedCatalog;
 // Legacy native indexes have no trustworthy shared observation clock.
 if(!stamp&&cpSharedCatalogState())return null;
 if(stamp){
  const entry=cpSharedCatalogCurrent(catalog);if(!entry)return null;
  if(catalog.cpTargetDirectory)catalog={...catalog,cpTargetDirectory:{...catalog.cpTargetDirectory,expires:cpSharedCatalogExpires(entry)}};
 }
 const usable=cpSharedTargetCachedNative(catalog,params,titles);
 if(usable)cpSharedCatalogObserve(usable);return usable;
};
// The shared lookup above is the completed-catalog authority. Legacy native
// whole snapshots carry no reliable observation age once shared entries expire
// or are evicted; never promote them into a new successful-read lifetime. A targeted
// miss proceeds straight to the native directory reader, whose structural
// location hints still require fresh file pages. There is no second traversal.
// When shared storage cannot participate, retain the existing native fallback;
// admission is disabled in that case, so it cannot acquire a new shared clock.
const cpSharedWholeNative=cpTargetWholeCache;
cpTargetWholeCache=function(share){return cpSharedCatalogState()?null:cpSharedWholeNative(share);};
const cpSharedTargetReadNative=cpTargetRead;
const cpSharedInvalidateNative=typeof cpInvalidateCandidateShare==='function'?cpInvalidateCandidateShare:null;
const cpSharedObserved=new Map();
function cpSharedCatalogNativeInvalidate(share){
 if(cpSharedInvalidateNative)cpSharedInvalidateNative(share);
 else{cpLocationInvalidate(share);cpB8DiscardCatalog(cpIsNewPan(share.provider)?cpNewPanCatalogKey(share):qpShareCatalogKey(share));}
}
cpTargetRead=async function(params,share,titles=[],refresh=false){
 const context=cpLocationContext();cpLocationCheck(context);cpSharedCatalogPermission(share.provider);
 const id=cpSharedCatalogShare(share);let fresh=refresh||params?.refresh||params?.forceRefresh;
 if(fresh)cpSharedCatalogInvalidate(share);
 const state=cpSharedCatalogState(),before=cpSharedCatalogEpoch(state,id);
 if(!fresh){const cached=cpSharedCatalogGet(params,share,titles);if(cached){cpLocationCheck(context);return cached;}
  // Scoped native reads already bypass whole snapshots while shared storage
  // participates. Whole reads discard their native snapshot in their wrapper.
  // Neither path needs a full descriptor scan to establish a cache miss.
 }
 if(fresh||before&&before!==cpSharedObserved.get(id)&&before!=='["0","0"]')cpSharedCatalogNativeInvalidate(share);
 cpSharedObserved.delete(id);cpSharedObserved.set(id,before);if(cpSharedObserved.size>CP_SHARED_CATALOG_COUNT)cpSharedObserved.delete(cpSharedObserved.keys().next().value);
 try{
  const input=fresh?{...params,forceRefresh:true}:params;
  const pending=cpSharedTargetReadNative(input,share,titles,!!fresh);
  // Native explicit refresh invalidates synchronously before dispatch.
  const epoch=cpSharedCatalogEpoch(cpSharedCatalogState(),id),catalog=await pending;
  cpLocationCheck(context);
  cpSharedCatalogPut(params,share,titles,catalog,context,epoch);return catalog;
 }catch(error){if(error?.code==='SHARE_EXPIRED')cpSharedCatalogCleanup(share);throw error;}
};
if(cpSharedInvalidateNative)cpInvalidateCandidateShare=function(share,...args){cpSharedCatalogInvalidate(share);return cpSharedInvalidateNative(share,...args);};
for(const name of ['cpClearCandidateCache','clearRexCatalogCache','clearHuajuanCache']){
 const native=name==='cpClearCandidateCache'?typeof cpClearCandidateCache==='function'&&cpClearCandidateCache:name==='clearRexCatalogCache'?typeof clearRexCatalogCache==='function'&&clearRexCatalogCache:typeof clearHuajuanCache==='function'&&clearHuajuanCache;
 if(!native)continue;const clear=function(...args){cpSharedCatalogInvalidate();return native(...args);};
 if(name==='cpClearCandidateCache')cpClearCandidateCache=clear;else if(name==='clearRexCatalogCache')clearRexCatalogCache=clear;else clearHuajuanCache=clear;
}
// Native Quanpan checks retain their own site/access provenance. Successful
// speculative readers can publish only after the foreground check accepts them.
const cpSharedCheckedNative=cpB8CheckedCatalog;
cpB8CheckedCatalog=async function(share,cached,site,keyword,params,titles=[]){
 const context=cpLocationContext();cpLocationCheck(context);cpSharedCatalogPermission(share.provider);
 const epoch=cpSharedCatalogEpoch(cpSharedCatalogState(),cpSharedCatalogShare(share));
 try{
  const result=await cpSharedCheckedNative(share,cached||cpSharedCatalogGet(params,share,titles),site,keyword,params,titles);cpLocationCheck(context);
  if(['bad','invalid','expired'].includes(result.checked?.validity))cpSharedCatalogInvalidate(share);
  else if(result.catalog)cpSharedCatalogPut(params,result.checked||share,titles,result.catalog,context,epoch);
  return result;
 }catch(error){if(error?.code==='SHARE_EXPIRED')cpSharedCatalogCleanup(share);throw error;}
};

// Direct detail browsing requests a completed whole share, independently of a
// title/episode selection. Targeted or speculative inputs remain owned by the
// foreground wrappers above and cannot publish ahead of native admission.
for(const name of ['rexShareCatalog','huajuanShareCatalog']){
 const native=name==='rexShareCatalog'?typeof rexShareCatalog==='function'&&rexShareCatalog:typeof huajuanShareCatalog==='function'&&huajuanShareCatalog;
 if(!native)continue;
 const read=async function(share,...args){
  if(share.cpTargetDirectory||share.cpB8ReadToken)return native(share,...args);
  const context=cpLocationContext();cpLocationCheck(context);cpSharedCatalogPermission(share.provider);
  const fresh=args[0]===true;if(fresh)cpSharedCatalogInvalidate(share);
  if(!fresh){const cached=cpSharedCatalogGet({},share,[]);if(cached){cpLocationCheck(context);return cached;}}
  // A shared-cache miss may still have a longer-lived native snapshot.
  // Discard that snapshot before reading a new complete catalog.
  if(cpSharedCatalogState())cpSharedCatalogNativeInvalidate(share);
  const epoch=cpSharedCatalogEpoch(cpSharedCatalogState(),cpSharedCatalogShare(share));
  try{const catalog=await native(share,...args);cpLocationCheck(context);cpSharedCatalogPut({},share,[],catalog,context,epoch);return catalog;}
  catch(error){if(error?.code==='SHARE_EXPIRED')cpSharedCatalogCleanup(share);throw error;}
 };
 if(name==='rexShareCatalog')rexShareCatalog=read;else huajuanShareCatalog=read;
}
if(typeof qpInvalidateShareCatalog==='function'){
 const native=qpInvalidateShareCatalog;qpInvalidateShareCatalog=function(share,...args){cpSharedCatalogInvalidate(share);return native(share,...args);};
}

// A directory lookup alone proves no current file availability. Carry exact
// successful file observations to the existing final playback boundary. The
// quota parent survives its closed video child, while canceled owners cannot
// reach this commit. Only small descriptor metadata changes on renewal.
const cpSharedCatalogResolveNative=cpPlaybackResolveInOwner;
cpPlaybackResolveInOwner=async function(info,issues,owner){
 const rows=await cpSharedCatalogResolveNative(info,issues,owner);
 cpResourceCheck(owner);
 const parent=owner?.moduleQuota?.parent||owner,video=info.videoInfo||{};
 if(!parent||!Array.isArray(rows)||!rows.some(row=>/^https?:\/\//i.test(row?.url||'')))return rows;
 const share={provider:info.provider||'quark',shareId:video.shareId,passcode:video.passcode||''};
 const id=cpSharedCatalogShare(share);
 const lease=video.cpCatalogLease;
 if(parent.manual&&lease?.identity===cpMatchingCatalogIdentity(share)){
  const entry=cpSharedCatalogCurrent({cpSharedCatalog:lease});
  if(entry?.token===lease.token&&entry.share===id){
   const catalog=cpSharedCatalogReadRecord(entry);
   if(cpSharedCatalogValid(catalog)&&cpSharedCatalogBindRecord(catalog,entry)&&
      cpSharedCatalogCurrent(catalog)?.token===entry.token)cpSharedCatalogObserve(catalog,entry);
  }
 }
 for(const {entry,catalog} of parent.catalogObservations?.values()||[]){
  if(entry.share!==id||!catalog.list.some(file=>String(file.fid)===String(video.fid)&&file.file_name===video.file_name))continue;
  const proofs=parent.catalogPlayback||(parent.catalogPlayback=[]);
  proofs.push({
   entry,share,identity:cpMatchingCatalogIdentity(share),urls:rows.map(row=>row.url),
   file:JSON.stringify([share.provider,String(video.shareId),String(video.fid)]),quota:owner.moduleQuota
  });
 }
 return rows;
};
const cpSharedCatalogCompleteNative=cpPlaybackComplete;
cpPlaybackComplete=async function(owner,rows){
 const result=await cpSharedCatalogCompleteNative(owner,rows);
 cpResourceCheck(owner);
 const urls=new Set(Array.isArray(result)?result.map(row=>row.url||row.videoUrl):[]),now=Date.now();
 for(const proof of owner.catalogPlayback||[]){
  const {entry,share,quota}=proof;
  if(!proof.urls.some(url=>urls.has(url))||quota?.rows.length&&!quota.shares.has(proof.file)||
     !cpDriveEnabled(share.provider)||cpBlockedProviders.has(share.provider)||
     owner.betaExpired?.has(JSON.stringify([share.provider,share.shareId]))||
     proof.identity!==cpMatchingCatalogIdentity(share))continue;
  const current=cpSharedCatalogRecord(entry.slot),state=cpSharedCatalogState();
  if(!current||current.token!==entry.token||current.key!==entry.key||current.epoch!==entry.epoch||
     !state||entry.epoch!==cpSharedCatalogEpoch(state,entry.share)||
     cpSharedCatalogExpires(current)<=now||now<=(current.verifiedAt??current.at))continue;
  cpResourceCheck(owner);
  const raw=JSON.stringify({...current,verifiedAt:now});
  if(cpSharedCatalogBytes(raw)<=CP_SHARED_CATALOG_META_BYTES)cpSharedCatalogWrite('record:'+entry.slot,raw);
 }
 delete owner.catalogPlayback;delete owner.catalogObservations;
 return result;
};
/* shared-catalog-v1:end */

/* matching-pipeline-v1:start */

function cpCreateMatchingPhase() {
  return {
    aliases: false,
    index: null,
    catalogs: new Map(),
    attempts: new Map(),
    resolved: new Set(),
    deadShares: new Set(),
    discoveryFailed: false
  };
}
function cpMatchingCandidateBudget(tier) {
  return ({1: 3, 2: 4, 3: 6, 5: 8})[Number(tier)] || 4;
}
function cpCreateMatchingQuota(options) {
  const groups = new Map(), seen = new Set(), quotas = new Map(), capacities = new Map();
  const owner = options.context.resource.moduleQuota;
  const baseBudget = cpMatchingCandidateBudget(options.limit());
  const extra = cpShared()?.candidateFailureFallback === 'disabled' ? 0 : 1;
  const allocation = owner.candidateAllocation || {limits: new Map(), candidates: new Map(), primary: new Map(), fallback: new Map()};
  owner.candidateAllocation = allocation;
  const {limits, candidates, primary, fallback} = allocation;
  let planned = false, publicCards = false, complete = false, closed = false, discoveryError = null;
  const keys = (map, provider) => {
    if (!map.has(provider)) map.set(provider, new Set());
    return map.get(provider);
  };
  const plan = () => {
    const available = new Map([...candidates].map(([provider, entries]) => [provider, entries.size]));
    for (const [provider, capacity] of capacities) available.set(provider, Math.max(capacity, available.get(provider) || 0));
    for (const [provider] of available) if (options.blocked(provider)) available.set(provider, 0);
    limits.clear();
    let selected = 0;
    for (const [provider, entries] of primary) {
      limits.set(provider, entries.size);
      selected += entries.size;
      available.set(provider, Math.max(available.get(provider) || 0, entries.size));
    }
    const providers = [...available].filter(([, capacity]) => capacity > 0);
    // Started attempts retain their slots. A newly discovered drive still gets
    // its first slot without holding ready shares behind unrelated site I/O.
    for (const [provider] of providers) {
      if (!limits.get(provider)) {
        limits.set(provider, 1);
        selected++;
      }
    }
    const total = providers.reduce((count, [, capacity]) => count + capacity, 0);
    const target = Math.min(total, Math.max(baseBudget, providers.length));
    while (selected < target) {
      const ordered = providers.slice().sort(([left], [right]) => (limits.get(left) || 0) - (limits.get(right) || 0));
      for (const [provider, capacity] of ordered) {
        const count = limits.get(provider) || 0;
        if (selected < target && count < capacity) {
          limits.set(provider, count + 1);
          selected++;
        }
      }
    }
    planned = true;
  };
  const feed = (provider, entry) => {
    if (!limits.get(provider) || options.blocked(provider)) return;
    if (!quotas.has(provider)) {
      quotas.set(provider, cpSuccessQuota({counts: options.counts, limit: () => limits.get(provider),
        blocked: options.blocked, check: options.check, stopped: options.stopped}));
    }
    quotas.get(provider).offer(provider, entry.key, entry.work);
  };
  const feedGroups = () => {
    const batches = [...groups].map(([provider, entries]) => entries.slice(0, (limits.get(provider) || 0) + extra).map(entry => ({provider, ...entry})));
    // Interleave all selected shares without awaiting an earlier share.
    while (batches.some(batch => batch.length)) {
      for (const batch of batches) {
        const entry = batch.shift();
        if (entry) feed(entry.provider, entry);
      }
    }
  };
  return {
    has: key => seen.has(key),
    successes: provider => quotas.get(provider)?.successes(provider) || 0,
    claim(provider, key) {
      if (!limits.get(provider)) return false;
      const primaries = keys(primary, provider), spares = keys(fallback, provider);
      if (primaries.has(key) || spares.has(key)) return true;
      if (primaries.size < (limits.get(provider) || 0)) primaries.add(key);
      else if (extra && !spares.size) spares.add(key);
      else return false;
      return true;
    },
    collect(provider) {
      return !closed && !owner.full && !options.blocked(provider) && (groups.get(provider)?.length || 0) < baseBudget + extra;
    },
    prepareShares() {
      if (closed || owner.full) return;
      plan();
      complete = false;
      feedGroups();
    },
    // Site cards may identify their drive before exposing the share URL.
    prepare(rows, append = false) {
      if (closed) return;
      publicCards = true;
      if (!append) capacities.clear();
      const references = new Map();
      for (const row of rows) {
        if (!row.provider || options.blocked(row.provider)) continue;
        const reference = row.id || row.link || row;
        keys(references, row.provider).add(reference);
      }
      for (const [provider, entries] of references) capacities.set(provider, entries.size);
      plan();
      complete = false;
      feedGroups();
    },
    finished(provider) {
      if (closed) return;
      capacities.set(provider, candidates.get(provider)?.size || 0);
      plan();
      feedGroups();
    },
    canRead(provider) {
      const capacity = planned && publicCards && limits.size ? limits.get(provider) || 0 : baseBudget;
      return !owner.full && (!complete || !limits.size) && capacity > 0 && !options.blocked(provider) && (groups.get(provider)?.length || 0) < capacity + extra;
    },
    offer(provider, key, work) {
      if (closed || seen.has(key) || options.blocked(provider)) return;
      seen.add(key);
      keys(candidates, provider).add(key);
      if (!groups.has(provider)) groups.set(provider, []);
      const entries = groups.get(provider), entry = {key, work};
      entries.push(entry);
      if (planned && publicCards && entries.length <= (limits.get(provider) || 0) + extra) feed(provider, entry);
    },
    sync() {
      for (const quota of quotas.values()) quota.sync();
      if (complete) for (const provider of groups.keys()) options.counts.set(provider, Number(options.limit()));
    },
    failure: () => discoveryError,
    stopDiscovery: error => { discoveryError = discoveryError || error; },
    async drain() {
      if (closed) return;
      options.check();
      plan();
      feedGroups();
      complete = true;
      await Promise.all([...quotas.values()].map(quota => quota.drain()));
      this.sync();
      options.check();
    },
    async close() {
      closed = true;
      groups.clear();
      await Promise.allSettled([...quotas.values()].map(quota => quota.close()));
    }
  };
}
function cpCreateMatchingRun(options) {
  if (typeof cpInstallMatchingReads === 'function')
    cpInstallMatchingReads();
  if (typeof cpInstallMatchingCatalogStream === 'function')
    cpInstallMatchingCatalogStream();
  // The caller supplies its captured protocol context. Pending work stays owned by that invocation.
  const context = options.context;
  const tasks = [];
  const pending = new Map();
  let scheduled = false, closed = false;
  const dispatch = () => {
    scheduled = false;
    const queues = [...pending.values()];
    pending.clear();
    while (queues.some(queue => queue.length)) {
      for (const queue of queues) {
        const start = queue.shift();
        if (start)
          start();
      }
    }
  };
  const claimed = new Set();
  const check = () => options.check(context);
  const dynamic = !!context.resource?.moduleQuota;
  const quotaOptions = Object.assign({}, options, { check });
  const quota = dynamic ? cpCreateMatchingQuota(quotaOptions) : cpSuccessQuota(quotaOptions);
  let offered = 0;
  return {
    context,
    counts: options.counts,
    claimed,
    tasks,
    quota,
    check,
    prepare: (rows, append) => { if (dynamic) quota.prepare(rows, append); },
    finished: provider => { if (dynamic) quota.finished(provider); },
    prepareShares: () => { if (dynamic) quota.prepareShares(); },
    canCollect: provider => dynamic ? quota.collect(provider) : (options.counts.get(provider) || 0) < Number(options.limit()),
    canRead: provider => dynamic ? quota.canRead(provider) : (options.counts.get(provider) || 0) < Number(options.limit()),
    offer(provider, key, work) {
      const ordinal = offered++;
      quota.offer(provider, key, () => {
        check();
        claimed.add(key);
        const order = dynamic ? ordinal : tasks.length;
        const task = new Promise((resolve, reject) => {
          if (!pending.has(provider))
            pending.set(provider, []);
          pending.get(provider).push(() => {
            Promise.resolve().then(() => {
              check();
              if (closed || options.stopped() || options.blocked(provider))
                return false;
              if (options.attempts) {
                const attempts = options.attempts.get(provider) || new Set();
                const extra = cpShared()?.candidateFailureFallback === 'disabled' ? 0 : 1;
                if (dynamic ? !quota.claim(provider, key) : !attempts.has(key) && attempts.size >= Number(options.limit()) + extra)
                  return 'skip';
                attempts.add(key);
                options.attempts.set(provider, attempts);
              }
              return work(order);
            }).then(resolve, reject);
          });
          if (!scheduled) {
            scheduled = true;
            Promise.resolve().then(dispatch);
          }
        });
        tasks.push(task);
        return task;
      });
    },
    sequence(chains, key, work) {
      const previous = chains.get(key) || Promise.resolve();
      const task = previous.then(() => {
        check();
        return work();
      });
      chains.set(key, task.catch(() => {
      }));
      return task;
    },
    async drain() {
      await quota.drain();
      await Promise.allSettled(tasks);
      check();
    },
    async close() {
      closed = true;
      await quota.close();
      await Promise.allSettled(tasks);
    }
  };
}
function cpCreateEmbeddedCandidateConsumer({params, index, state, run, sources, onSource, phase}) {
  // Embedded sites select one native target per share and retain their source callback contract.
  const shareChains = new Map(), resolveChains = new Map(), deadShares = state.deadShares;
  const submit = (candidate, cached, remember = true) => {
    const candidateParams = Object.assign({}, cpSiteCandidateParams(params, candidate), { cpFileContextTitle: candidate.title });
    for (const share of candidate.shares || []) {
      const key = qpCandidateKey(share), shareKey = JSON.stringify([
          share.provider,
          share.shareId
        ]);
      if (phase.aliases && phase.attempts.get(share.provider)?.has(key) && !phase.catalogs.has(key))
        continue;
      if (!quanpanProviderEnabled(share.provider) || candidate.qpExpired || run.quota.has(key))
        continue;
      const descriptor = remember ? Object.assign({}, candidate, { shares: [share] }) : candidate;
      if (remember)
        index.candidates.push(descriptor);
      run.offer(share.provider, key, async order => {
        if (deadShares.has(shareKey))
          return 'skip';
        cpCoverageEnsure(candidateParams, share, candidate.cpB7MatchTitles);
        const ordinal = run.quota.successes(share.provider) + 1;
        let accessShare = share;
        const task = run.sequence(shareChains, shareKey, async () => {
          run.check();
          if (descriptor.qpExpired || deadShares.has(shareKey))
            return;
          const {
            checked,
            catalog: preparedCatalog
          } = phase.catalogs.get(key) || await cpB8CheckedCatalog(share, cached || index.entries[key]?.catalog, candidate.site || getSite(), params.seriesName || params.title || params.name || params.keyword || '', candidateParams, descriptor.cpB7MatchTitles);
          accessShare = checked;
          run.check();
          if ([
              'bad',
              'invalid',
              'expired'
            ].includes(checked.validity)) {
            descriptor.qpExpired = true;
            deadShares.add(shareKey);
            delete index.entries[key];
            qpInvalidateShareCatalog(accessShare, cpSharedPlaybackCleanupToken);
            return;
          }
          const catalog = preparedCatalog;
          phase.catalogs.set(key, { checked, catalog });
          run.check();
          index.entries[key] = {
            catalog,
            cpMatchingIdentity: cpMatchingCatalogIdentity(share)
          };
          const files = catalog.list || [];
          const matchingParams = cpFileCatalogParams(Object.assign({}, candidateParams, { cpFileContextTitle: descriptor.title }), files);
          const available = phase.aliases ? files.filter(file => !phase.resolved.has(cpBetaSourceKey({ provider: checked.provider, videoInfo: file }))) : files;
          const localParams = Object.assign({}, matchingParams, { alternativeTitles: cpRelevanceTitles(matchingParams).concat(descriptor.cpB7MatchTitles || []) });
          const video = phase.aliases ? await cpB7SelectVideo(available, matchingParams, descriptor.cpB7MatchTitles) : qpSelectVideo(available, localParams);
          run.check();
          if (!video)
            return;
          phase.resolved.add(cpBetaSourceKey({ provider: checked.provider, videoInfo: video }));
          state.matched++;
          const source = {
            action: 'play',
            provider: checked.provider,
            lineName: providerName(checked.provider) + '#' + ordinal,
            channelUsername: '',
            channelDisplayName: '',
            qpCandidateOrder: order,
            packageSizeScope: catalog.cpTargetDirectory && !catalog.cpTargetDirectory.completeShare ? 'directory' : 'share',
            packageSizeBytes: Number(catalog.packageSizeBytes || 0),
            videoInfo: video,
            title: formatVideoName(video.file_name, video.size),
            qpFreshCatalog: (catalog.cpTargetDirectory ? catalog !== cached : !cached) && qpOperation?.catalogReads?.has(qpShareCatalogKey(checked)) === true
          };
          const resolutionKey = [
            'quark', 'uc', 'baidu', '115', 'yidong', 'guangya'
          ].includes(checked.provider) ? shareKey : checked.provider;
          await run.sequence(resolveChains, resolutionKey, async () => {
            run.check();
            const outcome = onSource ? await onSource(source) : true;
            if (outcome === false || outcome === 'expired') {
              if (outcome === 'expired') {
                descriptor.qpExpired = true;
                deadShares.add(shareKey);
              }
              delete index.entries[key];
              qpInvalidateShareCatalog(accessShare, cpSharedPlaybackCleanupToken);
              return;
            }
            run.check();
            sources.push(source);
          });
        }).catch(error => {
          state.hadError = true;
          if (cpModuleQuotaCancelled(error))
            return;
          delete index.entries[key];
          qpInvalidateShareCatalog(accessShare, cpSharedPlaybackCleanupToken);
          if (error?.code === 'SHARE_EXPIRED') {
            descriptor.qpExpired = true;
            deadShares.add(shareKey);
          }
          if (/^QUANPAN_/.test(error?.code) || [
              'ABORTED',
              'ACCOUNT_CHANGED',
              'OPERATION_TIMEOUT'
            ].includes(error?.code))
            state.failure = state.failure || error;
        });
        await task;
        return sources.some(source => source.qpCandidateOrder === order);
      });
    }
  };
  return submit;
}
/* matching-pipeline-v1:end */

/* 123-login:start */
// A module override owns the complete 123 credential group.
function cp123CredentialParams(params, previous) {
  if (!params || typeof params !== "object" || Array.isArray(params))
    return params;
  if (Object.prototype.hasOwnProperty.call(params, "pan123AccessToken")) {
    const input = params.pan123AccessToken;
    if (typeof input !== "string" || /[\x00-\x1f\x7f]/.test(input)) throw new Error("123 accessToken 格式无效");
    const token = input.trim().replace(/^Bearer\s+/i, "");
    if (token) {
      if (!/^[A-Za-z0-9._~+/-]+=*$/.test(token)) throw new Error("123 accessToken 格式无效");
      return {...params, pan123Auth: JSON.stringify({accessToken: token})};
    }
    // The blank token field is also submitted for pre-upgrade accounts.
    if (typeof previous === "string" && previous.startsWith("{")) {
      try {
        const saved = JSON.parse(previous);
        if ((saved.account || saved.passport) && saved.password) return {...params, pan123Auth: previous};
      } catch (_) {}
    }
    if (!params.pan123Account && !params.pan123Password) return {...params, pan123Auth: ""};
  }
  const fields = ["pan123Account", "pan123Password"];
  if (!fields.some((key) => Object.prototype.hasOwnProperty.call(params, key)))
    return params;
  for (const key of fields)
    if (
      Object.prototype.hasOwnProperty.call(params, key) &&
      (typeof params[key] !== "string" || /[\x00-\x1f\x7f]/.test(params[key]))
    )
      throw new Error("123 凭据格式无效");
  const account = String(params.pan123Account || "").trim(),
    password = String(params.pan123Password || "").trim();
  if (!account && !password)
    return Object.assign({}, params, { pan123Auth: "" });
  if (!account || !password) throw new Error("请同时填写 123 账号和密码");
  return Object.assign({}, params, {
    pan123Auth: JSON.stringify({ account, password }),
  });
}

function cp123ErrorDetails(error){
 let data=error?.response?.data??error?.data;const bodyText=typeof data==='string'?data:'';
 if(typeof data==='string'){try{data=JSON.parse(data);}catch(_){data=null;}}
 const message=[bodyText,error?.message,typeof error?.error==='string'?error.error:null,typeof error==='string'?error:null,error?.code,data?.error,data?.error_description,data?.message,data?.msg,data?.errmsg,data?.error_msg,data?.res_message].filter(value=>typeof value==='string').join(' ').replace(/https?:\/\/[^\s\"'<>]+/gi,'[URL]');
 const reported=Number(error?.status||error?.statusCode||error?.response?.status||error?.response?.statusCode);
 const match=message.match(/\b(?:response status code was unacceptable\s*:|request failed with (?:HTTP )?status(?: code)?|HTTP(?: status(?: code)?)?)\s*:?\s*([45]\d{2})\b/i);
 const status=reported>=100&&reported<=599?reported:match?Number(match[1]):NaN;
 const code=data?.error_code??data?.errorCode??data?.errno??data?.res_code??data?.code??data?.error??error?.apiCode??error?.error_code??error?.code;
 return {status,code,message};
}
function cp123AuthExcluded(message){
 return /(?:invalid|expired|cancelled|canceled|deleted|not[_ .-]?found)[_ .-]*share(?:[_ .-]*(?:access[_ .-]*)?token)?|timeout|timed.?out|ETIMEDOUT|超时|提取码|提取碼|访问码|密码|密碼|验证码|captcha|pass.?code|password|rate.?limit|too many|频繁|限流|permission.?denied|access.?denied|权限不足|无权限|(?:分享|共享|链接)[^。\n]{0,20}(?:过期|失效|无效|取消|删除|不存在)|share(?:d)?(?: link)?[^.\n]{0,30}(?:expired|invalid|cancelled|canceled|deleted|not found)/i.test(String(message||''));
}
function cp123AuthRejected(status,code,message){
 const text=String(code??'')+' '+String(message||'');
 if(cp123AuthExcluded(text))return false;
 return status===401||/^(?:401|-6|99|40101|41017|990009|10|16|117|4121|4122|4126|InvalidSessionKey|InvalidAccessToken|AccessTokenExpired|user_unauthenticated|invalid_grant|unauthenticated|invalid_token)$/i.test(String(code))||/\bunauthori[sz]ed\b|\binvalid[_ .-]?(?:token|grant)\b|\btoken[_ .-]?expired\b|登录失效|登录过期|鉴权失败|(?:session|cookie)[_ .-]*(?:invalid|expired)/i.test(text);
}
const cp123Flights = new Map();
const CP123_WEB_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/111.0.0.0 Safari/537.36";
function cp123Configured() {
  return String(cpAccounts()[6] || "");
}
function cp123Identity() {
  return baiduSha1(cp123Configured());
}
function cp123Enabled() {
  return cpDriveEnabled("123") && !!cp123Configured();
}
function cp123Guard(profile, readToken, owner = cpResourceOwner) {
  cpResourceCheck(owner);
  cpCheck(profile);
  if (readToken?.cancelled) throw cpB6Unused();
  if (!cp123Enabled()) throw cpError("AUTH_FAILED");
}
function cp123ParseAuth(raw) {
  raw = String(raw || "").trim();
  let auth;
  try {
    auth = raw.startsWith("{") ? JSON.parse(raw) : { accessToken: raw };
  } catch (_) {
    throw cpError("AUTH_FAILED");
  }
  if (!auth || typeof auth !== "object" || Array.isArray(auth))
    throw cpError("AUTH_FAILED");
  const value = {
    account: auth.account || auth.passport || "",
    password: auth.password || "",
    accessToken: "",
  };
  if (
    Object.values(value).some(
      (v) => typeof v !== "string" || /[\x00-\x1f\x7f]/.test(v),
    )
  )
    throw cpError("AUTH_FAILED");
  if (value.account && value.password) return value;
  // Old snapshots may still contain only a manually supplied token.
  const legacyToken = auth.accessToken || auth.token || auth.access_token;
  if (typeof legacyToken !== "string" || /[\x00-\x1f\x7f]/.test(legacyToken))
    throw cpError("AUTH_FAILED");
  value.accessToken = legacyToken.replace(/^Bearer\s+/i, "").trim();
  if (!/^[A-Za-z0-9._~+/-]+=*$/.test(value.accessToken)) throw cpError("AUTH_FAILED");
  return value;
}
function cp123ReadAuth() {
  return cp123ParseAuth(cp123Configured());
}
function cp123LoginHeaders() {
  return {
    "User-Agent": CP123_WEB_UA,
    "App-Version": "43",
    Referer:
      "https://login.123pan.com/centerlogin?redirect_url=https%3A%2F%2Fwww.123684.com&source_page=website",
  };
}
function cp123WebHeaders(token) {
  return {
    "User-Agent": CP123_WEB_UA,
    Authorization: "Bearer " + token,
    Referer: "https://www.123684.com/",
  };
}
function cp123Session() {
  const key = "123:" + cp123Identity();
  try {
    const raw = Widget.sharedCache?.get("catpaw.drive-auth.v1", key);
    if (raw) {
      const value = JSON.parse(raw);
      if (typeof value.token === "string") return value;
    }
  } catch (_) {}
  return cpRead("pan123-session:" + key);
}
function cp123TokenValid(token, until) {
  if (
    typeof token !== "string" ||
    !token ||
    !/^[A-Za-z0-9._~+/-]+=*$/.test(token)
  )
    return false;
  const exp = Number(cpNPPanJwt(token).exp);
  return exp > 0 ? exp * 1000 > Date.now() + 60000 : Number(until) > Date.now();
}
function cp123Failure(status, json, login = false) {
  const code = json?.code,
    message = String(json?.message || json?.msg || "");
  let name = "UPSTREAM_ERROR";
  if (
    Number(status) === 429 ||
    Number(code) === 429 ||
    /captcha|验证码|频繁|限流|too many/i.test(message)
  )
    name = "RATE_LIMITED";
  else if (
    cp123AuthRejected(status, code, message) ||
    (login && /账号|密码|passport|password|credential/i.test(message))
  )
    name = "AUTH_FAILED";
  else if ([5103, 5104].includes(Number(code))) name = "SHARE_EXPIRED";
  const error = cpError(name);
  error.status = Number(status);
  error.apiCode = code;
  return error;
}
async function cp123Response(method, url, body, headers, profile, readToken) {
  const owner = cpResourceOwner;
  cp123Guard(profile, readToken, owner);
  let response;
  try {
    response = await (method === "GET"
      ? cpHttpGet(url, { timeout: 10000, headers })
      : cpHttpPost(url, JSON.stringify(body), {
          timeout: 10000,
          headers: Object.assign(
            { "Content-Type": "application/json" },
            headers,
          ),
        }));
  } catch (error) {
    cp123Guard(profile, readToken, owner);
    const details = cp123ErrorDetails(error);
    if (cp123AuthRejected(details.status, details.code, details.message))
      throw cp123Failure(401, { code: details.code });
    throw error;
  }
  cp123Guard(profile, readToken, owner);
  const status = Number(response?.status ?? response?.statusCode ?? 200);
  let json = response?.data;
  if (typeof json === "string") {
    try {
      json = JSON.parse(json);
    } catch (_) {
      throw cp123Failure(status, {});
    }
  }
  if (
    !json ||
    typeof json !== "object" ||
    Array.isArray(json) ||
    status < 200 ||
    status >= 300 ||
    (json.code != null && ![0, 200].includes(Number(json.code)))
  )
    throw cp123Failure(status, json, url.endsWith("/api/user/sign_in"));
  return response;
}
async function cp123Token(profile, readToken, rejected) {
  cp123Guard(profile, readToken);
  const owner = cpResourceOwner,
    auth = cp123ReadAuth(),
    session = cp123Session();
  if (
    session?.token !== rejected &&
    cp123TokenValid(session?.token, session?.until)
  )
    return session.token;
  if (!rejected && cp123TokenValid(auth.accessToken, Infinity))
    return auth.accessToken;
  if (!auth.account || !auth.password) throw cpError("AUTH_FAILED");
  const key = cp123Identity();
  if (cp123Flights.has(key)) {
    const token = await cp123Flights.get(key);
    cp123Guard(profile, readToken);
    return token;
  }
  const task = (async () => {
    const response = await cp123Response(
      "POST",
      "https://login.123pan.com/api/user/sign_in",
      { passport: auth.account, password: auth.password, remember: true },
      cp123LoginHeaders(),
      profile,
      undefined,
    );
    const json =
        typeof response.data === "string"
          ? JSON.parse(response.data)
          : response.data,
      token = json.data?.token;
    if (
      typeof token !== "string" ||
      !cp123TokenValid(token, Date.now() + 3600000)
    )
      throw cpError("AUTH_FAILED");
    cp123Guard(profile, undefined, owner);
    const value = { token, until: Date.now() + 3600000 },
      sessionKey = "123:" + key;
    cpWrite("pan123-session:" + sessionKey, value);
    try {
      Widget.sharedCache?.set(
        "catpaw.drive-auth.v1",
        sessionKey,
        JSON.stringify(value),
      );
    } catch (_) {}
    return token;
  })();
  cp123Flights.set(key, task);
  try {
    const token = await task;
    cp123Guard(profile, readToken, owner);
    return token;
  } finally {
    if (cp123Flights.get(key) === task) cp123Flights.delete(key);
  }
}
function cp123Headers(token, app = false) {
  if (!app) return cp123WebHeaders(token);
  const id = cp123Identity().slice(0, 32);
  return {
    "User-Agent": "123pan/2.5.3(Android_13;HUAWEI)",
    Authorization: "Bearer " + token,
    "app-version": "76",
    "x-channel": "1007",
    "x-app-version": "2.5.3",
    platform: "android",
    devicetype: "Mate-40",
    devicename: "HUAWEI",
    devicemodel: "Mate-40",
    osversion: "Android_13",
    loginuuid: id,
  };
}
async function cp123Request(method, url, body, app = false, readToken) {
  const profile = cpActiveProfile || cpProfile,
    owner = cpResourceOwner;
  cp123Guard(profile, readToken, owner);
  try {
    let token = await cp123Token(profile, readToken);
    cp123Guard(profile, readToken, owner);
    try {
      return await cp123Response(
        method,
        url,
        body,
        cp123Headers(token, app),
        profile,
        readToken,
      );
    } catch (error) {
      if (error.code !== "AUTH_FAILED") throw error;
      token = await cp123Token(profile, readToken, token);
      cp123Guard(profile, readToken, owner);
      return await cp123Response(
        method,
        url,
        body,
        cp123Headers(token, app),
        profile,
        readToken,
      );
    }
  } catch (error) {
    if (
      error.code === "AUTH_FAILED" &&
      typeof cpAuthNoticeRemember === "function"
    ) {
      CP_AUTH_NOTICE_DRIVES["123"] = { index: 6, label: "123网盘" };
      error.cpAuthNoticeConfirmed = true;
      cpAuthNoticeRemember({ provider: "123", code: "AUTH_FAILED" }, error);
    }
    throw error;
  }
}
function cp123Get(url, options = {}) {
  return cp123Request("GET", url, null, false, options.cp123ReadToken);
}
function cp123DownloadUrl(value) {
  let url = String(value || "");
  const query = url.indexOf("?");
  if (query >= 0) {
    const first = url.slice(query + 1).split("&")[0],
      equal = first.indexOf("=");
    if (equal >= 0) {
      try {
        let raw = decodeURIComponent(first.slice(equal + 1))
          .replace(/-/g, "+")
          .replace(/_/g, "/");
        while (raw.length % 4) raw += "=";
        const decoded = cpNPUtf8Decode(
          cpNPBase64Decode(raw.replace(/-/g, "+").replace(/_/g, "/")),
        );
        if (/^https?:\/\//i.test(decoded)) url = decoded;
      } catch (_) {}
    }
  }
  if (!/^https?:\/\/[^\s]+$/i.test(url)) throw cpError("UPSTREAM_ERROR");
  return url;
}

{const native=cpMatchingDriveIdentity;cpMatchingDriveIdentity=function(provider){return provider==='123'?cp123Identity():native(provider);};}

{const native=cpPlaybackIdentity;cpPlaybackIdentity=function(provider){return provider==='123'?cp123Identity():native(provider);};}

if(typeof rexProviderEnabled==='function'){const native=rexProviderEnabled;rexProviderEnabled=function(provider){return provider==='123'?cp123Enabled():native(provider);};}

if(typeof tgsouProviderEnabled==='function'){const native=tgsouProviderEnabled;tgsouProviderEnabled=function(provider){return provider==='123'?cp123Enabled():native(provider);};}

if(typeof quanpanProviderEnabled==='function'){const native=quanpanProviderEnabled;quanpanProviderEnabled=function(provider){return provider==='123'?cp123Enabled():native(provider);};}

if(typeof cpCandidateEnabled==='function'){const native=cpCandidateEnabled;cpCandidateEnabled=function(provider){return provider==='123'?cp123Enabled():native(provider);};}

{
 const names=["pan123AccessToken"];
 const entries=names.map(name=>WidgetMetadata.globalParams.find(p=>p.name===name));
 WidgetMetadata.globalParams=WidgetMetadata.globalParams.filter(p=>!names.includes(p.name));
 const index=WidgetMetadata.globalParams.findIndex(p=>p.name==='drive123Enabled');
 WidgetMetadata.globalParams.splice(index<0?WidgetMetadata.globalParams.length:index+1,0,...entries);
}
/* 123-login:end */


/* CatPaw resource card names v1 */
// Display ordinals live only for this resource request; links and cache keys stay unchanged.
const cpCardOrdinals=new WeakMap();
function cpCardOrdinal(source,params){
 let groups=cpCardOrdinals.get(params);if(!groups){groups=new Map();cpCardOrdinals.set(params,groups);}
 const provider=source.provider||"quark",video=source.videoInfo||{};
 let group=groups.get(provider);if(!group){group={shares:new Map(),used:new Set()};groups.set(provider,group);}
 const explicit=/#\s*(\d+)\s*$/.exec(String(source.lineName||""));
 const key=String(video.shareId??video.shareid??video.share_id??video.fid??video.file_name??source.lineName??"");
 if(group.shares.has(key))return String(group.shares.get(key)).padStart(2,"0");
 let number=explicit?Number(explicit[1]):0;
 if(!Number.isSafeInteger(number)||number<1||group.used.has(number)){number=1;while(group.used.has(number))number++;}
 group.used.add(number);group.shares.set(key,number);return String(number).padStart(2,"0");
}
// Adapt only display labels to the core's historical size comparator.
const cpCardNativeSort=cpSortDisplayedResources;
cpSortDisplayedResources=function(rows){
 if(!Array.isArray(rows))return rows;
 const originals=new Map(),decorated=rows.map(row=>{
  const match=/^(\d+(?:\.\d+)?)\s*(GB|MB)\s*｜/i.exec(String(row?.name||""));
  const copy=Object.assign({},row,match?{name:"["+match[1]+" "+match[2]+"]"}:{});originals.set(copy,row);return copy;
 });
 return cpCardNativeSort(decorated).map(row=>originals.get(row));
};
function cpNameCard(result,resource,source,params){
 const v=source.videoInfo||{};
 const origin=resource.quality==="origin"||(!resource.quality&&/原画|直链/.test(resource.description||""));
 const transcode=resource.quality==="transcode"||/转码/.test(resource.description||"");
 const size=cpSize(resource.sizeBytes!=null?resource.sizeBytes:origin||transcode?v.size:0);
 const provider={quark:"夸克",baidu:"百度",uc:"UC","115":"115","123":"123",guangya:"光鸭",yidong:"移动"}[source.provider||"quark"]||"网盘";
 const quality=resource.quality==="preview"?"预览":origin?"原画":resource.quality==="transcode"||/转码/.test(resource.description||"")?"极速":"";
 const range=origin?cpMediaInfo(v.file_name).dynamicRange:null;
 // Rex also detects resolution in names; keep it out so configured groups win.
 result.name=(size?size+" ｜":"")+[provider+quality+" # "+cpCardOrdinal(source,params),range].filter(Boolean).join(" · ");
 return result;
}
const cpCardFormatNative=formatPlaybackResource;
formatPlaybackResource=function(resource,source,params){return cpNameCard(cpCardFormatNative(resource,source,params),resource,source,params);};
/* End CatPaw resource card names v1 */
return (function createNetdiskAdapter(options) {
 qpCheckShares=async function(shares){return shares.map(share=>Object.assign({},share,{validity:'uncertain'}));};
 // Website checks belong to the discovery adapter. Drive APIs validate shares.
 getSite=()=>options.site;

 return {bind:params=>bindForwardParams(params),enabled:provider=>quanpanProviderEnabled(provider),matchesSiteTitle:(title,params)=>cpSearchResultMatches(title,params),prepareDirectoryIdentity:(year,params)=>cpSiteYearMatches(year,params),parseShare:entry=>qpShare(entry),encode:value=>encodeLink(value),
 decode:link=>decodeLink(link),isLink:link=>typeof link==='string'&&link.startsWith(options.linkPrefix),candidateLimit:()=>qpCandidateLimit(),candidateBudget:()=>cpMatchingCandidateBudget(qpCandidateLimit()),
 loadDetail:async link=>{
  const info=decodeLink(link);
  if(info?.action!=='play')return loadDetail(link);
  const resources=await loadResource({link});
  const items=resources.filter(r=>r.url).map(resource=>Object.assign({},resource,{
   type:'url',title:info.title,mediaType:info.mediaType||'tv',link,
   videoUrl:resource.url,headers:resource.headers||resource.customHeaders
  }));
  if(!items.length)throw new Error('未能获取播放资源，请更换资源或检查网盘账号');
  return items;
 },
 owner:()=>cpResourceOwner,
 request:(spec,request,owner=null)=>{cpResourceCheck(owner);return cpResourceAwait(owner,request(owner?Object.assign({},spec,{timeoutMs:Math.max(1,Math.min(spec.timeoutMs,owner.deadline-Date.now()))}):spec));},
 loadResource:(params,site)=>{
  if(site&&(cpRequestedYear(params).conflict||!cpRelevanceTitles(params).length||params.type!=='movie'&&(!Number.isSafeInteger(Number(params.season??1))||Number(params.season??1)<1||!Number.isSafeInteger(Number(params.episode))||Number(params.episode)<1)))return Promise.resolve([]);
  return loadResource(site?Object.assign({},params,{cpSiteSearch:site.search,cpSiteRead:site.read,cpSiteIdentity:site.identity}):params);
 },clear:()=>clearRexCatalogCache()};
})({"linkPrefix":"wanppan:","site":"http://64.90.0.215:15151"});
})();
var WanpanDiscovery=(()=>{var T0=Object.create;var Xr=Object.defineProperty;var N0=Object.getOwnPropertyDescriptor;var C0=Object.getOwnPropertyNames;var U0=Object.getPrototypeOf,R0=Object.prototype.hasOwnProperty;var l=(e,r)=>()=>(r||e((r={exports:{}}).exports,r),r.exports),F0=(e,r)=>{for(var t in r)Xr(e,t,{get:r[t],enumerable:!0})},Vo=(e,r,t,n)=>{if(r&&typeof r=="object"||typeof r=="function")for(let i of C0(r))!R0.call(e,i)&&i!==t&&Xr(e,i,{get:()=>r[i],enumerable:!(n=N0(r,i))||n.enumerable});return e};var Qr=(e,r,t)=>(t=e!=null?T0(U0(e)):{},Vo(r||!e||!e.__esModule?Xr(t,"default",{value:e,enumerable:!0}):t,e)),P0=e=>Vo(Xr({},"__esModule",{value:!0}),e);var D=l((ry,$o)=>{"use strict";$o.exports=function(e){try{return!!e()}catch{return!0}}});var lr=l((ty,zo)=>{"use strict";var q0=D();zo.exports=!q0(function(){var e=(function(){}).bind();return typeof e!="function"||e.hasOwnProperty("prototype")})});var N=l((ny,Yo)=>{"use strict";var Ko=lr(),Wo=Function.prototype,wn=Wo.call,B0=Ko&&Wo.bind.bind(wn,wn);Yo.exports=Ko?B0:function(e){return function(){return wn.apply(e,arguments)}}});var et=l((iy,Zo)=>{"use strict";var Jo=N(),L0=Jo({}.toString),D0=Jo("".slice);Zo.exports=function(e){return D0(L0(e),8,-1)}});var _n=l((oy,Xo)=>{"use strict";var H0=N(),j0=D(),k0=et(),Sn=Object,G0=H0("".split);Xo.exports=j0(function(){return!Sn("z").propertyIsEnumerable(0)})?function(e){return k0(e)==="String"?G0(e,""):Sn(e)}:Sn});var rt=l((sy,Qo)=>{"use strict";Qo.exports=function(e){return e==null}});var hr=l((ay,es)=>{"use strict";var M0=rt(),V0=TypeError;es.exports=function(e){if(M0(e))throw new V0("Can't call method on "+e);return e}});var Be=l((uy,rs)=>{"use strict";var $0=_n(),z0=hr();rs.exports=function(e){return $0(z0(e))}});var ns=l((cy,ts)=>{"use strict";ts.exports=function(){}});var Oe=l((fy,is)=>{"use strict";is.exports={}});var U=l((On,os)=>{"use strict";var dr=function(e){return e&&e.Math===Math&&e};os.exports=dr(typeof globalThis=="object"&&globalThis)||dr(typeof window=="object"&&window)||dr(typeof self=="object"&&self)||dr(typeof global=="object"&&global)||dr(typeof On=="object"&&On)||(function(){return this})()||Function("return this")()});var R=l((ly,ss)=>{"use strict";var Tn=typeof document=="object"&&document.all;ss.exports=typeof Tn>"u"&&Tn!==void 0?function(e){return typeof e=="function"||e===Tn}:function(e){return typeof e=="function"}});var cs=l((hy,us)=>{"use strict";var K0=U(),W0=R(),as=K0.WeakMap;us.exports=W0(as)&&/native code/.test(String(as))});var ae=l((dy,fs)=>{"use strict";var Y0=R();fs.exports=function(e){return typeof e=="object"?e!==null:Y0(e)}});var P=l((py,ls)=>{"use strict";var J0=D();ls.exports=!J0(function(){return Object.defineProperty({},1,{get:function(){return 7}})[1]!==7})});var Cn=l((xy,ds)=>{"use strict";var Z0=U(),hs=ae(),Nn=Z0.document,X0=hs(Nn)&&hs(Nn.createElement);ds.exports=function(e){return X0?Nn.createElement(e):{}}});var Un=l((gy,ps)=>{"use strict";var Q0=P(),eh=D(),rh=Cn();ps.exports=!Q0&&!eh(function(){return Object.defineProperty(rh("div"),"a",{get:function(){return 7}}).a!==7})});var Rn=l((vy,xs)=>{"use strict";var th=P(),nh=D();xs.exports=th&&nh(function(){return Object.defineProperty(function(){},"prototype",{value:42,writable:!1}).prototype!==42})});var ve=l((my,gs)=>{"use strict";var ih=ae(),oh=String,sh=TypeError;gs.exports=function(e){if(ih(e))return e;throw new sh(oh(e)+" is not an object")}});var ue=l((yy,vs)=>{"use strict";var ah=lr(),tt=Function.prototype.call;vs.exports=ah?tt.bind(tt):function(){return tt.apply(tt,arguments)}});var pr=l((Ey,ms)=>{"use strict";ms.exports={}});var Te=l((Ay,Es)=>{"use strict";var Fn=pr(),Pn=U(),uh=R(),ys=function(e){return uh(e)?e:void 0};Es.exports=function(e,r){return arguments.length<2?ys(Fn[e])||ys(Pn[e]):Fn[e]&&Fn[e][r]||Pn[e]&&Pn[e][r]}});var qn=l((by,As)=>{"use strict";var ch=N();As.exports=ch({}.isPrototypeOf)});var Ss=l((Iy,ws)=>{"use strict";var fh=U(),bs=fh.navigator,Is=bs&&bs.userAgent;ws.exports=Is?String(Is):""});var Rs=l((wy,Us)=>{"use strict";var Cs=U(),Bn=Ss(),_s=Cs.process,Os=Cs.Deno,Ts=_s&&_s.versions||Os&&Os.version,Ns=Ts&&Ts.v8,Y,nt;Ns&&(Y=Ns.split("."),nt=Y[0]>0&&Y[0]<4?1:+(Y[0]+Y[1]));!nt&&Bn&&(Y=Bn.match(/Edge\/(\d+)/),(!Y||Y[1]>=74)&&(Y=Bn.match(/Chrome\/(\d+)/),Y&&(nt=+Y[1])));Us.exports=nt});var Ln=l((Sy,Ps)=>{"use strict";var Fs=Rs(),lh=D(),hh=U(),dh=hh.String;Ps.exports=!!Object.getOwnPropertySymbols&&!lh(function(){var e=Symbol("symbol detection");return!dh(e)||!(Object(e)instanceof Symbol)||!Symbol.sham&&Fs&&Fs<41})});var Dn=l((_y,qs)=>{"use strict";var ph=Ln();qs.exports=ph&&!Symbol.sham&&typeof Symbol.iterator=="symbol"});var Hn=l((Oy,Bs)=>{"use strict";var xh=Te(),gh=R(),vh=qn(),mh=Dn(),yh=Object;Bs.exports=mh?function(e){return typeof e=="symbol"}:function(e){var r=xh("Symbol");return gh(r)&&vh(r.prototype,yh(e))}});var jn=l((Ty,Ls)=>{"use strict";var Eh=String;Ls.exports=function(e){try{return Eh(e)}catch{return"Object"}}});var xr=l((Ny,Ds)=>{"use strict";var Ah=R(),bh=jn(),Ih=TypeError;Ds.exports=function(e){if(Ah(e))return e;throw new Ih(bh(e)+" is not a function")}});var it=l((Cy,Hs)=>{"use strict";var wh=xr(),Sh=rt();Hs.exports=function(e,r){var t=e[r];return Sh(t)?void 0:wh(t)}});var ks=l((Uy,js)=>{"use strict";var kn=ue(),Gn=R(),Mn=ae(),_h=TypeError;js.exports=function(e,r){var t,n;if(r==="string"&&Gn(t=e.toString)&&!Mn(n=kn(t,e))||Gn(t=e.valueOf)&&!Mn(n=kn(t,e))||r!=="string"&&Gn(t=e.toString)&&!Mn(n=kn(t,e)))return n;throw new _h("Can't convert object to primitive value")}});var Le=l((Ry,Gs)=>{"use strict";Gs.exports=!0});var $s=l((Fy,Vs)=>{"use strict";var Ms=U(),Oh=Object.defineProperty;Vs.exports=function(e,r){try{Oh(Ms,e,{value:r,configurable:!0,writable:!0})}catch{Ms[e]=r}return r}});var gr=l((Py,Ws)=>{"use strict";var Th=Le(),Nh=U(),Ch=$s(),zs="__core-js_shared__",Ks=Ws.exports=Nh[zs]||Ch(zs,{});(Ks.versions||(Ks.versions=[])).push({version:"3.46.0",mode:Th?"pure":"global",copyright:"\xA9 2014-2025 Denis Pushkarev (zloirock.ru), 2025 CoreJS Company (core-js.io)",license:"https://github.com/zloirock/core-js/blob/v3.46.0/LICENSE",source:"https://github.com/zloirock/core-js"})});var Vn=l((qy,Js)=>{"use strict";var Ys=gr();Js.exports=function(e,r){return Ys[e]||(Ys[e]=r||{})}});var vr=l((By,Zs)=>{"use strict";var Uh=hr(),Rh=Object;Zs.exports=function(e){return Rh(Uh(e))}});var J=l((Ly,Xs)=>{"use strict";var Fh=N(),Ph=vr(),qh=Fh({}.hasOwnProperty);Xs.exports=Object.hasOwn||function(r,t){return qh(Ph(r),t)}});var $n=l((Dy,Qs)=>{"use strict";var Bh=N(),Lh=0,Dh=Math.random(),Hh=Bh(1.1.toString);Qs.exports=function(e){return"Symbol("+(e===void 0?"":e)+")_"+Hh(++Lh+Dh,36)}});var Z=l((Hy,ra)=>{"use strict";var jh=U(),kh=Vn(),ea=J(),Gh=$n(),Mh=Ln(),Vh=Dn(),De=jh.Symbol,zn=kh("wks"),$h=Vh?De.for||De:De&&De.withoutSetter||Gh;ra.exports=function(e){return ea(zn,e)||(zn[e]=Mh&&ea(De,e)?De[e]:$h("Symbol."+e)),zn[e]}});var oa=l((jy,ia)=>{"use strict";var zh=ue(),ta=ae(),na=Hn(),Kh=it(),Wh=ks(),Yh=Z(),Jh=TypeError,Zh=Yh("toPrimitive");ia.exports=function(e,r){if(!ta(e)||na(e))return e;var t=Kh(e,Zh),n;if(t){if(r===void 0&&(r="default"),n=zh(t,e,r),!ta(n)||na(n))return n;throw new Jh("Can't convert object to primitive value")}return r===void 0&&(r="number"),Wh(e,r)}});var Kn=l((ky,sa)=>{"use strict";var Xh=oa(),Qh=Hn();sa.exports=function(e){var r=Xh(e,"string");return Qh(r)?r:r+""}});var Ne=l(ua=>{"use strict";var ed=P(),rd=Un(),td=Rn(),ot=ve(),aa=Kn(),nd=TypeError,Wn=Object.defineProperty,id=Object.getOwnPropertyDescriptor,Yn="enumerable",Jn="configurable",Zn="writable";ua.f=ed?td?function(r,t,n){if(ot(r),t=aa(t),ot(n),typeof r=="function"&&t==="prototype"&&"value"in n&&Zn in n&&!n[Zn]){var i=id(r,t);i&&i[Zn]&&(r[t]=n.value,n={configurable:Jn in n?n[Jn]:i[Jn],enumerable:Yn in n?n[Yn]:i[Yn],writable:!1})}return Wn(r,t,n)}:Wn:function(r,t,n){if(ot(r),t=aa(t),ot(n),rd)try{return Wn(r,t,n)}catch{}if("get"in n||"set"in n)throw new nd("Accessors not supported");return"value"in n&&(r[t]=n.value),r}});var He=l((My,ca)=>{"use strict";ca.exports=function(e,r){return{enumerable:!(e&1),configurable:!(e&2),writable:!(e&4),value:r}}});var je=l((Vy,fa)=>{"use strict";var od=P(),sd=Ne(),ad=He();fa.exports=od?function(e,r,t){return sd.f(e,r,ad(1,t))}:function(e,r,t){return e[r]=t,e}});var st=l(($y,ha)=>{"use strict";var ud=Vn(),cd=$n(),la=ud("keys");ha.exports=function(e){return la[e]||(la[e]=cd(e))}});var at=l((zy,da)=>{"use strict";da.exports={}});var yr=l((Ky,ga)=>{"use strict";var fd=cs(),xa=U(),ld=ae(),hd=je(),Xn=J(),Qn=gr(),dd=st(),pd=at(),pa="Object already initialized",ei=xa.TypeError,xd=xa.WeakMap,ut,mr,ct,gd=function(e){return ct(e)?mr(e):ut(e,{})},vd=function(e){return function(r){var t;if(!ld(r)||(t=mr(r)).type!==e)throw new ei("Incompatible receiver, "+e+" required");return t}};fd||Qn.state?(X=Qn.state||(Qn.state=new xd),X.get=X.get,X.has=X.has,X.set=X.set,ut=function(e,r){if(X.has(e))throw new ei(pa);return r.facade=e,X.set(e,r),r},mr=function(e){return X.get(e)||{}},ct=function(e){return X.has(e)}):(Ce=dd("state"),pd[Ce]=!0,ut=function(e,r){if(Xn(e,Ce))throw new ei(pa);return r.facade=e,hd(e,Ce,r),r},mr=function(e){return Xn(e,Ce)?e[Ce]:{}},ct=function(e){return Xn(e,Ce)});var X,Ce;ga.exports={set:ut,get:mr,has:ct,enforce:gd,getterFor:vd}});var Aa=l((Wy,Ea)=>{"use strict";var md=lr(),ya=Function.prototype,va=ya.apply,ma=ya.call;Ea.exports=typeof Reflect=="object"&&Reflect.apply||(md?ma.bind(va):function(){return ma.apply(va,arguments)})});var ri=l((Yy,ba)=>{"use strict";var yd=et(),Ed=N();ba.exports=function(e){if(yd(e)==="Function")return Ed(e)}});var ti=l(Sa=>{"use strict";var Ia={}.propertyIsEnumerable,wa=Object.getOwnPropertyDescriptor,Ad=wa&&!Ia.call({1:2},1);Sa.f=Ad?function(r){var t=wa(this,r);return!!t&&t.enumerable}:Ia});var Ta=l(Oa=>{"use strict";var bd=P(),Id=ue(),wd=ti(),Sd=He(),_d=Be(),Od=Kn(),Td=J(),Nd=Un(),_a=Object.getOwnPropertyDescriptor;Oa.f=bd?_a:function(r,t){if(r=_d(r),t=Od(t),Nd)try{return _a(r,t)}catch{}if(Td(r,t))return Sd(!Id(wd.f,r,t),r[t])}});var Ca=l((Xy,Na)=>{"use strict";var Cd=D(),Ud=R(),Rd=/#|\.prototype\./,Er=function(e,r){var t=Pd[Fd(e)];return t===Bd?!0:t===qd?!1:Ud(r)?Cd(r):!!r},Fd=Er.normalize=function(e){return String(e).replace(Rd,".").toLowerCase()},Pd=Er.data={},qd=Er.NATIVE="N",Bd=Er.POLYFILL="P";Na.exports=Er});var Ar=l((Qy,Ra)=>{"use strict";var Ua=ri(),Ld=xr(),Dd=lr(),Hd=Ua(Ua.bind);Ra.exports=function(e,r){return Ld(e),r===void 0?e:Dd?Hd(e,r):function(){return e.apply(r,arguments)}}});var Ue=l((e2,Pa)=>{"use strict";var br=U(),jd=Aa(),kd=ri(),Gd=R(),Md=Ta().f,Vd=Ca(),ke=pr(),$d=Ar(),Ge=je(),Fa=J();gr();var zd=function(e){var r=function(t,n,i){if(this instanceof r){switch(arguments.length){case 0:return new e;case 1:return new e(t);case 2:return new e(t,n)}return new e(t,n,i)}return jd(e,this,arguments)};return r.prototype=e.prototype,r};Pa.exports=function(e,r){var t=e.target,n=e.global,i=e.stat,o=e.proto,s=n?br:i?br[t]:br[t]&&br[t].prototype,a=n?ke:ke[t]||Ge(ke,t,{})[t],c=a.prototype,f,h,u,d,p,m,A,E,b;for(d in r)f=Vd(n?d:t+(i?".":"#")+d,e.forced),h=!f&&s&&Fa(s,d),m=a[d],h&&(e.dontCallGetSet?(b=Md(s,d),A=b&&b.value):A=s[d]),p=h&&A?A:r[d],!(!f&&!o&&typeof m==typeof p)&&(e.bind&&h?E=$d(p,br):e.wrap&&h?E=zd(p):o&&Gd(p)?E=kd(p):E=p,(e.sham||p&&p.sham||m&&m.sham)&&Ge(E,"sham",!0),Ge(a,d,E),o&&(u=t+"Prototype",Fa(ke,u)||Ge(ke,u,{}),Ge(ke[u],d,p),e.real&&c&&(f||!c[d])&&Ge(c,d,p)))}});var La=l((r2,Ba)=>{"use strict";var ni=P(),Kd=J(),qa=Function.prototype,Wd=ni&&Object.getOwnPropertyDescriptor,ii=Kd(qa,"name"),Yd=ii&&(function(){}).name==="something",Jd=ii&&(!ni||ni&&Wd(qa,"name").configurable);Ba.exports={EXISTS:ii,PROPER:Yd,CONFIGURABLE:Jd}});var Ha=l((t2,Da)=>{"use strict";var Zd=Math.ceil,Xd=Math.floor;Da.exports=Math.trunc||function(r){var t=+r;return(t>0?Xd:Zd)(t)}});var ft=l((n2,ja)=>{"use strict";var Qd=Ha();ja.exports=function(e){var r=+e;return r!==r||r===0?0:Qd(r)}});var oi=l((i2,ka)=>{"use strict";var ep=ft(),rp=Math.max,tp=Math.min;ka.exports=function(e,r){var t=ep(e);return t<0?rp(t+r,0):tp(t,r)}});var Ma=l((o2,Ga)=>{"use strict";var np=ft(),ip=Math.min;Ga.exports=function(e){var r=np(e);return r>0?ip(r,9007199254740991):0}});var si=l((s2,Va)=>{"use strict";var op=Ma();Va.exports=function(e){return op(e.length)}});var Ka=l((a2,za)=>{"use strict";var sp=Be(),ap=oi(),up=si(),$a=function(e){return function(r,t,n){var i=sp(r),o=up(i);if(o===0)return!e&&-1;var s=ap(n,o),a;if(e&&t!==t){for(;o>s;)if(a=i[s++],a!==a)return!0}else for(;o>s;s++)if((e||s in i)&&i[s]===t)return e||s||0;return!e&&-1}};za.exports={includes:$a(!0),indexOf:$a(!1)}});var Ja=l((u2,Ya)=>{"use strict";var cp=N(),ai=J(),fp=Be(),lp=Ka().indexOf,hp=at(),Wa=cp([].push);Ya.exports=function(e,r){var t=fp(e),n=0,i=[],o;for(o in t)!ai(hp,o)&&ai(t,o)&&Wa(i,o);for(;r.length>n;)ai(t,o=r[n++])&&(~lp(i,o)||Wa(i,o));return i}});var ui=l((c2,Za)=>{"use strict";Za.exports=["constructor","hasOwnProperty","isPrototypeOf","propertyIsEnumerable","toLocaleString","toString","valueOf"]});var ci=l((f2,Xa)=>{"use strict";var dp=Ja(),pp=ui();Xa.exports=Object.keys||function(r){return dp(r,pp)}});var eu=l(Qa=>{"use strict";var xp=P(),gp=Rn(),vp=Ne(),mp=ve(),yp=Be(),Ep=ci();Qa.f=xp&&!gp?Object.defineProperties:function(r,t){mp(r);for(var n=yp(t),i=Ep(t),o=i.length,s=0,a;o>s;)vp.f(r,a=i[s++],n[a]);return r}});var tu=l((h2,ru)=>{"use strict";var Ap=Te();ru.exports=Ap("document","documentElement")});var dt=l((d2,cu)=>{"use strict";var bp=ve(),Ip=eu(),nu=ui(),wp=at(),Sp=tu(),_p=Cn(),Op=st(),iu=">",ou="<",li="prototype",hi="script",au=Op("IE_PROTO"),fi=function(){},uu=function(e){return ou+hi+iu+e+ou+"/"+hi+iu},su=function(e){e.write(uu("")),e.close();var r=e.parentWindow.Object;return e=null,r},Tp=function(){var e=_p("iframe"),r="java"+hi+":",t;return e.style.display="none",Sp.appendChild(e),e.src=String(r),t=e.contentWindow.document,t.open(),t.write(uu("document.F=Object")),t.close(),t.F},lt,ht=function(){try{lt=new ActiveXObject("htmlfile")}catch{}ht=typeof document<"u"?document.domain&&lt?su(lt):Tp():su(lt);for(var e=nu.length;e--;)delete ht[li][nu[e]];return ht()};wp[au]=!0;cu.exports=Object.create||function(r,t){var n;return r!==null?(fi[li]=bp(r),n=new fi,fi[li]=null,n[au]=r):n=ht(),t===void 0?n:Ip.f(n,t)}});var lu=l((p2,fu)=>{"use strict";var Np=D();fu.exports=!Np(function(){function e(){}return e.prototype.constructor=null,Object.getPrototypeOf(new e)!==e.prototype})});var pi=l((x2,du)=>{"use strict";var Cp=J(),Up=R(),Rp=vr(),Fp=st(),Pp=lu(),hu=Fp("IE_PROTO"),di=Object,qp=di.prototype;du.exports=Pp?di.getPrototypeOf:function(e){var r=Rp(e);if(Cp(r,hu))return r[hu];var t=r.constructor;return Up(t)&&r instanceof t?t.prototype:r instanceof di?qp:null}});var Me=l((g2,pu)=>{"use strict";var Bp=je();pu.exports=function(e,r,t,n){return n&&n.enumerable?e[r]=t:Bp(e,r,t),e}});var mi=l((v2,vu)=>{"use strict";var Lp=D(),Dp=R(),Hp=ae(),jp=dt(),xu=pi(),kp=Me(),Gp=Z(),Mp=Le(),vi=Gp("iterator"),gu=!1,de,xi,gi;[].keys&&(gi=[].keys(),"next"in gi?(xi=xu(xu(gi)),xi!==Object.prototype&&(de=xi)):gu=!0);var Vp=!Hp(de)||Lp(function(){var e={};return de[vi].call(e)!==e});Vp?de={}:Mp&&(de=jp(de));Dp(de[vi])||kp(de,vi,function(){return this});vu.exports={IteratorPrototype:de,BUGGY_SAFARI_ITERATORS:gu}});var pt=l((m2,yu)=>{"use strict";var $p=Z(),zp=$p("toStringTag"),mu={};mu[zp]="z";yu.exports=String(mu)==="[object z]"});var Ve=l((y2,Eu)=>{"use strict";var Kp=pt(),Wp=R(),xt=et(),Yp=Z(),Jp=Yp("toStringTag"),Zp=Object,Xp=xt((function(){return arguments})())==="Arguments",Qp=function(e,r){try{return e[r]}catch{}};Eu.exports=Kp?xt:function(e){var r,t,n;return e===void 0?"Undefined":e===null?"Null":typeof(t=Qp(r=Zp(e),Jp))=="string"?t:Xp?xt(r):(n=xt(r))==="Object"&&Wp(r.callee)?"Arguments":n}});var bu=l((E2,Au)=>{"use strict";var ex=pt(),rx=Ve();Au.exports=ex?{}.toString:function(){return"[object "+rx(this)+"]"}});var $e=l((A2,wu)=>{"use strict";var tx=pt(),nx=Ne().f,ix=je(),ox=J(),sx=bu(),ax=Z(),Iu=ax("toStringTag");wu.exports=function(e,r,t,n){var i=t?e:e&&e.prototype;i&&(ox(i,Iu)||nx(i,Iu,{configurable:!0,value:r}),n&&!tx&&ix(i,"toString",sx))}});var yi=l((b2,Su)=>{"use strict";var ux=mi().IteratorPrototype,cx=dt(),fx=He(),lx=$e(),hx=Oe(),dx=function(){return this};Su.exports=function(e,r,t,n){var i=r+" Iterator";return e.prototype=cx(ux,{next:fx(+!n,t)}),lx(e,i,!1,!0),hx[i]=dx,e}});var Ou=l((I2,_u)=>{"use strict";var px=N(),xx=xr();_u.exports=function(e,r,t){try{return px(xx(Object.getOwnPropertyDescriptor(e,r)[t]))}catch{}}});var Nu=l((w2,Tu)=>{"use strict";var gx=ae();Tu.exports=function(e){return gx(e)||e===null}});var Uu=l((S2,Cu)=>{"use strict";var vx=Nu(),mx=String,yx=TypeError;Cu.exports=function(e){if(vx(e))return e;throw new yx("Can't set "+mx(e)+" as a prototype")}});var Fu=l((_2,Ru)=>{"use strict";var Ex=Ou(),Ax=ae(),bx=hr(),Ix=Uu();Ru.exports=Object.setPrototypeOf||("__proto__"in{}?(function(){var e=!1,r={},t;try{t=Ex(Object.prototype,"__proto__","set"),t(r,[]),e=r instanceof Array}catch{}return function(i,o){return bx(i),Ix(o),Ax(i)&&(e?t(i,o):i.__proto__=o),i}})():void 0)});var Ai=l((O2,Mu)=>{"use strict";var wx=Ue(),Sx=ue(),gt=Le(),ku=La(),_x=R(),Ox=yi(),Pu=pi(),qu=Fu(),Tx=$e(),Nx=je(),Ei=Me(),Cx=Z(),Bu=Oe(),Gu=mi(),Ux=ku.PROPER,Rx=ku.CONFIGURABLE,Lu=Gu.IteratorPrototype,vt=Gu.BUGGY_SAFARI_ITERATORS,Ir=Cx("iterator"),Du="keys",wr="values",Hu="entries",ju=function(){return this};Mu.exports=function(e,r,t,n,i,o,s){Ox(t,r,n);var a=function(b){if(b===i&&d)return d;if(!vt&&b&&b in h)return h[b];switch(b){case Du:return function(){return new t(this,b)};case wr:return function(){return new t(this,b)};case Hu:return function(){return new t(this,b)}}return function(){return new t(this)}},c=r+" Iterator",f=!1,h=e.prototype,u=h[Ir]||h["@@iterator"]||i&&h[i],d=!vt&&u||a(i),p=r==="Array"&&h.entries||u,m,A,E;if(p&&(m=Pu(p.call(new e)),m!==Object.prototype&&m.next&&(!gt&&Pu(m)!==Lu&&(qu?qu(m,Lu):_x(m[Ir])||Ei(m,Ir,ju)),Tx(m,c,!0,!0),gt&&(Bu[c]=ju))),Ux&&i===wr&&u&&u.name!==wr&&(!gt&&Rx?Nx(h,"name",wr):(f=!0,d=function(){return Sx(u,this)})),i)if(A={values:a(wr),keys:o?d:a(Du),entries:a(Hu)},s)for(E in A)(vt||f||!(E in h))&&Ei(h,E,A[E]);else wx({target:r,proto:!0,forced:vt||f},A);return(!gt||s)&&h[Ir]!==d&&Ei(h,Ir,d,{name:i}),Bu[r]=d,A}});var mt=l((T2,Vu)=>{"use strict";Vu.exports=function(e,r){return{value:e,done:r}}});var Ii=l((N2,Yu)=>{"use strict";var Fx=Be(),bi=ns(),$u=Oe(),Ku=yr(),Px=Ne().f,qx=Ai(),yt=mt(),Bx=Le(),Lx=P(),Wu="Array Iterator",Dx=Ku.set,Hx=Ku.getterFor(Wu);Yu.exports=qx(Array,"Array",function(e,r){Dx(this,{type:Wu,target:Fx(e),index:0,kind:r})},function(){var e=Hx(this),r=e.target,t=e.index++;if(!r||t>=r.length)return e.target=null,yt(void 0,!0);switch(e.kind){case"keys":return yt(t,!1);case"values":return yt(r[t],!1)}return yt([t,r[t]],!1)},"values");var zu=$u.Arguments=$u.Array;bi("keys");bi("values");bi("entries");if(!Bx&&Lx&&zu.name!=="values")try{Px(zu,"name",{value:"values"})}catch{}});var Xu=l(()=>{"use strict";var jx=Ue(),kx=N(),Gx=oi(),Mx=RangeError,Ju=String.fromCharCode,Zu=String.fromCodePoint,Vx=kx([].join),$x=!!Zu&&Zu.length!==1;jx({target:"String",stat:!0,arity:1,forced:$x},{fromCodePoint:function(r){for(var t=[],n=arguments.length,i=0,o;n>i;){if(o=+arguments[i++],Gx(o,1114111)!==o)throw new Mx(o+" is not a valid code point");t[i]=o<65536?Ju(o):Ju(((o-=65536)>>10)+55296,o%1024+56320)}return Vx(t,"")}})});var rc=l((R2,ec)=>{"use strict";var Qu=U(),zx=P(),Kx=Object.getOwnPropertyDescriptor;ec.exports=function(e){if(!zx)return Qu[e];var r=Kx(Qu,e);return r&&r.value}});var Sr=l((F2,nc)=>{"use strict";var Wx=D(),Yx=Z(),Jx=P(),tc=Le(),Zx=Yx("iterator");nc.exports=!Wx(function(){var e=new URL("b?a=1&b=2&c=3","https://a"),r=e.searchParams,t=new URLSearchParams("a=1&a=2&b=3"),n="";return e.pathname="c%20d",r.forEach(function(i,o){r.delete("b"),n+=o+i}),t.delete("a",2),t.delete("b",void 0),tc&&(!e.toJSON||!t.has("a",1)||t.has("a",2)||!t.has("a",void 0)||t.has("b"))||!r.size&&(tc||!Jx)||!r.sort||e.href!=="https://a/c%20d?a=1&c=3"||r.get("c")!=="3"||String(new URLSearchParams("?a=1"))!=="a=1"||!r[Zx]||new URL("https://a@b").username!=="a"||new URLSearchParams(new URLSearchParams("a=b")).get("a")!=="b"||new URL("https://\u0442\u0435\u0441\u0442").host!=="xn--e1aybc"||new URL("https://a#\u0431").hash!=="#%D0%B1"||n!=="a1c3"||new URL("https://x",void 0).host!=="x"})});var wi=l((P2,ic)=>{"use strict";var Xx=Ne();ic.exports=function(e,r,t){return Xx.f(e,r,t)}});var sc=l((q2,oc)=>{"use strict";var Qx=Me();oc.exports=function(e,r,t){for(var n in r)t&&t.unsafe&&e[n]?e[n]=r[n]:Qx(e,n,r[n],t);return e}});var Si=l((B2,ac)=>{"use strict";var e1=qn(),r1=TypeError;ac.exports=function(e,r){if(e1(r,e))return e;throw new r1("Incorrect invocation")}});var Re=l((L2,uc)=>{"use strict";var t1=Ve(),n1=String;uc.exports=function(e){if(t1(e)==="Symbol")throw new TypeError("Cannot convert a Symbol value to a string");return n1(e)}});var Et=l((D2,fc)=>{"use strict";var i1=Ve(),cc=it(),o1=rt(),s1=Oe(),a1=Z(),u1=a1("iterator");fc.exports=function(e){if(!o1(e))return cc(e,u1)||cc(e,"@@iterator")||s1[i1(e)]}});var _i=l((H2,lc)=>{"use strict";var c1=ue(),f1=xr(),l1=ve(),h1=jn(),d1=Et(),p1=TypeError;lc.exports=function(e,r){var t=arguments.length<2?d1(e):r;if(f1(t))return l1(c1(t,e));throw new p1(h1(e)+" is not iterable")}});var _r=l((j2,hc)=>{"use strict";var x1=TypeError;hc.exports=function(e,r){if(e<r)throw new x1("Not enough arguments");return e}});var Oi=l((k2,dc)=>{"use strict";var g1=N();dc.exports=g1([].slice)});var gc=l((G2,xc)=>{"use strict";var pc=Oi(),v1=Math.floor,Ti=function(e,r){var t=e.length;if(t<8)for(var n=1,i,o;n<t;){for(o=n,i=e[n];o&&r(e[o-1],i)>0;)e[o]=e[--o];o!==n++&&(e[o]=i)}else for(var s=v1(t/2),a=Ti(pc(e,0,s),r),c=Ti(pc(e,s),r),f=a.length,h=c.length,u=0,d=0;u<f||d<h;)e[u+d]=u<f&&d<h?r(a[u],c[d])<=0?a[u++]:c[d++]:u<f?a[u++]:c[d++];return e};xc.exports=Ti});var Li=l((M2,Hc)=>{"use strict";Ii();Xu();var Pi=Ue(),Nc=U(),qi=rc(),m1=Te(),At=ue(),Q=N(),Or=P(),Cc=Sr(),Uc=Me(),y1=wi(),E1=sc(),A1=$e(),b1=yi(),Bi=yr(),Rc=Si(),Ni=R(),I1=J(),w1=Ar(),S1=Ve(),_1=ve(),Fc=ae(),q=Re(),O1=dt(),vc=He(),mc=_i(),T1=Et(),bt=mt(),ze=_r(),N1=Z(),C1=gc(),U1=N1("iterator"),We="URLSearchParams",Pc=We+"Iterator",qc=Bi.set,k=Bi.getterFor(We),R1=Bi.getterFor(Pc),yc=qi("fetch"),St=qi("Request"),Tr=qi("Headers"),Ci=St&&St.prototype,Ec=Tr&&Tr.prototype,F1=Nc.TypeError,P1=Nc.encodeURIComponent,q1=String.fromCharCode,B1=m1("String","fromCodePoint"),L1=parseInt,wt=Q("".charAt),Ac=Q([].join),me=Q([].push),Bc=Q("".replace),D1=Q([].shift),bc=Q([].splice),Ic=Q("".split),Lc=Q("".slice),H1=Q(/./.exec),j1=/\+/g,Ui="\uFFFD",k1=/^[0-9a-f]+$/i,wc=function(e,r){var t=Lc(e,r,r+2);return H1(k1,t)?L1(t,16):NaN},G1=function(e){for(var r=0,t=128;t>0&&(e&t)!==0;t>>=1)r++;return r},M1=function(e){var r=null;switch(e.length){case 1:r=e[0];break;case 2:r=(e[0]&31)<<6|e[1]&63;break;case 3:r=(e[0]&15)<<12|(e[1]&63)<<6|e[2]&63;break;case 4:r=(e[0]&7)<<18|(e[1]&63)<<12|(e[2]&63)<<6|e[3]&63;break}return r>1114111?null:r},Sc=function(e){e=Bc(e,j1," ");for(var r=e.length,t="",n=0;n<r;){var i=wt(e,n);if(i==="%"){if(wt(e,n+1)==="%"||n+3>r){t+="%",n++;continue}var o=wc(e,n+1);if(o!==o){t+=i,n++;continue}n+=2;var s=G1(o);if(s===0)i=q1(o);else{if(s===1||s>4){t+=Ui,n++;continue}for(var a=[o],c=1;c<s&&(n++,!(n+3>r||wt(e,n)!=="%"));){var f=wc(e,n+1);if(f!==f){n+=3;break}if(f>191||f<128)break;me(a,f),n+=2,c++}if(a.length!==s){t+=Ui;continue}var h=M1(a);h===null?t+=Ui:i=B1(h)}}t+=i,n++}return t},V1=/[!'()~]|%20/g,$1={"!":"%21","'":"%27","(":"%28",")":"%29","~":"%7E","%20":"+"},z1=function(e){return $1[e]},_c=function(e){return Bc(P1(e),V1,z1)},Ri=b1(function(r,t){qc(this,{type:Pc,target:k(r).entries,index:0,kind:t})},We,function(){var r=R1(this),t=r.target,n=r.index++;if(!t||n>=t.length)return r.target=null,bt(void 0,!0);var i=t[n];switch(r.kind){case"keys":return bt(i.key,!1);case"values":return bt(i.value,!1)}return bt([i.key,i.value],!1)},!0),Dc=function(e){this.entries=[],this.url=null,e!==void 0&&(Fc(e)?this.parseObject(e):this.parseQuery(typeof e=="string"?wt(e,0)==="?"?Lc(e,1):e:q(e)))};Dc.prototype={type:We,bindURL:function(e){this.url=e,this.update()},parseObject:function(e){var r=this.entries,t=T1(e),n,i,o,s,a,c,f;if(t)for(n=mc(e,t),i=n.next;!(o=At(i,n)).done;){if(s=mc(_1(o.value)),a=s.next,(c=At(a,s)).done||(f=At(a,s)).done||!At(a,s).done)throw new F1("Expected sequence with length 2");me(r,{key:q(c.value),value:q(f.value)})}else for(var h in e)I1(e,h)&&me(r,{key:h,value:q(e[h])})},parseQuery:function(e){if(e)for(var r=this.entries,t=Ic(e,"&"),n=0,i,o;n<t.length;)i=t[n++],i.length&&(o=Ic(i,"="),me(r,{key:Sc(D1(o)),value:Sc(Ac(o,"="))}))},serialize:function(){for(var e=this.entries,r=[],t=0,n;t<e.length;)n=e[t++],me(r,_c(n.key)+"="+_c(n.value));return Ac(r,"&")},update:function(){this.entries.length=0,this.parseQuery(this.url.query)},updateURL:function(){this.url&&this.url.update()}};var _t=function(){Rc(this,Ke);var r=arguments.length>0?arguments[0]:void 0,t=qc(this,new Dc(r));Or||(this.size=t.entries.length)},Ke=_t.prototype;E1(Ke,{append:function(r,t){var n=k(this);ze(arguments.length,2),me(n.entries,{key:q(r),value:q(t)}),Or||this.length++,n.updateURL()},delete:function(e){for(var r=k(this),t=ze(arguments.length,1),n=r.entries,i=q(e),o=t<2?void 0:arguments[1],s=o===void 0?o:q(o),a=0;a<n.length;){var c=n[a];if(c.key===i&&(s===void 0||c.value===s)){if(bc(n,a,1),s!==void 0)break}else a++}Or||(this.size=n.length),r.updateURL()},get:function(r){var t=k(this).entries;ze(arguments.length,1);for(var n=q(r),i=0;i<t.length;i++)if(t[i].key===n)return t[i].value;return null},getAll:function(r){var t=k(this).entries;ze(arguments.length,1);for(var n=q(r),i=[],o=0;o<t.length;o++)t[o].key===n&&me(i,t[o].value);return i},has:function(r){for(var t=k(this).entries,n=ze(arguments.length,1),i=q(r),o=n<2?void 0:arguments[1],s=o===void 0?o:q(o),a=0;a<t.length;){var c=t[a++];if(c.key===i&&(s===void 0||c.value===s))return!0}return!1},set:function(r,t){var n=k(this);ze(arguments.length,1);for(var i=n.entries,o=!1,s=q(r),a=q(t),c=0,f;c<i.length;c++)f=i[c],f.key===s&&(o?bc(i,c--,1):(o=!0,f.value=a));o||me(i,{key:s,value:a}),Or||(this.size=i.length),n.updateURL()},sort:function(){var r=k(this);C1(r.entries,function(t,n){return t.key>n.key?1:-1}),r.updateURL()},forEach:function(r){for(var t=k(this).entries,n=w1(r,arguments.length>1?arguments[1]:void 0),i=0,o;i<t.length;)o=t[i++],n(o.value,o.key,this)},keys:function(){return new Ri(this,"keys")},values:function(){return new Ri(this,"values")},entries:function(){return new Ri(this,"entries")}},{enumerable:!0});Uc(Ke,U1,Ke.entries,{name:"entries"});Uc(Ke,"toString",function(){return k(this).serialize()},{enumerable:!0});Or&&y1(Ke,"size",{get:function(){return k(this).entries.length},configurable:!0,enumerable:!0});A1(_t,We);Pi({global:!0,constructor:!0,forced:!Cc},{URLSearchParams:_t});!Cc&&Ni(Tr)&&(Oc=Q(Ec.has),Tc=Q(Ec.set),Fi=function(e){if(Fc(e)){var r=e.body,t;if(S1(r)===We)return t=e.headers?new Tr(e.headers):new Tr,Oc(t,"content-type")||Tc(t,"content-type","application/x-www-form-urlencoded;charset=UTF-8"),O1(e,{body:vc(0,q(r)),headers:vc(0,t)})}return e},Ni(yc)&&Pi({global:!0,enumerable:!0,dontCallGetSet:!0,forced:!0},{fetch:function(r){return yc(r,arguments.length>1?Fi(arguments[1]):{})}}),Ni(St)&&(It=function(r){return Rc(this,Ci),new St(r,arguments.length>1?Fi(arguments[1]):{})},Ci.constructor=It,It.prototype=Ci,Pi({global:!0,constructor:!0,dontCallGetSet:!0,forced:!0},{Request:It})));var Oc,Tc,Fi,It;Hc.exports={URLSearchParams:_t,getState:k}});var jc=l(()=>{"use strict";Li()});var kc=l(()=>{});var Gc=l(()=>{});var Mc=l(()=>{});var Di=l((X2,Vc)=>{"use strict";jc();kc();Gc();Mc();var K1=pr();Vc.exports=K1.URLSearchParams});var ji=l((Q2,Kc)=>{"use strict";var Hi=N(),W1=ft(),Y1=Re(),J1=hr(),Z1=Hi("".charAt),$c=Hi("".charCodeAt),X1=Hi("".slice),zc=function(e){return function(r,t){var n=Y1(J1(r)),i=W1(t),o=n.length,s,a;return i<0||i>=o?e?"":void 0:(s=$c(n,i),s<55296||s>56319||i+1===o||(a=$c(n,i+1))<56320||a>57343?e?Z1(n,i):s:e?X1(n,i,i+2):(s-55296<<10)+(a-56320)+65536)}};Kc.exports={codeAt:zc(!1),charAt:zc(!0)}});var Zc=l(()=>{"use strict";var Q1=ji().charAt,eg=Re(),Yc=yr(),rg=Ai(),Wc=mt(),Jc="String Iterator",tg=Yc.set,ng=Yc.getterFor(Jc);rg(String,"String",function(e){tg(this,{type:Jc,string:eg(e),index:0})},function(){var r=ng(this),t=r.string,n=r.index,i;return n>=t.length?Wc(void 0,!0):(i=Q1(t,n),r.index+=i.length,Wc(i,!1))})});var Qc=l(Xc=>{"use strict";Xc.f=Object.getOwnPropertySymbols});var nf=l((nE,tf)=>{"use strict";var ef=P(),ig=N(),og=ue(),sg=D(),ki=ci(),ag=Qc(),ug=ti(),cg=vr(),fg=_n(),Ye=Object.assign,rf=Object.defineProperty,lg=ig([].concat);tf.exports=!Ye||sg(function(){if(ef&&Ye({b:1},Ye(rf({},"a",{enumerable:!0,get:function(){rf(this,"b",{value:3,enumerable:!1})}}),{b:2})).b!==1)return!0;var e={},r={},t=Symbol("assign detection"),n="abcdefghijklmnopqrst";return e[t]=7,n.split("").forEach(function(i){r[i]=i}),Ye({},e)[t]!==7||ki(Ye({},r)).join("")!==n})?function(r,t){for(var n=cg(r),i=arguments.length,o=1,s=ag.f,a=ug.f;i>o;)for(var c=fg(arguments[o++]),f=s?lg(ki(c),s(c)):ki(c),h=f.length,u=0,d;h>u;)d=f[u++],(!ef||og(a,c,d))&&(n[d]=c[d]);return n}:Ye});var af=l((iE,sf)=>{"use strict";var hg=ue(),of=ve(),dg=it();sf.exports=function(e,r,t){var n,i;of(e);try{if(n=dg(e,"return"),!n){if(r==="throw")throw t;return t}n=hg(n,e)}catch(o){i=!0,n=o}if(r==="throw")throw t;if(i)throw n;return of(n),t}});var cf=l((oE,uf)=>{"use strict";var pg=ve(),xg=af();uf.exports=function(e,r,t,n){try{return n?r(pg(t)[0],t[1]):r(t)}catch(i){xg(e,"throw",i)}}});var lf=l((sE,ff)=>{"use strict";var gg=Z(),vg=Oe(),mg=gg("iterator"),yg=Array.prototype;ff.exports=function(e){return e!==void 0&&(vg.Array===e||yg[mg]===e)}});var df=l((aE,hf)=>{"use strict";var Eg=N(),Ag=R(),Gi=gr(),bg=Eg(Function.toString);Ag(Gi.inspectSource)||(Gi.inspectSource=function(e){return bg(e)});hf.exports=Gi.inspectSource});var yf=l((uE,mf)=>{"use strict";var Ig=N(),wg=D(),pf=R(),Sg=Ve(),_g=Te(),Og=df(),xf=function(){},gf=_g("Reflect","construct"),Mi=/^\s*(?:class|function)\b/,Tg=Ig(Mi.exec),Ng=!Mi.test(xf),Nr=function(r){if(!pf(r))return!1;try{return gf(xf,[],r),!0}catch{return!1}},vf=function(r){if(!pf(r))return!1;switch(Sg(r)){case"AsyncFunction":case"GeneratorFunction":case"AsyncGeneratorFunction":return!1}try{return Ng||!!Tg(Mi,Og(r))}catch{return!0}};vf.sham=!0;mf.exports=!gf||wg(function(){var e;return Nr(Nr.call)||!Nr(Object)||!Nr(function(){e=!0})||e})?vf:Nr});var Af=l((cE,Ef)=>{"use strict";var Cg=P(),Ug=Ne(),Rg=He();Ef.exports=function(e,r,t){Cg?Ug.f(e,r,Rg(0,t)):e[r]=t}});var Sf=l((fE,wf)=>{"use strict";var Fg=Ar(),Pg=ue(),qg=vr(),Bg=cf(),Lg=lf(),Dg=yf(),Hg=si(),bf=Af(),jg=_i(),kg=Et(),If=Array;wf.exports=function(r){var t=qg(r),n=Dg(this),i=arguments.length,o=i>1?arguments[1]:void 0,s=o!==void 0;s&&(o=Fg(o,i>2?arguments[2]:void 0));var a=kg(t),c=0,f,h,u,d,p,m;if(a&&!(this===If&&Lg(a)))for(h=n?new this:[],d=jg(t,a),p=d.next;!(u=Pg(p,d)).done;c++)m=s?Bg(d,o,[u.value,c],!0):u.value,bf(h,c,m);else for(f=Hg(t),h=n?new this(f):If(f);f>c;c++)m=s?o(t[c],c):t[c],bf(h,c,m);return h.length=c,h}});var Pf=l((lE,Ff)=>{"use strict";var Fe=N(),Vi=2147483647,Cr=36,Cf=1,Ki=26,Gg=38,Mg=700,Vg=72,$g=128,zg="-",Kg=/[^\0-\u007E]/,Uf=/[.\u3002\uFF0E\uFF61]/g,_f="Overflow: input needs wider integers to process",$i=Cr-Cf,Of=RangeError,Wg=Fe(Uf.exec),Je=Math.floor,zi=String.fromCharCode,Tf=Fe("".charCodeAt),Rf=Fe([].join),ye=Fe([].push),Yg=Fe("".replace),Jg=Fe("".split),Zg=Fe("".toLowerCase),Xg=function(e){for(var r=[],t=0,n=e.length;t<n;){var i=Tf(e,t++);if(i>=55296&&i<=56319&&t<n){var o=Tf(e,t++);(o&64512)===56320?ye(r,((i&1023)<<10)+(o&1023)+65536):(ye(r,i),t--)}else ye(r,i)}return r},Nf=function(e){return e+22+75*(e<26)},Qg=function(e,r,t){var n=0;for(e=t?Je(e/Mg):e>>1,e+=Je(e/r);e>$i*Ki>>1;)e=Je(e/$i),n+=Cr;return Je(n+($i+1)*e/(e+Gg))},ev=function(e){var r=[];e=Xg(e);var t=e.length,n=$g,i=0,o=Vg,s,a;for(s=0;s<e.length;s++)a=e[s],a<128&&ye(r,zi(a));var c=r.length,f=c;for(c&&ye(r,zg);f<t;){var h=Vi;for(s=0;s<e.length;s++)a=e[s],a>=n&&a<h&&(h=a);var u=f+1;if(h-n>Je((Vi-i)/u))throw new Of(_f);for(i+=(h-n)*u,n=h,s=0;s<e.length;s++){if(a=e[s],a<n&&++i>Vi)throw new Of(_f);if(a===n){for(var d=i,p=Cr;;){var m=p<=o?Cf:p>=o+Ki?Ki:p-o;if(d<m)break;var A=d-m,E=Cr-m;ye(r,zi(Nf(m+A%E))),d=Je(A/E),p+=Cr}ye(r,zi(Nf(d))),o=Qg(i,u,f===c),i=0,f++}}i++,n++}return Rf(r,"")};Ff.exports=function(e){var r=[],t=Jg(Yg(Zg(e),Uf,"."),"."),n,i;for(n=0;n<t.length;n++)i=t[n],ye(r,Wg(Kg,i)?"xn--"+ev(i):i);return Rf(r,".")}});var Xf=l(()=>{"use strict";Zc();var rv=Ue(),fo=P(),tv=Sr(),lo=U(),qf=Ar(),z=N(),Ut=Me(),G=wi(),nv=Si(),ao=J(),ho=nf(),Ze=Sf(),ee=Oi(),iv=ji().codeAt,ov=Pf(),xe=Re(),sv=$e(),av=_r(),zf=Li(),Kf=yr(),uv=Kf.set,Rt=Kf.getterFor("URL"),cv=zf.URLSearchParams,fv=zf.getState,Ur=lo.URL,uo=lo.TypeError,Ft=lo.parseInt,lv=Math.floor,Bf=Math.pow,$=z("".charAt),re=z(/./.exec),Fr=z([].join),hv=z(1.1.toString),dv=z([].pop),Qe=z([].push),Wi=z("".replace),pv=z([].shift),xv=z("".split),qr=z("".slice),Pt=z("".toLowerCase),gv=z([].unshift),vv="Invalid authority",Yi="Invalid scheme",Pe="Invalid host",Lf="Invalid port",Wf=/[a-z]/i,mv=/[\d+-.a-z]/i,co=/\d/,yv=/^0x/i,Ev=/^[0-7]+$/,Av=/^\d+$/,Yf=/^[\da-f]+$/i,bv=/[\0\t\n\r #%/:<>?@[\\\]^|]/,Iv=/[\0\t\n\r #/:<>?@[\\\]^|]/,wv=/^[\u0000-\u0020]+/,Sv=/(^|[^\u0000-\u0020])[\u0000-\u0020]+$/,_v=/[\t\n\r]/g,M,Ov=function(e){var r=xv(e,"."),t,n,i,o,s,a,c;if(r.length&&r[r.length-1]===""&&r.length--,t=r.length,t>4)return e;for(n=[],i=0;i<t;i++){if(o=r[i],o==="")return e;if(s=10,o.length>1&&$(o,0)==="0"&&(s=re(yv,o)?16:8,o=qr(o,s===8?1:2)),o==="")a=0;else{if(!re(s===10?Av:s===8?Ev:Yf,o))return e;a=Ft(o,s)}Qe(n,a)}for(i=0;i<t;i++)if(a=n[i],i===t-1){if(a>=Bf(256,5-t))return null}else if(a>255)return null;for(c=dv(n),i=0;i<n.length;i++)c+=n[i]*Bf(256,3-i);return c},Tv=function(e){var r=[0,0,0,0,0,0,0,0],t=0,n=null,i=0,o,s,a,c,f,h,u,d=function(){return $(e,i)};if(d()===":"){if($(e,1)!==":")return;i+=2,t++,n=t}for(;d();){if(t===8)return;if(d()===":"){if(n!==null)return;i++,t++,n=t;continue}for(o=s=0;s<4&&re(Yf,d());)o=o*16+Ft(d(),16),i++,s++;if(d()==="."){if(s===0||(i-=s,t>6))return;for(a=0;d();){if(c=null,a>0)if(d()==="."&&a<4)i++;else return;if(!re(co,d()))return;for(;re(co,d());){if(f=Ft(d(),10),c===null)c=f;else{if(c===0)return;c=c*10+f}if(c>255)return;i++}r[t]=r[t]*256+c,a++,(a===2||a===4)&&t++}if(a!==4)return;break}else if(d()===":"){if(i++,!d())return}else if(d())return;r[t++]=o}if(n!==null)for(h=t-n,t=7;t!==0&&h>0;)u=r[t],r[t--]=r[n+h-1],r[n+--h]=u;else if(t!==8)return;return r},Nv=function(e){for(var r=null,t=1,n=null,i=0,o=0;o<8;o++)e[o]!==0?(i>t&&(r=n,t=i),n=null,i=0):(n===null&&(n=o),++i);return i>t?n:r},Rr=function(e){var r,t,n,i;if(typeof e=="number"){for(r=[],t=0;t<4;t++)gv(r,e%256),e=lv(e/256);return Fr(r,".")}if(typeof e=="object"){for(r="",n=Nv(e),t=0;t<8;t++)i&&e[t]===0||(i&&(i=!1),n===t?(r+=t?":":"::",i=!0):(r+=hv(e[t],16),t<7&&(r+=":")));return"["+r+"]"}return e},Ct={},Jf=ho({},Ct,{" ":1,'"':1,"<":1,">":1,"`":1}),Zf=ho({},Jf,{"#":1,"?":1,"{":1,"}":1}),Ji=ho({},Zf,{"/":1,":":1,";":1,"=":1,"@":1,"[":1,"\\":1,"]":1,"^":1,"|":1}),Ee=function(e,r){var t=iv(e,0);return t>32&&t<127&&!ao(r,e)?e:encodeURIComponent(e)},Ot={ftp:21,file:null,http:80,https:443,ws:80,wss:443},Pr=function(e,r){var t;return e.length===2&&re(Wf,$(e,0))&&((t=$(e,1))===":"||!r&&t==="|")},Df=function(e){var r;return e.length>1&&Pr(qr(e,0,2))&&(e.length===2||(r=$(e,2))==="/"||r==="\\"||r==="?"||r==="#")},Cv=function(e){return e==="."||Pt(e)==="%2e"},Uv=function(e){return e=Pt(e),e===".."||e==="%2e."||e===".%2e"||e==="%2e%2e"},Zi={},Hf={},Xi={},jf={},kf={},Qi={},Gf={},Mf={},Tt={},Nt={},eo={},ro={},to={},no={},Vf={},io={},Xe={},ce={},$f={},qe={},pe={},po=function(e,r,t){var n=xe(e),i,o,s;if(r){if(o=this.parse(n),o)throw new uo(o);this.searchParams=null}else{if(t!==void 0&&(i=new po(t,!0)),o=this.parse(n,null,i),o)throw new uo(o);s=fv(new cv),s.bindURL(this),this.searchParams=s}};po.prototype={type:"URL",parse:function(e,r,t){var n=this,i=r||Zi,o=0,s="",a=!1,c=!1,f=!1,h,u,d,p;for(e=xe(e),r||(n.scheme="",n.username="",n.password="",n.host=null,n.port=null,n.path=[],n.query=null,n.fragment=null,n.cannotBeABaseURL=!1,e=Wi(e,wv,""),e=Wi(e,Sv,"$1")),e=Wi(e,_v,""),h=Ze(e);o<=h.length;){switch(u=h[o],i){case Zi:if(u&&re(Wf,u))s+=Pt(u),i=Hf;else{if(r)return Yi;i=Xi;continue}break;case Hf:if(u&&(re(mv,u)||u==="+"||u==="-"||u==="."))s+=Pt(u);else if(u===":"){if(r&&(n.isSpecial()!==ao(Ot,s)||s==="file"&&(n.includesCredentials()||n.port!==null)||n.scheme==="file"&&!n.host))return;if(n.scheme=s,r){n.isSpecial()&&Ot[n.scheme]===n.port&&(n.port=null);return}s="",n.scheme==="file"?i=no:n.isSpecial()&&t&&t.scheme===n.scheme?i=jf:n.isSpecial()?i=Mf:h[o+1]==="/"?(i=kf,o++):(n.cannotBeABaseURL=!0,Qe(n.path,""),i=$f)}else{if(r)return Yi;s="",i=Xi,o=0;continue}break;case Xi:if(!t||t.cannotBeABaseURL&&u!=="#")return Yi;if(t.cannotBeABaseURL&&u==="#"){n.scheme=t.scheme,n.path=ee(t.path),n.query=t.query,n.fragment="",n.cannotBeABaseURL=!0,i=pe;break}i=t.scheme==="file"?no:Qi;continue;case jf:if(u==="/"&&h[o+1]==="/")i=Tt,o++;else{i=Qi;continue}break;case kf:if(u==="/"){i=Nt;break}else{i=ce;continue}case Qi:if(n.scheme=t.scheme,u===M)n.username=t.username,n.password=t.password,n.host=t.host,n.port=t.port,n.path=ee(t.path),n.query=t.query;else if(u==="/"||u==="\\"&&n.isSpecial())i=Gf;else if(u==="?")n.username=t.username,n.password=t.password,n.host=t.host,n.port=t.port,n.path=ee(t.path),n.query="",i=qe;else if(u==="#")n.username=t.username,n.password=t.password,n.host=t.host,n.port=t.port,n.path=ee(t.path),n.query=t.query,n.fragment="",i=pe;else{n.username=t.username,n.password=t.password,n.host=t.host,n.port=t.port,n.path=ee(t.path),n.path.length--,i=ce;continue}break;case Gf:if(n.isSpecial()&&(u==="/"||u==="\\"))i=Tt;else if(u==="/")i=Nt;else{n.username=t.username,n.password=t.password,n.host=t.host,n.port=t.port,i=ce;continue}break;case Mf:if(i=Tt,u!=="/"||$(s,o+1)!=="/")continue;o++;break;case Tt:if(u!=="/"&&u!=="\\"){i=Nt;continue}break;case Nt:if(u==="@"){a&&(s="%40"+s),a=!0,d=Ze(s);for(var m=0;m<d.length;m++){var A=d[m];if(A===":"&&!f){f=!0;continue}var E=Ee(A,Ji);f?n.password+=E:n.username+=E}s=""}else if(u===M||u==="/"||u==="?"||u==="#"||u==="\\"&&n.isSpecial()){if(a&&s==="")return vv;o-=Ze(s).length+1,s="",i=eo}else s+=u;break;case eo:case ro:if(r&&n.scheme==="file"){i=io;continue}else if(u===":"&&!c){if(s==="")return Pe;if(p=n.parseHost(s),p)return p;if(s="",i=to,r===ro)return}else if(u===M||u==="/"||u==="?"||u==="#"||u==="\\"&&n.isSpecial()){if(n.isSpecial()&&s==="")return Pe;if(r&&s===""&&(n.includesCredentials()||n.port!==null))return;if(p=n.parseHost(s),p)return p;if(s="",i=Xe,r)return;continue}else u==="["?c=!0:u==="]"&&(c=!1),s+=u;break;case to:if(re(co,u))s+=u;else if(u===M||u==="/"||u==="?"||u==="#"||u==="\\"&&n.isSpecial()||r){if(s!==""){var b=Ft(s,10);if(b>65535)return Lf;n.port=n.isSpecial()&&b===Ot[n.scheme]?null:b,s=""}if(r)return;i=Xe;continue}else return Lf;break;case no:if(n.scheme="file",u==="/"||u==="\\")i=Vf;else if(t&&t.scheme==="file")switch(u){case M:n.host=t.host,n.path=ee(t.path),n.query=t.query;break;case"?":n.host=t.host,n.path=ee(t.path),n.query="",i=qe;break;case"#":n.host=t.host,n.path=ee(t.path),n.query=t.query,n.fragment="",i=pe;break;default:Df(Fr(ee(h,o),""))||(n.host=t.host,n.path=ee(t.path),n.shortenPath()),i=ce;continue}else{i=ce;continue}break;case Vf:if(u==="/"||u==="\\"){i=io;break}t&&t.scheme==="file"&&!Df(Fr(ee(h,o),""))&&(Pr(t.path[0],!0)?Qe(n.path,t.path[0]):n.host=t.host),i=ce;continue;case io:if(u===M||u==="/"||u==="\\"||u==="?"||u==="#"){if(!r&&Pr(s))i=ce;else if(s===""){if(n.host="",r)return;i=Xe}else{if(p=n.parseHost(s),p)return p;if(n.host==="localhost"&&(n.host=""),r)return;s="",i=Xe}continue}else s+=u;break;case Xe:if(n.isSpecial()){if(i=ce,u!=="/"&&u!=="\\")continue}else if(!r&&u==="?")n.query="",i=qe;else if(!r&&u==="#")n.fragment="",i=pe;else if(u!==M&&(i=ce,u!=="/"))continue;break;case ce:if(u===M||u==="/"||u==="\\"&&n.isSpecial()||!r&&(u==="?"||u==="#")){if(Uv(s)?(n.shortenPath(),u!=="/"&&!(u==="\\"&&n.isSpecial())&&Qe(n.path,"")):Cv(s)?u!=="/"&&!(u==="\\"&&n.isSpecial())&&Qe(n.path,""):(n.scheme==="file"&&!n.path.length&&Pr(s)&&(n.host&&(n.host=""),s=$(s,0)+":"),Qe(n.path,s)),s="",n.scheme==="file"&&(u===M||u==="?"||u==="#"))for(;n.path.length>1&&n.path[0]==="";)pv(n.path);u==="?"?(n.query="",i=qe):u==="#"&&(n.fragment="",i=pe)}else s+=Ee(u,Zf);break;case $f:u==="?"?(n.query="",i=qe):u==="#"?(n.fragment="",i=pe):u!==M&&(n.path[0]+=Ee(u,Ct));break;case qe:!r&&u==="#"?(n.fragment="",i=pe):u!==M&&(u==="'"&&n.isSpecial()?n.query+="%27":u==="#"?n.query+="%23":n.query+=Ee(u,Ct));break;case pe:u!==M&&(n.fragment+=Ee(u,Jf));break}o++}},parseHost:function(e){var r,t,n;if($(e,0)==="["){if($(e,e.length-1)!=="]"||(r=Tv(qr(e,1,-1)),!r))return Pe;this.host=r}else if(this.isSpecial()){if(e=ov(e),re(bv,e)||(r=Ov(e),r===null))return Pe;this.host=r}else{if(re(Iv,e))return Pe;for(r="",t=Ze(e),n=0;n<t.length;n++)r+=Ee(t[n],Ct);this.host=r}},cannotHaveUsernamePasswordPort:function(){return!this.host||this.cannotBeABaseURL||this.scheme==="file"},includesCredentials:function(){return this.username!==""||this.password!==""},isSpecial:function(){return ao(Ot,this.scheme)},shortenPath:function(){var e=this.path,r=e.length;r&&(this.scheme!=="file"||r!==1||!Pr(e[0],!0))&&e.length--},serialize:function(){var e=this,r=e.scheme,t=e.username,n=e.password,i=e.host,o=e.port,s=e.path,a=e.query,c=e.fragment,f=r+":";return i!==null?(f+="//",e.includesCredentials()&&(f+=t+(n?":"+n:"")+"@"),f+=Rr(i),o!==null&&(f+=":"+o)):r==="file"&&(f+="//"),f+=e.cannotBeABaseURL?s[0]:s.length?"/"+Fr(s,"/"):"",a!==null&&(f+="?"+a),c!==null&&(f+="#"+c),f},setHref:function(e){var r=this.parse(e);if(r)throw new uo(r);this.searchParams.update()},getOrigin:function(){var e=this.scheme,r=this.port;if(e==="blob")try{return new er(e.path[0]).origin}catch{return"null"}return e==="file"||!this.isSpecial()?"null":e+"://"+Rr(this.host)+(r!==null?":"+r:"")},getProtocol:function(){return this.scheme+":"},setProtocol:function(e){this.parse(xe(e)+":",Zi)},getUsername:function(){return this.username},setUsername:function(e){var r=Ze(xe(e));if(!this.cannotHaveUsernamePasswordPort()){this.username="";for(var t=0;t<r.length;t++)this.username+=Ee(r[t],Ji)}},getPassword:function(){return this.password},setPassword:function(e){var r=Ze(xe(e));if(!this.cannotHaveUsernamePasswordPort()){this.password="";for(var t=0;t<r.length;t++)this.password+=Ee(r[t],Ji)}},getHost:function(){var e=this.host,r=this.port;return e===null?"":r===null?Rr(e):Rr(e)+":"+r},setHost:function(e){this.cannotBeABaseURL||this.parse(e,eo)},getHostname:function(){var e=this.host;return e===null?"":Rr(e)},setHostname:function(e){this.cannotBeABaseURL||this.parse(e,ro)},getPort:function(){var e=this.port;return e===null?"":xe(e)},setPort:function(e){this.cannotHaveUsernamePasswordPort()||(e=xe(e),e===""?this.port=null:this.parse(e,to))},getPathname:function(){var e=this.path;return this.cannotBeABaseURL?e[0]:e.length?"/"+Fr(e,"/"):""},setPathname:function(e){this.cannotBeABaseURL||(this.path=[],this.parse(e,Xe))},getSearch:function(){var e=this.query;return e?"?"+e:""},setSearch:function(e){e=xe(e),e===""?this.query=null:($(e,0)==="?"&&(e=qr(e,1)),this.query="",this.parse(e,qe)),this.searchParams.update()},getSearchParams:function(){return this.searchParams.facade},getHash:function(){var e=this.fragment;return e?"#"+e:""},setHash:function(e){if(e=xe(e),e===""){this.fragment=null;return}$(e,0)==="#"&&(e=qr(e,1)),this.fragment="",this.parse(e,pe)},update:function(){this.query=this.searchParams.serialize()||null}};var er=function(r){var t=nv(this,B),n=av(arguments.length,1)>1?arguments[1]:void 0,i=uv(t,new po(r,!1,n));fo||(t.href=i.serialize(),t.origin=i.getOrigin(),t.protocol=i.getProtocol(),t.username=i.getUsername(),t.password=i.getPassword(),t.host=i.getHost(),t.hostname=i.getHostname(),t.port=i.getPort(),t.pathname=i.getPathname(),t.search=i.getSearch(),t.searchParams=i.getSearchParams(),t.hash=i.getHash())},B=er.prototype,V=function(e,r){return{get:function(){return Rt(this)[e]()},set:r&&function(t){return Rt(this)[r](t)},configurable:!0,enumerable:!0}};fo&&(G(B,"href",V("serialize","setHref")),G(B,"origin",V("getOrigin")),G(B,"protocol",V("getProtocol","setProtocol")),G(B,"username",V("getUsername","setUsername")),G(B,"password",V("getPassword","setPassword")),G(B,"host",V("getHost","setHost")),G(B,"hostname",V("getHostname","setHostname")),G(B,"port",V("getPort","setPort")),G(B,"pathname",V("getPathname","setPathname")),G(B,"search",V("getSearch","setSearch")),G(B,"searchParams",V("getSearchParams")),G(B,"hash",V("getHash","setHash")));Ut(B,"toJSON",function(){return Rt(this).serialize()},{enumerable:!0});Ut(B,"toString",function(){return Rt(this).serialize()},{enumerable:!0});Ur&&(oo=Ur.createObjectURL,so=Ur.revokeObjectURL,oo&&Ut(er,"createObjectURL",qf(oo,Ur)),so&&Ut(er,"revokeObjectURL",qf(so,Ur)));var oo,so;sv(er,"URL");rv({global:!0,constructor:!0,forced:!tv,sham:!fo},{URL:er})});var Qf=l(()=>{"use strict";Xf()});var tl=l(()=>{"use strict";var Rv=Ue(),Fv=Te(),rl=D(),Pv=_r(),el=Re(),qv=Sr(),xo=Fv("URL"),Bv=qv&&rl(function(){xo.canParse()}),Lv=rl(function(){return xo.canParse.length!==1});Rv({target:"URL",stat:!0,forced:!Bv||Lv},{canParse:function(r){var t=Pv(arguments.length,1),n=el(r),i=t<2||arguments[1]===void 0?void 0:el(arguments[1]);try{return!!new xo(n,i)}catch{return!1}}})});var il=l(()=>{"use strict";var Dv=Ue(),Hv=Te(),jv=_r(),nl=Re(),kv=Sr(),Gv=Hv("URL");Dv({target:"URL",stat:!0,forced:!kv},{parse:function(r){var t=jv(arguments.length,1),n=nl(r),i=t<2||arguments[1]===void 0?void 0:nl(arguments[1]);try{return new Gv(n,i)}catch{return null}}})});var ol=l(()=>{});var al=l((bE,sl)=>{"use strict";Di();Qf();tl();il();ol();var Mv=pr();sl.exports=Mv.URL});var cl=l((IE,ul)=>{"use strict";var Vv=al();ul.exports=Vv});var ll=l((wE,fl)=>{"use strict";var $v=cl();fl.exports=$v});var dl=l((SE,hl)=>{"use strict";hl.exports={CSSRuleList:0,CSSStyleDeclaration:0,CSSValueList:0,ClientRectList:0,DOMRectList:0,DOMStringList:0,DOMTokenList:1,DataTransferItemList:0,FileList:0,HTMLAllCollection:0,HTMLCollection:0,HTMLFormElement:0,HTMLSelectElement:0,MediaList:0,MimeTypeArray:0,NamedNodeMap:0,NodeList:1,PaintRequestList:0,Plugin:0,PluginArray:0,SVGLengthList:0,SVGNumberList:0,SVGPathSegList:0,SVGPointList:0,SVGStringList:0,SVGTransformList:0,SourceBufferList:0,StyleSheetList:0,TextTrackCueList:0,TextTrackList:0,TouchList:0}});var xl=l(()=>{"use strict";Ii();var zv=dl(),Kv=U(),Wv=$e(),pl=Oe();for(qt in zv)Wv(Kv[qt],qt),pl[qt]=pl.Array;var qt});var vl=l((TE,gl)=>{"use strict";var Yv=Di();xl();gl.exports=Yv});var yl=l((NE,ml)=>{"use strict";var Jv=vl();ml.exports=Jv});var Ll=l((Mr,Gr)=>{"use strict";Object.defineProperty(Mr,"__esModule",{value:!0});var Fl=new WeakMap,bo=new WeakMap;function S(e){let r=Fl.get(e);return console.assert(r!=null,"'this' is expected an Event object, but got",e),r}function Tl(e){if(e.passiveListener!=null){typeof console<"u"&&typeof console.error=="function"&&console.error("Unable to preventDefault inside passive event listener invocation.",e.passiveListener);return}e.event.cancelable&&(e.canceled=!0,typeof e.event.preventDefault=="function"&&e.event.preventDefault())}function sr(e,r){Fl.set(this,{eventTarget:e,event:r,eventPhase:2,currentTarget:e,canceled:!1,stopped:!1,immediateStopped:!1,passiveListener:null,timeStamp:r.timeStamp||Date.now()}),Object.defineProperty(this,"isTrusted",{value:!1,enumerable:!0});let t=Object.keys(r);for(let n=0;n<t.length;++n){let i=t[n];i in this||Object.defineProperty(this,i,Pl(i))}}sr.prototype={get type(){return S(this).event.type},get target(){return S(this).eventTarget},get currentTarget(){return S(this).currentTarget},composedPath(){let e=S(this).currentTarget;return e==null?[]:[e]},get NONE(){return 0},get CAPTURING_PHASE(){return 1},get AT_TARGET(){return 2},get BUBBLING_PHASE(){return 3},get eventPhase(){return S(this).eventPhase},stopPropagation(){let e=S(this);e.stopped=!0,typeof e.event.stopPropagation=="function"&&e.event.stopPropagation()},stopImmediatePropagation(){let e=S(this);e.stopped=!0,e.immediateStopped=!0,typeof e.event.stopImmediatePropagation=="function"&&e.event.stopImmediatePropagation()},get bubbles(){return!!S(this).event.bubbles},get cancelable(){return!!S(this).event.cancelable},preventDefault(){Tl(S(this))},get defaultPrevented(){return S(this).canceled},get composed(){return!!S(this).event.composed},get timeStamp(){return S(this).timeStamp},get srcElement(){return S(this).eventTarget},get cancelBubble(){return S(this).stopped},set cancelBubble(e){if(!e)return;let r=S(this);r.stopped=!0,typeof r.event.cancelBubble=="boolean"&&(r.event.cancelBubble=!0)},get returnValue(){return!S(this).canceled},set returnValue(e){e||Tl(S(this))},initEvent(){}};Object.defineProperty(sr.prototype,"constructor",{value:sr,configurable:!0,writable:!0});typeof window<"u"&&typeof window.Event<"u"&&(Object.setPrototypeOf(sr.prototype,window.Event.prototype),bo.set(window.Event.prototype,sr));function Pl(e){return{get(){return S(this).event[e]},set(r){S(this).event[e]=r},configurable:!0,enumerable:!0}}function em(e){return{value(){let r=S(this).event;return r[e].apply(r,arguments)},configurable:!0,enumerable:!0}}function rm(e,r){let t=Object.keys(r);if(t.length===0)return e;function n(i,o){e.call(this,i,o)}n.prototype=Object.create(e.prototype,{constructor:{value:n,configurable:!0,writable:!0}});for(let i=0;i<t.length;++i){let o=t[i];if(!(o in e.prototype)){let a=typeof Object.getOwnPropertyDescriptor(r,o).value=="function";Object.defineProperty(n.prototype,o,a?em(o):Pl(o))}}return n}function ql(e){if(e==null||e===Object.prototype)return sr;let r=bo.get(e);return r==null&&(r=rm(ql(Object.getPrototypeOf(e)),e),bo.set(e,r)),r}function tm(e,r){let t=ql(Object.getPrototypeOf(r));return new t(e,r)}function nm(e){return S(e).immediateStopped}function im(e,r){S(e).eventPhase=r}function om(e,r){S(e).currentTarget=r}function Nl(e,r){S(e).passiveListener=r}var Bl=new WeakMap,Cl=1,Ul=2,nn=3;function on(e){return e!==null&&typeof e=="object"}function kr(e){let r=Bl.get(e);if(r==null)throw new TypeError("'this' is expected an EventTarget object, but got another value.");return r}function sm(e){return{get(){let t=kr(this).get(e);for(;t!=null;){if(t.listenerType===nn)return t.listener;t=t.next}return null},set(r){typeof r!="function"&&!on(r)&&(r=null);let t=kr(this),n=null,i=t.get(e);for(;i!=null;)i.listenerType===nn?n!==null?n.next=i.next:i.next!==null?t.set(e,i.next):t.delete(e):n=i,i=i.next;if(r!==null){let o={listener:r,listenerType:nn,passive:!1,once:!1,next:null};n===null?t.set(e,o):n.next=o}},configurable:!0,enumerable:!0}}function Io(e,r){Object.defineProperty(e,`on${r}`,sm(r))}function Rl(e){function r(){ne.call(this)}r.prototype=Object.create(ne.prototype,{constructor:{value:r,configurable:!0,writable:!0}});for(let t=0;t<e.length;++t)Io(r.prototype,e[t]);return r}function ne(){if(this instanceof ne){Bl.set(this,new Map);return}if(arguments.length===1&&Array.isArray(arguments[0]))return Rl(arguments[0]);if(arguments.length>0){let e=new Array(arguments.length);for(let r=0;r<arguments.length;++r)e[r]=arguments[r];return Rl(e)}throw new TypeError("Cannot call a class as a function")}ne.prototype={addEventListener(e,r,t){if(r==null)return;if(typeof r!="function"&&!on(r))throw new TypeError("'listener' should be a function or an object.");let n=kr(this),i=on(t),s=(i?!!t.capture:!!t)?Cl:Ul,a={listener:r,listenerType:s,passive:i&&!!t.passive,once:i&&!!t.once,next:null},c=n.get(e);if(c===void 0){n.set(e,a);return}let f=null;for(;c!=null;){if(c.listener===r&&c.listenerType===s)return;f=c,c=c.next}f.next=a},removeEventListener(e,r,t){if(r==null)return;let n=kr(this),o=(on(t)?!!t.capture:!!t)?Cl:Ul,s=null,a=n.get(e);for(;a!=null;){if(a.listener===r&&a.listenerType===o){s!==null?s.next=a.next:a.next!==null?n.set(e,a.next):n.delete(e);return}s=a,a=a.next}},dispatchEvent(e){if(e==null||typeof e.type!="string")throw new TypeError('"event.type" should be a string.');let r=kr(this),t=e.type,n=r.get(t);if(n==null)return!0;let i=tm(this,e),o=null;for(;n!=null;){if(n.once?o!==null?o.next=n.next:n.next!==null?r.set(t,n.next):r.delete(t):o=n,Nl(i,n.passive?n.listener:null),typeof n.listener=="function")try{n.listener.call(this,i)}catch(s){typeof console<"u"&&typeof console.error=="function"&&console.error(s)}else n.listenerType!==nn&&typeof n.listener.handleEvent=="function"&&n.listener.handleEvent(i);if(nm(i))break;n=n.next}return Nl(i,null),im(i,0),om(i,null),!i.defaultPrevented}};Object.defineProperty(ne.prototype,"constructor",{value:ne,configurable:!0,writable:!0});typeof window<"u"&&typeof window.EventTarget<"u"&&Object.setPrototypeOf(ne.prototype,window.EventTarget.prototype);Mr.defineEventAttribute=Io;Mr.EventTarget=ne;Mr.default=ne;Gr.exports=ne;Gr.exports.EventTarget=Gr.exports.default=ne;Gr.exports.defineEventAttribute=Io});var p0=l(($I,d0)=>{"use strict";var Gm=["\u963F","\u54CE","\u5B89","\u80AE","\u51F9","\u516B","\u6300","\u6273","\u90A6","\u52F9","\u9642","\u5954","\u4F3B","\u5C44","\u8FB9","\u706C","\u618B","\u6C43","\u51AB","\u7676","\u5CEC","\u5693","\u5072","\u53C2","\u4ED3","\u64A1","\u518A","\u5D7E","\u66FD","\u53C9","\u8286","\u8FBF","\u4F25","\u6284","\u8F66","\u62BB","\u9637","\u5403","\u5145","\u62BD","\u51FA","\u6B3B","\u63E3","\u5DDB","\u5205","\u5439","\u65FE","\u9034","\u5472","\u5306","\u51D1","\u7C97","\u6C46","\u5D14","\u90A8","\u6413","\u5491","\u5446","\u4E39","\u5F53","\u5200","\u561A","\u6265","\u706F","\u6C10","\u7538","\u5201","\u7239","\u4E01","\u4E1F","\u4E1C","\u543A","\u53BE","\u8011","\u5796","\u5428","\u591A","\u59B8","\u8BF6","\u5940","\u97A5","\u513F","\u53D1","\u5E06","\u531A","\u98DE","\u5206","\u4E30","\u8985","\u4ECF","\u7D11","\u592B","\u65EE","\u4F85","\u7518","\u5188","\u768B","\u6208","\u7ED9","\u6839","\u522F","\u5DE5","\u52FE","\u4F30","\u74DC","\u4E56","\u5173","\u5149","\u5F52","\u4E28","\u5459","\u54C8","\u548D","\u4F44","\u592F","\u8320","\u8BC3","\u9ED2","\u62EB","\u4EA8","\u5677","\u53FF","\u9F41","\u4E4E","\u82B1","\u6000","\u6B22","\u5DDF","\u7070","\u660F","\u5419","\u4E0C","\u52A0","\u620B","\u6C5F","\u827D","\u9636","\u5DFE","\u5755","\u5182","\u4E29","\u51E5","\u59E2","\u5658","\u519B","\u5494","\u5F00","\u520A","\u5FFC","\u5C3B","\u533C","\u808E","\u52A5","\u7A7A","\u62A0","\u625D","\u5938","\u84AF","\u5BBD","\u5321","\u4E8F","\u5764","\u6269","\u5783","\u6765","\u5170","\u5577","\u635E","\u808B","\u52D2","\u5D1A","\u54E9","\u4FE9","\u5941","\u826F","\u64A9","\u6BDF","\u62CE","\u4F36","\u6E9C","\u56D6","\u9F99","\u779C","\u565C","\u9A74","\u5A08","\u63A0","\u62A1","\u7F57","\u5463","\u5988","\u57CB","\u5ADA","\u7264","\u732B","\u4E48","\u5445","\u95E8","\u753F","\u54AA","\u5B80","\u55B5","\u4E5C","\u6C11","\u540D","\u8C2C","\u6478","\u54DE","\u6BEA","\u55EF","\u62CF","\u8149","\u56E1","\u56D4","\u5B6C","\u7592","\u5A1E","\u6041","\u80FD","\u59AE","\u62C8","\u5A18","\u9E1F","\u634F","\u56DC","\u5B81","\u599E","\u519C","\u7FBA","\u5974","\u5973","\u597B","\u759F","\u9EC1","\u632A","\u5594","\u8BB4","\u5991","\u62CD","\u7705","\u4E53","\u629B","\u5478","\u55B7","\u5309","\u4E15","\u56E8","\u527D","\u6C15","\u59D8","\u4E52","\u948B","\u5256","\u4EC6","\u4E03","\u6390","\u5343","\u545B","\u6084","\u767F","\u4EB2","\u9751","\u536D","\u4E18","\u533A","\u5CD1","\u7F3A","\u590B","\u5465","\u7A63","\u5A06","\u60F9","\u4EBA","\u6254","\u65E5","\u8338","\u53B9","\u909A","\u633C","\u5827","\u5A51","\u77A4","\u637C","\u4EE8","\u6BE2","\u4E09","\u6852","\u63BB","\u95AA","\u68EE","\u50E7","\u6740","\u7B5B","\u5C71","\u4F24","\u5F30","\u5962","\u7533","\u5347","\u5C38","\u53CE","\u4E66","\u5237","\u8870","\u95E9","\u53CC","\u813D","\u542E","\u8BF4","\u53B6","\u5FEA","\u635C","\u82CF","\u72FB","\u590A","\u5B59","\u5506","\u4ED6","\u56FC","\u574D","\u6C64","\u5932","\u5FD1","\u71A5","\u5254","\u5929","\u65EB","\u5E16","\u5385","\u56F2","\u5077","\u51F8","\u6E4D","\u63A8","\u541E","\u4E47","\u7A75","\u6B6A","\u5F2F","\u5C23","\u5371","\u6637","\u7FC1","\u631D","\u4E4C","\u5915","\u8672","\u4ED9","\u4E61","\u7071","\u4E9B","\u5FC3","\u661F","\u51F6","\u4F11","\u5401","\u5405","\u524A","\u5743","\u4E2B","\u6079","\u592E","\u5E7A","\u503B","\u4E00","\u56D9","\u5E94","\u54DF","\u4F63","\u4F18","\u625C","\u56E6","\u66F0","\u6655","\u5E00","\u707D","\u5142","\u5328","\u50AE","\u5219","\u8D3C","\u600E","\u5897","\u624E","\u635A","\u6CBE","\u5F20","\u4F4B","\u8707","\u8D1E","\u4E89","\u4E4B","\u4E2D","\u5DDE","\u6731","\u6293","\u62FD","\u4E13","\u5986","\u96B9","\u5B92","\u5353","\u4E72","\u5B97","\u90B9","\u79DF","\u94BB","\u539C","\u5C0A","\u6628","\u5159"],Mm=["A","AI","AN","ANG","AO","BA","BAI","BAN","BANG","BAO","BEI","BEN","BENG","BI","BIAN","BIAO","BIE","BIN","BING","BO","BU","CA","CAI","CAN","CANG","CAO","CE","CEN","CENG","CHA","CHAI","CHAN","CHANG","CHAO","CHE","CHEN","CHENG","CHI","CHONG","CHOU","CHU","CHUA","CHUAI","CHUAN","CHUANG","CHUI","CHUN","CHUO","CI","CONG","COU","CU","CUAN","CUI","CUN","CUO","DA","DAI","DAN","DANG","DAO","DE","DEN","DENG","DI","DIAN","DIAO","DIE","DING","DIU","DONG","DOU","DU","DUAN","DUI","DUN","DUO","E","EI","EN","ENG","ER","FA","FAN","FANG","FEI","FEN","FENG","FIAO","FO","FOU","FU","GA","GAI","GAN","GANG","GAO","GE","GEI","GEN","GENG","GONG","GOU","GU","GUA","GUAI","GUAN","GUANG","GUI","GUN","GUO","HA","HAI","HAN","HANG","HAO","HE","HEI","HEN","HENG","HM","HONG","HOU","HU","HUA","HUAI","HUAN","HUANG","HUI","HUN","HUO","JI","JIA","JIAN","JIANG","JIAO","JIE","JIN","JING","JIONG","JIU","JU","JUAN","JUE","JUN","KA","KAI","KAN","KANG","KAO","KE","KEN","KENG","KONG","KOU","KU","KUA","KUAI","KUAN","KUANG","KUI","KUN","KUO","LA","LAI","LAN","LANG","LAO","LE","LEI","LENG","LI","LIA","LIAN","LIANG","LIAO","LIE","LIN","LING","LIU","LO","LONG","LOU","LU","LV","LUAN","LVE","LUN","LUO","M","MA","MAI","MAN","MANG","MAO","ME","MEI","MEN","MENG","MI","MIAN","MIAO","MIE","MIN","MING","MIU","MO","MOU","MU","N","NA","NAI","NAN","NANG","NAO","NE","NEI","NEN","NENG","NI","NIAN","NIANG","NIAO","NIE","NIN","NING","NIU","NONG","NOU","NU","NV","NUAN","NVE","NUN","NUO","O","OU","PA","PAI","PAN","PANG","PAO","PEI","PEN","PENG","PI","PIAN","PIAO","PIE","PIN","PING","PO","POU","PU","QI","QIA","QIAN","QIANG","QIAO","QIE","QIN","QING","QIONG","QIU","QU","QUAN","QUE","QUN","RAN","RANG","RAO","RE","REN","RENG","RI","RONG","ROU","RU","RUA","RUAN","RUI","RUN","RUO","SA","SAI","SAN","SANG","SAO","SE","SEN","SENG","SHA","SHAI","SHAN","SHANG","SHAO","SHE","SHEN","SHENG","SHI","SHOU","SHU","SHUA","SHUAI","SHUAN","SHUANG","SHUI","SHUN","SHUO","SI","SONG","SOU","SU","SUAN","SUI","SUN","SUO","TA","TAI","TAN","TANG","TAO","TE","TENG","TI","TIAN","TIAO","TIE","TING","TONG","TOU","TU","TUAN","TUI","TUN","TUO","WA","WAI","WAN","WANG","WEI","WEN","WENG","WO","WU","XI","XIA","XIAN","XIANG","XIAO","XIE","XIN","XING","XIONG","XIU","XU","XUAN","XUE","XUN","YA","YAN","YANG","YAO","YE","YI","YIN","YING","YO","YONG","YOU","YU","YUAN","YUE","YUN","ZA","ZAI","ZAN","ZANG","ZAO","ZE","ZEI","ZEN","ZENG","ZHA","ZHAI","ZHAN","ZHANG","ZHAO","ZHE","ZHEN","ZHENG","ZHI","ZHONG","ZHOU","ZHU","ZHUA","ZHUAI","ZHUAN","ZHUANG","ZHUI","ZHUN","ZHUO","ZI","ZONG","ZOU","ZU","ZUAN","ZUI","ZUN","ZUO",""],Vm={\u66FE:"ZENG",\u6C88:"SHEN",\u55F2:"DIA",\u78A1:"ZHOU",\u8052:"GUO",\u7094:"QUE",\u86B5:"KE",\u7809:"HUA",\u5B24:"MO",\u5B37:"MO",\u8E52:"PAN",\u8E4A:"XI",\u4E2C:"PAN",\u9730:"XIAN",\u8398:"XIN",\u8C49:"CHI",\u9967:"XING",\u7B60:"JUN",\u957F:"CHANG",\u5E27:"ZHEN",\u5CD9:"SHI",\u90CD:"NA",\u828E:"XIONG",\u8C01:"SHUI"};d0.exports={PINYINS:Mm,UNIHANS:Gm,EXCEPTIONS:Vm}});var y0=l((zI,m0)=>{"use strict";var $m=typeof Symbol=="function"&&typeof Symbol.iterator=="symbol"?function(e){return typeof e}:function(e){return e&&typeof Symbol=="function"&&e.constructor===Symbol&&e!==Symbol.prototype?"symbol":typeof e},En=p0(),zm="\u963F",Km="\u9FFF",Wm=1,Jr=2,Ho=3,Yr=null,An=void 0;function Ym(e){e&&(typeof e=="function"&&(e=[e]),e.forEach&&e.forEach(function(r){typeof r=="function"&&r(En)}))}function g0(e){return!e&&Yr!==null||((typeof Intl>"u"?"undefined":$m(Intl))==="object"&&Intl.Collator?(An=new Intl.Collator(["zh-Hans-CN","zh-CN"]),Yr=Intl.Collator.supportedLocalesOf(["zh-CN"]).length===1):Yr=!1),Yr}function v0(e){var r=En.UNIHANS,t=En.PINYINS,n=En.EXCEPTIONS,i={source:e};if(e in n)return i.type=Jr,i.target=n[e],i;var o=-1,s=void 0;if(e.charCodeAt(0)<256)return i.type=Wm,i.target=e,i;if(s=An.compare(e,zm),s<0)return i.type=Ho,i.target=e,i;if(s===0)i.type=Jr,o=0;else{if(s=An.compare(e,Km),s>0)return i.type=Ho,i.target=e,i;s===0&&(i.type=Jr,o=r.length-1)}if(i.type=Jr,o<0)for(var a=0,c=r.length-1;a<=c;){o=~~((a+c)/2);var f=r[o];if(s=An.compare(e,f),s===0)break;s>0?a=o+1:c=o-1}return s<0&&o--,i.target=t[o],i.target||(i.type=Ho,i.target=i.source),i}function x0(e){if(typeof e!="string")throw new Error("argument should be string.");if(!g0())throw new Error("not support Intl or zh-CN language.");return e.split("").map(function(r){return v0(r)})}m0.exports={isSupported:g0,parse:x0,patchDict:Ym,genToken:v0,convertToPinyin:function(r,t,n){return x0(r).map(function(i){return n&&i.type===Jr?i.target.toLowerCase():i.target}).join(t||"")}}});var A0=l((jo,E0)=>{"use strict";jo=E0.exports=function(r){r.EXCEPTIONS={\u55F2:"DIA",\u78A1:"ZHOU",\u8052:"GUO",\u7094:"QUE",\u86B5:"KE",\u7809:"HUA",\u5B37:"MO",\u8E4A:"XI",\u4E2C:"PAN",\u9730:"XIAN",\u8C49:"CHI",\u9967:"XING",\u5E27:"ZHEN",\u828E:"XIONG",\u8C01:"SHUI",\u94B6:"KE"},r.UNIHANS[91]="\u4F15",r.UNIHANS[347]="\u4EDA",r.UNIHANS[393]="\u8BCC",r.UNIHANS[39]="\u5A64",r.UNIHANS[50]="\u8160",r.UNIHANS[369]="\u6538",r.UNIHANS[123]="\u4E6F",r.UNIHANS[171]="\u5215",r.UNIHANS[102]="\u4F5D",r.UNIHANS[126]="\u72BF",r.UNIHANS[176]="\u5217",r.UNIHANS[178]="\u5222",r.UNIHANS[252]="\u5A1D",r.UNIHANS[330]="\u5078"};jo.shouldPatch=function(r){return typeof r!="function"?!1:r("\u4F15").target==="FOU"&&r("\u4EDA").target==="XIA"&&r("\u8BCC").target==="ZHONG"&&r("\u5A64").target==="CHONG"&&r("\u8160").target==="CONG"&&r("\u6538").target==="YONG"&&r("\u4E6F").target==="HOU"&&r("\u5215").target==="LENG"&&r("\u4F5D").target==="GONG"&&r("\u72BF").target==="HUAI"&&r("\u5217").target==="LIAO"&&r("\u5222").target==="LIN"&&r("\u94B6").target==="E"}});var w0=l((KI,I0)=>{"use strict";var bn=y0(),b0=A0();bn.isSupported()&&b0.shouldPatch(bn.genToken)&&bn.patchDict(b0);I0.exports=bn});var Qm={};F0(Qm,{createWanpanWidget:()=>O0});var zl=Qr(ll(),1),Kl=Qr(yl(),1);var Bt="utf-8";function y(e,r=void 0){if(e)throw TypeError("Decoder error");return r||65533}function O(e){throw TypeError("The code point "+e+" could not be encoded.")}function Br(e){let r=String(e).trim().toLowerCase();return r in go?go[r]:null}var vo=[{encodings:[{labels:["unicode-1-1-utf-8","utf-8","utf8"],name:"UTF-8"}],heading:"The Encoding"},{encodings:[{labels:["866","cp866","csibm866","ibm866"],name:"IBM866"},{labels:["csisolatin2","iso-8859-2","iso-ir-101","iso8859-2","iso88592","iso_8859-2","iso_8859-2:1987","l2","latin2"],name:"ISO-8859-2"},{labels:["csisolatin3","iso-8859-3","iso-ir-109","iso8859-3","iso88593","iso_8859-3","iso_8859-3:1988","l3","latin3"],name:"ISO-8859-3"},{labels:["csisolatin4","iso-8859-4","iso-ir-110","iso8859-4","iso88594","iso_8859-4","iso_8859-4:1988","l4","latin4"],name:"ISO-8859-4"},{labels:["csisolatincyrillic","cyrillic","iso-8859-5","iso-ir-144","iso8859-5","iso88595","iso_8859-5","iso_8859-5:1988"],name:"ISO-8859-5"},{labels:["arabic","asmo-708","csiso88596e","csiso88596i","csisolatinarabic","ecma-114","iso-8859-6","iso-8859-6-e","iso-8859-6-i","iso-ir-127","iso8859-6","iso88596","iso_8859-6","iso_8859-6:1987"],name:"ISO-8859-6"},{labels:["csisolatingreek","ecma-118","elot_928","greek","greek8","iso-8859-7","iso-ir-126","iso8859-7","iso88597","iso_8859-7","iso_8859-7:1987","sun_eu_greek"],name:"ISO-8859-7"},{labels:["csiso88598e","csisolatinhebrew","hebrew","iso-8859-8","iso-8859-8-e","iso-ir-138","iso8859-8","iso88598","iso_8859-8","iso_8859-8:1988","visual"],name:"ISO-8859-8"},{labels:["csiso88598i","iso-8859-8-i","logical"],name:"ISO-8859-8-I"},{labels:["csisolatin6","iso-8859-10","iso-ir-157","iso8859-10","iso885910","l6","latin6"],name:"ISO-8859-10"},{labels:["iso-8859-13","iso8859-13","iso885913"],name:"ISO-8859-13"},{labels:["iso-8859-14","iso8859-14","iso885914"],name:"ISO-8859-14"},{labels:["csisolatin9","iso-8859-15","iso8859-15","iso885915","iso_8859-15","l9"],name:"ISO-8859-15"},{labels:["iso-8859-16"],name:"ISO-8859-16"},{labels:["cskoi8r","koi","koi8","koi8-r","koi8_r"],name:"KOI8-R"},{labels:["koi8-ru","koi8-u"],name:"KOI8-U"},{labels:["csmacintosh","mac","macintosh","x-mac-roman"],name:"macintosh"},{labels:["dos-874","iso-8859-11","iso8859-11","iso885911","tis-620","windows-874"],name:"windows-874"},{labels:["cp1250","windows-1250","x-cp1250"],name:"windows-1250"},{labels:["cp1251","windows-1251","x-cp1251"],name:"windows-1251"},{labels:["ansi_x3.4-1968","cp1252","cp819","ibm819","iso-ir-100","windows-1252","x-cp1252"],name:"windows-1252"},{labels:["ascii","us-ascii","iso-8859-1","iso8859-1","iso88591","iso_8859-1","iso_8859-1:1987","l1","latin1","csisolatin1"],name:"iso-8859-1"},{labels:["cp1253","windows-1253","x-cp1253"],name:"windows-1253"},{labels:["cp1254","csisolatin5","iso-8859-9","iso-ir-148","iso8859-9","iso88599","iso_8859-9","iso_8859-9:1989","l5","latin5","windows-1254","x-cp1254"],name:"windows-1254"},{labels:["cp1255","windows-1255","x-cp1255"],name:"windows-1255"},{labels:["cp1256","windows-1256","x-cp1256"],name:"windows-1256"},{labels:["cp1257","windows-1257","x-cp1257"],name:"windows-1257"},{labels:["cp1258","windows-1258","x-cp1258"],name:"windows-1258"},{labels:["x-mac-cyrillic","x-mac-ukrainian"],name:"x-mac-cyrillic"}],heading:"Legacy single-byte encodings"},{encodings:[{labels:["chinese","csgb2312","csiso58gb231280","gb2312","gb_2312","gb_2312-80","gbk","iso-ir-58","x-gbk"],name:"GBK"},{labels:["gb18030"],name:"gb18030"}],heading:"Legacy multi-byte Chinese (simplified) encodings"},{encodings:[{labels:["big5","big5-hkscs","cn-big5","csbig5","x-x-big5"],name:"Big5"}],heading:"Legacy multi-byte Chinese (traditional) encodings"},{encodings:[{labels:["cseucpkdfmtjapanese","euc-jp","x-euc-jp"],name:"EUC-JP"},{labels:["csiso2022jp","iso-2022-jp"],name:"ISO-2022-JP"},{labels:["csshiftjis","ms932","ms_kanji","shift-jis","shift_jis","sjis","windows-31j","x-sjis"],name:"Shift_JIS"}],heading:"Legacy multi-byte Japanese encodings"},{encodings:[{labels:["cseuckr","csksc56011987","euc-kr","iso-ir-149","korean","ks_c_5601-1987","ks_c_5601-1989","ksc5601","ksc_5601","windows-949"],name:"EUC-KR"}],heading:"Legacy multi-byte Korean encodings"},{encodings:[{labels:["csiso2022kr","hz-gb-2312","iso-2022-cn","iso-2022-cn-ext","iso-2022-kr"],name:"replacement"},{labels:["utf-16be"],name:"UTF-16BE"},{labels:["utf-16","utf-16le"],name:"UTF-16LE"},{labels:["x-user-defined"],name:"x-user-defined"}],heading:"Legacy miscellaneous encodings"}],go={};vo.forEach(e=>{e.encodings.forEach(r=>{r.labels.forEach(t=>{go[t]=r})})});function mo(e){return Array.isArray(e)?e:[e]}function x(e,r,t){return r<=e&&e<=t}function El(e,r){return e.indexOf(r)!==-1}function rr(e){if(e==null)return{};if(e===Object(e))return e;throw TypeError("Could not convert argument to dictionary")}function Al(e){let r=String(e),t=r.length,n=0,i=[];for(;n<t;){let o=r.charCodeAt(n);if(o<55296||o>57343)i.push(o);else if(56320<=o&&o<=57343)i.push(65533);else if(55296<=o&&o<=56319)if(n===t-1)i.push(65533);else{let s=r.charCodeAt(n+1);if(56320<=s&&s<=57343){let a=o&1023,c=s&1023;i.push(65536+(a<<10)+c),n+=1}else i.push(65533)}n+=1}return i}function bl(e){let r="";for(let t=0;t<e.length;++t){let n=e[t];n<=65535?r+=String.fromCharCode(n):(n-=65536,r+=String.fromCharCode((n>>10)+55296,(n&1023)+56320))}return r}function Lt(){if(typeof global<"u")return global;if(typeof window<"u")return window;if(typeof self<"u")return self}var yo;function Zv(){if(typeof TextEncodingIndexes<"u")return TextEncodingIndexes.encodingIndexes;let e=Lt();return e?"TextEncodingIndexes"in e?global.TextEncodingIndexes.encodingIndexes:"encoding-indexes"in e?global.encodingIndexes:null:null}function Dt(){if(yo)return yo;let e=Zv();return e?(yo=e,e):null}function K(e,r){return r&&r[e]||null}function te(e,r){let t=r.indexOf(e);return t===-1?null:t}function I(e){let r=Dt();if(!r)throw Error("Indexes missing. Did you forget to include encoding-indexes.js first?");return r[e]}function Il(e){if(e>39419&&e<189e3||e>1237575)return null;if(e===7457)return 59335;let r=0,t=0,n=I("gb18030-ranges");for(let i=0;i<n.length;++i){let o=mo(n[i]);if(o[0]<=e)r=o[0],t=o[1];else break}return t+e-r}function wl(e){if(e===59335)return 7457;let r=0,t=0,n=I("gb18030-ranges");for(let i=0;i<n.length;++i){let o=n[i],s=mo(o);if(s[1]<=e)r=s[1],t=s[0];else break}return t+e-r}function Sl(e){return Eo=Eo||I("jis0208").map(function(t,n){return x(n,8272,8835)?null:t}),Eo.indexOf(e)}var Eo;function _l(e){Ao=Ao||I("big5").map((t,n)=>n<5024?null:t);let r=Ao;return e===9552||e===9566||e===9569||e===9578||e===21313||e===21317?r.lastIndexOf(e):te(e,r)}var Ao;function T(e){return 0<=e&&e<=127}var _=T,g=-1;var Ht=class{constructor(r){this.fatal=r.fatal,this.Big5_lead=0}handler(r,t){if(t===g&&this.Big5_lead!==0)return this.Big5_lead=0,y(this.fatal);if(t===g&&this.Big5_lead===0)return-1;if(this.Big5_lead!==0){let n=this.Big5_lead,i=null;this.Big5_lead=0;let o=t<127?64:98;switch((x(t,64,126)||x(t,161,254))&&(i=(n-129)*157+(t-o)),i){case 1133:return[202,772];case 1135:return[202,780];case 1164:return[234,772];case 1166:return[234,780]}let s=i===null?null:K(i,I("big5"));return s===null&&T(t)&&r.prepend(t),s===null?y(this.fatal):s}return T(t)?t:x(t,129,254)?(this.Big5_lead=t,null):y(this.fatal)}};var jt=class{constructor(r){this.fatal=r.fatal}handler(r,t){if(t===g)return-1;if(_(t))return t;let n=_l(t);if(n===null)return O(t);let i=Math.floor(n/157)+129;if(i<161)return O(t);let o=n%157,s=o<63?64:98;return[i,o+s]}};var kt=class{constructor(r){this.fatal=r.fatal,this.eucjp_jis0212_flag=!1,this.eucjp_lead=0}handler(r,t){if(t===g&&this.eucjp_lead!==0)return this.eucjp_lead=0,y(this.fatal);if(t===g&&this.eucjp_lead===0)return-1;if(this.eucjp_lead===142&&x(t,161,223))return this.eucjp_lead=0,65216+t;if(this.eucjp_lead===143&&x(t,161,254))return this.eucjp_jis0212_flag=!0,this.eucjp_lead=t,null;if(this.eucjp_lead!==0){let n=this.eucjp_lead;this.eucjp_lead=0;let i=null;return x(n,161,254)&&x(t,161,254)&&(i=K((n-161)*94+(t-161),I(this.eucjp_jis0212_flag?"jis0212":"jis0208"))),this.eucjp_jis0212_flag=!1,x(t,161,254)||r.prepend(t),i===null?y(this.fatal):i}return T(t)?t:t===142||t===143||x(t,161,254)?(this.eucjp_lead=t,null):y(this.fatal)}};var Gt=class{constructor(r){this.fatal=r.fatal}handler(r,t){if(t===g)return-1;if(_(t))return t;if(t===165)return 92;if(t===8254)return 126;if(x(t,65377,65439))return[142,t-65377+161];t===8722&&(t=65293);let n=te(t,I("jis0208"));if(n===null)return O(t);let i=Math.floor(n/94)+161,o=n%94+161;return[i,o]}};var Mt=class{constructor(r){this.fatal=r.fatal,this.euckr_lead=0}handler(r,t){if(t===g&&this.euckr_lead!==0)return this.euckr_lead=0,y(this.fatal);if(t===g&&this.euckr_lead===0)return-1;if(this.euckr_lead!==0){let n=this.euckr_lead,i=null;this.euckr_lead=0,x(t,65,254)&&(i=(n-129)*190+(t-65));let o=i===null?null:K(i,I("euc-kr"));return i===null&&T(t)&&r.prepend(t),o===null?y(this.fatal):o}return T(t)?t:x(t,129,254)?(this.euckr_lead=t,null):y(this.fatal)}};var Vt=class{constructor(r){this.fatal=r.fatal}handler(r,t){if(t===g)return-1;if(_(t))return t;let n=te(t,I("euc-kr"));if(n===null)return O(t);let i=Math.floor(n/190)+129,o=n%190+65;return[i,o]}};var Lr=class{constructor(r){this.fatal=r.fatal,this.gb18030_first=0,this.gb18030_second=0,this.gb18030_third=0}handler(r,t){if(t===g&&this.gb18030_first===0&&this.gb18030_second===0&&this.gb18030_third===0)return-1;t===g&&(this.gb18030_first!==0||this.gb18030_second!==0||this.gb18030_third!==0)&&(this.gb18030_first=0,this.gb18030_second=0,this.gb18030_third=0,y(this.fatal));let n;if(this.gb18030_third!==0){n=null,x(t,48,57)&&(n=Il((((this.gb18030_first-129)*10+this.gb18030_second-48)*126+this.gb18030_third-129)*10+t-48));let i=[this.gb18030_second,this.gb18030_third,t];return this.gb18030_first=0,this.gb18030_second=0,this.gb18030_third=0,n===null?(r.prepend(i),y(this.fatal)):n}if(this.gb18030_second!==0)return x(t,129,254)?(this.gb18030_third=t,null):(r.prepend([this.gb18030_second,t]),this.gb18030_first=0,this.gb18030_second=0,y(this.fatal));if(this.gb18030_first!==0){if(x(t,48,57))return this.gb18030_second=t,null;let i=this.gb18030_first,o=null;this.gb18030_first=0;let s=t<127?64:65;return(x(t,64,126)||x(t,128,254))&&(o=(i-129)*190+(t-s)),n=o===null?null:K(o,I("gb18030")),n===null&&T(t)&&r.prepend(t),n===null?y(this.fatal):n}return T(t)?t:t===128?8364:x(t,129,254)?(this.gb18030_first=t,null):y(this.fatal)}};var Dr=class{constructor(r,t=void 0){this.gbk_flag=t,this.fatal=r.fatal}handler(r,t){if(t===g)return-1;if(_(t))return t;if(t===58853)return O(t);if(this.gbk_flag&&t===8364)return 128;let n=te(t,I("gb18030"));if(n!==null){let c=Math.floor(n/190)+129,f=n%190,h=f<63?64:65;return[c,f+h]}if(this.gbk_flag)return O(t);n=wl(t);let i=Math.floor(n/10/126/10);n=n-i*10*126*10;let o=Math.floor(n/10/126);n=n-o*10*126;let s=Math.floor(n/10),a=n-s*10;return[i+129,o+48,s+129,a+48]}};var w;(function(e){e[e.ASCII=0]="ASCII",e[e.Roman=1]="Roman",e[e.Katakana=2]="Katakana",e[e.LeadByte=3]="LeadByte",e[e.TrailByte=4]="TrailByte",e[e.EscapeStart=5]="EscapeStart",e[e.Escape=6]="Escape"})(w||(w={}));var $t=class{constructor(r){this.fatal=r.fatal,this.iso2022jp_decoder_state=w.ASCII,this.iso2022jp_decoder_output_state=w.ASCII,this.iso2022jp_lead=0,this.iso2022jp_output_flag=!1}handler(r,t){switch(this.iso2022jp_decoder_state){default:case w.ASCII:return t===27?(this.iso2022jp_decoder_state=w.EscapeStart,null):x(t,0,127)&&t!==14&&t!==15&&t!==27?(this.iso2022jp_output_flag=!1,t):t===g?-1:(this.iso2022jp_output_flag=!1,y(this.fatal));case w.Roman:return t===27?(this.iso2022jp_decoder_state=w.EscapeStart,null):t===92?(this.iso2022jp_output_flag=!1,165):t===126?(this.iso2022jp_output_flag=!1,8254):x(t,0,127)&&t!==14&&t!==15&&t!==27&&t!==92&&t!==126?(this.iso2022jp_output_flag=!1,t):t===g?-1:(this.iso2022jp_output_flag=!1,y(this.fatal));case w.Katakana:return t===27?(this.iso2022jp_decoder_state=w.EscapeStart,null):x(t,33,95)?(this.iso2022jp_output_flag=!1,65344+t):t===g?-1:(this.iso2022jp_output_flag=!1,y(this.fatal));case w.LeadByte:return t===27?(this.iso2022jp_decoder_state=w.EscapeStart,null):x(t,33,126)?(this.iso2022jp_output_flag=!1,this.iso2022jp_lead=t,this.iso2022jp_decoder_state=w.TrailByte,null):t===g?-1:(this.iso2022jp_output_flag=!1,y(this.fatal));case w.TrailByte:if(t===27)return this.iso2022jp_decoder_state=w.EscapeStart,y(this.fatal);if(x(t,33,126)){this.iso2022jp_decoder_state=w.LeadByte;let o=(this.iso2022jp_lead-33)*94+t-33,s=K(o,I("jis0208"));return s===null?y(this.fatal):s}return t===g?(this.iso2022jp_decoder_state=w.LeadByte,r.prepend(t),y(this.fatal)):(this.iso2022jp_decoder_state=w.LeadByte,y(this.fatal));case w.EscapeStart:return t===36||t===40?(this.iso2022jp_lead=t,this.iso2022jp_decoder_state=w.Escape,null):(r.prepend(t),this.iso2022jp_output_flag=!1,this.iso2022jp_decoder_state=this.iso2022jp_decoder_output_state,y(this.fatal));case w.Escape:let n=this.iso2022jp_lead;this.iso2022jp_lead=0;let i=null;if(n===40&&t===66&&(i=w.ASCII),n===40&&t===74&&(i=w.Roman),n===40&&t===73&&(i=w.Katakana),n===36&&(t===64||t===66)&&(i=w.LeadByte),i!==null){this.iso2022jp_decoder_state=this.iso2022jp_decoder_state=i;let o=this.iso2022jp_output_flag;return this.iso2022jp_output_flag=!0,o?y(this.fatal):null}return r.prepend([n,t]),this.iso2022jp_output_flag=!1,this.iso2022jp_decoder_state=this.iso2022jp_decoder_output_state,y(this.fatal)}}};var F;(function(e){e[e.ASCII=0]="ASCII",e[e.Roman=1]="Roman",e[e.jis0208=2]="jis0208"})(F||(F={}));var zt=class{constructor(r){this.fatal=r.fatal,this.iso2022jp_state=F.ASCII}handler(r,t){if(t===g&&this.iso2022jp_state!==F.ASCII)return r.prepend(t),this.iso2022jp_state=F.ASCII,[27,40,66];if(t===g&&this.iso2022jp_state===F.ASCII)return-1;if((this.iso2022jp_state===F.ASCII||this.iso2022jp_state===F.Roman)&&(t===14||t===15||t===27))return O(65533);if(this.iso2022jp_state===F.ASCII&&_(t))return t;if(this.iso2022jp_state===F.Roman&&(_(t)&&t!==92&&t!==126||t==165||t==8254)){if(_(t))return t;if(t===165)return 92;if(t===8254)return 126}if(_(t)&&this.iso2022jp_state!==F.ASCII)return r.prepend(t),this.iso2022jp_state=F.ASCII,[27,40,66];if((t===165||t===8254)&&this.iso2022jp_state!==F.Roman)return r.prepend(t),this.iso2022jp_state=F.Roman,[27,40,74];t===8722&&(t=65293);let n=te(t,I("jis0208"));if(n===null)return O(t);if(this.iso2022jp_state!==F.jis0208)return r.prepend(t),this.iso2022jp_state=F.jis0208,[27,36,66];let i=Math.floor(n/94)+33,o=n%94+33;return[i,o]}};var Kt=class{constructor(r){this.fatal=r.fatal,this.Shift_JIS_lead=0}handler(r,t){if(t===g&&this.Shift_JIS_lead!==0)return this.Shift_JIS_lead=0,y(this.fatal);if(t===g&&this.Shift_JIS_lead===0)return-1;if(this.Shift_JIS_lead!==0){let n=this.Shift_JIS_lead,i=null;this.Shift_JIS_lead=0;let o=t<127?64:65,s=n<160?129:193;if((x(t,64,126)||x(t,128,252))&&(i=(n-s)*188+t-o),x(i,8836,10715))return 48508+i;let a=i===null?null:K(i,I("jis0208"));return a===null&&T(t)&&r.prepend(t),a===null?y(this.fatal):a}return T(t)||t===128?t:x(t,161,223)?65216+t:x(t,129,159)||x(t,224,252)?(this.Shift_JIS_lead=t,null):y(this.fatal)}};var Wt=class{constructor(r){this.fatal=r.fatal}handler(r,t){if(t===g)return-1;if(_(t)||t===128)return t;if(t===165)return 92;if(t===8254)return 126;if(x(t,65377,65439))return t-65377+161;t===8722&&(t=65293);let n=Sl(t);if(n===null)return O(t);let i=Math.floor(n/188),o=i<31?129:193,s=n%188,a=s<63?64:65;return[i+o,s+a]}};var Yt=class{constructor(r,t){this.index=r,this.fatal=t.fatal}handler(r,t){if(t===g)return-1;if(T(t))return t;let n=this.index[t-128];return n||y(this.fatal)}};var Jt=class{constructor(r,t){this.index=r,this.fatal=t.fatal}handler(r,t){if(t===g)return-1;if(_(t))return t;let n=te(t,this.index);return n===null&&O(t),n+128}};function tr(e,r){let t=e>>8,n=e&255;return r?[t,n]:[n,t]}var Hr=class{constructor(r,t){this.utf16_be=r,this.fatal=t.fatal,this.utf16_lead_byte=null,this.utf16_lead_surrogate=null}handler(r,t){if(t===g&&(this.utf16_lead_byte!==null||this.utf16_lead_surrogate!==null))return y(this.fatal);if(t===g&&this.utf16_lead_byte===null&&this.utf16_lead_surrogate===null)return-1;if(this.utf16_lead_byte===null)return this.utf16_lead_byte=t,null;let n;if(this.utf16_be?n=(this.utf16_lead_byte<<8)+t:n=(t<<8)+this.utf16_lead_byte,this.utf16_lead_byte=null,this.utf16_lead_surrogate!==null){let i=this.utf16_lead_surrogate;return this.utf16_lead_surrogate=null,x(n,56320,57343)?65536+(i-55296)*1024+(n-56320):(r.prepend(tr(n,this.utf16_be)),y(this.fatal))}return x(n,55296,56319)?(this.utf16_lead_surrogate=n,null):x(n,56320,57343)?y(this.fatal):n}};var jr=class{constructor(r,t){this.utf16_be=r,this.fatal=t.fatal}handler(r,t){if(t===g)return-1;if(x(t,0,65535))return tr(t,this.utf16_be);let n=tr((t-65536>>10)+55296,this.utf16_be),i=tr((t-65536&1023)+56320,this.utf16_be);return n.concat(i)}};var Zt=class{constructor(r){this.fatal=r.fatal,this.utf8_code_point=0,this.utf8_bytes_seen=0,this.utf8_bytes_needed=0,this.utf8_lower_boundary=128,this.utf8_upper_boundary=191}handler(r,t){if(t===g&&this.utf8_bytes_needed!==0)return this.utf8_bytes_needed=0,y(this.fatal);if(t===g)return-1;if(this.utf8_bytes_needed===0){if(x(t,0,127))return t;if(x(t,194,223))this.utf8_bytes_needed=1,this.utf8_code_point=t&31;else if(x(t,224,239))t===224&&(this.utf8_lower_boundary=160),t===237&&(this.utf8_upper_boundary=159),this.utf8_bytes_needed=2,this.utf8_code_point=t&15;else if(x(t,240,244))t===240&&(this.utf8_lower_boundary=144),t===244&&(this.utf8_upper_boundary=143),this.utf8_bytes_needed=3,this.utf8_code_point=t&7;else return y(this.fatal);return null}if(!x(t,this.utf8_lower_boundary,this.utf8_upper_boundary))return this.utf8_code_point=this.utf8_bytes_needed=this.utf8_bytes_seen=0,this.utf8_lower_boundary=128,this.utf8_upper_boundary=191,r.prepend(t),y(this.fatal);if(this.utf8_lower_boundary=128,this.utf8_upper_boundary=191,this.utf8_code_point=this.utf8_code_point<<6|t&63,this.utf8_bytes_seen+=1,this.utf8_bytes_seen!==this.utf8_bytes_needed)return null;let n=this.utf8_code_point;return this.utf8_code_point=this.utf8_bytes_needed=this.utf8_bytes_seen=0,n}};var Xt=class{constructor(r){this.fatal=r.fatal}handler(r,t){if(t===g)return-1;if(_(t))return t;let n,i;x(t,128,2047)?(n=1,i=192):x(t,2048,65535)?(n=2,i=224):x(t,65536,1114111)&&(n=3,i=240);let o=[(t>>6*n)+i];for(;n>0;){let s=t>>6*(n-1);o.push(128|s&63),n-=1}return o}};var Qt=class{constructor(r){this.fatal=r.fatal}handler(r,t){return t===g?-1:T(t)?t:63360+t-128}};var en=class{constructor(r){this.fatal=r.fatal}handler(r,t){return t===g?-1:_(t)?t:x(t,63360,63487)?t-63360+128:O(t)}};var Xv=Dt(),rn={"UTF-8":e=>new Xt(e),GBK:e=>new Dr(e,!0),gb18030:e=>new Dr(e),Big5:e=>new jt(e),"EUC-JP":e=>new Gt(e),"ISO-2022-JP":e=>new zt(e),Shift_JIS:e=>new Wt(e),"EUC-KR":e=>new Vt(e),"UTF-16BE":e=>new jr(!0,e),"UTF-16LE":e=>new jr(!1,e),"x-user-defined":e=>new en(e)},tn={"UTF-8":e=>new Zt(e),GBK:e=>new Lr(e),gb18030:e=>new Lr(e),Big5:e=>new Ht(e),"EUC-JP":e=>new kt(e),"ISO-2022-JP":e=>new $t(e),Shift_JIS:e=>new Kt(e),"EUC-KR":e=>new Mt(e),"UTF-16BE":e=>new Hr(!0,e),"UTF-16LE":e=>new Hr(!1,e),"x-user-defined":e=>new Qt(e)};Xv&&vo.forEach(function(e){e.heading==="Legacy single-byte encodings"&&e.encodings.forEach(function(r){let t=r.name,n=I(t.toLowerCase());tn[t]=function(i){return new Yt(n,i)},rn[t]=function(i){return new Jt(n,i)}})});var nr=class{constructor(r){this.tokens=Array.from(r),this.tokens.reverse()}endOfStream(){return!this.tokens.length}read(){return this.tokens.length?this.tokens.pop():g}prepend(r){if(Array.isArray(r)){let t=r;for(;t.length;)this.tokens.push(t.pop())}else this.tokens.push(r)}push(r){if(Array.isArray(r)){let t=r;for(;t.length;)this.tokens.unshift(t.shift())}else this.tokens.unshift(r)}};var ir=class{constructor(r,t){r=r!==void 0?String(r):Bt;let n=rr(t);this._encoding=null,this._decoder=null,this._ignoreBOM=!1,this._BOMseen=!1,this._error_mode="replacement",this._do_not_flush=!1;let i=Br(r);if(i===null||i.name==="replacement")throw RangeError("Unknown encoding: "+r);if(!tn[i.name])throw Error("Decoder not present. Did you forget to include encoding-indexes.js first?");this._encoding=i,n.fatal&&(this._error_mode="fatal"),n.ignoreBOM&&(this._ignoreBOM=!0)}get encoding(){return this._encoding.name.toLowerCase()}get fatal(){return this._error_mode==="fatal"}get ignoreBOM(){return this._ignoreBOM}decode(r,t){let n=Qv(r),i=rr(t);this._do_not_flush||(this._decoder=tn[this._encoding.name]({fatal:this._error_mode==="fatal"}),this._BOMseen=!1),this._do_not_flush=!!i.stream;let o=new nr(n),s=[],a;for(;;){let c=o.read();if(c===g||(a=this._decoder.handler(o,c),a===-1))break;a!==null&&(Array.isArray(a)?s.push.apply(s,a):s.push(a))}if(!this._do_not_flush){do{if(a=this._decoder.handler(o,o.read()),a===-1)break;a&&(Array.isArray(a)?s.push.apply(s,a):s.push(a))}while(!o.endOfStream());this._decoder=null}return this.serializeStream(s)}serializeStream(r){return El(["UTF-8","UTF-16LE","UTF-16BE"],this._encoding.name)&&!this._ignoreBOM&&!this._BOMseen&&(r.length>0&&r[0]===65279?(this._BOMseen=!0,r.shift()):r.length>0&&(this._BOMseen=!0)),bl(r)}};function Ol(e){try{return e instanceof ArrayBuffer}catch(r){return console.error(r),!1}}function Qv(e){return typeof e!="object"?new Uint8Array(0):Ol(e)?new Uint8Array(e):"buffer"in e&&Ol(e.buffer)?new Uint8Array(e.buffer,e.byteOffset,e.byteLength):new Uint8Array(0)}var or=class{constructor(r,t){let n=rr(t);if(this._encoding=null,this._encoder=null,this._do_not_flush=!1,this._fatal=n.fatal?"fatal":"replacement",n.NONSTANDARD_allowLegacyEncoding){r=r?String(r):Bt;let i=Br(r);if(i===null||i.name==="replacement")throw RangeError("Unknown encoding: "+r);if(!rn[i.name])throw Error("Encoder not present. Did you forget to include encoding-indexes.js first?");this._encoding=i}else{this._encoding=Br("utf-8");let i=Lt()||{};r!==void 0&&"console"in i&&console.warn("TextEncoder constructor called with encoding label, which is ignored.")}}get encoding(){return this._encoding.name.toLowerCase()}encode(r,t){r=r===void 0?"":String(r);let n=rr(t);this._do_not_flush||(this._encoder=rn[this._encoding.name]({fatal:this._fatal==="fatal"})),this._do_not_flush=!!n.stream;let i=new nr(Al(r)),o=[],s;for(;;){let a=i.read();if(a===g||(s=this._encoder.handler(i,a),s===-1))break;Array.isArray(s)?o.push.apply(o,s):o.push(s)}if(!this._do_not_flush){for(;s=this._encoder.handler(i,i.read()),s!==-1;)Array.isArray(s)?o.push.apply(o,s):o.push(s);this._encoder=null}return new Uint8Array(o)}};if(typeof window<"u"){let e=r=>!(r in window)||typeof window[r]>"u"||window[r]===null;e("TextDecoder")&&(window.TextDecoder=ir),e("TextEncoder")&&(window.TextEncoder=or)}var Vr=Qr(Ll(),1),Ae=class extends Vr.EventTarget{constructor(){throw super(),new TypeError("AbortSignal cannot be constructed directly")}get aborted(){let r=sn.get(this);if(typeof r!="boolean")throw new TypeError(`Expected 'this' to be an 'AbortSignal' object, but got ${this===null?"null":typeof this}`);return r}};(0,Vr.defineEventAttribute)(Ae.prototype,"abort");function am(){let e=Object.create(Ae.prototype);return Vr.EventTarget.call(e),sn.set(e,!1),e}function um(e){sn.get(e)===!1&&(sn.set(e,!0),e.dispatchEvent({type:"abort"}))}var sn=new WeakMap;Object.defineProperties(Ae.prototype,{aborted:{enumerable:!0}});typeof Symbol=="function"&&typeof Symbol.toStringTag=="symbol"&&Object.defineProperty(Ae.prototype,Symbol.toStringTag,{configurable:!0,value:"AbortSignal"});var ar=class{constructor(){Hl.set(this,am())}get signal(){return Dl(this)}abort(){um(Dl(this))}},Hl=new WeakMap;function Dl(e){let r=Hl.get(e);if(r==null)throw new TypeError(`Expected 'this' to be an 'AbortController' object, but got ${e===null?"null":typeof e}`);return r}Object.defineProperties(ar.prototype,{signal:{enumerable:!0},abort:{enumerable:!0}});typeof Symbol=="function"&&typeof Symbol.toStringTag=="symbol"&&Object.defineProperty(ar.prototype,Symbol.toStringTag,{configurable:!0,value:"AbortController"});var hm=typeof self=="object"?self:globalThis,jl=(e,r)=>{switch(e){case"Function":case"SharedWorker":case"Worker":case"eval":case"setInterval":case"setTimeout":throw new TypeError("unable to deserialize "+e)}return new hm[e](r)},dm=(e,r)=>{let t=(i,o)=>(e.set(o,i),i),n=i=>{if(e.has(i))return e.get(i);let[o,s]=r[i];switch(o){case 0:case-1:return t(s,i);case 1:{let a=t([],i);for(let c of s)a.push(n(c));return a}case 2:{let a=t({},i);for(let[c,f]of s)a[n(c)]=n(f);return a}case 3:return t(new Date(s),i);case 4:{let{source:a,flags:c}=s;return t(new RegExp(a,c),i)}case 5:{let a=t(new Map,i);for(let[c,f]of s)a.set(n(c),n(f));return a}case 6:{let a=t(new Set,i);for(let c of s)a.add(n(c));return a}case 7:{let{name:a,message:c}=s;return t(jl(a,c),i)}case 8:return t(BigInt(s),i);case"BigInt":return t(Object(BigInt(s)),i);case"ArrayBuffer":return t(new Uint8Array(s).buffer,s);case"DataView":{let{buffer:a}=new Uint8Array(s);return t(new DataView(a),s)}}return t(jl(o,s),i)};return n},_o=e=>dm(new Map,e)(0);var ur="",{toString:pm}={},{keys:xm}=Object,$r=e=>{let r=typeof e;if(r!=="object"||!e)return[0,r];let t=pm.call(e).slice(8,-1);switch(t){case"Array":return[1,ur];case"Object":return[2,ur];case"Date":return[3,ur];case"RegExp":return[4,ur];case"Map":return[5,ur];case"Set":return[6,ur];case"DataView":return[1,t]}return t.includes("Array")?[1,t]:t.includes("Error")?[7,t]:[2,t]},un=([e,r])=>e===0&&(r==="function"||r==="symbol"),gm=(e,r,t,n)=>{let i=(s,a)=>{let c=n.push(s)-1;return t.set(a,c),c},o=s=>{if(t.has(s))return t.get(s);let[a,c]=$r(s);switch(a){case 0:{let h=s;switch(c){case"bigint":a=8,h=s.toString();break;case"function":case"symbol":if(e)throw new TypeError("unable to serialize "+c);h=null;break;case"undefined":return i([-1],s)}return i([a,h],s)}case 1:{if(c){let d=s;return c==="DataView"?d=new Uint8Array(s.buffer):c==="ArrayBuffer"&&(d=new Uint8Array(s)),i([c,[...d]],s)}let h=[],u=i([a,h],s);for(let d of s)h.push(o(d));return u}case 2:{if(c)switch(c){case"BigInt":return i([c,s.toString()],s);case"Boolean":case"Number":case"String":return i([c,s.valueOf()],s)}if(r&&"toJSON"in s)return o(s.toJSON());let h=[],u=i([a,h],s);for(let d of xm(s))(e||!un($r(s[d])))&&h.push([o(d),o(s[d])]);return u}case 3:return i([a,s.toISOString()],s);case 4:{let{source:h,flags:u}=s;return i([a,{source:h,flags:u}],s)}case 5:{let h=[],u=i([a,h],s);for(let[d,p]of s)(e||!(un($r(d))||un($r(p))))&&h.push([o(d),o(p)]);return u}case 6:{let h=[],u=i([a,h],s);for(let d of s)(e||!un($r(d)))&&h.push(o(d));return u}}let{message:f}=s;return i([a,{name:c,message:f}],s)};return o},Oo=(e,{json:r,lossy:t}={})=>{let n=[];return gm(!(r||t),!!r,new Map,n)(e),n};var $l=new WeakMap,To=class extends ar{constructor(){super(),Object.defineProperty(this.signal,"reason",{get:()=>$l.get(this.signal)})}abort(r=Object.assign(new Error("Aborted"),{name:"AbortError"})){this.signal.aborted||($l.set(this.signal,r),super.abort())}},vm=e=>_o(Oo(e));function Wl(e=globalThis){for(let[r,t]of Object.entries({URL:zl.default,URLSearchParams:Kl.default,TextEncoder:or,TextDecoder:ir,AbortController:To,AbortSignal:Ae,structuredClone:vm}))e[r]===void 0&&(e[r]=t);return e}function Jl(e){return e instanceof Uint8Array||ArrayBuffer.isView(e)&&e.constructor.name==="Uint8Array"}function mm(e,...r){if(!Jl(e))throw new Error("Uint8Array expected");if(r.length>0&&!r.includes(e.length))throw new Error("Uint8Array expected of length "+r+", got length="+e.length)}function Zl(e,r){return Array.isArray(r)?r.length===0?!0:e?r.every(t=>typeof t=="string"):r.every(t=>Number.isSafeInteger(t)):!1}function zr(e,r){if(typeof r!="string")throw new Error(`${e}: string expected`);return!0}function Uo(e){if(!Number.isSafeInteger(e))throw new Error(`invalid integer: ${e}`)}function Co(e){if(!Array.isArray(e))throw new Error("array expected")}function cn(e,r){if(!Zl(!0,r))throw new Error(`${e}: array of strings expected`)}function ym(e,r){if(!Zl(!1,r))throw new Error(`${e}: array of numbers expected`)}function Em(...e){let r=o=>o,t=(o,s)=>a=>o(s(a)),n=e.map(o=>o.encode).reduceRight(t,r),i=e.map(o=>o.decode).reduce(t,r);return{encode:n,decode:i}}function Am(e){let r=typeof e=="string"?e.split(""):e,t=r.length;cn("alphabet",r);let n=new Map(r.map((i,o)=>[i,o]));return{encode:i=>(Co(i),i.map(o=>{if(!Number.isSafeInteger(o)||o<0||o>=t)throw new Error(`alphabet.encode: digit index outside alphabet "${o}". Allowed: ${e}`);return r[o]})),decode:i=>(Co(i),i.map(o=>{zr("alphabet.decode",o);let s=n.get(o);if(s===void 0)throw new Error(`Unknown letter: "${o}". Allowed: ${e}`);return s}))}}function bm(e=""){return zr("join",e),{encode:r=>(cn("join.decode",r),r.join(e)),decode:r=>(zr("join.decode",r),r.split(e))}}function Im(e,r="="){return Uo(e),zr("padding",r),{encode(t){for(cn("padding.encode",t);t.length*e%8;)t.push(r);return t},decode(t){cn("padding.decode",t);let n=t.length;if(n*e%8)throw new Error("padding: invalid, string should have whole number of bytes");for(;n>0&&t[n-1]===r;n--)if((n-1)*e%8===0)throw new Error("padding: invalid, string has too much padding");return t.slice(0,n)}}}var Xl=(e,r)=>r===0?e:Xl(r,e%r),fn=(e,r)=>e+(r-Xl(e,r)),No=(()=>{let e=[];for(let r=0;r<40;r++)e.push(2**r);return e})();function Yl(e,r,t,n){if(Co(e),r<=0||r>32)throw new Error(`convertRadix2: wrong from=${r}`);if(t<=0||t>32)throw new Error(`convertRadix2: wrong to=${t}`);if(fn(r,t)>32)throw new Error(`convertRadix2: carry overflow from=${r} to=${t} carryBits=${fn(r,t)}`);let i=0,o=0,s=No[r],a=No[t]-1,c=[];for(let f of e){if(Uo(f),f>=s)throw new Error(`convertRadix2: invalid data word=${f} from=${r}`);if(i=i<<r|f,o+r>32)throw new Error(`convertRadix2: carry overflow pos=${o} from=${r}`);for(o+=r;o>=t;o-=t)c.push((i>>o-t&a)>>>0);let h=No[o];if(h===void 0)throw new Error("invalid carry");i&=h-1}if(i=i<<t-o&a,!n&&o>=r)throw new Error("Excess padding");if(!n&&i>0)throw new Error(`Non-zero padding: ${i}`);return n&&o>0&&c.push(i>>>0),c}function wm(e,r=!1){if(Uo(e),e<=0||e>32)throw new Error("radix2: bits should be in (0..32]");if(fn(8,e)>32||fn(e,8)>32)throw new Error("radix2: carry overflow");return{encode:t=>{if(!Jl(t))throw new Error("radix2.encode input should be Uint8Array");return Yl(Array.from(t),8,e,!r)},decode:t=>(ym("radix2.decode",t),Uint8Array.from(Yl(t,e,8,r)))}}var Sm=typeof Uint8Array.from([]).toBase64=="function"&&typeof Uint8Array.fromBase64=="function",_m=(e,r)=>{zr("base64",e);let t=r?/^[A-Za-z0-9=_-]+$/:/^[A-Za-z0-9=+/]+$/,n=r?"base64url":"base64";if(e.length>0&&!t.test(e))throw new Error("invalid base64");return Uint8Array.fromBase64(e,{alphabet:n,lastChunkHandling:"strict"})},Ql=Sm?{encode(e){return mm(e),e.toBase64()},decode(e){return _m(e,!1)}}:Em(wm(6),Am("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"),Im(6),bm(""));var e0=Object.freeze(["INVALID_INPUT","INVALID_CONFIG","NO_CREDENTIALS","MATCH_MISS","ACCOUNT_CHANGED","AUTH_FAILED","ACCESS_DENIED","RATE_LIMITED","REQUEST_TIMEOUT","OPERATION_TIMEOUT","ABORTED","QUEUE_FULL","CATALOG_LIMIT","CATALOG_PARTIAL","AMBIGUOUS_EPISODE","FILE_NOT_FOUND","QUALITY_UNAVAILABLE","QUALITY_DOWNGRADED","URL_EXPIRED","TRANSFER_UNCERTAIN","UPSTREAM_ERROR","UNEXPECTED_HTTP","RESPONSE_TOO_LARGE","SITE_UNAVAILABLE","PROVIDER_UNAVAILABLE","ACCOUNTS_UNAVAILABLE","ORIGIN_ACCESS_DENIED"]),Ro=class extends Error{constructor(r,t={}){let n=e0.includes(r)?r:"UPSTREAM_ERROR";super(n.replaceAll("_"," ").toLowerCase()),this.name="ResolverError",Object.assign(this,Om(t)),this.code=n}},ie=(e,r)=>new Ro(e,r);function Om(e={}){let r={};e0.includes(e.code)&&(r.code=e.code);for(let t of["status","upstreamCode","count","durationMs"])typeof e[t]=="number"&&Number.isFinite(e[t])&&(r[t]=e[t]);return typeof e.upstreamCode=="string"&&/^-?\d{1,10}$/.test(e.upstreamCode)&&(r.upstreamCode=e.upstreamCode),["request","search","detail","listFiles","resolve","transfer","poll","cache"].includes(e.stage)&&(r.stage=e.stage),["quark","baidu","uc","115","123"].includes(e.provider)&&(r.provider=e.provider),["muou","huajuan","zhizhen","woniu","tgsou","tg-channels","wogg","labi","shandian","duoduo","ouge","huban","xiaoban"].includes(e.siteId)&&(r.siteId=e.siteId),typeof e.retryable=="boolean"&&(r.retryable=e.retryable),r}function r0(e){return typeof e=="string"&&/^[A-Za-z0-9+/_-]+={0,2}$/.test(e)?e.replace(/\+/g,"-").replace(/\//g,"_"):e}function Tm(e){return e.method!=="GET"||typeof e.url!="string"||!/^https:\/\/(?:pc-api\.uc\.cn|drive-(?:h|pc)\.quark\.cn)\/1\/clouddrive\/share\/sharepage\/detail(?:\?|$)/i.test(e.url)?e.url:e.url.replace(/([?&]stoken=)([^&#]*)/g,(r,t,n)=>{let i;try{i=decodeURIComponent(n)}catch{return r}return!/^[A-Za-z0-9+/_-]+={0,2}$/.test(i)||!/[+/]/.test(i)?r:t+encodeURIComponent(r0(i))})}function Nm(e){if(e.method!=="POST"||typeof e.body!="string"||!/^https:\/\/(?:pc-api\.uc\.cn\/1\/clouddrive\/file\/download|drive-h\.quark\.cn\/1\/clouddrive\/share\/sharepage\/save)(?:\?|$)/i.test(e.url))return e.body;try{let r=JSON.parse(e.body),t=r0(r?.stoken);return typeof r?.stoken!="string"||t===r.stoken?e.body:JSON.stringify({...r,stoken:t})}catch{return e.body}}function t0(e){if(typeof e?.http?.request!="function")throw ie("INVALID_CONFIG");return{async request(r){let t;try{t=await e.http.request({url:Tm(r),method:r.method,headers:{...r.headers},...r.body===void 0?{}:{data:Nm(r)},timeout:r.timeoutMs/1e3,allow_redirects:!1,base64Data:!0})}catch(o){if(o?.response)t=o.response;else{let s=Number(/^HTTP ([1-5]\d{2})(?::|$)/.exec(String(o?.message??""))?.[1])||void 0,a=s===400&&r.method==="POST"&&/^https:\/\/drive-pc\.quark\.cn\/1\/clouddrive\/file\/download(?:\?|$)/i.test(r.url),c=r.method==="POST"&&/^https:\/\/drive-pc\.quark\.cn\/1\/clouddrive\/file\/download(?:\?|$)/i.test(r.url);throw ie(s===401?"AUTH_FAILED":s===429?"RATE_LIMITED":s===403?c?"ORIGIN_ACCESS_DENIED":"ACCESS_DENIED":a?"QUALITY_UNAVAILABLE":"UPSTREAM_ERROR",{status:s})}}let n=Number(t?.statusCode??t?.status);if(!Number.isInteger(n)||n<100||n>599||typeof t.data!="string")throw ie("UPSTREAM_ERROR");if(t.data.length>4*Math.ceil(r.maxResponseBytes/3))throw ie("RESPONSE_TOO_LARGE");let i;try{i=Ql.decode(t.data)}catch{throw ie("UPSTREAM_ERROR")}if(i.byteLength>r.maxResponseBytes)throw ie("RESPONSE_TOO_LARGE");return{status:n,headers:t.headers??{},body:i}}}}var Cm={"zh-hans":"zh-Hans","zh-cn":"zh-Hans",chs:"zh-Hans",sc:"zh-Hans",\u7B80\u4F53:"zh-Hans",\u7B80\u4E2D:"zh-Hans","zh-hant":"zh-Hant","zh-tw":"zh-Hant",cht:"zh-Hant",tc:"zh-Hant",\u7E41\u4F53:"zh-Hant",\u7E41\u4E2D:"zh-Hant",zh:"zh",chi:"zh",zho:"zh",\u4E2D\u6587:"zh",en:"en",eng:"en",\u82F1\u6587:"en",ja:"ja",jpn:"ja",\u65E5\u6587:"ja",ko:"ko",kor:"ko",fr:"fr",fra:"fr",de:"de",deu:"de",es:"es",spa:"es",yue:"yue",\u7CA4\u8BED:"yue"},n0=[...Object.keys(Cm),"forced","sdh","cc"].sort((e,r)=>r.length-e.length).join("|"),pI=new RegExp(`(?:[._\\s-]+(${n0})|[._\\s-]*[\\[\uFF08(](${n0})[\\]\uFF09)])$`,"i");function Um(e){return e instanceof Uint8Array||ArrayBuffer.isView(e)&&e.constructor.name==="Uint8Array"}function Kr(e,...r){if(!Um(e))throw new Error("Uint8Array expected");if(r.length>0&&!r.includes(e.length))throw new Error("Uint8Array expected of length "+r+", got length="+e.length)}function Fo(e,r=!0){if(e.destroyed)throw new Error("Hash instance has been destroyed");if(r&&e.finished)throw new Error("Hash#digest() has already been called")}function i0(e,r){Kr(e);let t=r.outputLen;if(e.length<t)throw new Error("digestInto() expects output buffer of length at least "+t)}function be(...e){for(let r=0;r<e.length;r++)e[r].fill(0)}function hn(e){return new DataView(e.buffer,e.byteOffset,e.byteLength)}function oe(e,r){return e<<32-r|e>>>r}function dn(e,r){return e<<r|e>>>32-r>>>0}var Rm=typeof Uint8Array.from([]).toHex=="function"&&typeof Uint8Array.fromHex=="function",Fm=Array.from({length:256},(e,r)=>r.toString(16).padStart(2,"0"));function o0(e){if(Kr(e),Rm)return e.toHex();let r="";for(let t=0;t<e.length;t++)r+=Fm[e[t]];return r}function Pm(e){if(typeof e!="string")throw new Error("string expected");return new Uint8Array(new TextEncoder().encode(e))}function Po(e){return typeof e=="string"&&(e=Pm(e)),Kr(e),e}var ln=class{};function pn(e){let r=n=>e().update(Po(n)).digest(),t=e();return r.outputLen=t.outputLen,r.blockLen=t.blockLen,r.create=()=>e(),r}function qm(e,r,t,n){if(typeof e.setBigUint64=="function")return e.setBigUint64(r,t,n);let i=BigInt(32),o=BigInt(4294967295),s=Number(t>>i&o),a=Number(t&o),c=n?4:0,f=n?0:4;e.setUint32(r+c,s,n),e.setUint32(r+f,a,n)}function xn(e,r,t){return e&r^~e&t}function gn(e,r,t){return e&r^e&t^r&t}var cr=class extends ln{constructor(r,t,n,i){super(),this.finished=!1,this.length=0,this.pos=0,this.destroyed=!1,this.blockLen=r,this.outputLen=t,this.padOffset=n,this.isLE=i,this.buffer=new Uint8Array(r),this.view=hn(this.buffer)}update(r){Fo(this),r=Po(r),Kr(r);let{view:t,buffer:n,blockLen:i}=this,o=r.length;for(let s=0;s<o;){let a=Math.min(i-this.pos,o-s);if(a===i){let c=hn(r);for(;i<=o-s;s+=i)this.process(c,s);continue}n.set(r.subarray(s,s+a),this.pos),this.pos+=a,s+=a,this.pos===i&&(this.process(t,0),this.pos=0)}return this.length+=r.length,this.roundClean(),this}digestInto(r){Fo(this),i0(r,this),this.finished=!0;let{buffer:t,view:n,blockLen:i,isLE:o}=this,{pos:s}=this;t[s++]=128,be(this.buffer.subarray(s)),this.padOffset>i-s&&(this.process(n,0),s=0);for(let u=s;u<i;u++)t[u]=0;qm(n,i-8,BigInt(this.length*8),o),this.process(n,0);let a=hn(r),c=this.outputLen;if(c%4)throw new Error("_sha2: outputLen should be aligned to 32bit");let f=c/4,h=this.get();if(f>h.length)throw new Error("_sha2: outputLen bigger than state");for(let u=0;u<f;u++)a.setUint32(4*u,h[u],o)}digest(){let{buffer:r,outputLen:t}=this;this.digestInto(r);let n=r.slice(0,t);return this.destroy(),n}_cloneInto(r){r||(r=new this.constructor),r.set(...this.get());let{blockLen:t,buffer:n,length:i,finished:o,destroyed:s,pos:a}=this;return r.destroyed=s,r.finished=o,r.length=i,r.pos=a,i%t&&r.buffer.set(n),r}clone(){return this._cloneInto()}},ge=Uint32Array.from([1779033703,3144134277,1013904242,2773480762,1359893119,2600822924,528734635,1541459225]);var Wr=Uint32Array.from([1732584193,4023233417,2562383102,271733878,3285377520]),Ie=new Uint32Array(80),vn=class extends cr{constructor(){super(64,20,8,!1),this.A=Wr[0]|0,this.B=Wr[1]|0,this.C=Wr[2]|0,this.D=Wr[3]|0,this.E=Wr[4]|0}get(){let{A:r,B:t,C:n,D:i,E:o}=this;return[r,t,n,i,o]}set(r,t,n,i,o){this.A=r|0,this.B=t|0,this.C=n|0,this.D=i|0,this.E=o|0}process(r,t){for(let c=0;c<16;c++,t+=4)Ie[c]=r.getUint32(t,!1);for(let c=16;c<80;c++)Ie[c]=dn(Ie[c-3]^Ie[c-8]^Ie[c-14]^Ie[c-16],1);let{A:n,B:i,C:o,D:s,E:a}=this;for(let c=0;c<80;c++){let f,h;c<20?(f=xn(i,o,s),h=1518500249):c<40?(f=i^o^s,h=1859775393):c<60?(f=gn(i,o,s),h=2400959708):(f=i^o^s,h=3395469782);let u=dn(n,5)+f+a+h+Ie[c]|0;a=s,s=o,o=dn(i,30),i=n,n=u}n=n+this.A|0,i=i+this.B|0,o=o+this.C|0,s=s+this.D|0,a=a+this.E|0,this.set(n,i,o,s,a)}roundClean(){be(Ie)}destroy(){this.set(0,0,0,0,0),be(this.buffer)}},s0=pn(()=>new vn);var a0=s0;var Bm=Uint32Array.from([1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298]),we=new Uint32Array(64),mn=class extends cr{constructor(r=32){super(64,r,8,!1),this.A=ge[0]|0,this.B=ge[1]|0,this.C=ge[2]|0,this.D=ge[3]|0,this.E=ge[4]|0,this.F=ge[5]|0,this.G=ge[6]|0,this.H=ge[7]|0}get(){let{A:r,B:t,C:n,D:i,E:o,F:s,G:a,H:c}=this;return[r,t,n,i,o,s,a,c]}set(r,t,n,i,o,s,a,c){this.A=r|0,this.B=t|0,this.C=n|0,this.D=i|0,this.E=o|0,this.F=s|0,this.G=a|0,this.H=c|0}process(r,t){for(let u=0;u<16;u++,t+=4)we[u]=r.getUint32(t,!1);for(let u=16;u<64;u++){let d=we[u-15],p=we[u-2],m=oe(d,7)^oe(d,18)^d>>>3,A=oe(p,17)^oe(p,19)^p>>>10;we[u]=A+we[u-7]+m+we[u-16]|0}let{A:n,B:i,C:o,D:s,E:a,F:c,G:f,H:h}=this;for(let u=0;u<64;u++){let d=oe(a,6)^oe(a,11)^oe(a,25),p=h+d+xn(a,c,f)+Bm[u]+we[u]|0,A=(oe(n,2)^oe(n,13)^oe(n,22))+gn(n,i,o)|0;h=f,f=c,c=a,a=s+p|0,s=o,o=i,i=n,n=p+A|0}n=n+this.A|0,i=i+this.B|0,o=o+this.C|0,s=s+this.D|0,a=a+this.E|0,c=c+this.F|0,f=f+this.G|0,h=h+this.H|0,this.set(n,i,o,s,a,c,f,h)}roundClean(){be(we)}destroy(){this.set(0,0,0,0,0,0,0,0),be(this.buffer)}};var u0=pn(()=>new mn);var c0=u0;function f0(e){let r={sha1:a0,sha256:c0}[e];if(!r)throw new TypeError("Unsupported hash algorithm");let t=r.create(),n={update(i){return t.update(i),n},digest(i){if(i!=="hex")throw new TypeError("Unsupported hash format");return o0(t.digest())}};return n}function Lm(e,r="INVALID_INPUT"){if(!e||typeof e!="object"||Array.isArray(e)||![Object.prototype,null].includes(Object.getPrototypeOf(e)))throw ie(r);return e}var Dm=new Set(["cookie","setcookie","authorization","stoken","bdclnd","authcookie","accesstoken","refreshtoken","token","credentials"]);function qo(e,r=new Set){if(e===null||typeof e=="boolean"||typeof e=="string"||typeof e=="number"&&Number.isFinite(e))return e;if(typeof e!="object"||r.has(e))throw ie("INVALID_INPUT");r.add(e);let t;if(Array.isArray(e))t=e.map(n=>qo(n,r));else{Lm(e),t={};for(let n of Object.keys(e).sort()){if(Dm.has(n.toLowerCase().replace(/[-_]/g,"")))throw ie("INVALID_INPUT");Object.defineProperty(t,n,{value:qo(e[n],r),enumerable:!0,configurable:!0,writable:!0})}}return r.delete(e),t}function Bo(e,r){return`${e}:v1:${f0("sha256").update(JSON.stringify(qo(r))).digest("hex")}`}var fr="http://64.90.0.215:15151",l0=new Map([["quark","quark"],["uc","uc"],["baidu","baidu"],["115","115"],["123","123"],["mobile","yidong"]]),Hm=new Set(l0.values()),Lo=e=>Hm.has(e),jm="\u6CA1\u6709\u83B7\u53D6\u5230\u8D44\u6E90",km=new Set(["UPSTREAM_ERROR","AUTH_FAILED","ACCESS_DENIED","RATE_LIMITED","RESPONSE_TOO_LARGE"]);function Do(e,r){let t=new Map;return{get(n){let i=t.get(n);if(i?.expires>Date.now())return i.value;t.delete(n)},set(n,i){t.delete(n),t.set(n,{value:i,expires:Date.now()+r}),t.size>e&&t.delete(t.keys().next().value)}}}function W(e,r){return Object.assign(new Error(r),{code:e})}function yn(e){return typeof e=="string"&&/^[A-Za-z0-9_-]{1,2048}={0,2}$/.test(e)}function h0({request:e,check:r,enabled:t}){async function n(i,o=1/0){r();let s=o-Date.now();if(s<=0)throw W("UPSTREAM_ERROR","\u4E07\u76D8\u641C\u7D22\u8D85\u65F6");let a=Object.entries(i).map(([p,m])=>p+"="+encodeURIComponent(m)).join("&"),c=Math.min(25e3,s),f=e({url:fr+"/wanpan.php?"+a,method:"GET",headers:{Accept:"application/json",Referer:fr+"/"},timeoutMs:c,maxResponseBytes:512*1024}),h,u;try{let p=new Promise((m,A)=>{typeof setTimeout=="function"&&(h=setTimeout(()=>A(W("UPSTREAM_ERROR","\u4E07\u76D8\u8BF7\u6C42\u8D85\u65F6")),c))});u=await Promise.race([f,p])}finally{h!==void 0&&clearTimeout(h)}if(r(),Date.now()>=o)throw W("UPSTREAM_ERROR","\u4E07\u76D8\u8BF7\u6C42\u8D85\u65F6");if(u.status===429)throw W("RATE_LIMITED","\u4E07\u76D8\u8BF7\u6C42\u9891\u7387\u53D7\u9650");if(u.status===401||u.status===403)throw W("ACCESS_DENIED","\u4E07\u76D8\u62D2\u7EDD\u8BBF\u95EE");if(u.status!==200)throw W("UPSTREAM_ERROR","\u4E07\u76D8 HTTP "+u.status);let d;try{d=JSON.parse(new TextDecoder().decode(u.body))}catch{}if(!Array.isArray(d?.list))throw W("UPSTREAM_ERROR","\u4E07\u76D8\u8FD4\u56DE\u6570\u636E\u5F02\u5E38");return d}return{async search(i,o,{accept:s=()=>!0,deadline:a=1/0,cache:c,refresh:f,onBatch:h}={}){if(!i)return[];if(typeof i!="string"||i.length>100||/[\x00-\x1f\x7f]/.test(i)||!Number.isSafeInteger(o)||o<1||o>1e4)throw W("INVALID_INPUT","\u4E07\u76D8\u641C\u7D22\u53C2\u6570\u65E0\u6548");let u=i.replaceAll("|"," ").trim();if(!u)return[];let d=[...l0].filter(([,E])=>t(E)),p,m=await Promise.allSettled(d.map(async([E,b])=>{if(!t(b)||Date.now()>=a)return null;let se=JSON.stringify([E,u,o]),Se=!f&&c?.get(se);try{if(!Se){let j=await n({t:"1111|"+u+"|"+E,pg:o,type:E},a),fe=new Map;for(let L of j.list){let le=L?.vod_id,he=typeof L?.vod_name=="string"?L.vod_name.trim():"";if(!yn(le)||!he||he.includes(jm))continue;let _e=String(L.vod_pic||"").split("@")[0],C=/^https?:\/\/[^\s]+$/i.test(_e)?_e:"",Zr=/-(\d{4}-\d{2}-\d{2})$/.exec(L.vod_remarks||"")?.[1]||"";fe.set(le,{ref:le,provider:b,title:he,poster:C,date:Zr})}Se=[...fe.values()],c?.set(se,Se)}}catch(j){if(r(),!km.has(j?.code))throw j;return p||(p=j),null}r();let H=t(b)?Se.filter(j=>s(j.title)):[];return h&&H.length&&await h(H),H}));r();let A=m.map(E=>{if(E.status==="rejected")throw E.reason;return E.value});if(!h&&p&&A.every(E=>E===null))throw p;return A.flatMap(E=>E||[])},async share(i,o){if(!yn(i))throw W("INVALID_INPUT","\u4E07\u76D8\u6761\u76EE\u7F16\u53F7\u65E0\u6548");let{list:s}=await n({ids:i},o),a=s[0],c=typeof a?.vod_play_url=="string"?a.vod_play_url:"",f=c.indexOf("$"),h=f<0?"":c.slice(f+1).trim();return/^https?:\/\/[^\s]+$/i.test(h)?{url:h,password:a.vod_pwd,note:a.vod_remarks}:null}}}var ko=Qr(w0(),1);function S0(e){let r=[e.seriesName,e.title,e.name,e.keyword,e.originalTitle,e.originalName].concat(Array.isArray(e.alternativeTitles)?e.alternativeTitles:[]),t=[...new Set(r.filter(i=>typeof i=="string").map(i=>i.normalize("NFKC").trim().replace(/\s*\((?:19|20)\d{2}\)$/,"").trim()).filter(i=>/^\p{Script=Han}{4,12}$/u.test(i)))];if(!t.length||!ko.default.isSupported())return;let n=t.map(i=>{let o=Array.from(i);return{title:i,characters:o,syllables:o.map(s=>ko.default.convertToPinyin(s).toLowerCase())}});return i=>String(i||"").split(/([/\\])/).map(o=>{let s=/^(?:(?:\[[a-z]\]|【[a-z]】)\s*)?([\p{Script=Han}a-z]+(?:[-_ ][\p{Script=Han}a-z]+)+)(\s*\((?:19|20)\d{2}\))?$/iu.exec(o.normalize("NFKC").trim());if(!s)return o;let a=s[1].toLowerCase().match(/\p{Script=Han}|[a-z]+/gu)||[];if(!a.some(c=>/^[a-z]+$/.test(c)))return o;for(let{title:c,characters:f,syllables:h}of n){if(a.length!==f.length)continue;let u=0;if(a.every((p,m)=>p===f[m]?(u++,!0):/^[a-z]+$/.test(p)&&p===h[m])&&u>=3)return c+(s[2]||"")}return o}).join("")}var Jm={quark:"\u5938\u514B",uc:"UC",baidu:"\u767E\u5EA6",115:"115",123:"123",yidong:"\u79FB\u52A8"},_0=/^(?:(?:\d{1,2}[/-]\d{1,2}\s*)?(?:今日\s*)?影视更新|国剧)$/,Zm=3200,Xm=2e3;function O0({Widget:e,engine:r}){Wl();let t=t0(e),n=()=>({pages:Do(64,45e3),addresses:Do(128,45e3)}),i=n();function o(f){function h(){if(f.signal?.aborted)throw W("ABORTED","\u4EFB\u52A1\u5DF2\u53D6\u6D88")}h(),r.bind(f);let u=(d=null)=>h0({check:h,enabled:p=>r.enabled(p),request:p=>r.request(p,t.request,d)});return{client:u(),clientFor:u,check:h}}function s(f,h=f.title){let u=Bo("wanpan",[f.provider,f.ref]),d=[Jm[f.provider],f.date].filter(Boolean).join(" \xB7 "),p=r.encode({action:"detail",id:u,site:fr,title:h,description:d,poster:f.poster,provider:f.provider,wanpanId:f.ref,shares:[]});return{id:u,type:"url",title:h,provider:f.provider,description:d,posterPath:f.poster,coverUrl:f.poster,backdropPath:f.poster,link:p}}async function a(f,h,u){if(f?.site!==fr||!yn(f.wanpanId)||!Lo(f.provider)||!r.enabled(f.provider))return null;let d=await h.share(f.wanpanId,u),p=d&&r.parseShare(d);if(p?.provider!==f.provider||!r.enabled(f.provider))return null;let{wanpanId:m,...A}=f,E=Bo("wanpan-share",[p.provider,p.shareId]);return{...A,id:E,shares:[p]}}async function c(f,h){let u=await a(f,h);if(!u)throw W("NO_SHARES","\u4E07\u76D8\u672A\u8FD4\u56DE\u53EF\u7528\u5206\u4EAB\uFF0C\u8BF7\u66F4\u6362\u6761\u76EE\u6216\u68C0\u67E5\u7F51\u76D8\u5F00\u5173");return r.encode(u)}return{async search(f={}){let{client:h}=o(f);return(await h.search(String(f.keyword||"").trim(),Number(f.page??1))).map(u=>s(u))},async loadDetail(f){let h=typeof f=="string"?{link:f}:f||{},{client:u,check:d}=o(h),p=r.decode(h.link),m=p?.wanpanId?await c(p,u):h.link,A=await r.loadDetail(m);if(d(),!p?.wanpanId||!A)return A;let E=p.poster||h.posterPath||h.coverUrl||"",b={posterPath:E,coverUrl:E,backdropPath:h.backdropPath||E};for(let se of A.episodeItems||[])Object.assign(se,b);return{...A,...b}},async loadResource(f={}){let{client:h,clientFor:u,check:d}=o(f),p;if(r.isLink(f.link)){let m=r.decode(f.link),A=m?.wanpanId?await c(m,h):f.link;p=await r.loadResource({...f,link:A})}else{let{pages:m,addresses:A}=i,E=f.refresh===!0||f.forceRefresh===!0,b=new Map,se=new Set;async function Se(H,j){let fe=r.owner(),L=Number.isFinite(fe?.deadline)?Math.floor((Date.now()+fe.deadline)/2):1/0,le=String(H.keyword||"").trim(),he=C=>{let Zr=[],Go=[];for(let In of C){let Mo=s(In,"");_0.test(In.title)?Go.push({...Mo,title:le}):Zr.push({...Mo,title:In.title})}return Zr.concat(Go)},_e=await u(fe).search(le,1,{deadline:L,cache:m,refresh:E,onBatch:j&&(C=>j(he(C))),accept:C=>_0.test(C)||r.matchesSiteTitle(C,H)});return he(_e)}p=await r.loadResource({...f,cpFileContextAmbiguous:!0,cpFileNormalizeParent:S0(f),cpSiteSearchBatches:Se},{identity:fr+":verified-catalog-v3",search:Se,read(H){let j=r.owner(),fe=Date.now(),L=r.decode(H.link);if(!L||!Lo(L.provider)||!r.enabled(L.provider))return null;if(b.has(H.id))return b.get(H.id);let le=!E&&A.get(H.id);if(le)return le;let he=Math.min(fe+Zm,(j?.deadline??1/0)-Xm);if(se.has(L.provider)||he<=fe)return null;let _e=a(L,u(j),he).then(C=>(C&&A.set(H.id,C),C)).catch(C=>{if(C?.code==="RATE_LIMITED")se.add(L.provider);else if(!["AUTH_FAILED","ACCESS_DENIED"].includes(C?.code))throw C;return null});return b.set(H.id,_e),_e}})}return d(),p},clearCache(){return i=n(),r.clear()}}}return P0(Qm);})();

var WanpanInstance;
function wanpanWidget() {
  return WanpanInstance || (WanpanInstance = WanpanDiscovery.createWanpanWidget({Widget: Widget, engine: WanpanEngine}));
}
async function search(params) { return wanpanWidget().search(params); }
async function loadDetail(input) { return wanpanWidget().loadDetail(input); }
async function loadResource(params) { return wanpanWidget().loadResource(params); }
async function clearRexCatalogCache() { return wanpanWidget().clearCache(); }

/* Native HTTP error evidence */
function cpNPInstallNativeHttpErrors(){
 if(typeof callSwiftAsync!=='function'||typeof Widget.callAsync!=='function'||Widget.callAsync.cpNativeHttpErrors)return;
 const previous=Widget.callAsync;
 function callWithHttpEvidence(method,params){
  if(method!=='request')return previous.apply(this,arguments);
  return new Promise(resolve=>callSwiftAsync(method,params||{},resolve)).then(result=>{
   let decoded=result;
   if(typeof result==='string'){try{decoded=JSON.parse(result);}catch(_){}}
   if(!decoded||!decoded.error)return decoded;
   const nativeError=typeof decoded.error==='object'?decoded.error:decoded;
   const message=typeof decoded.error==='string'?decoded.error:String(nativeError.message||'Native HTTP request failed');
   const error=new Error(message);
   // Non-enumerable metadata stays available to classification without being
   // accidentally serialized by a handler that logs the Error itself.
   Object.defineProperties(error,{
    response:{value:nativeError.response||decoded.response||decoded,configurable:true},
    data:{value:nativeError.data??decoded.data,configurable:true},
    status:{value:nativeError.status??decoded.status,configurable:true},
    statusCode:{value:nativeError.statusCode??decoded.statusCode,configurable:true},
    code:{value:nativeError.code??nativeError.error_code??decoded.code,configurable:true},
    cause:{value:decoded,configurable:true}
   });
   throw error;
  });
 }
 callWithHttpEvidence.cpNativeHttpErrors=true;
 Widget.callAsync=callWithHttpEvidence;
}
function cpNPErrorDetails(error){
 let data=error?.response?.data??error?.data;const bodyText=typeof data==='string'?data:'';
 if(typeof data==='string'){try{data=JSON.parse(data);}catch(_){data=null;}}
 const message=[bodyText,error?.message,typeof error?.error==='string'?error.error:null,typeof error==='string'?error:null,error?.code,data?.error,data?.error_description,data?.message,data?.msg,data?.errmsg,data?.error_msg,data?.res_message].filter(value=>typeof value==='string').join(' ').replace(/https?:\/\/[^\s\"'<>]+/gi,'[URL]');
 const reported=Number(error?.status||error?.statusCode||error?.response?.status||error?.response?.statusCode);
 const match=message.match(/\b(?:response status code was unacceptable\s*:|request failed with (?:HTTP )?status(?: code)?|HTTP(?: status(?: code)?)?)\s*:?\s*([45]\d{2})\b/i);
 const status=reported>=100&&reported<=599?reported:match?Number(match[1]):NaN;
 const code=data?.error_code??data?.errorCode??data?.errno??data?.res_code??data?.code??data?.error??error?.apiCode??error?.error_code??error?.code;
 return {status,code,message};
}
function cpNPAuthExcluded(message){
 return /(?:invalid|expired|cancelled|canceled|deleted|not[_ .-]?found)[_ .-]*share(?:[_ .-]*(?:access[_ .-]*)?token)?|timeout|timed.?out|ETIMEDOUT|超时|提取码|提取碼|访问码|密码|密碼|验证码|captcha|pass.?code|password|rate.?limit|too many|频繁|限流|permission.?denied|access.?denied|权限不足|无权限|(?:分享|共享|链接)[^。\n]{0,20}(?:过期|失效|无效|取消|删除|不存在)|share(?:d)?(?: link)?[^.\n]{0,30}(?:expired|invalid|cancelled|canceled|deleted|not found)/i.test(String(message||''));
}
function cpNPAuthRejected(status,code,message){
 const text=String(code??'')+' '+String(message||'');
 if(cpNPAuthExcluded(text))return false;
 return status===401||/^(?:401|-6|99|40101|41017|990009|10|16|117|4121|4122|4126|InvalidSessionKey|InvalidAccessToken|AccessTokenExpired|user_unauthenticated|invalid_grant|unauthenticated|invalid_token)$/i.test(String(code))||/\bunauthori[sz]ed\b|\binvalid[_ .-]?(?:token|grant)\b|\btoken[_ .-]?expired\b|登录失效|登录过期|鉴权失败|(?:session|cookie)[_ .-]*(?:invalid|expired)/i.test(text);
}
function cpNPLogError(stage,error){
 const details=cpNPErrorDetails(error?.cause||error);
 // Log an allowlist of evidence, never arbitrary messages, URLs or headers.
 const text=String(details.code??'')+' '+details.message;
 const reason=cpNPAuthExcluded(text)?'excluded':cpNPAuthRejected(details.status,details.code,details.message)?'authentication-rejected':'unclassified';
 const apiCode=/^(?:-?\d{1,6}|invalid_token|invalid_grant|unauthenticated|user_unauthenticated|InvalidSessionKey|InvalidAccessToken|AccessTokenExpired)$/i.test(String(details.code))?details.code:null;
 if(typeof console!=='undefined'&&typeof console.error==='function')console.error('[catpaw] '+stage,JSON.stringify({status:Number.isFinite(details.status)?details.status:null,apiCode,reason}));
}
function cpNPNativeFailure(error){
 const details=cpNPErrorDetails(error);let failure;
 try{failure=cpNPFailure(details.status,details.code,details.message);}catch(normalized){failure=normalized;}
 Object.defineProperty(failure,'cause',{value:error,configurable:true});
 cpNPLogError('HTTP request failed',failure);
 return failure;
}
function cpNPFailure(status, code, message) {
 const n=Number(code),text=String(code??'')+' '+String(message||'');
 const kind=status===429||n===429||/rate.?limit|too many|频繁|限流/i.test(text)?'RATE_LIMITED':
 cpNPAuthRejected(status,code,message)||status===403||/captcha_invalid|captcha_required/i.test(text)?'AUTH_FAILED':'UPSTREAM_ERROR';
 const error=cpError(kind);error.status=status;error.apiCode=code;return error;
}

/* CatPaw Beta module list overlay v1 */
// Original metadata header: "{\"id\":\"catpaw.wanpan\",\"title\":\"猫 · 万盘\",\"author\":\"balge\",\"version\":\"2.2.14\",\"requiredVersion\":\"0.0.1\",\"detailCacheDuration\":1800,\"description\":\"万盘影视资源搜索与网盘播放。可使用共用账号或本模块账号，UC、移动免登录。\",\"globalParams\":[{\"name\":\"credentialSource\",\"title\":\"网盘账号来源\",\"type\":\"enumeration\",\"value\":\"shared\",\"enumOptions\":[{\"title\":\"共用账号\",\"value\":\"shared\"},{\"title\":\"仅本模块\",\"value\":\"local\"}]},{\"name\":\"quarkCookie\",\"title\":\"夸克 Cookie（留空使用通用配置）\",\"type\":\"input\",\"value\":\"\"},{\"name\":\"baiduCookie\",\"title\":\"百度 Cookie（留空使用通用配置）\",\"type\":\"input\",\"value\":\"\"},{\"name\":\"cookie115\",\"title\":\"115 Cookie（留空使用通用配置）\",\"type\":\"input\",\"value\":\"\"},{\"name\":\"pan123AccessToken\",\"title\":\"123 accessToken\",\"type\":\"input\",\"value\":\"\"},{\"name\":\"subtitles\",\"title\":\"同版本外挂字幕\",\"type\":\"enumeration\",\"value\":\"auto\",\"enumOptions\":[{\"title\":\"自动（最多 3 条）\",\"value\":\"auto\"},{\"title\":\"关闭\",\"value\":\"off\"}]}],\"search\":{\"title\":\"万盘搜索\",\"functionName\":\"search\",\"params\":[{\"name\":\"keyword\",\"title\":\"关键词\",\"type\":\"input\"},{\"name\":\"page\",\"title\":\"页码\",\"type\":\"page\"}]},\"modules\":[{\"id\":\"clearRexCatalogCache\",\"title\":\"刷新网盘目录缓存\",\"functionName\":\"clearRexCatalogCache\",\"cacheDuration\":0,\"params\":[]},{\"id\":\"loadResource\",\"title\":\"加载网盘资源\",\"functionName\":\"loadResource\",\"type\":\"stream\",\"cacheDuration\":0,\"params\":[]}]}"
const cpBetaModuleListValues=new Map(WidgetMetadata.globalParams.map(p=>[p.name,p.value]));
WidgetMetadata = {"id":"catpaw.wanpan","title":"猫 · 万盘","author":"balge","version":"2.2.14","requiredVersion":"0.0.1","detailCacheDuration":1800,"description":"万盘影视资源搜索与网盘播放。可使用共用账号或本模块账号，UC、移动免登录。","globalParams":[{"name":"credentialSource","title":"网盘账号来源","type":"enumeration","value":"shared","enumOptions":[{"title":"共用账号","value":"shared"},{"title":"仅本模块","value":"local"}]},{"name":"quarkCookie","title":"夸克 Cookie","type":"input","value":"","description":"共用账号模式下留空使用通用配置；仅本模块模式不回退通用配置。"},{"name":"baiduCookie","title":"百度 Cookie","type":"input","value":"","description":"共用账号模式下留空使用通用配置；仅本模块模式不回退通用配置。"},{"name":"cookie115","title":"115 Cookie","type":"input","value":"","description":"共用账号模式下留空使用通用配置；仅本模块模式不回退通用配置。"},{"name":"subtitles","title":"同版本外挂字幕","type":"enumeration","value":"auto","enumOptions":[{"title":"自动（最多 3 条）","value":"auto"},{"title":"关闭","value":"off"}]},{"name":"pan123AccessToken","title":"123 accessToken（需会员）","type":"input","value":"","description":"共用账号模式下123 accessToken 留空使用通用配置；仅本模块模式不回退通用配置。"}],"search":{"title":"万盘搜索","functionName":"search","params":[{"name":"keyword","title":"关键词","type":"input"},{"name":"page","title":"页码","type":"page"}]},"modules":[{"id":"clearRexCatalogCache","title":"刷新网盘目录缓存","functionName":"clearRexCatalogCache","cacheDuration":0,"params":[]},{"id":"loadResource","title":"加载网盘资源","functionName":"loadResource","type":"stream","cacheDuration":0,"params":[]}]};
for(const p of WidgetMetadata.globalParams)if(cpBetaModuleListValues.has(p.name))p.value=cpBetaModuleListValues.get(p.name);
// This consumer overlay is evaluated after the original module and its Beta adapters.
if(typeof accountStatus==='function'&&typeof saveAccounts==='function'){
 const originalStatus=accountStatus;
 accountStatus=function(params={}){
  return params&&params.keyword==='保存账号'?saveAccounts(params):originalStatus({});
 };
}
if(typeof loadChannel==='function'&&typeof readChannels==='function'){
 const originalChannel=loadChannel;
 loadChannel=async function(params={}){
  const rows=await originalChannel(params),index=Number(params.channelIndex||1);
  if(rows.length||Number(params.page||1)>1||!Number.isInteger(index)||index<1||index>10)return rows;
  const slot=channelEntries(channelFormValue())[index-1]||'';
  if(parseChannel(slot,index))return rows;
  return [{id:'channel-unconfigured-'+index,type:'text',title:'频道 '+index+' 尚未配置',description:'请先在模块设置中配置第 '+index+' 个频道。空位置会保留，不会改变其他频道的编号。'}];
 };
}
for(const name of new Set(WidgetMetadata.modules.filter(m=>/刷新.*缓存/.test(m.title)).map(m=>m.functionName))){
 const original=globalThis[name];
 if(typeof original!=='function')continue;
 globalThis[name]=async function(...args){
  const rows=await original.apply(this,args);
  return rows.map(row=>({...row,type:'text',description:'模块内部网盘目录及相关索引缓存已刷新。若详情仍未更新，请等待客户端详情缓存过期后重试。'}));
 };
}
/* End CatPaw Beta module list overlay */
