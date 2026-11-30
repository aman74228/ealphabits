# IoT services page: build spec

**File:** `/iot-services.html` · Build after the Enterprise AI page.
**Read first:** `SPEC_SHARED.md` and `BUILD_SPEC.md` §2.
**References:** `reference/iot/*.png` (layout only; the references are navy/blue, restyle in brand colours) · brief: `reference/iot/client-brief.docx`

Copy below is verbatim from the brief.

---

## S1. Hero (split hero)

**Left**
- **H1:** From idea to full-stack IoT development. One engineering team.
- **Intro:** We help businesses design and build IoT solutions that connect physical devices with digital experiences. Our end-to-end expertise across hardware, firmware, enclosure engineering, mobile, and cloud makes E-Alphabits one of the best IoT solution providers for businesses bringing connected products to market.
- **Button:** Discuss your project → booking (`iot-hero`)

**Right: orbit diagram** (ref `s1-hero-orbit.png`, coded SVG, on an `--ink` rounded panel with a faint grid)
- Centre: rounded square with a chip icon (inner square + 4 pins).
- Concentric rings: outer solid, middle **dashed**, inner solid. Small dots sit on the rings.
- 4 label boxes in the corners (sentence case, as the client asked):
  - **01 · Device**, Sensor input
  - **02 · Cloud**, Data processing
  - **03 · Firmware**, Device control
  - **04 · Mobile**, User experience
- Colours: rings `rgba(255,255,255,0.12)`, dots and labels' numbers `--orange`, box borders `rgba(255,255,255,0.15)`.

**Motion** (the client's spec):
1. **All dots move**: each dot orbits along its ring at a different speed and direction (`orbit`).
2. **The middle dashed circle rotates** slowly (one turn per ~30s).
3. **The centre square + the 4 label boxes float up and down together as one frame** (±6px, ~5s, `float`).
4. Extra (optional, subtle): a dot occasionally travels from a label box to the centre chip along a faint line, and the chip's inner square glows when it arrives, showing data flowing in.
5. Reduced motion: everything static.

---

## S2. Challenges we solve (ref `s2-challenge-cards.png`)

Dark section (`--ink`), as in the reference.
- **H2:** Challenges we solve with our IoT solutions
- **Intro:** Building an IoT product takes more than connecting a device. The real challenge is making all the parts work together, reliably. Here's how we help.
- **2×2 cards.** Each card: H3 title + large faint icon top right; inner panel split into **The challenge:** (muted text) → `»` → **What we do:** (white text).

| H3 | The challenge: | What we do: |
|---|---|---|
| 1. Starting with an idea | You have an idea, but need a clear path to turn it into a connected product. | We define the engineering requirements with you and map out a plan to development. |
| 2. Moving from prototype to production | Your prototype works, but is not ready for real-world production. | We refine the design for reliability, performance, power efficiency, and manufacturability. |
| 3. Making data useful | Your devices collect data, but you need help to use it effectively. | We use IoT cloud solutions to transform device data into insights you need. |
| 4. Bringing hardware and software together | Your hardware and software work separately instead of as one system. | We bring hardware, firmware, and software together as one reliable IoT solution. |

Motion: on reveal, "The challenge" fades in first, the `»` slides across, then "What we do" fades in (reads as problem → answer). Mobile: stacked cards; the inner panel stacks vertically with `↓` instead of `»`.

---

## S3. CTA band (light)

"This is where the right IoT engineering team makes a difference. Let's build your next connected product together."
**Button:** Talk to an IoT engineer → booking (`iot-cta-1`)

---

## S4. What we build (vertical tab panel, ref `s4-capability-tabs.png`)

- **H2:** What we build: End-to-End IoT solutions for businesses like yours
- **Intro:** From circuit schematics to smooth digital experiences, we engineer every part of your IoT product. Explore our capabilities that bring your idea of connected product to life.
- **Left:** 4 numbered tabs (01 Hardware engineering, 02 Software and firmware engineering, 03 Enclosure engineering, 04 Experience engineering).
- **Right panel** (client's instruction): small "01", then the H3 statement **large**, then "What we do:" and the bullets.

**01. Hardware engineering** · H3: We design the electronics that power your connected product.
What we do:
- Design custom PCBs to meet your product's requirements.
- Select and integrate sensors to capture the data your product needs.
- Select processors that match your product's needs.
- Optimize power consumption to extend battery life.
- Turn circuit concepts into working prototypes.
- Prepare PCB designs for reliable manufacturing.
- Validate hardware performance and reliability.

**02. Software and firmware engineering** · H3: We build the software and firmware that make your hardware work intelligently.
What we do:
- Create embedded software to control device operations.
- Write efficient firmware in C, C++, and Rust.
- Use real-time operating systems (RTOS) to manage device tasks.
- Combine sensor readings for more accurate insights.
- Connect devices through reliable communication protocols.
- Implement IoT security solutions with secure boot and protected firmware.
- Deploy over-the-air (OTA) firmware updates.
- Bring AI capabilities directly to your devices.

**03. Enclosure engineering** · H3: We turn electronic designs into durable enclosures ready for real-world use.
What we do:
- Develop 3D models to refine form, fit, and function.
- Design custom enclosures to protect your electronics.
- Design for effective heat management and airflow.
- Select materials suited to your product's environment.
- Design enclosures to meet the appropriate ingress protection (IP) rating.
- Turn design concepts into physical prototypes.
- Test durability against impact and vibration.
- Prepare enclosure designs for tooling and manufacturing.

**04. Experience engineering** · H3: We create the apps and leverage the cloud capabilities to make your products easy to use and manage.
What we do:
- Create mobile apps for seamless device control.
- Build web dashboards to manage devices and understand their data.
- Connect devices to cloud platforms for remote access.
- Integrate services across AWS IoT and Microsoft Azure IoT.
- Track device status and activity in real time.
- Transform device data into actionable insights.
- Build scalable cloud infrastructure to support connected products.
- Integrate your products with third-party platforms and APIs.

Desktop: the left list is sticky. Active tab: orange number circle + white card. Panel swap uses `panelSwap`; the big number fades in large and faint behind the H3 (as in the ref).
Mobile: becomes an accordion (tab title → panel), first one open.

> The brief has a stray paragraph at the end of this section ("Connected devices often interact with sensitive systems…"). It's the intro of S5, duplicated, so it is **not** repeated here. See open item 2.

---

## S5. IoT security solutions (refs `s5a-security-devices.png` then `s5b-what-we-engineer.png`)

**Part A: dark panel (`--ink`)**
- **H2:** IoT security solutions for connected devices and secure access
- **Intro:** Connected devices often interact with sensitive systems and information. Ordinary access controls may not be enough. Businesses need reliable ways to verify identities, protect digital credentials, and ensure that access is granted securely.
- **Two product cards** (image on white/cream, caption below):
  - **Biometric key fob**: Device-based identity verification
  - **USB PKI token**: Hardware-backed digital security
- Images: **Ratna is supplying both**. Placeholder until then: the fob from the homepage assets; for the token, a coded neutral silhouette. Mark both `TODO(client): image from Ratna`. **Never use the reference photos**: they show other brands' products.
- Motion: cards rise in; on hover the fob image gets the homepage's orange ring pulse around the sensor.

**Part B: light panel directly below**
- **Body:** E-Alphabits brings hardware and embedded engineering expertise to the development of specialized security devices. From electronics and embedded firmware to mechanical design, we create solutions that meet your application's security and integration requirements.
- **H3:** What we engineer
- **3 numbered icon rows:**
  - **Custom security devices**: We develop key fobs and USB tokens around your authentication needs, connectivity requirements, and the applications you use.
  - **Embedded security engineering**: Our engineers build device-level features for secure authentication, protected cryptographic operations, and dependable firmware.
  - **System integration**: We design security devices to work with your applications, access-control systems, and PKI environment.

---

## S6. How we develop and deliver (step explorer, ref `s6-process-stepper.png`)

Dark section.
- **H2:** How we develop and deliver industrial IoT solutions
- **Intro:** Every IoT project is different. Some begin with an idea. Others start with a prototype or a product ready for improvement. Select each stage to see how we move your project forward.
- **Horizontal stepper**: 5 stages on a line; the active stage has a glowing orange dot and an orange line segment. Under each: title + short label. The panel below shows the description.

| # | Title | Label | Panel text |
|---|---|---|---|
| 01 | Understand | Requirements and challenges | We learn what your product needs to do, where it will be used, and which challenges it needs to solve. |
| 02 | Design | Architecture and planning | Our engineers define the hardware, firmware, connectivity, and software architecture needed to bring your product together. |
| 03 | Develop | Build and integrate | We develop and integrate hardware, software, and cloud components to deliver IoT solutions for business needs. |
| 04 | Validate | Test and improve | We test your product against its requirements, identify issues, and refine its performance and reliability. |
| 05 | Scale | Prepare for deployment | We prepare the design for manufacturing and support your next steps toward deployment. |

Use the **same step-explorer component as Enterprise AI S5** (autoplay once in view, then manual), in its dark variant. Mobile: vertical stepper.

---

## S7. CTA band (stacked, dark)

- Big: **Have an IoT idea or an engineering challenge?**
- Normal: Whether you're starting with a concept or looking to improve an existing product, our team can help identify the right IoT solutions and services for your needs.
- **Button** (right on desktop, below on mobile): Talk to our engineers → booking (`iot-cta-2`)

---

## S8. Why choose E-Alphabits (client: "no shortcode, come up with a better way")

- **H2:** Why choose E-Alphabits as your IoT solution provider?
- **Body:** IoT products bring together electronics, embedded software, enclosure design, apps, and cloud infrastructure. When these disciplines are handled by separate teams, communication gaps and integration issues can lead to delays. At E-Alphabits, our engineers work together across the end-to-end product.

**Proposed layout:** a "one team, all layers" visual: the 4 reasons as cards around (desktop: left 2, right 2) a central coded stack showing the product layers (Hardware → Firmware → Enclosure → App → Cloud) as stacked slabs. On scroll the slabs slide together into one block, showing "designed to work together". This ties back to the hero orbit and the page's message.
- **In-house engineering**: We keep core engineering in-house. Our team works across the layers of your product, from hardware and firmware to apps and cloud.
- **Designed to work together**: We make engineering decisions with the complete product in mind, helping the different parts work as one system.
- **Built for real-world use**: We account for reliability, power consumption, security, connectivity, and operating conditions throughout development.
- **Direct access to engineers**: You work directly with the engineers addressing your product's challenges.

Mobile: stack visual on top (static, already assembled), 4 icon cards below.

---

## S9. FAQs (single accordion + FAQPage JSON-LD)

**H2:** Have questions about our IoT solutions and services?

1. **What types of IoT products can E-Alphabits develop?** We develop custom IoT solutions and connected systems, combining hardware, embedded software, firmware, enclosure engineering, mobile apps, and cloud platforms. Whether you need a single device or a complete connected solution, we tailor the engineering approach to your product and requirements.
2. **Can you help us develop an IoT product from scratch?** Absolutely. We can support your project from concept and technical planning through hardware, firmware, enclosure design, connectivity, and software development. Essentially, we help you bring the essential components together in a functional IoT product.
3. **We already have a prototype. Can you help improve it?** Definitely. We can assess your prototype, identify opportunities to improve it, and address challenges such as hardware or firmware issues, power consumption, connectivity, enclosure design, and software integration.
4. **Do you develop both hardware and software?** We do. Our capabilities span electronic hardware, embedded software, firmware, enclosure engineering, mobile apps, and cloud development. Bringing these disciplines together helps us develop your product as an integrated system. This allows us to deliver internet of things solutions that consider every part of the product.
5. **Can you develop firmware for existing hardware?** Yes. We can develop new firmware or enhance what you already have, whether you have a hardware design or a working device. This can include device control, sensor integration, communication protocols, and other embedded requirements.
6. **Can you build a mobile app and cloud platform for our IoT device?** Certainly. We develop mobile apps, web dashboards, and leverage cloud capabilities that connect devices with users and business systems. Depending on your needs, these can support remote device management, real-time monitoring, data access, and analytics.
7. **Do you support prototype development and manufacturing readiness?** Yes. We support PCB design, prototype development, hardware testing, and manufacturing preparation. When appropriate for the project, we can also support development through the EVT, DVT, and PVT stages.
8. **What if we don't know which technologies or components to use?** That's fine. You don't need a complete technical specification to get started. Share your idea and what you want the product to achieve. Our engineers can help identify suitable components, technologies, and an approach aligned with your requirements.
9. **How do you approach IoT security?** Security is a critical part of developing connected products. Our IoT security solutions can strengthen device security with measures such as secure boot and firmware protection. Based on your product's architecture and requirements, we can also consider security across device communications, applications, and cloud integrations to help address your IoT security needs.

Then the shared footer.

---

## Open items (add to CLIENT_REQUESTS.md)
1. Key fob and USB PKI token images: from Ratna.
2. The paragraph at the end of Section 4 duplicates the Section 5 intro. It's treated as a paste error and shown once (in S5). Confirm.
3. S8 layout is our proposal (the client asked for one). Confirm on review.
4. Reference images include copy not in the brief ("Security engineered into the device, not added as an afterthought.", "Engineering security into every device", "Your outcome: …"). Left out. Confirm.
