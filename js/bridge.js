/*
 * TIMBUKTU — browser client for the local TIMBUKTU Bridge.
 *
 * Pure static JS, zero dependencies, zero hardcoded secrets.
 * - Uses only the Server URL and Pairing Token supplied by app state (localStorage).
 * - Sends the Pairing Token exclusively in the Authorization Bearer header (never in URLs).
 * - Never logs or echoes credentials in errors or console output.
 */
(function () {
  "use strict";

  var DEFAULT_TIMEOUT_MS = 15000;
  var activeUrl = "";
  var activeToken = "";
  var activeControllers = [];

  function isValidBridgeUrl(value) {
    var text = String(value || "").trim();
    if (/^(javascript|data|vbscript|file|blob|about|chrome|view-source)\s*:/i.test(text)) {
      return false;
    }
    if (/\s/.test(text)) {
      return false;
    }
    var parsed;
    try {
      parsed = new URL(text);
    } catch (error) {
      return false;
    }
    if (parsed.protocol === "https:") {
      return !!parsed.hostname && !parsed.username && !parsed.password;
    }
    if (parsed.protocol === "http:") {
      var host = (parsed.hostname || "").toLowerCase();
      return (
        (host === "localhost" || host === "127.0.0.1" || host === "::1" || host === "[::1]") &&
        !parsed.username &&
        !parsed.password
      );
    }
    return false;
  }

  function normalizeBaseUrl(value) {
    return String(value || "").trim().replace(/\/+$/, "");
  }

  function createBridgeError(code, message, status) {
    var err = new Error(String(message || "Bridge request failed."));
    err.code = String(code || "server_error");
    err.status = typeof status === "number" ? status : 0;
    return err;
  }

  function setConnection(serverUrl, token) {
    activeUrl = normalizeBaseUrl(serverUrl);
    activeToken = String(token || "").trim();
  }

  function abortAll() {
    var list = activeControllers.slice();
    activeControllers = [];
    for (var i = 0; i < list.length; i += 1) {
      try {
        list[i].abort();
      } catch (error) {
        /* Ignore already-aborted controllers. */
      }
    }
  }

  function clearConnection() {
    abortAll();
    activeUrl = "";
    activeToken = "";
  }

  function removeController(controller) {
    var idx = activeControllers.indexOf(controller);
    if (idx !== -1) {
      activeControllers.splice(idx, 1);
    }
  }

  function request(method, path, options) {
    options = options || {};
    var baseUrl = normalizeBaseUrl(options.serverUrl !== undefined ? options.serverUrl : activeUrl);
    var token = String(options.token !== undefined ? options.token : activeToken).trim();

    if (!isValidBridgeUrl(baseUrl)) {
      return Promise.reject(createBridgeError("invalid_url", "Invalid bridge Server URL.", 0));
    }
    if (!token) {
      return Promise.reject(createBridgeError("unauthorized", "Missing pairing token.", 401));
    }

    var controller = typeof AbortController === "function" ? new AbortController() : null;
    if (controller) {
      activeControllers.push(controller);
    }
    var timeoutMs = Number(options.timeoutMs) || DEFAULT_TIMEOUT_MS;
    var timedOut = false;
    var timer = window.setTimeout(function () {
      timedOut = true;
      if (controller) {
        try {
          controller.abort();
        } catch (error) {
          /* Ignore abort error. */
        }
      }
    }, timeoutMs);

    var headers = {
      Accept: "application/json",
      Authorization: "Bearer " + token
    };
    var fetchOpts = {
      method: method,
      mode: "cors",
      credentials: "omit",
      cache: "no-store",
      headers: headers
    };
    if (controller) {
      fetchOpts.signal = controller.signal;
    }
    if (options.body !== undefined) {
      headers["Content-Type"] = "application/json";
      fetchOpts.body = JSON.stringify(options.body);
    }

    return window.fetch(baseUrl + path, fetchOpts).then(
      function (response) {
        window.clearTimeout(timer);
        if (controller) {
          removeController(controller);
        }
        return response.text().then(function (rawText) {
          var data = null;
          if (rawText) {
            try {
              data = JSON.parse(rawText);
            } catch (error) {
              data = null;
            }
          }
          if (!response.ok) {
            var errObj = data && data.error && typeof data.error === "object" ? data.error : null;
            var code = errObj && typeof errObj.code === "string" ? errObj.code : "";
            var msg = errObj && typeof errObj.message === "string" ? errObj.message : "";
            if (!code) {
              if (response.status === 401) {
                code = "repair_required";
              } else if (response.status === 403) {
                code = "unauthorized";
              } else if (response.status === 404) {
                code = "not_found";
              } else if (response.status === 413) {
                code = "file_too_large";
              } else if (response.status === 415) {
                code = "binary_file";
              } else if (response.status === 429) {
                code = "rate_limited";
              } else if (response.status === 504) {
                code = "timeout";
              } else {
                code = "server_error";
              }
            }
            throw createBridgeError(code, msg || "Bridge returned HTTP " + response.status + ".", response.status);
          }
          if (data === null || typeof data !== "object") {
            throw createBridgeError("protocol_error", "Unexpected response format from bridge.", response.status);
          }
          return data;
        });
      },
      function (error) {
        window.clearTimeout(timer);
        if (controller) {
          removeController(controller);
        }
        if (timedOut) {
          throw createBridgeError("timeout", "Connection to DESKTOP-K0O2CC5 timed out.", 0);
        }
        if (error && error.name === "AbortError") {
          throw createBridgeError("aborted", "Request cancelled.", 0);
        }
        throw createBridgeError("offline", "Could not reach the TIMBUKTU bridge on DESKTOP-K0O2CC5.", 0);
      }
    );
  }

  function connect(serverUrl, token) {
    if (!isValidBridgeUrl(serverUrl)) {
      return Promise.reject(createBridgeError("invalid_url", "Invalid bridge Server URL.", 0));
    }
    var trimmedToken = String(token || "").trim();
    if (!trimmedToken) {
      return Promise.reject(createBridgeError("unauthorized", "Missing pairing token.", 401));
    }
    setConnection(serverUrl, trimmedToken);
    return request("POST", "/api/connect", {
      serverUrl: serverUrl,
      token: trimmedToken,
      body: {}
    });
  }

  function status() {
    return request("GET", "/api/status");
  }

  function getChats() {
    return request("GET", "/api/chats");
  }

  function getChat(threadId) {
    return request("GET", "/api/chats/" + encodeURIComponent(String(threadId || "")));
  }

  function sendMessage(threadId, text) {
    return request("POST", "/api/chats/" + encodeURIComponent(String(threadId || "")) + "/messages", {
      body: { text: String(text || "") }
    });
  }

  function createChat(input) {
    input = input || {};
    var body = {};
    if (input.projectId) {
      body.projectId = String(input.projectId);
    }
    if (input.title) {
      body.title = String(input.title);
    }
    if (input.text) {
      body.text = String(input.text);
    }
    return request("POST", "/api/chats", { body: body });
  }

  function getAgents() {
    return request("GET", "/api/agents");
  }

  function getProjects() {
    return request("GET", "/api/projects");
  }

  function listFiles(projectId, path) {
    var params = [];
    if (projectId) {
      params.push("projectId=" + encodeURIComponent(String(projectId)));
    }
    if (path) {
      params.push("path=" + encodeURIComponent(String(path)));
    }
    var qs = params.length ? "?" + params.join("&") : "";
    return request("GET", "/api/files" + qs);
  }

  function readFile(projectId, path) {
    var params = [];
    if (projectId) {
      params.push("projectId=" + encodeURIComponent(String(projectId)));
    }
    params.push("path=" + encodeURIComponent(String(path || "")));
    return request("GET", "/api/file?" + params.join("&"));
  }

  var api = Object.freeze({
    isValidBridgeUrl: isValidBridgeUrl,
    setConnection: setConnection,
    clearConnection: clearConnection,
    abortAll: abortAll,
    connect: connect,
    status: status,
    getChats: getChats,
    getChat: getChat,
    sendMessage: sendMessage,
    createChat: createChat,
    getAgents: getAgents,
    getProjects: getProjects,
    listFiles: listFiles,
    readFile: readFile
  });

  window.TimbuktuBridge = api;
  window.Timbuktu = window.Timbuktu || {};
  window.Timbuktu.bridge = api;
})();
