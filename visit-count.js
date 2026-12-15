// Only set this once the BuildMore EU project and the privacy notice are ready.
const PROJECT_TOKEN = "";
const SDK_URL = "https://eu-assets.i.posthog.com/static/1.455.4/array.js";
const SDK_INTEGRITY = "sha384-uD39aaReHUMVo/NQRsABt54T55SvOYesui3y7gvvX4terraNv2ydc4p1JKtTvxAK";
// A Cloudflare Worker (worker/visitor-country.js) that answers with the visitor's country and never the IP.
const COUNTRY_URL = "https://buildmore-geo.pingai.eu";
const COUNTRY_TIMEOUT_MS = 1000;

let visitorCountry = null;

function mayCountVisits() {
  return (
    location.origin === "https://buildmore.pingai.eu" && navigator.globalPrivacyControl !== true
  );
}

// PostHog removes the IP before its own location lookup in cookieless mode, so the country comes from the Worker.
async function lookUpCountry() {
  try {
    const response = await fetch(COUNTRY_URL, {
      cache: "no-store",
      credentials: "omit",
      signal: AbortSignal.timeout(COUNTRY_TIMEOUT_MS),
    });
    const { country } = await response.json();

    return /^[A-Z]{2}$/.test(country) ? country : null;
  } catch {
    return null;
  }
}

function pageviewProperties(properties) {
  const referrer = /^https?:\/\//i.test(document.referrer) ? new URL(document.referrer) : {};
  const { origin = "$direct", hostname = "$direct" } = referrer;

  return {
    token: properties.token,
    distinct_id: properties.distinct_id,
    $cookieless_mode: properties.$cookieless_mode,
    $raw_user_agent: properties.$raw_user_agent,
    $process_person_profile: false,
    $current_url: location.origin + location.pathname,
    $host: location.hostname,
    $pathname: location.pathname,
    $referrer: origin,
    $referring_domain: hostname,
    $browser: properties.$browser,
    $device_type: properties.$device_type,
    $os: properties.$os,
    $lib: properties.$lib,
    $lib_version: properties.$lib_version,
    ...(visitorCountry && { $geoip_country_code: visitorCountry }),
  };
}

function pageviewOnly(event) {
  if (event?.event !== "$pageview" || !mayCountVisits()) return null;

  return { ...event, properties: pageviewProperties(event.properties) };
}

function startVisitCount() {
  if (!mayCountVisits()) return;

  window.posthog.init(PROJECT_TOKEN, {
    api_host: "https://eu.i.posthog.com",
    defaults: "2026-08-30",
    cookieless_mode: "always",
    person_profiles: "never",
    capture_pageview: true,
    capture_pageleave: false,
    request_batching: false,
    autocapture: false,
    capture_heatmaps: false,
    capture_dead_clicks: false,
    capture_performance: false,
    capture_exceptions: false,
    disable_session_recording: true,
    disable_surveys: true,
    advanced_disable_flags: true,
    disable_external_dependency_loading: true,
    before_send: pageviewOnly,
  });
}

if (PROJECT_TOKEN && mayCountVisits()) {
  const script = document.createElement("script");
  script.src = SDK_URL;
  script.integrity = SDK_INTEGRITY;
  script.crossOrigin = "anonymous";
  script.onload = async () => {
    visitorCountry = await lookUpCountry();
    startVisitCount();
  };
  document.head.append(script);
}
