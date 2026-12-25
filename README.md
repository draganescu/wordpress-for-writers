# WordPress for Writers

[![Try it in WordPress Playground](https://img.shields.io/badge/Try%20it%20in-WordPress%20Playground-3858e9?logo=wordpress&logoColor=white)](https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/draganescu/wordpress-for-writers/trunk/blueprint.json)

A WordPress plugin that replaces wp-admin with a calm, three-pane writing app inspired by [Bear](https://bear.app): a library sidebar, a note list, and a distraction-free editor.

It still runs on the block editor, so your posts stay ordinary WordPress posts. The plugin only changes how you get to them and how writing feels.

![Writer app on desktop: library sidebar, note list and editor](screenshots/desktop.png)

<p align="center"><img src="screenshots/mobile.png" alt="Writer app on a phone: full-screen editor with the floating formatting bar" width="320"></p>

## Features

- **Who gets it:** Writer is for everyone who can write posts: Contributors, Authors, Editors and Administrators. They land in the Writer app instead of the dashboard, both after logging in and when opening `/wp-admin/`. Everyone else keeps the standard dashboard, and opening Writer shows them why. Change who gets it with the `wfw_capability` filter (default `edit_posts`; `edit_pages` limits it to Editors and up). WordPress still decides what each role can do in it: Contributors submit notes for review rather than publish, and can't upload images or create categories.
- **Library sidebar:** Notes, Drafts, Published, Scheduled and Trash with counts, nested categories, and `#tags`. Pin a category or tag from its context menu to add it to the main menu, below the built-in views. Pins are saved per user.
- **Note list:** title, excerpt, last-modified date and status, plus search and infinite scroll. You can trash, restore or delete permanently from the list.
- **Editing now:** open a note in a new tab (from its context menu, or with a Cmd/Ctrl-click or middle click) and it gets an editor of its own inside the app, opened behind the one you are in, as a browser does. Open notes are listed as vertical tabs under Editing now, at the top of the sidebar, and each keeps its place and unsaved changes while you switch. When the sidebar is out of sight (hidden, in focus mode, or on a tablet or phone), a Switch tab button next to Focus mode lists the open tabs instead. A note can be open in more than one tab: leaving one saves a draft's changes, and its other tabs load them when you switch to them. Close a tab with its × or a middle click. If someone else is editing the note, the editor's lock dialog offers to take over or to exit, and exiting closes the tab. Up to six notes can be open at once. An editor that has been out of view for ten minutes is unloaded, and loads its note again when you switch back to it; a published note with unsaved changes keeps its editor. Open tabs come back after a reload, per device.
- **Peek:** read another note beside the one you are writing. Right-click a note and choose Peek, Option-click it, or press Cmd/Ctrl+K and type `peek` and a few letters of its title. The note opens in a sheet, read only, with text you can select and search (the magnifier, or Cmd/Ctrl+F in the sheet); the note in the editor stays the only one being written. The sheet sits beside the editor when the pane is wide and under it when it is narrow or tall (always under it on phones); drag its header to another edge, drag its inner edge to resize it, and tap the header or the arrow to put it away. A sheet holds a few notes as tabs (on a phone, or when the sheet is too narrow for them, as a menu beside the title of the one in view), belongs to the tab it was opened in, and a pinned note stays through every tab. Swap puts the peeked note in the editor and the note you were writing in the sheet. The clock steps a peeked note back through its past versions, and Restore brings one back as an edit Undo takes back.
- **Command palette:** Cmd/Ctrl+K opens a palette that switches to an open tab (Tab: …), opens a note by searching its title (Open: …), or runs an app action: new note, focus mode, show or hide the sidebar, appearance. With text selected in a note, Cmd/Ctrl+K adds a link instead, as in wp-admin.
- **Context menus:** right-click a note to open it (here or in a new tab), view or preview the post, copy its link or move it to the trash. In the Trash, the menu restores or deletes permanently instead. Right-click a category or tag to pin it to the main menu or view its archive on the site. The context-menu key and Shift+F10 open the same menus from the keyboard. On touch screens a two-finger tap opens them for notes, categories and tags, and a long press also opens a category's or tag's.
- **Editor:**
  - It's the block editor, put together from its public parts (`EditorProvider`, `BlockCanvas`, `BlockToolbar`, `PostTitle`, `PostPublishButton` and friends) on a page of its own, rather than wp-admin's post editor with its chrome hidden. Meta boxes, plugin sidebars, core's command palette and list view aren't part of it; **Open in the full editor**, in the note's settings, opens the note in wp-admin's editor for those.
  - Theme styles are dropped in favour of a clean default writing surface.
  - The formatting toolbar floats at the bottom, and save/publish sits at the top right.
  - No block inserters or "Type / to choose a block" coaching.
  - Hover the title for a row of quiet links: featured image, categories and tags. Each shows what the note has and opens a form in place of the editor, where you pick an image from your library or upload one, tick categories (and add new ones), and type tags with suggestions from the ones you use most. Changes save straight to the note.
- **Agents:** an AI agent connected to the site can read your notes and suggest changes to them; it never changes a note. Suggestions wait beside the note in the editor, each marked on its passage with a card: accept one and it is an edit like any other, with Undo, or dismiss it. Select a passage and choose Ask to leave a question on it for an agent. The note list counts the suggestions waiting on each note, a pass can be read applied in a Peek before you accept it, and a style sheet under the user menu tells agents how you want your notes worked on. Agents reach the site through the Abilities API (the MCP Adapter plugin carries it over MCP) or `wp writer` under WP-CLI. A site no agent has used adds nothing to the editor unless a note already has a core note. The spec is in `spec/agent/`.
- **Autosave for drafts:** drafts save themselves as you type. Published posts still need an explicit Update.
- **Live titles:** the note list updates as you type a title.
- **Appearance:** 10 themes (System, Red Graphite, Charcoal, Toothpaste, Paper, Solarized Light/Dark, Dracula, Nord, and WordPress in wp-admin's Modern colours), plus font (serif, sans, mono), text size and line width. Choices are saved per user and apply live.
- **Responsive:** on tablets the sidebar becomes a drawer, and on phones you see one pane at a time with back navigation.
- **Focus mode:** hides everything but the editor.
- **Install as an app:** the Writer page is a web app. On a phone, Share → Add to Home Screen (or Install in Chrome and Edge) gives it its own icon and a window without the browser's bars, opening straight into the app. The icon is the site icon when one is set, and the splash and status bar take the user's theme colour. There is no offline mode: notes load from and save to the site.
- **Quick notes:** the arrow beside the New note button opens a menu of post formats: status, image, gallery, video and audio. On phones a bar at the foot of the note list has them all, a regular post first, one tap each. Each is a draft in that WordPress post format with its block already in place and in focus, and no title: the note list shows it by its text or picture, and the three themes show these posts in full in their lists, linked from their date. An empty quick note isn't saved. On a phone, iOS only brings up the keyboard after a tap, so a tap anywhere on a new status's page starts typing.

## Try it

The **Try it in WordPress Playground** button opens a disposable WordPress in your browser with the whole platform set up: the Writer app, both companion plugins, the three themes (Writer Newsletter active), and a demo blog, "The Slow Margin", already written. Nothing is installed and nothing is saved.

The demo comes with an audience too: forty subscribers in various states, three membership tiers, six members, two essays gated part-way through, two members-only posts and a "Become a member" page. Open **Subscribers** or **Members** from the user menu in the Writer sidebar to see them, or log out and read a gated essay to hit the paywall. There's no Stripe account behind the demo, so the tiers' payment links point at the membership page.

The setup lives in `blueprint.json`, the demo posts in `playground/demo-content.php`, and the audience in `playground/demo-audience.php`.

## Install

Copy or clone this folder into `wp-content/plugins/` and activate **WordPress for Writers**. Requires WordPress 7.1+ and PHP 7.4+.

To reach the classic dashboard, use **Classic dashboard** in the sidebar footer (`/wp-admin/index.php?wfw_classic=1`). The note's settings (excerpt, categories, tags, plugins' panels, and the selected block's settings) open in a sheet with **Cmd/Ctrl + Shift + ,**.

Deleting the plugin from the Plugins screen removes each user's appearance preferences (the `wfw_appearance` user meta). Your posts, tags and categories stay, and so do any site global styles set from the app's colour scheme, since they are the site's look.

### Without wp-admin

Writer can be the only admin of a site. [Lean core](https://github.com/draganescu/lean-wp) is WordPress with its admin and other parts taken out, each as a plugin. Its installer offers Writer as the admin and adds the parts Writer needs: `lean-ajax-actions`, `lean-classic-editor`, `lean-local-sign-in`, `lean-rest-api`, `lean-scripts` and `lean-theme-support`.

The app is then at `/wp-admin/`, and its own address is `/wp-admin/admin-post.php?action=wfw`. What needs wp-admin's screens is not there: Classic dashboard, Edit profile, Updates, Open in the full editor, and the companion plugins' screens.

## Companion plugins

These live in `plugins/` and are separate plugins. Install each by copying its folder into `wp-content/plugins/`.

- [Writer Subscribe](plugins/writer-subscribe/README.md): a scroll-triggered subscribe popup, an inline form block, double opt-in and a streamed CSV export that handles very large lists.
- [Writer Members](plugins/writer-members/README.md): membership tiers, a Paywall block and per-post gating (also in feeds and the REST API), with a minimal Stripe webhook for Payment Links.

Companion plugins can add links to the user menu in the Writer sidebar with the `wfw_sidebar_links` filter. Each item is `array( 'label' => '', 'url' => '', 'icon' => '' )`; `icon` is optional and names one of the app's icons.

Plugins can make their own blocks insertable in notes with the `wfw_allowed_block_types` filter (add block names to the array). Each writer sees those blocks under **Blocks from plugins** in Appearance and can turn any of them off; Writer's own blocks stay on. `allowed_block_types_all` can still remove any block for everyone.

They can also add a **Visibility** picker to the note's settings with the `wfw_visibility_options` filter (items are `array( 'value' => '', 'label' => '' )`). The choice is saved to the post meta named by `wfw_visibility_meta_key` (default `wmem_tier`), which must be registered with `show_in_rest`. With no options, there is no picker.

## Themes

Three reading themes for the public side of the site live in `themes/`. Each is a standalone block theme (theme.json v3, no build step) that you can zip and install on its own, and none of them needs the plugin.

| Theme | Feel | Home page |
| --- | --- | --- |
| [Writer Newsletter](themes/writer-newsletter/readme.txt) | One narrow column, like an email issue | Dated list of posts |
| [Writer Essay](themes/writer-essay/readme.txt) | Elegant long read with a quiet sans-serif interface, drop cap option and author bio | One featured essay, then a list |
| [Writer Longform](themes/writer-longform/readme.txt) | Magazine feature with a full-bleed hero, chapter headings and wide pull quotes | Lead story cover, then a grid |

Every theme offers the Writer app's ten colour schemes as style variations (System, Red Graphite, Charcoal, Toothpaste, Paper, Solarized Light, Solarized Dark, Dracula, Nord and WordPress), so the public site can match the editor; System follows the reader's light or dark setting. The plugin keeps them in step: when someone who can edit the site's appearance picks a scheme in the Writer app (or activates one of these themes), the site switches to the matching variation. Only the colours change, so fonts, spacing and custom CSS set in the Site Editor stay. Authors' choices only change their own editor. Any block theme can opt in with `add_theme_support( 'wfw-color-schemes' )` and a `styles/<scheme>.json` per scheme; turn the sync off with `add_filter( 'wfw_sync_site_color_scheme', '__return_false' )`. Each theme also has templates for the home page, posts, pages, archives, search and 404, header and footer parts, its own patterns, a reading-time line, and bundled open-licence fonts (Source Serif 4, Literata, Fraunces and Inter, all under the SIL Open Font License).

When the Writer Subscribe plugin is active, the themes add its form after posts and in the footer, plus a Subscribe button in the header. These pieces are patterns that the theme registers only if the `writer-subscribe/form` block exists, so without the plugin they don't render at all. The form picks up the theme's colours through the plugin's `--wsub-*` custom properties.

The Playground demo installs all three and activates Writer Newsletter. Screenshots of each theme in light and dark, at desktop and phone widths, plus a sheet of all ten colour schemes per theme (`*-variations.jpg`), are in `screenshots/themes/`.

<p>
<img src="screenshots/themes/writer-newsletter-single-desktop-light.jpg" alt="Writer Newsletter: a post in the light style" width="32%">
<img src="screenshots/themes/writer-essay-home-desktop-light.jpg" alt="Writer Essay: the home page in the light style" width="32%">
<img src="screenshots/themes/writer-longform-home-desktop-dark.jpg" alt="Writer Longform: the home page in Solarized Dark" width="32%">
</p>

## Development

There is no build step. Plain PHP, CSS and JavaScript use the `wp.*` globals.

```bash
npm install
npx wp-env start   # http://localhost:8890/wp-admin (admin / password)
npx wp-env stop
```

The end-to-end tests run against wp-env's second site, the tests one, on port 8891, so they never touch the development site: each run deletes every post there. `tests/e2e/plugin`, the helper plugin they drive the site with, is active only on that site.

```bash
npx wp-env start
npm run test:e2e   # WP_BASE_URL=http://localhost:8891 by default
```

### Layout

- `wordpress-for-writers.php`: admin takeover, redirects and the app's assets.
- `includes/editor.php`: the Writer editor's page (`admin.php?page=wfw-editor&post=ID`), which each tab loads: post lock, REST preloading, editor settings (theme styles left out) and assets.
- `includes/appearance.php`: theme palettes, font/size/width options, user meta, and generated CSS tokens.
- `includes/pinned-terms.php`: the user meta for categories and tags pinned to the main menu.
- `includes/site-scheme.php`: applies the chosen colour scheme to themes that support `wfw-color-schemes`.
- `includes/suggestions.php`: the agent surface's store: suggestions as core notes, reading and placing, the editor's REST routes.
- `includes/abilities.php`, `includes/abilities-cli.php`: the abilities agents call, and `wp writer`.
- `assets/app.js`, `assets/app.css`: the three-pane app.
- `assets/editor.js`, `assets/editor.css`: the Writer editor. Its layout (save and publish, the formatting pill, notices, the settings and publish sheets), messaging with the app, draft autosave and the iOS keyboard handling.
- `assets/editor-content.css`: the default writing surface inside the editor canvas.
- `assets/suggest.js`, `assets/suggest.css`: Review, what the writer sees of an agent in the editor. Loaded on demand.
- `blueprint.json`, `playground/demo-content.php`: the Playground demo.
- `themes/`: the three reading themes. wp-env mounts them, so `npx wp-env run cli wp theme activate writer-essay` switches between them.
- `tests/e2e/`: Playwright tests, run on wp-env's tests site (`npm run test:e2e`) and on every pull request.

## Releases

The Writer plugin, each plugin in `plugins/` and each theme in `themes/` ships as its own zip. Each zip unpacks to a folder named after the package, so it installs from **Plugins → Add New → Upload** or **Themes → Add New → Upload** like any other.

```bash
bin/build-zips.sh --list             # packages and their versions
bin/build-zips.sh                    # every zip, into build/
bin/build-zips.sh writer-subscribe   # just one
```

To publish, bump the `Version:` header, then push a tag. The `Release zips` workflow builds the zips and attaches them to a GitHub release.

- `writer-subscribe-v0.2.0` releases one package. The workflow fails if the tag doesn't match the package's `Version:` header.
- `v0.2.0` releases a bundle with every package.
- Running the workflow by hand builds every zip as an artifact, without publishing a release.
- Running it by hand on `trunk` with **Publish** ticked releases a bundle and makes its `v` tag from Writer's version, so you can release without pushing a tag. This does not start the `Directory release` workflow.
- Whenever the Writer plugin is built, its WordPress.org copy (`words-for-writers-<version>.zip`, see below) is built and attached too. If that copy fails its checks, the run fails and nothing is released, so add the version's changelog entry to `directory/readme.txt` before tagging.

Dev files (`node_modules`, `package.json`, `.wp-env.json` and so on) are left out. The Writer plugin's zip also leaves out the `plugins/`, `themes/`, Playground and screenshot folders. To leave out more from one package, add a `.distignore` file to its folder with rsync patterns, one per line.

### WordPress.org directory

The Writer plugin is also published to the WordPress.org plugin directory as **Words for Writers** (`words-for-writers`). That copy is generated: trunk keeps its own name, slug, text domain, `Update URI` and GitHub releases.

```bash
bin/build-directory.sh --zip   # build/words-for-writers/ and its zip, verified
bin/plugin-check.sh            # Plugin Check on it, in a throwaway wp-env site on port 8892
```

`directory/identity.env` holds the variant's name and slug, `directory/readme.txt` its WordPress.org readme (add a changelog entry for every version), and `directory/.wordpress-org/` its icons, banners, screenshots and Playground preview. The build renames the main file, swaps the name and text domain, drops `Update URI` and adds the readme; it fails if the old name or slug is left anywhere but the GitHub URL, if a PHP file doesn't lint, if the readme has no changelog entry for the version, or if the zip is over 10 MB.

The `Directory release` workflow runs on the plugin's release tags (`wordpress-for-writers-v*` and bundle `v*` tags). It builds, runs Plugin Check, commits the result to the `directory` branch as one snapshot commit tagged `words-for-writers-vX.Y.Z`, and then, once the `DIRECTORY_APPROVED` repository variable is `true` and someone approves the `wordpress-org` environment, deploys it to WordPress.org SVN. The `directory-release` Claude Code skill (`.claude/skills/directory-release/`) prepares a release before you tag it.

## License

GPL-2.0-or-later
