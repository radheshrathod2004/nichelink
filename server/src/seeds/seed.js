require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Community = require('../models/Community');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Project = require('../models/Project');
const { stripHtml } = require('../utils/sanitizeHtml');

const seed = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/nichelink';
  await mongoose.connect(uri);
  console.log('Connected to MongoDB for seeding...');

  await Promise.all([
    User.deleteMany({}),
    Community.deleteMany({}),
    Post.deleteMany({}),
    Comment.deleteMany({}),
    Conversation.deleteMany({}),
    Message.deleteMany({}),
    Project.deleteMany({}),
  ]);

  // 1. Users (one per key role)
  const admin = await User.create({
    name: 'Elena Vance',
    email: 'admin@nichelink.io',
    password: 'Admin@123',
    role: 'Admin',
    subscriptionStatus: 'active',
    headline: 'Founder & Community Lead @ NicheLink',
    bio: 'Building calm, high-signal spaces for remote professionals across engineering, design, and writing.',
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
    headline: 'Senior Full-Stack Engineer · Distributed SaaS',
    bio: 'Building multi-tenant B2B tools from Bengaluru. Obsessed with Postgres indexing, clean APIs, and async engineering culture.',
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
    headline: 'Product Designer · Design Systems',
    bio: 'Designing high-trust web apps while traveling slowly across Latin America and Southern Europe.',
    location: 'Medellin, Colombia',
    skills: ['Figma', 'Design Systems', 'UX Research', 'Prototyping'],
    avatar: 'https://api.dicebear.com/9.x/initials/svg?seed=Sofia%20Morales&backgroundColor=be185d',
  });

  const alex = await User.create({
    name: 'Alex Rivera',
    email: 'alex@nichelink.io',
    password: 'Demo@123',
    role: 'FreeMember',
    subscriptionStatus: 'free',
    headline: 'Junior Frontend Developer exploring remote work',
    bio: 'Currently transitioning into full-time remote engineering. Learning React, TypeScript, and system design.',
    location: 'Austin, USA',
    skills: ['JavaScript', 'React', 'Tailwind CSS'],
    avatar: 'https://api.dicebear.com/9.x/initials/svg?seed=Alex%20Rivera&backgroundColor=475569',
  });

  // 2. Tribes (Communities)
  const tribesData = [
    {
      name: 'SaaS Developers',
      description:
        'Architecture notes, multi-tenancy patterns, billing edge cases, and scaling stories from engineers building SaaS remotely.',
      category: 'Engineering',
      accentColor: '#4f46e5',
      icon: 'code',
      isProOnly: false,
      members: [admin._id, maya._id, david._id, alex._id],
      createdBy: admin._id,
    },
    {
      name: 'Digital Nomads',
      description:
        'Practical guides on reliable coworking spots, timezone-friendly schedules, visas, and sustainable slow travel.',
      category: 'Lifestyle',
      accentColor: '#0d9488',
      icon: 'globe',
      isProOnly: false,
      members: [admin._id, sofia._id, alex._id],
      createdBy: admin._id,
    },
    {
      name: 'Technical Writers',
      description:
        'Docs-as-code workflows, OpenAPI specs, onboarding teardowns, and editing feedback for technical communicators.',
      category: 'Writing',
      accentColor: '#d97706',
      icon: 'pen',
      isProOnly: false,
      members: [admin._id, david._id, maya._id],
      createdBy: admin._id,
    },
    {
      name: 'Product Designers',
      description:
        'Critique sessions, design system governance, Figma automation, and async handoff best practices.',
      category: 'Design',
      accentColor: '#db2777',
      icon: 'layers',
      isProOnly: false,
      members: [admin._id, sofia._id, maya._id],
      createdBy: admin._id,
    },
    {
      name: 'Founders Inner Circle',
      description:
        'Pro-only mastermind for bootstrapped SaaS founders, solo builders, and consultants sharing real MRR lessons and warm intros.',
      category: 'Business',
      accentColor: '#7c3aed',
      icon: 'crown',
      isProOnly: true,
      rules: [
        'Strict confidentiality: what is shared in this Tribe stays inside.',
        'Share transparent numbers and concrete learnings.',
        'Give thoughtful feedback before asking for favors.',
      ],
      members: [admin._id, maya._id, david._id, sofia._id],
      createdBy: admin._id,
    },
    {
      name: 'Staff & DevOps Roundtable',
      description:
        'Pro-only deep dives into Kubernetes cost optimization, zero-downtime migrations, observability, and incident retrospectives.',
      category: 'DevOps',
      accentColor: '#0284c7',
      icon: 'server',
      isProOnly: true,
      members: [admin._id, maya._id],
      createdBy: admin._id,
    },
  ];

  const tribes = await Community.insertMany(
    tribesData.map((t) => ({
      ...t,
      slug: t.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    }))
  );

  const [saasTribe, nomadTribe, writerTribe, designTribe, foundersTribe, devopsTribe] = tribes;

  // Update joinedCommunities on users
  await Promise.all([
    User.findByIdAndUpdate(admin._id, { joinedCommunities: tribes.map((t) => t._id) }),
    User.findByIdAndUpdate(maya._id, {
      joinedCommunities: [saasTribe._id, writerTribe._id, designTribe._id, foundersTribe._id, devopsTribe._id],
    }),
    User.findByIdAndUpdate(david._id, {
      joinedCommunities: [saasTribe._id, writerTribe._id, foundersTribe._id],
    }),
    User.findByIdAndUpdate(sofia._id, {
      joinedCommunities: [nomadTribe._id, designTribe._id, foundersTribe._id],
    }),
    User.findByIdAndUpdate(alex._id, {
      joinedCommunities: [saasTribe._id, nomadTribe._id],
    }),
  ]);

  // 3. Posts
  const postsInput = [
    {
      title: 'How we cut MongoDB dashboard query times from 1.8s to 45ms',
      content: `<p>Last quarter our remote SaaS team started seeing serious sluggishness on our analytics feed once workspaces passed 50k records. Instead of upgrading to a pricier cluster immediately, we spent two days auditing our query shapes.</p><h3>Three changes that moved the needle</h3><ol><li><strong>Compound indexing on tenant + timestamp:</strong> We replaced separate single-field indexes with <code>{ community: 1, createdAt: -1 }</code>.</li><li><strong>Lean reads:</strong> Adding <code>.lean()</code> on read-only feed queries shaved ~30% CPU off Node.js serialization.</li><li><strong>Cursor pagination:</strong> Avoiding deep <code>.skip()</code> offsets kept page 20 just as fast as page 1.</li></ol><blockquote><p>Measure with <code>explain('executionStats')</code> before touching your infrastructure tier. Most slow feeds are missing one compound index.</p></blockquote><p>Happy to share the exact script we used to profile indexes if anyone is wrestling with similar Mongoose bottlenecks!</p>`,
      author: maya._id,
      community: saasTribe._id,
      tags: ['mongodb', 'performance', 'nodejs', 'saas'],
      likes: [admin._id, david._id, sofia._id, alex._id],
      isPinned: true,
    },
    {
      title: 'My async standup template for teams across 5 time zones',
      content: `<p>We stopped running live daily standups six months ago when our team spanned Vancouver, Lisbon, Bengaluru, and Sydney. Output went up immediately and meeting fatigue vanished.</p><h3>What we post instead</h3><ul><li><strong>Shipped yesterday:</strong> One link to a PR, doc, or Loom clip.</li><li><strong>Today's focus:</strong> Max two outcomes, not a giant task dump.</li><li><strong>Blockers (with owner):</strong> Tag the exact person who can unblock you.</li></ul><p>The secret is treating the summary as a <em>decision log</em> rather than a status report. If there is no blocker or tradeoff, you can read the entire team's day in under 90 seconds.</p>`,
      author: david._id,
      community: writerTribe._id,
      tags: ['async', 'documentation', 'remote-culture'],
      likes: [admin._id, maya._id, sofia._id],
    },
    {
      title: 'Slow travel checklist: 30 days in Medellin as a product designer',
      content: `<p>After four weeks working remotely from Laureles in Medellin, here is my honest field report for anyone considering a base there.</p><h3>Internet & Coworking</h3><p>Fiber is widely available in Laureles and El Poblado (typically 150–300 Mbps down). I split my week between a quiet home setup and local cafés with solid outlets.</p><h3>Best rhythm for EST/CST calls</h3><p>Same timezone as US Eastern during summer makes client reviews effortless, leaving late afternoons free for walks and Spanish classes.</p>`,
      author: sofia._id,
      community: nomadTribe._id,
      tags: ['colombia', 'slow-travel', 'timezone'],
      likes: [admin._id, alex._id, maya._id],
    },
    {
      title: 'Design tokens that actually survive handoff to Tailwind CSS',
      content: `<p>Too many teams maintain a gorgeous Figma variable library that drifts from production CSS within two sprints. Here is the lightweight sync contract our team now follows:</p><ul><li>Use semantic names (<code>surface</code>, <code>border-subtle</code>, <code>accent</code>) instead of raw color numbers.</li><li>Map CSS custom properties once inside <code>tailwind.config.js</code>.</li><li>Review token diffs in PRs the same way you review API schema changes.</li></ul>`,
      author: sofia._id,
      community: designTribe._id,
      tags: ['design-systems', 'tailwind', 'figma'],
      likes: [maya._id, david._id],
    },
    {
      title: 'Q4 Retrospective: Pricing our Pro tier from $12 to $19/mo',
      content: `<p>Sharing transparent numbers inside our Founders Inner Circle. We were nervous about raising prices for our niche SaaS community, but churn actually dropped slightly after we bundled weekly Project Match intros into Pro.</p><p>Key takeaway: customers rarely resist a higher price when the <strong>ROI path is obvious</strong> — in our case, landing one freelance collaboration pays for a year of Pro.</p>`,
      author: admin._id,
      community: foundersTribe._id,
      tags: ['pricing', 'mrr', 'founders'],
      likes: [maya._id, david._id, sofia._id],
      isPinned: true,
    },
    {
      title: 'Zero-downtime Stripe webhook handling in Express',
      content: `<p>Quick reminder for anyone shipping Stripe subscriptions in Express: mount your webhook route with <code>express.raw({ type: 'application/json' })</code> <strong>before</strong> <code>express.json()</code>, otherwise signature verification will always fail.</p><p>We also make our upgrade handler idempotent so duplicate retries from Stripe never double-trigger welcome emails or inconsistent role states.</p>`,
      author: maya._id,
      community: devopsTribe._id,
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

  // 4. Nested Comments on first post
  const c1 = await Comment.create({
    content: 'The .lean() tip alone cut memory spikes on our Express worker in half. Great write-up!',
    author: david._id,
    post: posts[0]._id,
    likes: [maya._id, admin._id],
  });

  const c1Reply = await Comment.create({
    content: 'Totally agree! Just remember you lose Mongoose instance methods and virtuals when using .lean(), so compute those explicitly.',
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

  const c2 = await Comment.create({
    content: 'Did you use an ESR (Equality, Sort, Range) rule for the compound index order?',
    author: admin._id,
    post: posts[0]._id,
    likes: [maya._id],
  });

  await Comment.create({
    content: 'Yes! Equality on community first, then descending createdAt sort.',
    author: maya._id,
    post: posts[0]._id,
    parentComment: c2._id,
    likes: [admin._id],
  });

  await Post.findByIdAndUpdate(posts[0]._id, { commentCount: 5 });

  // Comment on async standup post
  await Comment.create({
    content: 'Stealing the 90-second decision log framing for our design team!',
    author: sofia._id,
    post: posts[1]._id,
    likes: [david._id],
  });
  await Post.findByIdAndUpdate(posts[1]._id, { commentCount: 1 });

  // 5. Real-time DM conversation history between Maya and David
  const conv = await Conversation.create({
    participants: [maya._id, david._id],
  });
  const m1 = await Message.create({
    conversation: conv._id,
    sender: david._id,
    recipient: maya._id,
    text: 'Hey Maya! Loved the MongoDB indexing breakdown. Would you be open to reviewing a quick API doc outline next week?',
    readAt: new Date(),
  });
  const m2 = await Message.create({
    conversation: conv._id,
    sender: maya._id,
    recipient: david._id,
    text: 'Hey David! Absolutely — send over the link whenever it is ready. Happy to share notes asynchronously.',
    readAt: new Date(),
  });
  conv.lastMessage = m2._id;
  conv.updatedAt = m2.createdAt;
  await conv.save();

  // 6. Project Match / Collaboration Board listings
  await Project.insertMany([
    {
      title: 'Looking for a Technical Writer to revamp our REST API Quickstart',
      description:
        'Our B2B developer tool is launching v2 webhooks and SDKs. Looking for a remote technical writer to audit our existing OpenAPI spec and rewrite our 5-minute quickstart guide.',
      category: 'Content & Writing',
      compensation: '$1,800 fixed',
      commitment: 'Contract',
      skillsRequired: ['OpenAPI', 'Markdown', 'API Docs', 'JavaScript'],
      community: writerTribe._id,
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
      title: 'Design System Audit & Figma Component Cleanup (Async)',
      description:
        'Need an experienced product designer to streamline ~40 core components, standardize spacing tokens, and align our library with Tailwind CSS.',
      category: 'Design',
      compensation: '$75–$95 / hr',
      commitment: 'Part-Time',
      skillsRequired: ['Figma', 'Design Systems', 'Tailwind CSS', 'Accessibility'],
      community: designTribe._id,
      postedBy: admin._id,
      status: 'open',
    },
    {
      title: 'Co-Builder for a Remote Timezone Scheduling Micro-SaaS',
      description:
        'Seeking a backend-savvy MERN/Node partner to team up on a lightweight async meeting & overlap scheduler tailored for distributed agencies.',
      category: 'Co-Founder / Equity',
      compensation: 'Equity + Rev Share',
      commitment: 'Async Collab',
      skillsRequired: ['Node.js', 'MongoDB', 'React', 'Stripe'],
      community: saasTribe._id,
      postedBy: sofia._id,
      status: 'open',
    },
  ]);

  console.log('\nSeed complete!');
  console.log('-------------------------------------------');
  console.log('Admin      : admin@nichelink.io / Admin@123');
  console.log('ProMember  : maya@nichelink.io  / Demo@123');
  console.log('ProMember  : david@nichelink.io / Demo@123');
  console.log('ProMember  : sofia@nichelink.io / Demo@123');
  console.log('FreeMember : alex@nichelink.io  / Demo@123');
  console.log('-------------------------------------------\n');

  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
