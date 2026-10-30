// v1.28.2 — agent embed.js endpoint (SSE + markdown + mobile-first + a11y)
//
// v1.28.2 polish on top of v1.26.2's SSE foundation:
//   - Markdown rendering for agent responses (bold / italic / code spans /
//     links with rel=noopener / bullet lists / line breaks). Inline parser
//     in the IIFE — no external dep on the operator's site.
//   - Mobile-first: full-screen panel below 640px (Intercom pattern).
//   - Brand inheritance: operator's logo (workspace.theme.logoUrl) renders
//     in panel header; falls back to first-letter avatar.
//   - Accessibility: role=dialog + aria-label on panel, role=log +
//     aria-live=polite on messages, screen-reader label on textarea, Esc
//     closes panel + returns focus to bubble, focus-visible outlines.
//   - Spring animations: bubble + panel reveal use cubic-bezier(.34,1.56,.64,1).
//     Per-message slide-in. Respects prefers-reduced-motion.
//   - UX: textarea (auto-grows to 120px), Enter sends, Shift+Enter newline,
//     animated typing dots (was "Typing..." text).
//
// Operators add a single line to their site:
//   <script src="https://app.seldonframe.com/api/v1/public/agent/<orgSlug>--<agentSlug>/embed.js" async></script>
//
// The script injects a bottom-right chat bubble + chat panel. Click
// bubble → panel opens → user types → POST to /turn → response appears.
// Anonymous session id is stored in localStorage so multi-message
// sessions thread together.
//
// The widget itself is intentionally minimal CSS (works on any site
// without conflicts). Theming via the agent's blueprint.greeting +
// the workspace's primaryColor (queried at embed-load time).

import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { agents, organizations } from "@/db/schema";
import {
  buildEmbedGoogleFontUrl,
  getArchetypeStyleTokens,
  type ArchetypeStyleTokens,
} from "@/lib/workspace/aesthetic-archetypes";
// 2026-05-23 — Defensive backfill for pre-fix workspaces whose theme
// row is at the legacy DB-default (teal + Inter). v1.55.0 dropped
// enhance-blocks from the default workspace-creation path so the
// archetype was never written, leaving every public chatbot bubble
// teal regardless of vertical. We now call applyArchetypeThemeToOrg
// here so existing workspaces self-heal on next embed request. New
// workspaces hit the same logic in v2/complete BEFORE the chatbot
// activates — this is the safety net for the existing ones.
import { applyArchetypeThemeToOrg } from "@/lib/workspace/apply-archetype-theme";
import { resolvePublicEmbedOrigin } from "@/lib/agents/public-embed-origin";

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug: agentSlugPath } = await context.params;
  const [orgSlugPart, agentSlugPart] = agentSlugPath.includes("--")
    ? agentSlugPath.split("--", 2)
    : [agentSlugPath, "default"];

  const [agentRow] = await db
    .select({
      id: agents.id,
      name: agents.name,
      slug: agents.slug,
      status: agents.status,
      blueprint: agents.blueprint,
      orgId: organizations.id,
      orgSlug: organizations.slug,
      orgName: organizations.name,
      theme: organizations.theme,
    })
    .from(agents)
    .innerJoin(organizations, eq(organizations.id, agents.orgId))
    .where(
      and(
        eq(organizations.slug, orgSlugPart),
        eq(agents.slug, agentSlugPart),
      ),
    )
    .limit(1);

  // Even if not found, return a no-op script (don't 404 — that
  // would log noise on the operator's website console).
  const publicOrigin = resolvePublicEmbedOrigin(request);
  const turnUrl = `${publicOrigin}/api/v1/public/agent/${orgSlugPart}--${agentSlugPart}/turn`;

  if (!agentRow || agentRow.slug !== agentSlugPart || !["live", "test"].includes(agentRow.status)) {
    console.warn(JSON.stringify({
      event: "embed_js_noop_returned",
      slug: agentSlugPath,
      reason: !agentRow ? "agent_not_found" :
              agentRow.slug !== agentSlugPart ? "slug_mismatch" :
              `status_${agentRow.status}`,
    }));
    return new NextResponse(
      `// SF agent embed: agent not live or not found (org=${orgSlugPart}, agent=${agentSlugPart})\n`,
      {
        status: 200,
        headers: {
          "Content-Type": "application/javascript; charset=utf-8",
          "Cache-Control": "public, max-age=60",
        },
      },
    );
  }

  const blueprint = (agentRow.blueprint ?? {}) as {
    greeting?: string;
  };
  const greeting = (blueprint.greeting ?? "Hi! How can I help?").replace(
    /[\\`$]/g,
    "\\$&",
  );

  // 2026-05-23 — Lazy archetype backfill for pre-fix workspaces.
  // If theme.aestheticArchetype is missing, classify from soul and patch
  // theme so the embed renders the archetype palette/font on THIS
  // request (not just the next one). We then refetch the theme so the
  // tokens reflect the patched values. Idempotent — no-op when the
  // archetype is already set, which is the steady-state hot path.
  let resolvedTheme = agentRow.theme;
  if (!resolvedTheme?.aestheticArchetype) {
    const backfill = await applyArchetypeThemeToOrg(agentRow.orgId);
    if (backfill.wrote) {
      const [reread] = await db
        .select({ theme: organizations.theme })
        .from(organizations)
        .where(eq(organizations.id, agentRow.orgId))
        .limit(1);
      if (reread) resolvedTheme = reread.theme;
    }
  }

  // 2026-05-22 — Brand-aware embed.
  //
  // Previously, only theme.primaryColor + theme.logoUrl were threaded
  // through. Every workspace got the same Inter-on-teal bubble regardless
  // of vertical. Now we also read theme.aestheticArchetype (set at
  // workspace creation in v1.54.0) + theme.fontFamily, and project the
  // archetype onto a palette + font pair via getArchetypeStyleTokens.
  // A bold-urgency plumber gets a red bubble + Outfit headline; a
  // clinical-trust dental office gets a calm navy bubble + Cabinet
  // Grotesk; a brutalist creative studio gets near-black + sharp accents.
  // Workspaces without an archetype (pre-1.54, or partial-creation state)
  // get the SeldonFrame default tokens — visually identical to the old
  // #111111 fallback.
  const themeRaw = (resolvedTheme ?? null) as {
    primaryColor?: string;
    logoUrl?: string;
    aestheticArchetype?: string;
    fontFamily?: string;
  } | null;
  const archetypeTokens = getArchetypeStyleTokens(themeRaw?.aestheticArchetype ?? null);
  // Stored theme.primaryColor wins (operator can customize it explicitly
  // via update_theme); else fall back to the archetype primary. The
  // archetype IS the source of truth for secondary/background/text/border
  // because those tokens aren't stored on the theme row today.
  const primaryColor = themeRaw?.primaryColor ?? archetypeTokens.primary;
  // Stored fontFamily wins for the body font (mirrors PublicThemeProvider).
  // Headline always comes from the archetype since it's not stored.
  const bodyFont =
    typeof themeRaw?.fontFamily === "string" && themeRaw.fontFamily.length > 0
      ? themeRaw.fontFamily
      : archetypeTokens.bodyFont;
  const effectiveTokens: ArchetypeStyleTokens = {
    ...archetypeTokens,
    primary: primaryColor,
    bodyFont,
  };
  const googleFontUrl = buildEmbedGoogleFontUrl(
    effectiveTokens.headlineFont,
    effectiveTokens.bodyFont,
  );
  const logoUrl =
    typeof themeRaw?.logoUrl === "string" && /^https?:\/\//.test(themeRaw.logoUrl)
      ? themeRaw.logoUrl
      : null;
  const orgName = agentRow.orgName.replace(/[\\`$"<>]/g, "");

  const script = renderEmbedScript({
    turnUrl,
    greeting,
    tokens: effectiveTokens,
    googleFontUrl,
    orgName,
    logoUrl,
  });

  return new NextResponse(script, {
    status: 200,
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      // Short cache — operators iterate on greeting / branding.
      "Cache-Control": "public, max-age=300",
    },
  });
}

function renderEmbedScript(input: {
  turnUrl: string;
  greeting: string;
  tokens: ArchetypeStyleTokens;
  googleFontUrl: string | null;
  orgName: string;
  logoUrl: string | null;
}): string {
  // bodyFontStack is the CSS font-family value the panel uses.
  const bodyFontStack = `'${input.tokens.bodyFont}',system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif`;
  const headlineFontStack = `'${input.tokens.headlineFont}',${bodyFontStack}`;
  const config = {
    turnUrl: input.turnUrl,
    greeting: input.greeting,
    primaryColor: input.tokens.primary,
    secondaryColor: input.tokens.secondary,
    backgroundColor: input.tokens.background,
    textColor: input.tokens.text,
    borderColor: input.tokens.border,
    bodyFontStack,
    headlineFontStack,
    googleFontUrl: input.googleFontUrl,
    orgName: input.orgName,
    logoUrl: input.logoUrl,
  };
  // The embed runs as an IIFE inside an isolated Shadow Root (Shadow DOM).
  // Complete CSS encapsulation prevents collision with host site CSS (e.g. WordPress, Webflow, Shopify).
  return `(function(){
  if (window.__sf_agent_loaded__) return;
  window.__sf_agent_loaded__ = true;
  var CFG = ${JSON.stringify(config)};
  var SESSION_KEY = "sf_agent_v3_session_" + (CFG.turnUrl.split("/turn")[0].split("/").pop() || "default");
  var CONVERSATION_KEY = SESSION_KEY + "_conversation";
  var sessionId = (function(){
    try {
      var existing = localStorage.getItem(SESSION_KEY);
      if (existing) return existing;
      var fresh = "anon-" + Math.random().toString(36).slice(2) + "-" + Date.now().toString(36);
      localStorage.setItem(SESSION_KEY, fresh);
      return fresh;
    } catch(e) { return "anon-" + Date.now().toString(36); }
  })();
  var conversationId = (function(){
    try {
      return localStorage.getItem(CONVERSATION_KEY) || null;
    } catch(e) {
      return null;
    }
  })();
  var restoredConversation = Boolean(conversationId);
  var startNewConversation = false;
  function persistConversationId(id){
    if (!id) return;
    conversationId = id;
    restoredConversation = true;
    startNewConversation = false;
    try {
      localStorage.setItem(CONVERSATION_KEY, id);
    } catch(e) {}
  }

  // 1. Shadow DOM Host container
  var host = document.createElement("div");
  host.id = "sf-agent-shadow-host";
  host.style.cssText = "all:initial;position:fixed;bottom:0;right:0;z-index:2147483647;pointer-events:none;";
  document.body.appendChild(host);
  var shadow = host.attachShadow({ mode: "open" });

  if (CFG.googleFontUrl) {
    var fontLink = document.createElement("link");
    fontLink.rel = "stylesheet";
    fontLink.href = CFG.googleFontUrl;
    shadow.appendChild(fontLink);
  }

  var style = document.createElement("style");
  style.textContent = [
    "*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}",
    ":host{font-family:" + CFG.bodyFontStack + ";-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale}",
    // Launcher Wrapper (Orb + Floating Welcome Pill)
    ".sf-agent-launcher-wrap{position:fixed;bottom:20px;right:20px;display:flex;align-items:center;gap:12px;pointer-events:none;z-index:2147483646;transition:opacity .24s ease,transform .28s cubic-bezier(.34,1.56,.64,1)}",
    ".sf-agent-launcher-wrap.hidden{opacity:0;pointer-events:none;transform:scale(0.85)}",
    // Floating Welcome Pill
    ".sf-agent-welcome-pill{pointer-events:auto;background:rgba(255,255,255,0.96);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border:1px solid rgba(0,0,0,0.08);padding:8px 16px;border-radius:9999px;font-family:" + CFG.headlineFontStack + ";font-size:13px;font-weight:600;color:#1e293b;box-shadow:0 6px 20px rgba(0,0,0,0.1),0 2px 6px rgba(0,0,0,0.04);cursor:pointer;transition:all .22s cubic-bezier(.34,1.56,.64,1);display:flex;align-items:center;gap:6px;user-select:none;white-space:nowrap}",
    ".sf-agent-welcome-pill:hover{transform:translateY(-2px);box-shadow:0 10px 28px rgba(0,0,0,0.14),0 4px 10px rgba(0,0,0,0.06);color:#0f172a}",
    ".sf-agent-welcome-pill:active{transform:scale(.97)}",
    // 21st.dev Animated Circular AI Orb
    ".sf-agent-bubble{position:relative;width:62px;height:62px;border-radius:50%;background:" + CFG.primaryColor + ";background-image:radial-gradient(circle at 32% 28%, rgba(255,255,255,0.3), transparent 70%);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 10px 30px rgba(0,0,0,0.18),0 0 20px rgba(99,102,241,0.3);border:none;pointer-events:auto;transition:transform .28s cubic-bezier(.34,1.56,.64,1),box-shadow .22s ease;user-select:none;flex-shrink:0}",
    ".sf-agent-bubble:hover{transform:scale(1.08) translateY(-2px);box-shadow:0 14px 38px rgba(0,0,0,0.22),0 0 28px rgba(99,102,241,0.45)}",
    ".sf-agent-bubble:active{transform:scale(.95) translateY(0)}",
    ".sf-agent-bubble:focus-visible{outline:2px solid " + CFG.primaryColor + ";outline-offset:3px}",
    ".sf-agent-orb-aura{position:absolute;inset:-4px;border-radius:50%;background:conic-gradient(from 0deg, #6366f1, #10b981, #06b6d4, #8b5cf6, #6366f1);filter:blur(8px);opacity:0.65;z-index:-1;animation:sf-orb-pulse 4s linear infinite}",
    "@keyframes sf-orb-pulse{0%{transform:rotate(0deg) scale(0.95);opacity:0.55}50%{transform:rotate(180deg) scale(1.08);opacity:0.8}100%{transform:rotate(360deg) scale(0.95);opacity:0.55}}",
    ".sf-agent-bubble-icon{width:26px;height:26px;display:flex;align-items:center;justify-content:center;transition:transform .2s ease}",
    ".sf-agent-bubble:hover .sf-agent-bubble-icon{transform:scale(1.1)}",
    // Panel: Frosted glassmorphism + spring reveal
    ".sf-agent-panel{position:fixed;bottom:80px;right:20px;width:390px;max-width:calc(100vw - 32px);height:580px;max-height:calc(100vh - 100px);background:rgba(255,255,255,0.96);backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);border:1px solid rgba(0,0,0,0.08);border-radius:20px;box-shadow:0 24px 60px rgba(0,0,0,0.16),0 4px 16px rgba(0,0,0,0.06);display:flex;flex-direction:column;overflow:hidden;font-family:" + CFG.bodyFontStack + ";opacity:0;transform:translateY(12px) scale(.96);pointer-events:none;transition:opacity .22s ease,transform .28s cubic-bezier(.34,1.56,.64,1);z-index:2147483647}",
    ".sf-agent-panel.open{opacity:1;transform:translateY(0) scale(1);pointer-events:auto}",
    // Mobile Responsiveness
    "@media (max-width:640px){.sf-agent-panel{bottom:10px;right:10px;left:10px;width:calc(100vw - 20px);max-width:calc(100vw - 20px);height:min(82dvh,580px);max-height:min(82dvh,580px);border-radius:20px;box-shadow:0 16px 48px rgba(0,0,0,0.22)}.sf-agent-bubble{bottom:16px;right:16px;width:56px;height:56px}.sf-agent-welcome-pill{display:none}.sf-agent-input{font-size:16px}}",
    "@media (prefers-reduced-motion:reduce){.sf-agent-panel,.sf-agent-bubble,.sf-agent-msg,.sf-agent-orb-aura,.sf-agent-launcher-wrap{transition:none;animation:none}}",
    // Header
    ".sf-agent-header{padding:12px 16px;background:rgba(255,255,255,0.92);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border-bottom:1px solid rgba(0,0,0,0.06);color:#0f172a;display:flex;justify-content:space-between;align-items:center;gap:10px}",
    ".sf-agent-header-left{display:flex;align-items:center;gap:10px;min-width:0}",
    ".sf-agent-logo{width:32px;height:32px;border-radius:10px;background:" + CFG.primaryColor + ";color:#fff;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:700;flex-shrink:0;overflow:hidden;box-shadow:0 2px 6px rgba(0,0,0,0.1);font-family:" + CFG.headlineFontStack + "}",
    ".sf-agent-logo img{width:100%;height:100%;object-fit:cover}",
    ".sf-agent-header-info{min-width:0;display:flex;flex-direction:column}",
    ".sf-agent-header-title{font-size:14px;font-weight:700;color:#0f172a;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:" + CFG.headlineFontStack + "}",
    ".sf-agent-header-status{display:flex;align-items:center;gap:5px;font-size:11px;color:#10b981;font-weight:500}",
    ".sf-agent-online-dot{width:6px;height:6px;background:#10b981;border-radius:50%;box-shadow:0 0 6px #10b981}",
    ".sf-agent-header-actions{display:flex;align-items:center;gap:6px;flex-shrink:0}",
    ".sf-agent-new-chat{background:rgba(0,0,0,0.05);border:1px solid rgba(0,0,0,0.06);color:#334155;cursor:pointer;font-size:11px;font-weight:500;padding:5px 10px;border-radius:9999px;font-family:inherit;transition:all .15s ease}",
    ".sf-agent-new-chat:hover{background:rgba(0,0,0,0.1);color:#0f172a}",
    ".sf-agent-new-chat:focus-visible{outline:2px solid " + CFG.primaryColor + ";outline-offset:1px}",
    ".sf-agent-close{background:transparent;border:none;color:#64748b;cursor:pointer;font-size:22px;padding:2px 8px;border-radius:6px;line-height:1;transition:all .15s ease}",
    ".sf-agent-close:hover{color:#0f172a;background:rgba(0,0,0,0.05)}",
    ".sf-agent-close:focus-visible{outline:2px solid " + CFG.primaryColor + ";outline-offset:1px}",
    // Message container
    ".sf-agent-messages{flex:1;overflow-y:auto;overflow-x:hidden;min-width:0;padding:16px;display:flex;flex-direction:column;gap:12px;background:" + CFG.backgroundColor + ";scroll-behavior:smooth}",
    ".sf-agent-msg{max-width:85%;min-width:0;padding:10px 14px;border-radius:16px;font-size:14px;line-height:1.5;word-wrap:break-word;overflow-wrap:anywhere;animation:sf-agent-msg-in .22s cubic-bezier(.34,1.56,.64,1)}",
    "@keyframes sf-agent-msg-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}",
    ".sf-agent-msg.user{align-self:flex-end;background:" + CFG.primaryColor + ";color:#fff;border-bottom-right-radius:4px;box-shadow:0 2px 8px rgba(0,0,0,0.08)}",
    ".sf-agent-msg.assistant{align-self:flex-start;background:#fff;color:" + CFG.textColor + ";border-bottom-left-radius:4px;border:1px solid " + CFG.borderColor + ";box-shadow:0 2px 8px rgba(0,0,0,0.04)}",
    ".sf-agent-msg.system{align-self:center;color:#64748b;font-size:12px;background:rgba(0,0,0,0.04);border-radius:9999px;padding:4px 12px;border:none}",
    // Markdown formatting
    ".sf-agent-msg.assistant strong{font-weight:600;color:inherit}",
    ".sf-agent-msg.assistant em{font-style:italic}",
    ".sf-agent-msg.assistant a{color:" + CFG.primaryColor + ";text-decoration:underline}",
    ".sf-agent-msg.assistant code{background:#f1f5f9;padding:1px 5px;border-radius:4px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.92em}",
    ".sf-agent-msg.assistant ul{margin:6px 0;padding-left:18px}",
    ".sf-agent-msg.assistant li{margin:2px 0}",
    // Polished typing indicator with status text
    ".sf-agent-typing{align-self:flex-start;background:#fff;border:1px solid rgba(0,0,0,0.08);border-radius:14px;padding:8px 14px;display:inline-flex;align-items:center;gap:8px;font-size:12px;color:#64748b;box-shadow:0 2px 6px rgba(0,0,0,0.04);animation:sf-agent-msg-in .2s ease}",
    ".sf-agent-typing-dots{display:inline-flex;gap:4px;align-items:center}",
    ".sf-agent-typing-dots span{width:6px;height:6px;background:" + CFG.primaryColor + ";border-radius:50%;animation:sf-agent-typing-bounce 1.2s infinite ease-in-out}",
    ".sf-agent-typing-dots span:nth-child(2){animation-delay:.18s}",
    ".sf-agent-typing-dots span:nth-child(3){animation-delay:.36s}",
    "@keyframes sf-agent-typing-bounce{0%,60%,100%{opacity:.3;transform:translateY(0)}30%{opacity:1;transform:translateY(-4px)}}",
    ".sf-agent-typing-text{font-size:12px;color:#64748b;font-weight:500}",
    // 1-Tap Quick Action Chips
    ".sf-agent-chips{display:flex;flex-wrap:wrap;gap:6px;padding:8px 14px;background:rgba(248,250,252,0.95);border-top:1px solid rgba(0,0,0,0.06);transition:all .2s ease}",
    ".sf-agent-chip{background:#fff;border:1px solid rgba(0,0,0,0.1);color:#334155;border-radius:9999px;padding:6px 12px;font-size:12px;font-weight:500;cursor:pointer;font-family:inherit;transition:all .18s cubic-bezier(.34,1.56,.64,1);box-shadow:0 1px 3px rgba(0,0,0,0.04);white-space:nowrap}",
    ".sf-agent-chip:hover{border-color:" + CFG.primaryColor + ";color:" + CFG.primaryColor + ";transform:translateY(-1px);box-shadow:0 4px 10px rgba(0,0,0,0.08)}",
    ".sf-agent-chip:active{transform:scale(.97)}",
    // Input form
    ".sf-agent-form{display:flex;gap:8px;padding:12px;border-top:1px solid " + CFG.borderColor + ";background:#fff;align-items:flex-end}",
    ".sf-agent-input{flex:1;padding:10px 14px;border:1px solid " + CFG.borderColor + ";border-radius:12px;font-size:14px;outline:none;font-family:inherit;resize:none;max-height:120px;line-height:1.4;transition:border-color .15s,box-shadow .15s;color:" + CFG.textColor + ";background:#fff;-webkit-text-fill-color:" + CFG.textColor + "}",
    ".sf-agent-input::placeholder{color:#94a3b8;opacity:1}",
    ".sf-agent-input:focus{border-color:" + CFG.primaryColor + ";box-shadow:0 0 0 3px rgba(0,0,0,0.05)}",
    ".sf-agent-send{padding:10px 16px;background:" + CFG.primaryColor + ";color:#fff;border:none;border-radius:12px;cursor:pointer;font-size:14px;font-weight:600;height:42px;flex-shrink:0;transition:transform .12s ease,opacity .15s ease;font-family:" + CFG.headlineFontStack + "}",
    ".sf-agent-send:hover:not(:disabled){transform:translateY(-1px)}",
    ".sf-agent-send:active:not(:disabled){transform:translateY(0) scale(.97)}",
    ".sf-agent-send:focus-visible{outline:2px solid " + CFG.primaryColor + ";outline-offset:2px}",
    ".sf-agent-send:disabled{opacity:.5;cursor:not-allowed}",
    ".sf-agent-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}"
  ].join("");
  shadow.appendChild(style);

  var launcherWrap = document.createElement("div");
  launcherWrap.className = "sf-agent-launcher-wrap";

  var welcomePill = document.createElement("div");
  welcomePill.className = "sf-agent-welcome-pill";
  welcomePill.setAttribute("role", "button");
  welcomePill.setAttribute("tabindex", "0");
  welcomePill.setAttribute("aria-label", "Questions or book online? Ask AI");
  welcomePill.innerHTML = '<span>Questions or book online? Ask AI ✨</span>';

  var bubble = document.createElement("button");
  bubble.className = "sf-agent-bubble";
  bubble.setAttribute("aria-label", "Open AI Assistant & Booking");
  bubble.setAttribute("aria-expanded", "false");
  bubble.innerHTML = [
    '<div class="sf-agent-orb-aura"></div>',
    '<span class="sf-agent-bubble-icon">',
    '<svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/><path d="M19 4v3"/><path d="M20.5 5.5h-3"/></svg>',
    '</span>'
  ].join("");

  launcherWrap.appendChild(welcomePill);
  launcherWrap.appendChild(bubble);

  var panel = document.createElement("div");
  panel.className = "sf-agent-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Chat with " + CFG.orgName);
  panel.setAttribute("aria-modal", "false");
  var logoMarkup = CFG.logoUrl
    ? '<span class="sf-agent-logo"><img src="' + escapeAttr(CFG.logoUrl) + '" alt="" /></span>'
    : '<span class="sf-agent-logo">' + escapeHtml(CFG.orgName.charAt(0).toUpperCase()) + '</span>';
  panel.innerHTML = [
    '<div class="sf-agent-header">',
    '<div class="sf-agent-header-left">',
    logoMarkup,
    '<div class="sf-agent-header-info">',
    '<strong class="sf-agent-header-title">' + escapeHtml(CFG.orgName) + '</strong>',
    '<div class="sf-agent-header-status"><span class="sf-agent-online-dot"></span><span>🟢 AI Assistant • Answers &amp; Booking</span></div>',
    '</div>',
    '</div>',
    '<div class="sf-agent-header-actions">',
    '<button class="sf-agent-new-chat" aria-label="Start a new chat" type="button">New chat</button>',
    '<button class="sf-agent-close" aria-label="Close chat" type="button">\u00d7</button>',
    '</div>',
    '</div>',
    '<div class="sf-agent-messages" id="sf-agent-msgs" role="log" aria-live="polite" aria-relevant="additions"></div>',
    '<div class="sf-agent-chips" id="sf-agent-chips">',
    '<button class="sf-agent-chip" type="button" data-msg="I\'d like to check appointment availability. What times are open?">📅 Book Service Slot</button>',
    '<button class="sf-agent-chip" type="button" data-msg="I need an AC / furnace diagnostic. What is your earliest opening?">❄️ AC / Furnace Diagnostic</button>',
    '<button class="sf-agent-chip" type="button" data-msg="What are your service pricing and maintenance plans?">💰 Pricing &amp; Maintenance</button>',
    '</div>',
    '<form class="sf-agent-form" id="sf-agent-form" autocomplete="off">',
    '<label for="sf-agent-input" class="sf-agent-sr">Message</label>',
    '<textarea class="sf-agent-input" id="sf-agent-input" rows="1" placeholder="Type a message..." aria-label="Type a message"></textarea>',
    '<button class="sf-agent-send" type="submit" aria-label="Send message">Send</button>',
    '</form>',
  ].join("");

  function escapeHtml(s){return String(s).replace(/[&<>"']/g, function(c){return ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[c];});}
  function escapeAttr(s){return escapeHtml(s);}

  function renderMarkdown(text){
    var safe = escapeHtml(text);
    safe = safe.replace(/\`([^\`\n]+)\`/g, '<code>$1</code>');
    safe = safe.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
    safe = safe.replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g, '$1<em>$2</em>');
    safe = safe.replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    var lines = safe.split("\n");
    var out = [];
    var inList = false;
    for (var i = 0; i < lines.length; i++){
      var line = lines[i];
      var bullet = line.match(/^- (.+)$/);
      if (bullet){
        if (!inList){ out.push("<ul>"); inList = true; }
        out.push("<li>" + bullet[1] + "</li>");
      } else {
        if (inList){ out.push("</ul>"); inList = false; }
        out.push(line);
      }
    }
    if (inList) out.push("</ul>");
    return out.join("\n").replace(/\n/g, "<br>");
  }

  var msgsEl = panel.querySelector("#sf-agent-msgs");
  var formEl = panel.querySelector("#sf-agent-form");
  var inputEl = panel.querySelector("#sf-agent-input");
  var sendBtn = panel.querySelector(".sf-agent-send");
  var closeBtn = panel.querySelector(".sf-agent-close");
  var newChatBtn = panel.querySelector(".sf-agent-new-chat");
  var chipsEl = panel.querySelector("#sf-agent-chips");

  function appendMessage(role, content){
    var el = document.createElement("div");
    el.className = "sf-agent-msg " + role;
    if (role === "assistant" && content){
      el.innerHTML = renderMarkdown(content);
    } else {
      el.textContent = content;
    }
    msgsEl.appendChild(el);
    msgsEl.scrollTop = msgsEl.scrollHeight;
    return el;
  }

  function appendTyping(){
    var el = document.createElement("div");
    el.className = "sf-agent-typing";
    el.setAttribute("aria-label", "AI Assistant is thinking");
    el.innerHTML = '<span class="sf-agent-typing-dots"><span></span><span></span><span></span></span><span class="sf-agent-typing-text">AI is typing...</span>';
    msgsEl.appendChild(el);
    msgsEl.scrollTop = msgsEl.scrollHeight;
    return el;
  }

  function autoGrow(el){
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 120) + "px";
  }

  function openPanel(){
    panel.classList.add("open");
    launcherWrap.classList.add("hidden");
    bubble.setAttribute("aria-expanded", "true");
    if (!msgsEl.children.length){
      appendMessage("assistant", CFG.greeting);
      if (chipsEl) chipsEl.style.display = "flex";
    }
    setTimeout(function(){ inputEl.focus(); }, 100);
  }
  function closePanel(){
    panel.classList.remove("open");
    launcherWrap.classList.remove("hidden");
    bubble.setAttribute("aria-expanded", "false");
    bubble.focus();
  }

  bubble.addEventListener("click", openPanel);
  welcomePill.addEventListener("click", openPanel);
  welcomePill.addEventListener("keydown", function(e){
    if (e.key === "Enter" || e.key === " "){
      e.preventDefault();
      openPanel();
    }
  });
  closeBtn.addEventListener("click", closePanel);

  newChatBtn.addEventListener("click", function(){
    if (sending) return;
    try {
      localStorage.removeItem(CONVERSATION_KEY);
    } catch(e) {}
    conversationId = null;
    startNewConversation = true;
    restoredConversation = false;
    msgsEl.innerHTML = "";
    appendMessage("assistant", CFG.greeting);
    if (chipsEl) chipsEl.style.display = "flex";
    inputEl.focus();
  });

  if (chipsEl) {
    chipsEl.addEventListener("click", function(e){
      var btn = e.target.closest(".sf-agent-chip");
      if (!btn || sending) return;
      var chipMsg = btn.getAttribute("data-msg");
      if (chipMsg) {
        inputEl.value = chipMsg;
        formEl.requestSubmit();
      }
    });
  }

  document.addEventListener("keydown", function(e){
    if (e.key === "Escape" && panel.classList.contains("open")){
      closePanel();
    }
  });
  inputEl.addEventListener("input", function(){ autoGrow(inputEl); });
  inputEl.addEventListener("keydown", function(e){
    if (e.key === "Enter" && !e.shiftKey){
      e.preventDefault();
      formEl.requestSubmit();
    }
  });

  var sending = false;

  async function callTurnEndpoint(payload, attempt) {
    try {
      return await fetch(CFG.turnUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "text/event-stream" },
        body: JSON.stringify(payload)
      });
    } catch (networkErr) {
      if (attempt < 1) {
        await new Promise(function(resolve){ setTimeout(resolve, 800); });
        return await callTurnEndpoint(payload, attempt + 1);
      }
      throw networkErr;
    }
  }

  formEl.addEventListener("submit", async function(e){
    e.preventDefault();
    if (sending) return;
    var msg = inputEl.value.trim();
    if (!msg) return;
    sending = true;
    inputEl.value = "";
    inputEl.style.height = "auto";
    if (chipsEl) chipsEl.style.display = "none";
    if (sendBtn) sendBtn.disabled = true;
    appendMessage("user", msg);
    var typing = appendTyping();
    try {
      var res = await callTurnEndpoint({
        conversation_id: conversationId,
        anonymous_session_id: sessionId,
        start_new_conversation: startNewConversation,
        message: msg,
        stream: true,
        channel_meta: {
          referrer: document.referrer || null,
          page_url: location.href,
        }
      }, 0);
      var ctype = (res.headers.get("content-type") || "").toLowerCase();
      if (ctype.indexOf("text/event-stream") === -1) {
        var data = await res.json();
        if (data.conversation_id) persistConversationId(data.conversation_id);
        typing.remove();
        appendMessage(data.message ? "assistant" : "system",
          data.message || "Something went wrong. Please try again.");
        return;
      }
      typing.remove();
      var assistantEl = appendMessage("assistant", "");
      assistantEl.dataset.streaming = "true";
      var assistantText = "";
      var reader = res.body.getReader();
      var decoder = new TextDecoder();
      var buffer = "";
      var currentEvent = "delta";
      while (true) {
        var step = await reader.read();
        if (step.done) break;
        buffer += decoder.decode(step.value, { stream: true });
        var lines = buffer.split("\n");
        buffer = lines.pop() || "";
        for (var i = 0; i < lines.length; i++) {
          var line = lines[i];
          if (line.indexOf("event:") === 0) {
            currentEvent = line.slice(6).trim();
          } else if (line.indexOf("data:") === 0) {
            var payload = line.slice(5).trim();
            if (!payload) continue;
            try {
              var json = JSON.parse(payload);
              if (currentEvent === "start" && json.conversation_id) {
                persistConversationId(json.conversation_id);
              } else if (currentEvent === "delta" && json.text) {
                assistantText += json.text;
                assistantEl.innerHTML = renderMarkdown(assistantText);
                msgsEl.scrollTop = msgsEl.scrollHeight;
              } else if (currentEvent === "done") {
                if (json.conversation_id) persistConversationId(json.conversation_id);
                if (assistantText){
                  assistantEl.innerHTML = renderMarkdown(assistantText);
                }
              } else if (currentEvent === "error") {
                if (!assistantText) {
                  assistantEl.remove();
                  appendMessage("system", "Connection issue. Please try again.");
                }
              }
            } catch (parseErr) {}
          }
        }
      }
      assistantEl.dataset.streaming = "false";
      if (!assistantText) {
        assistantEl.remove();
        appendMessage("system", "Something went wrong. Please try again.");
      }
    } catch (err) {
      typing.remove();
      appendMessage("system", "Connection issue. Please try again.");
    } finally {
      sending = false;
      if (sendBtn) sendBtn.disabled = false;
    }
  });

  shadow.appendChild(launcherWrap);
  shadow.appendChild(panel);
})();
`;
}
