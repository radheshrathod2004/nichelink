require('dotenv').config();
const mongoose = require('mongoose');
const SectorPortal = require('../models/SectorPortal');
const User = require('../models/User');
const Community = require('../models/Community');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Project = require('../models/Project');
const Roadmap = require('../models/Roadmap');
const UserProgress = require('../models/UserProgress');
const ReputationEvent = require('../models/ReputationEvent');
const { stripHtml } = require('../utils/sanitizeHtml');

const makeSlug = (name) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const seed = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/nichelink';
  await mongoose.connect(uri);
  console.log('Connected to MongoDB for seeding...');

  await Promise.all([
    SectorPortal.deleteMany({}),
    User.deleteMany({}),
    Community.deleteMany({}),
    Post.deleteMany({}),
    Comment.deleteMany({}),
    Conversation.deleteMany({}),
    Message.deleteMany({}),
    Project.deleteMany({}),
    Roadmap.deleteMany({}),
    UserProgress.deleteMany({}),
    ReputationEvent.deleteMany({}),
  ]);

  // 1. All 12 Sector Portals
  const portalInput = [
    {
      name: 'Tech & Engineering',
      group: 'Tech & Digital',
      tagline: 'Full-stack, SaaS architecture, AI/ML, cloud & DevOps builders.',
      description:
        'Connect with distributed software engineers, staff architects, and DevOps leads shipping scalable cloud products across time zones.',
      accentColor: '#4f46e5',
      icon: 'code',
      avgRateRange: '$75–$160 / hr',
      remoteDemand: 'Very High',
      highlights: [
        'System design & database performance teardowns',
        'Zero-downtime deployment & DevOps playbooks',
        'Paid freelance contracts & technical co-founder matching',
      ],
      featuredTools: ['Node.js', 'React', 'MongoDB', 'Docker', 'AWS', 'Kubernetes'],
      order: 1,
    },
    {
      name: 'Design & UX',
      group: 'Creative & Media',
      tagline: 'Product designers, UI/UX researchers & design systems specialists.',
      description:
        'A calm hub for async design critiques, Figma component governance, user research synthesis, and accessible interface craft.',
      accentColor: '#db2777',
      icon: 'layers',
      avgRateRange: '$65–$135 / hr',
      remoteDemand: 'High',
      highlights: [
        'Design-to-Tailwind token handoff workflows',
        'Weekly async UI & usability teardown threads',
        'Brand & product design contract board',
      ],
      featuredTools: ['Figma', 'Framer', 'Linear', 'Maze', 'Storybook'],
      order: 2,
    },
    {
      name: 'Writing & Content',
      group: 'Creative & Media',
      tagline: 'Technical writers, API doc leads, editors & B2B copywriters.',
      description:
        'Docs-as-code workflows, OpenAPI reference guides, SaaS editorial calendars, and transparent rate benchmarks for remote writers.',
      accentColor: '#d97706',
      icon: 'pen',
      avgRateRange: '$55–$120 / hr',
      remoteDemand: 'High',
      highlights: [
        'OpenAPI & developer quickstart teardowns',
        'Editorial peer review without agency noise',
        'Direct-to-founder retainer & contract gigs',
      ],
      featuredTools: ['Markdown', 'OpenAPI', 'Notion', 'Mintlify', 'Grammarly'],
      order: 3,
    },
    {
      name: 'Creative & Video Media',
      group: 'Creative & Media',
      tagline: 'Video editors, motion designers, podcast producers & visual artists.',
      description:
        'Share remote post-production pipelines, LUT & audio presets, client retainer templates, and launch-video collaboration briefs.',
      accentColor: '#e11d48',
      icon: 'film',
      avgRateRange: '$50–$115 / hr',
      remoteDemand: 'Growing',
      highlights: [
        'Proxy editing & cloud review pipelines for global teams',
        'YouTube, SaaS demo & podcast monetization notes',
        'Project briefs for editors, animators & sound engineers',
      ],
      featuredTools: ['Premiere Pro', 'After Effects', 'DaVinci Resolve', 'Frame.io', 'Descript'],
      order: 4,
    },
    {
      name: 'Marketing & Growth',
      group: 'Business & Services',
      tagline: 'SEO strategists, performance marketers, lifecycle & GTM leads.',
      description:
        'Tactical experiments, attribution models, landing page teardowns, and organic growth playbooks from remote marketers.',
      accentColor: '#0891b2',
      icon: 'trending',
      avgRateRange: '$60–$130 / hr',
      remoteDemand: 'High',
      highlights: [
        'B2B funnel & conversion rate experiment logs',
        'Technical SEO & content distribution frameworks',
        'Fractional CMO & growth sprint listings',
      ],
      featuredTools: ['GA4', 'Ahrefs', 'HubSpot', 'PostHog', 'Klaviyo'],
      order: 5,
    },
    {
      name: 'Sales & Partnerships',
      group: 'Business & Services',
      tagline: 'Remote Account Executives, SDR leads & B2B alliance builders.',
      description:
        'Outbound messaging playbooks, async enterprise demos, commission structures, and channel partnership opportunities.',
      accentColor: '#2563eb',
      icon: 'handshake',
      avgRateRange: '$60–$140 / hr + comm.',
      remoteDemand: 'Very High',
      highlights: [
        'Cold outreach scripts backed by real reply rates',
        'Remote enterprise discovery & closing notes',
        'SaaS commission-only & fractional AE roles',
      ],
      featuredTools: ['Salesforce', 'HubSpot', 'Apollo', 'Gong', 'Loom'],
      order: 6,
    },
    {
      name: 'Finance & Accounting',
      group: 'Business & Services',
      tagline: 'Fractional CFOs, CPAs, FP&A analysts & remote bookkeepers.',
      description:
        'Multi-currency payroll compliance, SaaS unit economics, global tax planning, and remote advisory practices.',
      accentColor: '#059669',
      icon: 'calculator',
      avgRateRange: '$70–$180 / hr',
      remoteDemand: 'High',
      highlights: [
        'Cross-border contractor & SaaS revenue recognition tips',
        'Cash flow forecasting & fundraising model templates',
        'Fractional CFO & audit contract listings',
      ],
      featuredTools: ['QuickBooks', 'Xero', 'Stripe Billing', 'NetSuite', 'Mosaic'],
      order: 7,
    },
    {
      name: 'Healthcare & Telehealth',
      group: 'Business & Services',
      tagline: 'Telemedicine operators, clinical informatics, medical writers & HealthTech.',
      description:
        'A dedicated space for remote nurses, clinicians, HIPAA compliance leads, and telehealth product operations teams.',
      accentColor: '#0d9488',
      icon: 'heart',
      avgRateRange: '$55–$145 / hr',
      remoteDemand: 'Very High',
      highlights: [
        'Remote triage & virtual care quality benchmarks',
        'HIPAA-friendly telehealth workflow design',
        'Clinical operations & medical content gigs',
      ],
      featuredTools: ['Epic', 'Athenahealth', 'FHIR', 'Doxy.me', 'Vanta'],
      order: 8,
    },
    {
      name: 'Education & EdTech',
      group: 'Business & Services',
      tagline: 'Online educators, instructional designers, tutors & cohort creators.',
      description:
        'Curriculum architecture, cohort-based course operations, LMS automation, and remote teaching opportunities worldwide.',
      accentColor: '#7c3aed',
      icon: 'graduation',
      avgRateRange: '$45–$105 / hr',
      remoteDemand: 'Growing',
      highlights: [
        'Async cohort engagement & completion playbooks',
        'Curriculum rubrics & interactive assessment design',
        'Course design & remote faculty contract roles',
      ],
      featuredTools: ['Canvas', 'Articulate', 'Circle', 'Maven', 'Zoom'],
      order: 9,
    },
    {
      name: 'Legal & Compliance',
      group: 'Business & Services',
      tagline: 'Remote counsel, privacy officers, GDPR/SOC2 & contract specialists.',
      description:
        'Startup commercial contracts, international employment law, data privacy frameworks, and fractional General Counsel networks.',
      accentColor: '#475569',
      icon: 'scale',
      avgRateRange: '$100–$240 / hr',
      remoteDemand: 'High',
      highlights: [
        'SaaS MSA/DPA redline checklists & clauses',
        'SOC 2, ISO 27001 & GDPR readiness discussions',
        'Fractional counsel & compliance audit projects',
      ],
      featuredTools: ['Ironclad', 'DocuSign', 'Drata', 'Vanta', 'Clio'],
      order: 10,
    },
    {
      name: 'HR & People Ops',
      group: 'Business & Services',
      tagline: 'Remote recruiters, async culture leads, L&D & global payroll pros.',
      description:
        'Employer-of-Record setups, asynchronous onboarding handbooks, compensation bands, and distributed talent retention.',
      accentColor: '#9333ea',
      icon: 'users',
      avgRateRange: '$55–$125 / hr',
      remoteDemand: 'High',
      highlights: [
        'EOR & multi-country contractor compliance comparisons',
        '30-60-90 day remote onboarding templates',
        'Talent sourcing & People Ops fractional gigs',
      ],
      featuredTools: ['Deel', 'Remote.com', 'Greenhouse', 'Lattice', 'Rippling'],
      order: 11,
    },
    {
      name: 'Operations & Consulting',
      group: 'Business & Services',
      tagline: 'RevOps, Chiefs of Staff, project managers & management consultants.',
      description:
        'SOP libraries, remote executive rhythms, automation workflows, and cross-functional project leadership across industries.',
      accentColor: '#0284c7',
      icon: 'compass',
      avgRateRange: '$65–$155 / hr',
      remoteDemand: 'Very High',
      highlights: [
        'Async OKR & quarterly planning frameworks',
        'No-code ops automation & RevOps architecture',
        'Chief of Staff, PM & transformation mandates',
      ],
      featuredTools: ['Asana', 'Notion', 'Zapier', 'Make', 'Airtable'],
      order: 12,
    },
  ];

  const portals = await SectorPortal.insertMany(
    portalInput.map((p) => ({ ...p, slug: makeSlug(p.name) }))
  );

  const portalBySlug = Object.fromEntries(portals.map((p) => [p.slug, p]));
  const techPortal = portalBySlug['tech-engineering'];
  const designPortal = portalBySlug['design-ux'];
  const writingPortal = portalBySlug['writing-content'];
  const mediaPortal = portalBySlug['creative-video-media'];
  const marketingPortal = portalBySlug['marketing-growth'];
  const salesPortal = portalBySlug['sales-partnerships'];
  const financePortal = portalBySlug['finance-accounting'];
  const healthPortal = portalBySlug['healthcare-telehealth'];
  const eduPortal = portalBySlug['education-edtech'];
  const legalPortal = portalBySlug['legal-compliance'];
  const hrPortal = portalBySlug['hr-people-ops'];
  const opsPortal = portalBySlug['operations-consulting'];

  // 2. Users (preserving all 5 original demo accounts + 3 cross-sector peers)
  const admin = await User.create({
    name: 'Elena Vance',
    email: 'admin@nichelink.io',
    password: 'Admin@123',
    role: 'Admin',
    subscriptionStatus: 'active',
    sector: opsPortal._id,
    headline: 'Founder & Community Lead @ NicheLink',
    bio: 'Building calm, high-signal portals for remote professionals across every sector.',
    location: 'Lisbon, Portugal',
    skills: ['Community', 'Product', 'SaaS', 'Remote Ops'],
    avatar: 'https://api.dicebear.com/9.x/initials/svg?seed=Elena%20Vance&backgroundColor=4f46e5',
  });

  const maya = await User.create({
    name: 'Maya Patel',
    email: 'maya@nichelink.io',
    password: 'Demo@123',
    role: 'ProMember',
    subscriptionStatus: 'active',
    sector: techPortal._id,
    headline: 'Senior Full-Stack Engineer · Distributed SaaS',
    bio: 'Building multi-tenant B2B tools from Bengaluru. Obsessed with MongoDB indexing, clean APIs, and async engineering culture.',
    location: 'Bengaluru, India',
    skills: ['React', 'Node.js', 'MongoDB', 'PostgreSQL', 'Stripe'],
    avatar: 'https://api.dicebear.com/9.x/initials/svg?seed=Maya%20Patel&backgroundColor=0f766e',
  });

  const david = await User.create({
    name: 'David Chen',
    email: 'david@nichelink.io',
    password: 'Demo@123',
    role: 'ProMember',
    subscriptionStatus: 'active',
    sector: writingPortal._id,
    headline: 'Principal Technical Writer & DevRel',
    bio: 'I turn complex APIs and developer workflows into crisp docs that engineers actually enjoy reading.',
    location: 'Vancouver, Canada',
    skills: ['API Docs', 'OpenAPI', 'Developer Experience', 'Technical Editing'],
    avatar: 'https://api.dicebear.com/9.x/initials/svg?seed=David%20Chen&backgroundColor=b45309',
  });

  const sofia = await User.create({
    name: 'Sofia Morales',
    email: 'sofia@nichelink.io',
    password: 'Demo@123',
    role: 'ProMember',
    subscriptionStatus: 'active',
    sector: designPortal._id,
    headline: 'Product Designer · Design Systems',
    bio: 'Designing high-trust web apps while traveling slowly across Latin America and Southern Europe.',
    location: 'Medellin, Colombia',
    skills: ['Figma', 'Design Systems', 'UX Research', 'Prototyping'],
    avatar: 'https://api.dicebear.com/9.x/initials/svg?seed=Sofia%20Morales&backgroundColor=be185d',
  });

  const priya = await User.create({
    name: 'Priya Nair',
    email: 'priya@nichelink.io',
    password: 'Demo@123',
    role: 'ProMember',
    subscriptionStatus: 'active',
    sector: financePortal._id,
    headline: 'Fractional CFO · SaaS & Remote Agencies',
    bio: 'Helping globally distributed startups nail unit economics, cash runway, and multi-currency payroll compliance.',
    location: 'Singapore',
    skills: ['FP&A', 'SaaS Metrics', 'QuickBooks', 'Multi-Currency Tax'],
    avatar: 'https://api.dicebear.com/9.x/initials/svg?seed=Priya%20Nair&backgroundColor=059669',
  });

  const marcus = await User.create({
    name: 'Marcus Grant',
    email: 'marcus@nichelink.io',
    password: 'Demo@123',
    role: 'ProMember',
    subscriptionStatus: 'active',
    sector: salesPortal._id,
    headline: 'Remote Enterprise AE & RevOps Advisor',
    bio: 'Sharing outbound playbooks, pricing negotiation frameworks, and remote sales pipeline workflows.',
    location: 'London, UK',
    skills: ['Enterprise Sales', 'HubSpot', 'Outbound', 'Partnerships'],
    avatar: 'https://api.dicebear.com/9.x/initials/svg?seed=Marcus%20Grant&backgroundColor=2563eb',
  });

  const nina = await User.create({
    name: 'Dr. Nina Kowalski',
    email: 'nina@nichelink.io',
    password: 'Demo@123',
    role: 'ProMember',
    subscriptionStatus: 'active',
    sector: healthPortal._id,
    headline: 'Telehealth Clinical Ops Director & EdTech Mentor',
    bio: 'Scaling virtual care teams safely and mentoring clinicians transitioning into remote HealthTech roles.',
    location: 'Warsaw, Poland',
    skills: ['Telemedicine', 'Clinical Ops', 'HIPAA', 'Curriculum'],
    avatar: 'https://api.dicebear.com/9.x/initials/svg?seed=Nina%20Kowalski&backgroundColor=0d9488',
  });

  const alex = await User.create({
    name: 'Alex Rivera',
    email: 'alex@nichelink.io',
    password: 'Demo@123',
    role: 'FreeMember',
    subscriptionStatus: 'free',
    sector: techPortal._id,
    headline: 'Junior Frontend Developer exploring remote work',
    bio: 'Currently transitioning into full-time remote engineering. Learning React, TypeScript, and system design.',
    location: 'Austin, USA',
    skills: ['JavaScript', 'React', 'Tailwind CSS'],
    avatar: 'https://api.dicebear.com/9.x/initials/svg?seed=Alex%20Rivera&backgroundColor=475569',
  });

  // 3. Tribes mapped across all 12 sectors (16 Tribes total)
  const tribesData = [
    {
      name: 'SaaS Developers',
      description: 'Architecture notes, multi-tenancy patterns, billing edge cases, and scaling stories from engineers building SaaS remotely.',
      category: 'Engineering',
      sector: techPortal._id,
      accentColor: '#4f46e5',
      icon: 'code',
      isProOnly: false,
      members: [admin._id, maya._id, david._id, alex._id],
      createdBy: admin._id,
    },
    {
      name: 'Staff & DevOps Roundtable',
      description: 'Pro-only deep dives into Kubernetes cost optimization, zero-downtime migrations, observability, and incident retrospectives.',
      category: 'DevOps',
      sector: techPortal._id,
      accentColor: '#0284c7',
      icon: 'server',
      isProOnly: true,
      members: [admin._id, maya._id],
      createdBy: admin._id,
    },
    {
      name: 'Product Designers',
      description: 'Critique sessions, design system governance, Figma automation, and async handoff best practices.',
      category: 'Design',
      sector: designPortal._id,
      accentColor: '#db2777',
      icon: 'layers',
      isProOnly: false,
      members: [admin._id, sofia._id, maya._id],
      createdBy: admin._id,
    },
    {
      name: 'Technical Writers',
      description: 'Docs-as-code workflows, OpenAPI specs, onboarding teardowns, and editing feedback for technical communicators.',
      category: 'Writing',
      sector: writingPortal._id,
      accentColor: '#d97706',
      icon: 'pen',
      isProOnly: false,
      members: [admin._id, david._id, maya._id],
      createdBy: admin._id,
    },
    {
      name: 'Video & Motion Creators',
      description: 'Cloud editing setups, YouTube/SaaS demo storytelling, audio workflows, and client retainer pricing for remote media pros.',
      category: 'Media',
      sector: mediaPortal._id,
      accentColor: '#e11d48',
      icon: 'film',
      isProOnly: false,
      members: [admin._id, sofia._id, david._id],
      createdBy: admin._id,
    },
    {
      name: 'Growth & SEO Lab',
      description: 'Organic search strategies, paid acquisition benchmarks, lifecycle email flows, and B2B launch tear-downs.',
      category: 'Marketing',
      sector: marketingPortal._id,
      accentColor: '#0891b2',
      icon: 'trending',
      isProOnly: false,
      members: [admin._id, marcus._id, david._id],
      createdBy: admin._id,
    },
    {
      name: 'B2B Sales Closers',
      description: 'Cold outbound benchmarks, enterprise deal reviews, remote demos, and strategic partnership intros.',
      category: 'Sales',
      sector: salesPortal._id,
      accentColor: '#2563eb',
      icon: 'handshake',
      isProOnly: false,
      members: [admin._id, marcus._id, priya._id],
      createdBy: admin._id,
    },
    {
      name: 'Remote Finance & CFOs',
      description: 'Cash runway models, cross-border tax planning, SaaS revenue recognition, and fractional CFO playbooks.',
      category: 'Finance',
      sector: financePortal._id,
      accentColor: '#059669',
      icon: 'calculator',
      isProOnly: false,
      members: [admin._id, priya._id, marcus._id],
      createdBy: admin._id,
    },
    {
      name: 'Telehealth & Care Ops',
      description: 'Virtual care workflows, remote triage quality, HIPAA readiness, and career paths in HealthTech.',
      category: 'Healthcare',
      sector: healthPortal._id,
      accentColor: '#0d9488',
      icon: 'heart',
      isProOnly: false,
      members: [admin._id, nina._id, priya._id],
      createdBy: admin._id,
    },
    {
      name: 'EdTech & Online Educators',
      description: 'Cohort course design, LMS automation, interactive rubrics, and remote teaching best practices.',
      category: 'Education',
      sector: eduPortal._id,
      accentColor: '#7c3aed',
      icon: 'graduation',
      isProOnly: false,
      members: [admin._id, nina._id, david._id],
      createdBy: admin._id,
    },
    {
      name: 'Remote Legal Counsel',
      description: 'MSA/DPA checklists, global contractor terms, SOC 2 & GDPR readiness, and fractional General Counsel peer advice.',
      category: 'Legal',
      sector: legalPortal._id,
      accentColor: '#475569',
      icon: 'scale',
      isProOnly: false,
      members: [admin._id, priya._id, nina._id],
      createdBy: admin._id,
    },
    {
      name: 'People Ops & Recruiting',
      description: 'Employer-of-Record comparisons, async onboarding handbooks, salary transparency, and global talent hiring.',
      category: 'HR',
      sector: hrPortal._id,
      accentColor: '#9333ea',
      icon: 'users',
      isProOnly: false,
      members: [admin._id, nina._id, marcus._id],
      createdBy: admin._id,
    },
    {
      name: 'Operations & RevOps Hub',
      description: 'SOP systems, automation playbooks, quarterly OKRs, and Chief of Staff operating rhythms for distributed companies.',
      category: 'Operations',
      sector: opsPortal._id,
      accentColor: '#0284c7',
      icon: 'compass',
      isProOnly: false,
      members: [admin._id, marcus._id, priya._id, alex._id],
      createdBy: admin._id,
    },
    {
      name: 'Digital Nomads',
      description: 'Practical guides on reliable coworking spots, timezone-friendly schedules, visas, and sustainable slow travel.',
      category: 'Lifestyle',
      sector: opsPortal._id,
      accentColor: '#0d9488',
      icon: 'globe',
      isProOnly: false,
      members: [admin._id, sofia._id, alex._id],
      createdBy: admin._id,
    },
    {
      name: 'Founders Inner Circle',
      description: 'Pro-only mastermind for bootstrapped SaaS founders, solo builders, and consultants sharing real MRR lessons and warm intros.',
      category: 'Business',
      sector: opsPortal._id,
      accentColor: '#7c3aed',
      icon: 'crown',
      isProOnly: true,
      rules: [
        'Strict confidentiality: what is shared in this Tribe stays inside.',
        'Share transparent numbers and concrete learnings.',
        'Give thoughtful feedback before asking for favors.',
      ],
      members: [admin._id, maya._id, david._id, sofia._id, priya._id, marcus._id],
      createdBy: admin._id,
    },
  ];

  const tribes = await Community.insertMany(
    tribesData.map((t) => ({ ...t, slug: makeSlug(t.name) }))
  );

  const tribeBySlug = Object.fromEntries(tribes.map((t) => [t.slug, t]));

  // Sync joinedCommunities for all users
  await Promise.all(
    [admin, maya, david, sofia, priya, marcus, nina, alex].map((u) => {
      const joined = tribes
        .filter((t) => t.members.some((m) => m.toString() === u._id.toString()))
        .map((t) => t._id);
      return User.findByIdAndUpdate(u._id, { joinedCommunities: joined });
    })
  );

  // 4. Posts across all major sectors
  const postsInput = [
    {
      title: 'How we cut MongoDB dashboard query times from 1.8s to 45ms',
      content: `<p>Last quarter our remote SaaS team started seeing serious sluggishness on our analytics feed once workspaces passed 50k records.</p><h3>Three changes that moved the needle</h3><ol><li><strong>Compound indexing:</strong> Replaced separate single-field indexes with <code>{ community: 1, createdAt: -1 }</code>.</li><li><strong>Lean reads:</strong> Adding <code>.lean()</code> shaved ~30% CPU off Node.js serialization.</li><li><strong>Cursor pagination:</strong> Avoiding deep <code>.skip()</code> offsets kept page 20 just as fast as page 1.</li></ol><blockquote><p>Measure with <code>explain('executionStats')</code> before upgrading your infrastructure tier.</p></blockquote>`,
      author: maya._id,
      community: tribeBySlug['saas-developers']._id,
      tags: ['mongodb', 'performance', 'nodejs', 'saas'],
      likes: [admin._id, david._id, sofia._id, alex._id],
      isPinned: true,
    },
    {
      title: 'My async standup template for teams across 5 time zones',
      content: `<p>We stopped running live daily standups six months ago when our team spanned Vancouver, Lisbon, Bengaluru, and Sydney. Output went up immediately and meeting fatigue vanished.</p><ul><li><strong>Shipped yesterday:</strong> One link to a PR, doc, or Loom clip.</li><li><strong>Today's focus:</strong> Max two outcomes, not a giant task dump.</li><li><strong>Blockers (with owner):</strong> Tag the exact person who can unblock you.</li></ul>`,
      author: david._id,
      community: tribeBySlug['technical-writers']._id,
      tags: ['async', 'documentation', 'remote-culture'],
      likes: [admin._id, maya._id, sofia._id],
    },
    {
      title: 'Design tokens that actually survive handoff to Tailwind CSS',
      content: `<p>Too many teams maintain a Figma variable library that drifts from production CSS within two sprints. Map semantic names once inside <code>tailwind.config.js</code> and review token diffs like API changes.</p>`,
      author: sofia._id,
      community: tribeBySlug['product-designers']._id,
      tags: ['design-systems', 'tailwind', 'figma'],
      likes: [maya._id, david._id],
    },
    {
      title: 'Multi-currency payroll mistakes remote CFOs see every quarter',
      content: `<p>Hiring across India, Europe, and the US opens amazing talent pools — until FX spreads and misclassified contractor invoices quietly eat 4–6% of runway.</p><h3>Quick checklist</h3><ul><li>Lock contractor invoicing in a single functional currency or hedge monthly.</li><li>Verify W-8BEN / tax residency certificates <em>before</em> the first payout.</li><li>Separate EOR fees from core salary budgets so burn reporting stays honest.</li></ul>`,
      author: priya._id,
      community: tribeBySlug['remote-finance-cfos']._id,
      tags: ['finance', 'payroll', 'cfo'],
      likes: [admin._id, marcus._id],
    },
    {
      title: 'Why our 4-line cold email outperformed a 200-word sales sequence',
      content: `<p>In Q3 we replaced polished corporate templates with a concise 4-line message anchored to one observable trigger. Positive reply rates jumped from 1.9% to 6.4% in three weeks.</p>`,
      author: marcus._id,
      community: tribeBySlug['b2b-sales-closers']._id,
      tags: ['sales', 'outbound', 'b2b'],
      likes: [admin._id, priya._id],
    },
    {
      title: 'Designing low-friction telehealth intake that keeps HIPAA intact',
      content: `<p>Virtual care drop-off usually happens during intake forms, not during the consultation. Moving insurance verification and symptom triage into two async screens raised completed visits by 22%.</p>`,
      author: nina._id,
      community: tribeBySlug['telehealth-care-ops']._id,
      tags: ['telehealth', 'hipaa', 'operations'],
      likes: [admin._id, priya._id],
    },
    {
      title: 'Cohort completion jumped from 41% to 78% with async feedback pods',
      content: `<p>Live lectures don't scale globally. Pairing 5 learners in matching time zones with a Friday peer-review checklist doubled completion rates without extra instructor hours.</p>`,
      author: nina._id,
      community: tribeBySlug['edtech-online-educators']._id,
      tags: ['edtech', 'cohorts', 'teaching'],
      likes: [david._id, admin._id],
    },
    {
      title: '5 clauses remote contractors should check in every SaaS MSA',
      content: `<p>Before signing a new international consulting agreement, double-check IP ownership timing, payment net terms, mutual limitation of liability, kill fees, and governing law jurisdiction.</p>`,
      author: priya._id,
      community: tribeBySlug['remote-legal-counsel']._id,
      tags: ['legal', 'contracts', 'compliance'],
      likes: [admin._id, marcus._id],
    },
    {
      title: 'Our 30-60-90 async onboarding checklist for remote hires',
      content: `<p>Great remote onboarding replaces hallway shadowing with written context maps, recorded product walkthroughs, and two scheduled coffee chats per week with peers outside the hire's team.</p>`,
      author: marcus._id,
      community: tribeBySlug['people-ops-recruiting']._id,
      tags: ['hr', 'onboarding', 'people-ops'],
      likes: [nina._id, admin._id],
    },
    {
      title: 'How we cut remote video review loops from 5 days to 12 hours',
      content: `<p>Uploading lightweight 720p proxies directly to Frame.io with timestamped comments removed every ambiguous "around 1:30 looks off" email from our production workflow.</p>`,
      author: sofia._id,
      community: tribeBySlug['video-motion-creators']._id,
      tags: ['video', 'post-production', 'workflow'],
      likes: [david._id, admin._id],
    },
    {
      title: 'Programmatic SEO teardown: turning glossary hubs into B2B pipeline',
      content: `<p>Instead of chasing generic blog posts, focus on high-intent comparison and calculator pages linked directly to real product screenshots and customer quotes.</p>`,
      author: marcus._id,
      community: tribeBySlug['growth-seo-lab']._id,
      tags: ['seo', 'marketing', 'growth'],
      likes: [admin._id, maya._id],
    },
    {
      title: 'Slow travel checklist: 30 days in Medellin as a product designer',
      content: `<p>Fiber is widely available in Laureles and El Poblado (150–300 Mbps down). Same timezone as US Eastern during summer makes client reviews effortless.</p>`,
      author: sofia._id,
      community: tribeBySlug['digital-nomads']._id,
      tags: ['colombia', 'slow-travel', 'timezone'],
      likes: [admin._id, alex._id, maya._id],
    },
    {
      title: 'Q4 Retrospective: Pricing our Pro tier from $12 to $19/mo',
      content: `<p>Churn actually dropped slightly after we bundled Project Match intros and sector portals into Pro. When ROI is obvious, higher pricing filters for committed members.</p>`,
      author: admin._id,
      community: tribeBySlug['founders-inner-circle']._id,
      tags: ['pricing', 'mrr', 'founders'],
      likes: [maya._id, david._id, sofia._id],
      isPinned: true,
    },
    {
      title: 'Zero-downtime Stripe webhook handling in Express',
      content: `<p>Mount your webhook route with <code>express.raw({ type: 'application/json' })</code> <strong>before</strong> <code>express.json()</code>, otherwise signature verification always fails.</p>`,
      author: maya._id,
      community: tribeBySlug['staff-devops-roundtable']._id,
      tags: ['stripe', 'express', 'webhooks'],
      likes: [admin._id],
    },
  ];

  const posts = [];
  for (const p of postsInput) {
    const created = await Post.create({
      ...p,
      excerpt: stripHtml(p.content),
    });
    posts.push(created);
    await Community.findByIdAndUpdate(p.community, { $inc: { postCount: 1 } });
  }

  // 5. Nested comments on first post
  const c1 = await Comment.create({
    content: 'The .lean() tip alone cut memory spikes on our Express worker in half. Great write-up!',
    author: david._id,
    post: posts[0]._id,
    likes: [maya._id, admin._id],
  });
  const c1Reply = await Comment.create({
    content: 'Totally agree! Just remember you lose Mongoose instance methods when using .lean().',
    author: maya._id,
    post: posts[0]._id,
    parentComment: c1._id,
    likes: [david._id, alex._id],
  });
  await Comment.create({
    content: 'Good catch — that tripped me up once when calling toSafeJSON().',
    author: alex._id,
    post: posts[0]._id,
    parentComment: c1Reply._id,
    likes: [maya._id],
  });
  await Post.findByIdAndUpdate(posts[0]._id, { commentCount: 3 });

  // 6. Seed DM conversation history
  const conv = await Conversation.create({ participants: [maya._id, david._id] });
  await Message.create({
    conversation: conv._id,
    sender: david._id,
    recipient: maya._id,
    text: 'Hey Maya! Loved the MongoDB indexing breakdown. Open to reviewing a quick API doc outline next week?',
    readAt: new Date(),
  });
  const m2 = await Message.create({
    conversation: conv._id,
    sender: maya._id,
    recipient: david._id,
    text: 'Hey David! Absolutely — send over the link whenever it is ready.',
    readAt: new Date(),
  });
  conv.lastMessage = m2._id;
  conv.updatedAt = m2.createdAt;
  await conv.save();

  // 7. Project Match / Job listings covering ALL 12 Sectors
  await Project.insertMany([
    {
      title: 'Co-Builder for a Remote Timezone Scheduling Micro-SaaS',
      description: 'Seeking a backend-savvy MERN/Node partner to build a lightweight async meeting & overlap scheduler tailored for distributed agencies.',
      category: 'Engineering',
      sector: techPortal._id,
      compensation: 'Equity + Rev Share',
      commitment: 'Async Collab',
      skillsRequired: ['Node.js', 'MongoDB', 'React', 'Stripe'],
      community: tribeBySlug['saas-developers']._id,
      postedBy: sofia._id,
      status: 'open',
    },
    {
      title: 'Design System Audit & Figma Component Cleanup (Async)',
      description: 'Need an experienced product designer to streamline ~40 core components and align tokens with Tailwind CSS.',
      category: 'Design',
      sector: designPortal._id,
      compensation: '$75–$95 / hr',
      commitment: 'Part-Time',
      skillsRequired: ['Figma', 'Design Systems', 'Tailwind CSS', 'Accessibility'],
      community: tribeBySlug['product-designers']._id,
      postedBy: admin._id,
      status: 'open',
    },
    {
      title: 'Technical Writer to revamp REST API Quickstart Guide',
      description: 'Audit our OpenAPI spec and rewrite our 5-minute developer quickstart ahead of v2 webhooks launch.',
      category: 'Content & Writing',
      sector: writingPortal._id,
      compensation: '$1,800 fixed',
      commitment: 'Contract',
      skillsRequired: ['OpenAPI', 'Markdown', 'API Docs', 'JavaScript'],
      community: tribeBySlug['technical-writers']._id,
      postedBy: maya._id,
      status: 'open',
      applicants: [
        {
          user: david._id,
          message: 'I have led API quickstarts for 3 Series A developer tools. Happy to share samples!',
        },
      ],
    },
    {
      title: 'SaaS Product Demo Video Editor & Motion Designer',
      description: 'Edit two 90-second product launch videos with crisp UI zoom-ins, captions, and sound design from recorded screen captures.',
      category: 'Video & Media',
      sector: mediaPortal._id,
      compensation: '$1,200 / video',
      commitment: 'Contract',
      skillsRequired: ['After Effects', 'Premiere Pro', 'Motion Graphics'],
      community: tribeBySlug['video-motion-creators']._id,
      postedBy: sofia._id,
      status: 'open',
    },
    {
      title: 'B2B SEO & Content Distribution Strategist',
      description: 'Audit our top 50 keywords, design a comparison-page cluster, and oversee two freelance writers for 90 days.',
      category: 'Growth & Marketing',
      sector: marketingPortal._id,
      compensation: '$3,500 / mo retainer',
      commitment: 'Part-Time',
      skillsRequired: ['Ahrefs', 'Technical SEO', 'B2B SaaS'],
      community: tribeBySlug['growth-seo-lab']._id,
      postedBy: marcus._id,
      status: 'open',
    },
    {
      title: 'Fractional Enterprise Account Executive (EMEA / US Overlap)',
      description: 'Run warm inbound & partner demos for a Series A DevOps platform selling $15k–$40k annual contracts.',
      category: 'Sales & Partnerships',
      sector: salesPortal._id,
      compensation: '$4,000 base + 15% comm.',
      commitment: 'Part-Time',
      skillsRequired: ['Enterprise Sales', 'HubSpot', 'SaaS Demos'],
      community: tribeBySlug['b2b-sales-closers']._id,
      postedBy: marcus._id,
      status: 'open',
    },
    {
      title: 'Fractional CFO for 12-Month SaaS Financial Model',
      description: 'Build an investor-ready unit economics model (CAC, LTV, cohort churn, multi-currency contractor payroll).',
      category: 'Finance & Accounting',
      sector: financePortal._id,
      compensation: '$120 / hr',
      commitment: 'Contract',
      skillsRequired: ['FP&A', 'SaaS Metrics', 'Excel', 'Xero'],
      community: tribeBySlug['remote-finance-cfos']._id,
      postedBy: priya._id,
      status: 'open',
    },
    {
      title: 'Remote Telehealth Operations Specialist (Patient Triage)',
      description: 'Optimize virtual visit scheduling, onboarding flows, and HIPAA-compliant QA audits across 3 time zones.',
      category: 'Healthcare & Telehealth',
      sector: healthPortal._id,
      compensation: '$65–$80 / hr',
      commitment: 'Contract',
      skillsRequired: ['Telemedicine', 'Clinical Ops', 'HIPAA'],
      community: tribeBySlug['telehealth-care-ops']._id,
      postedBy: nina._id,
      status: 'open',
    },
    {
      title: 'Instructional Designer for 6-Week Remote Engineering Cohort',
      description: 'Structure weekly project rubrics, quizzes, and async peer-review templates inside Canvas / Maven.',
      category: 'Education & EdTech',
      sector: eduPortal._id,
      compensation: '$2,400 fixed',
      commitment: 'Contract',
      skillsRequired: ['Curriculum Design', 'LMS', 'Async Learning'],
      community: tribeBySlug['edtech-online-educators']._id,
      postedBy: nina._id,
      status: 'open',
    },
    {
      title: 'Startup Privacy Counsel for GDPR & DPA Review',
      description: 'Review our customer DPA, privacy policy, and vendor subprocessor agreements prior to EU enterprise rollout.',
      category: 'Legal & Compliance',
      sector: legalPortal._id,
      compensation: '$160 / hr',
      commitment: 'Contract',
      skillsRequired: ['GDPR', 'SaaS Contracts', 'DPA', 'SOC 2'],
      community: tribeBySlug['remote-legal-counsel']._id,
      postedBy: admin._id,
      status: 'open',
    },
    {
      title: 'Remote People Ops Partner — Async Handbook & EOR Setup',
      description: 'Help formalize our 100% remote employee handbook, leave policies, and multi-country onboarding checklist via Deel.',
      category: 'HR & People Ops',
      sector: hrPortal._id,
      compensation: '$2,800 fixed',
      commitment: 'Contract',
      skillsRequired: ['Deel', 'People Ops', 'Onboarding', 'Policy'],
      community: tribeBySlug['people-ops-recruiting']._id,
      postedBy: priya._id,
      status: 'open',
    },
    {
      title: 'Fractional Chief of Staff / RevOps Systems Lead',
      description: 'Clean up HubSpot-to-Notion automation, standardize quarterly OKR reviews, and document core delivery SOPs.',
      category: 'Operations',
      sector: opsPortal._id,
      compensation: '$85–$110 / hr',
      commitment: 'Part-Time',
      skillsRequired: ['Notion', 'Zapier', 'RevOps', 'Airtable'],
      community: tribeBySlug['operations-revops-hub']._id,
      postedBy: admin._id,
      status: 'open',
    },
  ]);

  // 8. Learning Roadmaps & Sample Progress
  const roadmapsInput = [
    {
      title: 'Full-Stack MERN & SaaS Engineer',
      description:
        'Go from core JavaScript and REST APIs to deploying production-grade multi-tenant SaaS apps with JWT RBAC, WebSockets, and Stripe billing.',
      sector: techPortal._id,
      level: 'Intermediate',
      estimatedWeeks: 8,
      accentColor: '#4f46e5',
      createdBy: maya._id,
      steps: [
        {
          title: 'Modern JS (ES6+) & Async Patterns',
          description: 'Master promises, async/await, destructuring, modules, and clean error handling.',
          phase: 'Foundations',
          duration: '1 week',
          resourceTitle: 'MDN JavaScript Guide',
          resourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide',
        },
        {
          title: 'MongoDB Schema Modeling & Indexing',
          description: 'Design relational Mongoose refs, compound indexes, and lean aggregation queries.',
          phase: 'Foundations',
          duration: '1 week',
          resourceTitle: 'MongoDB University Free Courses',
          resourceUrl: 'https://learn.mongodb.com',
        },
        {
          title: 'REST APIs, JWT Auth & RBAC Middleware',
          description: 'Secure Express routes with BCrypt hashing, Bearer tokens, and role guards.',
          phase: 'Applied Skills',
          duration: '1.5 weeks',
          resourceTitle: 'Express.js Security Best Practices',
          resourceUrl: 'https://expressjs.com/en/advanced/best-practice-security.html',
        },
        {
          title: 'React State Management & Code Splitting',
          description: 'Use Context API, React Router protected routes, and lazy-loaded page chunks.',
          phase: 'Applied Skills',
          duration: '1.5 weeks',
          resourceTitle: 'Official React Learn Docs',
          resourceUrl: 'https://react.dev/learn',
        },
        {
          title: 'Real-Time Features with Socket.io',
          description: 'Authenticate WebSocket handshakes, manage rooms, and broadcast live typing/presence.',
          phase: 'Applied Skills',
          duration: '1 week',
          resourceTitle: 'Socket.io Documentation',
          resourceUrl: 'https://socket.io/docs/v4/',
        },
        {
          title: 'Stripe Webhooks & Cloud Deployment',
          description: 'Verify raw webhook signatures, configure CORS/env secrets, and ship on Render + Vercel.',
          phase: 'Career Ready',
          duration: '2 weeks',
          resourceTitle: 'Stripe Webhooks Guide',
          resourceUrl: 'https://docs.stripe.com/webhooks',
        },
      ],
    },
    {
      title: 'Product Design & Design Systems',
      description:
        'Build accessible UI systems in Figma, run async usability reviews, and hand off clean semantic tokens directly to engineering teams.',
      sector: designPortal._id,
      level: 'Beginner',
      estimatedWeeks: 6,
      accentColor: '#db2777',
      createdBy: sofia._id,
      steps: [
        {
          title: 'Visual Hierarchy, Grid & Typography',
          description: 'Practice spacing scales, contrast ratios (WCAG AA), and scannable layout rhythm.',
          phase: 'Foundations',
          duration: '1 week',
          resourceTitle: 'Figma Design Basics',
          resourceUrl: 'https://help.figma.com/hc/en-us',
        },
        {
          title: 'Figma Variables & Auto Layout',
          description: 'Build reusable buttons, cards, and responsive frames that mirror Flexbox rules.',
          phase: 'Foundations',
          duration: '1 week',
          resourceTitle: 'Auto Layout Guide',
          resourceUrl: 'https://help.figma.com/hc/en-us/articles/360040451373',
        },
        {
          title: 'Semantic Design Tokens for Tailwind',
          description: 'Map surface, border, and accent variables cleanly for light and dark themes.',
          phase: 'Applied Skills',
          duration: '1.5 weeks',
          resourceTitle: 'Tailwind CSS Theme Docs',
          resourceUrl: 'https://tailwindcss.com/docs/theme',
        },
        {
          title: 'Async User Testing & Design Critiques',
          description: 'Record Loom walkthroughs, gather structured feedback, and iterate without endless meetings.',
          phase: 'Applied Skills',
          duration: '1 week',
          resourceTitle: 'Nielsen Norman UX Articles',
          resourceUrl: 'https://www.nngroup.com/articles/',
        },
        {
          title: 'Ship a Case-Study Portfolio Piece',
          description: 'Document problem framing, before/after screens, and measurable UX outcomes.',
          phase: 'Career Ready',
          duration: '1.5 weeks',
          resourceTitle: 'Case Study Club',
          resourceUrl: 'https://www.casestudy.club',
        },
      ],
    },
    {
      title: 'Technical Writing & API Documentation',
      description:
        'Turn complex APIs, SDKs, and internal workflows into clear, developer-loved docs using docs-as-code and OpenAPI specs.',
      sector: writingPortal._id,
      level: 'Beginner',
      estimatedWeeks: 5,
      accentColor: '#d97706',
      createdBy: david._id,
      steps: [
        {
          title: 'Clear Technical Writing Fundamentals',
          description: 'Master active voice, concise task titles, and audience-first structure.',
          phase: 'Foundations',
          duration: '1 week',
          resourceTitle: 'Google Technical Writing Courses',
          resourceUrl: 'https://developers.google.com/tech-writing',
        },
        {
          title: 'Markdown & Docs-as-Code Git Workflow',
          description: 'Author docs in Git repos, open pull requests, and review copy alongside engineers.',
          phase: 'Foundations',
          duration: '1 week',
          resourceTitle: 'Write the Docs Guide',
          resourceUrl: 'https://www.writethedocs.org/guide/',
        },
        {
          title: 'OpenAPI 3.0 & Swagger Specifications',
          description: 'Document REST endpoints, auth headers, query parameters, and error schemas.',
          phase: 'Applied Skills',
          duration: '1.5 weeks',
          resourceTitle: 'Swagger OpenAPI Guide',
          resourceUrl: 'https://swagger.io/docs/',
        },
        {
          title: 'Developer Quickstart & Tutorial Polish',
          description: 'Write a 5-minute quickstart where new users reach their first working request fast.',
          phase: 'Applied Skills',
          duration: '1 week',
          resourceTitle: 'Diátaxis Documentation Framework',
          resourceUrl: 'https://diataxis.fr',
        },
        {
          title: 'Build a Public Documentation Sample',
          description: 'Publish an API reference + Postman collection that hiring managers can test live.',
          phase: 'Career Ready',
          duration: '0.5 week',
          resourceTitle: 'Postman Learning Center',
          resourceUrl: 'https://learning.postman.com',
        },
      ],
    },
    {
      title: 'B2B Growth, SEO & Remote Marketing',
      description:
        'Design repeatable acquisition funnels, technical SEO clusters, and analytics dashboards tailored for SaaS and service startups.',
      sector: marketingPortal._id,
      level: 'Intermediate',
      estimatedWeeks: 6,
      accentColor: '#0891b2',
      createdBy: marcus._id,
      steps: [
        {
          title: 'Ideal Customer Profile & Positioning',
          description: 'Interview customers to sharpen value propositions and landing page headlines.',
          phase: 'Foundations',
          duration: '1 week',
          resourceTitle: 'April Dunford Positioning Notes',
          resourceUrl: 'https://www.aprildunford.com/articles',
        },
        {
          title: 'Technical SEO & Content Clusters',
          description: 'Map high-intent comparison pages, internal links, and crawlable site structure.',
          phase: 'Foundations',
          duration: '1.5 weeks',
          resourceTitle: 'Ahrefs SEO Beginner Guide',
          resourceUrl: 'https://ahrefs.com/seo',
        },
        {
          title: 'Funnel Analytics & Conversion Tracking',
          description: 'Track sign-up activation, retention cohorts, and drop-off points reliably.',
          phase: 'Applied Skills',
          duration: '1.5 weeks',
          resourceTitle: 'Google Analytics Help',
          resourceUrl: 'https://support.google.com/analytics',
        },
        {
          title: 'Lifecycle Email & Product Launches',
          description: 'Automate onboarding sequences, win-back campaigns, and release announcements.',
          phase: 'Applied Skills',
          duration: '1 week',
          resourceTitle: 'HubSpot Academy',
          resourceUrl: 'https://academy.hubspot.com',
        },
        {
          title: 'Run & Document a 30-Day Growth Sprint',
          description: 'Ship 4 measurable experiments and present ROI clearly to founders.',
          phase: 'Career Ready',
          duration: '1 week',
          resourceTitle: 'Reforge Blog',
          resourceUrl: 'https://www.reforge.com/blog',
        },
      ],
    },
    {
      title: 'Fractional Finance & SaaS CFO Track',
      description:
        'Master startup unit economics, cash-flow forecasting, multi-currency remote payroll, and investor-ready financial reporting.',
      sector: financePortal._id,
      level: 'Advanced',
      estimatedWeeks: 6,
      accentColor: '#059669',
      createdBy: priya._id,
      steps: [
        {
          title: 'SaaS Unit Economics (MRR, Churn, LTV)',
          description: 'Build clean monthly cohort retention, CAC payback, and net revenue retention models.',
          phase: 'Foundations',
          duration: '1.5 weeks',
          resourceTitle: 'SaaS Metrics Guide',
          resourceUrl: 'https://www.forentrepreneurs.com/saas-metrics-2/',
        },
        {
          title: '12-Month Rolling Cash Flow Forecast',
          description: 'Model base, conservative, and upside hiring plans with runway alerts.',
          phase: 'Foundations',
          duration: '1 week',
          resourceTitle: 'Corporate Finance Institute',
          resourceUrl: 'https://corporatefinanceinstitute.com',
        },
        {
          title: 'Multi-Currency Payroll & Tax Compliance',
          description: 'Handle international contractors, W-8BEN forms, FX risk, and EOR fee budgeting.',
          phase: 'Applied Skills',
          duration: '1.5 weeks',
          resourceTitle: 'Stripe Billing Docs',
          resourceUrl: 'https://docs.stripe.com/billing',
        },
        {
          title: 'Board Deck & KPI Narrative',
          description: 'Summarize burn multiple, variance drivers, and strategic recommendations clearly.',
          phase: 'Career Ready',
          duration: '2 weeks',
          resourceTitle: 'Sequoia Writing a Business Plan',
          resourceUrl: 'https://www.sequoiacap.com/article/writing-a-business-plan/',
        },
      ],
    },
    {
      title: 'Remote Operations & Async Leadership',
      description:
        'Build calm, scalable remote operations using SOP playbooks, automation workflows, OKRs, and clear cross-timezone rituals.',
      sector: opsPortal._id,
      level: 'Beginner',
      estimatedWeeks: 5,
      accentColor: '#0284c7',
      createdBy: admin._id,
      steps: [
        {
          title: 'Async Communication & Writing Culture',
          description: 'Replace unnecessary live standups with concise written decision logs.',
          phase: 'Foundations',
          duration: '1 week',
          resourceTitle: 'GitLab Remote Handbook',
          resourceUrl: 'https://handbook.gitlab.com/handbook/company/culture/all-remote/',
        },
        {
          title: 'SOP Libraries & Knowledge Bases',
          description: 'Document repeatable onboarding, QA, and client delivery checklists in Notion.',
          phase: 'Foundations',
          duration: '1 week',
          resourceTitle: 'Notion Guides',
          resourceUrl: 'https://www.notion.so/help/guides',
        },
        {
          title: 'No-Code Automation Workflows',
          description: 'Automate intake forms, status pings, and CRM-to-docs syncs with Zapier or Make.',
          phase: 'Applied Skills',
          duration: '1.5 weeks',
          resourceTitle: 'Zapier Learn',
          resourceUrl: 'https://zapier.com/learn/',
        },
        {
          title: 'OKRs, Retros & Executive Rhythm',
          description: 'Run quarterly planning cycles that keep distributed teams aligned on outcomes.',
          phase: 'Career Ready',
          duration: '1.5 weeks',
          resourceTitle: 'What Matters OKR Guide',
          resourceUrl: 'https://www.whatmatters.com',
        },
      ],
    },
  ];

  const roadmaps = await Roadmap.insertMany(
    roadmapsInput.map((r) => ({ ...r, slug: makeSlug(r.title) }))
  );

  // Sample realistic progress for Alex (FreeMember learning MERN) and Maya (ProMember)
  const mernMap = roadmaps[0];
  const designMap = roadmaps[1];
  const opsMap = roadmaps[5];

  await UserProgress.insertMany([
    {
      user: alex._id,
      roadmap: mernMap._id,
      completedSteps: [mernMap.steps[0]._id, mernMap.steps[1]._id],
      notes: 'Review compound index ESR rule before starting the Socket.io module!',
    },
    {
      user: maya._id,
      roadmap: mernMap._id,
      completedSteps: mernMap.steps.map((s) => s._id),
      notes: 'Completed — great refresher on Stripe raw-body webhook signature checks.',
    },
    {
      user: maya._id,
      roadmap: designMap._id,
      completedSteps: [designMap.steps[0]._id, designMap.steps[1]._id],
      notes: 'Aligned Figma variables with our dark mode CSS custom overrides.',
    },
    {
      user: alex._id,
      roadmap: opsMap._id,
      completedSteps: [opsMap.steps[0]._id],
      notes: 'Adopted the async daily standup log template for my internship!',
    },
  ]);

  // 9. Reputation Points, Badges & Achievements start empty (0 pts, 0 events).
  // Points, badges, and weekly leaderboard rankings are earned ONLY from real user actions.
  console.log('\nSeed complete!');
  console.log(
    `Seeded ${portals.length} Sector Portals, ${tribes.length} Tribes, ${posts.length} Posts, 12 Sector Projects, ${roadmaps.length} Roadmaps (reputation starts at 0).`
  );
  console.log('-------------------------------------------');
  console.log('Admin      : admin@nichelink.io / Admin@123');
  console.log('ProMember  : maya@nichelink.io  / Demo@123');
  console.log('ProMember  : david@nichelink.io / Demo@123');
  console.log('ProMember  : sofia@nichelink.io / Demo@123');
  console.log('ProMember  : priya@nichelink.io / Demo@123');
  console.log('ProMember  : marcus@nichelink.io / Demo@123');
  console.log('ProMember  : nina@nichelink.io  / Demo@123');
  console.log('FreeMember : alex@nichelink.io  / Demo@123');
  console.log('-------------------------------------------\n');

  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
