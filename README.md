# Charity Spin

Charity Spin helps independent and emerging artists promote their music releases while raising money for charity. Artists upload a track and artwork, add release information, and select a charity to support.

The planned listener experience is a radio-style web player. As a track plays, part of the artist's pledged donation is allocated incrementally to their chosen charity. Listeners can contribute to keep a track in rotation longer, with a portion of those contributions potentially going to the artist depending on the artists preference for a compaign. The way plays are counted, the donation rate, and the share that goes to the artist are still to be defined.

## Current features

- The artist dashboard links to campaign creation, a list of the signed-in user's campaigns, and account settings.
- The campaign wizard accepts audio and artwork uploads, two genres, release links, optional free-text release notes, and a charity from a built-in list.
- The Launch tab unlocks after both uploads finish processing, two genres are selected, at least one link is entered, and a charity is selected. It shows artwork, playable audio, genres, and track details with links, in that order.
- Media files and their campaign records are stored on the server. Genre selections, links, and release notes live in the browser's Pinia store during the campaign flow. The charity selection lives in the wizard's Vue state.

The current Launch tab is a preview. Publishing, the public radio player, rotation scheduling, play counting, payment collection, charity disbursements, and artist payouts are planned work.

## Technology stack

| Area | Technology and role |
| --- | --- |
| Application server | PHP and Laravel 13 handle routing, uploads, media responses, database access, and authentication. |
| Front end | Vue 3 and TypeScript render Inertia 3 pages. Pinia holds campaign form state and upload events. Axios sends uploads and polls progress. |
| UI | Tailwind CSS 4 styles the interface. Reka UI supplies component primitives, and Lucide supplies icons. |
| Build and routing | Vite 8 and Vite+ build the front end and run code checks. Laravel Wayfinder generates typed routes and actions. Ziggy is also registered for Laravel route helpers. |
| Accounts | Laravel Fortify handles registration, login, password reset, two-factor authentication, and passkeys. Sanctum is configured for the API user endpoint. |
| Persistence | Eloquent manages users, campaigns, and hierarchical music genres. The example environment uses SQLite. Laravel Sail's Docker Compose stack also defines MySQL 8.4 and Redis services, alongside MongoDB. The campaign models use the relational database. |
| Media | Laravel FFmpeg uses FFmpeg and FFprobe to read audio and produce loudness-normalised MP3s. Intervention Image uses GD by default and produces 1,200-pixel-wide JPEG artwork. Laravel filesystem disks store the resulting files. |
| Progress | The upload controller runs the media jobs synchronously. Jobs write progress to Laravel's Redis cache under an upload tracker key. |
| Quality checks | Pest runs the PHP tests, Pint checks PHP formatting, Larastan and PHPStan analyse PHP, and `vue-tsc` checks front-end types. GitHub Actions runs the repository's CI checks. |

## Local development

Use PHP 8.4.1 or newer within the 8.4 or 8.5 series for the locked dependencies, Composer 2, and Node.js 22.18 or newer within the Node.js 22 series with npm. For the SQLite setup and media processing, enable the PHP PDO SQLite, GD, and Redis extensions. Run Redis locally and install both `ffmpeg` and `ffprobe` on your PATH.

From a fresh checkout, prepare the local environment and database:

```sh
cp .env.example .env
touch database/database.sqlite
composer install
php artisan key:generate
php artisan migrate --seed
npm ci
npm run build
```

The seed step loads the genre hierarchy from `database/data/music_genres.csv`. The example environment points Redis at `127.0.0.1:6379`. Set `REDIS_HOST` and `REDIS_PORT` in `.env` if your Redis server is elsewhere. Upload progress uses Redis even when the default cache uses the database.

Start the PHP server and Vite in separate terminals:

```sh
php artisan serve
```

```sh
npm run dev
```

Open `http://localhost:8000`, create an account, and use **Create New Campaign** from the dashboard. With a single-worker PHP development server, the synchronous upload can briefly delay responses to progress polls.

The default media disks write to `storage/app/artist_mp3s` and `storage/app/artist_artwork`. The PHP process needs write access to those locations. To use FFmpeg binaries outside your PATH, set `FFMPEG_BINARIES` and `FFPROBE_BINARIES` in `.env`.

## Campaign upload flow

1. The wizard sends an authenticated multipart request to `POST /upload-audio` for either media type. The request carries a tracker key and includes a campaign ID when one already exists.
2. The server stores the input file and runs the corresponding audio or artwork job. On success, the job creates or updates the campaign record with the processed file's path and original filename.
3. The wizard polls `GET /api/file-progress/{trackerKey}` and retrieves the resulting campaign data via `GET /api/campaign/tracker/{trackerKey}`.
4. The artwork viewer and audio player load processed media from `GET /api/campaign/artwork/{id}` and `GET /api/campaign/track/{id}`, respectively.

## Repository guide

| Path | Purpose |
| --- | --- |
| [`resources/js/pages/campaigns/`](resources/js/pages/campaigns/) | Campaign list, wizard navigation, upload steps, and Launch summary |
| [`resources/js/stores/`](resources/js/stores/) | Campaign draft data and upload events |
| [`app/Http/Controllers/`](app/Http/Controllers/) | Campaign and upload controllers |
| [`app/Jobs/`](app/Jobs/) | Audio transcoding and artwork conversion |
| [`app/Services/CampaignService.php`](app/Services/CampaignService.php) | Campaign record creation and updates |
| [`routes/`](routes/) | Web, API, and account settings routes |
| [`database/`](database/) | Migrations, seeders, and the genre CSV |
| [`tests/`](tests/) | Unit and feature tests |

## Checks

```sh
php artisan test       # Run the Pest suite
composer lint:check    # Check PHP formatting
composer types:check   # Run PHPStan with Larastan
npm run check          # Check front-end formatting and lint
npm run types:check    # Check Vue and TypeScript types
npm run build          # Build production assets
```

`composer ci:check` runs the combined CI checks. The test configuration uses a database named `testing` by default. For a local SQLite test run without a separate database file, use `DB_CONNECTION=sqlite DB_DATABASE=:memory: php artisan test`.
