# Gabriela Isabell | Creative Portfolio

A single-page English-language portfolio for Gabriela’s Content Creator work. Built with Next.js App Router, React, TypeScript and custom CSS, following the structure of the Nelens project.

## Run the website

Use Node.js 24 or newer. From the project directory, run `npm ci` on a new machine, then `npm run dev`. On Windows, **Start Gabriela.cmd** also starts the local development server after installation.

- Portfolio — http://127.0.0.1:3016/
- Portfolio studio — http://127.0.0.1:3016/admin

The launch script binds to the local computer. Use the `PORT` environment variable to choose another port.

## Edit the portfolio

On the host computer, open the studio and create a password of at least 12 characters. The first setup is available through the local launcher. Sign in to edit the introduction, biography, contact details, homepage images and projects. Portfolio edits stay in the current browser tab until **Save changes**. A saved change is visible on the next page visit.

Each project has a discipline, title, description, cover and gallery. Upload images or MP4 videos, provide a description for each file, and use **Move earlier** or **Move later** to change the order in the portfolio. The homepage features the first three projects tagged Content Creator in either discipline. Visitors can expand the list and view each gallery on the same page. The project URL stays the same when its title changes.

The contact form uses Resend. Set `RESEND_API_KEY`, `CONTACT_FROM` (a sender on your verified domain) and `CONTACT_TO` (the receiving inbox) in the server environment. On Vercel, redeploy after setting them. Never expose the key in a public variable. Visitors enter their name, WhatsApp number and an optional message. The notification includes a link to reply on WhatsApp. Without mail configuration, the form opens a draft the visitor sends from WhatsApp or email. The studio inbox retains older submissions.

## Content and backups

The starting portfolio lives in `data/seed.json`. Its media in `public/media` comes from the two Gabriela asset collections and the Nelens photography collection. Runtime edits, uploaded files and the administrator’s password hash and session signing key are stored in `content-data`. Back up the complete directory and keep the backup private. Set `GABRIELA_DATA_DIR` to use a different persistent directory. A fresh installation reads the starter portfolio until the first content save.

## Build and hosting

Run `npm run typecheck` and `npm run build`. Run `npm start` for a local production preview. To host this version, use a single Node.js server with a persistent writable volume for `content-data` and HTTPS at the public origin. Initialize the administrator locally first. The default setup action is disabled for other hostnames. Multi-instance or ephemeral hosting requires shared persistent content, media and authentication storage.

