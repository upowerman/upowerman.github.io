#!/usr/bin/env python3
"""
Automated Visual & Layout Audit Runner for frontend-design-system.
Renders pages across Desktop, Tablet, and Mobile (Light & Dark) via Playwright + Chrome,
captures screenshots, verifies layout geometry, touch targets, text truncation,
element collisions, WCAG contrast (including canvas-backed HUDs), and console/network health.
"""

import argparse
import functools
import http.server
import json
import math
import os
import socketserver
import sys
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

VIEWPORTS = [
    {"name": "desktop", "width": 1440, "height": 900, "has_touch": False},
    {"name": "tablet", "width": 768, "height": 1024, "has_touch": True},
    {"name": "mobile", "width": 390, "height": 844, "has_touch": True},
    {"name": "mobile_320", "width": 320, "height": 568, "has_touch": True},
    {"name": "mobile_landscape", "width": 844, "height": 390, "has_touch": True},
]

AUDIT_JS = r"""
({ minTarget, minContrast }) => {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const issues = [];

  function parseRgba(str) {
    if (!str) return null;
    const m = str.match(/rgba?\(([^)]+)\)/i);
    if (!m) return null;
    const parts = m[1].split(/[,\s/]+/).filter(Boolean).map(Number);
    if (parts.length < 3) return null;
    return {
      r: parts[0],
      g: parts[1],
      b: parts[2],
      a: parts.length >= 4 && !Number.isNaN(parts[3]) ? parts[3] : 1,
    };
  }

  function blend(fg, bg) {
    const a = fg.a;
    return {
      r: fg.r * a + bg.r * (1 - a),
      g: fg.g * a + bg.g * (1 - a),
      b: fg.b * a + bg.b * (1 - a),
      a: 1,
    };
  }

  function luminance(c) {
    const ch = [c.r, c.g, c.b].map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  }

  function contrastRatio(c1, c2) {
    const l1 = luminance(c1);
    const l2 = luminance(c2);
    const hi = Math.max(l1, l2);
    const lo = Math.min(l1, l2);
    return (hi + 0.05) / (lo + 0.05);
  }

  function isVisible(el) {
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) {
      return false;
    }
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  function getEffectiveBg(el) {
    const chain = [];
    let cur = el;
    while (cur && cur.nodeType === 1) {
      const c = parseRgba(getComputedStyle(cur).backgroundColor);
      if (c && c.a > 0) chain.unshift(c);
      cur = cur.parentElement;
    }
    let base = { r: 255, g: 255, b: 255, a: 1 };
    const bodyBg = parseRgba(getComputedStyle(document.body).backgroundColor);
    if (bodyBg && bodyBg.a === 1) {
      base = bodyBg;
    }
    // If a full-bleed canvas exists and body/chain is transparent or canvas covers point, sample canvas center
    const canvas = document.querySelector('canvas');
    if (canvas) {
      try {
        const rect = el.getBoundingClientRect();
        const cx = Math.min(canvas.width - 1, Math.max(0, Math.round((rect.left + rect.width / 2) * (canvas.width / vw))));
        const cy = Math.min(canvas.height - 1, Math.max(0, Math.round((rect.top + rect.height / 2) * (canvas.height / vh))));
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const px = ctx.getImageData(cx, cy, 1, 1).data;
          if (px[3] > 0) {
            base = { r: px[0], g: px[1], b: px[2], a: 1 };
          }
        }
      } catch (e) {}
    }
    for (const layer of chain) {
      base = blend(layer, base);
    }
    return base;
  }

  // 1. Horizontal overflow
  const docOverflowX = document.documentElement.scrollWidth - vw;
  if (docOverflowX > 1) {
    issues.push({
      type: 'horizontal_overflow',
      severity: 'error',
      detail: `documentElement.scrollWidth (${document.documentElement.scrollWidth}) > innerWidth (${vw})`,
    });
  }

  // 2. Collect visible UI elements (exclude full-bleed canvas/html/body)
  const interactiveSel = 'a, button, input, select, textarea, [role="button"], [tabindex]:not(canvas)';
  const interactiveEls = Array.from(document.querySelectorAll(interactiveSel)).filter(isVisible);

  // Touch target size check
  const targets = [];
  for (const el of interactiveEls) {
    const r = el.getBoundingClientRect();
    const label = (el.getAttribute('aria-label') || el.innerText || el.tagName).trim().slice(0, 60);
    targets.push({ tag: el.tagName.toLowerCase(), label, width: Math.round(r.width * 10) / 10, height: Math.round(r.height * 10) / 10 });
    if (r.width < minTarget - 0.5 || r.height < minTarget - 0.5) {
      issues.push({
        type: 'touch_target_too_small',
        severity: 'error',
        element: label,
        detail: `Interactive target "${label}" is ${r.width.toFixed(1)}x${r.height.toFixed(1)}px (< ${minTarget}x${minTarget}px)`,
      });
    }
  }

  // 3. Text truncation, clipping & viewport bounds check
  const textEls = Array.from(document.querySelectorAll('body *:not(script):not(style):not(svg):not(svg *):not(canvas)')).filter((el) => {
    if (!isVisible(el)) return false;
    const hasDirectText = Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim().length > 0);
    return hasDirectText;
  });

  const uiBoxes = [];
  for (const el of textEls) {
    const r = el.getBoundingClientRect();
    const st = getComputedStyle(el);
    const label = el.innerText.trim().slice(0, 60);

    // Check clipping / horizontal truncation
    if (el.scrollWidth > el.clientWidth + 1 && (st.overflowX === 'hidden' || st.textOverflow === 'ellipsis')) {
      issues.push({
        type: 'text_truncated',
        severity: 'error',
        element: label,
        detail: `Text "${label}" truncated: scrollWidth=${el.scrollWidth} > clientWidth=${el.clientWidth}`,
      });
    }
    if (el.scrollHeight > el.clientHeight + 2 && (st.overflowY === 'hidden' || st.overflow === 'hidden')) {
      issues.push({
        type: 'text_clipped_vertical',
        severity: 'error',
        element: label,
        detail: `Text "${label}" clipped vertically: scrollHeight=${el.scrollHeight} > clientHeight=${el.clientHeight}`,
      });
    }

    // Bounds check
    if (r.left < -1 || r.right > vw + 1 || r.top < -1 || r.bottom > vh + 1) {
      if (getComputedStyle(document.body).overflowY === 'hidden') {
        issues.push({
          type: 'out_of_viewport',
          severity: 'error',
          element: label,
          detail: `Element "${label}" outside viewport (${vw}x${vh}): [${r.left.toFixed(1)}, ${r.top.toFixed(1)}, ${r.right.toFixed(1)}, ${r.bottom.toFixed(1)}]`,
        });
      }
    }

    // Contrast check
    const fgRaw = parseRgba(st.color);
    const bg = getEffectiveBg(el);
    if (fgRaw) {
      const fg = blend(fgRaw, bg);
      const ratio = contrastRatio(fg, bg);
      const fontSize = parseFloat(st.fontSize);
      const isLarge = fontSize >= 24 || (fontSize >= 18.66 && parseInt(st.fontWeight, 10) >= 700);
      const req = isLarge ? 3.0 : minContrast;
      if (ratio < req) {
        issues.push({
          type: 'low_contrast',
          severity: 'error',
          element: label,
          detail: `Contrast ${ratio.toFixed(2)}:1 < ${req}:1 for "${label}" (fg rgb(${Math.round(fg.r)},${Math.round(fg.g)},${Math.round(fg.b)}) on bg rgb(${Math.round(bg.r)},${Math.round(bg.g)},${Math.round(bg.b)}))`,
        });
      }
    }

    uiBoxes.push({ el, label, rect: r });
  }

  // Include button containers for overlap check
  for (const el of interactiveEls) {
    if (!uiBoxes.some((b) => b.el === el)) {
      uiBoxes.push({
        el,
        label: (el.getAttribute('aria-label') || el.innerText || el.tagName).trim().slice(0, 60),
        rect: el.getBoundingClientRect(),
      });
    }
  }

  // 4. Overlap detection between non-ancestor/non-descendant UI elements
  for (let i = 0; i < uiBoxes.length; i++) {
    for (let j = i + 1; j < uiBoxes.length; j++) {
      const A = uiBoxes[i];
      const B = uiBoxes[j];
      if (A.el.contains(B.el) || B.el.contains(A.el)) continue;
      const a = A.rect;
      const b = B.rect;
      const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (overlapX > 0.5 && overlapY > 0.5) {
        issues.push({
          type: 'element_overlap',
          severity: 'error',
          detail: `Elements "${A.label}" and "${B.label}" overlap by ${overlapX.toFixed(1)}x${overlapY.toFixed(1)}px`,
        });
      }
    }
  }

  // 5. Canvas mobile geometry check (if kinetic mobile HUD exists)
  const bgColor = getEffectiveBg(document.body);
  return {
    viewport: { vw, vh },
    docOverflowX,
    effectiveBgRgb: [Math.round(bgColor.r), Math.round(bgColor.g), Math.round(bgColor.b)],
    targets,
    issues,
  };
}
"""


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_server(root_dir: Path):
    handler = functools.partial(QuietHandler, directory=str(root_dir))
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port


def main():
    parser = argparse.ArgumentParser(description="Visual & layout audit across viewports and themes")
    parser.add_argument("--root", default=".", help="Static root directory")
    parser.add_argument("--pages", nargs="+", default=["index.html"], help="Relative page paths to audit")
    parser.add_argument("--url", default=None, help="Live base URL instead of starting static server")
    parser.add_argument("--out", default="/tmp/visual-audit", help="Output directory for screenshots and report")
    parser.add_argument("--min-target", type=float, default=44.0, help="Minimum interactive target size in CSS px")
    parser.add_argument("--min-contrast", type=float, default=4.5, help="Minimum WCAG contrast ratio for normal text")
    args = parser.parse_args()

    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)

    httpd = None
    if args.url:
        base_url = args.url.rstrip("/")
        pages = [""] if not args.pages else args.pages
    else:
        root_dir = Path(args.root).resolve()
        httpd, port = start_server(root_dir)
        base_url = f"http://127.0.0.1:{port}"
        pages = args.pages

    results = []
    total_issues = 0

    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path="/usr/bin/google-chrome" if os.path.exists("/usr/bin/google-chrome") else None,
            headless=True,
            args=["--no-sandbox", "--disable-dev-shm-usage"],
        )

        for page_path in pages:
            clean_name = page_path.strip("/").replace("/", "_").replace(".html", "") or "home"
            target_url = f"{base_url}/{page_path.lstrip('/')}" if page_path else base_url

            for vp in VIEWPORTS:
                for scheme in ("light", "dark"):
                    context = browser.new_context(
                        viewport={"width": vp["width"], "height": vp["height"]},
                        device_scale_factor=2,
                        has_touch=vp["has_touch"],
                        color_scheme=scheme,
                    )
                    page = context.new_page()
                    console_errors = []
                    page_errors = []
                    failed_requests = []

                    page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
                    page.on("pageerror", lambda err: page_errors.append(str(err)))
                    page.on(
                        "response",
                        lambda resp: failed_requests.append(f"{resp.status} {resp.url}")
                        if resp.status >= 400 and base_url in resp.url
                        else None,
                    )

                    page.goto(target_url, wait_until="networkidle")
                    page.wait_for_timeout(450)

                    audit = page.evaluate(
                        AUDIT_JS,
                        {"minTarget": args.min_target, "minContrast": args.min_contrast},
                    )

                    for err in console_errors:
                        audit["issues"].append({"type": "console_error", "severity": "error", "detail": err})
                    for err in page_errors:
                        audit["issues"].append({"type": "page_error", "severity": "error", "detail": err})
                    for req in failed_requests:
                        audit["issues"].append({"type": "http_error", "severity": "error", "detail": req})

                    shot_name = f"{clean_name}_{vp['name']}_{scheme}.png"
                    shot_path = out_dir / shot_name
                    page.screenshot(path=str(shot_path), full_page=False)

                    # Also test themeToggle interaction once per page on desktop light
                    theme_toggle_ok = None
                    if vp["name"] == "desktop" and scheme == "light":
                        toggle = page.locator("#themeToggle")
                        if toggle.count() > 0:
                            before_bg = audit["effectiveBgRgb"]
                            toggle.click()
                            page.wait_for_timeout(550)
                            after = page.evaluate(
                                AUDIT_JS,
                                {"minTarget": args.min_target, "minContrast": args.min_contrast},
                            )
                            after_bg = after["effectiveBgRgb"]
                            theme_toggle_ok = before_bg != after_bg
                            if not theme_toggle_ok:
                                audit["issues"].append({
                                    type: "theme_toggle_failed",
                                    severity: "error",
                                    detail: f"#themeToggle click did not change bg: {before_bg} -> {after_bg}",
                                })

                    total_issues += len(audit["issues"])
                    results.append({
                        "page": page_path,
                        "viewport": vp["name"],
                        "size": f"{vp['width']}x{vp['height']}",
                        "scheme": scheme,
                        "screenshot": str(shot_path),
                        "theme_toggle_ok": theme_toggle_ok,
                        **audit,
                    })
                    context.close()

        browser.close()

    if httpd:
        httpd.shutdown()

    report_path = out_dir / "report.json"
    report_path.write_text(json.dumps({"total_issues": total_issues, "runs": results}, indent=2), encoding="utf-8")

    # Summary print
    for r in results:
        status = "PASS" if not r["issues"] else f"FAIL ({len(r['issues'])})"
        print(f"[{status}] {r['page']} | {r['viewport']} ({r['size']}) | {r['scheme']} | bg={r['effectiveBgRgb']}")
        for iss in r["issues"]:
            print(f"   - [{iss['type']}] {iss['detail']}")

    print(f"\nReport written to {report_path} (total issues: {total_issues})")
    sys.exit(1 if total_issues > 0 else 0)


if __name__ == "__main__":
    main()
