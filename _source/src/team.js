// Team sync UI: server setup, sign in / sign up, sync status, members (admin approval), media options.
import { S, showSheet, saveSettings } from "./state.js";
import { db } from "./db.js";
import { $, $$, esc, toast, confirmDialog, fmtDate } from "./util.js";
import * as cloud from "./cloud.js";
import { sync, syncNow, onSyncState, countPending, prepareForUser, dropRemoteData, resetCursors, downloadAllTeamMedia, startSyncLoop } from "./sync.js";

const STATE_TEXT = {
  off: "Sign in nahi", idle: "Synced", syncing: "Sync ho raha hai…", offline: "Offline — network aane par sync hoga",
  pending: "Admin approval ka intezar", error: "Sync error",
};

// ---------------------------------------------------------------- top chip
export function bindSyncChip() {
  const chip = $("#syncChip");
  if (!chip) return;
  const paint = () => {
    if (!cloud.isSignedIn()) { chip.hidden = true; return; }
    chip.hidden = false;
    chip.className = `chip sync ${sync.state}`;
    const p = sync.pending ? ` ${sync.pending}` : "";
    chip.textContent = { idle: `☁ ✓${p}`, syncing: "☁ ⟳", offline: `☁ ✕${p}`, pending: "☁ ⏳", error: `☁ !${p}`, off: "☁" }[sync.state] || "☁";
    chip.title = `${STATE_TEXT[sync.state] || ""}${sync.pending ? ` • ${sync.pending} changes baqi` : ""}`;
  };
  onSyncState(paint);
  paint();
  chip.onclick = () => openTeam();
}

export async function initTeam() {
  await startSyncLoop();
  bindSyncChip();
  // invite link: ?team=<base64 {u,k}>
  const qp = new URLSearchParams(location.search);
  const inv = qp.get("team");
  if (inv) {
    history.replaceState(null, "", location.pathname);
    try {
      const { u, k } = JSON.parse(decodeURIComponent(escape(atob(inv.replace(/-/g, "+").replace(/_/g, "/")))));
      const cur = cloud.cloudCfg();
      if (!cur?.url || cur.url !== cloud.normalizeUrl(u) || cur.key !== k) {
        if (!cur?.url || (await confirmDialog("Team invite", `Is device ko team server se jorein?<br><small>${esc(cloud.normalizeUrl(u))}</small>`, "Jorein"))) {
          await cloud.setCloudCfg(u, k);
          await resetCursors();
        }
      }
      openTeam();
    } catch (e) { toast("Invite link sahi nahi", true); }
  }
}

function inviteLink() {
  const c = cloud.cloudCfg();
  const tok = btoa(unescape(encodeURIComponent(JSON.stringify({ u: c.url, k: c.key })))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `${location.origin}${location.pathname}?team=${tok}`;
}

// ---------------------------------------------------------------- panel
export async function openTeam(onBack = null) {
  if (!cloud.isConfigured()) return openServerSetup(onBack);
  if (!cloud.isSignedIn()) return openAuth(onBack);
  const user = cloud.cloudUser();
  const m = sync.member;
  const isAdmin = !!m?.is_admin && m?.approved;
  const sharedFcs = [...S.fcs.values()].filter((f) => !f._remote && f.shared).length;
  const ownFcs = [...S.fcs.values()].filter((f) => !f._remote).length;
  const teamFcs = [...S.fcs.values()].filter((f) => f._remote).length;
  const st = S.settings;
  showSheet({
    title: "Team sync",
    tall: true,
    onBack,
    html: `
      <div class="note team-status" id="tmStatus"></div>
      <div class="grid2" style="margin-top:8px">
        <button class="btn primary" id="tmSync">Abhi sync karein</button>
        <button class="btn" id="tmInvite">Team ko invite link</button>
      </div>
      <div class="sec">Aap</div>
      <dl class="kv">
        <dt>Naam</dt><dd>${esc(m?.name || user.name || "—")} <button class="btn sm" id="tmName">Badlein</button></dd>
        <dt>Email</dt><dd>${esc(user.email || "")}</dd>
        <dt>Role</dt><dd>${m ? (m.approved ? (m.is_admin ? "Admin" : "Member") : "Approval baqi") : "—"}</dd>
      </dl>
      <div class="sec">Kya share ho raha hai</div>
      <div class="note">
        • Aap ki <b>${sharedFcs}/${ownFcs}</b> feature classes team ke saath shared hain (Contents → layer ⋯ → "Team ke saath share").<br>
        • Har feature ko alag se bhi Shared/Private kar sakte hain (feature par tap → "Team ke saath sharing").<br>
        • Tracks aur bookmarks: har ek ke menu mein share option.<br>
        • Aap ka <b>sara data</b> (shared ho ya private) aap ki apni sab devices par sync hota hai — same account se sign in karein.<br>
        • Team ka data jo aap ko dikh raha hai: <b>${teamFcs}</b> layers (Contents → "Team data").
      </div>
      <div class="sec">Media (photo / video / audio)</div>
      <label class="field">Meri media upload
        <select id="tmUp"><option value="auto" ${st.syncMedia !== "off" ? "selected" : ""}>Automatic</option><option value="off" ${st.syncMedia === "off" ? "selected" : ""}>Band (sirf features/attributes sync)</option></select></label>
      <label class="field" style="margin-top:8px">Team/doosri devices ki media download
        <select id="tmDl">
          <option value="auto" ${(st.syncMediaDl || "auto") === "auto" ? "selected" : ""}>Photo + audio khud, video tap karne par</option>
          <option value="all" ${st.syncMediaDl === "all" ? "selected" : ""}>Sab khud (video bhi)</option>
          <option value="off" ${st.syncMediaDl === "off" ? "selected" : ""}>Sirf tap karne par</option>
        </select></label>
      <button class="btn" id="tmMedia" style="width:100%;margin-top:8px">Sab team media abhi download karein (desert se pehle)</button>
      ${m?.approved ? `<div class="sec">Members (${sync.members.length})</div><div class="list" id="tmMembers">${membersHtml(isAdmin, user.id)}</div>
      ${isAdmin ? `<div class="muted" style="margin-top:6px">Naya member: invite link bhejein → wo account banaye → yahan "Approve" karein. Approve se pehle wo kuch nahi dekh sakta.</div>` : ""}` : ""}
      <div class="sec">Account</div>
      <div class="grid2">
        <button class="btn" id="tmOut">Sign out</button>
        <button class="btn" id="tmServer">Server settings</button>
      </div>`,
    bind: (el) => {
      const paint = () => {
        const box = $("#tmStatus");
        if (!box) return;
        box.className = `note team-status ${sync.state}`;
        box.innerHTML = `<b>${STATE_TEXT[sync.state] || sync.state}</b>${sync.state === "syncing" && sync.progress ? ` — ${esc(sync.progress)}` : ""}
          ${sync.error ? `<br><span class="err">${esc(sync.error)}</span>` : ""}
          <br>Baqi changes: <b>${sync.pending}</b> • Aakhri sync: ${sync.last ? fmtDate(sync.last) : "abhi nahi"}
          ${sync.state === "pending" ? `<br>Team admin ko bolein ke More → Team sync → Members mein aap ko <b>Approve</b> kare. Tab tak aap ka data phone par mehfooz hai.` : ""}`;
      };
      const off = onSyncState(paint);
      const obs = new MutationObserver(() => { if (!document.body.contains(el) || !$("#tmStatus")) { off(); obs.disconnect(); } });
      obs.observe(document.body, { childList: true, subtree: true });
      paint();
      countPending();
      $("#tmSync").onclick = async () => { await syncNow(); if (sync.state === "idle") toast("Sync mukammal"); openTeam(onBack); };
      $("#tmInvite").onclick = async () => {
        const link = inviteLink();
        const text = `GeoField team mein shamil hon: ${link}\n(Link kholein → account banayein → admin approve karega)`;
        try { if (navigator.share) await navigator.share({ title: "GeoField team", text }); else { await navigator.clipboard.writeText(link); toast("Link copy ho gaya"); } }
        catch (e) { if (e.name !== "AbortError") { try { await navigator.clipboard.writeText(link); toast("Link copy ho gaya"); } catch { /* */ } } }
      };
      $("#tmName").onclick = async () => {
        const { promptDialog } = await import("./util.js");
        const n = await promptDialog("Aap ka naam (team ko dikhega)", m?.name || "");
        if (!n) return;
        try { await cloud.patch("gf_members", `user_id=eq.${user.id}`, { name: n.trim() }); await syncNow(); openTeam(onBack); }
        catch (e) { toast(e.message, true); }
      };
      $("#tmUp").onchange = async (e) => { S.settings.syncMedia = e.target.value; await saveSettings(); };
      $("#tmDl").onchange = async (e) => { S.settings.syncMediaDl = e.target.value; await saveSettings(); };
      $("#tmMedia").onclick = async () => {
        const btn = $("#tmMedia");
        btn.disabled = true;
        const r = await downloadAllTeamMedia((i, n) => (btn.textContent = `Download ${i}/${n}…`));
        btn.disabled = false;
        btn.textContent = "Sab team media abhi download karein (desert se pehle)";
        toast(r.total ? `${r.ok}/${r.total} files download ho gayin` : "Sab media pehle se phone mein hai");
      };
      const bindMembers = () => $$("[data-mem]", el).forEach((b) => (b.onclick = () => memberAction(b.dataset.mem, b.dataset.act, onBack)));
      bindMembers();
      // fresh member list (new sign-ups waiting for approval) every time the panel opens
      syncNow().then(() => {
        const box = $("#tmMembers");
        if (box && document.body.contains(el)) { box.innerHTML = membersHtml(isAdmin, user.id); bindMembers(); }
        else if (!box && sync.member?.approved && !m?.approved && document.body.contains(el)) openTeam(onBack);
      }).catch(() => {});
      $("#tmOut").onclick = async () => {
        const n = await countPending();
        const keep = await confirmDialog("Sign out?", `${n ? `<b>${n} changes abhi server par nahi gaye</b> — wo phone par rahenge aur agli sign in par jayenge.<br>` : ""}Team members ka data is device se hata diya jayega; aap ka apna data phone par rahega.`, "Sign out", true);
        if (!keep) return;
        await dropRemoteData();
        await cloud.signOut();
        location.reload();
      };
      $("#tmServer").onclick = () => openServerSetup(() => openTeam(onBack));
    },
  });
}

function membersHtml(isAdmin, myId) {
  return sync.members.map((x) => `
    <div class="item"><div class="gicon">${x.is_admin ? "★" : x.approved ? "👤" : "⏳"}</div>
      <div class="body"><div class="t">${esc(x.name || x.email)}${x.user_id === myId ? " (aap)" : ""}</div><div class="s">${esc(x.email || "")} • ${x.approved ? (x.is_admin ? "Admin" : "Member") : "Approval baqi"}</div></div>
      ${isAdmin && x.user_id !== myId ? `
        ${x.approved ? "" : `<button class="btn sm primary" data-mem="${esc(x.user_id)}" data-act="approve">Approve</button>`}
        <button class="btn sm" data-mem="${esc(x.user_id)}" data-act="menu">⋯</button>` : ""}
    </div>`).join("");
}
async function memberAction(userId, act, onBack) {
  const x = sync.members.find((m) => m.user_id === userId);
  if (!x) return;
  const { choiceDialog } = await import("./util.js");
  if (act === "menu") {
    act = await choiceDialog(x.name || x.email, [
      ...(x.approved ? [{ label: "Access rok dein (unapprove)", value: "block" }] : [{ label: "Approve", value: "approve" }]),
      { label: x.is_admin ? "Admin hatayein" : "Admin banayein", value: "admin" },
      { label: "Team se nikaal dein", value: "remove" },
    ]);
    if (!act) return;
  }
  try {
    if (act === "approve") await cloud.patch("gf_members", `user_id=eq.${userId}`, { approved: true });
    if (act === "block") await cloud.patch("gf_members", `user_id=eq.${userId}`, { approved: false, is_admin: false });
    if (act === "admin") await cloud.patch("gf_members", `user_id=eq.${userId}`, { is_admin: !x.is_admin, approved: true });
    if (act === "remove") {
      if (!(await confirmDialog("Member nikaal dein?", `${esc(x.name || x.email)} team ka data nahi dekh sakega. Uska apna data server par rahega. Account khud Supabase Dashboard → Authentication se delete hota hai.`, "Nikaal dein", true))) return;
      await cloud.remove("gf_members", `user_id=eq.${userId}`);
    }
    toast("Ho gaya");
  } catch (e) { toast(e.message, true, 5000); }
  await syncNow();
  openTeam(onBack);
}

// ---------------------------------------------------------------- sign in / up
function openAuth(onBack) {
  showSheet({
    title: "Team sync — sign in",
    tall: true,
    onBack,
    html: `
      <div class="note">Sign in ke baad aap ka data aap ki <b>sab devices</b> par sync hoga, aur jo layers/features aap "share" karein wo team ke approved members ko dikhenge. Internet na ho to app pehle ki tarah offline chalti rahegi.</div>
      <div class="tabs" style="margin-top:10px"><button data-m="in" class="on">Sign in</button><button data-m="up">Naya account</button></div>
      <div class="stack">
        <label class="field" id="auNameF" hidden>Naam (team ko dikhega)<input type="text" id="auName" autocomplete="name" /></label>
        <label class="field">Email<input type="email" id="auEmail" autocomplete="username" inputmode="email" /></label>
        <label class="field">Password<input type="password" id="auPass" autocomplete="current-password" minlength="6" /></label>
        <button class="btn primary" id="auGo">Sign in</button>
      </div>
      <div class="muted" style="margin-top:8px">Server: ${esc(cloud.cloudCfg()?.url || "")} <button class="btn sm" id="auServer">Badlein</button></div>`,
    bind: (el) => {
      let mode = "in";
      $$("[data-m]", el).forEach((b) => (b.onclick = () => {
        mode = b.dataset.m;
        $$("[data-m]", el).forEach((x) => x.classList.toggle("on", x === b));
        $("#auNameF").hidden = mode === "in";
        $("#auGo").textContent = mode === "in" ? "Sign in" : "Account banayein";
        $("#auPass").autocomplete = mode === "in" ? "current-password" : "new-password";
      }));
      $("#auServer").onclick = () => openServerSetup(() => openAuth(onBack));
      $("#auGo").onclick = async () => {
        const email = $("#auEmail").value.trim(), pass = $("#auPass").value, name = $("#auName").value.trim();
        if (!email || !pass) return toast("Email aur password likhein", true);
        if (mode === "up" && pass.length < 6) return toast("Password kam az kam 6 characters", true);
        const btn = $("#auGo");
        btn.disabled = true; btn.textContent = "…";
        try {
          if (mode === "up") {
            const r = await cloud.signUp(email, pass, name || email.split("@")[0]);
            if (r.confirmEmail) {
              btn.disabled = false; btn.textContent = "Account banayein";
              return showSheet({ title: "Email confirm karein", onBack: () => openAuth(onBack), html: `<div class="note">Aap ke email par confirmation link bheja gaya hai. Link kholne ke baad yahan <b>Sign in</b> karein.<br><br><small>Admin: Supabase → Authentication → Sign In / Providers → Email → "Confirm email" band kar dein to ye step nahi aayega (approval phir bhi admin hi dega).</small></div>` });
            }
          } else await cloud.signIn(email, pass);
          await afterSignIn();
          openTeam(onBack);
        } catch (e) {
          btn.disabled = false; btn.textContent = mode === "in" ? "Sign in" : "Account banayein";
          const msg = /invalid login credentials/i.test(e.message) ? "Email ya password ghalat" : /already registered|already exists/i.test(e.message) ? "Is email ka account pehle se hai — Sign in karein" : /email not confirmed/i.test(e.message) ? "Pehle email mein aaya confirmation link kholein" : e.message;
          toast(msg, true, 6000);
        }
      };
    },
  });
}
async function afterSignIn() {
  const u = cloud.cloudUser();
  const last = await db.kvGet("cloud.lastUser", null);
  if (last && last !== u.id) toast("Doosra account: pichhle account ka server data is device se hataya ja raha hai", false, 5000);
  await prepareForUser(u.id);
  await startSyncLoop();
  await syncNow({ full: true });
}

// ---------------------------------------------------------------- server setup
function openServerSetup(onBack) {
  const c = cloud.cloudCfg() || {};
  showSheet({
    title: "Team server (Supabase)",
    tall: true,
    onBack,
    html: `
      <div class="note">Team ka data ek free <b>Supabase</b> project mein rehta hai (sirf aap ke control mein). Ek dafa admin ye setup karta hai, phir baqi members ko sirf <b>invite link</b> chahiye.</div>
      <ol class="steps">
        <li><b>supabase.com</b> par free account → <b>New project</b> (region: Middle East / Europe).</li>
        <li>Project → <b>SQL Editor</b> → neeche wala setup SQL paste → <b>Run</b>.</li>
        <li>Project → <b>Settings → API Keys</b>: <b>Project URL</b> aur <b>Publishable key</b> (ya legacy "anon" key) yahan paste karein.</li>
        <li>Pehla account jo banega wo <b>Admin</b> hoga.</li>
      </ol>
      <button class="btn" id="svSql" style="width:100%">Setup SQL copy / share karein</button>
      <div class="stack" style="margin-top:10px">
        <label class="field">Project URL<input type="url" id="svUrl" placeholder="https://xxxx.supabase.co" value="${esc(c.url || "")}" autocapitalize="off" /></label>
        <label class="field">Publishable / anon key<input type="text" id="svKey" placeholder="sb_publishable_… ya eyJ…" value="${esc(c.key || "")}" autocapitalize="off" autocomplete="off" /></label>
        <button class="btn primary" id="svSave">Save aur check karein</button>
      </div>
      <div class="muted" style="margin-top:8px">Secret / service_role key kabhi yahan na dalein. Publishable key public rehne ke liye hoti hai; data ko setup SQL ki row-level security bachati hai.</div>`,
    bind: () => {
      $("#svSql").onclick = async () => {
        const sql = await (await fetch("supabase-setup.sql", { cache: "no-store" })).text();
        const blob = new Blob([sql], { type: "text/plain" });
        try { await navigator.clipboard.writeText(sql); toast("SQL copy ho gaya — SQL Editor mein paste karein"); }
        catch { const { shareOrDownload } = await import("./util.js"); shareOrDownload(blob, "geofield-supabase-setup.sql"); }
      };
      $("#svSave").onclick = async () => {
        const url = $("#svUrl").value, key = $("#svKey").value.trim();
        if (!url || !key) return toast("URL aur key dono chahiye", true);
        if (/service_role|sb_secret_/i.test(key) || keyRole(key) === "service_role") return toast("Ye secret key hai — publishable/anon key dalein", true, 6000);
        const changed = await cloud.setCloudCfg(url, key);
        if (changed) await resetCursors();
        const r = await checkServer();
        if (!r.ok) return toast(r.msg, true, 8000);
        toast("Server theek hai");
        openTeam();
      };
    },
  });
}
function keyRole(k) { try { return JSON.parse(atob(k.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).role; } catch { return null; } }
async function checkServer() {
  const c = cloud.cloudCfg();
  try {
    const r = await fetch(`${c.url}/auth/v1/settings`, { headers: { apikey: c.key }, cache: "no-store" });
    if (r.status === 401 || r.status === 403) return { ok: false, msg: "Key qubool nahi hui — Publishable/anon key dobara copy karein" };
    if (!r.ok) return { ok: false, msg: `Server ne ${r.status} diya — Project URL check karein` };
    return { ok: true };
  } catch (e) { return { ok: false, msg: "Server tak nahi pohanch sake — URL / internet check karein" }; }
}
void onSyncState;
