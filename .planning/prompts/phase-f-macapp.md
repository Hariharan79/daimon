TASK: Phase F of "The Why Axis" — package the app as a local macOS application (NOT App Store), like a personal-tool .app the user can keep in /Applications. Use Tauri v2 (Rust/cargo is installed at ~/.cargo/bin — add it to PATH in your shell if needed: `export PATH="$HOME/.cargo/bin:$PATH"`). If Tauri is truly unworkable after real attempts, fall back to Electron + electron-builder (dir target), but try Tauri first.

STEPS:
1. Static export: set `output: "export"` in next.config.ts. Run `pnpm build` — it must emit the full site to `out/`. Fix anything export-incompatible (all routes are already SSG; if next/font/google fetch fails in your sandbox, request network approval as you've done before). Verify out/index.html and a lesson page exist and reference working asset paths.
2. Add Tauri: `pnpm add -D @tauri-apps/cli@^2`. Initialize non-interactively: `pnpm tauri init --app-name "The Why Axis" --window-title "The Why Axis" --frontend-dist ../out --dev-url http://localhost:3000 --before-dev-command "pnpm dev" --before-build-command "pnpm build" --ci`. In src-tauri/tauri.conf.json: identifier "com.hari.whyaxis", window default 1440x900 min 900x640, macOS category education.
3. App icon: generate a 1024×1024 PNG programmatically (you have headless Chrome CDP: render an HTML tile — #333333 rounded-square background, a light-grey y-axis with a BLUE #58C4DD curve through it and a small YELLOW #FFFF00 point, clean and minimal, no text — and screenshot it at exactly 1024×1024), save as src-tauri/icon-source.png, then `pnpm tauri icon src-tauri/icon-source.png`.
4. Build: `pnpm tauri build` (first Rust compile takes several minutes). Output: src-tauri/target/release/bundle/macos/The Why Axis.app.
5. Copy the built app to `build/The Why Axis.app` inside the repo (create build/, add `build/` and `src-tauri/target/` to .gitignore). Verify the .app launches: `open "build/The Why Axis.app"`, give it a few seconds, then confirm the process is running (`pgrep -f "The Why Axis"`) — and if you can, CDP-check the window loaded the home page. Quit it after verifying (`osascript -e 'quit app "The Why Axis"'`).
6. Add a "Run as Mac app" section to README.md: what it is, where the .app lives, how to rebuild (`pnpm tauri build`), and note it's unsigned/local (right-click → Open on first launch if Gatekeeper complains on other machines).

CONSTRAINTS: don't break `pnpm dev` / `pnpm build` web workflows; keep tests passing; do NOT modify .planning/.

VERIFY: `pnpm build` (static export) passes; `pnpm test` passes; the .app exists in build/ and launched successfully. No commits.
