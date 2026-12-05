/* Naitan YTB Engine Bundle (MIT) - Gerado automaticamente por build-motor.ps1 */
(function () {
  "use strict";
  // === 01-config.js ===
/*
 * Naitan YTB Engine (MIT) - Configuracao e perfis de cliente InnerTube.
 */
var ENGINE_META = {
  engineVersion: 2026120410,
  engineVersionName: "1.0.1",
  bridgeApi: 1
};

var SEARCH_CLIENT = {
  clientName: "WEB_REMIX",
  clientVersion: "1.20250317.01.00",
  hl: "pt",
  gl: "BR",
  origin: "https://music.youtube.com",
  userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36"
};

var SEARCH_FILTERS = {
  SONGS: "EgWKAQIIAWoKEAkQBRAKEAMQBA==",
  VIDEOS: "EgWKAQIQAWoKEAkQBRAKEAMQBA==",
  PLAYLISTS: "EgeKAQQoAEABagoQAxAEEAkQBRAK"
};

var PLAYER_CLIENTS = [
  {
    id: "92",
    clientName: "IOS_PRODUCER",
    clientVersion: "0.147.945",
    deviceMake: "Apple",
    deviceModel: "iPhone16,2",
    osName: "iPhone",
    osVersion: "18.3.2.22D82",
    userAgent: "com.google.ios.youtubeproducer/0.147.945 (iPhone16,2; U; CPU iOS 18_3_2 like Mac OS X;)"
  },
  {
    id: "7",
    clientName: "TVHTML5",
    clientVersion: "7.20260707.07.00",
    userAgent: "Mozilla/5.0 (ChromiumStylePlatform) Cobalt/25.lts.30.1034943-gold (unlike Gecko), Unknown_TV_Unknown_0/Unknown (Unknown, Unknown)"
  },
  {
    id: "3",
    clientName: "ANDROID",
    clientVersion: "21.26.364",
    androidSdkVersion: 30,
    osName: "Android",
    osVersion: "11",
    userAgent: "com.google.android.youtube/21.26.364 (Linux; U; Android 11) gzip"
  },
  {
    id: "5",
    clientName: "IOS",
    clientVersion: "21.26.4",
    deviceMake: "Apple",
    deviceModel: "iPhone16,2",
    osName: "iPhone",
    osVersion: "18.3.2.22D82",
    userAgent: "com.google.ios.youtube/21.26.4 (iPhone16,2; U; CPU iOS 18_3_2 like Mac OS X;)"
  }
];
  // === 02-cipher.js ===
/*
 * Naitan YTB Engine (MIT) - Decifragem dinamica de signatureCipher e parametro n via base.js em V8.
 */
var cachedPlayerJs = {
  jsUrl: "",
  sigFn: null,
  nFn: null
};

function nativeHttp(method, url, headers, body) {
  var bridge = window.NaitanNativeBridge;
  if (!bridge || typeof bridge.httpRequest !== "function") {
    throw new Error("NaitanNativeBridge.httpRequest indisponivel");
  }
  var reqJson = JSON.stringify({
    method: method || "GET",
    url: url,
    headers: headers || {},
    body: body || ""
  });
  var rawResp = bridge.httpRequest(reqJson);
  var resp = JSON.parse(rawResp);
  if (!resp || !resp.ok) {
    throw new Error((resp && resp.error) ? resp.error : ("HTTP " + (resp ? resp.status : 0)));
  }
  return resp.body || "";
}

function parseQueryParams(qs) {
  var map = {};
  if (!qs) return map;
  var pairs = qs.split("&");
  for (var i = 0; i < pairs.length; i++) {
    var idx = pairs[i].indexOf("=");
    if (idx > 0) {
      var k = decodeURIComponent(pairs[i].slice(0, idx).replace(/\+/g, " "));
      var v = decodeURIComponent(pairs[i].slice(idx + 1).replace(/\+/g, " "));
      map[k] = v;
    }
  }
  return map;
}

function setUrlParam(urlStr, paramName, paramValue) {
  var hashIdx = urlStr.indexOf("#");
  var base = hashIdx >= 0 ? urlStr.slice(0, hashIdx) : urlStr;
  var qIdx = base.indexOf("?");
  var path = qIdx >= 0 ? base.slice(0, qIdx) : base;
  var qs = qIdx >= 0 ? base.slice(qIdx + 1) : "";
  var parts = qs ? qs.split("&") : [];
  var updated = [];
  var found = false;
  var encKey = encodeURIComponent(paramName);
  var encVal = encodeURIComponent(paramValue);
  for (var i = 0; i < parts.length; i++) {
    if (!parts[i]) continue;
    var eqIdx = parts[i].indexOf("=");
    var key = eqIdx >= 0 ? parts[i].slice(0, eqIdx) : parts[i];
    if (decodeURIComponent(key) === paramName) {
      updated.push(encKey + "=" + encVal);
      found = true;
    } else {
      updated.push(parts[i]);
    }
  }
  if (!found) {
    updated.push(encKey + "=" + encVal);
  }
  return path + "?" + updated.join("&");
}

function getUrlParam(urlStr, paramName) {
  var qIdx = urlStr.indexOf("?");
  if (qIdx < 0) return "";
  var qs = urlStr.slice(qIdx + 1);
  var parts = qs.split("&");
  for (var i = 0; i < parts.length; i++) {
    var eqIdx = parts[i].indexOf("=");
    if (eqIdx > 0) {
      var k = decodeURIComponent(parts[i].slice(0, eqIdx));
      if (k === paramName) {
        return decodeURIComponent(parts[i].slice(eqIdx + 1));
      }
    }
  }
  return "";
}

function extractSigFunction(playerJs) {
  var sigMatch = playerJs.match(/([a-zA-Z0-9$]+)\s*=\s*function\(\s*a\s*\)\s*\{\s*a\s*=\s*a\.split\(\s*""\s*\);([^}]+?)\s*return\s+a\.join\(\s*""\s*\)\s*\}/);
  if (!sigMatch) {
    sigMatch = playerJs.match(/function\s+([a-zA-Z0-9$]+)\(\s*a\s*\)\s*\{\s*a\s*=\s*a\.split\(\s*""\s*\);([^}]+?)\s*return\s+a\.join\(\s*""\s*\)\s*\}/);
  }
  if (!sigMatch) return null;
  var body = sigMatch[2];
  var helperMatch = body.match(/([a-zA-Z0-9$]+)\.[a-zA-Z0-9$]+\(/);
  var helperDecl = "";
  if (helperMatch) {
    var helperName = helperMatch[1].replace(/\$/g, "\\$");
    var helperRegex = new RegExp("var\\s+" + helperName + "\\s*=\\s*\\{[\\s\\S]*?\\};");
    var foundHelper = playerJs.match(helperRegex);
    if (foundHelper) {
      helperDecl = foundHelper[0] + "\n";
    }
  }
  try {
    return new Function("sig", helperDecl + 'var a = sig.split("");' + body + 'return a.join("");');
  } catch (e) {
    return null;
  }
}

function extractNFunction(playerJs) {
  var nCallMatch = playerJs.match(/\.get\("n"\)\)&&\(b=([a-zA-Z0-9$]+)(?:\[(\d+)\])?\(b\)/);
  if (!nCallMatch) return null;
  var fnName = nCallMatch[1];
  if (nCallMatch[2] !== undefined) {
    var arrRegex = new RegExp("var\\s+" + fnName.replace(/\$/g, "\\$") + "\\s*=\\s*\\[([a-zA-Z0-9$]+)\\]");
    var arrMatch = playerJs.match(arrRegex);
    if (!arrMatch) return null;
    fnName = arrMatch[1];
  }
  var escapedName = fnName.replace(/\$/g, "\\$");
  var fnStartRegex = new RegExp("(?:var\\s+" + escapedName + "\\s*=\\s*function|function\\s+" + escapedName + ")\\s*\\(([a-zA-Z0-9$]+)\\)\\s*\\{");
  var startMatch = fnStartRegex.exec(playerJs);
  if (!startMatch) return null;
  var paramName = startMatch[1];
  var idx = startMatch.index + startMatch[0].length;
  var depth = 1;
  while (idx < playerJs.length && depth > 0) {
    var ch = playerJs.charAt(idx);
    if (ch === "{") depth++;
    else if (ch === "}") depth--;
    idx++;
  }
  if (depth !== 0) return null;
  var fnBody = playerJs.slice(startMatch.index + startMatch[0].length, idx - 1);
  try {
    return new Function(paramName, fnBody);
  } catch (e) {
    return null;
  }
}

function ensurePlayerDecoders(videoId) {
  if (cachedPlayerJs.jsUrl && (cachedPlayerJs.sigFn || cachedPlayerJs.nFn)) {
    return cachedPlayerJs;
  }
  var watchHtml = nativeHttp(
    "GET",
    "https://www.youtube.com/watch?v=" + encodeURIComponent(videoId) + "&bpctr=9999999999&has_verified=1",
    { "User-Agent": SEARCH_CLIENT.userAgent }
  );
  var jsMatch = watchHtml.match(/"jsUrl":"(\/s\/player\/[^"]+?\/base\.js)"/);
  if (!jsMatch) {
    throw new Error("Nao foi possivel localizar base.js para decifragem");
  }
  var jsUrl = "https://www.youtube.com" + jsMatch[1].replace(/\\\//g, "/");
  if (cachedPlayerJs.jsUrl === jsUrl && (cachedPlayerJs.sigFn || cachedPlayerJs.nFn)) {
    return cachedPlayerJs;
  }
  var playerJs = nativeHttp("GET", jsUrl, { "User-Agent": SEARCH_CLIENT.userAgent });
  cachedPlayerJs = {
    jsUrl: jsUrl,
    sigFn: extractSigFunction(playerJs),
    nFn: extractNFunction(playerJs)
  };
  return cachedPlayerJs;
}

function resolveFormatUrl(format, videoId) {
  var rawUrl = format.url || "";
  var cipherStr = format.signatureCipher || format.cipher || "";
  var decoders = null;

  if (!rawUrl && cipherStr) {
    var parsed = parseQueryParams(cipherStr);
    rawUrl = parsed.url || "";
    if (!rawUrl) {
      throw new Error("signatureCipher sem campo url");
    }
    if (parsed.s) {
      decoders = ensurePlayerDecoders(videoId);
      if (!decoders.sigFn) {
        throw new Error("Funcao de decifragem signatureCipher indisponivel");
      }
      var sigParam = parsed.sp || "signature";
      var decodedSig = decoders.sigFn(parsed.s);
      rawUrl = setUrlParam(rawUrl, sigParam, decodedSig);
    }
  }

  if (!rawUrl) {
    throw new Error("Formato sem URL direta nem signatureCipher");
  }

  // Transformacao do parametro n apenas quando necessario (clients web/embed)
  var nVal = getUrlParam(rawUrl, "n");
  if (nVal && cipherStr) {
    try {
      decoders = decoders || ensurePlayerDecoders(videoId);
      if (decoders.nFn) {
        var newN = decoders.nFn(nVal);
        if (newN && typeof newN === "string") {
          rawUrl = setUrlParam(rawUrl, "n", newN);
        }
      }
    } catch (ignored) {
      // Se nFn falhar, mantem URL original para tentar reproduzir
    }
  }
  return rawUrl;
}
  // === 03-parser.js ===
/*
 * Naitan YTB Engine (MIT) - Parser de busca, playlists, radio automatica e selecao de audio.
 */
var currentVisitorData = "";

function textFromRuns(obj) {
  if (!obj) return "";
  if (typeof obj.simpleText === "string") return obj.simpleText;
  if (Array.isArray(obj.runs)) {
    var out = "";
    for (var i = 0; i < obj.runs.length; i++) {
      out += obj.runs[i].text || "";
    }
    return out;
  }
  return "";
}

function upgradeThumbnail(url) {
  if (!url) return "";
  if (url.indexOf("googleusercontent.com") >= 0) {
    return url.replace(/=w\d+-h\d+[^&]*/i, "=w360-h360-l90-rj");
  }
  return url;
}

function pickThumbnail(thumbObj) {
  var list = null;
  if (thumbObj && thumbObj.musicThumbnailRenderer && thumbObj.musicThumbnailRenderer.thumbnail) {
    list = thumbObj.musicThumbnailRenderer.thumbnail.thumbnails;
  } else if (thumbObj && Array.isArray(thumbObj.thumbnails)) {
    list = thumbObj.thumbnails;
  }
  if (!Array.isArray(list) || list.length === 0) return "";
  var best = list[list.length - 1];
  return upgradeThumbnail(best && best.url ? best.url : "");
}

function parseDurationMs(label) {
  if (!label || typeof label !== "string") return 0;
  var clean = label.trim();
  if (!/^\d+(?::\d{1,2}){1,2}$/.test(clean)) return 0;
  var parts = clean.split(":");
  var totalSec = 0;
  for (var i = 0; i < parts.length; i++) {
    totalSec = totalSec * 60 + parseInt(parts[i], 10);
  }
  return isNaN(totalSec) ? 0 : totalSec * 1000;
}

function splitArtistAlbumDuration(runs) {
  if (!Array.isArray(runs)) {
    return { artist: "", album: "", durationLabel: "", durationMs: 0 };
  }
  var segments = [];
  var current = "";
  for (var i = 0; i < runs.length; i++) {
    var t = runs[i].text || "";
    if (t.indexOf("•") >= 0) {
      var pieces = t.split("•");
      for (var p = 0; p < pieces.length; p++) {
        var piece = pieces[p].trim();
        if (p === 0) {
          var combined = (current + piece).trim();
          if (combined) segments.push(combined);
          current = "";
        } else if (p < pieces.length - 1) {
          if (piece) segments.push(piece);
        } else {
          current = piece;
        }
      }
    } else {
      current += t;
    }
  }
  if (current.trim()) segments.push(current.trim());

  var durationLabel = "";
  var durationMs = 0;
  if (segments.length > 0) {
    var maybeDur = parseDurationMs(segments[segments.length - 1]);
    if (maybeDur > 0) {
      durationMs = maybeDur;
      durationLabel = segments.pop();
    }
  }
  // Remove prefixo tipo "Música" / "Vídeo" se aparecer antes do artista
  if (segments.length > 1 && /^(música|musica|song|vídeo|video)$/i.test(segments[0])) {
    segments.shift();
  }
  var artist = segments.length > 0 ? segments[0] : "";
  var album = segments.length > 1 ? segments[1] : "";
  return {
    artist: artist,
    album: album,
    durationLabel: durationLabel,
    durationMs: durationMs
  };
}

function parseSearchItem(renderer, filter) {
  if (!renderer) return null;
  var flexCols = renderer.flexColumns || [];
  var titleCol = flexCols[0] && flexCols[0].musicResponsiveListItemFlexColumnRenderer;
  var subCol = flexCols[1] && flexCols[1].musicResponsiveListItemFlexColumnRenderer;
  var title = titleCol ? textFromRuns(titleCol.text).trim() : "";
  var subRuns = subCol && subCol.text ? subCol.text.runs : [];
  var thumbUrl = pickThumbnail(renderer.thumbnail);

  if (filter === "PLAYLISTS") {
    var nav = renderer.navigationEndpoint || {};
    var browseId = nav.browseEndpoint ? nav.browseEndpoint.browseId : "";
    if (!browseId) return null;
    var playlistId = browseId.indexOf("VL") === 0 ? browseId.slice(2) : browseId;
    var subText = textFromRuns(subCol ? subCol.text : null).trim();
    return {
      kind: "PLAYLIST",
      playlist: {
        playlistId: playlistId,
        title: title || "Playlist",
        subtitle: subText,
        thumbnailUrl: thumbUrl
      }
    };
  }

  var videoId = (renderer.playlistItemData && renderer.playlistItemData.videoId) || "";
  if (!videoId && titleCol && titleCol.text && Array.isArray(titleCol.text.runs)) {
    for (var i = 0; i < titleCol.text.runs.length; i++) {
      var r = titleCol.text.runs[i];
      if (r.navigationEndpoint && r.navigationEndpoint.watchEndpoint && r.navigationEndpoint.watchEndpoint.videoId) {
        videoId = r.navigationEndpoint.watchEndpoint.videoId;
        break;
      }
    }
  }
  if (!videoId) return null;

  var meta = splitArtistAlbumDuration(subRuns);
  return {
    kind: "TRACK",
    track: {
      videoId: videoId,
      title: title || "Sem título",
      artist: meta.artist || "YouTube",
      album: meta.album || "",
      durationLabel: meta.durationLabel || "",
      durationMs: meta.durationMs || 0,
      thumbnailUrl: thumbUrl
    }
  };
}

function parseSearchResponse(data, filter) {
  if (data && data.responseContext && data.responseContext.visitorData) {
    currentVisitorData = data.responseContext.visitorData;
  }
  var tracks = [];
  var playlists = [];
  var continuation = "";

  var shelves = [];
  if (data && data.contents && data.contents.tabbedSearchResultsRenderer) {
    var tabs = data.contents.tabbedSearchResultsRenderer.tabs || [];
    var tabContent = tabs[0] && tabs[0].tabRenderer && tabs[0].tabRenderer.content;
    var sections = tabContent && tabContent.sectionListRenderer && tabContent.sectionListRenderer.contents;
    if (Array.isArray(sections)) {
      for (var i = 0; i < sections.length; i++) {
        if (sections[i].musicShelfRenderer) {
          shelves.push(sections[i].musicShelfRenderer);
        }
      }
    }
  } else if (data && data.continuationContents && data.continuationContents.musicShelfContinuation) {
    shelves.push(data.continuationContents.musicShelfContinuation);
  }

  for (var s = 0; s < shelves.length; s++) {
    var shelf = shelves[s];
    if (!continuation && Array.isArray(shelf.continuations) && shelf.continuations.length > 0) {
      var nextCont = shelf.continuations[0].nextContinuationData;
      if (nextCont && nextCont.continuation) {
        continuation = nextCont.continuation;
      }
    }
    var items = shelf.contents || [];
    for (var j = 0; j < items.length; j++) {
      var item = items[j].musicResponsiveListItemRenderer;
      var parsed = parseSearchItem(item, filter);
      if (!parsed) continue;
      if (parsed.kind === "PLAYLIST") {
        playlists.push(parsed.playlist);
      } else {
        tracks.push(parsed.track);
      }
    }
  }

  return {
    tracks: tracks,
    playlists: playlists,
    continuationToken: continuation
  };
}

function parseQueueResponse(data) {
  if (data && data.responseContext && data.responseContext.visitorData) {
    currentVisitorData = data.responseContext.visitorData;
  }
  var tracks = [];
  var panel = null;
  try {
    panel = data.contents.singleColumnMusicWatchNextResultsRenderer.tabbedRenderer
      .watchNextTabbedResultsRenderer.tabs[0].tabRenderer.content
      .musicQueueRenderer.content.playlistPanelRenderer;
  } catch (e) {
    panel = null;
  }
  if (!panel || !Array.isArray(panel.contents)) {
    return { tracks: [] };
  }
  for (var i = 0; i < panel.contents.length; i++) {
    var entry = panel.contents[i].playlistPanelVideoRenderer;
    if (!entry || !entry.videoId) continue;
    var title = textFromRuns(entry.title).trim();
    var bylineRuns = entry.longBylineText ? entry.longBylineText.runs : [];
    var meta = splitArtistAlbumDuration(bylineRuns);
    var lenText = textFromRuns(entry.lengthText).trim();
    var durMs = parseDurationMs(lenText) || meta.durationMs || 0;
    tracks.push({
      videoId: entry.videoId,
      title: title || "Sem título",
      artist: meta.artist || "YouTube",
      album: meta.album || "",
      durationLabel: lenText || meta.durationLabel || "",
      durationMs: durMs,
      thumbnailUrl: pickThumbnail(entry.thumbnail)
    });
  }
  return { tracks: tracks };
}

function scoreFormat(fmt, qualityMode) {
  var itag = Number(fmt.itag || 0);
  var mime = String(fmt.mimeType || "").toLowerCase();
  if (mime.indexOf("audio/") !== 0) return -1;
  var bitrate = Number(fmt.bitrate || 0);

  if (qualityMode === "ECONOMY") {
    if (itag === 139) return 1000000 - bitrate;
    if (itag === 249) return 900000 - bitrate;
    if (itag === 250) return 800000 - bitrate;
    if (mime.indexOf("audio/mp4") === 0) return 700000 - bitrate;
    return 500000 - bitrate;
  }

  // HIGH: prioriza itag 140 (m4a AAC ~128kbps - seek perfeito e futuro MediaMuxer sem FFmpeg) e itag 251 (Opus ~160kbps)
  if (itag === 140) return 2000000 + bitrate;
  if (itag === 251) return 1800000 + bitrate;
  if (mime.indexOf("audio/mp4") === 0) return 1500000 + bitrate;
  if (mime.indexOf("audio/webm") === 0) return 1300000 + bitrate;
  return 1000000 + bitrate;
}

function pickBestAudioFormat(formats, qualityMode) {
  if (!Array.isArray(formats)) return null;
  var best = null;
  var bestScore = -1;
  for (var i = 0; i < formats.length; i++) {
    var f = formats[i];
    if (!f || (!f.url && !f.signatureCipher && !f.cipher)) continue;
    var s = scoreFormat(f, qualityMode);
    if (s > bestScore) {
      bestScore = s;
      best = f;
    }
  }
  return best;
}
  // === 04-engine.js ===
/*
 * Naitan YTB Engine (MIT) - Orquestrador principal e bridge Kotlin <-> WebView V8.
 */
function buildSearchClientContext() {
  var c = {
    clientName: SEARCH_CLIENT.clientName,
    clientVersion: SEARCH_CLIENT.clientVersion,
    hl: SEARCH_CLIENT.hl,
    gl: SEARCH_CLIENT.gl
  };
  if (currentVisitorData) c.visitorData = currentVisitorData;
  return { client: c };
}

function buildPlayerClientContext(profile) {
  var c = {
    clientName: profile.clientName,
    clientVersion: profile.clientVersion,
    hl: "pt",
    gl: "BR"
  };
  if (profile.deviceMake) c.deviceMake = profile.deviceMake;
  if (profile.deviceModel) c.deviceModel = profile.deviceModel;
  if (profile.androidSdkVersion) c.androidSdkVersion = profile.androidSdkVersion;
  if (profile.osName) c.osName = profile.osName;
  if (profile.osVersion) c.osVersion = profile.osVersion;
  if (currentVisitorData) c.visitorData = currentVisitorData;
  var ctx = { client: c };
  if (profile.embedUrl) {
    ctx.thirdParty = { embedUrl: profile.embedUrl };
  }
  return ctx;
}

function postInnerTubeMusic(endpoint, bodyObj) {
  var raw = nativeHttp(
    "POST",
    "https://music.youtube.com/youtubei/v1/" + endpoint + "?prettyPrint=false",
    {
      "Content-Type": "application/json",
      "User-Agent": SEARCH_CLIENT.userAgent,
      "Origin": SEARCH_CLIENT.origin
    },
    JSON.stringify(bodyObj)
  );
  return JSON.parse(raw);
}

function actionSelfTest() {
  return {
    ok: true,
    engineVersion: ENGINE_META.engineVersion,
    engineVersionName: ENGINE_META.engineVersionName,
    bridgeApi: ENGINE_META.bridgeApi,
    supportedClients: PLAYER_CLIENTS.map(function (c) { return c.clientName; })
  };
}

function actionSearch(params) {
  var query = String((params && params.query) || "").trim();
  var filter = String((params && params.filter) || "SONGS").toUpperCase();
  var continuationToken = String((params && params.continuationToken) || "").trim();
  if (!query && !continuationToken) {
    return { ok: true, tracks: [], playlists: [], continuationToken: "" };
  }

  var url = "https://music.youtube.com/youtubei/v1/search?prettyPrint=false";
  var bodyObj = { context: buildSearchClientContext() };
  if (continuationToken) {
    url += "&ctoken=" + encodeURIComponent(continuationToken) + "&continuation=" + encodeURIComponent(continuationToken);
  } else {
    bodyObj.query = query;
    if (SEARCH_FILTERS[filter]) {
      bodyObj.params = SEARCH_FILTERS[filter];
    }
  }
  var raw = nativeHttp(
    "POST",
    url,
    {
      "Content-Type": "application/json",
      "User-Agent": SEARCH_CLIENT.userAgent,
      "Origin": SEARCH_CLIENT.origin
    },
    JSON.stringify(bodyObj)
  );
  var parsed = parseSearchResponse(JSON.parse(raw), filter);
  return {
    ok: true,
    tracks: parsed.tracks,
    playlists: parsed.playlists,
    continuationToken: parsed.continuationToken
  };
}

function actionLoadQueue(params) {
  var videoId = String((params && params.videoId) || "").trim();
  var playlistId = String((params && params.playlistId) || "").trim();
  if (!playlistId && videoId) {
    playlistId = "RDAMVM" + videoId;
  }
  if (!playlistId && !videoId) {
    return { ok: false, error: "videoId ou playlistId obrigatorio" };
  }
  var payload = {
    context: buildSearchClientContext(),
    isAudioOnly: true,
    enablePersistentPlaylistPanel: true
  };
  if (videoId) payload.videoId = videoId;
  if (playlistId) payload.playlistId = playlistId;

  var json = postInnerTubeMusic("next", payload);
  var parsed = parseQueueResponse(json);
  return {
    ok: true,
    playlistId: playlistId,
    tracks: parsed.tracks
  };
}

function actionResolveStream(params) {
  var videoId = String((params && params.videoId) || "").trim();
  var qualityMode = String((params && params.quality) || "HIGH").toUpperCase();
  if (!videoId) {
    return { ok: false, error: "videoId obrigatorio" };
  }

  var errors = [];
  for (var i = 0; i < PLAYER_CLIENTS.length; i++) {
    var profile = PLAYER_CLIENTS[i];
    try {
      var body = {
        context: buildPlayerClientContext(profile),
        videoId: videoId,
        contentCheckOk: true,
        racyCheckOk: true
      };
      var headers = {
        "Content-Type": "application/json",
        "User-Agent": profile.userAgent,
        "X-YouTube-Client-Name": profile.id,
        "X-YouTube-Client-Version": profile.clientVersion
      };
      if (currentVisitorData) {
        headers["X-Goog-Visitor-Id"] = currentVisitorData;
      }
      var raw = nativeHttp(
        "POST",
        "https://www.youtube.com/youtubei/v1/player?prettyPrint=false",
        headers,
        JSON.stringify(body)
      );
      var data = JSON.parse(raw);
      var playability = data.playabilityStatus || {};
      if (playability.status !== "OK") {
        errors.push(profile.clientName + ": " + (playability.status || "ERR") + " " + (playability.reason || ""));
        continue;
      }
      var streamingData = data.streamingData || {};
      var adaptive = streamingData.adaptiveFormats || [];
      var chosen = pickBestAudioFormat(adaptive, qualityMode);
      if (!chosen) {
        errors.push(profile.clientName + ": nenhum stream de audio encontrado");
        continue;
      }
      var streamUrl = resolveFormatUrl(chosen, videoId);
      var expSec = Number(getUrlParam(streamUrl, "expire") || 0);
      var expiresAtMs = expSec > 0 ? expSec * 1000 : (Date.now() + 4 * 60 * 60 * 1000);
      var contentLen = Number(chosen.contentLength || getUrlParam(streamUrl, "clen") || 0);

      return {
        ok: true,
        engineVersion: ENGINE_META.engineVersion,
        stream: {
          videoId: videoId,
          streamUrl: streamUrl,
          mimeType: String(chosen.mimeType || "audio/mp4"),
          itag: Number(chosen.itag || 0),
          bitrate: Number(chosen.bitrate || 0),
          contentLength: isNaN(contentLen) ? 0 : contentLen,
          clientUsed: profile.clientName,
          headers: {
            "User-Agent": profile.userAgent
          },
          expiresAtEpochMs: expiresAtMs
        }
      };
    } catch (e) {
      errors.push(profile.clientName + ": " + String(e && e.message ? e.message : e));
    }
  }

  return {
    ok: false,
    engineVersion: ENGINE_META.engineVersion,
    error: "Falha em todos os clientes: " + errors.join(" | ")
  };
}

function decodeBase64Utf8(b64) {
  var bin = atob(b64);
  var bytes = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new TextDecoder("utf-8").decode(bytes);
}

window.NaitanYtbEngine = {
  meta: ENGINE_META,
  selfTest: actionSelfTest,
  search: actionSearch,
  loadQueue: actionLoadQueue,
  resolveStream: actionResolveStream,
  dispatch: function (callId, base64Payload) {
    var result;
    try {
      var req = JSON.parse(decodeBase64Utf8(base64Payload));
      var action = req.action;
      var params = req.params || {};
      if (action === "selfTest") result = actionSelfTest();
      else if (action === "search") result = actionSearch(params);
      else if (action === "loadQueue") result = actionLoadQueue(params);
      else if (action === "resolveStream") result = actionResolveStream(params);
      else result = { ok: false, error: "Acao desconhecida: " + action };
    } catch (err) {
      result = { ok: false, error: String(err && err.message ? err.message : err) };
    }
    if (window.NaitanNativeBridge && typeof window.NaitanNativeBridge.completeCall === "function") {
      window.NaitanNativeBridge.completeCall(String(callId), JSON.stringify(result));
    }
    return result;
  }
};
})();
