'use strict';

/** Phrases in article bodies → hub pages (extensionless URLs). */
const HUB_PHRASE_LINKS = [
  { phrase: 'Asian handicap', path: '/sports-betting' },
  { phrase: 'live baccarat', path: '/live-casino' },
  { phrase: 'live dealer', path: '/live-casino' },
  { phrase: 'wagering requirements', path: '/promotions' },
  { phrase: 'welcome bonus', path: '/promotions' },
  { phrase: 'DuitNow', path: '/payments' },
  { phrase: 'Touch ’n Go', path: '/payments' },
  { phrase: 'withdrawal', path: '/payments' },
  { phrase: 'RTP', path: '/slots' },
  { phrase: 'slot volatility', path: '/slots' },
  { phrase: 'responsible gambling', path: '/responsible-gambling' },
  { phrase: 'RNG', path: '/licensing' },
  { phrase: 'KYC', path: '/help' },
];

const EEAT_EXTERNAL_REFS = [
  { href: 'https://www.ecogra.org', label: 'eCOGRA', note: 'accredited testing and player protection' },
  { href: 'https://www.gaminglabs.com', label: 'GLI', note: 'game and RNG laboratory testing' },
  { href: 'https://www.begambleaware.org', label: 'BeGambleAware', note: 'free support and safer play tools' },
  { href: 'https://www.gamblingtherapy.org', label: 'Gambling Therapy', note: 'multilingual counselling' },
  { href: 'https://www.ncpgambling.org', label: 'NCPG', note: 'US national helpline resources' },
  { href: 'https://www.mga.org.mt', label: 'Malta Gaming Authority', note: 'licensing and compliance hub' },
];

const HUB_CROSS_NAV = [
  { href: '/', label: 'Home review' },
  { href: '/slots', label: 'Slots hub' },
  { href: '/live-casino', label: 'Live casino' },
  { href: '/sports-betting', label: 'Sports betting' },
  { href: '/payments', label: 'Payments' },
  { href: '/promotions', label: 'Promotions' },
  { href: '/licensing', label: 'Licensing & trust' },
  { href: '/news/', label: 'News library' },
  { href: '/authors/', label: 'Authors' },
  { href: '/editorial-policy', label: 'Editorial policy' },
  { href: '/responsible-gambling', label: 'Responsible gambling' },
];

/** Featured news articles per hub page basename */
const HUB_FEATURED_ARTICLES = {
  'index.html': [
    { slug: 'how-to-create-a-longf88-account-beginner-step-by-step-tutorial', title: 'Create a LongFu88 account' },
    { slug: 'duitnow-vs-touch-n-go-vs-crypto-which-casino-payment-method-is-actually-faster', title: 'DuitNow vs TNG vs crypto' },
    { slug: 'beginners-guide-to-live-baccarat-on-longf88', title: 'Live baccarat primer' },
    { slug: 'asian-handicap-betting-explained-in-easy-terms', title: 'Asian handicap explained' },
  ],
  'payments.html': [
    { slug: 'duitnow-vs-touch-n-go-vs-crypto-which-casino-payment-method-is-actually-faster', title: 'Compare ASEAN payment speeds' },
    { slug: 'step-by-step-guide-connecting-local-e-wallets-for-instant-platform-deposits', title: 'Connect local e-wallets' },
    { slug: 'how-to-withdraw-casino-winnings-faster-and-more-securely', title: 'Withdraw winnings faster' },
    { slug: 'common-reasons-casino-withdrawals-get-delayed-on-gaming-platforms', title: 'Why withdrawals delay' },
  ],
  'slots.html': [
    { slug: 'what-is-rtp-in-slot-games-and-why-players-care-about-it', title: 'What is RTP?' },
    { slug: 'smooth-play-or-big-swings-choosing-slot-volatility-on-longf88', title: 'Choose slot volatility' },
    { slug: 'are-bonus-buy-features-worth-trying-on-longf88-slot-games', title: 'Bonus buys worth it?' },
    { slug: 'top-slot-games-players-are-spinning-on-longf88-in-2026', title: 'Top slots in 2026' },
  ],
  'live-casino.html': [
    { slug: 'beginners-guide-to-live-baccarat-on-longf88', title: 'Beginner live baccarat' },
    { slug: 'behind-the-scenes-how-live-dealer-casinos-actually-stream-hd-tables', title: 'How HD streams work' },
    { slug: 'digital-table-game-etiquette-a-guide-to-playing-smoothly', title: 'Table etiquette' },
    { slug: 'zero-lag-wagering-stream-optimization-tips-for-mobile-live-dealer-casino-lobbies', title: 'Mobile stream tips' },
  ],
  'sports-betting.html': [
    { slug: 'asian-handicap-betting-explained-in-easy-terms', title: 'Asian handicap basics' },
    { slug: 'football-betting-for-beginners-simple-tips-to-start-smarter', title: 'Football betting 101' },
    { slug: 'live-betting-vs-traditional-betting-which-one-fits-your-style', title: 'Live vs pre-match' },
    { slug: 'cracking-the-spread-advanced-asian-handicap-tactics', title: 'Advanced handicap tactics' },
  ],
  'promotions.html': [
    { slug: 'longf88-welcome-bonus-guide-for-new-casino-players', title: 'Welcome bonus guide' },
    { slug: 'demystifying-rollover-and-wagering-requirements-turning-points-into-payouts', title: 'Wagering requirements' },
    { slug: 'how-wagering-requirements-affect-your-casino-bonuses', title: 'How wagering affects bonuses' },
    { slug: 'the-beginners-mistake-that-makes-welcome-bonuses-useless', title: 'Bonus mistakes to avoid' },
  ],
  'licensing.html': [
    { slug: 'how-to-identify-whether-an-online-casino-platform-is-trustworthy', title: 'Spot trustworthy platforms' },
    { slug: '5-red-flags-that-usually-expose-a-fake-online-casino-platform', title: 'Fake casino red flags' },
    { slug: 'behind-the-math-how-random-number-generators-secure-fair-play-in-online-slot', title: 'RNG fairness' },
    { slug: 'online-casino-security-tips-every-player-should-follow', title: 'Security checklist' },
  ],
  'help.html': [
    { slug: 'longf88-login-problems-heres-how-to-fix-common-issues', title: 'Fix login problems' },
    { slug: 'longf88-login-errors-explained-causes-fixes-and-prevention-tips', title: 'Login errors explained' },
    { slug: 'how-to-create-a-longf88-account-beginner-step-by-step-tutorial', title: 'Account setup walkthrough' },
    { slug: 'important-details-new-players-should-understand-before-joining-longf88', title: 'Before you join' },
  ],
  'responsible-gambling.html': [
    { slug: 'responsible-gambling-habits-for-online-casino-players', title: 'Responsible habits' },
    { slug: 'how-smart-players-set-gambling-limits-without-ruining-the-fun', title: 'Set limits' },
    { slug: 'the-golden-rule-of-gaming-budgeting-for-online-games', title: 'Budgeting rule' },
    { slug: 'the-tilt-antidote-cognitive-strategies-to-avoid-emotional-chasing', title: 'Avoid tilt chasing' },
  ],
};

function eeatSourcesHtml(depthPrefix) {
  const p = depthPrefix || '/';
  const items = EEAT_EXTERNAL_REFS.map(
    (r) =>
      `<li><a href="${r.href}" target="_blank" rel="nofollow noopener noreferrer">${r.label}</a> — ${r.note}</li>`,
  ).join('\n                    ');
  return `<aside class="eeat-sources prose" aria-label="Independent references">
                    <h2 class="eeat-sources__title">Independent references</h2>
                    <p class="eeat-sources__intro">We cite recognised labs, regulators and counselling organisations. Compare their guidance with what you see inside LongFu88.</p>
                    <ul class="eeat-sources__list">
                    ${items}
                    </ul>
                    <p class="eeat-sources__meta"><a href="${p}editorial-policy">How we research</a> · <a href="${p}authors/">Meet the team</a></p>
                </aside>`;
}

function articleContextNavHtml() {
  const hubLinks = [
    ['/', 'Home review'],
    ['/payments', 'Payments & withdrawals'],
    ['/slots', 'Slots'],
    ['/live-casino', 'Live casino'],
    ['/sports-betting', 'Sports betting'],
    ['/promotions', 'Promotions'],
    ['/licensing', 'Licensing & trust'],
    ['/responsible-gambling', 'Responsible gambling'],
    ['/news/', 'Full news library'],
  ];
  const lis = hubLinks.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join('\n          ');
  const ext = EEAT_EXTERNAL_REFS.slice(0, 4)
    .map(
      (r) =>
        `<li><a href="${r.href}" target="_blank" rel="nofollow noopener noreferrer">${r.label}</a></li>`,
    )
    .join('\n          ');
  return `<nav class="article-context-nav" aria-label="Related longf88.com guides">
          <h2 class="article-context-nav__title">Explore related hubs</h2>
          <ul class="article-context-nav__list">
          ${lis}
          </ul>
        </nav>
        <aside class="article-eeat-refs" aria-label="External trust sources">
          <h2 class="article-eeat-refs__title">External references</h2>
          <ul class="article-eeat-refs__list">
          ${ext}
          </ul>
          <p class="article-eeat-refs__more"><a href="/editorial-policy">Editorial standards</a> · <a href="/authors/">Authors</a></p>
        </aside>`;
}

function hubCrosslinksBlock(fileName) {
  const featured = HUB_FEATURED_ARTICLES[fileName] || HUB_FEATURED_ARTICLES['index.html'];
  const navItems = HUB_CROSS_NAV.map(
    (l) => `<li><a href="${l.href}">${l.label}</a></li>`,
  ).join('\n                    ');
  const articleItems = featured
    .map((a) => `<li><a href="/news/${a.slug}/">${a.title}</a></li>`)
    .join('\n                    ');
  return `<!-- hub-crosslinks:start -->
        <section class="section hub-crosslinks" aria-labelledby="hub-crosslinks-title">
            <div class="container">
                <h2 id="hub-crosslinks-title" class="section__title">Continue on longf88.com</h2>
                <div class="hub-crosslinks__grid">
                    <nav class="hub-crosslinks__panel" aria-label="Site hubs">
                        <h3 class="hub-crosslinks__label">Player hubs</h3>
                        <ul class="hub-crosslinks__list">
                    ${navItems}
                        </ul>
                    </nav>
                    <nav class="hub-crosslinks__panel" aria-label="Featured articles">
                        <h3 class="hub-crosslinks__label">Featured guides</h3>
                        <ul class="hub-crosslinks__list">
                    ${articleItems}
                        </ul>
                    </nav>
                </div>
                ${eeatSourcesHtml('/')}
            </div>
        </section>
        <!-- hub-crosslinks:end -->`;
}

const ARTICLE_CONTEXT_MARKER = '<!-- article-context-nav:start -->';

module.exports = {
  HUB_PHRASE_LINKS,
  EEAT_EXTERNAL_REFS,
  HUB_CROSS_NAV,
  HUB_FEATURED_ARTICLES,
  eeatSourcesHtml,
  articleContextNavHtml,
  hubCrosslinksBlock,
  ARTICLE_CONTEXT_MARKER,
};