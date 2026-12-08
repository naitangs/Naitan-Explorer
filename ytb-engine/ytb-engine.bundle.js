/* Naitan YTB Engine Bundle (MIT) - Gerado automaticamente por build-motor.ps1 */
(function () {
  "use strict";
  // === 01-config.js ===
/*
 * Naitan YTB Engine (MIT) - Configuracao e perfis de cliente InnerTube.
 */
var ENGINE_META = {
  engineVersion: 2026120801,
  engineVersionName: "1.2.2",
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

var WEB_SEARCH_CLIENT = {
  clientName: "WEB",
  clientVersion: "2.20250317.01.00",
  hl: "pt",
  gl: "BR",
  origin: "https://www.youtube.com",
  userAgent: SEARCH_CLIENT.userAgent
};

var SEARCH_FILTERS = {
  SONGS: "EgWKAQIIAWoKEAkQBRAKEAMQBA==",
  PLAYLISTS: "EgeKAQQoAEABagoQAxAEEAkQBRAK"
};

var PLAYER_CLIENTS = [
  {
    key: "IOS_PRODUCER",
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
    key: "VISIONOS",
    id: "101",
    clientName: "VISIONOS",
    clientVersion: "1.02",
    deviceMake: "Apple",
    deviceModel: "RealityDevice17,1",
    osName: "visionOS",
    osVersion: "26.5.23O471",
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 15_7_3) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15"
  },
  {
    key: "TVHTML5",
    id: "7",
    clientName: "TVHTML5",
    clientVersion: "7.20260707.07.00",
    needsJs: true,
    userAgent: "Mozilla/5.0 (ChromiumStylePlatform) Cobalt/25.lts.30.1034943-gold (unlike Gecko), Unknown_TV_Unknown_0/Unknown (Unknown, Unknown)"
  },
  {
    key: "TVHTML5_DOWNGRADED",
    id: "7",
    clientName: "TVHTML5",
    clientVersion: "5.20260707",
    needsJs: true,
    userAgent: "Mozilla/5.0 (ChromiumStylePlatform) Cobalt/Version"
  },
  {
    key: "TVHTML5_SAMSUNG",
    id: "7",
    clientName: "TVHTML5",
    clientVersion: "5.20260707",
    needsJs: true,
    deviceMake: "Samsung",
    deviceModel: "UKS9800",
    osName: "Tizen",
    osVersion: "2.4.0",
    userAgent: "Mozilla/5.0 (SMART-TV; Linux; Tizen 2.4.0) AppleWebKit/538.1 (KHTML, like Gecko) Version/2.4.0 TV Safari/538.1"
  },
  {
    key: "ANDROID",
    id: "3",
    clientName: "ANDROID",
    clientVersion: "21.26.364",
    androidSdkVersion: 30,
    osName: "Android",
    osVersion: "11",
    userAgent: "com.google.android.youtube/21.26.364 (Linux; U; Android 11) gzip"
  },
  {
    key: "IOS",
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

var RESOLVE_BUDGET_MS = 20000;
var RADIO_MAX_DURATION_MS = 15 * 60 * 1000;
  // === 02-cipher.js ===
/*
 * Naitan YTB Engine (MIT) - Decifragem dinamica de signatureCipher e parametro n via base.js em V8.
 */
var cachedPlayerJs = {
  jsUrl: "",
  sigFn: null,
  nFn: null,
  sts: 0,
  at: 0,
  error: ""
};

var PLAYER_JS_TTL_MS = 60 * 60 * 1000;
var PLAYER_JS_RETRY_MS = 5 * 60 * 1000;

function nativeRequest(method, url, headers, body) {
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
  return JSON.parse(bridge.httpRequest(reqJson));
}

function nativeHttp(method, url, headers, body) {
  var resp = nativeRequest(method, url, headers, body);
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
  var age = Date.now() - cachedPlayerJs.at;
  if (cachedPlayerJs.error && age < PLAYER_JS_RETRY_MS) {
    throw new Error(cachedPlayerJs.error);
  }
  if (!cachedPlayerJs.error && cachedPlayerJs.jsUrl && age < PLAYER_JS_TTL_MS) {
    return cachedPlayerJs;
  }
  try {
    var watchHtml = nativeHttp(
      "GET",
      "https://www.youtube.com/watch?v=" + encodeURIComponent(videoId) + "&bpctr=9999999999&has_verified=1",
      { "User-Agent": SEARCH_CLIENT.userAgent }
    );
    var jsMatch = watchHtml.match(/"jsUrl":"([^"]+?base\.js)"/);
    if (!jsMatch) {
      throw new Error("Nao foi possivel localizar base.js para decifragem");
    }
    var jsUrl = "https://www.youtube.com" + jsMatch[1].replace(/\\\//g, "/");
    var playerJs = nativeHttp("GET", jsUrl, { "User-Agent": SEARCH_CLIENT.userAgent });
    var stsMatch = playerJs.match(/(?:signatureTimestamp|sts)\s*:\s*(\d{5})/);
    cachedPlayerJs = {
      jsUrl: jsUrl,
      sigFn: extractSigFunction(playerJs),
      nFn: extractNFunction(playerJs),
      sts: stsMatch ? Number(stsMatch[1]) : 0,
      at: Date.now(),
      error: ""
    };
    return cachedPlayerJs;
  } catch (e) {
    cachedPlayerJs = {
      jsUrl: "", sigFn: null, nFn: null, sts: 0, at: Date.now(),
      error: "base.js indisponivel: " + String(e && e.message ? e.message : e)
    };
    throw new Error(cachedPlayerJs.error);
  }
}

function resolveFormatUrl(format, videoId, needsJs) {
  var rawUrl = format.url || "";
  var cipherStr = format.signatureCipher || format.cipher || "";

  if (!rawUrl && cipherStr) {
    var parsed = parseQueryParams(cipherStr);
    rawUrl = parsed.url || "";
    if (!rawUrl) {
      throw new Error("signatureCipher sem campo url");
    }
    if (parsed.s) {
      var decoders = ensurePlayerDecoders(videoId);
      if (!decoders.sigFn) {
        throw new Error("Funcao de decifragem signatureCipher indisponivel");
      }
      rawUrl = setUrlParam(rawUrl, parsed.sp || "signature", decoders.sigFn(parsed.s));
    }
  }

  if (!rawUrl) {
    throw new Error("Formato sem URL direta nem signatureCipher");
  }

  // Parametro n: obrigatorio em clientes que dependem do player JS.
  // Sem a transformacao a URL falha, entao passa para o proximo cliente.
  var nVal = getUrlParam(rawUrl, "n");
  if (nVal && (needsJs || cipherStr)) {
    var nFn = ensurePlayerDecoders(videoId).nFn;
    var newN = nFn ? nFn(nVal) : "";
    if (!newN || typeof newN !== "string" || newN === nVal) {
      throw new Error("Transformacao do parametro n indisponivel");
    }
    rawUrl = setUrlParam(rawUrl, "n", newN);
  }
  return rawUrl;
}

// Testa os 2 primeiros bytes. So rejeita em recusa explicita do servidor.
function isStreamRejected(url, userAgent) {
  try {
    var resp = nativeRequest("GET", url, { "User-Agent": userAgent, "Range": "bytes=0-1" });
    var status = Number(resp && resp.status);
    return status === 401 || status === 403 || status === 404 || status === 410;
  } catch (e) {
    return false;
  }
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
  if (url.indexOf("//") === 0) url = "https:" + url;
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

function fallbackThumbnail(videoId) {
  return "https://i.ytimg.com/vi/" + encodeURIComponent(videoId) + "/hqdefault.jpg";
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

function formatPlaylistTrackCount(rawText) {
  var m = String(rawText || "").match(/([\d.,]+)/);
  if (!m) return "";
  var clean = m[1].replace(/[.,]+$/, "");
  var n = parseInt(clean.replace(/\D/g, ""), 10);
  if (!n || isNaN(n) || n <= 0) return "";
  return n === 1 ? "1 música" : (clean + " músicas");
}

function stripViewsFromSubtitle(text) {
  if (!text) return "";
  var parts = String(text).split("•");
  var kept = [];
  for (var i = 0; i < parts.length; i++) {
    var p = parts[i].trim();
    if (!p) continue;
    if (/visualiza|\bviews?\b/i.test(p)) continue;
    kept.push(p);
  }
  return kept.join(" • ");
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
    var subText = stripViewsFromSubtitle(textFromRuns(subCol ? subCol.text : null).trim());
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
      thumbnailUrl: thumbUrl || fallbackThumbnail(videoId)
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

function pickWebSourcesThumb(sources) {
  if (!Array.isArray(sources) || sources.length === 0) return "";
  var best = sources[sources.length - 1];
  return upgradeThumbnail(best && best.url ? best.url : "");
}

function parseWebLockupPlaylist(m) {
  if (!m || !m.contentId) return null;
  var isCollection = m.contentImage && m.contentImage.collectionThumbnailViewModel;
  if (!isCollection && m.contentType !== "LOCKUP_CONTENT_TYPE_PLAYLIST") return null;

  var playlistId = String(m.contentId || "").trim();
  if (!playlistId) return null;

  var metaVm = m.metadata && m.metadata.lockupMetadataViewModel;
  var title = metaVm && metaVm.title && metaVm.title.content ? String(metaVm.title.content).trim() : "Playlist";

  var primaryThumb = isCollection ? isCollection.primaryThumbnail : null;
  var thumbVm = primaryThumb && primaryThumb.thumbnailViewModel;
  var thumbUrl = thumbVm && thumbVm.image ? pickWebSourcesThumb(thumbVm.image.sources) : "";

  var countLabel = "";
  var overlays = thumbVm && Array.isArray(thumbVm.overlays) ? thumbVm.overlays : [];
  for (var o = 0; o < overlays.length; o++) {
    var badgeOverlay = overlays[o].thumbnailOverlayBadgeViewModel;
    var badges = badgeOverlay && Array.isArray(badgeOverlay.thumbnailBadges) ? badgeOverlay.thumbnailBadges : [];
    for (var b = 0; b < badges.length; b++) {
      var bvm = badges[b].thumbnailBadgeViewModel;
      if (bvm && bvm.text) {
        countLabel = formatPlaylistTrackCount(bvm.text);
        if (countLabel) break;
      }
    }
    if (countLabel) break;
  }

  var author = "";
  var rows = metaVm && metaVm.metadata && metaVm.metadata.contentMetadataViewModel
    ? metaVm.metadata.contentMetadataViewModel.metadataRows || []
    : [];
  for (var r = 0; r < rows.length; r++) {
    var row = rows[r];
    var parts = row && Array.isArray(row.metadataParts) ? row.metadataParts : [];
    for (var p = 0; p < parts.length; p++) {
      var txt = parts[p] && parts[p].text && parts[p].text.content ? String(parts[p].text.content).trim() : "";
      if (!txt) continue;
      if (/^(playlist|mix|podcast)$/i.test(txt)) continue;
      if (/visualiza|\bviews?\b/i.test(txt)) continue;
      author = txt;
      break;
    }
    if (author) break;
  }

  var subtitleParts = [];
  if (author) subtitleParts.push(author);
  if (countLabel) subtitleParts.push(countLabel);

  return {
    playlistId: playlistId,
    title: title || "Playlist",
    subtitle: subtitleParts.join(" • "),
    thumbnailUrl: thumbUrl
  };
}

function parseWebPlaylistRenderer(pr) {
  if (!pr || !pr.playlistId) return null;
  var title = textFromRuns(pr.title).trim() || "Playlist";
  var thumbList = pr.thumbnails && pr.thumbnails[0] ? pr.thumbnails[0].thumbnails : null;
  if (!thumbList && pr.thumbnail) thumbList = pr.thumbnail.thumbnails;
  var thumbUrl = pickWebSourcesThumb(thumbList);
  var countLabel = formatPlaylistTrackCount(textFromRuns(pr.videoCountText) || pr.videoCount || "");
  var author = stripViewsFromSubtitle(textFromRuns(pr.shortBylineText || pr.longBylineText).trim());
  var subtitleParts = [];
  if (author) subtitleParts.push(author);
  if (countLabel) subtitleParts.push(countLabel);
  return {
    playlistId: String(pr.playlistId).trim(),
    title: title,
    subtitle: subtitleParts.join(" • "),
    thumbnailUrl: thumbUrl
  };
}

function parseWebPlaylistSearchResponse(data) {
  var playlists = [];
  var continuation = "";
  var sections = [];

  try {
    var primary = data.contents.twoColumnSearchResultsRenderer.primaryContents.sectionListRenderer.contents;
    if (Array.isArray(primary)) sections = primary;
  } catch (e) {
    sections = [];
  }

  if (sections.length === 0 && data && Array.isArray(data.onResponseReceivedCommands)) {
    for (var c = 0; c < data.onResponseReceivedCommands.length; c++) {
      var cmd = data.onResponseReceivedCommands[c];
      if (cmd && cmd.appendContinuationItemsAction && Array.isArray(cmd.appendContinuationItemsAction.continuationItems)) {
        sections = cmd.appendContinuationItemsAction.continuationItems;
        break;
      }
    }
  }

  for (var s = 0; s < sections.length; s++) {
    var sec = sections[s];
    if (sec.continuationItemRenderer && sec.continuationItemRenderer.continuationEndpoint) {
      var contCmd = sec.continuationItemRenderer.continuationEndpoint.continuationCommand;
      if (!continuation && contCmd && contCmd.token) continuation = contCmd.token;
      continue;
    }
    var list = sec.itemSectionRenderer && Array.isArray(sec.itemSectionRenderer.contents)
      ? sec.itemSectionRenderer.contents
      : [];
    for (var i = 0; i < list.length; i++) {
      var node = list[i];
      var parsedPl = null;
      if (node.lockupViewModel) {
        parsedPl = parseWebLockupPlaylist(node.lockupViewModel);
      } else if (node.playlistRenderer) {
        parsedPl = parseWebPlaylistRenderer(node.playlistRenderer);
      }
      if (parsedPl) playlists.push(parsedPl);
    }
  }

  return {
    tracks: [],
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
  if (!panel && data && data.continuationContents) {
    panel = data.continuationContents.playlistPanelContinuation || null;
  }
  if (!panel || !Array.isArray(panel.contents)) {
    return { tracks: [], continuationToken: "" };
  }
  for (var i = 0; i < panel.contents.length; i++) {
    var node = panel.contents[i];
    var wrapper = node.playlistPanelVideoWrapperRenderer;
    if (wrapper && wrapper.primaryRenderer) node = wrapper.primaryRenderer;
    var entry = node.playlistPanelVideoRenderer;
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
      thumbnailUrl: pickThumbnail(entry.thumbnail) || fallbackThumbnail(entry.videoId)
    });
  }
  return { tracks: tracks, continuationToken: panelContinuation(panel) };
}

function panelContinuation(panel) {
  var list = panel.continuations || [];
  for (var i = 0; i < list.length; i++) {
    var d = list[i].nextRadioContinuationData || list[i].nextContinuationData;
    if (d && d.continuation) return d.continuation;
  }
  return "";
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
    if (s < 0 || f.drmFamilies || f.type === "FORMAT_STREAM_TYPE_OTF") continue;
    // Faixas dubladas perdem para o audio original
    if (f.audioTrack && f.audioTrack.audioIsDefault === false) s = s / 10;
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

function postInnerTubeMusic(endpoint, bodyObj, query) {
  var raw = nativeHttp(
    "POST",
    "https://music.youtube.com/youtubei/v1/" + endpoint + "?prettyPrint=false" + (query || ""),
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
    supportedClients: PLAYER_CLIENTS.map(function (c) { return c.key; })
  };
}

function actionSearch(params) {
  var query = String((params && params.query) || "").trim();
  var filter = String((params && params.filter) || "SONGS").toUpperCase();
  var continuationToken = String((params && params.continuationToken) || "").trim();
  if (!query && !continuationToken) {
    return { ok: true, tracks: [], playlists: [], continuationToken: "" };
  }

  if (filter === "PLAYLISTS") {
    var webBody = { context: { client: WEB_SEARCH_CLIENT } };
    if (continuationToken) {
      webBody.continuation = continuationToken;
    } else {
      webBody.query = query;
      webBody.params = "EgIQAw==";
    }
    var webRaw = nativeHttp(
      "POST",
      "https://www.youtube.com/youtubei/v1/search?prettyPrint=false",
      {
        "Content-Type": "application/json",
        "User-Agent": WEB_SEARCH_CLIENT.userAgent,
        "Origin": WEB_SEARCH_CLIENT.origin
      },
      JSON.stringify(webBody)
    );
    var webParsed = parseWebPlaylistSearchResponse(JSON.parse(webRaw));
    return {
      ok: true,
      tracks: [],
      playlists: webParsed.playlists,
      continuationToken: webParsed.continuationToken
    };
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
  var token = String((params && params.continuationToken) || "").trim();
  var excludeIds = (params && params.excludeIds) || [];
  if (!playlistId && videoId) {
    playlistId = "RDAMVM" + videoId;
  }
  if (!playlistId) {
    return { ok: false, error: "videoId ou playlistId obrigatorio" };
  }
  var isRadio = playlistId.indexOf("RD") === 0;
  var payload = {
    context: buildSearchClientContext(),
    isAudioOnly: true,
    enablePersistentPlaylistPanel: true,
    playlistId: playlistId
  };
  var query = "";
  if (token) {
    query = "&ctoken=" + encodeURIComponent(token) + "&continuation=" + encodeURIComponent(token) + "&type=next";
  } else if (videoId) {
    payload.videoId = videoId;
  }

  var parsed = parseQueueResponse(postInnerTubeMusic("next", payload, query));
  var seen = {};
  for (var i = 0; i < excludeIds.length; i++) seen[excludeIds[i]] = true;
  var tracks = parsed.tracks.filter(function (t) {
    if (seen[t.videoId]) return false;
    // Radio: descarta lives (sem duracao) e itens muito longos
    if (isRadio && (t.durationMs <= 0 || t.durationMs > RADIO_MAX_DURATION_MS)) return false;
    seen[t.videoId] = true;
    return true;
  });
  return {
    ok: true,
    playlistId: playlistId,
    tracks: tracks,
    continuationToken: parsed.continuationToken
  };
}

var lastGoodClient = "";

// Verificacao anti-bot vale para a sessao/rede inteira, nao para um video:
// insistir so aumenta o numero de requisicoes recusadas.
var BOT_CHECK_COOLDOWN_MS = 10 * 60 * 1000;
var botCheckUntil = 0;

function isBotCheck(message) {
  return /LOGIN_REQUIRED.*(\bbot\b)/i.test(message);
}

function botCheckResult() {
  var seconds = Math.ceil((botCheckUntil - Date.now()) / 1000);
  return {
    ok: false,
    engineVersion: ENGINE_META.engineVersion,
    code: "BOT_CHECK",
    retryAfterSeconds: seconds,
    error: "BOT_CHECK: o YouTube pediu verificacao anti-bot. Aguarde " + Math.ceil(seconds / 60) + " min."
  };
}

function orderedClients(excluded) {
  var list = PLAYER_CLIENTS.filter(function (c) { return excluded.indexOf(c.key) < 0; });
  list.sort(function (x, y) {
    return (y.key === lastGoodClient ? 1 : 0) - (x.key === lastGoodClient ? 1 : 0);
  });
  return list;
}

function tryClient(profile, videoId, qualityMode, probe) {
  var body = {
    context: buildPlayerClientContext(profile),
    videoId: videoId,
    contentCheckOk: true,
    racyCheckOk: true
  };
  if (profile.needsJs) {
    var sts = ensurePlayerDecoders(videoId).sts;
    if (sts) {
      body.playbackContext = { contentPlaybackContext: { signatureTimestamp: sts } };
    }
  }
  var headers = {
    "Content-Type": "application/json",
    "User-Agent": profile.userAgent,
    "Origin": "https://www.youtube.com",
    "X-YouTube-Client-Name": profile.id,
    "X-YouTube-Client-Version": profile.clientVersion
  };
  if (currentVisitorData) headers["X-Goog-Visitor-Id"] = currentVisitorData;

  var data = JSON.parse(nativeHttp(
    "POST",
    "https://www.youtube.com/youtubei/v1/player?prettyPrint=false",
    headers,
    JSON.stringify(body)
  ));
  if (!currentVisitorData && data.responseContext && data.responseContext.visitorData) {
    currentVisitorData = data.responseContext.visitorData;
  }
  var playability = data.playabilityStatus || {};
  if (playability.status !== "OK") {
    throw new Error((playability.status || "ERR") + " " + (playability.reason || ""));
  }
  if (data.videoDetails && data.videoDetails.videoId && data.videoDetails.videoId !== videoId) {
    throw new Error("resposta de outro video");
  }
  var adaptive = (data.streamingData || {}).adaptiveFormats || [];
  var chosen = pickBestAudioFormat(adaptive, qualityMode);
  if (!chosen) throw new Error("nenhum stream de audio encontrado");

  var streamUrl = resolveFormatUrl(chosen, videoId, profile.needsJs);
  if (probe && isStreamRejected(streamUrl, profile.userAgent)) {
    throw new Error("URL recusada pelo servidor");
  }
  var expSec = Number(getUrlParam(streamUrl, "expire") || 0);
  var contentLen = Number(chosen.contentLength || getUrlParam(streamUrl, "clen") || 0);
  return {
    videoId: videoId,
    streamUrl: streamUrl,
    mimeType: String(chosen.mimeType || "audio/mp4"),
    itag: Number(chosen.itag || 0),
    bitrate: Number(chosen.bitrate || 0),
    contentLength: isNaN(contentLen) ? 0 : contentLen,
    clientUsed: profile.key,
    headers: { "User-Agent": profile.userAgent },
    expiresAtEpochMs: expSec > 0 ? expSec * 1000 : (Date.now() + 4 * 60 * 60 * 1000)
  };
}

function actionResolveStream(params) {
  var videoId = String((params && params.videoId) || "").trim();
  var qualityMode = String((params && params.quality) || "HIGH").toUpperCase();
  if (!videoId) {
    return { ok: false, error: "videoId obrigatorio" };
  }
  if (Date.now() < botCheckUntil) return botCheckResult();
  var excluded = (params && params.excludeClients) || [];
  var probe = !(params && params.probe === false);
  var startedAt = Date.now();
  var errors = [];
  var botChecks = 0;
  var clients = orderedClients(excluded);

  for (var i = 0; i < clients.length; i++) {
    if (Date.now() - startedAt > RESOLVE_BUDGET_MS) {
      errors.push("tempo limite de resolucao excedido");
      break;
    }
    try {
      var stream = tryClient(clients[i], videoId, qualityMode, probe);
      lastGoodClient = clients[i].key;
      return { ok: true, engineVersion: ENGINE_META.engineVersion, stream: stream };
    } catch (e) {
      var message = String(e && e.message ? e.message : e);
      errors.push(clients[i].key + ": " + message);
      // Dois clientes seguidos confirmam o bloqueio: para sem testar os demais.
      botChecks = isBotCheck(message) ? botChecks + 1 : 0;
      if (botChecks >= 2) {
        botCheckUntil = Date.now() + BOT_CHECK_COOLDOWN_MS;
        return botCheckResult();
      }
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
