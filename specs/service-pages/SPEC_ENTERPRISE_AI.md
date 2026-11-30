# Enterprise AI automation page: build spec

**File:** `/enterprise-ai-automation.html` · **Client review: 1 Dec, 3:00 PM IST**
**Read first:** `SPEC_SHARED.md` (tokens, components, icons, motion) and `BUILD_SPEC.md` §2.
**References:** `reference/enterprise-ai/*.png` (layout only; restyle in brand colours) · brief: `reference/enterprise-ai/client-brief.docx`

Copy below is verbatim from the brief. Do not rewrite it.

---

## S1. Hero (split hero)

**Left**
- **H1:** Enterprise AI automation for smarter business workflows
- **Intro:** Bring AI models, intelligent document processing, and AI agents into your business workflows. Reduce repetitive tasks and connect the systems and workflows your business depends on.
- **Button:** Discuss your AI automation ambition → booking (`eai-hero`)

**Right: animated workflow card** (ref `s1-hero-workflow-card.png`, coded HTML/SVG, brand colours)
- Card title: "An AI-enabled business workflow". **Remove** "CONNECTED INTELLIGENCE" and "ILLUSTRATIVE".
- Top row, 3 boxes (icon + label): **Business data** · **AI processing** · **Automation**
- Centre: circle **AI ENGINE**, sub-label "Understand · Assist · Act"
- Bottom row, 3 boxes: **Integrations** · **Review and approval** (not "Review & approval") · **Business action**
- Keep the two footnotes: bottom-left chip "Designed around / **Your business processes**", bottom-right "Human oversight when needed".

**Motion** (client asked for the lines under each box and three boxes in motion, plus more if possible):
1. The short lines under each box are progress bars that fill in sequence (left → right), looping.
2. A small "work item" dot or chip travels: Business data → AI processing → Automation → down into the AI ENGINE → out to Integrations → Review and approval → Business action, then loops (~6s cycle). The box it's in lifts slightly and gets an orange border.
3. AI ENGINE: soft pulsing glow, and the sub-label words highlight one at a time (Understand → Assist → Act) in sync with the cycle.
4. The whole card floats gently (`float` preset). On load, boxes stagger in.
5. Pause when off screen. Reduced motion: static card with all boxes visible.

Mobile: card below the text, full width, same animation at reduced scale.

---

## S2. The hidden cost (ref `s2-hidden-cost-cards.png`)

- **H2:** The hidden cost of manual business workflows
- **Intro:** When people, documents, and applications don't connect, everyday processes take longer and become harder to manage. Repeated manual steps can slow work, create extra handoffs, and make it difficult to keep information moving.
- **4 icon cards** (one row desktop, 2×2 tablet, swipe row mobile):
  - **Repeated data entry**: Teams enter or transfer the same information across multiple tools, taking time away from higher-value work and increasing the chance of errors.
  - **Document-heavy tasks**: Invoices, forms, claims, and contracts often require manual reading, information extraction, and classification before teams can take action.
  - **Disconnected systems**: When applications don't share information smoothly, employees have to move details between email, spreadsheets, databases, and business tools.
  - **Slow handoffs**: Approvals, exception handling, and follow-ups can stall when each next step depends on someone reviewing or forwarding information.
- **Closing line** (below cards, body-lg; bold the phrase "artificial intelligence automation" as in the ref): These bottlenecks are opportunities to use artificial intelligence automation and workflow engineering in your business to streamline work, rather than adding another tool for your team to manage.

Motion: `reveal` stagger. Icon micro-animation on hover (icon tile scales 1.05).

---

## S3. What powers the workflows (ref `s3-capability-cards.png`)

- **H2:** What powers manual processes to AI-powered workflows *(see open item 1)*
- **Intro:** Different technologies handle different parts of a process. We bring them together around your requirements, existing systems, and the way your teams work.
- **4 cards, 2×2 grid.** Each card: eyebrow `01 / Custom AI models` + icon tile, **H3 statement** (`--fs-h3-lg`), lead line, bullets with an orange `arrow-up-right` marker.

**01. Custom AI models** · H3: Adapt AI to your business
Lead: Select and configure language models for your domain, data, and terminology, with fine-tuning and guardrails where appropriate.
- Select models suited to your use case and performance requirements.
- Adapt model responses to your domain and terminology.
- Fine-tune models when your use case calls for it.
- Use retrieval-augmented generation (RAG) to bring relevant business knowledge into responses.
- Apply guardrails to guide outputs and support responsible use.

**02. Document intelligence** · H3: Turn documents into usable data
Lead: Extract, classify, and validate information from invoices, forms, claims, contracts, and other documents.
- Use optical character recognition (OCR) to read digital and scanned documents.
- Extract relevant information from text, tables, and layouts.
- Classify documents by type and purpose.
- Validate extracted information against your requirements.
- Route uncertain results for human review.

**03. AI agents and RAG** · H3: Give workflows context and capability
Lead: Connect assistants and task-oriented agents to your knowledge sources and selected tools to support multi-step work.
- Connect AI assistants to your internal documents and knowledge sources.
- Retrieve relevant information to answer questions in context.
- Build agents that handle defined, multi-step tasks.
- Enable agents to use selected tools and applications.
- Keep actions traceable and include human review where needed.

**04. Workflow automation** · H3: Connect tasks into complete workflows
Lead: Coordinate business rules, applications, approvals, and repetitive tasks through integrations and orchestration.
- Connect applications and business systems through integrations.
- Automate task sequences with workflow orchestration.
- Use triggers and events to start workflows at the right time.
- Apply business rules to route tasks and make decisions.
- Use robotic process automation (RPA) for repetitive tasks in systems without suitable integrations.

Motion: cards `reveal`; bullets stagger in per card; hover lifts the card and turns the top border orange (`drawLine`).

---

## S4. CTA band (light)

Text left, button right: "The right combination of AI, document processing, agents, and automation depends on your workflow and requirements."
**Button:** Talk to an AI automation expert → booking (`eai-cta-1`)

---

## S5. Workflow step explorer (ref `s5-workflow-stepper.png`)

- **H2:** How AI automation moves work from incoming information to completed action
- **Intro:** Explore an illustrative AI-enabled workflow. Select each step to see how the process works from start to finish.
- **5 step tabs** in a row (number, icon, name). Active tab: orange border + tint.
- **Panel:** eyebrow `Step 01 / Receive`, **H3 = the first line**, body = the second line. Right side: a status box with icon + the status text below.

| # | Step | H3 | Body | Status box text |
|---|---|---|---|---|
| 01 | Receive | Capture incoming information. | A document, form, email, or request enters the workflow through a connected channel. | New request received |
| 02 | Understand | Interpret the information. | AI can extract details, classify content, retrieve relevant context, or prepare a summary. | Information interpreted |
| 03 | Validate | Check against defined rules. | The workflow checks required fields and conditions. Exceptions can be flagged for human review. | Rules and details checked |
| 04 | Route | Send it to the right place. | The workflow directs information to the relevant system, team, or approval step. | Routed to the right designation |
| 05 | Act | Carry out the next action. | Connected systems can update records, trigger tasks, or notify the people involved. | Next action completed |

Behaviour: when in view, auto-advance through the 5 steps once (3.5s each, with a progress line along the tabs), then stop on step 5 and hand control to the user. A click or keyboard press stops the autoplay. Status box icon animates per step (document drops in → sparkle → check ticks → arrow travels → bolt flashes).
Mobile: tabs become a horizontal scroll row; the panel stacks (text, then status box).

---

## S6. What you can automate (ref `s6-industry-cards.png`, title emphasis `s6-title-emphasis-a/b.png`)

- **H2:** What can you automate across your business?
- **Intro:** We focus on processes where documents, repeated checks, business rules, and manual handoffs take up valuable time.
- **4 cards.** Client note: *the reader should notice the action, not the industry name.* So:
  - Industry name = small eyebrow pill (`01 / Healthcare operations`) with the icon tile at the top right
  - **H3 statement = the largest text on the card** (`--fs-h3-lg`)
  - Bullets below
- Thin top accent bar per card, in orange tints (not the rainbow from the ref).

**01 / Healthcare operations** · H3: Reduce repetitive administrative work across healthcare processes.
- Extract and organize information from medical documents.
- Link medical codes to their supporting source information.
- Process structured information across large document collections.
- Support administrative workflows within a hospital automation system.

**02 / Finance and accounting** · H3: Make document-heavy financial processes easier to manage.
- Extract information from tax forms and financial documents.
- Convert unstructured information into structured data fields.
- Automate routine checks and data preparation.
- Support tax return preparation and related workflows.

**03 / Insurance operations** · H3: Move claims through review with fewer manual steps.
- Extract relevant information from claim documents.
- Check submitted details against defined business rules.
- Identify missing information and potential exceptions.
- Route cases to the appropriate person for review or approval.

**04 / Legal and compliance** · H3: Make contracts and compliance information easier to review and track.
- Extract important clauses and obligations from contracts.
- Identify information relevant to defined policies.
- Track contractual obligations and key requirements.
- Link extracted information to its source document for verification.

Layout: 4 across at ≥1200px, 2×2 below, swipe row on mobile. Motion: `reveal`, accent bar `drawLine`.

---

## S7. CTA band (dark)

"Which workflow would you like to simplify? Let's explore how AI automation can make a difference to your business. Make your next step smarter."
**Button:** Talk to our team → booking (`eai-cta-2`)

---

## S8. How we work (process row, ref `s8-process-steps.png`)

- **H2:** How we turn your workflow into a working AI solution
- **Intro:** A practical engineering process takes your workflow from initial discovery through deployment and ongoing improvement. We align each stage with your business goals, systems, and operational requirements.
- **5 step cards** with a connecting line that draws on scroll:
  - **01 · Understand**: Map the process, users, systems, and business goals. We identify where work slows down, which tasks are repetitive, and what a successful outcome looks like.
  - **02 · Design**: Identify where AI, business rules, integrations, and human review fit. We define how information moves through the workflow and where approvals are needed.
  - **03 · Develop**: Build and connect the components your workflow needs, including AI models, document-processing pipelines, agents, and automation.
  - **04 · Validate**: Test outputs, edge cases, integrations, and safeguards against real requirements. We refine the workflow to improve reliability before deployment.
  - **05 · Deploy and improve**: Release the solution in the agreed environment, monitor its performance, and make improvements as your workflows and requirements evolve.

Mobile: vertical timeline (line on the left, fills on scroll).

---

## S9. Why choose E-Alphabits (ref `s9-why-choose.png`)

Left column:
- **H2** (styled as eyebrow): Why choose E-Alphabits for your enterprise AI automation needs?
- **H3** (styled as large statement, `--fs-h2`): One engineering team across AI, automation, and integration
- **Body:** Effective automation takes more than an AI model or platform. It brings together intelligence, workflow logic, system connectivity, and engineering, all built around how your business works.

Right column: 2×2 icon cards:
- **Custom AI development**: Your business data and requirements guide the development of LLM-powered applications, document intelligence, and AI agents.
- **Workflow engineering**: We connect tasks, business rules, applications, and approvals into complete workflows that fit your operations.
- **System integration**: Your automation works with the software and infrastructure your teams already use, helping information move across systems.
- **Privacy-conscious deployment**: Choose a deployment approach that suits your data, security, and infrastructure requirements.

Desktop: the left column is sticky while the cards scroll past.

---

## S10. Closing CTA (ref `s10-closing-cta.png`)

Tinted full-width section (`--orange-tint` at low opacity, or `--bg-white`).
Left:
- Eyebrow (H3 in brief): Let's improve the way work gets done
- **H2:** Have a workflow that shouldn't require so much manual work?
- **Body:** Tell us which process is slowing your team down. Our engineers can help identify what can be automated, where AI can add value, and how a solution can work with your existing systems. You don't need a complete technical specification to get started. Just an understanding of the process you want to improve is good to start with.

Right: white card with icon tile:
- **H3:** Let's explore the right approach.
- Discuss your process, challenges, and automation goals with our engineering team.
- **Button:** Discuss your workflow → booking (`eai-closing`)

---

## S11. FAQs (single accordion + FAQPage JSON-LD)

**H2:** Understanding enterprise AI automation through FAQs

1. **What is enterprise AI automation?** Enterprise AI automation combines technologies such as language models, document intelligence, and AI agents with workflow automation and system integrations. Together, these technologies can support or automate business processes. The right level of automation depends on the task, available data, business rules, and required human oversight.
2. **How is AI automation different from robotic process automation?** Robotic process automation (RPA) is typically used for repetitive, rule-based tasks performed in digital systems. AI automation can also work with unstructured information, classify documents, generate content, and support tasks that require more context. The two can be combined within a single workflow.
3. **What role do AI agents play in business automation?** AI agents can use connected tools and business information to carry out defined, multi-step tasks. Their permissions and scope should be carefully designed, with appropriate testing, traceability, and human review or approval.
4. **Can AI automation work with our existing software?** In many cases, yes. Integration may be possible through APIs, connectors, webhooks, or other methods. The right approach depends on your applications, access permissions, data formats, and process requirements.
5. **How do you decide what should be automated?** We start by understanding the process, how often it occurs, its inputs and business rules, common exceptions, connected systems, and desired outcomes. Then we assess which steps are best handled by AI, rule-based automation, system integration, or people.

Then the shared footer.

---

## Images
The client says this page **does not need images**. Everything visual is coded (hero diagram, step status boxes, icon tiles). Do not add photos.

## Open items (add to CLIENT_REQUESTS.md)
1. S3 heading "What powers manual processes to AI-powered workflows" reads awkwardly. Suggest: "What powers the move from manual processes to AI-powered workflows". Kept verbatim until approved.
2. S1 card title "An AI-enabled business workflow" is kept from the reference image. Confirm.
3. Section labels in the reference images ("THE HIDDEN COST OF MANUAL WORK", "OUR ENGINEERING APPROACH", "WHY E-ALPHABITS") are not in the brief, so they are left out. Confirm.
