# Frame & Game

Frame & Game is a web programming project for discovering, rating,
reviewing, and organizing movies and games.

The platform allows users to explore fictional movies and games,
interact with other users, create personal collections, and manage
their entertainment activity.

## Features

- User Registration and Login
- User Profiles
- Public Profiles
- Profile Privacy Settings
- Movies and Games Catalog
- Search
- Filtering and Sorting
- Movie and Game Details
- Ratings from 1 to 10
- User Reviews
- Watch / Played History
- Likes
- Movie Watchlist
- Game Wishlist
- Personal Library
- Custom Lists
- Friends
- Friend Requests
- Recent Activity
- Favorite Movies and Games
- Responsive Design
- About Us
- How It Works
- Contact Us
- FAQ

## Technologies Used

- HTML5
- CSS3
- JavaScript
- PHP
- MySQL / MariaDB
- AJAX / Fetch API
- XAMPP
- phpMyAdmin

## Project Structure

```text
frame-game/
├── api/
├── assets/
│   └── posters/
├── config/
├── database/
│   └── frame_and_game.sql
├── uploads/
├── index.html
├── styles.css
├── app.js
├── README.md
└── .gitignore
Database

The project uses a MySQL / MariaDB database named:

frame_and_game

The complete database structure and data are included in:

database/frame_and_game.sql
Installation
1. Install XAMPP

Install and open XAMPP.

Start:

Apache
MySQL
2. Copy the Project

Copy the project folder to:

C:\xampp\htdocs\frame-game
3. Import the Database

Open:

http://localhost/phpmyadmin

Create a database named:

frame_and_game

Then import:

database/frame_and_game.sql
4. Run the Website

Open:

http://localhost/frame-game/
Demo Accounts

Demo accounts are included in the database for testing the website.

Demo account password:

1234567890

The demo accounts can be used to test:

Profiles
Ratings
Reviews
Friends
Lists
Library
Wishlist
History
Recent Activity
Media

The project includes:

22 fictional movies
22 fictional games

Each media item includes its own local poster artwork.

Poster files are stored inside:

assets/posters/

Security
The project uses:

PHP sessions for authentication
Password hashing
Prepared SQL statements
User privacy controls
Notes

This project was developed as a Web Programming course project.

All movie and game titles used in Frame & Game are fictional and were
created specifically for this project.

Project Year

2026