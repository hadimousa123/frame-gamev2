# Frame & Game

Frame & Game is a PHP/MySQL single-page web application for discovering, rating, reviewing, and organizing fictional movies and games. It includes personal libraries, watchlists and wishlists, custom lists, friends, profiles, privacy controls, and recent activity.

## Requirements

- XAMPP with Apache and MySQL/MariaDB
- PHP with MySQLi enabled
- A modern web browser

## Installation

1. Copy the project to `C:\xampp\htdocs\frame-game`.
2. Start Apache and MySQL from XAMPP.
3. In phpMyAdmin, create a database named `frame_and_game`.
4. Import `database/frame_and_game.sql`.
5. Open `http://localhost/frame-game/`.

## Project structure

- `api/` — PHP JSON endpoints
- `assets/` — hero, Details background, and local poster artwork
- `config/database.php` — database connection
- `database/frame_and_game.sql` — complete database structure and data
- `index.html`, `styles.css`, `app.js` — frontend SPA
- `uploads/avatars/` — uploaded profile images referenced by the exported data

## Demo data

The included database export contains demo accounts and activity for testing. Demo accounts with `@framegame.local` addresses use the password `1234567890`.

## Catalog

The project includes 22 fictional movies and 22 fictional games. Every canonical media ID has a matching local poster in `assets/posters/`, with generated SVG artwork retained as a frontend fallback.

## Security notes

Authentication uses PHP sessions, `password_hash()`, `password_verify()`, prepared statements, ownership checks, and server-backed personal data.

## Submission note

This is a 2026 Web Programming course project. All movie and game titles are fictional.
