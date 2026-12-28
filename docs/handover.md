# Handover plan

How the gift is handed over on or before **25 December 2026** (HAND-0 to HAND-8). The [runbook](./runbook.md) has the commands. Tick things off as they are done. Nothing owner-facing is sent, and the owner is asked for nothing, until handover day (HAND-0).

## Where things stand

**Update, 28 Dec 2026: handover is done and the project is in hypercare.** The table below is the state on 23 Dec, before handover day, and is kept as a record of how things were left.

### State on 23 Dec 2026

| | State |
|---|---|
| Production environment | Live at https://forestfae.ca and https://api.forestfae.ca, behind "Coming soon", `noindex`, `robots.txt` disallowing everything |
| Production database | Migrated (0000 to 0007). No sample data. Holds the developer's administrator, and the real inventory imported 23 Dec |
| Backups and monitoring | Built. Nightly backup and 15-minute check are scheduled on production |
| Production secrets | `SESSION_SECRET`, `INTERNAL_SECRET`, `RESEND_API_KEY` and `ALERT_EMAIL` are all set (checked 12 Nov) |
| First administrator | Created (the developer's, on the project email). Must be switched off or downgraded on handover day |
| Outside uptime monitor | UptimeRobot, emailing the project email (12 Nov) |
| Real inventory | **Re-imported 23 Dec** (71 products, 173 pieces, first SKU `FFA-000001`) after the 22 Nov import was removed from production, and checked in the admin. Still to do: descriptions, photos and provenance, which the owner adds |
| Email Routing for `asa@` | **Not set up** (the destination must be verified by the owner on the day) |
| POS app | Production APK built and tested on 22 Nov (sale by label scan, then undone). That test ran against the 22 Nov import, which was removed on 23 Dec and re-imported, so the first labels are printed on the day |

## Before handover day (developer)

### Production set-up that needs the developer, not the code

- [x] **Set `RESEND_API_KEY` on production** (done 12 Nov): `cd apps/api; npx wrangler secret put RESEND_API_KEY --env production` and paste a sending-only key restricted to `forestfae.ca` (a new key in the developer's Resend account, so the staging key can be rotated separately).
- [x] **Set `ALERT_EMAIL` on production** (done 12 Nov): `npx wrangler secret put ALERT_EMAIL --env production`.
- [x] **Create the developer's administrator account on production** (done 12 Nov). Use `apps/api/scripts/create-user.ts` (header shows the command) with a password only you know, apply the SQL with `--env production --remote`, delete the file. Sign in at https://forestfae.ca/login.
- [x] **Add the outside uptime monitor** (done 12 Nov: UptimeRobot, emailing the project email). Confirmed 22 Nov that it watches both `https://forestfae.ca/healthz` and `https://api.forestfae.ca/health`; keep the account in the inventory.
- [x] Check the **registrar lock and auto-renew** for `forestfae.ca`, and set **billing alerts** on the Cloudflare account (done 22 Nov).
- [ ] Send a **test alert** end to end: temporarily break nothing, but check one real email arrives by running the monitor with a deliberately wrong `WEB_ORIGIN` on staging with `ALERT_EMAIL` set, then put it back. (The logic is tested, the delivery is not.)
- [x] (done 22 Nov) In the admin on production: **Settings**, set the business name, emails (`asa@forestfae.ca`, `noreply@forestfae.ca`), the website address (`https://forestfae.ca`, which is what QR codes use), social links and phone. Run the **Setup Wizard** once so it is understood, then press "Start the wizard again" so the owner sees it on the day.
- [x] (done 22 Nov) Check **Settings, Your data and backups** shows a backup after the first night, and that `ffa-prod-backups` holds `db/` and `media/`.

### Data readiness (HAND-7)

- [x] Re-imported the owner's current inventory on 23 Dec (the 22 Nov import was removed first) and checked it (71 products, 173 pieces). Still to do, by the owner: descriptions, photos and provenance. Quantity 0 imports as sold out (Scorpion Dome), and a missing quantity imports as 1 (Pelvis Dome).
- [x] **No sample data** on production (checked 22 Nov: no sample products).
- [x] Real **categories** and fields reviewed (23 Dec). Products have **no real photos** yet.
- [x] **Placeholder drawings** (one-off, `apps/api/scripts/placeholder-photos.ts`): run `pnpm placeholder-photos --production --apply` from `apps/api`, then delete `apps/api/.tmp`. Each piece gets a hand-drawn picture from `samples/` so the admin and labels aren't blank. Their alt text starts "Placeholder drawing". The pieces then **leave the "Needs photos" list**, so the owner must be told to replace them (step 9).
- [ ] About, Contact and other pages hold the lorem ipsum placeholder copy. The site stays **hidden** (Coming soon), `siteLive` off.
- [x] A **test sale to undo** (done 22 Nov, before the 23 Dec re-import): a piece was sold by label scan on the production POS app and undone. Not repeated after the re-import, because the printer is already gift wrapped.
- [x] SKUs: the first real piece is `FFA-000001` (checked 23 Dec, after the re-import).

### Labels and printing (after the domain is live: it is)

- [x] Settings website address is `https://forestfae.ca` (QR-6). Labels printed against it carry **no** TEST mark (confirmed 22 Nov). Labels made against staging do.
- [x] Printed one real label on the B1 from production over Bluetooth (22 Nov): no TEST mark, and it was scanned and sold from the POS app.
- [ ] The first batch of real labels is printed **on the day** (decision 35), plus the test prints already done.
- [ ] Pack: the **NIIMBOT B1** (gift), 2 to 3 spare 40×30 mm rolls, a charging cable.

### The POS app

- [x] Make the production APK: `cd apps/pos; pnpm dlx eas-cli build --platform android --profile production` (see staging.md). **Done 22 Nov**: built with the camera as the only sensitive permission, installed on the developer's phone, and a real piece was sold by label scan and undone against production.
- [x] Download and store the **Android signing key** (`eas credentials`) (done 22 Nov, kept outside the repo). Still to do on the day: pass it on or store it with the owner's recovery information (HAND-3).
- [ ] The EAS preview build for staging is still open from Phase 6. It is not needed for handover.

### Rehearsal (do once, on staging, with a second email for the "owner")

- [ ] Run the whole **handover-day list below** on staging, start to finish, with a throwaway email standing in for the owner, and a second phone. Time it. Fix anything that was awkward in the Owner Guide.
- [ ] Rehearse **Stage 2** steps 3 and 4 (members and billing) with a throwaway second Cloudflare login, to confirm the dashboard still matches the runbook.
- [ ] Do the **restore drill** on production data (runbook, "Drill").
- [x] Lighthouse (mobile) run on 22 Nov 2026, median of 3 cold-cache runs per page, with the Lighthouse default of simulated slow 4G and a 4× slower CPU. The budget is performance 90 or more, LCP 2.5 s or less, CLS 0.05 or less ([ADR 012](./adr/012-public-site-redesign.md)). **Real pages (signed in, on staging, same build as production):** home, portfolio, a piece, about, contact and events all score performance 100, LCP 1.5 to 1.7 s, CLS 0 to 0.001, TBT 0 ms, best practices 100, accessibility 100 (96 on events before a re-run showed 100). **What visitors see on https://forestfae.ca today (Coming soon page, signed out):** performance 97 to 99, LCP 2.2 to 2.5 s, CLS 0, accessibility 100, best practices 100. SEO shows 54 only because the site is deliberately `noindex` until published. Still worth doing: one run on the real production pages while signed in (Chrome DevTools, Lighthouse tab, mobile), and a look on a real phone.

## Handover day (HAND-4)

The owner and the staff member are onboarded **together**, in person or on a call. In this order:

1. [x] **Create the owner's account**: Admin, Users, add the owner as Administrator, pass on the private link, they choose their own password. Then the staff member as Staff.
2. [x] **`asa@` forwarding (EML-1):** in Cloudflare, Email Routing, add `forestfaefolkart@gmail.com` as a destination. The owner opens the verification email in Gmail and confirms. Check a test message to `asa@forestfae.ca` arrives.
3. [x] **The owner's email sending account (Resend):** the owner creates their own account, adds `forestfae.ca`, the developer re-verifies the DNS records if needed, and a **new sending-only key** replaces the developer's (`wrangler secret put RESEND_API_KEY --env production`). Send a test from the contact form.
4. [x] **Install the POS app** on both Android phones (the production APK link). Sign in as each person.
5. [x] **Install the NIIMBOT app** (for the PDF/PNG fallback) and **pair the B1**. Print a **test label** and **scan** it with a phone and in the POS app.
6. [x] **A test sale**: sell a real piece with the POS app, then **undo** it and see the piece come back.
7. [x] **Show the Owner Guide** (admin, Guide): products, photos, labels, selling, "if something goes wrong". Hand over the printed **staff quick-start** and **market-day checklist**.
8. [x] **Who holds what:** say plainly that the developer holds the domain and hosting for now, that the owner is a member with full access, and that the account is passed over on the Stage 2 date (target 31 Jan 2027), with nothing changing for the website, email or QR codes. Show Settings, "Your data and backups".
9. [x] **Show how to take real photos and add them**: photograph a piece, Add photos on its page, describe it, mark it Available, "Show on the website". Then **delete the placeholder drawing** (the new photo only becomes the main one if the drawing is deleted or she presses "Make main photo"). Placeholders don't appear in "Needs photos", so she works from the product list instead.
10. [x] **Show what was pre-loaded:** inventory, settings and the placeholder copy, and "Start the wizard again" to walk through the basics together.
11. [x] Leave the website **hidden**. The owner replaces the placeholder text, adds photos, checks "Before you publish" in Settings, and presses **Publish my website** at their own pace.

## Secret rotation on the day (HAND-3)

After the owner's accounts work, rotate everything the developer knew during the build. The list and commands are in the runbook ("Handover-day rotation list"). Then:

- [x] Switch off or downgrade the developer's administrator account on production (create the owner's first, and check it works).
- [x] Hand over (or store safely, as agreed) the Android signing key.
- [x] Update the account inventory in the runbook with the owner's accounts and the date.

## After handover

**Handover was completed by 28 Dec 2026, and the project is now in hypercare.** The developer confirmed every handover-day and rotation item above.

- [ ] Free **30-day bug-fix period** (hypercare, in progress), then ad hoc support. Costs and who pays are settled after handover (decision 32).
- [ ] **Stage 2**, target **31 January 2027**: runbook, "Stage 2".
- [ ] Later and separate: Square card-reader integration, Etsy sync, then e-commerce (none is mentioned to the owner until it exists).
