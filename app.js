const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)];
// Replace with final GitHub repository URL before submission
const GITHUB_URL="#";
const PROJECT_EMAIL="hello@frameandgame.dev";
const titles=["Midnight Signal","The Last Orbit","Paper Kingdom","Neon Hollow","Silent Current","Solar Drift","Iron Bloom","The Long Goodbye","Echo Valley","Glass Horizon","Afterlight","Northbound"];
const gameTitles=["Astral Forge","Night Circuit","Wild Atlas","Echo Protocol","Golden Ruins","Void Runner","Arcane Trail","Deep Frontier","Pixel Odyssey","Crimson Tactics","Skybound","Lost Frequency"];
const palettes=["#8b651d","#1d5564","#65312a","#433066","#1b6951","#6d3d18","#3d506f","#74454d","#33615e","#5d552c","#4d3265","#265273"];
const hardcodedMediaFallback=[...titles.map(title=>fallbackContentRecord(title,"movie")),...gameTitles.map(title=>fallbackContentRecord(title,"game"))];
let mediaCatalog=hardcodedMediaFallback,mediaRequest=null;
const app=$("#app");
let loggedIn=false,authReady=false,topMode="movies";
let confirmedUserAvatar="",confirmedAvatarUserId=null;
const USER_KEY="frameAndGameUser",SESSION_KEY="frameAndGameSession";
const protectedRoutes=new Set(["profile","user-profile","friends","history","reviews","library","wishlist","lists","list-details","settings"]);
const REVIEW_KEY="frameAndGameReviews",currentUser={username:"alexm",displayName:"Alex Morgan",initials:"AM"};
const confirmedDetailRatings=new Map(),ratingLoadedCards=new WeakSet();
localStorage.removeItem("frameAndGameDetailRatings");
const WISHLIST_KEY="frameAndGameWishlist",SELECTED_CONTENT_KEY="frameAndGameSelectedContent";
const LIBRARY_KEY="frameAndGameLibrary";
const DETAIL_LIKE_KEY="frameAndGameDetailLikes";
const SELECTED_LIST_KEY="frameAndGameSelectedList";
const SELECTED_USER_KEY="frameAndGameSelectedUser";
localStorage.removeItem("frameAndGameLists");
localStorage.removeItem("frameAndGameHistory");
let visibleReviews=3,reviewSort="newest",modalReturnFocus=null,profileRequest=null,profileStatsRequest=null,profileStatsLoaded=false,profileStatsUserEmail="",recentActivityRequest=null,recentActivityLoaded=false,recentActivityUserEmail="",accountSettingsRequest=null,favoriteGenresRequest=null,privacyRequest=null,myReviewsRequest=null,wishlistRequest=null,libraryRequest=null,likesRequest=null,historyRequest=null,listsRequest=null,listsLoaded=false,friendsUserEmail="",friendMode="all",friendSearch="",friendSearchTimer=null,publicProfileRequest=null,publicProfileCache=null,publicProfileSelectedId=null,publicProfileUserEmail="",wishlistUserEmail="",libraryUserEmail="",likesUserEmail="",historyUserEmail="",listsUserEmail="",reviewCache=[],wishlistItems=[],libraryItems=[],likedItems=[],historyItems=[],recentActivities=[],listsCache=[],friendsCache=[],incomingFriendRequests=[],outgoingFriendRequests=[],discoverCache=[],savedFavoriteGenres=[],savedPrivacySettings=null,settingsStartTab="account",librarySearch="",libraryType="all",librarySort="recent",profileReviewSearch="",profileReviewType="all",profileReviewSort="newest",listSearch="",listItemSearch="",globalSearchMatches=[],globalSearchIndex=-1,globalSearchExpanded=false,historySearch="",historyType="all",historySort="newest";
const listItemsCache=new Map(),listItemsRequests=new Map(),mediaListsCache=new Map(),mediaListsRequests=new Map();
const friendRequests=new Map();
let profileStats={films:128,games:64,friends:42,reviews:37,lists:9};
const detailReviewLoadedSections=new WeakSet();
const detailWishlistLoadedCards=new WeakSet();
const detailLibraryLoadedCards=new WeakSet();
const detailLikeLoadedCards=new WeakSet(),likedMediaIds=new Set();
const catalogState={
 movie:{search:"",genre:"all",rating:"0",year:"all",extra:"all",secondary:"all",sort:"default",visible:8},
 game:{search:"",genre:"all",rating:"0",year:"all",extra:"all",secondary:"all",sort:"default",visible:8}
};
localStorage.removeItem(REVIEW_KEY);
function getReviews(){return reviewCache}
function saveReviews(value){reviewCache=Array.isArray(value)?value:[]}
function getDetailRatingKey(card){return `${card.dataset.contentType}:${card.dataset.contentId}`}
function canonicalRatingMediaId(id){return ({"midnight-signal":"movie-1","astral-forge":"game-1"})[id]||id}
function confirmedRatingKey(card){const user=getActiveUser();return user?`${user.email}:${canonicalRatingMediaId(card.dataset.contentId)}`:""}
function syncDetailRatingControls(card=$(".details-actions-card")){
 if(!card)return;
 const key=confirmedRatingKey(card),savedRating=key?confirmedDetailRatings.get(key):null;
 $$("[data-detail-rating]",card).forEach(button=>{const active=Number(button.dataset.detailRating)===savedRating;button.classList.toggle("active",active);button.setAttribute("aria-checked",String(active))});
}
async function loadDetailRating(card){
 if(!loggedIn||!getActiveUser()||ratingLoadedCards.has(card)){syncDetailRatingControls(card);return}
 ratingLoadedCards.add(card);
 const mediaId=canonicalRatingMediaId(card.dataset.contentId),key=confirmedRatingKey(card);
 try{
  const response=await fetch(`api/ratings.php?id=${encodeURIComponent(mediaId)}`,{credentials:"same-origin"}),responseText=await response.text();
  if(response.status===401){clearAuthSession();location.hash="login";return}
  let result;
  try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
  const rating=result?.rating;
  if(!response.ok||result?.success!==true||(rating!==null&&(!Number.isInteger(Number(rating))||Number(rating)<1||Number(rating)>10)))throw new Error("Invalid server response");
  if(rating===null)confirmedDetailRatings.delete(key);else confirmedDetailRatings.set(key,Number(rating));syncDetailRatingControls(card);
 }catch{
  syncDetailRatingControls(card);toast("Unable to load your rating. Please try again.");
 }
}
async function toggleDetailRating(card,rating){
 if(!loggedIn||!getActiveUser()){syncDetailRatingControls();location.hash="login";toast("Please log in to rate this title");return}
 const mediaId=canonicalRatingMediaId(card.dataset.contentId),key=confirmedRatingKey(card),buttons=$$("[data-detail-rating]",card);buttons.forEach(button=>button.disabled=true);
 try{
  const response=await fetch("api/ratings.php",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({media_id:mediaId,rating})}),responseText=await response.text();
  if(response.status===401){clearAuthSession();location.hash="login";return}
  let result;
  try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
  if(result?.success===false){syncDetailRatingControls(card);toast(typeof result.message==="string"&&result.message.trim()?result.message:"Unable to save your rating.");return}
  const returnedRating=result?.rating;
  if(!response.ok||result?.success!==true||(returnedRating!==null&&(!Number.isInteger(Number(returnedRating))||Number(returnedRating)<1||Number(returnedRating)>10)))throw new Error("Invalid server response");
  if(returnedRating===null)confirmedDetailRatings.delete(key);else confirmedDetailRatings.set(key,Number(returnedRating));syncDetailRatingControls(card);toast(typeof result.message==="string"&&result.message.trim()?result.message:returnedRating===null?"Rating removed":"Rating saved");
 }catch{
  syncDetailRatingControls(card);toast("Unable to connect to the server. Please try again.");
 }finally{
  buttons.forEach(button=>{if(button.isConnected)button.disabled=false});
 }
}
localStorage.removeItem(DETAIL_LIKE_KEY);
function contentStateKey(item){return canonicalRatingMediaId(item.id)}
function isContentLiked(item){return Boolean(loggedIn&&getActiveUser()&&likedMediaIds.has(contentStateKey(item)))}
function normalizeLikedItem(item){const id=canonicalRatingMediaId(item?.id),media=getContentById(item?.type,id);if(!item||typeof item.id!=="string"||(item.type!=="movie"&&item.type!=="game")||typeof item.title!=="string"||!Number.isFinite(Number(item.release_year))||!Number.isFinite(Number(item.rating)))throw new Error("Invalid Like record");return {id,contentType:item.type,title:item.title,year:Number(item.release_year),genre:typeof item.genre==="string"?item.genre:media?.genre||"",rating:Number(item.rating),image:typeof item.image==="string"?item.image:"",tone:media?.tone||palettes[0],likedAt:item.liked_at||null}}
function posterVisual(item){const match=String(item?.id||"").match(/(\d+)$/),seed=match?Number(match[1]):[...String(item?.title||"")].reduce((sum,char)=>sum+char.charCodeAt(0),0),type=item?.contentType||item?.type||"movie",visualSeed=Math.max(1,seed)+(type==="game"?6:0),style=(visualSeed-1)%6+1,accent=palettes[(visualSeed-1)%palettes.length],accent2=palettes[(visualSeed+3)%palettes.length];return {className:`poster-style-${style} poster-${type}`,style:`--poster-accent:${accent};--poster-accent-2:${accent2}`}}
function posterCopy(item){const type=item.contentType||item.type||"movie",genre=String(item.genre||"Unknown").toUpperCase();return `<div class="poster-copy"><span class="poster-genre">${esc(genre)}</span><div class="poster-title">${esc(item.title)}</div><div class="poster-foot"><span>${Number(item.year)||"—"}</span><span>${type==="movie"?"MOVIE":"GAME"}</span></div></div>`}
function generatedPoster(item){if(canonicalRatingMediaId(item?.id)!=="movie-1")return"";return `<svg class="generated-poster" viewBox="0 0 300 450" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Midnight Signal fictional poster"><defs><linearGradient id="ms-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#020713"/><stop offset=".58" stop-color="#081329"/><stop offset="1" stop-color="#020307"/></linearGradient><radialGradient id="ms-moon"><stop offset="0" stop-color="#fff1bd"/><stop offset=".55" stop-color="#d9b85f"/><stop offset="1" stop-color="#6f5420"/></radialGradient><radialGradient id="ms-glow"><stop stop-color="#e5bd56" stop-opacity=".35"/><stop offset="1" stop-color="#e5bd56" stop-opacity="0"/></radialGradient><linearGradient id="ms-horizon" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#8a6720" stop-opacity="0"/><stop offset=".5" stop-color="#f0cb69"/><stop offset="1" stop-color="#8a6720" stop-opacity="0"/></linearGradient></defs><rect width="300" height="450" fill="url(#ms-sky)"/><circle cx="222" cy="112" r="76" fill="url(#ms-glow)"/><circle cx="222" cy="112" r="42" fill="url(#ms-moon)"/><circle cx="209" cy="101" r="7" fill="#60491d" opacity=".22"/><circle cx="236" cy="127" r="10" fill="#60491d" opacity=".18"/><g fill="#fff7d5"><circle cx="28" cy="48" r="1"/><circle cx="73" cy="83" r="1.2"/><circle cx="132" cy="42" r=".8"/><circle cx="170" cy="76" r="1"/><circle cx="269" cy="51" r=".8"/><circle cx="44" cy="139" r=".7"/><circle cx="111" cy="118" r="1"/><circle cx="278" cy="175" r="1.1"/></g><g fill="none" stroke="#d9b85f" opacity=".42"><path d="M28 220 Q150 147 272 220"/><path d="M15 238 Q150 142 285 238" opacity=".65"/><path d="M3 258 Q150 133 297 258" opacity=".35"/></g><path d="M0 286 L58 266 94 275 142 246 187 271 233 253 300 281V450H0Z" fill="#030509"/><rect x="0" y="282" width="300" height="1" fill="url(#ms-horizon)"/><g stroke="#d9b85f" fill="none" opacity=".7"><line x1="150" y1="247" x2="150" y2="287"/><line x1="140" y1="258" x2="160" y2="258"/><path d="M143 252 Q150 246 157 252"/><path d="M137 247 Q150 236 163 247"/></g><g stroke="#cda94d" opacity=".28"><line x1="24" y1="315" x2="74" y2="315"/><line x1="226" y1="315" x2="276" y2="315"/><rect x="24" y="307" width="4" height="4" fill="#cda94d"/><rect x="272" y="307" width="4" height="4" fill="#cda94d"/></g><text x="24" y="28" fill="#d9c27f" font-family="Arial,sans-serif" font-size="7" letter-spacing="2">SCI-FI · MYSTERY</text><text x="24" y="352" fill="#f8f1dd" font-family="Arial,sans-serif" font-size="35" font-weight="700" letter-spacing="1">MIDNIGHT</text><text x="24" y="387" fill="#d9b85f" font-family="Arial,sans-serif" font-size="35" font-weight="700" letter-spacing="4">SIGNAL</text><line x1="24" y1="405" x2="276" y2="405" stroke="#d9b85f" opacity=".45"/><text x="24" y="426" fill="#d9c27f" font-family="Arial,sans-serif" font-size="8" letter-spacing="2">2026</text><text x="276" y="426" text-anchor="end" fill="#d9c27f" font-family="Arial,sans-serif" font-size="7" letter-spacing="1.5">FRAME &amp; GAME</text></svg>`}
function profileFavoriteCard(item,index){const tone=/^#[0-9a-f]{6}$/i.test(item.tone||"")?item.tone:palettes[index%palettes.length],saved=isWishlisted(item.id);return `<article class="media-card" data-type="${item.contentType}" data-content-id="${esc(item.id)}" data-content-title="${esc(item.title)}"><div class="cover" style="--cover:linear-gradient(145deg,${tone},#101112);--tone:${palettes[(index+3)%palettes.length]}99" data-art="${esc(item.title.split(" ").slice(0,2).join(" "))}"><button class="heart wishlist-card-toggle ${saved?"active":""}" aria-label="${saved?"Remove from Wishlist":"Add to Wishlist"}" aria-pressed="${saved}">${saved?"♥":"♡"}</button><div class="card-overlay"><div class="overlay-title">${esc(item.title)}<small>${item.year}</small></div><button class="view-details" type="button" data-detail="${item.contentType}">View Details</button></div><div class="action-menu"><button class="card-rate-action" type="button">Rate</button><button class="card-review-action" type="button">Review or Log</button><button class="wishlist-menu-action" type="button">${saved?(item.contentType==="movie"?"Remove from Watchlist":"Remove from Wishlist"):(item.contentType==="movie"?"Add to Watchlist":"Add to Wishlist")}</button><button class="card-add-lists-action" type="button">Add to Lists</button><button class="card-show-lists-action" type="button">Show in Lists</button></div></div><div class="card-info"><h3>${esc(item.title)}</h3><div class="card-meta"><span>${item.year}</span><span>•</span><span>${esc(item.genre)}</span><span class="rating">★ ${item.rating.toFixed(1)}</span></div></div></article>`}
const generatedPosterWithText=generatedPoster;generatedPoster=(item,context="card")=>{const suffix=String(context).replace(/[^a-z0-9_-]/gi,"-"),svg=generatedPosterWithText(item).replace(/<text\b[^>]*>[\s\S]*?<\/text>/gi,"").replace(/\b(ms-(?:sky|moon|glow|horizon))\b/g,`$1-${suffix}`),id=canonicalRatingMediaId(item?.id||"");return /^(movie|game)-\d+$/.test(id)?`${svg}<img class="local-poster-image" src="assets/posters/${id}.png" alt="${esc(item?.title||"Media")} poster" onerror="this.remove()">`:svg};
function profileFavoriteSection(title,type){const items=likedItems.filter(item=>item.contentType===type);return `<section class="section"><div class="section-head"><h2>${title}</h2><div><a class="text-link" href="#${type==="movie"?"movies":"games"}">View All →</a></div></div><div class="card-row">${items.map(profileFavoriteCard).join("")}</div></section>`}
function renderProfileFavorites(){if(location.hash.split("?")[0]!=="#profile")return;const profilePage=$(".profile-header")?.closest(".page");if(!profilePage)return;[["Favorite Movies","movie"],["Favorite Games","game"]].forEach(([title,type])=>{const heading=$$(".section-head h2",profilePage).find(element=>element.textContent===title),row=heading?.closest(".section")?.querySelector(".card-row");if(row)row.innerHTML=likedItems.filter(item=>item.contentType===type).map(profileFavoriteCard).join("")});bindMediaCardActions(profilePage);syncWishlistControls()}
function syncMediaLikeControls(){
 $$(".media-card").forEach(card=>{const button=$(".card-like",card);if(!button)return;const active=isContentLiked(itemFromCard(card));button.classList.toggle("active",active);button.textContent=active?"♥":"♡";button.setAttribute("aria-pressed",String(active))});
}
async function loadLikes(){
 const user=getActiveUser();if(!user)return;
 if(likesUserEmail!==user.email){likesUserEmail=user.email;likedMediaIds.clear();likedItems=[];likesRequest=null}
 if(likesRequest)return likesRequest;
 likesRequest=(async()=>{
  try{
   const response=await fetch("api/likes.php",{credentials:"same-origin"}),responseText=await response.text();
   if(response.status===401){clearAuthSession();location.hash="login";return}
   let result;
   try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
   if(!response.ok||result?.success!==true||!Array.isArray(result.items))throw new Error("Invalid server response");
   likedItems=result.items.map(normalizeLikedItem);likedMediaIds.clear();likedItems.forEach(item=>likedMediaIds.add(item.id));syncMediaLikeControls();syncDetailLikeControl();renderProfileFavorites();
  }catch{likesRequest=null;toast("Unable to load Like status. Please try again.")}
 })();
 return likesRequest;
}
function syncDetailLikeControl(){
 const card=$(".details-actions-card"),button=card?$(".like-btn",card):null;if(!button)return;
 const active=Boolean(loggedIn&&getActiveUser()&&likedMediaIds.has(canonicalRatingMediaId(card.dataset.contentId)));
 button.classList.toggle("active",active);button.setAttribute("aria-pressed",String(active));
}
async function loadDetailLikeState(card){
 if(!card||!getActiveUser()||detailLikeLoadedCards.has(card))return;
 detailLikeLoadedCards.add(card);const mediaId=canonicalRatingMediaId(card.dataset.contentId);
 try{
  const response=await fetch(`api/likes.php?id=${encodeURIComponent(mediaId)}`,{credentials:"same-origin"}),responseText=await response.text();
  if(response.status===401){clearAuthSession();location.hash="login";return}
  let result;
  try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
  if(!response.ok||result?.success!==true||typeof result.liked!=="boolean")throw new Error("Invalid server response");
  if(result.liked)likedMediaIds.add(mediaId);else likedMediaIds.delete(mediaId);syncMediaLikeControls();syncDetailLikeControl();
 }catch{syncDetailLikeControl();toast("Unable to load Like status. Please try again.")}
}
async function toggleContentLike(item){
 if(!loggedIn||!getActiveUser()){syncDetailLikeControl();location.hash="login";toast("Please log in to like this title");return false}
 if(likesRequest)await likesRequest;
 const mediaId=canonicalRatingMediaId(item.id),shouldLike=!likedMediaIds.has(mediaId),method=shouldLike?"POST":"DELETE",controls=$$(".like-btn,.card-like");controls.forEach(control=>control.disabled=true);
 try{
  const response=await fetch("api/likes.php",{method,credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({media_id:mediaId})}),responseText=await response.text();
  if(response.status===401){clearAuthSession();location.hash="login";return false}
  let result;
  try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
  if(result?.success===false){toast(typeof result.message==="string"&&result.message.trim()?result.message:"Unable to update Like status.");return false}
  if(!response.ok||result?.success!==true||typeof result.liked!=="boolean")throw new Error("Invalid server response");
  if(result.liked){likedMediaIds.add(mediaId);if(!likedItems.some(saved=>saved.id===mediaId)){const media=getContentById(item.contentType,mediaId)||item;likedItems.unshift({...media,id:mediaId,contentType:item.contentType||media.contentType,likedAt:new Date().toISOString()})}}else{likedMediaIds.delete(mediaId);likedItems=likedItems.filter(saved=>saved.id!==mediaId)}syncMediaLikeControls();syncDetailLikeControl();renderProfileFavorites();toast(typeof result.message==="string"&&result.message.trim()?result.message:result.liked?"Liked successfully":"Like removed");return result.liked;
 }catch{syncMediaLikeControls();syncDetailLikeControl();toast("Unable to connect to the server. Please try again.");return false}
 finally{controls.forEach(control=>{if(control.isConnected)control.disabled=false})}
}
function toggleDetailLike(card){const item=getContentById(card.dataset.contentType,canonicalRatingMediaId(card.dataset.contentId));if(item)return toggleContentLike(item)}
function requireDetailLogin(message){
 if(loggedIn&&getActiveUser())return true;
 syncPersonalDetailControls();location.hash="login";toast(message);return false;
}
async function shareContent(item){
 const url=`${location.href.split("#")[0]}#${item.contentType}-details?id=${encodeURIComponent(item.id)}`;
 try{
  if(navigator.share){await navigator.share({title:item.title,url});return}
  if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(url);
  else{const input=document.createElement("textarea");input.value=url;input.style.position="fixed";input.style.opacity="0";document.body.append(input);input.select();document.execCommand("copy");input.remove()}
  toast("Link copied to clipboard");
 }catch(error){if(error?.name!=="AbortError")toast("Unable to share this link")}
}
function syncPersonalDetailControls(){
 syncWishlistControls();syncLibraryControls();syncDetailRatingControls();syncDetailLikeControl();syncMediaLikeControls();
}
localStorage.removeItem(WISHLIST_KEY);
function getWishlist(){return wishlistItems}
function saveWishlist(items){wishlistItems=Array.isArray(items)?items:[]}
function fallbackContentRecord(title,type){
 const source=type==="movie"?titles:gameTitles,index=Math.max(0,source.indexOf(title));
 const movie=type==="movie",genres=movie?["Sci-Fi · Mystery","Drama · Adventure","Thriller · Crime","Fantasy · Drama"]:["RPG · Adventure","Action · Racing","Indie · Exploration","Strategy · Sci-Fi"];
 const creators=movie?["Mara Voss","Jon Bell","Nadia Cole","Evan Cross"]:["Northlight Studio","Red Circuit Games","Wildpath Interactive","Echo Works"];
 const runtimes=[84,102,118,134,96,145],languages=["English","French","Spanish","Japanese"];
 const platforms=[["PC","PlayStation","Xbox"],["PC","Nintendo"],["PlayStation","Xbox"],["PC","Mobile"],["Nintendo","PlayStation"]];
 const modes=["Single Player","Multiplayer","Co-op"];
 return {id:`${type}-${index+1}`,contentType:type,title:source[index],year:2026-(index%8),image:"",rating:Number((7.3+(index%18)/10).toFixed(1)),tone:palettes[index%palettes.length],genre:genres[index%genres.length],language:movie?languages[index%languages.length]:null,runtime:movie?runtimes[index%runtimes.length]:null,platforms:movie?[]:platforms[index%platforms.length],mode:movie?null:modes[index%modes.length],description:movie?`${source[index]} follows unforgettable characters through a cinematic story shaped by discovery, conflict, and difficult choices.`:`Explore the world of ${source[index]}, a polished interactive adventure where exploration, strategy, and player choices shape every journey.`,creatorLabel:movie?"Director":"Developer",creator:creators[index%creators.length],format:movie?`${Math.floor(runtimes[index%runtimes.length]/60)}h ${runtimes[index%runtimes.length]%60}m`:platforms[index%platforms.length].join(" · ")};
}
function normalizeMediaItem(item,index){
 const movie=item.type==="movie",runtime=item.runtime_minutes==null?null:Number(item.runtime_minutes),platforms=Array.isArray(item.platforms)?item.platforms.filter(platform=>typeof platform==="string"):[];
 return {dbId:Number(item.db_id),id:item.id,contentType:item.type,title:item.title,year:Number(item.release_year),image:typeof item.image==="string"?item.image:"",rating:Number(item.rating),tone:palettes[index%palettes.length],genre:item.genre,language:movie?(item.language??null):null,runtime:movie?runtime:null,platforms:movie?[]:platforms,mode:movie?null:(item.game_mode??null),description:item.description??"",creatorLabel:movie?"Director":"Developer",creator:movie?(item.director??""):(item.developer??""),format:movie&&runtime!=null?`${Math.floor(runtime/60)}h ${runtime%60}m`:movie?"":platforms.join(" · ")};
}
function loadMediaCatalog(){
 if(mediaRequest)return mediaRequest;
 mediaRequest=(async()=>{
  try{
   const response=await fetch("api/media.php"),responseText=await response.text();
   let result;
   try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
   if(!response.ok||result?.success!==true||!Array.isArray(result.media))throw new Error("Invalid server response");
   const typeIndexes={movie:0,game:0},seen=new Set();
   const normalized=result.media.map(item=>{
    if(!item||(item.type!=="movie"&&item.type!=="game")||typeof item.id!=="string"||!new RegExp(`^${item.type}-\\d+$`).test(item.id)||seen.has(item.id)||typeof item.title!=="string"||typeof item.genre!=="string"||!Number.isFinite(Number(item.release_year))||!Number.isFinite(Number(item.rating)))throw new Error("Invalid media record");
    seen.add(item.id);return normalizeMediaItem(item,typeIndexes[item.type]++);
   });
   if(!normalized.length)throw new Error("Empty media catalog");
   mediaCatalog=normalized;
  }catch(error){
   mediaCatalog=hardcodedMediaFallback;console.warn("Unable to load the media catalog; using the hardcoded fallback.",error);
  }
 })();
 return mediaRequest;
}
function contentRecord(title,type){return mediaCatalog.find(item=>item.contentType===type&&item.title===title)||hardcodedMediaFallback.find(item=>item.contentType===type&&item.title===title)||fallbackContentRecord(title,type)}
function defaultDetailContent(type){return getCatalogItems(type)[0]||null}
function selectDetailContent(item){sessionStorage.setItem(SELECTED_CONTENT_KEY,JSON.stringify(item))}
function getDetailContent(type){const item=readStoredJson(sessionStorage,SELECTED_CONTENT_KEY),record=item?.contentType===type?getContentById(type,item.id):null;return record||defaultDetailContent(type)}
function getContentById(type,id){
 const compatibilityIds={"midnight-signal":"movie-1","astral-forge":"game-1"},resolvedId=compatibilityIds[id]||id;
 return mediaCatalog.find(item=>item.contentType===type&&item.id===resolvedId)||null;
}
function navigateToDetails(item){
 if(!item||!getContentById(item.contentType,item.id))return;
 selectDetailContent(item);
 const target=`${item.contentType}-details?id=${encodeURIComponent(item.id)}`;
 if(location.hash.slice(1)===target)render();else location.hash=target;
}
function searchableContent(){return [...mediaCatalog]}
function openGlobalSearch(){
 const search=$(".nav-search"),input=$("#globalSearchInput");search.classList.add("open");input.focus();
}
function closeGlobalSearch(){
 const search=$(".nav-search"),input=$("#globalSearchInput"),results=$("#globalSearchResults");if(!search||!input||!results)return;
 search.classList.remove("open");input.value="";input.setAttribute("aria-expanded","false");input.removeAttribute("aria-activedescendant");
 results.hidden=true;results.replaceChildren();globalSearchMatches=[];globalSearchIndex=-1;globalSearchExpanded=false;
}
function globalSearchResult(item,index){
 return `<button class="global-search-result${index===globalSearchIndex?" active":""}" id="global-search-result-${index}" type="button" role="option" aria-selected="${index===globalSearchIndex}" data-search-index="${index}"><span class="search-result-cover" style="--search-tone:${item.tone}" aria-hidden="true">${esc(item.title.split(" ")[0])}</span><span class="search-result-copy"><strong>${esc(item.title)}</strong><small>${item.year} <span class="badge ${item.contentType}">${item.contentType==="movie"?"Movie":"Game"}</span></small></span><span class="rating">★ ${item.rating.toFixed(1)}/10</span></button>`;
}
function renderGlobalSearchResults(){
 const input=$("#globalSearchInput"),results=$("#globalSearchResults"),query=input.value.trim().toLowerCase();
 globalSearchIndex=-1;globalSearchExpanded=false;
 if(query.length<2){globalSearchMatches=[];results.hidden=true;results.replaceChildren();input.setAttribute("aria-expanded","false");input.removeAttribute("aria-activedescendant");return}
 globalSearchMatches=searchableContent().filter(item=>`${item.title} ${item.genre} ${item.year}`.toLowerCase().includes(query));
 updateGlobalSearchDropdown();
}
function updateGlobalSearchDropdown(){
 const input=$("#globalSearchInput"),results=$("#globalSearchResults"),visible=globalSearchExpanded?globalSearchMatches:globalSearchMatches.slice(0,6);
 results.innerHTML=globalSearchMatches.length?`${visible.map(globalSearchResult).join("")}${!globalSearchExpanded&&globalSearchMatches.length>6?`<button class="view-all-search" type="button">View All Results</button>`:""}`:`<p class="search-empty">No movies or games found.</p>`;
 results.hidden=false;input.setAttribute("aria-expanded","true");
 $$("[data-search-index]",results).forEach(button=>{button.onclick=()=>selectGlobalSearchResult(Number(button.dataset.searchIndex));button.onmouseenter=()=>setGlobalSearchIndex(Number(button.dataset.searchIndex))});
 const all=$(".view-all-search",results);if(all)all.onclick=()=>{globalSearchExpanded=true;globalSearchIndex=-1;updateGlobalSearchDropdown()};
}
function setGlobalSearchIndex(index){
 const count=(globalSearchExpanded?globalSearchMatches:globalSearchMatches.slice(0,6)).length;if(!count)return;
 globalSearchIndex=(index+count)%count;
 $$("[data-search-index]",$("#globalSearchResults")).forEach((button,i)=>{const active=i===globalSearchIndex;button.classList.toggle("active",active);button.setAttribute("aria-selected",String(active));if(active)button.scrollIntoView({block:"nearest"})});
 $("#globalSearchInput").setAttribute("aria-activedescendant",`global-search-result-${globalSearchIndex}`);
}
function selectGlobalSearchResult(index){
 const item=globalSearchMatches[index];if(!item)return;
 closeGlobalSearch();navigateToDetails(item);window.scrollTo(0,0);
}
function handleGlobalSearchKeys(event){
 if(event.key==="Escape"){event.preventDefault();closeGlobalSearch();return}
 if($("#globalSearchResults").hidden)return;
 const count=(globalSearchExpanded?globalSearchMatches:globalSearchMatches.slice(0,6)).length;
 if(event.key==="ArrowDown"){event.preventDefault();setGlobalSearchIndex(globalSearchIndex+1)}
 else if(event.key==="ArrowUp"){event.preventDefault();setGlobalSearchIndex(globalSearchIndex<0?count-1:globalSearchIndex-1)}
 else if(event.key==="Enter"&&count){event.preventDefault();selectGlobalSearchResult(globalSearchIndex<0?0:globalSearchIndex)}
}
function isWishlisted(id){const mediaId=canonicalRatingMediaId(id);return Boolean(loggedIn&&getActiveUser()&&getWishlist().some(item=>item.id===mediaId))}
function normalizeWishlistItem(item){
 const media=getContentById(item.type,item.id);return {id:item.id,contentType:item.type,title:item.title,year:Number(item.release_year),genre:item.genre||media?.genre||"",rating:Number(item.rating),image:typeof item.image==="string"?item.image:"",tone:media?.tone||palettes[0],addedAt:item.added_at||null};
}
function cacheWishlistState(item,saved){
 const mediaId=canonicalRatingMediaId(item.id),items=getWishlist().filter(savedItem=>savedItem.id!==mediaId);
 if(saved){const media=getContentById(item.contentType,mediaId)||item;items.unshift({...media,id:mediaId,contentType:item.contentType||media.contentType})}
 saveWishlist(items);syncWishlistControls();
}
async function loadWishlist(){
 const user=getActiveUser();if(!user)return;
 if(wishlistUserEmail!==user.email){wishlistUserEmail=user.email;wishlistItems=[];wishlistRequest=null}
 if(wishlistRequest)return wishlistRequest;
 wishlistRequest=(async()=>{
  try{
   const response=await fetch("api/wishlist.php",{credentials:"same-origin"}),responseText=await response.text();
   if(response.status===401){clearAuthSession();location.hash="login";return}
   let result;
   try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
   if(!response.ok||result?.success!==true||!Array.isArray(result.items))throw new Error("Invalid server response");
   wishlistItems=result.items.map(normalizeWishlistItem);syncWishlistControls();if(location.hash.split("?")[0]==="#wishlist")render();
  }catch{wishlistRequest=null;toast("Unable to load your Wishlist. Please try again.")}
 })();
 return wishlistRequest;
}
async function loadDetailWishlistState(card){
 if(!card||!getActiveUser()||detailWishlistLoadedCards.has(card))return;
 detailWishlistLoadedCards.add(card);const mediaId=canonicalRatingMediaId(card.dataset.contentId),item=getContentById(card.dataset.contentType,mediaId);
 try{
  const response=await fetch(`api/wishlist.php?id=${encodeURIComponent(mediaId)}`,{credentials:"same-origin"}),responseText=await response.text();
  if(response.status===401){clearAuthSession();location.hash="login";return}
  let result;
  try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
  if(!response.ok||result?.success!==true||typeof result.saved!=="boolean")throw new Error("Invalid server response");
  if(item)cacheWishlistState(item,result.saved);
 }catch{syncWishlistControls();toast("Unable to load Wishlist status. Please try again.")}
}
async function toggleWishlist(item,forceSaved=null){
 if(!loggedIn||!getActiveUser()){syncWishlistControls();location.hash="login";toast("Please log in to save items");return false}
 if(wishlistRequest)await wishlistRequest;
 const mediaId=canonicalRatingMediaId(item.id),currentlySaved=isWishlisted(mediaId),shouldSave=forceSaved==null?!currentlySaved:Boolean(forceSaved),method=shouldSave?"POST":"DELETE";
 const controls=$$(".wishlist-btn,.wishlist-card-toggle,.wishlist-menu-action,[data-wishlist-remove]");controls.forEach(control=>control.disabled=true);
 try{
  const response=await fetch("api/wishlist.php",{method,credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({media_id:mediaId})}),responseText=await response.text();
  if(response.status===401){clearAuthSession();location.hash="login";return false}
  let result;
  try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
  if(result?.success===false){toast(typeof result.message==="string"&&result.message.trim()?result.message:"Unable to update your Wishlist.");return false}
  if(!response.ok||result?.success!==true||typeof result.saved!=="boolean")throw new Error("Invalid server response");
  cacheWishlistState({...item,id:mediaId},result.saved);toast(result.saved?(item.contentType==="movie"?"Added to Watch Later":"Added to Play Later"):"Removed from Wishlist");return result.saved;
 }catch{syncWishlistControls();toast("Unable to connect to the server. Please try again.");return false}
 finally{controls.forEach(control=>{if(control.isConnected)control.disabled=false})}
}
localStorage.removeItem(LIBRARY_KEY);
function getLibrary(){return libraryItems}
function saveLibrary(items){libraryItems=Array.isArray(items)?items:[]}
function isInLibrary(id){const mediaId=canonicalRatingMediaId(id);return Boolean(loggedIn&&getActiveUser()&&getLibrary().some(item=>item.id===mediaId))}
function normalizeLibraryItem(item){
 const media=getContentById(item.type,item.id);return {id:item.id,contentType:item.type,title:item.title,year:Number(item.release_year),genre:item.genre||media?.genre||"",rating:Number(item.rating),image:typeof item.image==="string"?item.image:"",tone:media?.tone||palettes[0],status:item.type==="movie"?"watched":"played",addedAt:item.added_at||null};
}
function cacheLibraryState(item,saved){
 const mediaId=canonicalRatingMediaId(item.id),existing=getLibrary().find(savedItem=>savedItem.id===mediaId),items=getLibrary().filter(savedItem=>savedItem.id!==mediaId);
 if(saved){const media=getContentById(item.contentType,mediaId)||item,movie=(item.contentType||media.contentType)==="movie";items.unshift(existing||{...media,id:mediaId,contentType:item.contentType||media.contentType,status:movie?"watched":"played",addedAt:item.addedAt||new Date().toISOString()})}
 saveLibrary(items);syncLibraryControls();
}
async function loadLibrary(){
 const user=getActiveUser();if(!user)return;
 if(libraryUserEmail!==user.email){libraryUserEmail=user.email;libraryItems=[];libraryRequest=null}
 if(libraryRequest)return libraryRequest;
 libraryRequest=(async()=>{
  try{
   const response=await fetch("api/library.php",{credentials:"same-origin"}),responseText=await response.text();
   if(response.status===401){clearAuthSession();location.hash="login";return}
   let result;
   try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
   if(!response.ok||result?.success!==true||!Array.isArray(result.items))throw new Error("Invalid server response");
   libraryItems=result.items.map(normalizeLibraryItem);syncLibraryControls();if($("#libraryResults"))renderLibraryResults();
  }catch{libraryRequest=null;toast("Unable to load your Library. Please try again.")}
 })();
 return libraryRequest;
}
async function loadDetailLibraryState(card){
 if(!card||!getActiveUser()||detailLibraryLoadedCards.has(card))return;
 detailLibraryLoadedCards.add(card);const mediaId=canonicalRatingMediaId(card.dataset.contentId),item=getContentById(card.dataset.contentType,mediaId);
 try{
  const response=await fetch(`api/library.php?id=${encodeURIComponent(mediaId)}`,{credentials:"same-origin"}),responseText=await response.text();
  if(response.status===401){clearAuthSession();location.hash="login";return}
  let result;
  try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
  if(!response.ok||result?.success!==true||typeof result.saved!=="boolean")throw new Error("Invalid server response");
  if(item)cacheLibraryState(item,result.saved);
 }catch{syncLibraryControls();toast("Unable to load Library status. Please try again.")}
}
async function toggleLibrary(item,forceSaved=null){
 if(!loggedIn||!getActiveUser()){syncLibraryControls();location.hash="login";toast("Please log in to update your Library");return false}
 if(libraryRequest)await libraryRequest;
 const mediaId=canonicalRatingMediaId(item.id),currentlySaved=isInLibrary(mediaId),shouldSave=forceSaved==null?!currentlySaved:Boolean(forceSaved),method=shouldSave?"POST":"DELETE",movie=item.contentType==="movie";
 const controls=$$(".played-btn,[data-library-remove]");controls.forEach(control=>control.disabled=true);
 try{
  const response=await fetch("api/library.php",{method,credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({media_id:mediaId})}),responseText=await response.text();
  if(response.status===401){clearAuthSession();location.hash="login";return false}
  let result;
  try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
  if(result?.success===false){toast(typeof result.message==="string"&&result.message.trim()?result.message:"Unable to update your Library.");return false}
  if(!response.ok||result?.success!==true||typeof result.saved!=="boolean")throw new Error("Invalid server response");
  cacheLibraryState({...item,id:mediaId},result.saved);toast(result.saved?(movie?"Movie added to Library":"Game added to Library"):(movie?"Movie removed from Library":"Game removed from Library"));return result.saved;
 }catch{syncLibraryControls();toast("Unable to connect to the server. Please try again.");return false}
 finally{controls.forEach(control=>{if(control.isConnected)control.disabled=false})}
}
function getUserHistory(){return historyItems}
function normalizeHistoryItem(item){
 const loggedAt=typeof item?.logged_at==="string"?item.logged_at.replace(" ","T"):"",rating=item?.rating;
 if(!item||typeof item.id!=="string"||typeof item.title!=="string"||(item.type!=="movie"&&item.type!=="game")||!Number.isFinite(Number(item.release_year))||Number.isNaN(Date.parse(loggedAt))||(rating!==null&&(!Number.isInteger(Number(rating))||Number(rating)<1||Number(rating)>10)))throw new Error("Invalid history record");
 return {id:canonicalRatingMediaId(item.id),contentId:canonicalRatingMediaId(item.id),contentType:item.type,title:item.title,releaseYear:Number(item.release_year),userRating:rating===null?null:Number(rating),loggedAt};
}
async function loadHistory(force=false){
 const user=getActiveUser();if(!user)return;
 if(historyUserEmail!==user.email){historyUserEmail=user.email;historyItems=[];historyRequest=null}
 if(historyRequest){if(!force)return historyRequest;await historyRequest}
 historyRequest=(async()=>{try{
  const response=await fetch("api/history.php",{credentials:"same-origin"}),responseText=await response.text();
  if(response.status===401){clearAuthSession();location.hash="login";return}
  let result;try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
  if(!response.ok||result?.success!==true||!Array.isArray(result.items))throw new Error("Invalid server response");
  historyItems=result.items.map(normalizeHistoryItem);renderHistoryResults();
 }catch{toast("Unable to load your History. Showing the last confirmed results.")}finally{historyRequest=null}})();
 return historyRequest;
}
async function recordHistory(item){
 if(!getActiveUser())return false;const mediaId=canonicalRatingMediaId(item.id);
 try{
  const response=await fetch("api/history.php",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({media_id:mediaId})}),responseText=await response.text();
  if(response.status===401){clearAuthSession();location.hash="login";return false}
  let result;try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
  if(result?.success===false){toast(typeof result.message==="string"&&result.message.trim()?result.message:"Unable to log this title.");return false}
  if(!response.ok||result?.success!==true)throw new Error("Invalid server response");
  await loadHistory(true);toast(typeof result.message==="string"&&result.message.trim()?result.message:"Logged successfully");return true;
 }catch{toast("Unable to log this title. Please try again.");return false}
}
function getLists(){return listsCache}
function getUserLists(){return listsCache}
function normalizeList(list){if(!list||!Number.isInteger(Number(list.id))||typeof list.name!=="string"||typeof list.description!=="string"||!Number.isInteger(Number(list.item_count)))throw new Error("Invalid list record");const id=String(list.id);return {id,name:list.name,description:list.description,itemCount:Number(list.item_count),createdAt:list.created_at||null,updatedAt:list.updated_at||null,items:listItemsCache.get(id)||[]}}
function normalizeListItem(item){const media=getContentById(item?.type,canonicalRatingMediaId(item?.id));if(!item||typeof item.id!=="string"||(item.type!=="movie"&&item.type!=="game")||typeof item.title!=="string"||!Number.isFinite(Number(item.release_year))||!Number.isFinite(Number(item.rating)))throw new Error("Invalid list item");return {id:canonicalRatingMediaId(item.id),contentType:item.type,title:item.title,year:Number(item.release_year),genre:item.genre||media?.genre||"",rating:Number(item.rating),image:typeof item.image==="string"?item.image:"",tone:media?.tone||palettes[0],addedAt:item.added_at||null}}
async function loadLists(force=false){
 const user=getActiveUser();if(!user)return;
 if(listsUserEmail!==user.email){listsUserEmail=user.email;listsCache=[];listsRequest=null;listsLoaded=false;listItemsCache.clear();listItemsRequests.clear();mediaListsCache.clear();mediaListsRequests.clear()}
 if(listsRequest){if(!force)return listsRequest;await listsRequest}
 listsRequest=(async()=>{try{const response=await fetch("api/lists.php",{credentials:"same-origin"}),responseText=await response.text();if(response.status===401){clearAuthSession();location.hash="login";return}let result;try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}if(!response.ok||result?.success!==true||!Array.isArray(result.lists))throw new Error("Invalid server response");listsCache=result.lists.map(normalizeList);listsLoaded=true;if($("#listsResults")){renderListsPage();await Promise.all(listsCache.map(list=>loadListItems(list.id)));renderListsPage()}if($("#listItemsResults"))await loadSelectedListItems()}catch{toast("Unable to load your Lists. Showing the last confirmed results.")}finally{listsRequest=null}})();return listsRequest;
}
async function loadListItems(listId,force=false){
 const id=String(listId);if(listItemsRequests.has(id)){if(!force)return listItemsRequests.get(id);await listItemsRequests.get(id)}
 const request=(async()=>{try{const response=await fetch(`api/list_items.php?list_id=${encodeURIComponent(id)}`,{credentials:"same-origin"}),responseText=await response.text();if(response.status===401){clearAuthSession();location.hash="login";return null}let result;try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}if(!response.ok||result?.success!==true||String(result.list_id)!==id||!Array.isArray(result.items))throw new Error("Invalid server response");const items=result.items.map(normalizeListItem);listItemsCache.set(id,items);const list=listsCache.find(entry=>entry.id===id);if(list){list.items=items;list.itemCount=items.length}return items}catch{toast("Unable to load List items. Showing the last confirmed results.");return null}finally{listItemsRequests.delete(id)}})();listItemsRequests.set(id,request);return request;
}
async function loadSelectedListItems(){const list=getSelectedList();if(!list)return;await loadListItems(list.id);renderListItems()}
async function loadMediaLists(mediaId,force=false){const id=canonicalRatingMediaId(mediaId);if(mediaListsRequests.has(id)){if(!force)return mediaListsRequests.get(id);await mediaListsRequests.get(id)}const request=(async()=>{try{const response=await fetch(`api/list_items.php?media_id=${encodeURIComponent(id)}`,{credentials:"same-origin"}),responseText=await response.text();if(response.status===401){clearAuthSession();location.hash="login";return null}let result;try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}if(!response.ok||result?.success!==true||!Array.isArray(result.lists))throw new Error("Invalid server response");const lists=result.lists.map(list=>{if(!Number.isInteger(Number(list.id))||typeof list.name!=="string"||typeof list.contains_media!=="boolean")throw new Error("Invalid list record");return {id:String(list.id),name:list.name,description:list.description||"",containsMedia:list.contains_media}});mediaListsCache.set(id,lists);return lists}catch{toast("Unable to load your Lists. Please try again.");return null}finally{mediaListsRequests.delete(id)}})();mediaListsRequests.set(id,request);return request}
function getListType(list){
 const types=new Set(list.items.map(item=>item.contentType));
 return !types.size?"Empty":types.size>1?"Mixed":types.has("movie")?"Movies":"Games";
}
function getSelectedList(){const id=sessionStorage.getItem(SELECTED_LIST_KEY);return getUserLists().find(list=>list.id===id)||null}
function selectList(id){sessionStorage.setItem(SELECTED_LIST_KEY,id)}
function readStoredJson(storage,key){try{return JSON.parse(storage.getItem(key)||"null")}catch{return null}}
function getStoredUser(){const value=readStoredJson(localStorage,USER_KEY);return value&&typeof value==="object"&&typeof value.full_name==="string"&&typeof value.username==="string"&&typeof value.email==="string"?{...value,fullName:value.full_name}:null}
function getStoredSession(){const persistent=readStoredJson(localStorage,SESSION_KEY),temporary=readStoredJson(sessionStorage,SESSION_KEY);return persistent?.loggedIn?persistent:temporary?.loggedIn?temporary:null}
function syncAuthUI(){
 document.body.classList.toggle("logged-in",loggedIn);
 const user=getStoredUser(),name=user?.fullName||"Alex Morgan",username=user?.username||"alexm",avatar=initials(name);
 currentUser.username=username;currentUser.displayName=name;currentUser.initials=avatar;
 const navAvatar=$(".profile-trigger .navbar-avatar-circle"),navName=$(".profile-trigger>span");
 if(navAvatar)setAvatarIdentity(navAvatar,{...user,fullName:name,avatar:user&&Number(user.id)===confirmedAvatarUserId?confirmedUserAvatar:""});if(navName)navName.textContent=name;
 syncAvatarRemoveControl();
 syncPersonalDetailControls();
}
function restoreAuthSession(){
 const user=getStoredUser(),session=getStoredSession();
 loggedIn=Boolean(user&&session?.loggedIn&&session.email===user.email);
 if(!loggedIn){localStorage.removeItem(SESSION_KEY);sessionStorage.removeItem(SESSION_KEY)}
 else if(session.username!==user.username)updateSessionIdentity(user);
 syncAuthUI();
}
async function initializeAuth(){
 try{
  const response=await fetch("api/session.php",{credentials:"same-origin"}),responseText=await response.text();
  let result;
  try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
  if(!response.ok||!result||result.success!==true||typeof result.logged_in!=="boolean")throw new Error("Invalid server response");
  if(result.logged_in){
   const user=result.user;
   if(!user||user.id==null||typeof user.full_name!=="string"||typeof user.username!=="string"||typeof user.email!=="string")throw new Error("Invalid server response");
   const remember=Boolean(readStoredJson(localStorage,SESSION_KEY)?.loggedIn);
   localStorage.setItem(USER_KEY,JSON.stringify({id:user.id,full_name:user.full_name,username:user.username,email:user.email}));
   createAuthSession(getStoredUser(),remember);
  }else{
   localStorage.removeItem(USER_KEY);localStorage.removeItem(SESSION_KEY);sessionStorage.removeItem(SESSION_KEY);loggedIn=false;syncAuthUI();
  }
 }catch(error){
  console.warn("Unable to verify the server session; keeping the cached authentication state.",error);restoreAuthSession();
 }
}
async function initializeApp(){await Promise.all([initializeAuth(),loadMediaCatalog()]);authReady=true;render();if(loggedIn)loadProfile()}
function createAuthSession(user,remember=false){
 const session={loggedIn:true,email:user.email,username:user.username};
 localStorage.removeItem(SESSION_KEY);sessionStorage.removeItem(SESSION_KEY);
 (remember?localStorage:sessionStorage).setItem(SESSION_KEY,JSON.stringify(session));
 loggedIn=true;syncAuthUI();
}
function clearAuthSession(){localStorage.removeItem(USER_KEY);localStorage.removeItem(SESSION_KEY);sessionStorage.removeItem(USER_KEY);sessionStorage.removeItem(SESSION_KEY);sessionStorage.removeItem(SELECTED_USER_KEY);confirmedUserAvatar="";confirmedAvatarUserId=null;wishlistItems=[];wishlistRequest=null;wishlistUserEmail="";libraryItems=[];libraryRequest=null;libraryUserEmail="";likedMediaIds.clear();likedItems=[];likesRequest=null;likesUserEmail="";recentActivities=[];recentActivityRequest=null;recentActivityLoaded=false;recentActivityUserEmail="";listsCache=[];listsRequest=null;listsLoaded=false;listsUserEmail="";listItemsCache.clear();listItemsRequests.clear();mediaListsCache.clear();mediaListsRequests.clear();friendsCache=[];incomingFriendRequests=[];outgoingFriendRequests=[];discoverCache=[];friendRequests.clear();friendsUserEmail="";publicProfileRequest=null;publicProfileCache=null;publicProfileSelectedId=null;publicProfileUserEmail="";if(friendSearchTimer)clearTimeout(friendSearchTimer);loggedIn=false;syncAuthUI()}
function getActiveUser(){
 const user=getStoredUser();
 const localSession=readStoredJson(localStorage,SESSION_KEY),temporarySession=readStoredJson(sessionStorage,SESSION_KEY);
 const session=localSession?.loggedIn?localSession:temporarySession;
 return user&&session?.loggedIn&&session.email===user.email?user:null;
}
function setAvatarIdentity(element,user){
 if(!element||!user)return;const navbar=element.matches(".navbar-avatar-circle"),profile=element.matches(".profile-avatar-circle");if(!navbar&&!profile)return;element.replaceChildren();
 const showInitials=()=>{const fallback=document.createElement("span");fallback.className="avatar-initials";fallback.textContent=initials(user.fullName);element.replaceChildren(fallback)};
 if(user.avatar){const image=document.createElement("img"),size=navbar?34:94;image.className=navbar?"navbar-avatar-image":"profile-avatar-image";image.width=size;image.height=size;image.src=user.avatar;image.alt=`${user.fullName} profile`;image.onerror=showInitials;element.append(image)}
 else showInitials();
}
function syncAvatarRemoveControl(){const button=$(".remove-avatar"),user=getActiveUser(),hasAvatar=Boolean(user&&Number(user.id)===confirmedAvatarUserId&&confirmedUserAvatar);if(button){button.hidden=!hasAvatar;button.disabled=!hasAvatar}}
function hydrateProfileIdentity(profileUser=getActiveUser()){
 const header=$(".profile-header"),user=profileUser;if(!header||!user)return;
 const nameEl=$("[data-profile-name]",header),usernameEl=$("[data-profile-username]",header),bioEl=$("[data-profile-bio]",header),bioWrap=$("[data-profile-bio-wrap]",header),avatarEl=$("[data-profile-avatar]",header);
 if(!nameEl||!usernameEl||!bioEl||!avatarEl)return;
 nameEl.textContent=user.fullName;
 usernameEl.textContent=`@${user.username}`;
 const bio=String(user.bio||"").trim();
 bioEl.textContent=bio;if(bioWrap)bioWrap.hidden=!bio;
 setAvatarIdentity(avatarEl,user);
}
function loadProfile(){
 if(profileRequest)return profileRequest;
 profileRequest=(async()=>{
  try{
   const response=await fetch("api/profile.php",{credentials:"same-origin"}),responseText=await response.text();
   if(response.status===401){clearAuthSession();location.hash="login";return}
   let result;
   try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
   const user=result?.user;
   if(!response.ok||result.success!==true||!user||user.id==null||typeof user.full_name!=="string"||typeof user.username!=="string"||typeof user.email!=="string")throw new Error("Invalid server response");
   confirmedUserAvatar=typeof user.avatar==="string"?user.avatar:"";confirmedAvatarUserId=Number(user.id);
   const cachedUser={id:user.id,full_name:user.full_name,username:user.username,email:user.email};
   localStorage.setItem(USER_KEY,JSON.stringify(cachedUser));updateSessionIdentity(cachedUser);syncAuthUI();
   hydrateProfileIdentity({...user,fullName:user.full_name});
  }catch{
   toast("Unable to load your profile. Please try again.");
  }finally{
   profileRequest=null;
  }
 })();
 return profileRequest;
}
function renderProfileStats(){const values=[profileStats.films,profileStats.games,profileStats.friends,profileStats.reviews,profileStats.lists];$$('.profile-stats .profile-stat strong').forEach((element,index)=>element.textContent=String(values[index]))}
async function loadProfileStats(){
 const user=getActiveUser();if(!user)return;if(profileStatsUserEmail!==user.email){profileStatsUserEmail=user.email;profileStatsLoaded=false;profileStatsRequest=null;profileStats={films:128,games:64,friends:42,reviews:37,lists:9};renderProfileStats()}if(profileStatsLoaded){renderProfileStats();return}if(profileStatsRequest)return profileStatsRequest;
 profileStatsRequest=(async()=>{try{const response=await fetch("api/profile_stats.php",{credentials:"same-origin"}),responseText=await response.text();if(response.status===401){clearAuthSession();location.hash="login";return}let result;try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}const stats=result?.stats,keys=["films","games","friends","reviews","lists"];if(!response.ok||result?.success!==true||!stats||keys.some(key=>!Number.isInteger(Number(stats[key]))||Number(stats[key])<0))throw new Error("Invalid server response");profileStats=Object.fromEntries(keys.map(key=>[key,Number(stats[key])]));profileStatsLoaded=true;renderProfileStats()}catch{toast("Unable to load Profile statistics. Please try again.")}finally{profileStatsRequest=null}})();return profileStatsRequest;
}
function normalizeRecentActivity(activity){const date=typeof activity?.date==="string"?activity.date.replace(" ","T"):"",mediaId=canonicalRatingMediaId(activity?.media_id);if(!activity||(activity.type!=="review"&&activity.type!=="history")||(activity.media_type!=="movie"&&activity.media_type!=="game")||typeof activity.media_id!=="string"||typeof activity.title!=="string"||!Number.isFinite(Number(activity.release_year))||Number.isNaN(Date.parse(date)))throw new Error("Invalid activity record");return {type:activity.type,mediaId,mediaType:activity.media_type,title:activity.title,releaseYear:Number(activity.release_year),image:typeof activity.image==="string"?activity.image:"",date}}
function recentActivityDate(value){const elapsed=Math.max(0,Date.now()-new Date(value).getTime()),minutes=Math.floor(elapsed/60000);if(minutes<1)return "Just now";if(minutes<60)return `${minutes} minute${minutes===1?"":"s"} ago`;const hours=Math.floor(minutes/60);if(hours<24)return `${hours} hour${hours===1?"":"s"} ago`;const days=Math.floor(hours/24);return `${days} day${days===1?"":"s"} ago`}
function recentActivityRows(){return recentActivities.map(activity=>`<div class="activity"><span class="activity-icon">${activity.type==="review"?"★":"✓"}</span><div><p>${activity.type==="review"?"Reviewed":"Logged"} ${esc(activity.title)}</p><small>${recentActivityDate(activity.date)}</small></div></div>`).join("")}
function renderRecentActivity(){const profilePage=$(".profile-header")?.closest(".page"),heading=profilePage?$$('.section-head h2',profilePage).find(element=>element.textContent==="Recent Activity"):null,list=heading?.closest(".section")?.querySelector(".activity-list");if(list)list.innerHTML=recentActivityRows()}
async function loadRecentActivity(){const user=getActiveUser();if(!user)return;if(recentActivityUserEmail!==user.email){recentActivityUserEmail=user.email;recentActivityLoaded=false;recentActivityRequest=null;recentActivities=[]}if(recentActivityLoaded){renderRecentActivity();return}if(recentActivityRequest)return recentActivityRequest;recentActivityRequest=(async()=>{try{const response=await fetch("api/recent_activity.php",{credentials:"same-origin"}),responseText=await response.text();if(response.status===401){clearAuthSession();location.hash="login";return}let result;try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}if(!response.ok||result?.success!==true||!Array.isArray(result.activities))throw new Error("Invalid server response");recentActivities=result.activities.map(normalizeRecentActivity);recentActivityLoaded=true;renderRecentActivity()}catch{toast("Unable to load Recent Activity. Please try again.")}finally{recentActivityRequest=null}})();return recentActivityRequest}
function hydrateProfileEditor(){
 const editor=$("#profile"),user=getActiveUser();if(!editor||!user)return;
 $("#profileBio").value=user.bio||"";
 setAvatarIdentity($("[data-settings-avatar]",editor),user);
}
function bindAvatarUpload(){
 const button=$("#profile .change-avatar");if(!button)return;
 const input=document.createElement("input");input.type="file";input.accept="image/jpeg,image/png,image/webp";
 button.onclick=()=>{input.value="";input.click()};
 input.onchange=async()=>{
  const file=input.files?.[0];if(!file)return;
  if(!["image/jpeg","image/png","image/webp"].includes(file.type)){toast("Only JPG, PNG, and WEBP images are allowed");return}
  if(file.size>2*1024*1024){toast("Image must be smaller than 2 MB");return}
  const formData=new FormData();formData.append("avatar",file);button.disabled=true;
  try{
   const response=await fetch("api/upload_avatar.php",{method:"POST",credentials:"same-origin",body:formData}),responseText=await response.text();
   if(response.status===401){clearAuthSession();location.hash="login";return}
   let result;
   try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
   if(result?.success===false){toast(typeof result.message==="string"&&result.message.trim()?result.message:"Unable to upload your profile image.");return}
   if(!response.ok||result?.success!==true||typeof result.avatar!=="string"||!result.avatar.trim())throw new Error("Invalid server response");
   const user=getActiveUser();if(user){confirmedUserAvatar=result.avatar;confirmedAvatarUserId=Number(user.id);const avatarUser={...user,avatar:result.avatar};setAvatarIdentity($("[data-settings-avatar]"),avatarUser);setAvatarIdentity($("[data-profile-avatar]"),avatarUser);syncAuthUI()}
   toast(typeof result.message==="string"&&result.message.trim()?result.message:"Profile image updated successfully");
  }catch{
   toast("Unable to connect to the server. Please try again.");
  }finally{
   if(button.isConnected)button.disabled=false;
  }
 };
}
function openRemoveAvatarModal(){if(!confirmedUserAvatar)return;modalReturnFocus=document.activeElement;app.insertAdjacentHTML("beforeend",`<div class="modal open" id="removeAvatarModal" role="dialog" aria-modal="true" aria-labelledby="remove-avatar-title"><div class="modal-card"><span class="modal-icon" aria-hidden="true">×</span><h2 id="remove-avatar-title">Remove your profile image?</h2><p>Your initials will be shown instead.</p><div class="modal-actions"><button class="btn ghost cancel-remove-avatar" type="button">Cancel</button><button class="btn danger confirm-remove-avatar" type="button">Remove Image</button></div></div></div>`);$(".cancel-remove-avatar").onclick=closeRemoveAvatarModal;$(".confirm-remove-avatar").onclick=removeAvatar;$(".cancel-remove-avatar").focus()}
function closeRemoveAvatarModal(){$("#removeAvatarModal")?.remove();modalReturnFocus?.focus();modalReturnFocus=null}
async function removeAvatar(){const button=$(".confirm-remove-avatar");if(button)button.disabled=true;try{const response=await fetch("api/remove_avatar.php",{method:"POST",credentials:"same-origin"}),responseText=await response.text();if(response.status===401){clearAuthSession();closeRemoveAvatarModal();location.hash="login";return}let result;try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}if(result?.success===false){toast(typeof result.message==="string"&&result.message.trim()?result.message:"Unable to remove your profile image.");return}if(!response.ok||result?.success!==true||result.avatar!==null)throw new Error("Invalid server response");const user=getActiveUser();confirmedUserAvatar="";confirmedAvatarUserId=user?Number(user.id):null;closeRemoveAvatarModal();if(user){const avatarUser={...user,avatar:""};setAvatarIdentity($("[data-settings-avatar]"),avatarUser);setAvatarIdentity($("[data-profile-avatar]"),avatarUser)}syncAuthUI();toast(typeof result.message==="string"&&result.message.trim()?result.message:"Profile image removed successfully")}catch{toast("Unable to connect to the server. Please try again.")}finally{if(button?.isConnected)button.disabled=false}}
function updateSessionIdentity(user){
 [localStorage,sessionStorage].forEach(storage=>{const session=readStoredJson(storage,SESSION_KEY);if(session?.loggedIn)storage.setItem(SESSION_KEY,JSON.stringify({...session,email:user.email,username:user.username}))});
}
async function saveProfileIdentity(){
 if(!getActiveUser())return;
 const bio=$("#profileBio").value.trim(),saveButton=$("#saveProfileIdentity");saveButton.disabled=true;
 try{
  const response=await fetch("api/update_profile.php",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({bio})}),responseText=await response.text();
  if(response.status===401){clearAuthSession();location.hash="login";return}
  let result;
  try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
  if(result?.success===false){toast(typeof result.message==="string"&&result.message.trim()?result.message:"Unable to update your profile.");return}
  if(!response.ok||result?.success!==true||typeof result.bio!=="string")throw new Error("Invalid server response");
  $("#profileBio").value=result.bio;toast(typeof result.message==="string"&&result.message.trim()?result.message:"Profile updated successfully");
 }catch{
  toast("Unable to connect to the server. Please try again.");
 }finally{
  if(saveButton.isConnected)saveButton.disabled=false;
 }
}
function applyFavoriteGenres(genres){
 const selected=new Set(genres);$$("#profile .choice-group .choice").forEach(button=>button.classList.toggle("active",selected.has(button.textContent.trim())));
}
function loadFavoriteGenres(){
 if(favoriteGenresRequest)return favoriteGenresRequest;
 favoriteGenresRequest=(async()=>{
  try{
   const response=await fetch("api/favorite_genres.php",{credentials:"same-origin"}),responseText=await response.text();
   if(response.status===401){clearAuthSession();location.hash="login";return}
   let result;
   try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
   if(!response.ok||result?.success!==true||!Array.isArray(result.genres)||result.genres.some(genre=>typeof genre!=="string"))throw new Error("Invalid server response");
   savedFavoriteGenres=[...result.genres];applyFavoriteGenres(savedFavoriteGenres);
  }catch{
   toast("Unable to load favorite genres. Please try again.");
  }finally{
   favoriteGenresRequest=null;
  }
 })();
 return favoriteGenresRequest;
}
async function saveFavoriteGenres(){
 const genres=$$("#profile .choice-group .choice.active").map(button=>button.textContent.trim()),saveButton=$("#saveProfileIdentity");if(!saveButton)return;
 saveButton.disabled=true;
 try{
  const response=await fetch("api/favorite_genres.php",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({genres})}),responseText=await response.text();
  if(response.status===401){clearAuthSession();location.hash="login";return}
  let result;
  try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
  if(result?.success===false){applyFavoriteGenres(savedFavoriteGenres);toast(typeof result.message==="string"&&result.message.trim()?result.message:"Unable to update favorite genres.");return}
  if(!response.ok||result?.success!==true||!Array.isArray(result.genres)||result.genres.some(genre=>typeof genre!=="string"))throw new Error("Invalid server response");
  savedFavoriteGenres=[...result.genres];applyFavoriteGenres(savedFavoriteGenres);toast(typeof result.message==="string"&&result.message.trim()?result.message:"Favorite genres updated successfully");
 }catch{
  applyFavoriteGenres(savedFavoriteGenres);toast("Unable to connect to the server. Please try again.");
 }finally{
  if(saveButton.isConnected)saveButton.disabled=false;
 }
}
async function saveProfileSettings(){await saveProfileIdentity();if(loggedIn)await saveFavoriteGenres()}
const privacyControls=[
 {key:"profile_visibility",values:["public","friends","private"]},
 {key:"list_visibility",values:["public","friends","private"]},
 {key:"friend_request_permission",values:["everyone","friends_of_friends","none"]}
];
function validPrivacySettings(privacy){return privacy&&["public","friends","private"].includes(privacy.profile_visibility)&&["public","friends","private"].includes(privacy.list_visibility)&&["everyone","friends_of_friends","none"].includes(privacy.friend_request_permission)}
function applyPrivacySettings(privacy){
 if(!validPrivacySettings(privacy))return;
 $$("#privacy .privacy-row").forEach((row,rowIndex)=>{$$(".choice",row).forEach((button,index)=>button.classList.toggle("active",privacyControls[rowIndex]?.values[index]===privacy[privacyControls[rowIndex]?.key]))});
}
async function savePrivacySettings(privacy){
 if(privacyRequest||!validPrivacySettings(privacy))return;
 const buttons=$$("#privacy .choice");buttons.forEach(button=>button.disabled=true);
 privacyRequest=(async()=>{
  try{
   const response=await fetch("api/update_privacy.php",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(privacy)}),responseText=await response.text();
   if(response.status===401){clearAuthSession();location.hash="login";return}
   let result;
   try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
   if(result?.success===false){if(savedPrivacySettings)applyPrivacySettings(savedPrivacySettings);toast(typeof result.message==="string"&&result.message.trim()?result.message:"Unable to update privacy settings.");return}
   if(!response.ok||result?.success!==true||!validPrivacySettings(result.privacy))throw new Error("Invalid server response");
   savedPrivacySettings={...result.privacy};applyPrivacySettings(savedPrivacySettings);toast(typeof result.message==="string"&&result.message.trim()?result.message:"Privacy settings updated successfully");
  }catch{
   if(savedPrivacySettings)applyPrivacySettings(savedPrivacySettings);toast("Unable to connect to the server. Please try again.");
  }finally{
   privacyRequest=null;buttons.forEach(button=>{if(button.isConnected)button.disabled=false});
  }
 })();
 return privacyRequest;
}
function bindPrivacyControls(){
 $$("#privacy .privacy-row").forEach((row,rowIndex)=>{$$(".choice",row).forEach((button,index)=>button.onclick=()=>{const control=privacyControls[rowIndex];if(!control)return;const privacy=savedPrivacySettings?{...savedPrivacySettings}:{profile_visibility:"public",list_visibility:"public",friend_request_permission:"everyone"};privacy[control.key]=control.values[index];applyPrivacySettings(privacy);savePrivacySettings(privacy)})});
}
function hydrateAccountSettings(){
 const form=$("#accountIdentityForm"),user=getActiveUser();if(!form||!user)return;
 $("#accountFullName").value=user.fullName;$("#accountUsername").value=user.username;$("#accountEmail").value=user.email;
}
function loadAccountSettings(){
 if(accountSettingsRequest)return accountSettingsRequest;
 accountSettingsRequest=(async()=>{
  try{
   const response=await fetch("api/profile.php",{credentials:"same-origin"}),responseText=await response.text();
   if(response.status===401){clearAuthSession();location.hash="login";return}
   let result;
   try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
   const user=result?.user;
   if(!response.ok||result.success!==true||!user||user.id==null||typeof user.full_name!=="string"||typeof user.username!=="string"||typeof user.email!=="string")throw new Error("Invalid server response");
   const cachedUser={id:user.id,full_name:user.full_name,username:user.username,email:user.email};
   localStorage.setItem(USER_KEY,JSON.stringify(cachedUser));updateSessionIdentity(cachedUser);syncAuthUI();hydrateAccountSettings();
   const bioField=$("#profileBio");if(bioField)bioField.value=typeof user.bio==="string"?user.bio:"";
   confirmedUserAvatar=typeof user.avatar==="string"?user.avatar:"";confirmedAvatarUserId=Number(user.id);const avatarUser={...cachedUser,fullName:user.full_name,avatar:confirmedUserAvatar};setAvatarIdentity($("[data-settings-avatar]"),avatarUser);syncAuthUI();
   const privacy={profile_visibility:user.profile_visibility,list_visibility:user.list_visibility,friend_request_permission:user.friend_request_permission};if(!validPrivacySettings(privacy))throw new Error("Invalid privacy settings");savedPrivacySettings=privacy;applyPrivacySettings(savedPrivacySettings);
  }catch{
   toast("Unable to load your account settings. Please try again.");
  }finally{
   accountSettingsRequest=null;
  }
 })();
 return accountSettingsRequest;
}
function clearAccountErrors(form){$$(".field-error",form).forEach(error=>error.textContent="");$$(".account-field",form).forEach(field=>field.classList.remove("invalid"))}
function setAccountError(form,id,message){const field=$(`[data-account-field="${id}"]`,form);if(!field)return;field.classList.add("invalid");$(".field-error",field).textContent=message}
function migrateUserEmail(oldEmail,newEmail,updatedUser){
 const matches=value=>typeof value==="string"&&value.toLowerCase()===oldEmail.toLowerCase();
 const reviews=getReviews().map(review=>matches(review.userId)?{...review,userId:newEmail,username:updatedUser.username,userInitials:initials(updatedUser.fullName)}:review);saveReviews(reviews);
}
async function saveAccountIdentity(event){
 event.preventDefault();
 const form=event.currentTarget,user=getActiveUser();if(!user)return;
 clearAccountErrors(form);
 const fullName=$("#accountFullName").value.trim(),username=$("#accountUsername").value.trim(),email=$("#accountEmail").value.trim().toLowerCase();
 let invalid=false;
 if(!fullName){setAccountError(form,"accountFullName","Full name is required.");invalid=true}
 if(!username){setAccountError(form,"accountUsername","Username is required.");invalid=true}
 else if(username.length<3){setAccountError(form,"accountUsername","Username must contain at least 3 characters.");invalid=true}
 if(!email){setAccountError(form,"accountEmail","Email is required.");invalid=true}
 else if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){setAccountError(form,"accountEmail","Enter a valid email address.");invalid=true}
 if(invalid){$(".account-field.invalid input",form)?.focus();return}
 const submitButton=$("button[type=submit]",form);submitButton.disabled=true;
 try{
  const response=await fetch("api/update_account.php",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({full_name:fullName,username,email})}),responseText=await response.text();
  if(response.status===401){clearAuthSession();location.hash="login";return}
  let result;
  try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
  if(result?.success===false){toast(typeof result.message==="string"&&result.message.trim()?result.message:"Unable to update your account.");return}
  const backendUser=result?.user;
  if(!response.ok||result?.success!==true||!backendUser||backendUser.id==null||typeof backendUser.full_name!=="string"||typeof backendUser.username!=="string"||typeof backendUser.email!=="string")throw new Error("Invalid server response");
  const oldEmail=user.email,updated={id:backendUser.id,full_name:backendUser.full_name,username:backendUser.username,email:backendUser.email},frontendUser={...updated,fullName:updated.full_name};
  if(oldEmail.toLowerCase()!==updated.email.toLowerCase())migrateUserEmail(oldEmail,updated.email,frontendUser);
  else if(user.username!==updated.username||user.fullName!==frontendUser.fullName){
   const reviews=getReviews().map(review=>isOwnReview(review,user)?{...review,username:updated.username,userInitials:initials(frontendUser.fullName)}:review);saveReviews(reviews);
  }
  localStorage.setItem(USER_KEY,JSON.stringify(updated));updateSessionIdentity(updated);syncAuthUI();hydrateAccountSettings();toast(typeof result.message==="string"&&result.message.trim()?result.message:"Account updated successfully");
 }catch{
  toast("Unable to connect to the server. Please try again.");
 }finally{
  if(form.isConnected)submitButton.disabled=false;
 }
}
async function changeAccountPassword(event){
 event.preventDefault();
 const form=event.currentTarget,user=getActiveUser();if(!user)return;
 clearAccountErrors(form);
 const current=$("#currentPassword").value,newPassword=$("#newPassword").value,confirmation=$("#confirmNewPassword").value;
 let invalid=false;
 if(!current){setAccountError(form,"currentPassword","Current password is required.");invalid=true}
 if(!newPassword){setAccountError(form,"newPassword","New password is required.");invalid=true}
 else if(newPassword.length<6){setAccountError(form,"newPassword","New password must contain at least 6 characters.");invalid=true}
 else if(newPassword===current){setAccountError(form,"newPassword","New password must be different from the current password.");invalid=true}
 if(!confirmation){setAccountError(form,"confirmNewPassword","Please confirm the new password.");invalid=true}
 else if(newPassword!==confirmation){setAccountError(form,"confirmNewPassword","New passwords do not match.");invalid=true}
 if(invalid){$(".account-field.invalid input",form)?.focus();return}
 const submitButton=$("button[type=submit]",form);submitButton.disabled=true;
 try{
  const response=await fetch("api/change_password.php",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({current_password:current,new_password:newPassword})}),responseText=await response.text();
  if(response.status===401){clearAuthSession();location.hash="login";return}
  let result;
  try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
  if(result?.success===false){toast(typeof result.message==="string"&&result.message.trim()?result.message:"Unable to change your password.");return}
  if(!response.ok||result?.success!==true)throw new Error("Invalid server response");
  form.reset();toast(typeof result.message==="string"&&result.message.trim()?result.message:"Password changed successfully");
 }catch{
  toast("Unable to connect to the server. Please try again.");
 }finally{
  if(form.isConnected)submitButton.disabled=false;
 }
}
function esc(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function reviewDate(value){return new Intl.DateTimeFormat("en-US",{month:"short",day:"numeric",year:"numeric"}).format(new Date(value))}
function initials(name){return name.split(/\s+/).map(x=>x[0]).join("").slice(0,2).toUpperCase()}
function sortedReviews(items,sort=reviewSort){return [...items].sort((a,b)=>sort==="highest"?b.rating-a.rating||new Date(b.createdAt)-new Date(a.createdAt):sort==="lowest"?a.rating-b.rating||new Date(b.createdAt)-new Date(a.createdAt):new Date(b.createdAt)-new Date(a.createdAt))}
function isOwnReview(review,user=getActiveUser()){return Boolean(user&&(review.isMine||review.username===user.username))}
function reviewCard(review,profile=false){
 const avatar=review.userImage?`<img src="${esc(review.userImage)}" alt="${esc(review.fullName||review.username)} profile">`:esc(review.userInitials||initials(review.fullName||review.username));
 const year=Number(review.contentYear)||contentRecord(review.contentTitle,review.contentType).year;
 const rating=Number(review.rating)>=1?`<span class="rating">★ ${Number(review.rating)}/10</span>`:"",reviewer=review.fullName?`${review.fullName} (@${review.username})`:review.username,userId=Number(review.userId),hasUserId=Number.isInteger(userId)&&userId>0;
 const detailAvatar=hasUserId?`<button class="avatar review-avatar review-author-avatar" type="button" data-review-user-id="${userId}" aria-label="View ${esc(review.fullName||review.username)}'s profile">${avatar}</button>`:`<span class="avatar review-avatar">${avatar}</span>`,detailReviewer=hasUserId?`<a class="review-author-link" href="#user-profile" data-review-user-id="${userId}">${esc(reviewer)}</a>`:`<strong>${esc(reviewer)}</strong>`;
 return `<article class="${profile?"review-card":"user-review-card"}" data-review-id="${esc(review.id)}">${profile?`<div class="review-cover" aria-hidden="true">${esc(review.contentTitle.split(" ").slice(0,2).join(" "))}</div>`:detailAvatar}<div class="review-content">${profile?`<div class="profile-review-meta"><span class="badge ${review.contentType}">${review.contentType==="movie"?"Movie":"Game"}</span><span>${year}</span></div><h3>${esc(review.contentTitle)}</h3>${rating}`:`<div class="review-card-head">${detailReviewer}${rating}</div>`}<p>${esc(review.text)}</p><small>Reviewed on ${reviewDate(review.updatedAt||review.createdAt)}${review.updatedAt?" · Edited":""}</small></div>${profile?`<div class="review-actions"><button class="icon-action edit-review" type="button" data-review-id="${esc(review.id)}">Edit</button><button class="icon-action delete delete-review" type="button" data-review-id="${esc(review.id)}">Delete</button><button class="btn small view-review-content" type="button" data-review-id="${esc(review.id)}">View Details</button></div>`:""}</article>`;
}
function reviewModal(review=null){const editing=!!review,section=$("#reviewsSection"),mediaId=review?.contentId||section?.dataset.contentId||"";return `<div class="review-modal" id="reviewModal" role="dialog" aria-modal="true" aria-labelledby="reviewModalTitle" data-edit-id="${editing?esc(review.id):""}" data-media-id="${esc(mediaId)}"><form class="review-modal-card" id="reviewForm"><button class="review-modal-close" type="button" aria-label="Close review dialog">×</button><h2 id="reviewModalTitle">${editing?"Edit Review":"Write a Review"}</h2><p class="review-content-title">${esc(editing?review.contentTitle:section?.dataset.title||"")}</p><label for="reviewText">Your review</label><textarea id="reviewText" maxlength="1000" rows="7" placeholder="Share your thoughts..." required>${editing?esc(review.text):""}</textarea><div class="review-form-meta"><span class="form-error" role="alert"></span><span id="reviewCount">${editing?review.text.length:0}/1000</span></div><div class="modal-actions"><button class="btn ghost cancel-review" type="button">Cancel</button><button class="btn ghost log-review-media" type="button">Log</button><button class="btn" type="submit">Save Review</button></div></form></div>`}

function card(title,i,type="movie",grid=false){
  const item=contentRecord(title,type),year=item.year,genre=typeof item.genre==="string"&&item.genre.trim()?item.genre:"Unknown",communityRating=Number(item.rating),rating=Number.isFinite(communityRating)?communityRating.toFixed(1):"—",saved=isWishlisted(item.id),liked=isContentLiked(item),poster=posterVisual(item),generated=generatedPoster(item);
  return `<article class="media-card" data-type="${type}" data-content-id="${item.id}" data-content-title="${esc(item.title)}">
    <div class="cover ${poster.className}${generated?" has-generated-poster":""}" style="${poster.style}" data-art="${title.split(" ").slice(0,2).join(" ")}">${generated||posterCopy(item)}
      <button class="heart wishlist-card-toggle ${saved?"active":""}" aria-label="${saved?"Remove from Wishlist":"Add to Wishlist"}" aria-pressed="${saved}">${saved?"♥":"♡"}</button>
      <div class="card-overlay"><div class="overlay-title">${title}<small>${year}</small></div>
        ${grid?`<div class="quick-actions"><button type="button" data-detail="${type}" title="View details" aria-label="View ${esc(title)} details">◉</button><button class="card-like ${liked?"active":""}" type="button" title="Like" aria-label="Like ${esc(title)}" aria-pressed="${liked}">${liked?"♥":"♡"}</button><button class="more-btn" type="button" title="More" aria-label="More actions for ${esc(title)}">•••</button></div>`:`<button class="view-details" type="button" data-detail="${type}">View Details</button>`}
      </div>
      <div class="action-menu"><button class="card-rate-action" type="button">Rate</button><button class="card-review-action" type="button">Review or Log</button><button class="wishlist-menu-action" type="button">${saved?(type==="movie"?"Remove from Watchlist":"Remove from Wishlist"):(type==="movie"?"Add to Watchlist":"Add to Wishlist")}</button><button class="card-add-lists-action" type="button">Add to Lists</button><button class="card-show-lists-action" type="button">Show in Lists</button></div>
    </div>
    <div class="card-info"><h3>${title}</h3><div class="card-meta"><span>${year}</span><span>•</span><span>${esc(genre)}</span><span class="rating">★ ${rating}</span></div></div>
  </article>`;
}
const cards=(type,count=8,grid=false)=>getCatalogItems(type).slice(0,count).map((item,i)=>card(item.title,i,type,grid)).join("");
function section(title,type="movie",count=8,extra=""){return `<section class="section"><div class="section-head"><h2>${title}</h2><div>${extra}<a class="text-link" href="#${type==="movie"?"movies":"games"}">View All →</a></div></div><div class="card-row">${cards(type,count)}</div></section>`}
function similarSection(item){
 const source=getCatalogItems(item.contentType),start=Math.max(0,source.findIndex(candidate=>candidate.id===item.id));
 const related=Array.from({length:Math.min(7,source.length-1)},(_,offset)=>{const index=(start+offset+1)%source.length;return card(source[index].title,index,item.contentType)});
 return `<section class="section"><div class="section-head"><h2>Similar ${item.contentType==="movie"?"Movies":"Games"}</h2><div><a class="text-link" href="#${item.contentType==="movie"?"movies":"games"}">View All →</a></div></div><div class="card-row">${related.join("")}</div></section>`;
}

function home(){
 return `<div class="container"><section class="hero"><div class="hero-copy"><span class="eyebrow">Your Entertainment Hub</span><h1>Find Your Next<br><span>Movie or Game</span></h1><p>Discover stories and worlds you’ll love. Explore curated movies and games by genre, rating, and release year—then save every favorite.</p><div class="hero-actions"><a class="btn" href="#movies">Find a Movie →</a><a class="btn ghost" href="#games">Find a Game →</a></div></div></section>
 <section class="stats">${[["50+","Movies"],["30+","Games"],["12+","Genres"],["6.5/10","Average Rating"],["100+","Recommendations"]].map(([n,l])=>`<div class="stat"><strong><i>✦</i> ${n}</strong><span>${l}</span></div>`).join("")}</section>
 ${section("New Releases","movie",8)}${section("Trending Movies","movie",8)}${section("Popular Games","game",8)}
 <section class="section"><div class="section-head"><h2>Top Rated Movies & Games</h2><div class="switch"><button class="${topMode==="movies"?"active":""}" data-top="movies">Movies</button><button class="${topMode==="games"?"active":""}" data-top="games">Games</button></div></div><div class="card-row" id="topCards">${cards(topMode==="movies"?"movie":"game",8)}</div></section></div>`;
}
function catalog(type){
 const movie=type==="movie",items=getCatalogItems(type),state=catalogState[type];
 const genres=[...new Set(items.flatMap(item=>item.genre.split(" · ")))].sort(),years=[...new Set(items.map(item=>item.year))].sort((a,b)=>b-a);
 const extras=movie?[...new Set(items.map(item=>item.language))].sort():[...new Set(items.flatMap(item=>item.platforms))].sort();
 const option=(value,label)=>`<option value="${esc(value)}">${esc(label)}</option>`;
 return `<div class="page container catalog-page" data-catalog-type="${type}"><header class="page-head"><div><h1>${movie?"Movies":"Games"}</h1><p>Explore standout ${movie?"films":"games"} from every genre and era.</p></div></header>
 <div class="filters catalog-filters"><label><span>Search</span><input class="input catalog-search" type="search" placeholder="Search ${movie?"movies":"games"}" value="${esc(state.search)}"></label><label><span>Genre</span><select class="select catalog-genre">${option("all","All Genres")}${genres.map(value=>option(value,value)).join("")}</select></label><label><span>Rating</span><select class="select catalog-rating">${[["0","Any Rating"],["6","6+"],["7","7+"],["8","8+"],["9","9+"]].map(([value,label])=>option(value,label)).join("")}</select></label><label><span>Year</span><select class="select catalog-year">${option("all","All Years")}${years.map(value=>option(String(value),String(value))).join("")}</select></label><label><span>${movie?"Language":"Platform"}</span><select class="select catalog-extra">${option("all",movie?"All Languages":"All Platforms")}${extras.map(value=>option(value,value)).join("")}</select></label><label><span>${movie?"Runtime":"Game Mode"}</span><select class="select catalog-secondary">${movie?`${option("all","Any Runtime")}${option("under90","Under 90 minutes")}${option("90to120","90–120 minutes")}${option("over120","Over 120 minutes")}`:`${option("all","All Modes")}${["Single Player","Multiplayer","Co-op"].map(value=>option(value,value)).join("")}`}</select></label><label><span>Sort By</span><select class="select catalog-sort">${[["default","Default"],["rating-desc","Highest Rated"],["rating-asc","Lowest Rated"],["year-desc","Newest"],["year-asc","Oldest"],["title-asc","Title A–Z"],["title-desc","Title Z–A"]].map(([value,label])=>option(value,label)).join("")}</select></label><button class="btn catalog-apply" type="button">Apply Filters</button><button class="btn ghost catalog-reset" type="button">Reset</button></div>
 <div id="catalogResults"></div></div>`;
}
function getCatalogItems(type){return mediaCatalog.filter(item=>item.contentType===type)}
function filteredCatalogItems(type){
 const state=catalogState[type],movie=type==="movie",query=state.search.trim().toLowerCase();
 let items=getCatalogItems(type).filter(item=>{
  const genreMatch=state.genre==="all"||String(item.genre||"").split(" · ").includes(state.genre);
  const ratingMatch=Number(item.rating)>=Number(state.rating||0),yearMatch=state.year==="all"||item.year===Number(state.year);
  const extraMatch=state.extra==="all"||(movie?item.language===state.extra:(item.platforms||[]).includes(state.extra));
  const secondaryMatch=state.secondary==="all"||(movie?(state.secondary==="under90"?item.runtime<90:state.secondary==="90to120"?item.runtime>=90&&item.runtime<=120:item.runtime>120):item.mode===state.secondary);
  return (!query||item.title.toLowerCase().includes(query))&&genreMatch&&ratingMatch&&yearMatch&&extraMatch&&secondaryMatch;
 });
 const sorters={
  "rating-desc":(a,b)=>b.rating-a.rating,"rating-asc":(a,b)=>a.rating-b.rating,
  "year-desc":(a,b)=>b.year-a.year,"year-asc":(a,b)=>a.year-b.year,
  "title-asc":(a,b)=>a.title.localeCompare(b.title),"title-desc":(a,b)=>b.title.localeCompare(a.title)
 };
 return sorters[state.sort]?[...items].sort(sorters[state.sort]):items;
}
function renderCatalogResults(){
 const page=$(".catalog-page"),target=$("#catalogResults");if(!page||!target)return;
 const type=page.dataset.catalogType,state=catalogState[type],items=filteredCatalogItems(type),visible=items.slice(0,state.visible),label=type==="movie"?"movies":"games";
 target.innerHTML=items.length?`<p class="catalog-count">${items.length} ${label} found</p><div class="grid">${visible.map(item=>card(item.title,getCatalogItems(type).findIndex(candidate=>candidate.id===item.id),type,true)).join("")}</div><div class="load-wrap"><button class="btn ghost catalog-load-more" type="button" ${state.visible>=items.length?"hidden":""}>Load More</button></div>`:`<div class="catalog-empty"><h2>No ${label} match your filters.</h2><p>Try changing or clearing the current filters.</p><div><button class="btn reset-catalog-empty" type="button">Reset Filters</button><button class="btn ghost explore-all-catalog" type="button">Explore All ${type==="movie"?"Movies":"Games"}</button></div></div>`;
 bindMediaCardActions(target);syncWishlistControls();
 const more=$(".catalog-load-more",target);if(more)more.onclick=()=>{state.visible+=8;renderCatalogResults()};
 $$(".reset-catalog-empty,.explore-all-catalog",target).forEach(button=>button.onclick=()=>resetCatalog(type));
}
function applyCatalogFilters(type){
 const page=$(".catalog-page"),state=catalogState[type];if(!page)return;
 state.search=$(".catalog-search",page).value.trim();state.genre=$(".catalog-genre",page).value;state.rating=$(".catalog-rating",page).value;state.year=$(".catalog-year",page).value;state.extra=$(".catalog-extra",page).value;state.secondary=$(".catalog-secondary",page).value;state.sort=$(".catalog-sort",page).value;state.visible=8;
 renderCatalogResults();
}
function resetCatalog(type){
 Object.assign(catalogState[type],{search:"",genre:"all",rating:"0",year:"all",extra:"all",secondary:"all",sort:"default",visible:8});
 const page=$(".catalog-page");if(page&&page.dataset.catalogType===type){$(".catalog-search",page).value="";$$("select",page).forEach(select=>select.selectedIndex=0);renderCatalogResults()}
}
function bindCatalogControls(){
 const page=$(".catalog-page");if(!page)return;
 const type=page.dataset.catalogType,state=catalogState[type];
 $(".catalog-genre",page).value=state.genre;$(".catalog-rating",page).value=state.rating;$(".catalog-year",page).value=state.year;$(".catalog-extra",page).value=state.extra;$(".catalog-secondary",page).value=state.secondary;$(".catalog-sort",page).value=state.sort;
 $(".catalog-search",page).oninput=event=>{state.search=event.target.value;state.visible=8;renderCatalogResults()};
 $(".catalog-apply",page).onclick=()=>applyCatalogFilters(type);$(".catalog-reset",page).onclick=()=>resetCatalog(type);
 renderCatalogResults();
}
function contentNotFound(type){return `<div class="page container"><div class="profile-empty"><h1>Content not found</h1><p>The selected ${type} could not be found.</p><a class="btn" href="#${type==="movie"?"movies":"games"}">Return to ${type==="movie"?"Movies":"Games"}</a></div></div>`}
function detail(type,id){
 const movie=type==="movie",item=getContentById(type,id);if(!item)return contentNotFound(type);
 selectDetailContent(item);
 const title=item.title,contentId=item.id===`${type}-1`?(movie?"midnight-signal":"astral-forge"):item.id,saved=isWishlisted(item.id),completed=isInLibrary(item.id);
 const detailTone=/^#[0-9a-f]{6}$/i.test(item.tone||"")?item.tone:(movie?"#74551a":"#234f68"),poster=posterVisual(item),generated=generatedPoster(item,"poster");
 return `<section class="detail-hero" style="--detail-tone:${detailTone}"><div class="container detail-layout"><div class="detail-poster ${poster.className}${generated?" has-generated-poster generated-detail-poster":""}" style="${poster.style}">${generated||posterCopy(item)}</div><div class="detail-copy"><span class="eyebrow">${movie?"Featured Film":"Featured Game"}</span><h1>${esc(title)}</h1><div class="meta-line"><span>${item.year}</span><span>•</span><span>${esc(item.genre)}</span><span>•</span><span>${esc(item.format)}</span></div><div class="score-big"><strong>${item.rating}/10</strong><span>★ Community rating</span></div><p>${esc(item.description)}</p><p><b>${item.creatorLabel}:</b> ${esc(item.creator)}</p></div>
 <aside class="action-card details-actions-card" data-content-id="${item.id}" data-content-type="${type}" data-content-title="${esc(title)}"><div class="quick-actions"><button class="quick-action played-btn ${completed?"active":""}" type="button" aria-pressed="${completed}"><span class="action-icon" aria-hidden="true">${completed?"✓":movie?"▷":"○"}</span><span>${movie?(completed?"Watched":"Watch"):"Played"}</span></button><button class="quick-action like-btn" type="button" aria-pressed="false"><span class="action-icon" aria-hidden="true">♥</span><span>Like</span></button><button class="quick-action wishlist-btn ${saved?"active":""}" type="button" aria-pressed="${saved}"><span class="action-icon" aria-hidden="true">${saved?"✓":"＋"}</span><span>${saved?(movie?"In Watchlist":"In Wishlist"):(movie?"Watchlist":"Wishlist")}</span></button></div><div class="rating-section"><p class="rating-label">Your Rating</p><div class="rating-grid" role="radiogroup" aria-label="Your rating from 1 to 10">${Array.from({length:10},(_,i)=>`<button type="button" data-detail-rating="${i+1}" role="radio" aria-checked="false">${i+1}</button>`).join("")}</div></div><div class="details-action-buttons"><button class="action-write-review" type="button"><span aria-hidden="true">✎</span> Review or Log</button><button class="action-add-lists" type="button"><span aria-hidden="true">＋</span> Add to Lists</button><button class="action-share" type="button"><span aria-hidden="true">↗</span> Share</button></div></aside></div></section><div class="container"><section class="user-reviews section" id="reviewsSection" data-content-id="${contentId}" data-content-type="${type}" data-title="${esc(title)}" data-year="${item.year}" data-image="${esc(item.image||"")}"><div class="reviews-head"><div><h2>User Reviews</h2><div class="reviews-score" id="reviewsScore"></div></div><div class="reviews-controls"><label for="reviewSort">Sort reviews</label><select class="select" id="reviewSort"><option value="newest">Newest</option><option value="highest">Highest Rated</option><option value="lowest">Lowest Rated</option></select><button class="btn write-review">Write a Review</button></div></div><div class="user-review-list" id="detailReviewList"></div><div class="empty-reviews" id="emptyReviews"></div><div class="load-wrap"><button class="btn ghost" id="loadMoreReviews">Load More Reviews</button></div></section>${similarSection(item)}</div>`;
}
function auth(kind){
 const signup=kind==="signup";
 return `<section class="auth-page"><div class="auth-art"><a class="brand" href="#home"><span class="tv-mark"><span>F&G</span></span><span class="brand-copy">FRAME <i>&</i> GAME</span></a><h2>${signup?"Join the community and discover your next favorite movie or game.":"Find your next movie or game."}</h2></div><div class="auth-form-wrap"><form class="form-card" id="authForm" data-auth-mode="${kind}" novalidate><h1>${signup?"Create Your Account":"Welcome Back"}</h1><p>${signup?"Start building your entertainment world.":"Sign in to continue to Frame & Game"}</p>
 ${signup?authField("Full Name","fullName","text","Jamie Rivera","name")+authField("Username","username","text","jamierivera","username"):""}${authField(signup?"Email Address":"Email","email","email","you@example.com","email")}${authField("Password","password","password","••••••••",signup?"new-password":"current-password")}${signup?authField("Confirm Password","confirmPassword","password","••••••••","new-password"):""}
 ${signup?`<div class="check-field" data-field="terms"><div class="form-row"><label><input type="checkbox" name="terms"> I agree to the Terms and Privacy Policy</label></div><small class="field-error"></small></div>`:`<div class="form-row"><label><input type="checkbox" name="remember"> Remember Me</label><a class="text-link forgot-password-demo" href="#">Forgot Password?</a></div>`}<p class="auth-error" role="alert"></p><button class="btn" type="submit">${signup?"Create Account":"Login"}</button><div class="divider">or</div><button class="btn google" type="button" disabled aria-disabled="true" title="Google Login is not available in this frontend demo.">G&nbsp; Continue with Google (Demo)</button><p class="form-foot">${signup?"Already have an account?":"Don’t have an account?"} <a class="text-link" href="#${signup?"login":"signup"}">${signup?"Login":"Sign Up"}</a></p></form></div></section>`;
}
function authField(label,name,type,placeholder,autocomplete){return `<div class="field" data-field="${name}"><label for="auth-${name}">${label}</label><div class="${type==="password"?"password-wrap":""}"><input class="input" id="auth-${name}" name="${name}" type="${type}" placeholder="${placeholder}" autocomplete="${autocomplete}">${type==="password"?`<button type="button" class="password-toggle" aria-label="Show password">◉</button>`:""}</div><small class="field-error"></small></div>`}
function field(label,type,placeholder){return `<div class="field"><label>${label}</label><div class="${type==="password"?"password-wrap":""}"><input class="input" type="${type}" placeholder="${placeholder}" required>${type==="password"?`<button type="button" class="password-toggle" aria-label="Show password">◉</button>`:""}</div></div>`}
function profile(){
 return `<div class="page container"><section class="profile-header"><div class="profile-avatar-circle" data-profile-avatar></div><div><h1 data-profile-name></h1><p><span data-profile-username></span><span data-profile-bio-wrap> · <span data-profile-bio></span></span></p></div><button class="btn ghost" data-edit-profile>Edit Profile</button></section><div class="profile-stats">${[[profileStats.films,"Films"],[profileStats.games,"Games"],[profileStats.friends,"Friends"],[profileStats.reviews,"Reviews"],[profileStats.lists,"Lists"]].map(([n,l])=>`<div class="profile-stat"><strong>${n}</strong><span>${l}</span></div>`).join("")}</div>${profileFavoriteSection("Favorite Movies","movie")}${profileFavoriteSection("Favorite Games","game")}<section class="section"><div class="section-head"><h2>Recent Activity</h2></div><div class="activity-list">${recentActivityRows()}</div></section></div>`;
}
function getSelectedPublicProfileId(){const id=Number(sessionStorage.getItem(SELECTED_USER_KEY));return Number.isInteger(id)&&id>0?id:null}
function openPublicProfile(id){const selectedId=Number(id),user=getActiveUser();if(!Number.isInteger(selectedId)||selectedId<=0)return;if(Number(user?.id)===selectedId){location.hash="profile";return}if(publicProfileSelectedId!==selectedId){publicProfileSelectedId=selectedId;publicProfileCache=null;publicProfileRequest=null}sessionStorage.setItem(SELECTED_USER_KEY,String(selectedId));location.hash="user-profile"}
function normalizePublicProfileMedia(item){const id=canonicalRatingMediaId(item?.id),type=item?.type;if(!item||typeof item.id!=="string"||(type!=="movie"&&type!=="game")||typeof item.title!=="string"||!Number.isFinite(Number(item.release_year))||(item.rating!==null&&!Number.isFinite(Number(item.rating))))throw new Error("Invalid public profile media");const media=getContentById(type,id);return {id,contentType:type,title:item.title,year:Number(item.release_year),genre:typeof item.genre==="string"?item.genre:"",rating:item.rating===null?null:Number(item.rating),image:typeof item.image==="string"?item.image:"",tone:media?.tone||palettes[0]}}
function normalizePublicProfile(result,id){const user=result?.user,stats=result?.stats,statKeys=["films","games","friends","reviews","lists"];if(result?.success!==true||!user||Number(user.id)!==id||typeof user.full_name!=="string"||typeof user.username!=="string"||!Array.isArray(user.favorite_genres)||!user.favorite_genres.every(genre=>typeof genre==="string")||typeof user.is_friend!=="boolean"||!stats||!statKeys.every(key=>Number.isInteger(Number(stats[key]))&&Number(stats[key])>=0)||!Array.isArray(result.favorite_movies)||!Array.isArray(result.favorite_games))throw new Error("Invalid server response");return {id,user:{fullName:user.full_name,username:user.username,avatar:typeof user.avatar==="string"?user.avatar:"",bio:typeof user.bio==="string"?user.bio:"",favoriteGenres:user.favorite_genres,isFriend:user.is_friend},stats:Object.fromEntries(statKeys.map(key=>[key,Number(stats[key])])),favoriteMovies:result.favorite_movies.map(normalizePublicProfileMedia),favoriteGames:result.favorite_games.map(normalizePublicProfileMedia)}}
function publicProfileFavoriteCard(item,index){const tone=/^#[0-9a-f]{6}$/i.test(item.tone||"")?item.tone:palettes[index%palettes.length],rating=item.rating===null?"—":item.rating.toFixed(1);return `<article class="media-card" data-type="${item.contentType}" data-content-id="${esc(item.id)}" data-content-title="${esc(item.title)}"><div class="cover" style="--cover:linear-gradient(145deg,${tone},#101112);--tone:${palettes[(index+3)%palettes.length]}99" data-art="${esc(item.title.split(" ").slice(0,2).join(" "))}"><div class="card-overlay"><div class="overlay-title">${esc(item.title)}<small>${item.year}</small></div><button class="view-details" type="button" data-detail="${item.contentType}">View Details</button></div></div><div class="card-info"><h3>${esc(item.title)}</h3><div class="card-meta"><span>${item.year}</span><span>•</span><span>${esc(item.genre||"Unknown")}</span><span class="rating">★ ${rating}</span></div></div></article>`}
function publicProfileSection(title,items){return `<section class="section"><div class="section-head"><h2>${title}</h2></div>${items.length?`<div class="card-row">${items.map(publicProfileFavoriteCard).join("")}</div>`:`<div class="profile-empty"><p>No favorites to show.</p></div>`}</section>`}
function publicProfile(){const id=getSelectedPublicProfileId();if(!id)return `<div class="page container"><div class="profile-empty"><h2>User not found</h2><a class="btn" href="#friends">Back to Friends</a></div></div>`;if(!publicProfileCache||publicProfileCache.id!==id)return `<div class="page container"><div class="profile-empty"><h2>Loading profile…</h2></div></div>`;if(publicProfileCache.error)return `<div class="page container"><div class="profile-empty"><h2>${esc(publicProfileCache.error)}</h2><a class="btn" href="#friends">Back to Friends</a></div></div>`;const {user,stats,favoriteMovies,favoriteGames}=publicProfileCache,avatar=user.avatar?`<img class="profile-avatar-image" width="94" height="94" src="${esc(user.avatar)}" alt="${esc(user.fullName)} profile">`:`<span class="avatar-initials">${esc(initials(user.fullName))}</span>`,genres=user.favoriteGenres.map(genre=>`<span>${esc(genre)}</span>`).join("");return `<div class="page container"><section class="profile-header"><div class="profile-avatar-circle">${avatar}</div><div><h1>${esc(user.fullName)}</h1><p>@${esc(user.username)}${user.bio?` · ${esc(user.bio)}`:""}</p>${genres?`<div class="tags">${genres}</div>`:""}</div></section><div class="profile-stats">${[[stats.films,"Films"],[stats.games,"Games"],[stats.friends,"Friends"],[stats.reviews,"Reviews"],[stats.lists,"Lists"]].map(([value,label])=>`<div class="profile-stat"><strong>${value}</strong><span>${label}</span></div>`).join("")}</div>${publicProfileSection("Favorite Movies",favoriteMovies)}${publicProfileSection("Favorite Games",favoriteGames)}</div>`}
async function loadPublicProfile(){const id=getSelectedPublicProfileId(),user=getActiveUser();if(!id)return;if(Number(user?.id)===id){location.hash="profile";return}if(publicProfileUserEmail&&publicProfileUserEmail!==user?.email){sessionStorage.removeItem(SELECTED_USER_KEY);publicProfileCache=null;publicProfileRequest=null;publicProfileSelectedId=null;publicProfileUserEmail=user?.email||"";location.hash="friends";return}publicProfileUserEmail=user?.email||"";if(publicProfileSelectedId!==id){publicProfileSelectedId=id;publicProfileCache=null;publicProfileRequest=null}if(publicProfileCache?.id===id||publicProfileRequest)return publicProfileRequest;publicProfileRequest=(async()=>{try{const response=await fetch(`api/public_profile.php?id=${encodeURIComponent(id)}`,{credentials:"same-origin"}),responseText=await response.text();if(response.status===401){clearAuthSession();location.hash="login";return}let result;try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}if((response.status===403||response.status===404)&&result?.success===false){publicProfileCache={id,error:typeof result.message==="string"&&result.message.trim()?result.message:response.status===404?"User not found":"This profile is not available"};return}if(!response.ok)throw new Error("Server error");publicProfileCache=normalizePublicProfile(result,id)}catch{publicProfileCache={id,error:"Unable to load this profile. Please try again."}}finally{publicProfileRequest=null;if(location.hash.split("?")[0]==="#user-profile"&&getSelectedPublicProfileId()===id)render()}})();return publicProfileRequest}
function friends(){return `<div class="page container"><header class="page-head"><div><h1>Friends</h1><p>Find and connect with people who share your interests.</p></div><div class="controls"><input class="input" id="friendSearch" type="search" placeholder="Search by username" value="${esc(friendSearch)}"></div></header><div class="tabs"><button class="${friendMode==="all"?"active":""}" data-friend-tab="all">All Friends</button><button class="${friendMode==="requests"?"active":""}" data-friend-tab="requests">Friend Requests</button><button class="${friendMode==="discover"?"active":""}" data-friend-tab="discover">Discover People</button></div><div class="friend-grid" id="friendGrid"></div></div>`}
function normalizeFriend(person,request=false){if(!person||!Number.isInteger(Number(person.id))||typeof person.full_name!=="string"||typeof person.username!=="string"||(request&&!Number.isInteger(Number(person.request_id))))throw new Error("Invalid friend record");return {id:Number(person.id),friendshipId:person.friendship_id==null?null:Number(person.friendship_id),requestId:person.request_id==null?null:Number(person.request_id),requestSent:person.request_sent===true,fullName:person.full_name,username:person.username,avatar:typeof person.avatar==="string"?person.avatar:"",bio:typeof person.bio==="string"?person.bio:"",interests:typeof person.interests==="string"?person.interests.split(",").map(value=>value.trim()).filter(Boolean):[]}}
function uniqueFriends(items){const seen=new Set();return items.filter(person=>!seen.has(person.id)&&seen.add(person.id))}
function personCard(person,mode){const avatarBase="width:52px;min-width:52px;max-width:52px;height:52px;min-height:52px;max-height:52px;flex:0 0 52px;overflow:hidden;border:0;border-radius:6px;",avatarStyle=person.avatar?`${avatarBase}background-image:url(${JSON.stringify(person.avatar)});background-size:cover;background-position:center;background-repeat:no-repeat;`:`${avatarBase}display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,var(--gold),#785509);`,avatar=person.avatar?`<div class="friend-avatar-square friend-avatar-photo" role="img" aria-label="${esc(person.fullName)} profile" style="${esc(avatarStyle)}"></div>`:`<div class="friend-avatar-square friend-avatar-fallback" aria-label="${esc(person.fullName)} initials" style="${esc(avatarStyle)}">${esc(initials(person.fullName))}</div>`,tags=person.interests.slice(0,2),profileButton=`<button class="icon-action friend-profile" type="button" data-user-id="${person.id}">View Profile</button>`,actions=mode==="incoming"?`<button class="btn small friend-accept" type="button" data-request-id="${person.requestId}">Accept</button><button class="icon-action friend-reject" type="button" data-request-id="${person.requestId}">Decline</button>${profileButton}`:mode==="outgoing"?`<button class="icon-action friend-cancel" type="button" data-request-id="${person.requestId}">Cancel Request</button>${profileButton}`:mode==="discover"?(person.requestSent?`<button class="btn small friend-discover-cancel" type="button" data-request-id="${person.requestId}">Request Sent</button>${profileButton}`:`<button class="btn small friend-add" type="button" data-user-id="${person.id}">Add Friend</button>${profileButton}`):`<button class="btn small friend-profile" type="button" data-user-id="${person.id}">View Profile</button><button class="icon-action delete friend-remove" type="button" data-user-id="${person.id}" data-user-name="${esc(person.fullName)}">Remove</button>`;return `<article class="person-card">${avatar}<div class="person-info"><h3>${esc(person.fullName)}</h3><div class="tags">${tags.map(tag=>`<span>${esc(tag)}</span>`).join("")}</div><small>@${esc(person.username)}${person.bio?` · ${esc(person.bio)}`:""}</small></div><div class="person-actions">${actions}</div></article>`}
function renderFriends(){const target=$("#friendGrid");if(!target)return;const query=friendSearch.trim().toLowerCase();let html="";if(friendMode==="all"){const items=friendsCache.filter(person=>`${person.fullName} ${person.username}`.toLowerCase().includes(query));html=items.map(person=>personCard(person,"all")).join("")}else if(friendMode==="requests"){const incoming=incomingFriendRequests.filter(person=>`${person.fullName} ${person.username}`.toLowerCase().includes(query)),outgoing=outgoingFriendRequests.filter(person=>`${person.fullName} ${person.username}`.toLowerCase().includes(query));html=[...incoming.map(person=>personCard(person,"incoming")),...outgoing.map(person=>personCard(person,"outgoing"))].join("")}else html=discoverCache.map(person=>personCard(person,"discover")).join("");target.innerHTML=html||`<div class="profile-empty"><h2>No people found.</h2><p>Try another search or check back later.</p></div>`;bindFriendActions()}
async function loadFriends(mode=friendMode,search=friendSearch,force=false){const user=getActiveUser();if(!user)return;if(friendsUserEmail!==user.email){friendsUserEmail=user.email;friendsCache=[];incomingFriendRequests=[];outgoingFriendRequests=[];discoverCache=[];friendRequests.clear()}const apiMode=mode==="all"?"friends":mode,key=`${apiMode}:${apiMode==="discover"?search.trim():""}`;if(friendRequests.has(key)){if(!force)return friendRequests.get(key);await friendRequests.get(key)}const request=(async()=>{try{const url=`api/friends.php?mode=${apiMode}${apiMode==="discover"?`&search=${encodeURIComponent(search.trim())}`:""}`,response=await fetch(url,{credentials:"same-origin"}),responseText=await response.text();if(response.status===401){clearAuthSession();location.hash="login";return}let result;try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}if(!response.ok||result?.success!==true)throw new Error("Invalid server response");if(apiMode==="friends"){if(!Array.isArray(result.friends))throw new Error("Invalid server response");friendsCache=uniqueFriends(result.friends.map(person=>normalizeFriend(person)))}else if(apiMode==="requests"){if(!Array.isArray(result.incoming)||!Array.isArray(result.outgoing))throw new Error("Invalid server response");incomingFriendRequests=uniqueFriends(result.incoming.map(person=>normalizeFriend(person,true)));outgoingFriendRequests=uniqueFriends(result.outgoing.map(person=>normalizeFriend(person,true)))}else{if(!Array.isArray(result.people))throw new Error("Invalid server response");const people=uniqueFriends(result.people.map(person=>normalizeFriend(person)));if(search.trim()===friendSearch.trim())discoverCache=people}if(friendMode===mode&&(apiMode!=="discover"||search.trim()===friendSearch.trim()))renderFriends()}catch{toast("Unable to load Friends. Showing the last confirmed results.")}finally{friendRequests.delete(key)}})();friendRequests.set(key,request);return request}
async function updateFriend(method,body){const controls=$$(".friend-accept,.friend-reject,.friend-cancel,.friend-discover-cancel,.friend-add,.friend-remove");controls.forEach(button=>button.disabled=true);try{const response=await fetch("api/friends.php",{method,credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}),responseText=await response.text();if(response.status===401){clearAuthSession();location.hash="login";return false}let result;try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}if(result?.success===false){toast(typeof result.message==="string"&&result.message.trim()?result.message:"Unable to update Friends.");return false}if(!response.ok||result?.success!==true)throw new Error("Invalid server response");toast(typeof result.message==="string"&&result.message.trim()?result.message:"Friends updated successfully");return true}catch{toast("Unable to connect to the server. Please try again.");return false}finally{controls.forEach(button=>{if(button.isConnected)button.disabled=false})}}
async function refreshFriendState(){await Promise.all([loadFriends("all","",true),loadFriends("requests","",true)]);if(friendMode==="discover")await loadFriends("discover",friendSearch,true);else renderFriends()}
function openRemoveFriendModal(friendId,friendName){if(!Number.isInteger(friendId)||friendId<=0)return;modalReturnFocus=document.activeElement;app.insertAdjacentHTML("beforeend",`<div class="modal open" id="removeFriendModal" role="dialog" aria-modal="true" aria-labelledby="remove-friend-title"><div class="modal-card"><span class="modal-icon" aria-hidden="true">×</span><h2 id="remove-friend-title">Remove Friend</h2><p>Remove ${esc(friendName)} from your friends?</p><p>This will remove them from your friends list.</p><div class="modal-actions"><button class="btn ghost cancel-remove-friend" type="button">Cancel</button><button class="btn danger confirm-remove-friend" type="button">Remove Friend</button></div></div></div>`);document.body.classList.add("modal-open");const modal=$("#removeFriendModal");$(".cancel-remove-friend",modal).onclick=closeRemoveFriendModal;$(".confirm-remove-friend",modal).onclick=()=>confirmRemoveFriend(friendId);$(".cancel-remove-friend",modal).focus()}
function closeRemoveFriendModal(){const modal=$("#removeFriendModal");if(!modal)return;modal.remove();document.body.classList.remove("modal-open");modalReturnFocus?.focus();modalReturnFocus=null}
async function confirmRemoveFriend(friendId){const button=$(".confirm-remove-friend");if(button)button.disabled=true;const removed=await updateFriend("DELETE",{action:"remove",friend_id:friendId});if(removed){closeRemoveFriendModal();await refreshFriendState()}else if(button?.isConnected)button.disabled=false}
function bindFriendActions(){ $$(".friend-profile").forEach(button=>button.onclick=()=>openPublicProfile(button.dataset.userId));$$('.friend-add').forEach(button=>button.onclick=async()=>{if(await updateFriend("POST",{receiver_id:Number(button.dataset.userId)}))await refreshFriendState()});$$('.friend-accept').forEach(button=>button.onclick=async()=>{if(await updateFriend("PUT",{request_id:Number(button.dataset.requestId)}))await refreshFriendState()});$$('.friend-reject').forEach(button=>button.onclick=async()=>{if(await updateFriend("DELETE",{action:"reject",request_id:Number(button.dataset.requestId)}))await refreshFriendState()});$$('.friend-cancel,.friend-discover-cancel').forEach(button=>button.onclick=async()=>{if(await updateFriend("DELETE",{action:"cancel",request_id:Number(button.dataset.requestId)}))await refreshFriendState()});$$('.friend-remove').forEach(button=>button.onclick=event=>{event.stopPropagation();openRemoveFriendModal(Number(button.dataset.userId),button.dataset.userName)})}
function history(){
 return `<div class="page container history-page"><header class="page-head"><div><h1>History</h1><p>Movies you watched and games you played.</p></div><div class="history-controls"><label><span>Search</span><input class="input" id="historySearch" type="search" placeholder="Search by title" value="${esc(historySearch)}"></label><label><span>Type</span><select class="select" id="historyType"><option value="all">All</option><option value="movie">Movies</option><option value="game">Games</option></select></label><label><span>Sort</span><select class="select" id="historySort"><option value="newest">Newest</option><option value="oldest">Oldest</option><option value="rating">Highest Rated</option></select></label><button class="btn danger clear-history" type="button">Clear History</button></div></header><div id="historyResults"></div></div>`;
}
function filteredHistory(){
 let entries=getUserHistory().filter(entry=>entry.title.toLowerCase().includes(historySearch.trim().toLowerCase())&&(historyType==="all"||entry.contentType===historyType));
 return [...entries].sort((a,b)=>historySort==="oldest"?new Date(a.loggedAt)-new Date(b.loggedAt):historySort==="rating"?(Number(b.userRating)||-1)-(Number(a.userRating)||-1)||new Date(b.loggedAt)-new Date(a.loggedAt):new Date(b.loggedAt)-new Date(a.loggedAt));
}
function historyRow(entry){
 const date=new Date(entry.loggedAt),month=new Intl.DateTimeFormat("en-US",{month:"long"}).format(date),rating=entry.userRating==null?"—":`${entry.userRating}/10`;
 return `<tr><td>${month}</td><td>${date.getDate()}</td><td><div class="history-title-cell"><span class="mini-cover" style="--gold2:${entry.contentType==="movie"?"#8b651d":"#1d5564"}" aria-hidden="true"></span><strong>${esc(entry.title)}</strong><span class="history-row-actions"><button class="icon-action history-view" type="button" data-history-id="${esc(entry.id)}">View Details</button><button class="icon-action delete history-remove" type="button" data-history-id="${esc(entry.id)}">Remove</button></span></div></td><td>${Number(entry.releaseYear)}</td><td><span class="rating">${rating}</span></td><td><span class="badge ${entry.contentType}">${entry.contentType==="movie"?"Movie":"Game"}</span></td></tr>`;
}
function renderHistoryResults(){
 const target=$("#historyResults");if(!target)return;
 const entries=filteredHistory();
 target.innerHTML=entries.length?`<div class="table-wrap history-table-wrap"><table><thead><tr>${["Month","Day","Title","Released","Rating","Type"].map(label=>`<th>${label}</th>`).join("")}</tr></thead><tbody>${entries.map(historyRow).join("")}</tbody></table></div>`:`<div class="profile-empty history-empty"><h2>Your history is empty.</h2><p>Movies you watch and games you play will appear here.</p><div><a class="btn" href="#movies">Explore Movies</a><a class="btn ghost" href="#games">Explore Games</a></div></div>`;
 $$(".history-view",target).forEach(button=>button.onclick=()=>{const entry=getUserHistory().find(item=>item.id===button.dataset.historyId);if(entry)navigateToDetails(getContentById(entry.contentType,entry.contentId))});
 $$(".history-remove",target).forEach(button=>button.onclick=()=>removeHistoryEntry(button.dataset.historyId));
}
async function removeHistoryEntry(id){
 try{
  const response=await fetch("api/history.php",{method:"DELETE",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({media_id:canonicalRatingMediaId(id)})}),responseText=await response.text();
  if(response.status===401){clearAuthSession();location.hash="login";return}
  let result;try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
  if(!response.ok||result?.success!==true)throw new Error("Invalid server response");await loadHistory(true);toast("History entry removed");
 }catch{toast("Unable to remove this History entry. Please try again.")}
}
function openClearHistoryModal(){
 if(!getUserHistory().length){toast("Your history is already empty");return}
 modalReturnFocus=document.activeElement;
 app.insertAdjacentHTML("beforeend",`<div class="modal open" id="clearHistoryModal" role="dialog" aria-modal="true" aria-labelledby="clear-history-title"><div class="modal-card"><span class="modal-icon" aria-hidden="true">×</span><h2 id="clear-history-title">Clear History</h2><p>Are you sure you want to clear your history?</p><div class="modal-actions"><button class="btn ghost cancel-clear-history" type="button">Cancel</button><button class="btn danger confirm-clear-history" type="button">Clear History</button></div></div></div>`);
 $(".cancel-clear-history").onclick=closeClearHistoryModal;$(".confirm-clear-history").onclick=clearUserHistory;$(".cancel-clear-history").focus();
}
function closeClearHistoryModal(){$("#clearHistoryModal")?.remove();modalReturnFocus?.focus();modalReturnFocus=null}
async function clearUserHistory(){
 const button=$(".confirm-clear-history");if(button)button.disabled=true;
 try{
  const response=await fetch("api/history.php",{method:"DELETE",credentials:"same-origin"}),responseText=await response.text();
  if(response.status===401){clearAuthSession();closeClearHistoryModal();location.hash="login";return}
  let result;try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
  if(!response.ok||result?.success!==true)throw new Error("Invalid server response");closeClearHistoryModal();await loadHistory(true);toast("History cleared successfully");
 }catch{toast("Unable to clear your History. Please try again.");if(button?.isConnected)button.disabled=false}
}
function reviews(){
 return `<div class="page container profile-reviews-page"><header class="page-head"><div><h1>Reviews</h1><p>Your ratings and thoughts on movies and games.</p></div><div class="profile-review-controls"><label><span>Search reviews</span><input class="input" id="profileReviewSearch" type="search" placeholder="Search by title" value="${esc(profileReviewSearch)}"></label><label><span>Type</span><select class="select" id="profileReviewType"><option value="all">All</option><option value="movie">Movies</option><option value="game">Games</option></select></label><label><span>Sort</span><select class="select" id="profileReviewSort"><option value="newest">Newest</option><option value="highest">Highest Rated</option></select></label></div></header><div class="review-list" id="profileReviewList"></div></div>`;
}
function libraryCard(item){
 const rating=Number(item.rating)||0,tone=/^#[0-9a-f]{6}$/i.test(item.tone||"")?item.tone:"#6f531d",status=item.contentType==="movie"?"Watched":"Played";
 return `<article class="library-card" data-library-id="${esc(item.id)}"><div class="library-cover" style="--library-tone:${tone}"><span class="library-status">✓ ${status}</span><strong>${esc(item.title.split(" ").slice(0,2).join(" "))}</strong><button class="library-remove" type="button" data-library-remove="${esc(item.id)}" aria-label="Remove ${esc(item.title)} from Library">×</button></div><div class="library-card-info"><h3>${esc(item.title)}</h3><div><span>${Number(item.year)}</span><span class="rating">★ ${rating.toFixed(1)}/10</span></div><button class="btn small library-view" type="button" data-library-view="${esc(item.id)}">View Details</button></div></article>`;
}
function libraryEmpty(type){return `<div class="library-empty"><span class="activity-icon">${type==="movie"?"▷":"◇"}</span><p>${type==="movie"?"No watched movies yet.":"No played games yet."}</p><a class="btn ghost" href="#${type==="movie"?"movies":"games"}">Explore ${type==="movie"?"Movies":"Games"}</a></div>`}
function library(){
 return `<div class="page container library-page"><header class="page-head library-head"><div><h1>Library</h1><p>Your watched movies and played games.</p></div><div class="library-controls"><label><span>Search Library</span><input class="input" id="librarySearch" type="search" placeholder="Search by title" value="${esc(librarySearch)}"></label><label><span>Type</span><select class="select" id="libraryType"><option value="all">All</option><option value="movie">Movies</option><option value="game">Games</option></select></label><label><span>Sort By</span><select class="select" id="librarySort"><option value="recent">Recently Added</option><option value="title">Title A–Z</option><option value="rating">Highest Rated</option></select></label></div></header><div id="libraryResults"></div></div>`;
}
function wishlistCard(item){
 const rating=Number(item.rating)||0,tone=/^#[0-9a-f]{6}$/i.test(item.tone||"")?item.tone:"#6f531d";
 return `<article class="wishlist-card" data-wishlist-id="${esc(item.id)}"><div class="wishlist-cover" style="--wishlist-tone:${tone}"><span class="badge ${item.contentType}">${item.contentType==="movie"?"Movie":"Game"}</span><strong>${esc(item.title.split(" ").slice(0,2).join(" "))}</strong><button class="wishlist-remove" type="button" data-wishlist-remove="${esc(item.id)}" aria-label="Remove ${esc(item.title)} from Wishlist">×</button></div><div class="wishlist-card-info"><h3>${esc(item.title)}</h3><div><span>${Number(item.year)||"—"}</span><span class="rating">★ ${rating.toFixed(1)}/10</span></div><button class="btn small wishlist-view" type="button" data-wishlist-view="${esc(item.id)}">View Details</button></div></article>`;
}
function wishlistEmpty(type){return `<div class="wishlist-empty"><span class="activity-icon">${type==="movie"?"▷":"◇"}</span><p>Your ${type==="movie"?"Watch Later":"Play Later"} list is empty.</p><a class="btn ghost" href="#${type==="movie"?"movies":"games"}">Explore ${type==="movie"?"Movies":"Games"}</a></div>`}
function wishlist(){
 const items=getWishlist(),movies=items.filter(item=>item.contentType==="movie"),games=items.filter(item=>item.contentType==="game");
 const savedSection=(title,type,list)=>`<section class="section wishlist-section"><div class="section-head"><h2>${title}</h2></div>${list.length?`<div class="wishlist-grid">${list.map(wishlistCard).join("")}</div>`:wishlistEmpty(type)}</section>`;
 return `<div class="page container wishlist-page"><header class="page-head"><div><h1>Wishlist</h1><p>Movies and games you want to experience next.</p></div></header>${savedSection("Watch Later","movie",movies)}${savedSection("Play Later","game",games)}</div>`;
}
function listPreview(item,index){const source=getCatalogItems(item.contentType),tone=palettes[(Math.max(0,source.findIndex(candidate=>candidate.id===item.id))+index)%palettes.length];return `<span style="--preview-tone:${tone}" title="${esc(item.title)}">${esc(item.title.split(" ").slice(0,1).join(""))}</span>`}
function listCard(list){
 const type=getListType(list),badge=type==="Games"?"game":type==="Movies"?"movie":"",previews=list.items.slice(0,4);
 return `<article class="list-card" data-list-id="${esc(list.id)}"><h3>${esc(list.name)}</h3><p>${esc(list.description||"No description provided.")}</p><div class="preview-stack">${previews.map(listPreview).join("")}${Array.from({length:4-previews.length},()=>"<span class=\"empty-preview\"></span>").join("")}</div><div class="list-summary"><b>${list.items.length} item${list.items.length===1?"":"s"}</b><span class="badge ${badge}">${type}</span></div><div class="list-card-actions"><button class="btn small view-list" type="button" data-list-id="${esc(list.id)}">View List</button><button class="icon-action edit-list" type="button" data-list-id="${esc(list.id)}">Edit</button><button class="icon-action delete delete-list" type="button" data-list-id="${esc(list.id)}">Delete</button></div></article>`;
}
function lists(){
 return `<div class="page container lists-page"><header class="page-head"><div><h1>Your Lists</h1><p>Create personal collections of movies and games.</p></div><div class="lists-head-actions"><label for="listSearch">Search lists</label><input class="input" id="listSearch" type="search" placeholder="Search lists" value="${esc(listSearch)}"><button class="btn create-list" type="button">＋ Create New List</button></div></header><div id="listsResults"></div></div>`;
}
function listItemCard(item,listId){
 const tone=/^#[0-9a-f]{6}$/i.test(item.tone||"")?item.tone:"#6f531d";
 return `<article class="list-item-card"><div class="list-item-cover" style="--list-item-tone:${tone}"><span class="badge ${item.contentType}">${item.contentType==="movie"?"Movie":"Game"}</span><strong>${esc(item.title.split(" ").slice(0,2).join(" "))}</strong></div><div class="list-item-info"><h3>${esc(item.title)}</h3><div><span>${Number(item.year)||"—"}</span><span class="rating">★ ${Number(item.rating).toFixed(1)}/10</span></div><div class="list-item-actions"><button class="btn small view-list-item" type="button" data-list-id="${esc(listId)}" data-item-id="${esc(item.id)}">View Details</button><button class="icon-action delete remove-list-item" type="button" data-list-id="${esc(listId)}" data-item-id="${esc(item.id)}">Remove from List</button></div></div></article>`;
}
function listDetails(){
 const list=getSelectedList();
 if(!list)return `<div class="page container"><div class="profile-empty"><h2>List not found.</h2><a class="btn" href="#lists">Back to Lists</a></div></div>`;
 return `<div class="page container list-details-page"><a class="text-link" href="#lists">← Back to Lists</a><header class="page-head"><div><h1>${esc(list.name)}</h1><p>${esc(list.description||"No description provided.")}</p><div class="list-detail-meta"><span class="badge">${getListType(list)}</span><span>${list.items.length} item${list.items.length===1?"":"s"}</span></div></div><label class="list-item-search"><span>Search within this list</span><input class="input" id="listItemSearch" type="search" placeholder="Search items" value="${esc(listItemSearch)}"></label></header><div id="listItemsResults"></div></div>`;
}
function accountSettingsField(label,id,type="text",autocomplete="off"){return `<div class="field account-field" data-account-field="${id}"><label for="${id}">${label}</label><div class="${type==="password"?"password-wrap":""}"><input class="input" id="${id}" type="${type}" autocomplete="${autocomplete}">${type==="password"?`<button type="button" class="password-toggle" aria-label="Show password">◉</button>`:""}</div><small class="field-error"></small></div>`}
function settings(){
 const profileActive=settingsStartTab==="profile";
 return `<div class="page container"><header class="page-head"><div><h1>Settings</h1><p>Manage your account and how others see you.</p></div></header><div class="settings-layout"><nav class="settings-nav"><button class="${profileActive?"":"active"}" data-settings="account">Account</button><button class="${profileActive?"active":""}" data-settings="profile">Profile</button><button data-settings="privacy">Privacy</button></nav><div class="settings-panel">
 <section class="settings-section ${profileActive?"":"active"}" id="account"><h2>Account</h2><form class="settings-form account-identity-form" id="accountIdentityForm" novalidate>${accountSettingsField("Full Name","accountFullName","text","name")}${accountSettingsField("Username","accountUsername","text","username")}${accountSettingsField("Email","accountEmail","email","email")}<button class="btn wide" type="submit">Save Changes</button></form><div class="settings-divider"></div><h3>Change Password</h3><form class="settings-form password-settings-form" id="passwordSettingsForm" novalidate>${accountSettingsField("Current Password","currentPassword","password","current-password")}${accountSettingsField("New Password","newPassword","password","new-password")}${accountSettingsField("Confirm New Password","confirmNewPassword","password","new-password")}<button class="btn wide" type="submit">Change Password</button></form></section>
 <section class="settings-section ${profileActive?"active":""}" id="profile"><h2>Profile</h2><div class="field"><label>Profile Image</label><div class="profile-avatar-circle" data-settings-avatar></div><div class="avatar-actions"><button class="icon-action change-avatar" type="button">✎ Change Image</button><button class="icon-action delete remove-avatar" type="button" hidden disabled>Remove Image</button></div></div><div class="field"><label for="profileBio">Bio</label><textarea id="profileBio"></textarea></div><div class="field"><label>Favorite Genres</label><div class="choice-group">${["Action","Horror","Sci-Fi","RPG","Adventure","Comedy","Drama","Fantasy"].map((x,i)=>`<button class="choice ${i<3?"active":""}" type="button">${x}</button>`).join("")}</div></div><button class="btn wide" id="saveProfileIdentity" type="button">Save Profile</button></section>
 <section class="settings-section" id="privacy"><h2>Privacy</h2>${[["Profile Visibility",["Public","Friends Only","Private"]],["Who can see your lists",["Everyone","Friends Only","Only Me"]],["Who can send friend requests",["Everyone","Friends of Friends","Nobody"]]].map(([t,opts])=>`<div class="privacy-row"><div><b>${t}</b><p>Choose the visibility that works for you.</p></div><div class="choice-group">${opts.map((x,i)=>`<button class="choice ${i===0?"active":""}">${x}</button>`).join("")}</div></div>`).join("")}</section>
 </div></div><button class="btn danger delete-account">Delete Account</button></div>`;
}
function about(){return `<div class="page container info-page"><header class="page-head"><div><h1>About Frame &amp; Game</h1><p>Frame &amp; Game is a movie and game discovery platform built around personal organization and community discussion.</p></div></header><section class="info-card"><h2>Discover and Share</h2><p>Browse movies and games, rate titles, publish reviews, maintain a personal Library and Wishlist or Watchlist, create custom Lists, and connect with friends who share your interests.</p></section><section class="info-card"><h2>Our Goal</h2><p>Our goal is to make it easy to discover, organize, rate, and discuss entertainment content in one focused community.</p></section></div>`}
function howItWorks(){const steps=[["01","Discover","Browse movies and games or use Search and filters to find something new."],["02","Rate & Review","Give titles a rating out of 10 and share your thoughts through reviews."],["03","Save Your Favorites","Organize titles with Library, Watchlist or Wishlist, Likes, and custom Lists."],["04","Connect","Find friends, view profiles, and discover what other community members enjoy."]];return `<div class="page container info-page"><header class="page-head"><div><h1>How It Works</h1><p>Build your entertainment collection in four simple steps.</p></div></header><div class="info-grid">${steps.map(([number,title,text])=>`<section class="info-card"><span class="eyebrow">Step ${number}</span><h2>${title}</h2><p>${text}</p></section>`).join("")}</div></div>`}
function contact(){return `<div class="page container info-page"><header class="page-head"><div><h1>Contact Us</h1><p>Have a question or suggestion? Send the Frame &amp; Game team a message.</p></div></header><section class="info-card contact-card"><form class="contact-form" id="contactForm" novalidate><div class="field"><label for="contactName">Name</label><input class="input" id="contactName" name="name" type="text" autocomplete="name" required><small class="form-error" data-contact-error="name"></small></div><div class="field"><label for="contactEmail">Email</label><input class="input" id="contactEmail" name="email" type="email" autocomplete="email" required><small class="form-error" data-contact-error="email"></small></div><div class="field"><label for="contactMessage">Message</label><textarea id="contactMessage" name="message" required></textarea><small class="form-error" data-contact-error="message"></small></div><button class="btn" type="submit">Send Message</button><p class="contact-success" role="status" aria-live="polite"></p></form></section></div>`}
function faq(){const questions=[["How do I rate a movie or game?","Open its Details page and choose a rating from 1 to 10."],["What is the difference between Library and Wishlist?","Library contains movies you have watched or games you have played, while Wishlist or Watchlist contains titles you want to experience later."],["How do I write a review?","Open the title's Details page and use Review or Log."],["How do I create a custom list?","Open Lists from your profile menu and select Create New List."],["How do I add friends?","Open Friends, discover users, and send a friend request."],["Can I change my profile information?","Yes. Open Settings to update account, profile, and privacy information."]];return `<div class="page container info-page"><header class="page-head"><div><h1>FAQ</h1><p>Quick answers to common Frame &amp; Game questions.</p></div></header><div class="faq-list">${questions.map(([question,answer])=>`<section class="info-card"><h2>${question}</h2><p>${answer}</p></section>`).join("")}</div></div>`}
function bindContactForm(){const form=$("#contactForm");if(!form)return;form.onsubmit=event=>{event.preventDefault();const name=form.elements.name.value.trim(),email=form.elements.email.value.trim(),message=form.elements.message.value.trim(),errors={name:name?"":"Name is required",email:email?/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)?"":"Enter a valid email address":"Email is required",message:message?"":"Message is required"};Object.entries(errors).forEach(([field,error])=>{$(`[data-contact-error="${field}"]`,form).textContent=error});if(Object.values(errors).some(Boolean)){$(".contact-success",form).textContent="";return}form.reset();$(".contact-success",form).textContent="Thanks for contacting Frame & Game. Your message has been received.";toast("Message received")}}
const routes={home, movies:()=>catalog("movie"),games:()=>catalog("game"),"movie-details":params=>detail("movie",params.get("id")),"game-details":params=>detail("game",params.get("id")),login:()=>auth("login"),signup:()=>auth("signup"),profile,"user-profile":publicProfile,friends,history,reviews,library,wishlist,lists,"list-details":listDetails,settings,about,"how-it-works":howItWorks,contact,faq};
function render(){
 closeGlobalSearch();
 const raw=location.hash.slice(1)||"home",[path,query=""]=raw.split("?"),params=new URLSearchParams(query);
 let route=path,requiresLogin=protectedRoutes.has(route)&&!loggedIn,loginMessage=path==="history"?"Please log in to view your history":"Please log in to continue";
 if(requiresLogin){route="login";window.history.replaceState(null,"","#login")}
 app.innerHTML=(routes[route]||home)(params); window.scrollTo(0,0);
 $$(".nav-links a").forEach(a=>a.classList.toggle("active",a.getAttribute("href")==="#"+route));
 bindDynamic();
 if(route==="profile"){loadProfile();loadProfileStats();loadRecentActivity()}
 if(route==="user-profile")loadPublicProfile();
 if(route==="settings"){loadAccountSettings();loadFavoriteGenres()}
 if(route==="lists")loadLists();
 if(route==="list-details"&&!listsLoaded)loadLists().then(()=>{if(location.hash.split("?")[0]==="#list-details")render()});
 if(requiresLogin)toast(loginMessage);
}
function clearAuthErrors(form){$$(".field-error",form).forEach(error=>error.textContent="");$$("[data-field]",form).forEach(field=>field.classList.remove("invalid"));$(".auth-error",form).textContent=""}
function setAuthFieldError(form,name,message){const field=$(`[data-field="${name}"]`,form);if(!field)return;field.classList.add("invalid");$(".field-error",field).textContent=message}
async function handleAuthSubmit(event){
 event.preventDefault();
 const form=event.currentTarget,mode=form.dataset.authMode,data=new FormData(form);
 clearAuthErrors(form);
 const identifier=String(data.get("email")||"").trim(),email=mode==="signup"?identifier.toLowerCase():identifier,password=String(data.get("password")||"");
 let invalid=false;
 if(!email){setAuthFieldError(form,"email","Email is required.");invalid=true}
 else if((mode==="signup"||email.includes("@"))&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){setAuthFieldError(form,"email","Enter a valid email address.");invalid=true}
 if(!password){setAuthFieldError(form,"password","Password is required.");invalid=true}
 if(mode==="signup"){
  const fullName=String(data.get("fullName")||"").trim(),username=String(data.get("username")||"").trim(),confirmPassword=String(data.get("confirmPassword")||"");
  if(!fullName){setAuthFieldError(form,"fullName","Full name is required.");invalid=true}
  if(!username){setAuthFieldError(form,"username","Username is required.");invalid=true}
  else if(username.length<3){setAuthFieldError(form,"username","Username must contain at least 3 characters.");invalid=true}
  if(password&&password.length<6){setAuthFieldError(form,"password","Password must contain at least 6 characters.");invalid=true}
  if(!confirmPassword){setAuthFieldError(form,"confirmPassword","Please confirm your password.");invalid=true}
  else if(password!==confirmPassword){setAuthFieldError(form,"confirmPassword","Passwords do not match.");invalid=true}
  if(data.get("terms")!=="on"){setAuthFieldError(form,"terms","You must agree to the Terms and Privacy Policy.");invalid=true}
  if(invalid){$(".invalid input",form)?.focus();return}
  const submitButton=$("button[type=submit]",form);
  submitButton.disabled=true;
  try{
   const response=await fetch("api/register.php",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({full_name:fullName,username,email,password})});
   const responseText=await response.text();
   let result;
   try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
   if(!result||typeof result.success!=="boolean"){throw new Error("Invalid server response")}
   if(!result.success){$(".auth-error",form).textContent=typeof result.message==="string"&&result.message.trim()?result.message:"Unable to create your account. Please try again.";return}
   if(!response.ok)throw new Error("Registration request failed");
   location.hash="login";toast(typeof result.message==="string"&&result.message.trim()?result.message:"Account created successfully");return;
  }catch{
   $(".auth-error",form).textContent="Unable to connect to the server. Please try again.";
  }finally{
   if(form.isConnected)submitButton.disabled=false;
  }
  return;
 }
 if(invalid){$(".invalid input",form)?.focus();return}
 const submitButton=$("button[type=submit]",form);
 submitButton.disabled=true;
 try{
  const response=await fetch("api/login.php",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password})});
  const responseText=await response.text();
  let result;
  try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
  if(!result||typeof result.success!=="boolean"){throw new Error("Invalid server response")}
  if(!result.success){$(".auth-error",form).textContent=typeof result.message==="string"&&result.message.trim()?result.message:"Invalid email or password";return}
  const backendUser=result.user;
  if(!response.ok||!backendUser||backendUser.id==null||typeof backendUser.full_name!=="string"||typeof backendUser.username!=="string"||typeof backendUser.email!=="string")throw new Error("Invalid server response");
  const storedUser={id:backendUser.id,full_name:backendUser.full_name,username:backendUser.username,email:backendUser.email};
  localStorage.setItem(USER_KEY,JSON.stringify(storedUser));
  createAuthSession(getStoredUser(),data.get("remember")==="on");location.hash="home";toast(typeof result.message==="string"&&result.message.trim()?result.message:"Login successful");
 }catch{
  $(".auth-error",form).textContent="Unable to connect to the server. Please try again.";
 }finally{
  if(form.isConnected)submitButton.disabled=false;
 }
}
function normalizeDetailReview(review,section){
 return {id:String(review.id),contentId:canonicalRatingMediaId(section.dataset.contentId),contentType:section.dataset.contentType,contentTitle:section.dataset.title,contentYear:Number(section.dataset.year)||null,contentImage:section.dataset.image||"",userId:String(review.user_id),fullName:review.full_name||"",username:review.username||review.full_name||"User",userInitials:initials(review.full_name||review.username||"User"),userImage:review.avatar||"",rating:review.rating==null?null:Number(review.rating),text:review.review_text||"",createdAt:review.created_at,updatedAt:review.updated_at||null,isMine:review.is_mine===true};
}
function normalizeProfileReview(review){
 const user=getActiveUser();return {id:String(review.id),contentId:canonicalRatingMediaId(review.media_id),contentType:review.type,contentTitle:review.title,contentYear:Number(review.release_year)||null,contentImage:review.image||"",userId:user?.email||"",fullName:user?.fullName||"",username:user?.username||"",userInitials:initials(user?.fullName||user?.username||"User"),userImage:"",rating:review.rating==null?null:Number(review.rating),text:review.review_text||"",createdAt:review.created_at,updatedAt:review.updated_at||null,isMine:true};
}
async function loadDetailReviews(section=$("#reviewsSection"),force=false){
 if(!section||(!force&&detailReviewLoadedSections.has(section)))return;
 detailReviewLoadedSections.add(section);const mediaId=canonicalRatingMediaId(section.dataset.contentId);
 try{
  const response=await fetch(`api/reviews.php?id=${encodeURIComponent(mediaId)}`,{credentials:"same-origin"}),responseText=await response.text();
  if(response.status===401){clearAuthSession();location.hash="login";return}
  let result;
  try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
  if(!response.ok||result?.success!==true||!Array.isArray(result.reviews))throw new Error("Invalid server response");
  const loaded=result.reviews.map(review=>normalizeDetailReview(review,section));reviewCache=reviewCache.filter(review=>review.contentId!==mediaId).concat(loaded);if(section.isConnected)renderDetailReviews();
 }catch(error){
  console.warn("Unable to load reviews.",error);if(section.isConnected){renderDetailReviews();toast("Unable to load reviews. Please try again.")}
 }
}
async function loadMyReviews(force=false){
 if(myReviewsRequest)return myReviewsRequest;
 myReviewsRequest=(async()=>{
  try{
   const response=await fetch("api/reviews.php?mine=1",{credentials:"same-origin"}),responseText=await response.text();
   if(response.status===401){clearAuthSession();location.hash="login";return}
   let result;
   try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
   if(!response.ok||result?.success!==true||!Array.isArray(result.reviews))throw new Error("Invalid server response");
   reviewCache=reviewCache.filter(review=>!review.isMine).concat(result.reviews.map(normalizeProfileReview));renderProfileReviews();
  }catch{toast("Unable to load your reviews. Please try again.")}
  finally{myReviewsRequest=null}
 })();
 return myReviewsRequest;
}
function renderDetailReviews(){
 const section=$("#reviewsSection");if(!section)return;
 const items=sortedReviews(getReviews().filter(r=>r.contentId===canonicalRatingMediaId(section.dataset.contentId)&&r.contentType===section.dataset.contentType)),rated=items.filter(review=>Number(review.rating)>=1);
 const average=rated.length?(rated.reduce((sum,r)=>sum+Number(r.rating),0)/rated.length).toFixed(1):null;
 $("#reviewsScore").innerHTML=items.length?`<strong>${average?`${average}/10`:"No ratings"}</strong><span>Based on ${items.length} review${items.length===1?"":"s"}</span>`:`<strong>No reviews yet.</strong><span>Be the first to review this ${section.dataset.contentType}.</span>`;
 $("#detailReviewList").innerHTML=sortedReviews(items,reviewSort).slice(0,visibleReviews).map(r=>reviewCard(r)).join("");
 $("#emptyReviews").textContent="";
 const more=$("#loadMoreReviews");more.hidden=items.length<=visibleReviews;
 const own=items.find(review=>isOwnReview(review)),write=$(".write-review"),action=$(".action-write-review");
 if(write)write.textContent=own?"Edit Your Review":"Write a Review";
 if(action)action.innerHTML=`<span aria-hidden="true">✎</span> ${own?"Edit Your Review":"Review or Log"}`;
 bindReviewAuthorLinks();
}
function bindReviewAuthorLinks(){
 const list=$("#detailReviewList");if(!list)return;
 $$(".review-author-avatar,.review-author-link",list).forEach(control=>control.onclick=event=>{event.preventDefault();event.stopPropagation();const userId=Number(control.dataset.reviewUserId),activeUserId=Number(getActiveUser()?.id);if(!Number.isInteger(userId)||userId<=0)return;if(Number.isInteger(activeUserId)&&userId===activeUserId)location.hash="profile";else openPublicProfile(userId)});
}
function openReviewModal(review=null){
 if(!requireDetailLogin("Please log in to write a review"))return;
 const section=$("#reviewsSection");
 if(!review&&section)review=getReviews().find(item=>item.contentId===canonicalRatingMediaId(section.dataset.contentId)&&item.contentType===section.dataset.contentType&&isOwnReview(item))||null;
 modalReturnFocus=document.activeElement;
 app.insertAdjacentHTML("beforeend",reviewModal(review));
 document.body.classList.add("modal-open");
 const modal=$("#reviewModal"),text=$("#reviewText");
 text.oninput=()=>$("#reviewCount").textContent=`${text.value.length}/1000`;
 $(".review-modal-close",modal).onclick=closeReviewModal;$(".cancel-review",modal).onclick=closeReviewModal;
 $(".log-review-media",modal).onclick=()=>logFromReviewModal(modal);
 $("#reviewForm").onsubmit=submitReview;
 $(".review-modal-close",modal).focus();
}
function closeReviewModal(){
 $("#reviewModal")?.remove();document.body.classList.remove("modal-open");
 modalReturnFocus?.focus();modalReturnFocus=null;
}
async function logFromReviewModal(modal=$("#reviewModal")){
 if(!modal)return;const mediaId=canonicalRatingMediaId(modal.dataset.mediaId),item=getContentById(mediaId.split("-")[0],mediaId),button=$(".log-review-media",modal);
 if(!getActiveUser()){closeReviewModal();location.hash="login";toast("Please log in to log this title");return}
 if(!item){toast("This title could not be found.");return}
 button.disabled=true;const logged=await recordHistory(item);if(logged&&modal.isConnected)closeReviewModal();else if(button.isConnected)button.disabled=false;
}
async function submitReview(event){
 event.preventDefault();
 const modal=$("#reviewModal"),text=$("#reviewText").value.trim(),error=$(".form-error",modal),mediaId=canonicalRatingMediaId(modal.dataset.mediaId);
 if(!text){error.textContent="Review text is required.";return}
 if(text.length<10){error.textContent="Your review must contain at least 10 characters.";return}
 if(!getActiveUser()){closeReviewModal();location.hash="login";toast("Please log in to write a review");return}
 if(!getContentById(mediaId.split("-")[0],mediaId)){error.textContent="This title could not be found.";return}
 const submitButton=$("button[type=submit]",modal);submitButton.disabled=true;
 try{
  const response=await fetch("api/reviews.php",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({media_id:mediaId,review_text:text})}),responseText=await response.text();
  if(response.status===401){clearAuthSession();closeReviewModal();location.hash="login";return}
  let result;
  try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
  if(result?.success===false){error.textContent=typeof result.message==="string"&&result.message.trim()?result.message:"Unable to save your review.";return}
  if(!response.ok||result?.success!==true)throw new Error("Invalid server response");
  closeReviewModal();toast(typeof result.message==="string"&&result.message.trim()?result.message:"Review saved successfully");
  const section=$("#reviewsSection");if(section){visibleReviews=Math.max(3,visibleReviews);await loadDetailReviews(section,true)}else await loadMyReviews(true);
 }catch{error.textContent="Unable to connect to the server. Please try again."}
 finally{if(submitButton.isConnected)submitButton.disabled=false}
}
function renderProfileReviews(){
 const list=$("#profileReviewList"),user=getActiveUser();if(!list||!user)return;
 const query=profileReviewSearch.trim().toLowerCase();
 let mine=getReviews().filter(review=>isOwnReview(review,user)&&review.contentTitle.toLowerCase().includes(query)&&(profileReviewType==="all"||review.contentType===profileReviewType));
 mine=sortedReviews(mine,profileReviewSort);
 list.innerHTML=mine.length?mine.map(review=>reviewCard(review,true)).join(""):`<div class="profile-empty"><h2>You haven’t written any reviews yet.</h2><p>Your movie and game reviews will appear here.</p><a class="btn" href="#movies">Explore Movies and Games</a></div>`;
 bindProfileReviewActions();
}
function bindProfileReviewActions(){
 $$(".edit-review").forEach(button=>button.onclick=()=>openReviewModal(getReviews().find(r=>r.id===button.dataset.reviewId)));
 $$(".delete-review").forEach(button=>button.onclick=()=>openDeleteReviewModal(button.dataset.reviewId));
 $$(".view-review-content").forEach(button=>button.onclick=event=>{event.stopPropagation();const review=getReviews().find(r=>r.id===button.dataset.reviewId);if(review)navigateToDetails(contentRecord(review.contentTitle,review.contentType))});
}
function openDeleteReviewModal(id){
 const review=getReviews().find(item=>item.id===id);
 if(!review||!isOwnReview(review))return;
 modalReturnFocus=document.activeElement;
 app.insertAdjacentHTML("beforeend",`<div class="modal open" id="deleteReviewModal" role="dialog" aria-modal="true" aria-labelledby="delete-review-title"><div class="modal-card"><span class="modal-icon" aria-hidden="true">×</span><h2 id="delete-review-title">Delete Review</h2><p>Are you sure you want to delete this review?</p><div class="modal-actions"><button class="btn ghost cancel-delete-review" type="button">Cancel</button><button class="btn danger confirm-delete-review" type="button">Delete</button></div></div></div>`);
 $(".cancel-delete-review").onclick=closeDeleteReviewModal;
 $(".confirm-delete-review").onclick=()=>deleteReview(id);
 $(".cancel-delete-review").focus();
}
function closeDeleteReviewModal(){
 $("#deleteReviewModal")?.remove();modalReturnFocus?.focus();modalReturnFocus=null;
}
async function deleteReview(id){
 const review=getReviews().find(r=>r.id===id);
 if(!review||!isOwnReview(review))return;
 const button=$(".confirm-delete-review");if(button)button.disabled=true;
 try{
  const response=await fetch("api/reviews.php",{method:"DELETE",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({media_id:canonicalRatingMediaId(review.contentId)})}),responseText=await response.text();
  if(response.status===401){clearAuthSession();closeDeleteReviewModal();location.hash="login";return}
  let result;
  try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
  if(result?.success===false){toast(typeof result.message==="string"&&result.message.trim()?result.message:"Unable to delete your review.");return}
  if(!response.ok||result?.success!==true)throw new Error("Invalid server response");
  reviewCache=reviewCache.filter(item=>item.id!==id);closeDeleteReviewModal();toast(typeof result.message==="string"&&result.message.trim()?result.message:"Review deleted successfully");
  const section=$("#reviewsSection");if(section)await loadDetailReviews(section,true);else await loadMyReviews(true);
 }catch{toast("Unable to connect to the server. Please try again.")}
 finally{if(button?.isConnected)button.disabled=false}
}
function renderListsPage(){
 const target=$("#listsResults"),user=getActiveUser();if(!target||!user)return;
 const query=listSearch.trim().toLowerCase(),items=getUserLists(user).filter(list=>`${list.name} ${list.description}`.toLowerCase().includes(query));
 target.innerHTML=items.length?`<div class="list-grid">${items.map(listCard).join("")}</div>`:`<div class="profile-empty"><h2>You haven’t created any lists yet.</h2><p>Create a list to organize movies and games your way.</p><button class="btn create-first-list" type="button">Create Your First List</button></div>`;
 bindListPageActions();
}
function bindListPageActions(){
 $$(".view-list").forEach(button=>button.onclick=()=>{selectList(button.dataset.listId);listItemSearch="";location.hash="list-details"});
 $$(".edit-list").forEach(button=>button.onclick=()=>openListEditor(getUserLists().find(list=>list.id===button.dataset.listId)));
 $$(".delete-list").forEach(button=>button.onclick=()=>openDeleteListModal(button.dataset.listId));
 const first=$(".create-first-list");if(first)first.onclick=()=>openListEditor();
}
function listEditorModal(list=null){
 return `<div class="review-modal list-modal" id="listEditorModal" role="dialog" aria-modal="true" aria-labelledby="list-editor-title"><form class="review-modal-card" id="listEditorForm" data-list-id="${list?esc(list.id):""}"><button class="review-modal-close close-list-editor" type="button" aria-label="Close list dialog">×</button><h2 id="list-editor-title">${list?"Edit List":"Create New List"}</h2><label for="listName">List Name</label><input class="input" id="listName" maxlength="80" value="${list?esc(list.name):""}" autocomplete="off"><label for="listDescription">Description <span class="optional">(optional)</span></label><textarea id="listDescription" maxlength="400" rows="5" placeholder="Describe this list...">${list?esc(list.description):""}</textarea><p class="form-error" role="alert"></p><div class="modal-actions"><button class="btn ghost cancel-list-editor" type="button">Cancel</button><button class="btn" type="submit">${list?"Save Changes":"Create List"}</button></div></form></div>`;
}
function openListEditor(list=null,reopenItem=null){
 if(!requireDetailLogin("Please log in to manage your lists"))return;
 closeListModals();modalReturnFocus=document.activeElement;
 app.insertAdjacentHTML("beforeend",listEditorModal(list));document.body.classList.add("modal-open");
 const modal=$("#listEditorModal");
 $(".close-list-editor",modal).onclick=()=>closeListModals();$(".cancel-list-editor",modal).onclick=()=>closeListModals();
 $("#listEditorForm",modal).onsubmit=event=>saveListEditor(event,reopenItem);
 $("#listName",modal).focus();
}
async function saveListEditor(event,reopenItem=null){
 event.preventDefault();
 const form=event.currentTarget,user=getActiveUser(),name=$("#listName",form).value.trim(),description=$("#listDescription",form).value.trim(),id=form.dataset.listId,error=$(".form-error",form);
 if(!user){closeListModals();location.hash="login";toast("Please log in to manage your lists");return}
 if(!name){error.textContent="List name is required.";return}
 if(name.length<3){error.textContent="List name must contain at least 3 characters.";return}
 const duplicate=getLists().some(list=>list.id!==id&&list.name.toLowerCase()===name.toLowerCase());
 if(duplicate){error.textContent="You already have a list with this name.";return}
 const submit=$("button[type=submit]",form);submit.disabled=true;
 try{const method=id?"PUT":"POST",body=id?{list_id:Number(id),name,description}:{name,description},response=await fetch("api/lists.php",{method,credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}),responseText=await response.text();if(response.status===401){clearAuthSession();closeListModals();location.hash="login";return}let result;try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}if(result?.success===false){error.textContent=typeof result.message==="string"&&result.message.trim()?result.message:"Unable to save this List.";return}if(!response.ok||result?.success!==true)throw new Error("Invalid server response");closeListModals();await loadLists(true);toast(typeof result.message==="string"&&result.message.trim()?result.message:id?"List updated successfully":"List created successfully");if(reopenItem)await openAddToListsModal(reopenItem);else if($("#listsResults"))renderListsPage();else render()}catch{error.textContent="Unable to connect to the server. Please try again."}finally{if(submit.isConnected)submit.disabled=false}
}
function openDeleteListModal(id){
 const list=getUserLists().find(item=>item.id===id);if(!list)return;
 modalReturnFocus=document.activeElement;
 app.insertAdjacentHTML("beforeend",`<div class="modal open" id="deleteListModal" role="dialog" aria-modal="true" aria-labelledby="delete-list-title"><div class="modal-card"><span class="modal-icon" aria-hidden="true">×</span><h2 id="delete-list-title">Delete List</h2><p>Are you sure you want to delete this list?</p><div class="modal-actions"><button class="btn ghost cancel-delete-list" type="button">Cancel</button><button class="btn danger confirm-delete-list" type="button">Delete</button></div></div></div>`);
 $(".cancel-delete-list").onclick=closeListModals;$(".confirm-delete-list").onclick=()=>deleteList(id);$(".cancel-delete-list").focus();
}
async function deleteList(id){
 if(!getActiveUser())return;const button=$(".confirm-delete-list");if(button)button.disabled=true;
 try{const response=await fetch("api/lists.php",{method:"DELETE",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({list_id:Number(id)})}),responseText=await response.text();if(response.status===401){clearAuthSession();closeListModals();location.hash="login";return}let result;try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}if(!response.ok||result?.success!==true)throw new Error("Invalid server response");listItemsCache.delete(String(id));closeListModals();await loadLists(true);toast(typeof result.message==="string"&&result.message.trim()?result.message:"List deleted successfully")}catch{toast("Unable to delete this List. Please try again.");if(button?.isConnected)button.disabled=false}
}
function addToListsModal(item,lists){
 return `<div class="review-modal list-modal" id="addToListsModal" role="dialog" aria-modal="true" aria-labelledby="add-lists-title"><form class="review-modal-card" id="addToListsForm"><button class="review-modal-close close-add-lists" type="button" aria-label="Close Add to Lists dialog">×</button><h2 id="add-lists-title">Add to Lists</h2><p class="review-content-title">${esc(item.title)}</p>${lists.length?`<div class="list-checks">${lists.map(list=>`<label><input type="checkbox" value="${esc(list.id)}" ${list.containsMedia?"checked":""}><span><b>${esc(list.name)}</b><small>${getLists().find(saved=>saved.id===list.id)?.itemCount||0} item${(getLists().find(saved=>saved.id===list.id)?.itemCount||0)===1?"":"s"}</small></span></label>`).join("")}</div>`:`<div class="list-modal-empty"><p>You haven’t created any lists yet.</p></div>`}<button class="text-link quick-create-list" type="button">＋ Create New List</button><div class="modal-actions"><button class="btn ghost cancel-add-lists" type="button">Cancel</button><button class="btn" type="submit" ${lists.length?"":"disabled"}>Save</button></div></form></div>`;
}
async function openAddToListsModal(item){
 if(!requireDetailLogin("Please log in to manage your lists"))return;
 const mediaId=canonicalRatingMediaId(item.id),lists=await loadMediaLists(mediaId,true);if(!lists)return;
 closeListModals();modalReturnFocus=document.activeElement;app.insertAdjacentHTML("beforeend",addToListsModal({...item,id:mediaId},lists));document.body.classList.add("modal-open");
 const modal=$("#addToListsModal");
 $(".close-add-lists",modal).onclick=closeListModals;$(".cancel-add-lists",modal).onclick=closeListModals;
 $(".quick-create-list",modal).onclick=()=>openListEditor(null,item);
 $("#addToListsForm",modal).onsubmit=event=>saveItemListSelections(event,item);
 ($("input",modal)||$(".quick-create-list",modal)).focus();
}
async function saveItemListSelections(event,item){
 event.preventDefault();
 const user=getActiveUser();if(!user){closeListModals();location.hash="login";toast("Please log in to manage your lists");return}
 const mediaId=canonicalRatingMediaId(item.id),selected=new Set($$('input[type="checkbox"]:checked',event.currentTarget).map(input=>input.value)),confirmed=mediaListsCache.get(mediaId)||[],changes=confirmed.filter(list=>selected.has(list.id)!==list.containsMedia),submit=$("button[type=submit]",event.currentTarget);submit.disabled=true;
 try{for(const list of changes){const method=selected.has(list.id)?"POST":"DELETE",response=await fetch("api/list_items.php",{method,credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({list_id:Number(list.id),media_id:mediaId})}),responseText=await response.text();if(response.status===401){clearAuthSession();closeListModals();location.hash="login";return}let result;try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}if(!response.ok||result?.success!==true)throw new Error("Invalid server response")};await loadMediaLists(mediaId,true);await loadLists(true);for(const list of changes)await loadListItems(list.id,true);closeListModals();toast("Lists updated successfully")}catch{toast("Unable to update your Lists. Confirmed selections were retained.");await openAddToListsModal(item)}finally{if(submit.isConnected)submit.disabled=false}
}
function closeListModals(){
 $("#listEditorModal")?.remove();$("#addToListsModal")?.remove();$("#deleteListModal")?.remove();document.body.classList.remove("modal-open");
 modalReturnFocus?.focus();modalReturnFocus=null;
}
function openDeleteAccountModal(){
 modalReturnFocus=document.activeElement;app.insertAdjacentHTML("beforeend",`<div class="review-modal" id="deleteAccountModal" role="dialog" aria-modal="true" aria-labelledby="delete-account-title"><form class="review-modal-card" id="deleteAccountForm"><button class="review-modal-close close-delete-account" type="button" aria-label="Close delete account dialog">×</button><h2 id="delete-account-title">Delete Account</h2><p class="review-content-title">This action cannot be undone.</p><label for="deleteAccountPassword">Current Password</label><input class="input" id="deleteAccountPassword" type="password" autocomplete="current-password"><p class="form-error" role="alert"></p><div class="modal-actions"><button class="btn ghost cancel-delete-account" type="button">Cancel</button><button class="btn danger confirm-delete-account" type="submit">Delete Account</button></div></form></div>`);document.body.classList.add("modal-open");
 const modal=$("#deleteAccountModal");$(".close-delete-account",modal).onclick=closeDeleteAccountModal;$(".cancel-delete-account",modal).onclick=closeDeleteAccountModal;$("#deleteAccountForm",modal).onsubmit=deleteAccount;$("#deleteAccountPassword",modal).focus();
}
function closeDeleteAccountModal(){$("#deleteAccountModal")?.remove();document.body.classList.remove("modal-open");modalReturnFocus?.focus();modalReturnFocus=null}
async function deleteAccount(event){
 event.preventDefault();const form=event.currentTarget,password=$("#deleteAccountPassword",form).value,error=$(".form-error",form),button=$(".confirm-delete-account",form);error.textContent="";
 if(!password){error.textContent="Current password is required.";$("#deleteAccountPassword",form).focus();return}
 button.disabled=true;
 try{const response=await fetch("api/delete_account.php",{method:"DELETE",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({password})}),responseText=await response.text();if(response.status===401){clearAuthSession();closeDeleteAccountModal();location.hash="login";return}let result;try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}if(result?.success===false){error.textContent=typeof result.message==="string"&&result.message.trim()?result.message:"Unable to delete account";return}if(!response.ok||result?.success!==true)throw new Error("Invalid server response");const message=typeof result.message==="string"&&result.message.trim()?result.message:"Account deleted successfully";closeDeleteAccountModal();clearAuthSession();location.hash="login";toast(message)}catch{error.textContent="Unable to connect to the server. Please try again."}finally{if(button.isConnected)button.disabled=false}
}
function renderListItems(){
 const target=$("#listItemsResults"),list=getSelectedList();if(!target||!list)return;
 const query=listItemSearch.trim().toLowerCase(),items=list.items.filter(item=>item.title.toLowerCase().includes(query));
 target.innerHTML=items.length?`<div class="list-items-grid">${items.map(item=>listItemCard(item,list.id)).join("")}</div>`:`<div class="profile-empty"><h2>${list.items.length?"No matching items.":"This list is empty."}</h2><p>${list.items.length?"Try another search.":"Add movies or games from their details pages."}</p>${list.items.length?"":`<a class="btn" href="#movies">Explore Movies and Games</a>`}</div>`;
 enhanceStandalonePosterCovers(target);
 bindListItemActions();
}
function bindListItemActions(){
 $$(".view-list-item").forEach(button=>button.onclick=event=>{event.stopPropagation();const list=getUserLists().find(item=>item.id===button.dataset.listId),saved=list?.items.find(item=>item.id===button.dataset.itemId);if(saved)navigateToDetails(saved)});
 $$(".remove-list-item").forEach(button=>button.onclick=event=>{event.stopPropagation();removeItemFromList(button.dataset.listId,button.dataset.itemId)});
}
async function removeItemFromList(listId,itemId){
 try{const response=await fetch("api/list_items.php",{method:"DELETE",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({list_id:Number(listId),media_id:canonicalRatingMediaId(itemId)})}),responseText=await response.text();if(response.status===401){clearAuthSession();location.hash="login";return}let result;try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}if(!response.ok||result?.success!==true)throw new Error("Invalid server response");await loadListItems(listId,true);await loadLists(true);render();toast(typeof result.message==="string"&&result.message.trim()?result.message:"Removed from list")}catch{toast("Unable to remove this item. Please try again.")}
}
function trapReviewFocus(event){
 const modal=$("#reviewModal");if(!modal)return;
 if(event.key==="Escape"){event.preventDefault();closeReviewModal();return}
 if(event.key!=="Tab")return;
 const focusable=$$('button,textarea,[href],input,select,[tabindex]:not([tabindex="-1"])',modal).filter(el=>!el.disabled);
 if(!focusable.length)return;
 const first=focusable[0],last=focusable.at(-1);
 if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
 else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
}
function trapAuxiliaryModalFocus(event){
 const modal=$("#listEditorModal")||$("#addToListsModal")||$("#deleteReviewModal")||$("#deleteListModal")||$("#deleteAccountModal")||$("#removeAvatarModal")||$("#removeFriendModal")||$("#clearHistoryModal")||$("#signOutModal.open");if(!modal||event.key!=="Tab")return;
 const focusable=$$('button,input,textarea,select,[href],[tabindex]:not([tabindex="-1"])',modal).filter(element=>!element.disabled);
 if(!focusable.length)return;
 const first=focusable[0],last=focusable.at(-1);
 if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
 else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
}
function itemFromCard(card){const type=card?.dataset.type,id=canonicalRatingMediaId(card?.dataset.contentId||"");return getContentById(type,id)||contentRecord(card?.dataset.contentTitle||"",type)}
function enhancePosterCovers(root=document){$$(".media-card .cover",root).forEach(cover=>{if($(".poster-copy,.generated-poster",cover))return;const item=itemFromCard(cover.closest(".media-card")),poster=posterVisual(item),generated=generatedPoster(item);cover.classList.add(...poster.className.split(" "));if(generated)cover.classList.add("has-generated-poster");poster.style.split(";").filter(Boolean).forEach(rule=>{const [name,value]=rule.split(":");cover.style.setProperty(name,value)});cover.insertAdjacentHTML("afterbegin",generated||posterCopy(item))})}
function bindMediaCardActions(root=document){
 enhancePosterCovers(root);
 $$(".wishlist-card-toggle",root).forEach(button=>button.onclick=event=>{event.stopPropagation();toggleWishlist(itemFromCard(button.closest(".media-card")))});
 $$(".wishlist-menu-action",root).forEach(button=>button.onclick=event=>{event.stopPropagation();toggleWishlist(itemFromCard(button.closest(".media-card")))});
 $$(".card-like",root).forEach(button=>button.onclick=event=>{event.stopPropagation();toggleContentLike(itemFromCard(button.closest(".media-card")))});
 $$(".more-btn",root).forEach(button=>button.onclick=event=>{event.stopPropagation();const menu=button.closest(".cover").querySelector(".action-menu");$$(".action-menu.open").filter(open=>open!==menu).forEach(open=>open.classList.remove("open"));menu.classList.toggle("open")});
 $$("[data-detail]",root).forEach(button=>button.onclick=event=>{event.stopPropagation();navigateToDetails(itemFromCard(button.closest(".media-card")))});
 $$(".card-rate-action,.card-review-action",root).forEach(button=>button.onclick=event=>{event.stopPropagation();navigateToDetails(itemFromCard(button.closest(".media-card")))});
 $$(".card-add-lists-action",root).forEach(button=>button.onclick=event=>{event.stopPropagation();openAddToListsModal(itemFromCard(button.closest(".media-card")))});
 $$(".card-show-lists-action",root).forEach(button=>button.onclick=event=>{event.stopPropagation();if(requireDetailLogin("Please log in to manage your lists"))location.hash="lists"});
}
function syncWishlistControls(){
 $$(".media-card").forEach(card=>{
  const saved=isWishlisted(canonicalRatingMediaId(card.dataset.contentId)),heart=$(".wishlist-card-toggle",card),menu=$(".wishlist-menu-action",card);
  if(heart){heart.classList.toggle("active",saved);heart.textContent=saved?"♥":"♡";heart.setAttribute("aria-pressed",saved);heart.setAttribute("aria-label",saved?"Remove from Wishlist":"Add to Wishlist")}
  if(menu)menu.textContent=saved?(card.dataset.type==="movie"?"Remove from Watchlist":"Remove from Wishlist"):(card.dataset.type==="movie"?"Add to Watchlist":"Add to Wishlist");
 });
 const detailsCard=$(".details-actions-card"),button=detailsCard?$(".wishlist-btn",detailsCard):null;
 if(button){
  const saved=isWishlisted(canonicalRatingMediaId(detailsCard.dataset.contentId)),movie=detailsCard.dataset.contentType==="movie";
  button.classList.toggle("active",saved);button.setAttribute("aria-pressed",saved);
  $(".action-icon",button).textContent=saved?"✓":"＋";button.lastElementChild.textContent=saved?(movie?"In Watchlist":"In Wishlist"):(movie?"Watchlist":"Wishlist");
 }
}
async function removeWishlistItem(id){const item=getWishlist().find(saved=>saved.id===canonicalRatingMediaId(id));if(item&&await toggleWishlist(item,false)===false&&location.hash.split("?")[0]==="#wishlist")render()}
function syncLibraryControls(){
 const detailsCard=$(".details-actions-card"),button=detailsCard?$(".played-btn",detailsCard):null;if(!button)return;
 const active=isInLibrary(canonicalRatingMediaId(detailsCard.dataset.contentId)),movie=detailsCard.dataset.contentType==="movie";
 button.classList.toggle("active",active);button.setAttribute("aria-pressed",active);
 $(".action-icon",button).textContent=active?"✓":movie?"▷":"○";button.lastElementChild.textContent=movie?(active?"Watched":"Watch"):"Played";
}
function bindLibraryCards(){
 $$("[data-library-remove]").forEach(button=>button.onclick=async()=>{const item=getLibrary().find(saved=>saved.id===canonicalRatingMediaId(button.dataset.libraryRemove));if(item&&await toggleLibrary(item,false)===false&&$("#libraryResults"))renderLibraryResults()});
 $$("[data-library-view]").forEach(button=>button.onclick=event=>{event.stopPropagation();const item=getLibrary().find(saved=>saved.id===button.dataset.libraryView);if(item)navigateToDetails(item)});
}
function renderLibraryResults(){
 const results=$("#libraryResults");if(!results)return;
 let items=getLibrary().filter(item=>item.title.toLowerCase().includes(librarySearch.toLowerCase()));
 if(libraryType!=="all")items=items.filter(item=>item.contentType===libraryType);
 items.sort((a,b)=>librarySort==="title"?a.title.localeCompare(b.title):librarySort==="rating"?Number(b.rating)-Number(a.rating):new Date(b.addedAt)-new Date(a.addedAt));
 const section=(title,type)=>{if(libraryType!=="all"&&libraryType!==type)return"";const list=items.filter(item=>item.contentType===type);return `<section class="section library-section"><div class="section-head"><h2>${title}</h2></div>${list.length?`<div class="library-grid">${list.map(libraryCard).join("")}</div>`:libraryEmpty(type)}</section>`};
 results.innerHTML=section("Movies","movie")+section("Games","game");enhanceStandalonePosterCovers(results);bindLibraryCards();
}
function enhanceStandalonePosterCovers(root=document){$$('.library-cover,.wishlist-cover,.list-item-cover',root).forEach(cover=>{if($(".generated-poster,.local-poster-image",cover))return;const card=cover.closest(".library-card,.wishlist-card,.list-item-card"),id=card?.dataset.libraryId||card?.dataset.wishlistId||$("[data-item-id]",card)?.dataset.itemId,item=mediaCatalog.find(media=>media.id===canonicalRatingMediaId(id));if(!item)return;cover.insertAdjacentHTML("afterbegin",generatedPoster(item,`saved-${item.id}`))})}
function bindDynamic(){
 hydrateProfileIdentity();hydrateProfileEditor();hydrateAccountSettings();
 bindContactForm();
 bindMediaCardActions(app);
 enhanceStandalonePosterCovers(app);
 $$("[data-top]").forEach(b=>b.onclick=()=>{topMode=b.dataset.top;$("#topCards").innerHTML=cards(topMode==="movies"?"movie":"game",8);$$("[data-top]").forEach(x=>x.classList.toggle("active",x===b));bindDynamic()});
 const detailsCard=$(".details-actions-card");
 if(detailsCard){
  $$("[data-detail-rating]",detailsCard).forEach(button=>{
   button.onclick=()=>toggleDetailRating(detailsCard,Number(button.dataset.detailRating));
  });
  loadDetailRating(detailsCard);
  loadDetailWishlistState(detailsCard);
  loadDetailLibraryState(detailsCard);
  loadDetailLikeState(detailsCard);
  $(".like-btn",detailsCard).onclick=()=>toggleDetailLike(detailsCard);
  $(".played-btn",detailsCard).onclick=()=>toggleLibrary(getDetailContent(detailsCard.dataset.contentType));
  $(".wishlist-btn",detailsCard).onclick=()=>toggleWishlist(getDetailContent(detailsCard.dataset.contentType));
  $(".action-add-lists",detailsCard).onclick=()=>openAddToListsModal(getDetailContent(detailsCard.dataset.contentType));
  $(".action-share",detailsCard).onclick=()=>shareContent(getDetailContent(detailsCard.dataset.contentType));
 }
 $$(".choice").forEach(b=>b.onclick=()=>b.classList.toggle("active"));
 const form=$("#authForm");if(form)form.onsubmit=handleAuthSubmit;
 const forgot=$(".forgot-password-demo");if(forgot)forgot.onclick=event=>{event.preventDefault();toast("Password recovery is not available in this frontend demo")};
 $$(".password-toggle").forEach(b=>b.onclick=()=>{const i=b.previousElementSibling,show=i.type==="password";i.type=show?"text":"password";b.setAttribute("aria-label",show?"Hide password":"Show password")});
 $$("[data-nav]").forEach(b=>b.onclick=()=>location.hash=b.dataset.nav);
 const editProfile=$("[data-edit-profile]");if(editProfile)editProfile.onclick=()=>{settingsStartTab="profile";location.hash="settings"};
 const saveProfile=$("#saveProfileIdentity");if(saveProfile)saveProfile.onclick=saveProfileSettings;
 const accountForm=$("#accountIdentityForm");if(accountForm)accountForm.onsubmit=saveAccountIdentity;
 const passwordForm=$("#passwordSettingsForm");if(passwordForm)passwordForm.onsubmit=changeAccountPassword;
 $$(".demo-control").forEach(button=>button.onclick=()=>toast("This control is available in the frontend demo only"));
 bindAvatarUpload();
 const removeAvatarButton=$(".remove-avatar");if(removeAvatarButton)removeAvatarButton.onclick=openRemoveAvatarModal;syncAvatarRemoveControl();
 bindPrivacyControls();
 const deleteAccountButton=$(".delete-account");if(deleteAccountButton)deleteAccountButton.onclick=openDeleteAccountModal;
 const friendGrid=$("#friendGrid");if(friendGrid){$$("[data-friend-tab]").forEach(button=>button.onclick=()=>{friendMode=button.dataset.friendTab;friendSearch="";$("#friendSearch").value="";$$("[data-friend-tab]").forEach(tab=>tab.classList.toggle("active",tab===button));renderFriends();loadFriends(friendMode)});const search=$("#friendSearch");search.oninput=event=>{friendSearch=event.target.value;if(friendMode!=="discover"){renderFriends();return}if(friendSearchTimer)clearTimeout(friendSearchTimer);friendSearchTimer=setTimeout(()=>loadFriends("discover",friendSearch,true),300)};renderFriends();loadFriends(friendMode)}
 $$("[data-settings]").forEach(b=>b.onclick=()=>{settingsStartTab=b.dataset.settings;$$("[data-settings]").forEach(x=>x.classList.toggle("active",x===b));$$(".settings-section").forEach(x=>x.classList.toggle("active",x.id===b.dataset.settings))});
 bindCatalogControls();
 const reviewSection=$("#reviewsSection");
 if(reviewSection){
  visibleReviews=3;reviewSort="newest";renderDetailReviews();
  $(".write-review").onclick=e=>openReviewModal();$(".action-write-review").onclick=e=>openReviewModal();
  $("#reviewSort").onchange=e=>{reviewSort=e.target.value;visibleReviews=3;renderDetailReviews()};
  $("#loadMoreReviews").onclick=()=>{visibleReviews+=3;renderDetailReviews()};
  loadDetailReviews(reviewSection);
 }
 const historyResults=$("#historyResults");
 if(historyResults){
  $("#historyType").value=historyType;$("#historySort").value=historySort;
  $("#historySearch").oninput=event=>{historySearch=event.target.value;renderHistoryResults()};
  $("#historyType").onchange=event=>{historyType=event.target.value;renderHistoryResults()};
  $("#historySort").onchange=event=>{historySort=event.target.value;renderHistoryResults()};
  $(".clear-history").onclick=openClearHistoryModal;renderHistoryResults();loadHistory();
 }
 const profileReviewList=$("#profileReviewList");
 if(profileReviewList){
  $("#profileReviewType").value=profileReviewType;$("#profileReviewSort").value=profileReviewSort;
  $("#profileReviewSearch").oninput=e=>{profileReviewSearch=e.target.value;renderProfileReviews()};
  $("#profileReviewType").onchange=e=>{profileReviewType=e.target.value;renderProfileReviews()};
  $("#profileReviewSort").onchange=e=>{profileReviewSort=e.target.value;renderProfileReviews()};
  renderProfileReviews();loadMyReviews();
 }
 $$("[data-wishlist-remove]").forEach(button=>button.onclick=()=>removeWishlistItem(button.dataset.wishlistRemove));
 $$("[data-wishlist-view]").forEach(button=>button.onclick=event=>{event.stopPropagation();const item=getWishlist().find(saved=>saved.id===button.dataset.wishlistView);if(item)navigateToDetails(item)});
 const libraryResults=$("#libraryResults");
 if(libraryResults){
  $("#libraryType").value=libraryType;$("#librarySort").value=librarySort;
  $("#librarySearch").oninput=e=>{librarySearch=e.target.value;renderLibraryResults()};
  $("#libraryType").onchange=e=>{libraryType=e.target.value;renderLibraryResults()};
  $("#librarySort").onchange=e=>{librarySort=e.target.value;renderLibraryResults()};
  renderLibraryResults();
 }
 const listsResults=$("#listsResults");
 if(listsResults){
  $("#listSearch").oninput=e=>{listSearch=e.target.value;renderListsPage()};
  $(".create-list").onclick=()=>openListEditor();
  renderListsPage();
 }
 const listItemsResults=$("#listItemsResults");
 if(listItemsResults){
  $("#listItemSearch").oninput=e=>{listItemSearch=e.target.value;renderListItems()};
  renderListItems();loadSelectedListItems();
 }
 syncWishlistControls();
 syncLibraryControls();
 syncDetailLikeControl();
 if(loggedIn&&getActiveUser())loadWishlist();
 if(loggedIn&&getActiveUser())loadLibrary();
 if(loggedIn&&getActiveUser())loadLikes();
}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),1800)}
$(".search-toggle").onclick=openGlobalSearch;
$(".search-close").onclick=closeGlobalSearch;
$("#globalSearchInput").oninput=renderGlobalSearchResults;
$("#globalSearchInput").onkeydown=handleGlobalSearchKeys;
function closeMobileMenu(){$(".nav-links").classList.remove("open");$(".menu-toggle").setAttribute("aria-expanded","false");$(".menu-toggle").setAttribute("aria-label","Open menu")}
function closeProfileMenu(){$(".profile-menu").classList.remove("open");$(".profile-trigger").setAttribute("aria-expanded","false")}
function openSignOutModal(){$("#signOutModal").classList.add("open");$(".modal-cancel").focus()}
function closeSignOutModal(){$("#signOutModal").classList.remove("open")}
async function handleSignOutConfirm(){
 const confirmButton=$(".modal-confirm");confirmButton.disabled=true;
 try{
  const response=await fetch("api/logout.php",{method:"POST",credentials:"same-origin"}),responseText=await response.text();
  let result;
  try{result=JSON.parse(responseText)}catch{throw new Error("Invalid server response")}
  if(!response.ok||!result||result.success!==true)throw new Error(typeof result?.message==="string"?result.message:"Logout failed");
  clearAuthSession();closeMobileMenu();closeProfileMenu();closeSignOutModal();location.hash="home";toast(typeof result.message==="string"&&result.message.trim()?result.message:"Logged out successfully");
 }catch{
  toast("Unable to sign out. Please try again.");
 }finally{
  confirmButton.disabled=false;
 }
}
$(".menu-toggle").setAttribute("aria-expanded","false");
$(".menu-toggle").onclick=()=>{const open=$(".nav-links").classList.toggle("open");$(".menu-toggle").setAttribute("aria-expanded",String(open));$(".menu-toggle").setAttribute("aria-label",open?"Close menu":"Open menu")};
$$(".nav-links a").forEach(link=>link.addEventListener("click",closeMobileMenu));
$(".mobile-signout").onclick=()=>{closeMobileMenu();openSignOutModal()};
$(".profile-trigger").onclick=()=>{const open=$(".profile-menu").classList.toggle("open");$(".profile-trigger").setAttribute("aria-expanded",String(open))};
$("#signOutBtn").onclick=openSignOutModal;
$(".modal-cancel").onclick=closeSignOutModal;
$(".modal-confirm").onclick=handleSignOutConfirm;
$(".back-top").onclick=()=>window.scrollTo({top:0,behavior:"smooth"});
const githubFooterLink=$("[data-footer-github]"),emailFooterLink=$("[data-footer-email]");
if(githubFooterLink)githubFooterLink.href=GITHUB_URL;
if(emailFooterLink)emailFooterLink.href=`mailto:${PROJECT_EMAIL}`;
$$("[data-demo-link]").forEach(link=>link.onclick=event=>{event.preventDefault();toast(`${link.textContent} is not available in this frontend demo`)});
document.addEventListener("click",e=>{if(!e.target.closest(".action-menu")&&!e.target.closest(".more-btn"))$$(".action-menu.open").forEach(x=>x.classList.remove("open"));if(!e.target.closest(".user-actions"))closeProfileMenu();if(!e.target.closest(".nav-links")&&!e.target.closest(".menu-toggle"))closeMobileMenu();if(!e.target.closest(".nav-search"))closeGlobalSearch()});
document.addEventListener("keydown",e=>{trapReviewFocus(e);trapAuxiliaryModalFocus(e);if(e.key==="Escape"){closeGlobalSearch();closeRemoveFriendModal();closeDeleteReviewModal();closeListModals();closeDeleteAccountModal();closeRemoveAvatarModal();closeClearHistoryModal();closeSignOutModal();closeProfileMenu();closeMobileMenu()}});
window.addEventListener("hashchange",()=>{if(authReady)render()});

let posterSvgCounter=0;
function generatedPoster(item){
 const id=canonicalRatingMediaId(item?.id||""),match=id.match(/^(movie|game)-(\d+)$/);if(!match)return"";
 const type=match[1],number=Number(match[2]);if(number<1||number>22)return"";
 const uid=`poster-${id}-${++posterSvgCounter}`,url=name=>`url(#${uid}-${name})`,game=type==="game";
 const wrap=art=>`<svg class="generated-poster" viewBox="0 0 300 450" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(item?.title||id)} fictional poster"><defs><linearGradient id="${uid}-bg" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${game?"#050719":"#020713"}"/><stop offset=".58" stop-color="${game?"#11143a":"#081329"}"/><stop offset="1" stop-color="#020307"/></linearGradient><radialGradient id="${uid}-glow"><stop stop-color="${game?"#657de8":"#e5bd56"}" stop-opacity=".5"/><stop offset="1" stop-color="${game?"#657de8":"#e5bd56"}" stop-opacity="0"/></radialGradient><linearGradient id="${uid}-accent" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${game?"#7ad4ee":"#f0cb69"}"/><stop offset="1" stop-color="${game?"#6545a8":"#6f5420"}"/></linearGradient></defs><rect width="300" height="450" fill="${url("bg")}"/>${art}</svg>`;
 if(id==="movie-1")return wrap(`<circle cx="222" cy="112" r="76" fill="${url("glow")}"/><circle cx="222" cy="112" r="42" fill="${url("accent")}"/><circle cx="209" cy="101" r="7" fill="#60491d" opacity=".22"/><circle cx="236" cy="127" r="10" fill="#60491d" opacity=".18"/><g fill="#fff7d5"><circle cx="28" cy="48" r="1"/><circle cx="73" cy="83" r="1.2"/><circle cx="132" cy="42" r=".8"/><circle cx="170" cy="76" r="1"/><circle cx="269" cy="51" r=".8"/><circle cx="44" cy="139" r=".7"/><circle cx="111" cy="118" r="1"/><circle cx="278" cy="175" r="1.1"/></g><g fill="none" stroke="#d9b85f" opacity=".42"><path d="M28 220 Q150 147 272 220"/><path d="M15 238 Q150 142 285 238" opacity=".65"/><path d="M3 258 Q150 133 297 258" opacity=".35"/></g><path d="M0 286 L58 266 94 275 142 246 187 271 233 253 300 281V450H0Z" fill="#030509"/><rect y="282" width="300" height="1" fill="${url("accent")}"/><g stroke="#d9b85f" fill="none" opacity=".7"><line x1="150" y1="247" x2="150" y2="287"/><line x1="140" y1="258" x2="160" y2="258"/><path d="M143 252 Q150 246 157 252"/><path d="M137 247 Q150 236 163 247"/></g><g stroke="#cda94d" opacity=".28"><line x1="24" y1="315" x2="74" y2="315"/><line x1="226" y1="315" x2="276" y2="315"/><rect x="24" y="307" width="4" height="4" fill="#cda94d"/><rect x="272" y="307" width="4" height="4" fill="#cda94d"/></g>`);
 const family=game?(number+2)%8:(number-1)%8,templates=[
  `<circle cx="224" cy="108" r="92" fill="${url("glow")}"/><circle cx="224" cy="108" r="48" fill="${url("accent")}"/><g fill="#fff" opacity=".7"><circle cx="40" cy="52" r="1"/><circle cx="92" cy="118" r="1.4"/><circle cx="151" cy="61" r=".8"/><circle cx="264" cy="177" r="1"/></g><path d="M0 310L72 274l49 20 49-63 48 55 82-30v194H0Z" fill="#040609"/>`,
  `<rect x="28" y="34" width="244" height="382" fill="#07090d" stroke="${url("accent")}" opacity=".8"/><path d="M48 75H252M48 112H205M95 149H252" stroke="#e8d9a5" opacity=".2"/><circle cx="118" cy="226" r="78" fill="${url("glow")}"/><path d="M70 390L130 188l34 74 66-126-40 254Z" fill="#020305" stroke="${url("accent")}"/>`,
  `<circle cx="150" cy="184" r="112" fill="${url("glow")}"/><path d="M0 300L54 236l48 29 54-112 55 108 38-41 51 80v150H0Z" fill="#070b0c"/><path d="M18 333Q150 292 282 333" fill="none" stroke="${url("accent")}" stroke-width="3"/>`,
  `<path d="M0 185Q75 125 150 185T300 185V450H0Z" fill="#0b2130"/><path d="M0 230Q75 170 150 230T300 230" fill="none" stroke="${url("accent")}" stroke-width="8" opacity=".65"/><path d="M0 285Q75 225 150 285T300 285" fill="none" stroke="#66a4bb" stroke-width="3"/><circle cx="65" cy="92" r="54" fill="${url("glow")}"/>`,
  `<g fill="none" stroke="${url("accent")}" opacity=".5"><path d="M25 360L82 112h136l57 248"/><path d="M48 360L104 148h92l56 212"/><line x1="28" y1="314" x2="272" y2="314"/><line x1="40" y1="268" x2="260" y2="268"/></g><circle cx="150" cy="188" r="94" fill="${url("glow")}"/><rect x="116" y="142" width="68" height="136" fill="#05070b" stroke="${url("accent")}"/>`,
  `<circle cx="238" cy="92" r="70" fill="${url("glow")}"/><path d="M0 278C65 238 107 305 168 269s87-8 132-42v223H0Z" fill="#17100a"/><path d="M0 309C62 275 112 329 177 298s90-14 123-40" fill="none" stroke="${url("accent")}"/><g stroke="#e8c66d" opacity=".28"><line x1="36" y1="120" x2="115" y2="360"/><line x1="264" y1="145" x2="191" y2="360"/></g>`,
  `<g fill="none" stroke="${url("accent")}"><polygon points="150,55 264,145 220,310 80,310 36,145" opacity=".7"/><polygon points="150,105 218,160 192,260 108,260 82,160" opacity=".45"/><circle cx="150" cy="190" r="118" fill="${url("glow")}" stroke="none"/></g><path d="M32 372L150 246l118 126" fill="#050609" stroke="${url("accent")}"/>`,
  `<circle cx="150" cy="176" r="96" fill="${url("glow")}"/><path d="M0 450V250l28-90 20 90 25-128 28 128 31-166 30 166 29-115 24 115 28-155 29 155 28-106 20 106v200Z" fill="#030706"/><path d="M0 330L82 286l47 25 54-47 117 66" fill="none" stroke="${url("accent")}" opacity=".6"/>`
 ];
 return wrap(templates[family]);
}
initializeApp();
