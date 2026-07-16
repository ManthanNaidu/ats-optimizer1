import { STOPWORDS, MIN_KEYWORD_LENGTH } from './constants';

/**
 * A curated whitelist of ~300 professional/technical terms.
 * A word is treated as a "real keyword" if it appears here.
 * This prevents generic English words from polluting keyword results.
 */
export const PROFESSIONAL_TERMS = new Set([
  // ── Programming Languages ──────────────────────────────────────
  'python','javascript','typescript','java','golang','rust','ruby','php','scala',
  'kotlin','swift','cplusplus','csharp','dotnet','sql','nosql','bash','shell',
  'powershell','matlab','perl','r','elixir','haskell','lua','dart','groovy',
  // ── Web / Frontend ─────────────────────────────────────────────
  'react','angular','vue','svelte','nextjs','nuxtjs','gatsby','remix','astro',
  'redux','mobx','graphql','html','css','sass','scss','tailwind','bootstrap',
  'webpack','vite','babel','eslint','jest','cypress','playwright','storybook',
  // ── Backend / APIs ─────────────────────────────────────────────
  'nodejs','express','django','flask','fastapi','spring','laravel','rails',
  'nestjs','fastify','koa','fiber','gin','echo','grpc','rest','restful',
  'websocket','oauth','jwt','api','microservices','serverless','lambda',
  // ── Databases ──────────────────────────────────────────────────
  'mysql','postgresql','mongodb','redis','elasticsearch','cassandra','dynamodb',
  'sqlite','mariadb','neo4j','firebase','supabase','prisma','sequelize',
  'sqlalchemy','hibernate','couchdb','influxdb','clickhouse','bigquery',
  // ── Cloud & Infrastructure ─────────────────────────────────────
  'aws','azure','gcp','heroku','digitalocean','cloudflare','vercel','netlify',
  'ec2','s3','rds','eks','ecs','lambda','sqs','sns','vpc','iam','route53',
  'cloudfront','cloudwatch','terraform','pulumi','cdk','cloudformation',
  // ── DevOps & CI/CD ─────────────────────────────────────────────
  'docker','kubernetes','helm','ansible','chef','puppet','vagrant','nginx',
  'apache','jenkins','github','gitlab','bitbucket','circleci','travisci',
  'argocd','prometheus','grafana','datadog','splunk','elk','logstash','kibana',
  'linux','unix','debian','ubuntu','centos','rhel','bash','git','cicd',
  // ── Data Science & ML ──────────────────────────────────────────
  'tensorflow','pytorch','sklearn','pandas','numpy','scipy','matplotlib',
  'seaborn','plotly','keras','xgboost','lightgbm','catboost','spark',
  'hadoop','airflow','dbt','mlflow','kubeflow','sagemaker','databricks',
  'tableau','powerbi','looker','metabase','superset','jupyter','colab',
  'nlp','llm','bert','gpt','transformers','embeddings','rag','langchain',
  'regression','classification','clustering','forecasting','computer vision',
  'machine learning','deep learning','neural network','data pipeline',
  'etl','elt','data warehouse','data lake','feature engineering',
  // ── Security ───────────────────────────────────────────────────
  'cybersecurity','penetration testing','siem','soc','vulnerability','encryption',
  'ssl','tls','owasp','zero trust','sso','ldap','saml','okta','vault',
  // ── Mobile ─────────────────────────────────────────────────────
  'android','ios','flutter','reactnative','xamarin','ionic','swiftui','jetpack',
  // ── Design & Product ───────────────────────────────────────────
  'figma','sketch','xd','photoshop','illustrator','invision','zeplin',
  'ux','ui','wireframe','prototype','usability','accessibility','a11y',
  // ── Project Management & Methodologies ─────────────────────────
  'agile','scrum','kanban','lean','waterfall','jira','confluence','trello',
  'asana','notion','sprint','backlog','standup','retrospective','roadmap',
  'stakeholder','kpi','okr','product owner','scrum master',
  // ── Architecture Concepts ──────────────────────────────────────
  'microservices','monolith','event driven','domain driven','cqrs','saga',
  'api gateway','load balancer','cdn','caching','pub sub','message queue',
  'kafka','rabbitmq','celery','redis','architecture','scalability','reliability',
  'availability','latency','throughput','observability','monitoring','logging',
  // ── Business & Domain ──────────────────────────────────────────
  'analytics','revenue','conversion','retention','acquisition','churn','ltv',
  'roi','sem','seo','cro','ppc','marketing automation','crm','erp','saas',
  'b2b','b2c','ecommerce','fintech','healthtech','edtech','legaltech',
  // ── Testing & Quality ──────────────────────────────────────────
  'unit testing','integration testing','e2e testing','tdd','bdd','qa',
  'selenium','pytest','mocha','jasmine','junit','testng','postman','k6',
  // ── Networking ────────────────────────────────────────────────
  'tcp','udp','dns','http','https','ftp','ssh','vpn','firewall','cdn',
]);

/**
 * Words that pass stopword filter but are meaningless as ATS keywords.
 * These are overly generic in a professional/JD context.
 */
const NOISE_WORDS = new Set([
  'work','works','working','ensure','ensures','ensuring','provide','provides',
  'providing','support','supports','supporting','maintain','maintains',
  'understand','understands','understanding','include','includes','including',
  'require','requires','required','prefer','preferred','demonstrate',
  'apply','utilize','enable','enables','drive','drives','deliver','delivers',
  'define','defines','follow','follows','meet','meets','take','takes',
  'bring','brings','contribute','contributes','become','becomes','identify',
  'perform','performs','implement','implements','execute','executes',
  'coordinate','communicate','collaborate','participate','engage','complete',
  'focus','learn','grows','growing','related','various','multiple','different',
  'strong','excellent','good','great','high','low','fast','quick','large',
  'small','complex','simple','key','critical','important','relevant',
  'current','new','existing','additional','significant','effective','efficient',
  'successful','responsible','comfortable','familiar','dedicated','motivated',
  'passionate','dynamic','innovative','collaborative','proactive',
  'role','position','opportunity','member','area','environment','solution',
  'problem','issue','task','process','tool','platform','technology',
  'experience','knowledge','ability','background','proficiency','capacity',
  'year','years','month','months','time','period','level','type','kind',
  'way','approach','method','practice','standard','requirement','qualification',
  'candidate','individual','person','company','organization','business',
  'client','customer','industry','sector','domain','market','product',
  'service','result','outcome','goal','objective','target','priority',
  'direction','strategy','vision','mission','value','benefit','advantage',
  'plus','must','able','need','needs','nice','day','days','across','within',
  'without','detail','oriented','driven','forward','thinking','fast',
  'basis','manner','hands','mindset','passion','drive','team','teams',
]);

/**
 * Normalizes text — lowercases and preserves special tech terms.
 * @param {string} text
 * @returns {string}
 */
export function normalizeText(text) {
  return text
    .toLowerCase()
    .replace(/c\+\+/g, 'cplusplus')
    .replace(/c#/g, 'csharp')
    .replace(/\.net\b/g, 'dotnet')
    .replace(/node\.js/g, 'nodejs')
    .replace(/next\.js/g, 'nextjs')
    .replace(/nuxt\.js/g, 'nuxtjs')
    .replace(/vue\.js/g, 'vuejs')
    .replace(/react\.js/g, 'reactjs')
    .replace(/ci\/cd/g, 'cicd')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Tokenizes text — removes stopwords, noise words, pure numbers, short tokens.
 * @param {string} text
 * @returns {string[]}
 */
export function tokenize(text) {
  return normalizeText(text)
    .split(' ')
    .filter((word) => {
      if (word.length < MIN_KEYWORD_LENGTH) return false;
      if (/^\d+$/.test(word)) return false;
      if (STOPWORDS.has(word)) return false;
      if (NOISE_WORDS.has(word)) return false;
      return true;
    });
}

/**
 * Extracts bigrams from tokens.
 * A bigram qualifies only if at least one word is a PROFESSIONAL_TERM,
 * which prevents junk bigrams like "strong communication skills".
 * @param {string[]} tokens
 * @returns {string[]}
 */
export function extractNgrams(tokens) {
  const bigrams = [];
  for (let i = 0; i < tokens.length - 1; i++) {
    const w1 = tokens[i];
    const w2 = tokens[i + 1];
    // At least one word must be a known professional term
    if (PROFESSIONAL_TERMS.has(w1) || PROFESSIONAL_TERMS.has(w2)) {
      bigrams.push(`${w1} ${w2}`);
    }
  }
  return [...tokens, ...bigrams];
}

/**
 * Computes term frequency map.
 * @param {string[]} tokens
 * @returns {Map<string, number>}
 */
export function computeFrequency(tokens) {
  const freq = new Map();
  for (const token of tokens) {
    freq.set(token, (freq.get(token) || 0) + 1);
  }
  return freq;
}
