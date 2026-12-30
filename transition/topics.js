/* EB to EB transition roles and topics, shared by the transition page and the MC overview. */
window.TR_ROLES = [
  {id:'ogv', emoji:'🌍', name:'LCVP oGV', desc:'Outgoing volunteer exchange'},
  {id:'ogt', emoji:'💼', name:'LCVP oGT', desc:'Outgoing talent exchange'},
  {id:'igv', emoji:'🏠', name:'LCVP iCX', desc:'Incoming exchange (iGV, iGTa, iGTe)'},
  {id:'mkt', emoji:'📣', name:'LCVP MKT', desc:'Marketing & attraction'},
  {id:'tm', emoji:'🔁', name:'LCVP TM', desc:'Talent management / membership experience'},
  {id:'fnl', emoji:'💰', name:'LCVP F&L', desc:'Finance & legal'},
];

window.TR_TOPICS = {
  ogv: [
    {t:'Role & personal kickstart', b:[
      'Share your "why" as VP and what you most want transitioned; agree dates for every transition conversation.',
      'Review the full oGV VP job description — weekly, monthly and quarterly responsibilities.',
      'Set the shared calendar through 31 Jan and agree who owns what until then.'
    ]},
    {t:'Personal development', swot:true, b:[
      'Run a strengths/weaknesses assessment and a leadership-style assessment on yourself.',
      'Turn the results into your own personal SWOT (below) and term goals.'
    ]},
    {t:'Program basics & customer flow', note:'Before you fill this in: open EXPA together and go through every step of the funnel, month by month, and the strategies that were implemented this term. Use the previous planning sheet to check what was planned against what happened.', b:[
      'Know the oGV value proposition, portfolio, subproducts and pricing.',
      'Walk every stage of the customer flow (SU → APL → APD → RE → FIN → CO) and what AIESEC\'s role is at each one.'
    ]},
    {t:'Market & IR', b:[
      'Your LC\'s university allocation, and which markets actually convert for oGV.',
      'Current oGV IR partners: who they are, what\'s working, what to cut or pursue for LC2LC.',
      'The SnD (supply & demand) logic behind choosing a partner.'
    ]},
    {t:'Standards & conversion', img:{src:'exchange-standards.png', alt:'The 18 exchange standards: preparation standards #1–#8, experience standards #9–#17, post-experience standard #18', caption:'The 18 exchange standards. #1–#3 and #18 sit with the sending entity, #4–#17 with the host entity.'}, b:[
      'Exchange standards at preparation and at experience, and the EP touchpoints at each phase.',
      'What actually drives APD→RE and RE→CO conversion for oGV.'
    ]},
    {t:'Entity timeline, data & national tools', links:[{label:'CRM (automated)', desc:'The national CRM'},{label:'essence.aiesecmorocco.com', url:'https://essence.aiesecmorocco.com'},{label:'intel.aiesecmorocco.com', url:'https://intel.aiesecmorocco.com'}], b:[
      'Monthly focuses and performance peaks for oGV across the term.',
      'Where to pull data: EXPA, plus the national tools below.',
      'National CRM (automated): the current LCVP explains what it tracks and how the department uses it day to day.',
      'essence.aiesecmorocco.com: the current LCVP explains what to check there (sign-ups, campaigns, APDs) and how often.',
      'intel.aiesecmorocco.com: the current LCVP explains how to read the LC, university and penetration data.',
      'ECB/audit basics: the most common mistakes, and who to contact when something breaks.'
    ]},
    {t:'Synergies', links:[{label:'PDP tool', url:'https://docs.google.com/spreadsheets/d/1QhxubRWvNoIxsVxGr8R9aPepZORrKFrO3PVcX7B49OA/edit?usp=sharing', desc:'Make a copy for each MM: first O2O, then SMART personal and professional goals'}], b:[
      'MKT: campaign targeting and pre-attraction alignment.',
      'MXP: PDP (tool below), MX standards, NMS, TC allocation.'
    ]},
    {t:'Network', b:[
      'Why and how to cooperate with other LCs, and how to exploit the cluster.',
      'What your MCVP can support with, and how to actually use that support.'
    ]},
  ],
  ogt: [
    {t:'Role & personal kickstart', b:[
      'Share your "why" as VP and what you most want transitioned; agree dates for every transition conversation.',
      'Review the full oGT VP job description — weekly, monthly and quarterly responsibilities.',
      'Set the shared calendar through 31 Jan and agree who owns what until then.'
    ]},
    {t:'Personal development', swot:true, b:[
      'Run a strengths/weaknesses assessment and a leadership-style assessment on yourself.',
      'Turn the results into your own personal SWOT (below) and term goals.'
    ]},
    {t:'Program basics & customer flow', note:'Before you fill this in: open EXPA together and go through every step of the funnel, month by month, and the strategies that were implemented this term. Use the previous planning sheet to check what was planned against what happened.', b:[
      'Know the oGT value proposition, subproducts and pricing.',
      'Walk every stage of the customer flow (SU → APL → APD → RE → FIN → CO) and what AIESEC\'s role is at each one.'
    ]},
    {t:'Market & IR', b:[
      'Your LC\'s university allocation, and which markets actually convert for oGT.',
      'Current oGT IR partners: who they are, what\'s working, what to cut or pursue for LC2LC.',
      'The SnD (supply & demand) logic behind choosing a partner.'
    ]},
    {t:'Standards & conversion', img:{src:'exchange-standards.png', alt:'The 18 exchange standards: preparation standards #1–#8, experience standards #9–#17, post-experience standard #18', caption:'The 18 exchange standards. #1–#3 and #18 sit with the sending entity, #4–#17 with the host entity.'}, b:[
      'CV writing and matching — the points to check when matching a profile to an opportunity.',
      'Exchange standards at preparation and at experience, and what drives APD→RE and RE→CO conversion for oGT.'
    ]},
    {t:'Entity timeline, data & national tools', links:[{label:'CRM (automated)', desc:'The national CRM'},{label:'essence.aiesecmorocco.com', url:'https://essence.aiesecmorocco.com'},{label:'intel.aiesecmorocco.com', url:'https://intel.aiesecmorocco.com'}], b:[
      'Monthly focuses and performance peaks for oGT across the term.',
      'Where to pull data: EXPA, plus the national tools below.',
      'National CRM (automated): the current LCVP explains what it tracks and how the department uses it day to day.',
      'essence.aiesecmorocco.com: the current LCVP explains what to check there (sign-ups, campaigns, APDs) and how often.',
      'intel.aiesecmorocco.com: the current LCVP explains how to read the LC, university and penetration data.',
      'ECB/audit basics: the most common mistakes, and who to contact when something breaks.'
    ]},
    {t:'Synergies', links:[{label:'PDP tool', url:'https://docs.google.com/spreadsheets/d/1QhxubRWvNoIxsVxGr8R9aPepZORrKFrO3PVcX7B49OA/edit?usp=sharing', desc:'Make a copy for each MM: first O2O, then SMART personal and professional goals'}], b:[
      'MKT: campaign targeting and pre-attraction alignment.',
      'MXP: PDP (tool below), MX standards, NMS, TC allocation.'
    ]},
    {t:'Network', b:[
      'Why and how to cooperate with other LCs, and how to exploit the cluster.',
      'What your MCVP can support with, and how to actually use that support.'
    ]},
  ],
  igv: [
    {t:'Role & personal kickstart', b:[
      'Share your "why" and what you want transitioned; agree the transition calendar through 31 Jan.',
      'Review the full iCX VP job description — weekly, monthly, quarterly responsibilities.'
    ]},
    {t:'Personal development', swot:true, b:[
      'Run a strengths/weaknesses assessment and a leadership-style assessment on yourself.',
      'Turn the results into your own personal SWOT (below) and term goals.'
    ]},
    {t:'Program basics & customer flow', note:'Before you fill this in: open EXPA together and go through every step of the funnel, month by month, and the strategies that were implemented this term. Use the previous planning sheet to check what was planned against what happened.', b:[
      'iGV and Global Home value propositions, and the legalities that come with Global Home.',
      'Your local market, customer persona and the full customer flow for incoming exchange (Opens → APL → ACC → APD → RE → FIN → CO).'
    ]},
    {t:'Sales knowledge (host side)', b:[
      'Pre-attraction market research (BANT) and the first-contact / follow-up routine with enablers.',
      'Partner standards at preparation and at experience, and how to track them.',
      'Legalities: contracts with enablers, documents for host families.'
    ]},
    {t:'Standards & SD knowledge (EP side)', img:{src:'exchange-standards.png', alt:'The 18 exchange standards: preparation standards #1–#8, experience standards #9–#17, post-experience standard #18', caption:'The 18 exchange standards. #1–#3 and #18 sit with the sending entity, #4–#17 with the host entity.'}, b:[
      'Current IR partners and the LC2LC standards you\'re expected to deliver.',
      'The selection funnel: APL → interview → ACC → APD.',
      'Host-entity standards #4–#17 (expectations setting, visa, arrival, accommodation, first day of work…): who delivers each one and how it\'s tracked.'
    ]},
    {t:'Entity timeline, data & national tools', links:[{label:'CRM (automated)', desc:'The national CRM'},{label:'essence.aiesecmorocco.com', url:'https://essence.aiesecmorocco.com'},{label:'intel.aiesecmorocco.com', url:'https://intel.aiesecmorocco.com'}], b:[
      'Monthly focuses and performance peaks for iCX.',
      'Where to pull data: EXPA, plus the national tools below.',
      'National CRM (automated): the current LCVP explains what it tracks and how the department uses it day to day.',
      'essence.aiesecmorocco.com: the current LCVP explains what to check there (sign-ups, campaigns, APDs) and how often.',
      'intel.aiesecmorocco.com: the current LCVP explains how to read the LC, university and penetration data.',
      'Audit basics for incoming exchange, and who to contact when something breaks.'
    ]},
    {t:'Synergies', links:[{label:'PDP tool', url:'https://docs.google.com/spreadsheets/d/1QhxubRWvNoIxsVxGr8R9aPepZORrKFrO3PVcX7B49OA/edit?usp=sharing', desc:'Make a copy for each MM: first O2O, then SMART personal and professional goals'}], b:[
      'Finance: both the sales side and the SD side of iCX.',
      'MXP: PDP (tool below), MX standards, NMS, TC allocation.',
      'The internal Sales ↔ SD handoff inside your own area.'
    ]},
    {t:'Network', b:[
      'Cooperation with other LCs and with the MC.'
    ]},
  ],
  mkt: [
    {t:'Role & personal kickstart', b:[
      'Share your "why" and what you want transitioned; agree the transition calendar through 31 Jan.',
      'Review the full MKT VP job description.'
    ]},
    {t:'Customer flow & market', b:[
      'The full customer flow seen from the marketing side.',
      'Your local university market and UR (university relations) history.',
      'How to build and use a customer persona.'
    ]},
    {t:'Pre-attraction', b:[
      'Competitor mapping, and market research on size, segments and trends.',
      'What past SU/APL/APD data actually says about which markets and channels convert.'
    ]},
    {t:'Attraction execution', b:[
      'Offline attraction: class shouts, URs, sales points, events.',
      'Online attraction: channels, PR, brand advocacy.',
      'Lead nurturing through the funnel.'
    ]},
    {t:'Tracking & tools', b:[
      'What MKT data to track and with which tools/CRM.',
      'How to read conversions, and spot a bad one early.'
    ]},
    {t:'Synergies', b:[
      'oGV & oGT (campaign targeting), Finance (investment ROI), FOM/MOGX, MXP, Admissions.'
    ]},
    {t:'Network', b:[
      'Cooperation with other LCs and with the MC.'
    ]},
  ],
  tm: [
    {t:'Role & personal kickstart', b:[
      'Share your "why" and what you want transitioned; agree the transition calendar through 31 Jan.',
      'Review the full TM/MXP VP job description — LEADs and LAGs to track.'
    ]},
    {t:'MXP fundamentals', b:[
      'What membership experience actually covers, and the MXP funnel — recruitment vs. pipeline.',
      'How productivity is tracked, individually and by area.'
    ]},
    {t:'ADM & onboarding', b:[
      'Admission SOPs, the interview framework, and what a "good profile" looks like.',
      'How to plan onboarding and downscale it to team leaders.'
    ]},
    {t:'Standards & development', b:[
      'The MX standards delivery routine.',
      'The difference between O2O and PDP review, and how to run both well.',
      'LEC/NEC planning, and the R&R criteria for your LC.'
    ]},
    {t:'Measurement', b:[
      'NPS, LPS and NMS: what each one measures, and how to act on the results.'
    ]},
    {t:'Exit & retention', b:[
      'Exit O2O practice, and what "recoverable" actually looks like.',
      'What a healthy exit rate looks like for your LC.'
    ]},
    {t:'Synergies', b:[
      'MKT (admission), OPS, the OD corner (LCP–FIN–MXP), and LCP directly.'
    ]},
    {t:'Network', b:[
      'Cooperation with other LCs and with the MC.'
    ]},
  ],
  fnl: [
    {t:'Role & personal kickstart', b:[
      'Share your "why" and what you want transitioned; agree the transition calendar through 31 Jan.',
      'Review the full F&L VP job description.'
    ]},
    {t:'Financial fundamentals', b:[
      'The AIESEC financial model.',
      'Your LC\'s current cash position — revenues, costs, internal and external debt.',
      'The financial standards you\'re responsible for implementing.'
    ]},
    {t:'Legalities & accounting', b:[
      'AEPP/APIP, national contracts, the Internal Compendium.',
      'What needs accounting every month, by when, and how verbali work.'
    ]},
    {t:'Reporting & analysis', b:[
      'GFB and the entity report.',
      'The core indicators: cash flow, P&L, NPM, equity, ROI, debt.'
    ]},
    {t:'Budgeting & investment', b:[
      'How to build a budget — contribution, minimums, cash vs. accrual.',
      'Investment types, and the risk-management logic behind them (the Risk Matrix).'
    ]},
    {t:'Auditing', b:[
      'What an audit actually checks, the most common compliance issues, and how to run one with your predecessor.'
    ]},
    {t:'Synergies', b:[
      'oGV, oGT, MKT, iGV — shared SOPs, bottlenecks and legalities per product.',
      'The OD corner with LCP and MXP.'
    ]},
    {t:'Network', b:[
      'Cooperation with other LCs and with the MC.'
    ]},
  ],
};

/* ================= JOB DESCRIPTIONS ================= */
// flat: simple list of responsibilities. grouped: {h:heading, points:[...]} sections for richer JDs.
