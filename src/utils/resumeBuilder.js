import { tokenize, extractNgrams, computeFrequency, PROFESSIONAL_TERMS } from './textProcessor';
import { detectJobRole } from './atsEngine';

// ─────────────────────────────────────────────────────────────────
// Skill category taxonomy
// ─────────────────────────────────────────────────────────────────

const SKILL_CATEGORIES = {
  'Languages':       ['python','javascript','typescript','java','golang','rust','ruby','php','scala','kotlin','swift','cplusplus','csharp','dotnet','sql','bash','shell','dart','elixir','r','matlab'],
  'Frameworks':      ['react','angular','vue','svelte','nextjs','nuxtjs','django','flask','fastapi','spring','laravel','rails','nodejs','express','nestjs','graphql','redux','tailwind','bootstrap'],
  'Cloud & DevOps':  ['aws','azure','gcp','docker','kubernetes','terraform','ansible','jenkins','github','gitlab','cicd','helm','prometheus','grafana','linux','nginx','cloudformation','pulumi'],
  'Databases':       ['mysql','postgresql','mongodb','redis','elasticsearch','cassandra','dynamodb','sqlite','firebase','bigquery','clickhouse','neo4j','supabase'],
  'Data & ML':       ['tensorflow','pytorch','sklearn','pandas','numpy','spark','airflow','dbt','tableau','powerbi','looker','databricks','sagemaker','mlflow','llm','nlp','rag','langchain'],
  'Testing & QA':    ['jest','cypress','playwright','selenium','pytest','junit','postman','k6'],
  'Methodologies':   ['agile','scrum','kanban','tdd','bdd','devops','cicd','microservices','serverless','api gateway'],
  'Tools & Platforms':['jira','confluence','figma','sketch','github','gitlab','slack','notion','trello','salesforce'],
};

// ─────────────────────────────────────────────────────────────────
// Role-specific action verb banks
// ─────────────────────────────────────────────────────────────────

const ACTION_VERBS = {
  engineering:   ['Architected','Engineered','Built','Developed','Optimized','Deployed','Automated','Refactored','Implemented','Designed','Integrated','Reduced','Improved','Scaled','Maintained'],
  data:          ['Analyzed','Modeled','Engineered','Visualized','Forecasted','Automated','Optimized','Built','Delivered','Reduced','Improved','Designed','Deployed','Processed','Validated'],
  management:    ['Led','Managed','Spearheaded','Delivered','Coordinated','Launched','Scaled','Drove','Aligned','Mentored','Established','Grew','Oversaw','Orchestrated','Prioritized'],
  design:        ['Designed','Prototyped','Researched','Validated','Improved','Crafted','Delivered','Collaborated','Defined','Iterated','Reduced','Increased','Built','Mapped','Tested'],
  marketing:     ['Launched','Grew','Drove','Optimized','Managed','Created','Scaled','Generated','Increased','Reduced','Built','Developed','Analyzed','Led','Delivered'],
  default:       ['Delivered','Developed','Implemented','Built','Improved','Managed','Led','Created','Designed','Optimized','Deployed','Reduced','Increased','Collaborated','Contributed'],
};

// ─────────────────────────────────────────────────────────────────
// Experience level detection
// ─────────────────────────────────────────────────────────────────

function detectExperienceLevel(jdText) {
  const lower = jdText.toLowerCase();
  const yearsMatch = lower.match(/(\d+)\+?\s*(?:to\s*\d+\s*)?years?\s*(?:of\s*)?(?:relevant\s*)?experience/i);
  if (yearsMatch) {
    const yrs = parseInt(yearsMatch[1], 10);
    if (yrs >= 8)  return { label: 'Senior / Staff', years: yrs, level: 'senior' };
    if (yrs >= 4)  return { label: 'Mid-Level',       years: yrs, level: 'mid' };
    if (yrs >= 1)  return { label: 'Junior',           years: yrs, level: 'junior' };
  }
  if (/senior|lead|principal|staff|architect/i.test(lower)) return { label: 'Senior / Staff', years: 6, level: 'senior' };
  if (/junior|entry.level|fresh|intern|associate/i.test(lower)) return { label: 'Junior',        years: 1, level: 'junior' };
  return { label: 'Mid-Level', years: 3, level: 'mid' };
}

// ─────────────────────────────────────────────────────────────────
// Domain detection
// ─────────────────────────────────────────────────────────────────

function detectDomain(jdText) {
  const lower = jdText.toLowerCase();
  if (/machine learning|deep learning|data science|nlp|llm|ai model|pytorch|tensorflow/i.test(lower)) return 'data';
  if (/product manager|roadmap|stakeholder|go.to.market|growth/i.test(lower)) return 'management';
  if (/ux|ui designer|figma|user research|wireframe|usability/i.test(lower)) return 'design';
  if (/marketing|seo|sem|content|social media|campaign|brand/i.test(lower)) return 'marketing';
  if (/devops|sre|infrastructure|kubernetes|terraform|platform/i.test(lower)) return 'engineering';
  return 'engineering';
}

// ─────────────────────────────────────────────────────────────────
// Skill extraction and categorization
// ─────────────────────────────────────────────────────────────────

function extractAndCategorizeSkills(jdText) {
  const tokens = tokenize(jdText);
  const freq   = computeFrequency([...tokens, ...extractNgrams(tokens)]);

  const found = {};
  for (const [category, terms] of Object.entries(SKILL_CATEGORIES)) {
    const hits = terms.filter((t) => freq.has(t) || jdText.toLowerCase().includes(t));
    if (hits.length > 0) {
      found[category] = hits;
    }
  }
  return found;
}

// ─────────────────────────────────────────────────────────────────
// Section generators
// ─────────────────────────────────────────────────────────────────

function generateSummary({ role, level, skills, topKeywords, jdText }) {
  const roleStr    = role || 'Software Professional';
  const levelStr   = level.label;
  const topSkills  = Object.values(skills).flat().slice(0, 5).join(', ') || 'modern technologies';
  const domainHint = detectDomainHint(jdText);

  return `Results-driven ${levelStr} ${roleStr} with ${level.years}+ years of experience designing, building, and delivering ${domainHint}. Proficient in ${topSkills}. Proven ability to collaborate across cross-functional teams, translate complex requirements into scalable solutions, and drive measurable impact. Passionate about leveraging technology to solve real-world problems.`;
}

function detectDomainHint(jdText) {
  const lower = jdText.toLowerCase();
  if (/fintech|banking|financial/i.test(lower))    return 'high-performance financial systems';
  if (/healthcare|medical|health/i.test(lower))    return 'secure healthcare platforms';
  if (/ecommerce|retail|marketplace/i.test(lower)) return 'scalable e-commerce solutions';
  if (/saas|b2b|enterprise/i.test(lower))          return 'enterprise SaaS products';
  if (/mobile|android|ios/i.test(lower))           return 'cross-platform mobile applications';
  if (/data|analytics|ml|ai/i.test(lower))         return 'data-driven ML systems';
  return 'scalable, high-quality software solutions';
}

function generateExperienceBullets({ role, skills, level, domain, jdText }) {
  const verbs    = ACTION_VERBS[domain] || ACTION_VERBS.default;
  const allSkills = Object.values(skills).flat();
  const pick = (arr, n) => arr.sort(() => 0.5 - Math.random()).slice(0, n);
  const skillPick = pick(allSkills, 6);

  const bulletTemplates = {
    engineering: [
      `${verbs[0]} end-to-end ${skillPick[0] || 'backend'} service that reduced latency by **[X]%** and improved throughput by **[X]x**.`,
      `${verbs[1]} and deployed scalable ${skillPick[1] || 'cloud'} infrastructure using ${skillPick[2] || 'modern tooling'}, supporting **[X]K+** concurrent users.`,
      `${verbs[2]} CI/CD pipelines with ${skillPick[3] || 'automation'}, reducing deployment time from **[X] hours to [X] minutes**.`,
      `${verbs[3]} critical legacy modules to a ${skillPick[4] || 'microservices'} architecture, improving maintainability and reducing bug rate by **[X]%**.`,
      `Collaborated with product and design teams to ship **[X] features** per quarter, each meeting SLA targets of **99.9% uptime**.`,
      `Mentored **[X] junior engineers**, conducted code reviews, and led architectural decisions for a team of **[X]** engineers.`,
    ],
    data: [
      `${verbs[0]} predictive models using ${skillPick[0] || 'python'} and ${skillPick[1] || 'sklearn'} achieving **[X]% accuracy**, deployed to production serving **[X]M** daily predictions.`,
      `${verbs[1]} ETL pipelines processing **[X]GB+** of data daily using ${skillPick[2] || 'airflow'} and ${skillPick[3] || 'spark'}.`,
      `${verbs[2]} interactive dashboards in ${skillPick[4] || 'tableau'} adopted by **[X]** stakeholders for strategic decision-making.`,
      `Reduced data processing costs by **[X]%** by optimizing ${skillPick[5] || 'sql'} queries and introducing efficient data partitioning strategies.`,
      `Collaborated with engineering to integrate ML models into production, reducing manual processing time by **[X] hours/week**.`,
    ],
    management: [
      `${verbs[0]} cross-functional team of **[X]** engineers, designers, and analysts to deliver **[project]** on time and within budget.`,
      `${verbs[1]} product roadmap aligned with company OKRs, resulting in **[X]%** increase in user retention quarter-over-quarter.`,
      `${verbs[2]} **[X]** product launches end-to-end, from discovery through go-to-market, achieving **[X]K** users within **[X] weeks**.`,
      `Defined and tracked KPIs across **[X]** product areas, improving team velocity by **[X]%** through data-driven prioritization.`,
      `Managed stakeholder relationships across **[X]** departments, facilitating alignment on product vision and delivery timelines.`,
    ],
    design: [
      `${verbs[0]} end-to-end user experience for **[product]**, increasing task completion rate by **[X]%** post-launch.`,
      `Conducted **[X]** user research sessions and usability tests, translating insights into design iterations that reduced support tickets by **[X]%**.`,
      `Built and maintained a design system in **${skillPick[0] || 'figma'}** adopted by **[X]** product teams, ensuring brand consistency.`,
      `Collaborated with engineering to deliver pixel-perfect, accessible (**WCAG 2.1 AA**) interfaces for **[X]M+** users.`,
    ],
    marketing: [
      `${verbs[0]} integrated marketing campaigns across **[X]** channels, generating **[X]K** qualified leads in **[X] months**.`,
      `Grew organic traffic by **[X]%** through SEO strategy and content optimization for **[X]** target keywords.`,
      `Managed **$[X]K** paid media budget across Google and Meta Ads, achieving **[X]x ROAS**.`,
      `Built and executed email marketing sequences with **[X]% open rate** and **[X]% CTR**, outperforming industry average by **[X]x**.`,
    ],
  };

  return (bulletTemplates[domain] || bulletTemplates.engineering).slice(0, 5);
}

function generateCertifications(jdText) {
  const lower = jdText.toLowerCase();
  const certs = [];
  if (/aws/i.test(lower))         certs.push('AWS Certified Solutions Architect');
  if (/azure/i.test(lower))       certs.push('Microsoft Azure Fundamentals (AZ-900)');
  if (/gcp|google cloud/i.test(lower)) certs.push('Google Cloud Professional Cloud Architect');
  if (/scrum|agile/i.test(lower)) certs.push('Certified Scrum Master (CSM)');
  if (/pmp/i.test(lower))         certs.push('Project Management Professional (PMP)');
  if (/kubernetes/i.test(lower))  certs.push('Certified Kubernetes Administrator (CKA)');
  if (/security|cissp/i.test(lower)) certs.push('CompTIA Security+');
  return certs.slice(0, 3);
}

// ─────────────────────────────────────────────────────────────────
// Main builder export
// ─────────────────────────────────────────────────────────────────

/**
 * Generates a complete, ATS-optimized resume from a job description.
 *
 * @param {string} jobDescText
 * @returns {ResumeData}
 */
export function buildResumeFromJD(jobDescText) {
  if (!jobDescText?.trim()) throw new Error('Job description is required.');

  const role     = detectJobRole(jobDescText) || 'Software Engineer';
  const level    = detectExperienceLevel(jobDescText);
  const domain   = detectDomain(jobDescText);
  const skills   = extractAndCategorizeSkills(jobDescText);
  const allSkills = Object.values(skills).flat();

  const summary     = generateSummary({ role, level, skills, topKeywords: allSkills, jdText: jobDescText });
  const bullets     = generateExperienceBullets({ role, skills, level, domain, jdText: jobDescText });
  const certsList   = generateCertifications(jobDescText);
  const needsProjects = /portfolio|github|projects|open.?source/i.test(jobDescText);

  return {
    role,
    level,
    domain,
    skills,           // categorized skill map
    allSkills,        // flat list
    summary,
    experience: [
      {
        company:    '[Your Current / Most Recent Company]',
        title:      role,
        duration:   '[Month Year] – Present',
        bullets,
      },
      {
        company:    '[Previous Company]',
        title:      `[Previous ${role} or Related Role]`,
        duration:   '[Month Year] – [Month Year]',
        bullets:    bullets.slice(2, 5).map(b => b.replace('[X]', '[Y]')),
      },
    ],
    education: {
      degree:      '[Your Degree, e.g., B.Tech in Computer Science]',
      university:  '[Your University Name]',
      year:        '[Graduation Year]',
      gpa:         '[GPA if above 3.5 / 8.0]',
    },
    certifications: certsList,
    projects: needsProjects ? [
      {
        name:     `[Project Name using ${allSkills[0] || 'Key Technology'}]`,
        tech:     allSkills.slice(0, 4).join(', '),
        bullets:  [
          `Built [brief description] using ${allSkills[0] || 'core tech'} achieving **[X metric]**.`,
          `Open-sourced on GitHub with **[X]** stars — [link].`,
        ],
      },
    ] : [],
    contacts: {
      name:     'YOUR FULL NAME',
      email:    'your.email@example.com',
      phone:    '+91 XXXXX XXXXX',
      linkedin: 'linkedin.com/in/yourprofile',
      github:   'github.com/yourusername',
      location: 'City, State',
    },
  };
}
