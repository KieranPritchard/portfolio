---
title: "Hack The Halls 2026"
slug: hack-the-halls-2026
category: web
description: "'The Gift Parlour' project from Bournemouth & Poole college Christmas Hackathon. Hack the Halls 2026"
tags:
  - PHP
  - Claude
link: "#"
github: "https://github.com/KieranPritchard/The-Gift-Parlour"
date: "2026-12-17"
coverImage: "/projects/hack-the-halls-2026/hack-the-halls-group-photo.jpg"
coverAlt: "The Hack the Halls 2026 team"
---

## Project Description

### Objective

To build a Secret Santa website for Hack the Halls, the T Level Christmas hackathon at Bournemouth & Poole College. People sign up and add the presents they want to give, and an admin hands those presents out to recipients. Assignments stay hidden from the people receiving them.

I led a team of five. Jan Swiderek, Daniel Fabeyo and I were the programmers, and Aidan Lane and Jasmine Sim were the designers.

### Features

- **Custom MVC Structure:** A small router in `Core/Router.php` matches routes with parameters like `/users/{id}` and sends them to controller methods. Models handle the database and the views handle the pages.
- **Authentication:** Passwords are hashed with `password_hash()` and checked with `password_verify()`. The session id is regenerated on login and register, and logout destroys the session.
- **Roles:** Users are either `user` or `admin`. The first account registered on a fresh database becomes the admin. The app stops the last admin from being demoted or deleted.
- **Present Management:** Every user can add, edit and delete their own presents. The queries check ownership, so nobody can change someone else's present.
- **Drag and Drop Assignment:** Admins drag presents into a recipient's box using native browser drag and drop. Dropping a present back into the unassigned box clears the assignment.
- **Hidden Assignments:** Only the admin and the person who added a present can see who it is for. Recipients do not see presents assigned to them.
- **User Management:** Admins can create users, change usernames, passwords and roles, and delete users.
- **Automatic Database Setup:** The database, tables, foreign keys and roles are created on the first request, so there is no SQL file to import.
- **Form Validation:** `validateLogin.js` checks the forms in the browser, including a matching password check on register.
- **Festive Interface:** Custom CSS and a set of JavaScript animation modules, including falling snow.

### Technology and Tools Used

- **Language:** PHP, JavaScript, HTML and CSS.
- **Database:** MySQL, accessed through PDO with prepared statements.
- **Tools:** Git, Canva (backdrop and artwork), Claude (help with the frontend).

### Outcome

The project is a working Secret Santa site. Users can register, log in and add presents, and an admin can assign them with drag and drop. It reinforced how useful MVC is when several people work on one codebase, because the split between controllers, models and views meant we were not constantly editing the same files. It also gave me practice with PHP sessions, password hashing and role-based access.

## Project Media

![The Hack the Halls 2026 team](/projects/hack-the-halls-2026/hack-the-halls-group-photo.jpg)

[Watch the Hack the Halls 2026 project video](/projects/hack-the-halls-2026/hack-the-halls.mp4)

[View the Hack the Halls 2026 PDF](/projects/hack-the-halls-2026/hack-the-halls.pdf)

## How to Use the Project

1. **Clone The Repository:**
   - Use git to clone the project to your device.

2. **Requirements:**
   - PHP with the PDO MySQL extension enabled.
   - A running MySQL server, with an account that is allowed to create databases and tables.

3. **Set Up The Database Connection:**
   - Open `App/Core/Database.php`.
   - Change the constants at the top (`SERVERNAME`, `DATABASE`, `USERNAME`, `PASSWORD`) to match your MySQL setup.
   - The defaults are `localhost`, `hack_the_halls_26`, `root` and an empty password.
   - You do not need to create the database yourself, it is built on the first request.

4. **Start The Site:**
   - Open a terminal in the root of the project (not the `public` folder) and run:

```
php -S localhost:8000
```

   - Then open `http://localhost:8000` in your browser.
   - You can also serve the folder with Apache, as long as `mod_rewrite` is on so the `.htaccess` file works.

5. **Create The Admin Account:**
   - Go to `/register` and create the first account.
   - On a new database this account gets the admin role. Every account after it is a normal user.

6. **Add Presents:**
   - Log in and use the home page or `/presents` to add a present.
   - Click a present to edit or delete it.

7. **Assign Presents:**
   - Log in as the admin and open `/admin`.
   - Drag each present into the box of the person who should receive it.
   - Drag it back into **Unassigned presents** to undo it.

8. **Manage Users:**
   - Open `/users` as the admin to create users, change roles or remove accounts.
