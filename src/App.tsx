import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { isStrongPassword, isValidEmail, normaliseText } from "./security/validation";
import { requireSupabase, supabaseConfigured } from "./lib/supabase";
import type { UserRole } from "./types/roles";

type Language = "en" | "te" | "hi";
type Profile = { id: string; full_name: string; phone: string | null; ward_no: number | null; role: UserRole };
type Notice = { id: string; title: string; body: string; created_at: string };
type Work = { id: string; title: string; description: string; ward_no: number | null; progress_percent: number };
type Complaint = { id: string; reference_no: string; subject: string; status: string; ward_no: number; created_at: string };
type FeedbackItem = { id: string; category: string; message: string; status: string; created_at: string };
type Ward = { ward_no: number; ward_name: string; member_id: string | null };
type Setup = { president_activated: boolean; setup_complete: boolean; wards_assigned: number };

const copy = {
  en: { top:"ANDHRA PRADESH · 521227", nav:"Village portal", intro:"A connected village, a stronger tomorrow.", lead:"Access village services, follow development work and raise local issues through one secure digital portal.", notices:"Village notices", works:"Development updates", account:"Citizen access", email:"Email address", password:"Password", login:"Sign in", register:"Create resident account", name:"Full name", phone:"Mobile number", ward:"Ward", complaint:"Submit a complaint", subject:"Complaint subject", category:"Category", details:"Describe the issue", evidence:"Photo or video evidence", submit:"Submit complaint", myComplaints:"My complaints", signout:"Sign out", setup:"Portal setup", loading:"Loading portal data…", unavailable:"Portal connection is not configured. The live website remains available while the migration is prepared.", loginRequired:"Please sign in to use resident services.", success:"Your request was submitted.", noItems:"Nothing published yet.", president:"President dashboard", wardMember:"Ward member dashboard", resident:"Resident dashboard", feedback:"Feedback", language:"Language" },
  te: { top:"ఆంధ్రప్రదేశ్ · 521227", nav:"గ్రామ పోర్టల్", intro:"అనుసంధానమైన గ్రామం, బలమైన రేపటి భవిష్యత్తు.", lead:"గ్రామ సేవలను పొందండి, అభివృద్ధి పనులను తెలుసుకోండి, సమస్యలను సురక్షితంగా తెలియజేయండి.", notices:"గ్రామ ప్రకటనలు", works:"అభివృద్ధి సమాచారం", account:"పౌరుల ప్రవేశం", email:"ఈమెయిల్", password:"పాస్‌వర్డ్", login:"లాగిన్", register:"నివాసి ఖాతా సృష్టించండి", name:"పూర్తి పేరు", phone:"మొబైల్ నంబర్", ward:"వార్డు", complaint:"ఫిర్యాదు నమోదు", subject:"ఫిర్యాదు విషయం", category:"వర్గం", details:"సమస్య వివరించండి", evidence:"ఫోటో లేదా వీడియో ఆధారం", submit:"ఫిర్యాదు పంపండి", myComplaints:"నా ఫిర్యాదులు", signout:"లాగ్అవుట్", setup:"పోర్టల్ సెటప్", loading:"పోర్టల్ సమాచారం లోడ్ అవుతోంది…", unavailable:"పోర్టల్ కనెక్షన్ ఇంకా అమర్చలేదు. మార్పులు సిద్ధమయ్యే వరకు ప్రస్తుత వెబ్‌సైట్ అందుబాటులో ఉంటుంది.", loginRequired:"పౌర సేవల కోసం ముందుగా లాగిన్ అవ్వండి.", success:"మీ అభ్యర్థన పంపబడింది.", noItems:"ప్రస్తుతం సమాచారం లేదు.", president:"సర్పంచ్ డాష్‌బోర్డ్", wardMember:"వార్డు సభ్యుల డాష్‌బోర్డ్", resident:"నివాసి డాష్‌బోర్డ్", feedback:"అభిప్రాయం", language:"భాష" },
  hi: { top:"आंध्र प्रदेश · 521227", nav:"ग्राम पोर्टल", intro:"जुड़ा हुआ गाँव, मजबूत कल।", lead:"ग्राम सेवाएँ प्राप्त करें, विकास कार्य देखें और स्थानीय समस्याएँ सुरक्षित रूप से दर्ज करें।", notices:"ग्राम सूचनाएँ", works:"विकास अपडेट", account:"नागरिक प्रवेश", email:"ईमेल", password:"पासवर्ड", login:"साइन इन", register:"निवासी खाता बनाएँ", name:"पूरा नाम", phone:"मोबाइल नंबर", ward:"वार्ड", complaint:"शिकायत दर्ज करें", subject:"शिकायत का विषय", category:"श्रेणी", details:"समस्या का विवरण", evidence:"फोटो या वीडियो प्रमाण", submit:"शिकायत भेजें", myComplaints:"मेरी शिकायतें", signout:"साइन आउट", setup:"पोर्टल सेटअप", loading:"पोर्टल डेटा लोड हो रहा है…", unavailable:"पोर्टल कनेक्शन अभी कॉन्फ़िगर नहीं है। माइग्रेशन तैयार होने तक वर्तमान वेबसाइट उपलब्ध रहेगी।", loginRequired:"निवासी सेवाओं के लिए पहले साइन इन करें।", success:"आपका अनुरोध भेज दिया गया है।", noItems:"अभी कोई प्रकाशित जानकारी नहीं है।", president:"अध्यक्ष डैशबोर्ड", wardMember:"वार्ड सदस्य डैशबोर्ड", resident:"निवासी डैशबोर्ड", feedback:"प्रतिक्रिया", language:"भाषा" },
} as const;

export default function App() {
  const [language, setLanguage] = useState<Language>("en");
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [setup, setSetup] = useState<Setup | null>(null);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [works, setWorks] = useState<Work[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [feedbackItems, setFeedbackItems] = useState<FeedbackItem[]>([]);
  const [wards, setWards] = useState<Ward[]>([]);
  const [inviteToken, setInviteToken] = useState("");
  const [wardInviteInput, setWardInviteInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [mode, setMode] = useState<"login" | "register">("login");
  const t = copy[language];

  useEffect(() => {
    if (!supabaseConfigured) return;
    const client = requireSupabase();
    client.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = client.auth.onAuthStateChange((_event, next) => setSession(next));
    client.rpc("village_setup_status").then(({ data }) => setSetup(data as Setup | null));
    client.from("public_notices").select("id,title,body,created_at").eq("is_published", true).order("created_at", { ascending:false }).then(({ data }) => setNotices((data ?? []) as Notice[]));
    client.from("development_works").select("id,title,description,ward_no,progress_percent").eq("is_public", true).order("created_at", { ascending:false }).then(({ data }) => setWorks((data ?? []) as Work[]));
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session || !supabaseConfigured) { setProfile(null); setComplaints([]); return; }
    const client = requireSupabase();
    client.from("profiles").select("id,full_name,phone,ward_no,role").eq("id", session.user.id).maybeSingle()
      .then(({ data }) => setProfile(data as Profile | null));
  }, [session]);

  useEffect(() => {
    if (!session || !profile || !supabaseConfigured) return;
    const client = requireSupabase();
    let query = client.from("complaints").select("id,reference_no,subject,status,ward_no,created_at").order("created_at", { ascending:false }).limit(100);
    if (profile.role === "resident") query = query.eq("resident_id", profile.id);
    else if (profile.role === "ward_member") query = query.eq("ward_no", profile.ward_no ?? -1);
    query.then(({ data }) => setComplaints((data ?? []) as Complaint[]));
    if (profile.role === "president") {
      client.from("feedback").select("id,category,message,status,created_at").order("created_at", { ascending:false })
        .then(({ data }) => setFeedbackItems((data ?? []) as FeedbackItem[]));
      client.from("wards").select("ward_no,ward_name,member_id").order("ward_no")
        .then(({ data }) => setWards((data ?? []) as Ward[]));
    } else {
      setFeedbackItems([]);
      setWards([]);
    }
  }, [session, profile]);

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      const client = requireSupabase();
      const form = new FormData(event.currentTarget);
      const email = String(form.get("email") ?? "").trim();
      const password = String(form.get("password") ?? "");
      if (!isValidEmail(email)) throw new Error("Enter a valid email address.");
      if (mode === "register") {
        if (!setup?.setup_complete) throw new Error("Resident registration opens after the President completes village setup.");
        if (!isStrongPassword(password)) throw new Error("Use at least 12 characters with uppercase, lowercase and a number.");
        const fullName = normaliseText(String(form.get("full_name") ?? ""), 100);
        const phone = normaliseText(String(form.get("phone") ?? ""), 15);
        const wardNo = Number(form.get("ward_no"));
        if (!fullName || !/^[6-9]\d{9}$/.test(phone) || !Number.isInteger(wardNo) || wardNo < 1 || wardNo > 8) throw new Error("Enter your name, a valid 10-digit mobile number and Ward 1–8.");
        const { error } = await client.auth.signUp({ email, password, options: { data: { full_name:fullName, phone, ward_no:wardNo } } });
        if (error) throw error;
        setMessage("Account request created. Complete email verification if prompted, then sign in.");
      } else {
        const { error } = await client.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to complete request."); }
    finally { setBusy(false); }
  }

  async function handleComplaint(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!profile || profile.role !== "resident") return;
    setBusy(true); setMessage("");
    try {
      const client = requireSupabase(); const formElement = event.currentTarget; const form = new FormData(formElement);
      const subject = normaliseText(String(form.get("subject") ?? ""), 120);
      const description = normaliseText(String(form.get("description") ?? ""), 2000);
      const category = normaliseText(String(form.get("category") ?? ""), 60);
      const file = form.get("evidence");
      if (!subject || description.length < 10 || !category) throw new Error("Complete all complaint fields. Description must be at least 10 characters.");
      const wardNo = profile.ward_no;
      if (!wardNo) throw new Error("Your profile does not have a ward assigned. Contact the village office.");
      const { data, error } = await client.from("complaints").insert({ resident_id:profile.id, ward_no:wardNo, subject, category, description }).select("id,reference_no,subject,status,ward_no,created_at").single();
      if (error) throw error;
      if (file instanceof File && file.size > 0) {
        if (file.size > 25 * 1024 * 1024) throw new Error("Evidence file must be 25 MB or smaller. Your complaint was saved; contact the ward office to attach the file.");
        const allowed = ["image/jpeg","image/png","image/webp","video/mp4","video/webm","video/quicktime"];
        if (!allowed.includes(file.type)) throw new Error("Use JPG, PNG, WEBP, MP4, WEBM or MOV evidence.");
        const ext = file.name.split(".").pop()?.toLowerCase() || "bin";
        const path = `${profile.id}/${data.id}/${crypto.randomUUID()}.${ext}`;
        const { error: uploadError } = await client.storage.from("complaint-evidence").upload(path, file, { contentType:file.type, upsert:false });
        if (uploadError) throw new Error(`Complaint saved as ${data.reference_no}, but evidence upload failed: ${uploadError.message}`);
        const column = file.type.startsWith("video/") ? "video_path" : "photo_path";
        const { error: updateError } = await client.from("complaints").update({ [column]:path }).eq("id",data.id);
        if (updateError) throw new Error(`Complaint saved as ${data.reference_no}, but evidence linking failed.`);
      }
      setComplaints((current) => [data as Complaint, ...current]);
      formElement.reset(); setMessage(`${t.success} Reference: ${data.reference_no}`);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to submit complaint."); }
    finally { setBusy(false); }
  }

  async function submitFeedback(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!profile || profile.role !== "resident") return;
    const formElement = event.currentTarget;
    setBusy(true); setMessage("");
    try {
      const form = new FormData(formElement);
      const category = normaliseText(String(form.get("feedback_category") ?? ""), 60);
      const messageText = normaliseText(String(form.get("feedback_message") ?? ""), 4000);
      if (!category || messageText.length < 5) throw new Error("Choose a category and enter at least five characters.");
      const { error } = await requireSupabase().from("feedback").insert({ resident_id:profile.id, category, message:messageText });
      if (error) throw error;
      formElement.reset();
      setMessage("Feedback sent to the President.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to send feedback."); }
    finally { setBusy(false); }
  }

  async function updateComplaintStatus(id: string, status: "in_progress" | "resolved" | "rejected") {
    if (!profile || !["president","ward_member"].includes(profile.role)) return;
    setBusy(true); setMessage("");
    try {
      const client = requireSupabase();
      const { error } = await client.from("complaints").update({ status, updated_at:new Date().toISOString() }).eq("id",id);
      if (error) throw error;
      const note = status === "in_progress" ? "Complaint marked as in progress." : status === "resolved" ? "Complaint marked as resolved." : "Complaint marked as rejected.";
      const { error: noteError } = await client.from("complaint_updates").insert({ complaint_id:id, author_id:profile.id, note });
      if (noteError) throw noteError;
      setComplaints(items => items.map(item => item.id === id ? {...item,status} : item));
      setMessage("Complaint status updated.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to update complaint."); }
    finally { setBusy(false); }
  }

  async function createWardInvite(wardNo: number) {
    setBusy(true); setInviteToken(""); setMessage("");
    try {
      const { data, error } = await requireSupabase().rpc("create_ward_invite", { p_ward:wardNo });
      if (error) throw error;
      if (!data) throw new Error("This ward already has a member or the invite could not be created.");
      setInviteToken(String(data));
    } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to create ward invitation."); }
    finally { setBusy(false); }
  }

  async function redeemWardInvite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile || profile.role !== "resident") return;
    const token = wardInviteInput.trim();
    if (token.length < 32) { setMessage("Enter the complete one-time invitation token."); return; }
    setBusy(true); setMessage("");
    try {
      const { data, error } = await requireSupabase().rpc("redeem_ward_invite", { p_token:token });
      if (error) throw error;
      if (data !== true) throw new Error("Invitation is invalid, expired, already used, or the ward is already assigned.");
      setWardInviteInput("");
      setMessage("Ward Member access activated. Please sign out and sign in again to refresh your role.");
      const { data: refreshed } = await requireSupabase().from("profiles").select("id,full_name,phone,ward_no,role").eq("id",profile.id).maybeSingle();
      if (refreshed) setProfile(refreshed as Profile);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to redeem ward invitation."); }
    finally { setBusy(false); }
  }

  async function updateFeedbackStatus(id: string, status: "reviewed" | "closed") {
    setBusy(true);
    try {
      const { error } = await requireSupabase().from("feedback").update({status,updated_at:new Date().toISOString()}).eq("id",id);
      if (error) throw error;
      setFeedbackItems(items=>items.map(item=>item.id===id?{...item,status}:item));
    } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to update feedback."); }
    finally { setBusy(false); }
  }


  async function publishNotice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile || profile.role !== "president") return;
    const formElement = event.currentTarget;
    setBusy(true); setMessage("");
    try {
      const form = new FormData(formElement);
      const title = normaliseText(String(form.get("notice_title") ?? ""), 140);
      const body = normaliseText(String(form.get("notice_body") ?? ""), 4000);
      if (!title || body.length < 5) throw new Error("Enter a title and notice details.");
      const { error } = await requireSupabase().from("public_notices").insert({ title, body, is_published: form.get("publish_now") === "on", created_by: profile.id });
      if (error) throw error;
      formElement.reset();
      const { data } = await requireSupabase().from("public_notices").select("id,title,body,created_at").eq("is_published", true).order("created_at", { ascending:false });
      setNotices((data ?? []) as Notice[]);
      setMessage("Notice saved successfully.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to save notice."); }
    finally { setBusy(false); }
  }

  async function publishDevelopment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile || !["president","ward_member"].includes(profile.role)) return;
    const formElement = event.currentTarget;
    setBusy(true); setMessage("");
    try {
      const form = new FormData(formElement);
      const title = normaliseText(String(form.get("work_title") ?? ""), 140);
      const description = normaliseText(String(form.get("work_description") ?? ""), 3000);
      const progress = Number(form.get("progress_percent"));
      const wardNo = profile.role === "ward_member" ? profile.ward_no : (form.get("work_ward") ? Number(form.get("work_ward")) : null);
      if (!title || description.length < 5 || !Number.isInteger(progress) || progress < 0 || progress > 100) throw new Error("Enter a title, details and progress from 0 to 100.");
      if (profile.role === "ward_member" && !wardNo) throw new Error("Your account has no assigned ward.");
      const { error } = await requireSupabase().from("development_works").insert({ title, description, progress_percent:progress, ward_no:wardNo, is_public:form.get("work_public") === "on", created_by:profile.id });
      if (error) throw error;
      formElement.reset();
      const { data } = await requireSupabase().from("development_works").select("id,title,description,ward_no,progress_percent").eq("is_public", true).order("created_at", { ascending:false });
      setWorks((data ?? []) as Work[]);
      setMessage("Development update saved successfully.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to save development update."); }
    finally { setBusy(false); }
  }

  async function signOut() { await requireSupabase().auth.signOut(); setProfile(null); setSession(null); }

  return <div className="portal">
    <div className="topline"><span>{t.top}</span><span>JEELLAKUNTA SMART VILLAGE</span></div>
    <header className="header"><a className="wordmark" href="/"><span className="seal">J</span><span><b>JEELLAKUNTA</b><small>SMART VILLAGE</small></span></a><nav><a href="#notices">{t.notices}</a><a href="#development">{t.works}</a><a href="#account">{t.account}</a></nav><select aria-label={t.language} value={language} onChange={e=>setLanguage(e.target.value as Language)}><option value="en">English</option><option value="te">తెలుగు</option><option value="hi">हिन्दी</option></select></header>
    <main>
      <section className="hero"><div className="eyebrow">DIGITAL VILLAGE SERVICES</div><h1>{t.intro}</h1><p>{t.lead}</p><div className="hero-actions"><a className="button gold" href="#account">{t.account}</a><a className="button outline" href="#notices">{t.notices}</a></div><div className="hero-meta"><span>ANDHRA PRADESH</span><span>·</span><span>521227</span><span>·</span><span>8 WARDS</span></div></section>
      <section className="stats"><div><strong>08</strong><span>Wards</span></div><div><strong>{notices.length.toString().padStart(2,"0")}</strong><span>{t.notices}</span></div><div><strong>{works.length.toString().padStart(2,"0")}</strong><span>{t.works}</span></div></section>
      <section id="notices" className="section"><div className="eyebrow">PUBLIC INFORMATION</div><h2>{t.notices}</h2><div className="cards">{notices.length ? notices.map(n=><article className="card" key={n.id}><small>{new Date(n.created_at).toLocaleDateString()}</small><h3>{n.title}</h3><p>{n.body}</p></article>) : <p className="muted">{t.noItems}</p>}</div></section>
      <section id="development" className="section soft"><div className="eyebrow">VILLAGE PROGRESS</div><h2>{t.works}</h2><div className="cards">{works.length ? works.map(w=><article className="card" key={w.id}><small>{w.ward_no ? `Ward ${w.ward_no}` : "Village-wide"}</small><h3>{w.title}</h3><p>{w.description}</p><div className="progress"><span style={{width:`${Math.max(0,Math.min(100,w.progress_percent))}%`}} /></div><small>{w.progress_percent}% complete</small></article>) : <p className="muted">{t.noItems}</p>}</div></section>
      <section id="account" className="section account"><div><div className="eyebrow">SECURE CITIZEN SERVICES</div><h2>{profile ? profile.role === "president" ? t.president : profile.role === "ward_member" ? t.wardMember : t.resident : t.account}</h2><p className="muted">{setup ? `${setup.wards_assigned}/8 wards assigned · ${setup.setup_complete ? "Village setup complete" : "Village setup pending"}` : t.loading}</p>
        {session && profile ? <div className="dashboard"><div className="welcome"><b>{profile.full_name}</b><span>{profile.role.replace("_"," ")}{profile.ward_no ? ` · Ward ${profile.ward_no}` : ""}</span></div>{profile.role==="resident" && <form onSubmit={handleComplaint} className="form"><h3>{t.complaint}</h3><label>{t.subject}<input name="subject" maxLength={120} required /></label><label>{t.category}<select name="category" required><option value="">Select category</option>{["Roads","Water supply","Drainage","Street lights","Sanitation","Electricity","Other"].map(x=><option key={x}>{x}</option>)}</select></label><label>{t.details}<textarea name="description" minLength={10} maxLength={2000} required /></label><label>{t.evidence}<input name="evidence" type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime" /></label><button disabled={busy}>{busy ? t.loading : t.submit}</button></form>}<h3>{t.myComplaints}</h3><div className="table">{complaints.map(c=><div className="table-row" key={c.id}><b>{c.reference_no}</b><span>{c.subject}</span><span className="status">{c.status}</span>{profile.role!=="resident" && <span className="row-actions"><button disabled={busy} onClick={()=>updateComplaintStatus(c.id,"in_progress")}>In progress</button><button disabled={busy} onClick={()=>updateComplaintStatus(c.id,"resolved")}>Resolve</button><button disabled={busy} onClick={()=>updateComplaintStatus(c.id,"rejected")}>Reject</button></span>}</div>)}{!complaints.length && <p className="muted">{t.noItems}</p>}</div>
        {profile.role==="resident" && <form onSubmit={redeemWardInvite} className="form"><h3>Ward Member invitation</h3><label>One-time invitation token<input value={wardInviteInput} onChange={event=>setWardInviteInput(event.target.value)} minLength={32} maxLength={128} autoComplete="off" /></label><button disabled={busy || wardInviteInput.trim().length<32}>Redeem invitation</button><small className="muted">Only use a token privately issued by the President. A resident account will become a Ward Member account if the invitation is valid.</small></form>}
        {profile.role==="resident" && <form onSubmit={submitFeedback} className="form"><h3>{t.feedback}</h3><label>Category<select name="feedback_category" required><option value="">Select category</option><option>Suggestion</option><option>Appreciation</option><option>Village service</option><option>Other</option></select></label><label>Message<textarea name="feedback_message" minLength={5} maxLength={4000} required /></label><button disabled={busy}>Send feedback to President</button></form>}
        {(profile.role==="president" || profile.role==="ward_member") && <form onSubmit={publishDevelopment} className="form"><h3>Publish development update</h3><label>Project title<input name="work_title" maxLength={140} required /></label><label>Description<textarea name="work_description" minLength={5} maxLength={3000} required /></label><label>Progress (%)<input name="progress_percent" type="number" min={0} max={100} defaultValue={0} required /></label>{profile.role==="president" && <label>Ward (optional)<select name="work_ward"><option value="">Village-wide</option>{Array.from({length:8},(_,i)=><option key={i+1} value={i+1}>Ward {i+1}</option>)}</select></label>}<label className="check"><input name="work_public" type="checkbox" defaultChecked /> Publish publicly</label><button disabled={busy}>Save development update</button></form>}{profile.role==="president" && <form onSubmit={publishNotice} className="form"><h3>Publish village notice</h3><label>Notice title<input name="notice_title" maxLength={140} required /></label><label>Notice details<textarea name="notice_body" minLength={5} maxLength={4000} required /></label><label className="check"><input name="publish_now" type="checkbox" defaultChecked /> Publish immediately</label><button disabled={busy}>Save notice</button></form>}{profile.role==="president" && <><h3>Ward administration</h3><div className="table">{wards.map(w=><div className="table-row" key={w.ward_no}><b>{w.ward_name}</b><span>{w.member_id?"Member assigned":"Vacant"}</span>{!w.member_id && <button disabled={busy} onClick={()=>createWardInvite(w.ward_no)}>Create invite</button>}</div>)}</div>{inviteToken && <div className="invite"><b>One-time ward invitation token</b><code>{inviteToken}</code><button onClick={()=>navigator.clipboard?.writeText(inviteToken)}>Copy token</button><small>Share privately with the selected Ward Member. Do not publish this token.</small></div>}<h3>Citizen feedback</h3><div className="table">{feedbackItems.map(item=><div className="table-row" key={item.id}><b>{item.category}</b><span>{item.message}</span><span>{item.status}</span>{item.status==="new" && <button disabled={busy} onClick={()=>updateFeedbackStatus(item.id,"reviewed")}>Mark reviewed</button>}{item.status!=="closed" && <button disabled={busy} onClick={()=>updateFeedbackStatus(item.id,"closed")}>Close</button>}</div>)}{!feedbackItems.length && <p className="muted">{t.noItems}</p>}</div></>}
        <button className="secondary" onClick={signOut}>{t.signout}</button></div> : <><div className="tabs"><button className={mode==="login"?"active":""} onClick={()=>setMode("login")}>{t.login}</button><button className={mode==="register"?"active":""} onClick={()=>setMode("register")}>{t.register}</button></div><form onSubmit={handleAuth} className="form"><label>{t.email}<input type="email" name="email" autoComplete="email" required /></label><label>{t.password}<input type="password" name="password" autoComplete={mode==="login"?"current-password":"new-password"} required /></label>{mode==="register" && <><label>{t.name}<input name="full_name" maxLength={100} required /></label><label>{t.phone}<input name="phone" inputMode="numeric" maxLength={10} required /></label><label>{t.ward}<select name="ward_no" required><option value="">Select ward</option>{Array.from({length:8},(_,i)=><option key={i+1} value={i+1}>Ward {i+1}</option>)}</select></label></>}<button disabled={busy || !supabaseConfigured}>{busy?t.loading:mode==="login"?t.login:t.register}</button></form>{!setup?.setup_complete && <p className="hint">Resident registration is disabled until the President completes village setup.</p>}</>}
        {message && <p role="status" className="message">{message}</p>}{!supabaseConfigured && <p className="hint">{t.unavailable}</p>}
      </div></section>
    </main>
    <footer><div className="wordmark"><span className="seal">J</span><span><b>JEELLAKUNTA</b><small>SMART VILLAGE · ANDHRA PRADESH 521227</small></span></div><small>Digital public services for a stronger village.</small></footer>
  </div>;
}
