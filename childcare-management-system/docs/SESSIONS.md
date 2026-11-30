# How logins work: sessions and cookies

This explains how the backend knows **who** is making each request, so that several people can use
the system at the same time and each person can only do what their role allows.

---

## 1. The problem sessions solve

HTTP is *stateless*: every request the browser sends is independent. When the server receives
`GET /api/children`, nothing in that request says "this is Jane" unless we put it there.

The first version of the backend got around this with one field in `ChildManagementMain`:

```java
private LoginCredentials currentUser;   // removed
```

There is only **one** `ChildManagementMain` for the whole server, so there was only one
"current user" for everyone. If Jane logged in and then John logged in on another computer,
`currentUser` became John — and Jane's next request ran *as John*. The API also didn't check
roles at all, so anyone could call any route.

A **session** fixes this by giving every logged-in browser its own entry on the server.

---

## 2. The idea in one picture

```
 Browser (Jane)                                   Java server
 ──────────────                                   ───────────
 1. POST /api/login {JaneD03, Care1234}  ───────▶  checks the password
                                                   creates session  "q3Zk9…" → Jane, Caretaker
 2.                                      ◀───────  Set-Cookie: SESSION=q3Zk9…; HttpOnly; …
    browser stores the cookie

 3. GET /api/children                    ───────▶  reads cookie SESSION=q3Zk9…
    Cookie: SESSION=q3Zk9…                         looks it up → Jane (Caretaker)
    (the browser adds this automatically)          is a Caretaker allowed here? yes
                                         ◀───────  Jane's children only

 4. POST /api/logout                     ───────▶  deletes session "q3Zk9…"
                                         ◀───────  Set-Cookie: SESSION=; Max-Age=0  (delete it)
```

At the same time, John's browser has a *different* cookie (`SESSION=Lm81x…`) pointing at *his*
session, so the two never mix.

Key terms:

| Term | Meaning |
|---|---|
| **Session** | A small record on the server: "ID `q3Zk9…` belongs to JaneD03, role Caretaker, last used 10:42". |
| **Session ID** | A long random string that names one session. Whoever has it *is* that user, so it must be unguessable and kept secret. |
| **Cookie** | A small piece of data the server asks the browser to store and send back on every request to the same site. We store the session ID in a cookie called `SESSION`. |

---

## 3. Where it happens in the code

### Starting a session — two steps ([ApiServer.java](../src/main/java/childmanagement/ApiServer.java))

Logging in needs the password **and** a code emailed to the address on the account
(two-factor authentication). The password alone never starts a session.

**Step 1 — `POST /api/login`**

1. `app.authenticate(username, password)` checks the password hash (and that the account isn't archived).
   It only *checks*; it doesn't remember anything.
2. Any old session this browser had is removed (so you can't keep someone else's session by logging in over it).
3. `twoFactor.start(...)` ([TwoFactorManager.java](../src/main/java/childmanagement/TwoFactorManager.java))
   makes a pending login ("challenge") with a random ID and a random 6-digit code from `SecureRandom`.
4. `EmailSender.send(...)` ([EmailSender.java](../src/main/java/childmanagement/EmailSender.java)) emails
   the code, using the SMTP settings in `mail.properties`.
5. The browser gets back only `{challengeId, maskedEmail}`. The code is never sent to the browser
   or printed in the server log, so the only way to learn it is to read the email.

**Step 2 — `POST /api/login/verify`** with `{challengeId, code}`

1. `twoFactor.verify(...)` checks the code. A code expires after 10 minutes, and after 5 wrong
   tries the pending login is thrown away and the user has to enter their password again.
2. Only now does `sessions.create(...)` make a new session with a fresh random ID.
3. `setSessionCookie(...)` sends `Set-Cookie: SESSION=<id>; HttpOnly; SameSite=Lax; Path=/`.

`POST /api/login/resend` emails a new code for the same pending login (at most every 30 seconds),
and `POST /api/login/cancel` throws a pending login away when the user closes the code dialog.

### Storing sessions — [SessionManager.java](../src/main/java/childmanagement/SessionManager.java)

- Sessions live in a `ConcurrentHashMap<String, Session>` (session ID → session).
- IDs are 32 bytes from `SecureRandom`, written as text. `SecureRandom` matters: the ordinary
  `Random` class is predictable, and a predictable ID could be guessed.
- `find(id)` returns the session, or `null` if it doesn't exist or has expired, and resets its idle timer.
- `remove(id)` ends one session (logout). `removeAllFor(username)` ends all of a user's sessions
  (used when an account is archived or removed).
- A session expires after **60 minutes without any requests** (`IDLE_TIMEOUT`).

### Checking every request — `handle()` in ApiServer.java

Every request goes through the same three steps before the route's code runs:

```java
SessionManager.Session session = sessions.find(sessionIdFrom(ex));  // 1. who is asking?
checkAccess(endpoint.allowedRoles(), session);                      // 2. are they allowed?
endpoint.route().handle(new Request(..., session, ex));             // 3. run the route
```

Routes then use `req.session()` instead of trusting names sent in the request. For example,
the attendance drop-off route records `req.session().username` as the staff member, and the
change-password route changes the password of `req.session().username` — never a username
from the request body.

### The browser side — [src/api/client.js](../src/api/client.js)

There is almost nothing to do: browsers send cookies automatically. `fetch` is called with
`credentials: "same-origin"` (the default, written out so it's obvious), which means "send this
site's cookies with the request".

It works because the pages and the API are on the **same site** during development: the page is
served from `http://localhost:5173`, and Vite forwards `/api/...` to the Java server on port 8080
([vite.config.js](../vite.config.js)). To the browser, everything comes from `localhost:5173`, so
the cookie set by `/api/login` is sent with later `/api/...` requests.

If any request comes back **401** (no valid session), `client.js` sends the user to the login page
(`/?expired=1`), which shows "Your session has ended. Please log in again."

---

## 4. What the cookie settings mean

```
Set-Cookie: SESSION=q3Zk9…; HttpOnly; SameSite=Lax; Path=/
```

| Part | Why |
|---|---|
| `SESSION=q3Zk9…` | The cookie's name and value (the session ID). |
| `HttpOnly` | JavaScript on the page **cannot read** this cookie (`document.cookie` won't show it). If an attacker ever got a script onto the page, it still couldn't steal the session ID. |
| `SameSite=Lax` | The browser won't attach the cookie to background requests that *other* websites trigger (e.g. a hidden form on an evil site posting to our API). This protects against **CSRF** (cross-site request forgery). |
| `Path=/` | Send the cookie for every URL on the site. |
| no `Max-Age` / `Expires` | A *session cookie*: the browser deletes it when it closes. |
| no `Secure` | `Secure` means "only send over HTTPS". The dev server uses plain `http://`, so it's left off. **Add it if the site is ever served over HTTPS.** |

Logging out sends the same cookie with `Max-Age=0`, which tells the browser to delete it now.

---

## 5. Permissions: 401 vs 403

Every route is registered with the roles allowed to call it:

```java
get ("/api/user-requests", ADMIN, req -> ...);
post("/api/attendance/drop-off", STAFF, req -> ...);
get ("/api/payments", STAFF_OR_CARETAKER, req -> ...);
post("/api/login", PUBLIC, req -> ...);
```

| Constant | Who |
|---|---|
| `PUBLIC` | anyone, even when not logged in (log in, log out, "who am I", request an account) |
| `LOGGED_IN` | any logged-in user (change your own password) |
| `ADMIN` | managing accounts and user requests |
| `STAFF` | request reviews, attendance, managing payments and medications |
| `CARETAKER` | submitting child requests |
| `STAFF_OR_CARETAKER` | reading children, attendance, payments, secondary caretakers; paying a bill |

`checkAccess` answers with:

- **401 Unauthorized** — "I don't know who you are": no cookie, an expired or made-up session ID.
- **403 Forbidden** — "I know who you are, but you can't do this": e.g. a caretaker calling an admin route.

### Caretakers and *their own* children

A role check isn't enough for caretakers: Jane is a caretaker, but she must not see Mark's
children. `requireChildAccess(req, first, last)` loads the child and, for caretakers, checks that
the child's primary caretaker is the logged-in person (403 otherwise). It's used by every route
that takes a child's name, and by `POST /api/payments/pay` (it looks up which child the bill is for).

Some routes go further and simply ignore what a caretaker sends: `GET /api/children` always returns
the logged-in caretaker's own children, and new admission requests always record the logged-in
caretaker as the primary caretaker.

---

## 6. Several users at the same time (concurrency)

Two separate things make concurrent use work:

1. **Separate sessions** (everything above): each browser is its own user.
2. **Several requests handled at once**: `start()` gives the HTTP server a pool of 16 threads
   (`Executors.newFixedThreadPool(16)`). Before, the server used one thread, so requests waited in
   a single line.

With several threads, anything *shared* between requests must be safe to use from two threads at
the same moment:

- Sessions are stored in a `ConcurrentHashMap`, and `Session.lastUsed` is `volatile` so every
  thread sees the latest value.
- The shared lists/maps in `ChildManagementMain` use `ConcurrentHashMap` /
  `Collections.synchronizedList`.
- Each database call opens its own connection (`Database.getConnection()`), so threads never share one.

---

## 7. Things to know

- **Restarting the Java server logs everyone out.** Sessions are kept in memory. The next request
  gets a 401 and the page goes back to the login screen. (Storing sessions in a database table
  would let them survive restarts.)
- **Archiving or removing an account logs that person out immediately**, everywhere.
- **`sessionStorage` in the browser is not the login.** [src/api/session.js](../src/api/session.js)
  keeps a copy of the user's name and role so pages can display them without asking the server.
  Editing it in dev tools changes what the page *shows*, but the server only trusts the cookie, so it
  can't grant extra access.
- The two-factor code on the login page is still a front-end demo; the session is created when the
  password is accepted, and closing the code dialog logs that session out again.

### Possible next steps

- Add `Secure` to the cookie once the site uses HTTPS.
- Limit repeated failed logins (to slow down password guessing).
- Store sessions in the database so they survive restarts or work across several servers.

---

## 8. See it for yourself

1. Run the backend and `npm run dev`, then log in.
2. Open the browser's dev tools (F12):
   - **Application → Cookies → http://localhost:5173**: you'll see `SESSION` with *HttpOnly* ticked.
   - **Network**: click any `/api/...` request → *Headers*. The request has `Cookie: SESSION=…`;
     the login response has `Set-Cookie: SESSION=…`.
   - **Console**: type `document.cookie` — `SESSION` isn't listed, because it's HttpOnly.
3. Open a **private/incognito window** (it has its own cookies) and log in as someone else.
   Both windows now work at the same time as different users.
4. In the Application tab, delete the `SESSION` cookie and click anything: you're sent back to
   the login page, because the server no longer knows who you are.
