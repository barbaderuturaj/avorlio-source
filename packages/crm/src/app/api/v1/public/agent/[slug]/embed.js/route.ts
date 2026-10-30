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

const EMBED_CLIENT_TEMPLATE: string = "(function() {\n  if (window.__sf_agent_loaded__) return;\n  window.__sf_agent_loaded__ = true;\n\n  var CFG = __CONFIG_JSON__;\n\n  var SESSION_KEY = \"sf_agent_v3_session_\" + (CFG.turnUrl.split(\"/turn\")[0].split(\"/\").pop() || \"default\");\n  var CONVERSATION_KEY = SESSION_KEY + \"_conversation\";\n\n  var sessionId = (function() {\n    try {\n      var existing = localStorage.getItem(SESSION_KEY);\n      if (existing) return existing;\n      var fresh = \"anon-\" + Math.random().toString(36).slice(2) + \"-\" + Date.now().toString(36);\n      localStorage.setItem(SESSION_KEY, fresh);\n      return fresh;\n    } catch (e) {\n      return \"anon-\" + Date.now().toString(36);\n    }\n  })();\n\n  var conversationId = (function() {\n    try {\n      return localStorage.getItem(CONVERSATION_KEY) || null;\n    } catch (e) {\n      return null;\n    }\n  })();\n\n  var restoredConversation = Boolean(conversationId);\n  var startNewConversation = false;\n\n  function persistConversationId(id) {\n    if (!id) return;\n    conversationId = id;\n    restoredConversation = true;\n    startNewConversation = false;\n    try {\n      localStorage.setItem(CONVERSATION_KEY, id);\n    } catch (e) {}\n  }\n\n  function initWidget() {\n    if (document.getElementById(\"sf-agent-shadow-host\")) return;\n    if (!document.body) {\n      if (document.readyState === \"loading\") {\n        document.addEventListener(\"DOMContentLoaded\", initWidget);\n      } else {\n        setTimeout(initWidget, 50);\n      }\n      return;\n    }\n\n    var host = document.createElement(\"div\");\n    host.id = \"sf-agent-shadow-host\";\n    host.style.cssText = \"position:fixed;bottom:0;right:0;width:0;height:0;z-index:2147483647;pointer-events:none;overflow:visible;\";\n    document.body.appendChild(host);\n    var shadow = host.attachShadow({ mode: \"open\" });\n\n    if (CFG.googleFontUrl) {\n      var fontLink = document.createElement(\"link\");\n      fontLink.rel = \"stylesheet\";\n      fontLink.href = CFG.googleFontUrl;\n      shadow.appendChild(fontLink);\n    }\n\n    var style = document.createElement(\"style\");\n    style.textContent = [\n      \"*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}\",\n      \":host{font-family:\" + CFG.bodyFontStack + \";-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale}\",\n      // Launcher Wrapper\n      \".sf-agent-launcher-wrap{position:fixed;bottom:20px;right:20px;display:flex;align-items:center;gap:12px;pointer-events:none;z-index:2147483646;transition:opacity .24s ease,transform .28s cubic-bezier(.34,1.56,.64,1)}\",\n      \".sf-agent-launcher-wrap.hidden{opacity:0;pointer-events:none;transform:scale(0.85);visibility:hidden}\",\n      // Floating Welcome Pill\n      \".sf-agent-welcome-pill{pointer-events:auto;background:rgba(255,255,255,0.96);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border:1px solid rgba(0,0,0,0.08);padding:8px 16px;border-radius:9999px;font-family:\" + CFG.headlineFontStack + \";font-size:13px;font-weight:600;color:#1e293b;box-shadow:0 6px 20px rgba(0,0,0,0.1),0 2px 6px rgba(0,0,0,0.04);cursor:pointer;transition:all .22s cubic-bezier(.34,1.56,.64,1),opacity .8s ease;display:flex;align-items:center;gap:6px;user-select:none;white-space:nowrap}\",\n      \".sf-agent-welcome-pill:hover{transform:translateY(-2px);box-shadow:0 10px 28px rgba(0,0,0,0.14),0 4px 10px rgba(0,0,0,0.06);color:#0f172a;opacity:1 !important}\",\n      \".sf-agent-welcome-pill:active{transform:scale(.97)}\",\n      \".sf-agent-welcome-pill.sf-pill-idle{opacity:0.85}\",\n      \".sf-pill-short{display:none}\",\n      \".sf-pill-full{display:inline}\",\n      // AI Orb Bubble\n      \".sf-agent-bubble{position:relative;width:62px;height:62px;border-radius:50%;background:\" + CFG.primaryColor + \";background-image:radial-gradient(circle at 32% 28%, rgba(255,255,255,0.3), transparent 70%);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 10px 30px rgba(0,0,0,0.18),0 0 20px rgba(99,102,241,0.3);border:none;pointer-events:auto;transition:transform .28s cubic-bezier(.34,1.56,.64,1),box-shadow .22s ease;user-select:none;flex-shrink:0}\",\n      \".sf-agent-bubble:hover{transform:scale(1.08) translateY(-2px);box-shadow:0 14px 38px rgba(0,0,0,0.22),0 0 28px rgba(99,102,241,0.45)}\",\n      \".sf-agent-bubble:active{transform:scale(.95) translateY(0)}\",\n      \".sf-agent-bubble:focus-visible{outline:2px solid \" + CFG.primaryColor + \";outline-offset:3px}\",\n      \".sf-agent-orb-aura{position:absolute;inset:-4px;border-radius:50%;background:conic-gradient(from 0deg, #6366f1, #10b981, #06b6d4, #8b5cf6, #6366f1);filter:blur(8px);opacity:0.65;z-index:-1;animation:sf-orb-pulse 4s linear infinite}\",\n      \"@keyframes sf-orb-pulse{0%{transform:rotate(0deg) scale(0.95);opacity:0.55}50%{transform:rotate(180deg) scale(1.08);opacity:0.8}100%{transform:rotate(360deg) scale(0.95);opacity:0.55}}\",\n      \".sf-agent-bubble-icon{width:26px;height:26px;display:flex;align-items:center;justify-content:center;transition:transform .2s ease}\",\n      \".sf-agent-bubble:hover .sf-agent-bubble-icon{transform:scale(1.1)}\",\n      // Panel\n      \".sf-agent-panel{position:fixed;bottom:80px;right:20px;width:390px;max-width:calc(100vw - 32px);height:580px;max-height:calc(100vh - 100px);background:rgba(255,255,255,0.96);backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);border:1px solid rgba(0,0,0,0.08);border-radius:20px;box-shadow:0 24px 60px rgba(0,0,0,0.16),0 4px 16px rgba(0,0,0,0.06);display:flex;flex-direction:column;overflow:hidden;font-family:\" + CFG.bodyFontStack + \";opacity:0;transform:translateY(12px) scale(.96);pointer-events:none;visibility:hidden;transition:opacity .22s ease,transform .28s cubic-bezier(.34,1.56,.64,1);z-index:2147483647}\",\n      \".sf-agent-panel.open{opacity:1;transform:translateY(0) scale(1);pointer-events:auto;visibility:visible}\",\n      // Mobile Responsiveness\n      \"@media (max-width:640px){.sf-agent-launcher-wrap{bottom:16px;right:16px;gap:8px}.sf-agent-panel{bottom:10px;right:10px;left:10px;width:calc(100vw - 20px);max-width:calc(100vw - 20px);height:min(82dvh,580px);max-height:min(82dvh,580px);border-radius:20px;box-shadow:0 16px 48px rgba(0,0,0,0.22)}.sf-agent-bubble{width:56px;height:56px}.sf-agent-welcome-pill{font-size:12px;padding:6px 12px;max-width:calc(100vw - 90px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border-radius:9999px;display:flex;align-items:center}.sf-agent-input{font-size:16px}}\",\n      \"@media (max-width:420px){.sf-agent-welcome-pill{max-width:calc(100vw - 82px);padding:5px 10px;font-size:11.5px}.sf-pill-full{display:none}.sf-pill-short{display:inline}}\",\n      \"@media (prefers-reduced-motion:reduce){.sf-agent-panel,.sf-agent-bubble,.sf-agent-msg,.sf-agent-orb-aura,.sf-agent-launcher-wrap{transition:none;animation:none}}\",\n      // Header\n      \".sf-agent-header{padding:12px 16px;background:rgba(255,255,255,0.92);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border-bottom:1px solid rgba(0,0,0,0.06);color:#0f172a;display:flex;justify-content:space-between;align-items:center;gap:10px}\",\n      \".sf-agent-header-left{display:flex;align-items:center;gap:10px;min-width:0}\",\n      \".sf-agent-logo{width:32px;height:32px;border-radius:10px;background:\" + CFG.primaryColor + \";color:#fff;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:700;flex-shrink:0;overflow:hidden;box-shadow:0 2px 6px rgba(0,0,0,0.1);font-family:\" + CFG.headlineFontStack + \"}\",\n      \".sf-agent-logo img{width:100%;height:100%;object-fit:cover}\",\n      \".sf-agent-header-info{min-width:0;display:flex;flex-direction:column}\",\n      \".sf-agent-header-title{font-size:14px;font-weight:700;color:#0f172a;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:\" + CFG.headlineFontStack + \"}\",\n      \".sf-agent-header-status{display:flex;align-items:center;gap:5px;font-size:11px;color:#10b981;font-weight:500}\",\n      \".sf-agent-online-dot{width:6px;height:6px;background:#10b981;border-radius:50%;box-shadow:0 0 6px #10b981}\",\n      \".sf-agent-header-actions{display:flex;align-items:center;gap:6px;flex-shrink:0}\",\n      \".sf-agent-new-chat{background:rgba(0,0,0,0.05);border:1px solid rgba(0,0,0,0.06);color:#334155;cursor:pointer;font-size:11px;font-weight:500;padding:5px 10px;border-radius:9999px;font-family:inherit;transition:all .15s ease}\",\n      \".sf-agent-new-chat:hover{background:rgba(0,0,0,0.1);color:#0f172a}\",\n      \".sf-agent-new-chat:focus-visible{outline:2px solid \" + CFG.primaryColor + \";outline-offset:1px}\",\n      \".sf-agent-close{background:transparent;border:none;color:#64748b;cursor:pointer;font-size:22px;padding:2px 8px;border-radius:6px;line-height:1;transition:all .15s ease}\",\n      \".sf-agent-close:hover{color:#0f172a;background:rgba(0,0,0,0.05)}\",\n      \".sf-agent-close:focus-visible{outline:2px solid \" + CFG.primaryColor + \";outline-offset:1px}\",\n      // Messages\n      \".sf-agent-messages{flex:1;overflow-y:auto;overflow-x:hidden;min-width:0;padding:16px;display:flex;flex-direction:column;gap:12px;background:\" + CFG.backgroundColor + \";scroll-behavior:smooth}\",\n      \".sf-agent-msg{max-width:85%;min-width:0;padding:10px 14px;border-radius:16px;font-size:14px;line-height:1.5;word-wrap:break-word;overflow-wrap:anywhere;animation:sf-agent-msg-in .22s cubic-bezier(.34,1.56,.64,1)}\",\n      \"@keyframes sf-agent-msg-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}\",\n      \".sf-agent-msg.user{align-self:flex-end;background:\" + CFG.primaryColor + \";color:#fff;border-bottom-right-radius:4px;box-shadow:0 2px 8px rgba(0,0,0,0.08)}\",\n      \".sf-agent-msg.assistant{align-self:flex-start;background:#fff;color:\" + CFG.textColor + \";border-bottom-left-radius:4px;border:1px solid \" + CFG.borderColor + \";box-shadow:0 2px 8px rgba(0,0,0,0.04)}\",\n      \".sf-agent-msg.system{align-self:center;color:#64748b;font-size:12px;background:rgba(0,0,0,0.04);border-radius:9999px;padding:4px 12px;border:none}\",\n      // Markdown\n      \".sf-agent-msg.assistant strong{font-weight:600;color:inherit}\",\n      \".sf-agent-msg.assistant em{font-style:italic}\",\n      \".sf-agent-msg.assistant a{color:\" + CFG.primaryColor + \";text-decoration:underline}\",\n      \".sf-agent-msg.assistant code{background:#f1f5f9;padding:1px 5px;border-radius:4px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.92em}\",\n      \".sf-agent-msg.assistant ul{margin:6px 0;padding-left:18px}\",\n      \".sf-agent-msg.assistant li{margin:2px 0}\",\n      // Typing indicator\n      \".sf-agent-typing{align-self:flex-start;background:#fff;border:1px solid rgba(0,0,0,0.08);border-radius:14px;padding:8px 14px;display:inline-flex;align-items:center;gap:8px;font-size:12px;color:#64748b;box-shadow:0 2px 6px rgba(0,0,0,0.04);animation:sf-agent-msg-in .2s ease}\",\n      \".sf-agent-typing-dots{display:inline-flex;gap:4px;align-items:center}\",\n      \".sf-agent-typing-dots span{width:6px;height:6px;background:\" + CFG.primaryColor + \";border-radius:50%;animation:sf-agent-typing-bounce 1.2s infinite ease-in-out}\",\n      \".sf-agent-typing-dots span:nth-child(2){animation-delay:.18s}\",\n      \".sf-agent-typing-dots span:nth-child(3){animation-delay:.36s}\",\n      \"@keyframes sf-agent-typing-bounce{0%,60%,100%{opacity:.3;transform:translateY(0)}30%{opacity:1;transform:translateY(-4px)}}\",\n      \".sf-agent-typing-text{font-size:12px;color:#64748b;font-weight:500}\",\n      // Chips\n      \".sf-agent-chips{display:flex;flex-wrap:wrap;gap:6px;padding:8px 14px;background:rgba(248,250,252,0.95);border-top:1px solid rgba(0,0,0,0.06);transition:all .2s ease}\",\n      \".sf-agent-chip{background:#fff;border:1px solid rgba(0,0,0,0.1);color:#334155;border-radius:9999px;padding:6px 12px;font-size:12px;font-weight:500;cursor:pointer;font-family:inherit;transition:all .18s cubic-bezier(.34,1.56,.64,1);box-shadow:0 1px 3px rgba(0,0,0,0.04);white-space:nowrap}\",\n      \".sf-agent-chip:hover{border-color:\" + CFG.primaryColor + \";color:\" + CFG.primaryColor + \";transform:translateY(-1px);box-shadow:0 4px 10px rgba(0,0,0,0.08)}\",\n      \".sf-agent-chip:active{transform:scale(.97)}\",\n      // Form\n      \".sf-agent-form{display:flex;gap:8px;padding:12px;border-top:1px solid \" + CFG.borderColor + \";background:#fff;align-items:flex-end}\",\n      \".sf-agent-input{flex:1;padding:10px 14px;border:1px solid \" + CFG.borderColor + \";border-radius:12px;font-size:14px;outline:none;font-family:inherit;resize:none;max-height:120px;line-height:1.4;transition:border-color .15s,box-shadow .15s;color:\" + CFG.textColor + \";background:#fff;-webkit-text-fill-color:\" + CFG.textColor + \"}\",\n      \".sf-agent-input::placeholder{color:#94a3b8;opacity:1}\",\n      \".sf-agent-input:focus{border-color:\" + CFG.primaryColor + \";box-shadow:0 0 0 3px rgba(0,0,0,0.05)}\",\n      \".sf-agent-send{padding:10px 16px;background:\" + CFG.primaryColor + \";color:#fff;border:none;border-radius:12px;cursor:pointer;font-size:14px;font-weight:600;height:42px;flex-shrink:0;transition:transform .12s ease,opacity .15s ease;font-family:\" + CFG.headlineFontStack + \"}\",\n      \".sf-agent-send:hover:not(:disabled){transform:translateY(-1px)}\",\n      \".sf-agent-send:active:not(:disabled){transform:translateY(0) scale(.97)}\",\n      \".sf-agent-send:focus-visible{outline:2px solid \" + CFG.primaryColor + \";outline-offset:2px}\",\n      \".sf-agent-send:disabled{opacity:.5;cursor:not-allowed}\",\n      \".sf-agent-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}\"\n    ].join(\"\");\n    shadow.appendChild(style);\n\n    var launcherWrap = document.createElement(\"div\");\n    launcherWrap.className = \"sf-agent-launcher-wrap\";\n\n    var welcomePill = document.createElement(\"div\");\n    welcomePill.className = \"sf-agent-welcome-pill\";\n    welcomePill.setAttribute(\"role\", \"button\");\n    welcomePill.setAttribute(\"tabindex\", \"0\");\n    welcomePill.setAttribute(\"aria-label\", \"Questions or book online? Ask AI\");\n    welcomePill.innerHTML = '<span class=\"sf-pill-full\">Questions or book online? Ask AI \u2728</span><span class=\"sf-pill-short\">Book or Ask AI \u2728</span>';\n\n    var bubble = document.createElement(\"button\");\n    bubble.className = \"sf-agent-bubble\";\n    bubble.setAttribute(\"aria-label\", \"Open AI Assistant & Booking\");\n    bubble.setAttribute(\"aria-expanded\", \"false\");\n    bubble.innerHTML = [\n      '<div class=\"sf-agent-orb-aura\"></div>',\n      '<span class=\"sf-agent-bubble-icon\">',\n      '<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"26\" height=\"26\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z\"/><path d=\"M19 4v3\"/><path d=\"M20.5 5.5h-3\"/></svg>',\n      '</span>'\n    ].join(\"\");\n\n    launcherWrap.appendChild(welcomePill);\n    launcherWrap.appendChild(bubble);\n\n    setTimeout(function() {\n      if (panel && !panel.classList.contains(\"open\")) {\n        welcomePill.classList.add(\"sf-pill-idle\");\n      }\n    }, 10000);\n\n    var panel = document.createElement(\"div\");\n    panel.className = \"sf-agent-panel\";\n    panel.setAttribute(\"role\", \"dialog\");\n    panel.setAttribute(\"aria-label\", \"Chat with \" + CFG.orgName);\n    panel.setAttribute(\"aria-modal\", \"false\");\n    var logoMarkup = CFG.logoUrl\n      ? '<span class=\"sf-agent-logo\"><img src=\"' + escapeAttr(CFG.logoUrl) + '\" alt=\"\" /></span>'\n      : '<span class=\"sf-agent-logo\">' + escapeHtml(CFG.orgName.charAt(0).toUpperCase()) + '</span>';\n    panel.innerHTML = [\n      '<div class=\"sf-agent-header\">',\n      '<div class=\"sf-agent-header-left\">',\n      logoMarkup,\n      '<div class=\"sf-agent-header-info\">',\n      '<strong class=\"sf-agent-header-title\">' + escapeHtml(CFG.orgName) + '</strong>',\n      '<div class=\"sf-agent-header-status\"><span class=\"sf-agent-online-dot\"></span><span>\ud83d\udfe2 AI Assistant \u2022 Answers &amp; Booking</span></div>',\n      '</div>',\n      '</div>',\n      '<div class=\"sf-agent-header-actions\">',\n      '<button class=\"sf-agent-new-chat\" aria-label=\"Start a new chat\" type=\"button\">New chat</button>',\n      '<button class=\"sf-agent-close\" aria-label=\"Close chat\" type=\"button\">\\u00d7</button>',\n      '</div>',\n      '</div>',\n      '<div class=\"sf-agent-messages\" id=\"sf-agent-msgs\" role=\"log\" aria-live=\"polite\" aria-relevant=\"additions\"></div>',\n      '<div class=\"sf-agent-chips\" id=\"sf-agent-chips\">',\n      '<button class=\"sf-agent-chip\" type=\"button\" data-msg=\"I would like to check appointment availability. What times are open?\">\ud83d\udcc5 Book Service Slot</button>',\n      '<button class=\"sf-agent-chip\" type=\"button\" data-msg=\"I need an AC / furnace diagnostic. What is your earliest opening?\">\u2744\ufe0f AC / Furnace Diagnostic</button>',\n      '<button class=\"sf-agent-chip\" type=\"button\" data-msg=\"What are your service pricing and maintenance plans?\">\ud83d\udcb0 Pricing &amp; Maintenance</button>',\n      '</div>',\n      '<form class=\"sf-agent-form\" id=\"sf-agent-form\" autocomplete=\"off\">',\n      '<label for=\"sf-agent-input\" class=\"sf-agent-sr\">Message</label>',\n      '<textarea class=\"sf-agent-input\" id=\"sf-agent-input\" rows=\"1\" placeholder=\"Type a message...\" aria-label=\"Type a message\"></textarea>',\n      '<button class=\"sf-agent-send\" type=\"submit\" aria-label=\"Send message\">Send</button>',\n      '</form>'\n    ].join(\"\");\n\n    function escapeHtml(s) {\n      return String(s).replace(/[&<>\"']/g, function(c) {\n        if (c === \"&\") return \"&amp;\";\n        if (c === \"<\") return \"&lt;\";\n        if (c === \">\") return \"&gt;\";\n        if (c === '\"') return \"&quot;\";\n        if (c === \"'\") return \"&#39;\";\n        return c;\n      });\n    }\n    function escapeAttr(s) { return escapeHtml(s); }\n\n    function renderMarkdown(text) {\n      var safe = escapeHtml(text);\n      safe = safe.replace(/`([^`\\n]+)`/g, \"<code>$1</code>\");\n      safe = safe.replace(/\\*\\*([^*\\n]+)\\*\\*/g, \"<strong>$1</strong>\");\n      safe = safe.replace(/(^|[^*\\w])\\*([^*\\n]+)\\*(?!\\w)/g, \"$1<em>$2</em>\");\n      safe = safe.replace(/\\[([^\\]\\n]+)\\]\\((https?:\\/\\/[^\\s)]+)\\)/g, '<a href=\"$2\" target=\"_blank\" rel=\"noopener noreferrer\">$1</a>');\n      var lines = safe.split(\"\\n\");\n      var out = [];\n      var inList = false;\n      for (var i = 0; i < lines.length; i++) {\n        var line = lines[i];\n        var bullet = line.match(/^- (.+)$/);\n        if (bullet) {\n          if (!inList) { out.push(\"<ul>\"); inList = true; }\n          out.push(\"<li>\" + bullet[1] + \"</li>\");\n        } else {\n          if (inList) { out.push(\"</ul>\"); inList = false; }\n          out.push(line);\n        }\n      }\n      if (inList) out.push(\"</ul>\");\n      return out.join(\"\\n\").replace(/\\n/g, \"<br>\");\n    }\n\n    var msgsEl = panel.querySelector(\"#sf-agent-msgs\");\n    var formEl = panel.querySelector(\"#sf-agent-form\");\n    var inputEl = panel.querySelector(\"#sf-agent-input\");\n    var sendBtn = panel.querySelector(\".sf-agent-send\");\n    var closeBtn = panel.querySelector(\".sf-agent-close\");\n    var newChatBtn = panel.querySelector(\".sf-agent-new-chat\");\n    var chipsEl = panel.querySelector(\"#sf-agent-chips\");\n\n    function appendMessage(role, content) {\n      var el = document.createElement(\"div\");\n      el.className = \"sf-agent-msg \" + role;\n      if (role === \"assistant\" && content) {\n        el.innerHTML = renderMarkdown(content);\n      } else {\n        el.textContent = content;\n      }\n      msgsEl.appendChild(el);\n      msgsEl.scrollTop = msgsEl.scrollHeight;\n      return el;\n    }\n\n    function appendTyping() {\n      var el = document.createElement(\"div\");\n      el.className = \"sf-agent-typing\";\n      el.setAttribute(\"aria-label\", \"AI Assistant is thinking\");\n      el.innerHTML = '<span class=\"sf-agent-typing-dots\"><span></span><span></span><span></span></span><span class=\"sf-agent-typing-text\">AI is typing...</span>';\n      msgsEl.appendChild(el);\n      msgsEl.scrollTop = msgsEl.scrollHeight;\n      return el;\n    }\n\n    function autoGrow(el) {\n      el.style.height = \"auto\";\n      el.style.height = Math.min(el.scrollHeight, 120) + \"px\";\n    }\n\n    function openPanel() {\n      panel.classList.add(\"open\");\n      launcherWrap.classList.add(\"hidden\");\n      bubble.setAttribute(\"aria-expanded\", \"true\");\n      if (!msgsEl.children.length) {\n        appendMessage(\"assistant\", CFG.greeting);\n        if (chipsEl) chipsEl.style.display = \"flex\";\n      }\n      setTimeout(function() { inputEl.focus(); }, 100);\n    }\n\n    function closePanel() {\n      panel.classList.remove(\"open\");\n      launcherWrap.classList.remove(\"hidden\");\n      bubble.setAttribute(\"aria-expanded\", \"false\");\n      bubble.focus();\n    }\n\n    bubble.addEventListener(\"click\", openPanel);\n    welcomePill.addEventListener(\"click\", openPanel);\n    welcomePill.addEventListener(\"keydown\", function(e) {\n      if (e.key === \"Enter\" || e.key === \" \") {\n        e.preventDefault();\n        openPanel();\n      }\n    });\n    closeBtn.addEventListener(\"click\", closePanel);\n\n    newChatBtn.addEventListener(\"click\", function() {\n      if (sending) return;\n      try {\n        localStorage.removeItem(CONVERSATION_KEY);\n      } catch (e) {}\n      conversationId = null;\n      startNewConversation = true;\n      restoredConversation = false;\n      msgsEl.innerHTML = \"\";\n      appendMessage(\"assistant\", CFG.greeting);\n      if (chipsEl) chipsEl.style.display = \"flex\";\n      inputEl.focus();\n    });\n\n    if (chipsEl) {\n      chipsEl.addEventListener(\"click\", function(e) {\n        var btn = e.target.closest(\".sf-agent-chip\");\n        if (!btn || sending) return;\n        var chipMsg = btn.getAttribute(\"data-msg\");\n        if (chipMsg) {\n          inputEl.value = chipMsg;\n          formEl.requestSubmit();\n        }\n      });\n    }\n\n    document.addEventListener(\"keydown\", function(e) {\n      if (e.key === \"Escape\" && panel.classList.contains(\"open\")) {\n        closePanel();\n      }\n    });\n\n    inputEl.addEventListener(\"input\", function() { autoGrow(inputEl); });\n    inputEl.addEventListener(\"keydown\", function(e) {\n      if (e.key === \"Enter\" && !e.shiftKey) {\n        e.preventDefault();\n        formEl.requestSubmit();\n      }\n    });\n\n    var sending = false;\n\n    async function callTurnEndpoint(payload, attempt) {\n      try {\n        return await fetch(CFG.turnUrl, {\n          method: \"POST\",\n          headers: { \"Content-Type\": \"application/json\", \"Accept\": \"text/event-stream\" },\n          body: JSON.stringify(payload)\n        });\n      } catch (networkErr) {\n        if (attempt < 1) {\n          await new Promise(function(resolve) { setTimeout(resolve, 800); });\n          return await callTurnEndpoint(payload, attempt + 1);\n        }\n        throw networkErr;\n      }\n    }\n\n    formEl.addEventListener(\"submit\", async function(e) {\n      e.preventDefault();\n      if (sending) return;\n      var msg = inputEl.value.trim();\n      if (!msg) return;\n      sending = true;\n      inputEl.value = \"\";\n      inputEl.style.height = \"auto\";\n      if (chipsEl) chipsEl.style.display = \"none\";\n      if (sendBtn) sendBtn.disabled = true;\n      appendMessage(\"user\", msg);\n      var typing = appendTyping();\n      try {\n        var res = await callTurnEndpoint({\n          conversation_id: conversationId,\n          anonymous_session_id: sessionId,\n          start_new_conversation: startNewConversation,\n          message: msg,\n          stream: true,\n          channel_meta: {\n            referrer: document.referrer || null,\n            page_url: location.href\n          }\n        }, 0);\n        var ctype = (res.headers.get(\"content-type\") || \"\").toLowerCase();\n        if (ctype.indexOf(\"text/event-stream\") === -1) {\n          var data = await res.json();\n          if (data.conversation_id) persistConversationId(data.conversation_id);\n          typing.remove();\n          appendMessage(data.message ? \"assistant\" : \"system\",\n            data.message || \"Something went wrong. Please try again.\");\n          return;\n        }\n        typing.remove();\n        var assistantEl = appendMessage(\"assistant\", \"\");\n        assistantEl.dataset.streaming = \"true\";\n        var assistantText = \"\";\n        var reader = res.body.getReader();\n        var decoder = new TextDecoder();\n        var buffer = \"\";\n        var currentEvent = \"delta\";\n        while (true) {\n          var step = await reader.read();\n          if (step.done) break;\n          buffer += decoder.decode(step.value, { stream: true });\n          var lines = buffer.split(\"\\n\");\n          buffer = lines.pop() || \"\";\n          for (var i = 0; i < lines.length; i++) {\n            var line = lines[i];\n            if (line.indexOf(\"event:\") === 0) {\n              currentEvent = line.slice(6).trim();\n            } else if (line.indexOf(\"data:\") === 0) {\n              var payload = line.slice(5).trim();\n              if (!payload) continue;\n              try {\n                var json = JSON.parse(payload);\n                if (currentEvent === \"start\" && json.conversation_id) {\n                  persistConversationId(json.conversation_id);\n                } else if (currentEvent === \"delta\" && json.text) {\n                  assistantText += json.text;\n                  assistantEl.innerHTML = renderMarkdown(assistantText);\n                  msgsEl.scrollTop = msgsEl.scrollHeight;\n                } else if (currentEvent === \"done\") {\n                  if (json.conversation_id) persistConversationId(json.conversation_id);\n                  if (assistantText) {\n                    assistantEl.innerHTML = renderMarkdown(assistantText);\n                  }\n                } else if (currentEvent === \"error\") {\n                  if (!assistantText) {\n                    assistantEl.remove();\n                    appendMessage(\"system\", \"Connection issue. Please try again.\");\n                  }\n                }\n              } catch (parseErr) {}\n            }\n          }\n        }\n        assistantEl.dataset.streaming = \"false\";\n        if (!assistantText) {\n          assistantEl.remove();\n          appendMessage(\"system\", \"Something went wrong. Please try again.\");\n        }\n      } catch (err) {\n        typing.remove();\n        appendMessage(\"system\", \"Connection issue. Please try again.\");\n      } finally {\n        sending = false;\n        if (sendBtn) sendBtn.disabled = false;\n      }\n    });\n\n    shadow.appendChild(launcherWrap);\n    shadow.appendChild(panel);\n  }\n\n  if (document.readyState === \"loading\") {\n    document.addEventListener(\"DOMContentLoaded\", initWidget);\n  } else {\n    initWidget();\n  }\n})();\n";

function renderEmbedScript(input: {
  turnUrl: string;
  greeting: string;
  tokens: ArchetypeStyleTokens;
  googleFontUrl: string | null;
  orgName: string;
  logoUrl: string | null;
}): string {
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
  return EMBED_CLIENT_TEMPLATE.replace("__CONFIG_JSON__", JSON.stringify(config));
}
