/*
 * TIMBUKTU — Supabase Auth adapter.
 *
 * Providers: Google (primary), GitHub, Apple, Email (magic link).
 * The Supabase JS client is loaded on demand from a CDN only when both
 * config values are filled in. With empty placeholders this file makes zero
 * network requests and Demo Mode works fully offline.
 *
 * No keys or tokens live in this file.
 */
(function () {
  "use strict";

  var NS = (window.Timbuktu = window.Timbuktu || {});
  var cfg = NS.config || window.TIMBUKTU_CONFIG || {};

  var SUPABASE_URL = typeof cfg.SUPABASE_URL === "string" ? cfg.SUPABASE_URL.trim() : "";
  var SUPABASE_ANON_KEY = typeof cfg.SUPABASE_ANON_KEY === "string" ? cfg.SUPABASE_ANON_KEY.trim() : "";
  var SDK_URL = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
  var OAUTH_PROVIDERS = ["google", "github", "apple"];
  var PLACEHOLDER_PATTERN = /^(your[-_]|paste[-_]|replace[-_]|<|xxx|sk_|service_role)/i;

  var configured =
    /^https?:\/\/[^\s]+$/i.test(SUPABASE_URL) &&
    SUPABASE_ANON_KEY.length > 0 &&
    !PLACEHOLDER_PATTERN.test(SUPABASE_URL) &&
    !PLACEHOLDER_PATTERN.test(SUPABASE_ANON_KEY);

  var client = null;
  var clientPromise = null;
  var listenerAttached = false;
  var changeHandler = null;

  function AuthError(code, cause) {
    this.name = "AuthError";
    this.code = code;
    this.message = code;
    this.cause = cause || null;
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, AuthError);
    }
  }
  AuthError.prototype = Object.create(Error.prototype);
  AuthError.prototype.constructor = AuthError;

  function isAuthError(error) {
    return !!error && error.name === "AuthError" && typeof error.code === "string";
  }

  function getClient() {
    if (!configured) {
      return Promise.reject(new AuthError("not_configured"));
    }
    if (client) {
      return Promise.resolve(client);
    }
    if (!clientPromise) {
      clientPromise = import(SDK_URL)
        .then(function (mod) {
          var createClient = mod.createClient || (mod.default && mod.default.createClient);
          if (typeof createClient !== "function") {
            throw new AuthError("sdk_load_failed");
          }
          client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
            auth: {
              persistSession: true,
              autoRefreshToken: true,
              detectSessionInUrl: true,
              flowType: "pkce"
            }
          });
          return client;
        })
        .catch(function (error) {
          clientPromise = null;
          if (isAuthError(error)) {
            throw error;
          }
          throw new AuthError("sdk_load_failed", error);
        });
    }
    return clientPromise;
  }

  function getRedirectUrl() {
    // Hardened: origin + path ONLY. Query and fragment (which may carry
    // attacker-supplied params such as ?next=https://evil.example) are never
    // propagated into redirectTo, so the OAuth / magic-link return address
    // cannot be hijacked.
    if (!/^https?:$/.test(window.location.protocol)) {
      return null;
    }
    return window.location.origin + window.location.pathname;
  }

  function mapError(error) {
    if (isAuthError(error)) {
      return error;
    }
    var raw = "";
    if (error) {
      raw = String(error.code || error.error_code || error.message || "").toLowerCase();
    }
    if (raw.indexOf("rate") !== -1 || raw.indexOf("too_many") !== -1 || raw.indexOf("429") !== -1) {
      return new AuthError("rate_limited", error);
    }
    if (raw.indexOf("email") !== -1 && (raw.indexOf("invalid") !== -1 || raw.indexOf("valid") !== -1 || raw.indexOf("format") !== -1)) {
      return new AuthError("invalid_email", error);
    }
    if (raw.indexOf("not configured") !== -1 || raw.indexOf("provider is not enabled") !== -1 || raw.indexOf("unsupported provider") !== -1) {
      return new AuthError("provider_unavailable", error);
    }
    return new AuthError("sign_in_failed", error);
  }

  /**
   * Initialise Supabase (when configured) and restore any persisted session.
   * Resolves with { configured, session, error? } and never rejects.
   */
  function init(onChange) {
    changeHandler = typeof onChange === "function" ? onChange : null;

    if (!configured) {
      return Promise.resolve({ configured: false, session: null });
    }

    return getClient()
      .then(function (sb) {
        if (!listenerAttached) {
          listenerAttached = true;
          sb.auth.onAuthStateChange(function (event, session) {
            if (typeof changeHandler !== "function") {
              return;
            }
            if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED" || event === "TOKEN_REFRESHED") {
              try {
                changeHandler(session || null, event);
              } catch (handlerError) {
                /* UI listeners must never break the auth client. */
              }
            }
          });
        }
        return sb.auth.getSession().then(function (result) {
          if (result.error) {
            throw mapError(result.error);
          }
          return {
            configured: true,
            session: (result.data && result.data.session) || null
          };
        });
      })
      .catch(function (error) {
        return {
          configured: configured,
          session: null,
          error: isAuthError(error) ? error.code : "sdk_load_failed"
        };
      });
  }

  /**
   * Start an OAuth redirect with Google, GitHub, or Apple.
   * On success the browser navigates away to the provider.
   */
  function signInWithProvider(provider) {
    if (OAUTH_PROVIDERS.indexOf(provider) === -1) {
      return Promise.reject(new AuthError("invalid_provider"));
    }
    if (!configured) {
      return Promise.reject(new AuthError("not_configured"));
    }
    var redirectTo = getRedirectUrl();
    if (!redirectTo) {
      return Promise.reject(new AuthError("need_http"));
    }
    return getClient()
      .then(function (sb) {
        return sb.auth.signInWithOAuth({
          provider: provider,
          options: { redirectTo: redirectTo }
        });
      })
      .then(function (result) {
        if (result.error) {
          throw mapError(result.error);
        }
        return { started: true };
      })
      .catch(function (error) {
        throw isAuthError(error) ? error : new AuthError("sign_in_failed", error);
      });
  }

  /**
   * Send a passwordless magic link to the given email address.
   */
  function sendMagicLink(email) {
    if (!configured) {
      return Promise.reject(new AuthError("not_configured"));
    }
    var redirectTo = getRedirectUrl();
    if (!redirectTo) {
      return Promise.reject(new AuthError("need_http"));
    }
    var cleanEmail = String(email || "").trim().toLowerCase();
    return getClient()
      .then(function (sb) {
        return sb.auth.signInWithOtp({
          email: cleanEmail,
          options: {
            emailRedirectTo: redirectTo,
            shouldCreateUser: true
          }
        });
      })
      .then(function (result) {
        if (result.error) {
          throw mapError(result.error);
        }
        return { sent: true };
      })
      .catch(function (error) {
        throw isAuthError(error) ? error : new AuthError("sign_in_failed", error);
      });
  }

  /**
   * Sign out of Supabase. Resolves either way; the UI handles local cleanup.
   */
  function signOut() {
    if (!configured) {
      return Promise.resolve();
    }
    return getClient()
      .then(function (sb) {
        return sb.auth.signOut();
      })
      .catch(function () {
        /* Try a local-only sign-out if the network call failed. */
        if (!client) {
          return;
        }
        return client.auth.signOut({ scope: "local" }).catch(function () {
          /* Nothing else to do; the app clears its UI session. */
        });
      });
  }

  NS.auth = Object.freeze({
    isConfigured: configured,
    providers: Object.freeze(["google", "github", "apple", "email"]),
    init: init,
    signInWithProvider: signInWithProvider,
    sendMagicLink: sendMagicLink,
    signOut: signOut
  });
})();
