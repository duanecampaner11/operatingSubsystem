# SurgiSchedule OR – Operating Room & Surgical Scheduling System (offline / LAN edition)
Sub-system of the Integrated Hospital Information System. Node.js + Express + MongoDB (shared database).
No internet is needed to run it – no CDN, fonts or online services are used. Other devices open it through the host PC's LAN IP.

## How it is wired
```
[Tablet/PC/Phone browser] --LAN--> [Host PC: Node server :5050] --> [MongoDB (shared DB, same one in Compass)]
```
Users only talk to the Node server. Only the Node server talks to MongoDB.

## One-time setup (host PC)
1. Install **Node.js 18+ LTS**. (Internet is needed only for `npm install`. For a PC with no internet: run `npm install` on any PC with internet and copy the whole folder including `node_modules`.)
2. Copy `.env.example` to `.env` and edit (database address, database name, prefix, admin password).
3. Test the database: `npm run check-db`
4. Set a **fixed IP** for the host PC (so the address never changes): Windows Settings > Network > Ethernet > IP assignment > Manual, e.g. `192.168.1.50`, mask `255.255.255.0`.
5. Run `open-firewall.bat` **as Administrator** (allows port 5050 on the LAN).
6. Start: double-click `start-server.bat` (or `npm start`). The console prints the address for other devices, e.g. `http://192.168.1.50:5050/`.

## Connecting other devices
Same switch / Wi-Fi router / LAN cable. If only 2 PCs are used, a direct cable works: give them fixed IPs in the same range (e.g. 192.168.1.50 and 192.168.1.51). Then open `http://<host-ip>:5050/` in any browser. Employees: `/employee.html` (or `/`) · Admin: `/admin.html` (each login page has a button linking to the other) · Health: `/api/health`.

## Shared database notes
- Use the same `OR_MONGO_URI` and `OR_MONGO_DB` you see in Compass.
- We create/use these collections: `users, operating_rooms, room_availability, patients, surgical_schedules, audit_logs` (the old `surgical_cases` collection is no longer used; it is only read to show names on schedules made before Cases was removed). On a shared DB, set `OR_COLLECTION_PREFIX=or_` so we do not clash with other subsystems' `users`/`patients`. (Changing the prefix later means starting with new empty collections.)
- If MongoDB is on another PC, MongoDB must listen on the LAN (`net.bindIp` in mongod.cfg), port 27017 must be allowed in that PC's firewall, and you should enable authentication and use a user in the URI.
- Default accounts (created only when users collection is empty – change them): admin/ADMIN_PASSWORD from .env · scheduler/Sched@123 · surgeon/Surgeon@123 · anesth/Anes@123 · nurse/Nurse@123

## Structure
- `server.js` API, scheduling/conflict logic, auth, audit · `config.js` reads `.env`
- `public/` web pages · `scripts/check-db.js` connection test · `database/seed.js` optional mongosh seed
