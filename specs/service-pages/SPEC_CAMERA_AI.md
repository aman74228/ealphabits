# Camera AI page: build spec

**File:** `/camera-ai.html` · Build after the IoT page.
**Read first:** `SPEC_SHARED.md` and `BUILD_SPEC.md` §2.
**References:** `reference/camera-ai/*.png` · brief: `reference/camera-ai/client-brief.docx`

Copy below is verbatim from the brief. Typos are kept and listed under Open items.

---

## S1. Hero (split hero, video variant)

**Left**
- **H1:** What is Camera AI? Get detections alerts in less than 2 seconds.
- **Intro:** Camera AI adds an intelligence layer, through EVIRA, edge-vision intelligence real-time analysis, to all your site cameras. Camera AI analyzes your feeds in real time. Its advanced AI models recognize events in less than 2 seconds and send alerts immediately when issues arise.
- **Button:** Book an explorer call → booking (`cam-hero`)

**Right: EVIRA video**
- `<video autoplay muted loop playsinline>` with poster, rounded frame. A small "LIVE" chip and a detection-box overlay at the corner keep it on-brand.
- **The video is not supplied yet.** Until it is, use the homepage's coded camera-feed visual (detection box drawing in + "Alert sent via WhatsApp") as the placeholder. `TODO(client): EVIRA video (MP4/WebM, ≤8 MB, 1080p)`.
- Pause the video off screen. Reduced motion: show the poster only.

---

## S2. Do you need Camera AI?

- **H2:** How do you know if you need a Camera AI?

**Camera-risk math visual** (client: "make a better image from the reference", `s2-camera-risk-math.png`). Build it coded and animated, not as an image:
- Three blocks: **200 cameras** / on your site → `× 5 risks` → **1,000** / camera-risk pairs → `× 3 shifts` → **3,000** / checks every day
- Behind the blocks, a grid of small camera dots that multiplies as the numbers count up (200 dots → each splits into 5 → ×3), so the reader *sees* the load grow. The last block is orange.
- Numbers `countUp` in sequence when in view. Arrows `drawLine`.
- Mobile: blocks stack vertically with `↓ × 5 risks` connectors.

**Body** (below the visual; bold 200, 1,000 and 3,000 as in the ref): A simple example. If you operate 200 cameras on site and need to monitor each for five specific risks, such as PPE compliance, fire, intrusion, unsafe behavior, and production quality. You are not just watching 200 cameras. You are monitoring 1,000 unique camera-risk combinations. Over three shifts, this multiplies to 3,000 individual checks every day, each with its own conditions and a chance of being missed.

**Pull line** (large, `--fs-h3-lg`, orange rule on the left): This is where manual monitoring usually starts to break.

**Then:**
- **H2:** If this is happening, Camera AI is probably overdue
- **Symptom → meaning rows** (instead of a plain table): two columns with headers **What you are seeing** | **What it usually means**. Each row is a card: symptom left (ink), `→`, meaning right (muted, with an orange marker). Rows reveal one by one.

| What you are seeing | What it usually means |
|---|---|
| Incidents are found in footage the next morning or after someone reports them. | Your cameras are recording, but nothing is watching them in real time. |
| Guards or operators watch dozens of screens across shifts. | Your monitoring needs have outpaced what people can reliably handle. |
| Safety violations like missing PPE are only found during audits. | You rely on periodic audits instead of continuous oversight. |
| Reviewing footage after an event takes hours. | Your video is stored, but not searchable by events or alerts. |
| Night shifts and remote sites have the least monitoring. | Your risk is highest where your attention is lowest. |
| A camera goes dark or is blocked, and it is not noticed for days. | Your system cannot alert you if it is not working. |

Keep it as a real `<table>` in the HTML (good for SEO and screen readers), styled as cards. Mobile: each row stacks (seeing → means).

---

## S3. Benefits (client: "develop a right and engaging shortcode")

- **H2:** What are the benefits of Camera AI?
- **Intro:** Camera AI brings powerful advantages to your operations, from faster incident responses, fewer safety and security events, stronger compliance, to the ability to monitor more cameras and sites. All, without increasing headcounts. For your business, that means:

**Proposed layout: "before vs with Camera AI" benefit cards.** A bento grid: 2 large cards on top, 3 below. Each card has an icon tile, a title, the body, and a tiny coded visual that shows the benefit:
- **Faster response to incidents**: Traditional CCTV systems require reviewing footage after an incident occurs. With Camera AI, instant alerts are sent directly to the right person within seconds. For example, while a flame is still small or a missing glove can be addressed immediately. *Visual: a timer going "Next morning" → "< 2 s".*
- **Proactive incident prevention**: Serious incidents start with small and easily overlooked lapses. A missing hard hat, a blocked exit, or an open gate. Camera AI spots these risks in real time and enables your team to intervene before they turn into injuries, losses, or shutdowns. *Visual: three small lapse chips getting flagged.*
- **Compliance and audit readiness**: Auditors and insurers want evidence, not promises. Camera AI automatically saves every violation as a time-stamped video clip, making your compliance records complete, searchable, and ready for review. You do not need to search for videos manually. *Visual: a stack of time-stamped clip rows.*
- **Cover more cameras and sites**: Expanding to a new site usually requires hiring additional guards or control room staff. With Camera AI, every camera across all sites is monitored simultaneously, allowing you to scale coverage effortlessly without increasing your monitoring workforce. *Visual: camera grid filling in.*
- **Scalable coverage across sites**: Expanding to a new site typically means hiring more guards or operators. With Camera AI, you simply add new cameras to the network and the monitoring will being instantly the way you want. Scaling with Camera AI will never be a bottleneck as your sites grow. *Visual: site pins being added on a line.* (see open item 2)

Motion: cards `reveal`; each mini visual plays once when its card enters view.

---

## S4. Camera AI, by the numbers (refs `s4-numbers-strip.png`, `s4-numbers-grid.png`)

- **H2:** Camera AI, by the numbers
- Dark section (`--ink`). Numbers **as big as the reference** (`--fs-stat`, up to 112px), white with an orange suffix; label below in small uppercase mono-style text. Thin divider lines between cells (grid like `s4-numbers-grid.png`).

| Big | Label |
|---|---|
| **80+** | live deployments |
| **50+** | vision AI algorithms |
| **< 15 minutes** | From box to first detection with EVIRA |
| **< 2 seconds** | On-device detection |
| **NVIDIA** | inception member |

Use the client's numbers only, not the reference's. Count up 80 and 50; "< 15" and "< 2" reveal with a clip-mask; "NVIDIA" fades in. Desktop: 5 across (or 3 + 2 grid). Mobile: 2 columns, NVIDIA full width.

---

## S5. What Camera AI can detect (9 boxes)

- **H2:** What can Camera AI detect?
- **Intro:** Camera AI is built to spot the events that matter most on your site. With the extensive library, our Camera AI offers over 50 detection capabilities, including:
- **9 boxes, 3×3** (client: "make the boxes attractive"). Each box: icon tile, title, bullets, and on hover a mini camera-frame preview with an orange detection box and label sliding in (e.g. "NO HARD HAT 0.94"). Coded, no stock photos.

1. **Safety and PPE compliance**: Missing hard hats, safety vests, gloves, goggles, masks, safety harnesses, or uniform · Other dress code and PPE compliance checks
2. **Fire and hazard detection**: Open flames, smoke, gas cylinders · Unattended hot work · Missing fire extinguishers · Blocked escape routes
3. **Leaks and spills**: Oil, water, and gas leakage · Early detection before incidents requires cleanup or cause shutdowns
4. **Area and perimeter security**: Area intrusion, tripwire and boundary crossing · Unauthorized entry or exit from designated areas · Excessive crowds and people counting
5. **People and behavior monitoring**: Falls, fights, loitering, climbing, and crowd gathering · Sleeping on duty, absence from post, and phone use
6. **Vehicles and site operations**: Automatic number plate recognition (ANPR) · Forklift detection and speeding · Vehicle congestion on site · Fuel-loading safety checks
7. **Road and traffic management**: Accidents, congestion, debris, wrong-way vehicles, abnormal parking · Traffic analytics with the flow, average speed, and queue length
8. **Housekeeping and hygiene**: Bin overflow, exposed garbage, missing items · Messy material stacking, rodent activity · Chef uniform and hat compliance
9. **Identity and access control**: Face capture and face recognition for attendance and access (enabled only where you choose, and with your consent rules)

(Each `·` is a separate bullet.) Mobile: single column, or a 2-up swipe row. On touch devices the preview shows on tap.

---

## S6. Natural CTA (image left, text right)

- Left: image. Reuse the homepage camera visual (`hero-section-camer-ai.png`) with a detection overlay.
- **H2:** Thinking about trying Camera AI?
- Let's discuss your challenges and see if Camera AI is the right fit for your site.
- **Button:** Schedule a meeting → booking (`cam-cta-1`)

---

## S7. How Camera AI works (step explorer, client open to creative ideas)

- **H2:** How does Camera AI work?
- **Intro:** At a high level, Camera AI takes raw video from your cameras and transforms it into actionable events in real time. It continuously analyzes what's happening and alerts your team the moment something important is detected.

**Proposed: the shared step explorer** (same component as Enterprise AI S5 and IoT S6), so the value is felt at every step. Panel layout: **What happens in Camera AI** (left) and **Why it matters** (right, highlighted in an orange-tint box, since that's the reader's benefit). A coded visual per step: camera icons connecting → zones being drawn on a frame → detection box with a confidence score → phone alert with a clip → threshold slider adjusting.

| Step | What happens in Camera AI | Why it matters |
|---|---|---|
| Connect | EVIRA joins your network, finds your IP cameras through RTSP or ONVIF, and verifies every video stream. | Brings all your cameras into one system with no need for replacement or rewiring. |
| Choose | You select which risks each camera should monitor, like PPE compliance, fire, intrusion or number plates, and mark the zones that matter. | Makes sure each camera focuses on the specific risks, not everything. |
| Detect | AI models on the device analyze every frame in real time. It checks for your chosen risks and assigns each event a confidence score. | Turns hours of footage into a short list of real events, in less than 2 seconds. |
| Alert | Relevant team members receive instant alerts with video clips attached. Every event is logged to your central server. | Information reaches the right person while the event is happening, enabling timely action. |
| Improve | Your team reviews alerts, fine-tunes thresholds, and can add new detections or cameras as your needs evolve. | You reduce false alarms and expand coverage as your requirements grow. |

Also keep the full table in the HTML (visually hidden, or as the no-JS fallback) so all text is crawlable.

**Closing line** (below): That workflow is what makes Camera AI so valuable. It transforms hours of unwatched footage into a manageable stream of actionable alerts and gives your teams a consistent and efficient way to focus on what truly matters.

---

## S8. CTA band (dark, horizontal)

"Make every camera you install smarter by partnering with us. Let's explore how Camera AI can enhance your solutions and add value to the sites you serve."
**Button:** Become a partner → booking modal with `data-source="cam-partner"` and the modal title "Become a partner" (see open item 3)

---

## S9. Who uses Camera AI (6 boxes or slider)

- **H2:** Who uses Camera AI?
- **Intro:** Camera AI is trusted by safety, security, operations, IT, compliance, and leadership teams. Anyone responsible for site activities, but unable to be everywhere at once. Once deployed, it quickly becomes an essential tool that everyone on site depends on.
- **Desktop: 6 boxes (3×2); mobile: swipe slider with dots.** Each box: icon tile, team name, body.
  - **Safety and HSE teams**: Use Camera AI to monitor PPE compliance, restricted zones, and unsafe acts across every shift, with automatic video clips saved for each violation. This frees up time to address root causes instead of gathering evidence.
  - **Security teams**: Rely on Camera AI to detect intrusions, boundary crossings, and after-hours entries as they happen. Camera AI eliminates the need to watch dozens of feeds or discover incidents late.
  - **Plant and operations managers**: Gain real-time visibility of the floor, yard, and gates without leaving the office. Issues like forklift speeding, bottlenecks, and missed procedures are flagged instantly as events.
  - **IT and infrastructure teams**: Benefit from rapid deployment and seamless integration, as Camera AI processes everything on your site network and works with existing VMS and NVR systems. It adds intelligence without adding risk.
  - **Compliance and audit teams**: Maintain a complete, time-stamped record of violations and corrective actions, ready to stand up to auditors, insurers, and regulators at any time.
  - **Leadership and site owners**: Get a clear overview across all sites, including event counts, response times, and month-over-month improvements. Camera AI enables data-driven decisions at the highest level.

---

## S10. The future of Camera AI

- **H2:** What is the future of Camera AI?
- **Proposed layout:** 4 numbered "trend" rows on a vertical line that fills on scroll (01–04). Title large, body to the right on desktop; stacked on mobile.
  1. **AI is taking on a larger role**: AI is now handling tasks that once required entire control rooms, like checking PPE, detecting fires, and counting crowds across hundreds of cameras simultaneously. With solid edge hardware and extensive detection libraries, your team gets wider coverage without getting bigger.
  2. **Safety-critical alerts are moving to the edge**: For incidents like fires, intrusions, or PPE violations, every second counts. Organizations are increasingly deploying AI directly on-site, ensuring ultra-fast, private, and reliable detection. Even if internet connectivity drops.
  3. **Auditors and insurers demand proof**: Regulators and insurers now expect continuous, verifiable safety controls, and not just snapshots from inspections. Camera AI delivers time-stamped records of every detection and your team's response, making audits and insurance reviews straightforward.
  4. **Video is becoming searchable and actionable**: Advances in AI and language models are making it possible to search and summarize video with natural language commands. Imagine asking, "Show me every time the east gate was open after 10 PM." Sites that build structured event data with Camera AI will be best positioned to harness these capabilities as they become mainstream. *Visual: a search bar that types the quoted question, and result rows appear.*
- **Closing paragraph** (body-lg): Camera AI is at the center of this evolution. Whether it's reducing response times, proving compliance, or preparing for smarter video search, Camera AI puts your site at the forefront. The organizations that act now, making their cameras actively watch, will be the ones ready to reap the benefits of the future.

---

## S11. CTA band (light, horizontal)

"A big decision deserves a conversation. Book 30 minutes with one of our product specialists to explore how Camera AI can work for you."
**Button:** Book a discovery call → booking (`cam-cta-3`)

---

## S12. FAQs (single accordion + FAQPage JSON-LD)

**H2:** FAQs

1. **How do I know if my site has outgrown manual monitoring?** You have outgrown manual monitoring when your team spends more time watching or reviewing footage than acting. Such as discovering incidents the next morning, leaving cameras unchecked at night, or requiring guards to watch dozens of screens across multiple shifts. If you recognize more than one of these issues, it's likely time to consider automation.
2. **How many cameras justify using Camera AI?** Most sites start exploring Camera AI when they have a few dozen cameras, but camera count isn't the only factor. The real threshold is risk: how costly a missed event would be, how many shifts and locations you cover, and the manpower required to monitor everything. A single high-risk area with 10 cameras may need AI more than a low-risk office with 100 cameras.
3. **Can a DVR, NVR, or VMS replace Camera AI?** No. DVRs, NVRs, and VMS platforms are designed to record, store, and display video, not interpret it. While they may offer basic motion alerts, these often generate false alarms and miss meaningful events. Over time, such workarounds prove insufficient.
4. **Does Camera AI replace my existing CCTV system?** No. Camera AI works alongside your existing cameras and recording systems. Your cameras continue to capture video, and your NVR or VMS stores it. Camera AI reads the same streams, adding detection and alerting capabilities. It's compatible with any RTSP or ONVIF IP camera.
5. **What is the average ROI of Camera AI?** ROI comes from faster incident responses, fewer safety and security events, stronger audit records, and freeing up guard time for proactive response. The exact ROI depends on your site and priorities, but most teams see immediate improvements in response time and audit outcomes.
6. **How long does it take to implement Camera AI?** A pilot deployment on your own cameras takes less than 10 days. Ready-made solutions go live in 1–3 weeks, while - custom builds typically take 2–6 weeks. Hardware setup is quick. EVIRA can deliver its first detection in under 15 minutes. Most of the time is spent selecting detections and refining thresholds for your needs.
7. **How do you connect existing cameras and VMS to Camera AI?** Most sites connect via RTSP or ONVIF streams, a DVR or NVR bridge for older cameras, or direct integration with VMS platforms like Milestone, Hikvision, Dahua, and Genetec. The edge device scans your network, locates cameras, verifies streams, and maps each feed to the desired detections.
8. **What is a confidence score, and why does it matter?** A confidence score indicates how certain the AI is that an event is genuine. For example, a fire at 70% or a missing vest at 82%. You set the threshold: high enough to reduce false alarms, low enough not to miss real events. Fine-tuning these settings is part of every pilot.
9. **How does Camera AI support compliance with PPE, fire safety, and privacy rules?** For PPE and fire safety, Camera AI stores a time-stamped clip of every violation, providing a reliable audit trail. For privacy, all processing remains local by default, and features like face recognition are optional, with consent and data retention rules you control.
10. **Can Camera AI work with language models and AI assistants?** Yes, as a custom solution. E-Alphabits can integrate Camera AI event data with language models and automation tools, enabling plain-language search, summaries, and automated workflows.

Then the shared footer.

---

## Open items (add to CLIENT_REQUESTS.md)
1. **EVIRA video** for the hero.
2. **Benefits 4 and 5 say nearly the same thing** ("Cover more cameras and sites" / "Scalable coverage across sites"). Suggest merging them or replacing one. Both are shown until the client decides.
3. **"Become a partner"** is a partner enquiry, not a sales call. Confirm whether it should use the same booking form or a separate partner form.
4. **Typos kept verbatim, with suggested fixes:**
   - H1: "detections alerts" → "detection alerts"
   - Button: "Book an explorer call" → "Book an exploratory call"?
   - S2 H2: "How do you know if you need a Camera AI?" → "…if you need Camera AI?"
   - S3: "the monitoring will being instantly" → "monitoring begins instantly"
   - S5: "before incidents requires cleanup or cause shutdowns" → "before incidents require cleanup or cause shutdowns"
   - FAQ 6: "while - custom builds" → "while custom builds"
5. **Numbers:** homepage and this page both say **50+** algorithms; the old site said "88+ detections". Confirm 50+ is correct everywhere. Also confirm **80+ live deployments**.
