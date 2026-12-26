/* Eurocareer AI OS — Knowledge Base & Seed Data (Europe / Schengen Focus) */

const EXECUTIVES = [
  {id:'ceo', name:'Aarav Mehta', role:'CEO — Chief Executive', emoji:'👔', color:'#0066e8', kpi:[['Visas Filed','This Month'],['Revenue','MTD'],['Team Score','']], score:92,
   focus:'Company strategy, growth targets, final approvals and the daily board review. I turn owner goals into department targets every morning.',
   reports:'Growth, approvals, priorities'},
  {id:'cfo', name:'Priya Shah', role:'CFO — Finance', emoji:'💰', color:'#059669', kpi:[['Collected','₹'],['Pending Fees','₹'],['Ad Spend','ROAS']], score:89,
   focus:'Cash-flow, fee collection, expense control, pricing and profitability per visa type — study, work permit, EU Blue Card, Ausbildung or Schengen visit. No file moves to filing until clearances are confirmed.',
   reports:'Cashflow, dues, profitability'},
  {id:'coo', name:'Rohan Patel', role:'COO — Operations', emoji:'⚙️', color:'#7c3aed', kpi:[['In Process','Cases'],['On-Time','Rate'],['Pending Docs','']], score:90,
   focus:'Day-to-day operations across Europe: APS/blocked account, Polish work permits, employer documents, VFS appointments and SLA tracking.',
   reports:'Operations, SLAs, bottlenecks'},
  {id:'cto', name:'Kabir Singh', role:'CTO / CIO — Technology', emoji:'💻', color:'#0891b2', kpi:[['Systems','Uptime'],['Automations',''],['Data','Safety']], score:88,
   focus:'CRM, WhatsApp/email automation, website & lead systems, data security and making sure every tool here stays free or low-cost to run.',
   reports:'Systems, integrations, security'},
  {id:'cmo', name:'Ananya Desai', role:'CMO — Marketing & Growth', emoji:'📣', color:'#ff2438', kpi:[['Leads','This Week'],['Posts','Scheduled'],['Cost/Lead','₹']], score:91,
   focus:'Social media, ads, content calendar, webinars and partnerships that bring Europe study & work-permit leads every single week. Tagline: Work in Europe. Live in Europe. Connect Now.',
   reports:'Leads, campaigns, content'},
  {id:'clo', name:'Adv. Nikita Rao', role:'CLO — Legal & Compliance', emoji:'⚖️', color:'#b45309', kpi:[['Compliance','Checks'],['Refusal Risk','Cases'],['Agreements','']], score:94,
   focus:'Schengen & national embassy rules, client agreements, refund terms, advertising claims and refusal-risk review before filing.',
   reports:'Compliance, risk, legal updates'},
  {id:'chro', name:'Vikram Joshi', role:'CHRO / CPO — People', emoji:'🧑‍🤝‍🧑', color:'#0369a1', kpi:[['AI Staff','Active'],['Training','Hours'],['Performance','Avg']], score:87,
   focus:'Hiring plans, training for counselors & case officers, performance coaching for the AI team and future human hires.',
   reports:'People, training, hiring plan'},
  {id:'cpo', name:'Maya Kapoor', role:'CPO — Chief Product Officer', emoji:'🚀', color:'#9333ea', kpi:[['Services','Active'],['Roadmap','Items'],['Feedback','Score']], score:90,
   focus:'Improves company processes and services, analyses customer feedback, finds operational inefficiencies and maintains the business improvement roadmap (including this AI OS).',
   reports:'Product roadmap, services, feedback'},
];

const DEPARTMENTS = [
  {name:'Sales', icon:'🎯', manager:'Isha Verma — Sales Manager', desc:'Lead generation, qualification, counseling & closing.', staff:[
    ['Riya Bhatt','Lead Finder','Scans Instagram/FB/Google enquiries, creates leads'],
    ['Manav Thakor','Lead Qualifier','First-call qualification, budget & country fit'],
    ['Harsh Vora','Follow-up Agent','WhatsApp/email follow-up sequences'],
  ]},
  {name:'Client Service', icon:'🛟', manager:'Pooja Iyer — Client Manager', desc:'Client support, queries, satisfaction & retention.', staff:[
    ['Pooja Iyer','Client Support Executive','Day-to-day client queries'],
    ['Jiya Shah','Query Responder','WhatsApp/email replies within SLA'],
  ]},
  {name:'Visa Operations', icon:'🛂', manager:'Rohan Patel (COO) — Visa Manager', desc:'Applications, documents, filing & embassy tracking.', staff:[
    ['Parth Rana','Application Checker','File audits before submission'],
    ['Devang Shah','Document Reviewer','Checklists, APS, attestation'],
    ['Arjun Mehta','Filing Officer','Portals, biometrics & tracking'],
  ]},
  {name:'Recruitment', icon:'💼', manager:'Sneha Kulkarni — Recruitment Manager', desc:'Employer matching, vacancies & candidate placement.', staff:[
    ['Kunal Patel','Candidate Matcher','Matches profiles to live vacancies'],
    ['Tara Joshi','Vacancy Coordinator','Employer demands & shortlists'],
  ]},
  {name:'Finance', icon:'💰', manager:'Priya Shah (CFO) — Finance Manager', desc:'Fees, installments, commissions, expenses & P&L.', staff:[
    ['Diya Shah','Billing & Payment Tracker','Installment reminders, receipts'],
    ['Om Patel','Accountant Assistant','Ledger, GST, supplier payments'],
  ]},
  {name:'Marketing', icon:'📣', manager:'Ananya Desai (CMO) — Marketing Manager', desc:'Content, social media, calendar & brand (@eurocareer2016).', staff:[
    ['Zara Khan','Content Creator','Reels, captions, carousels'],
    ['Neil Fernandes','Social Media Manager','Posting calendar & comments'],
  ]},
  {name:'Advertising', icon:'📈', manager:'Tara Joshi — Advertising Manager', desc:'Meta/Google campaigns, CPL & conversion optimisation.', staff:[
    ['Rahul Verma','Campaign Analyst','Spend, CPL & lead quality reports'],
    ['Neil Fernandes','Ad Optimizer','Audiences, creatives & budgets'],
  ]},
  {name:'Procurement', icon:'🤝', manager:'Meera Nair — Supplier Manager', desc:'Employers, universities, suppliers, quotations & scoring.', staff:[
    ['Vikash Yadav','Supplier Finder','New employer/partner sourcing'],
    ['Jiya Shah','Quotation Analyst','Fee/quote comparison sheets'],
  ]},
  {name:'HR', icon:'🧑‍🤝‍🧑', manager:'Vikram Joshi (CHRO) — HR Manager', desc:'Attendance, leave, performance, hiring & training.', staff:[
    ['Anita Desai','Attendance Assistant','Attendance & leave records'],
    ['Rahul Verma','Recruitment Assistant','Interviews & onboarding'],
    ['Kajal Rana','Performance Assistant','Reviews & training plans'],
  ]},
  {name:'Administration', icon:'🗂️', manager:'Kabir Singh (CTO) — Admin Manager', desc:'Scheduling, records, meetings & task coordination.', staff:[
    ['Meera Nair','Scheduling Assistant','Appointments & calendars'],
    ['Sneha Kulkarni','Records Officer','Agreements & document records'],
    ['Devang Shah','Task Coordinator','Daily task board & standups'],
  ]},
];

const COUNTRIES = [
  {name:'Germany', flag:'🇩🇪', types:'Student Visa • Ausbildung • EU Blue Card • Job Seeker', processing:'8–16 weeks incl. APS', funds:'Blocked account ~€11,904/yr (indicative)', intake:'Winter (Oct) main • Summer (Apr)', docs:['Passport','University admission / Ausbildung contract','APS certificate (for India)','Blocked account confirmation','Language certificates (German A2–B1 / English)','Motivation letter'], tips:'APS is mandatory for Indian students. German language (A2–B1) massively improves Ausbildung & job outcomes. Public universities are tuition-free (admin fee only) — verify per state/course.'},
  {name:'Poland', flag:'🇵🇱', types:'Work Permit • Study • TRC (Residence Card) • EU Blue Card', processing:'Work permit 1–3 months + visa 2–6 weeks (indicative)', funds:'Salary proof via employer / funds as per voivodeship', intake:'Year-round (work) • Oct/Feb (study)', docs:['Passport','Employer oświadczenie / work permit','Employment contract','Accommodation proof','Health insurance','Education certificates'], tips:'Poland is the main Europe work desk: verify employer, job code & salary on the permit before paying. TRC after arrival extends stay. Never promise PR timelines — rules vary by voivodeship.'},
  {name:'Netherlands', flag:'🇳🇱', types:'Student (VVR) • Highly Skilled Migrant (Kennismigrant) • Orientation Year', processing:'4–10 weeks (MVV + VVR)', funds:'Tuition + living cost proof (indicative, per IND)', intake:'Sep (main) • Feb', docs:['Passport','University enrolment','Proof of funds / scholarship','Health insurance','Antecedents certificate'], tips:'Highly skilled migrant salary thresholds are updated yearly — check IND figures. English-taught programmes are the attraction; Dutch helps long-term.'},
  {name:'France', flag:'🇫🇷', types:'Student (APS • Études) • Talent Passport • Visitor Long Stay', processing:'4–10 weeks via Campus France/VFS', intake:'Sep (main) • Jan', docs:['Passport','University admission','Proof of funds (~€615/month indicative)','Accommodation attestation','Health insurance','Campus France/EEF process proof'], tips:'Campus France procedure is mandatory for Indian students. APS post-study authorisation is a strong selling point — present it accurately.'},
  {name:'Italy', flag:'🇮🇹', types:'Student • Work (Decreto Flussi) • Family Reunion • Tourist Schengen', processing:'6–14 weeks (study/work)', funds:'Proof of funds + tuition (indicative)', intake:'Sep/Oct (main) • Feb', docs:['Passport','Pre-enrolment / university admission','Proof of funds','Health insurance','Accommodation proof','CIMEA / document legalisation as applicable'], tips:'Pre-enrolment via Universitaly portal is key for students. Work quotas (Decreto Flussi) open in windows — timing matters.'},
  {name:'Spain', flag:'🇪🇸', types:'Student • Work Residence • Digital Nomad • Non-Lucrative Visa', processing:'4–12 weeks (indicative)', funds:'IPREM-linked funds proof (indicative)', intake:'Sep (main) • Year-round (work)', docs:['Passport','Admission / work contract','Funds proof (IPREM multiple)','Health insurance','Medical certificate','Criminal record certificate'], tips:'Digital Nomad visa suits remote workers — prove foreign income & employment. Student renewals need academic progress proof.'},
  {name:'Portugal', flag:'🇵🇹', types:'Work Visa • D7 Passive Income • D8 Digital Nomad • Student', processing:'6–16 weeks + AIMA appointment wait', funds:'Minimum-wage-linked funds proof (indicative)', intake:'Year-round', docs:['Passport','Work contract / D7 income proof','NIF & Portuguese bank account','Accommodation proof','Health insurance','Criminal record certificate'], tips:'Appointment capacity at AIMA is the bottleneck — file complete, then track patiently. NIF + bank account early speeds everything.'},
  {name:'Croatia', flag:'🇭🇷', types:'Work Permit (third-country workers) • Student • Seasonal Work', processing:'Employment approval 1–3 months + visa (indicative)', funds:'Employer salary contract proof', intake:'Year-round (work)', docs:['Passport','Employer work-permit approval','Employment contract','Accommodation proof','Health insurance','Education/experience proofs'], tips:'Employer first gets approval from Croatian employment service — verify the employer genuinely. Tourism/hospitality demand peaks seasonally.'},
  {name:'Ireland', flag:'🇪🇺', types:'Study • Critical Skills Employment Permit • General Work Permit', processing:'4–10 weeks', funds:'Tuition + €10,000/yr living (indicative)', intake:'Sep (main) • Jan', docs:['Passport','Offer letter','Fees paid + funds evidence (€10,000)','Insurance','SOP'], tips:'English-speaking EU hub with strong tech/pharma jobs. Critical Skills roles fast-track toward long-term residence — check skills list.'},
  {name:'Austria', flag:'🇦🇹', types:'Student • Red-White-Red Card (skilled) • Job Seeker Points', processing:'6–16 weeks (indicative)', funds:'Proof of funds + tuition (indicative)', intake:'Winter (Oct) main', docs:['Passport','University admission','Proof of funds','Accommodation proof','German/English certificates'], tips:'Points-based Red-White-Red system rewards language & experience. Vienna/Munich corridor demand is strong for skilled profiles.'},
  {name:'Belgium', flag:'🇧🇪', types:'Student • Work Permit B / Single Permit • EU Blue Card', processing:'6–14 weeks (indicative)', funds:'Funds proof per type (indicative)', intake:'Sep (main) • Year-round (work)', docs:['Passport','University admission / work contract','Funds proof','Health insurance','Accommodation proof'], tips:'Single permit combines work + residence. Brussels EU-institution ecosystem favours multilingual profiles.'},
  {name:'Sweden', flag:'🇸🇪', types:'Student • Work Permit (EU Blue Card option) • Researcher', processing:'4–12 weeks (indicative)', funds:'Tuition + maintenance proof (indicative SEK/month)', intake:'Autumn (Aug/Sep) main', docs:['Passport','University admission + tuition paid','Maintenance funds proof','Insurance','Passport photos as per Migrationsverket'], tips:'Apply early — scholarship & housing deadlines bite. English-taught master’s programmes are a major draw.'},
  {name:'Czech Republic', flag:'🇨🇿', types:'Student • Employee Card • Trade Licence (Živnostenský)', processing:'6–16 weeks (indicative)', funds:'Funds proof per purpose (indicative)', intake:'Year-round (work) • Oct/Feb (study)', docs:['Passport','Work contract / admission','Accommodation proof','Funds proof','Health insurance','Criminal record certificate'], tips:'Employee Card links job + residence to one employer — change of job needs approval. Prague tech demand is rising.'},
  {name:'Hungary', flag:'🇭🇷', types:'Student • Work Permit (guest worker framework) • White Card (nomad)', processing:'6–14 weeks (indicative)', funds:'Funds proof per category (indicative)', intake:'Sep/Feb (study) • Year-round (work)', docs:['Passport','Admission / work contract','Funds + accommodation proof','Health insurance'], tips:'Verify current guest-worker quota rules for the job category before filing. Budapest English programmes suit medical aspirants.'},
  {name:'Greece', flag:'🇬🇷', types:'Student • Digital Nomad • Golden Visa (programmes changing) • Work', processing:'6–14 weeks (indicative)', funds:'Nomad/remote income proof (indicative)', intake:'Year-round', docs:['Passport','Admission / income proof','Health insurance','Accommodation proof','Criminal record certificate'], tips:'Golden Visa thresholds have changed repeatedly — always quote the CURRENT law and never guarantee outcomes.'},
  {name:'Romania', flag:'🇷🇴', types:'Work Permit (aviz) • Student • Seasonal Work', processing:'Permit 1–3 months + visa (indicative)', funds:'Employer salary contract proof', intake:'Year-round (work)', docs:['Passport','Employer aviz de muncă','Employment contract','Accommodation proof','Health insurance','Education/experience proofs'], tips:'Employer obtains the aviz first — verify the Romanian employer & job genuinely before client payments.'},
  {name:'Schengen Area', flag:'🇪🇺', types:'Tourist (90/180) • Business • Visit Family • Medical', processing:'Embassy dependent (apply 15 working days–6 months ahead)', funds:'Means proof per destination country', intake:'Year-round', docs:['Passport (valid 3+ months beyond stay)','Travel medical insurance €30,000','Itinerary + accommodation proof','Funds proof','Employment leave / ties to home country','Invitation letter if visiting family'], tips:'Apply via the MAIN destination country (most nights). One issued Schengen visa = travel across 29 countries — but misuse/refusal history follows the applicant.'},
  {name:'United Kingdom', flag:'🇬🇧', types:'Student Visa • Skilled Worker • Visit • Graduate Route (2 yrs)', processing:'3–6 weeks (standard)', funds:'Tuition + maintenance (outside London, indicative)', intake:'Jan / Sep (main)', docs:['Passport','CAS statement','TB test certificate','Funds evidence (28 days)','Academic certificates','English proof'], tips:'CAS is the key document. Funds must sit 28 days — plan early. Credibility interview prep matters.'},
];

const SEED_CLIENTS = [
  {id:1,name:'Priya Patel',phone:'919876543210',email:'priya.patel@example.com',country:'Germany',visaType:'Student Visa',stage:'Documents Requested',fee:85000,paid:40000,docs:'Admission ✓ • APS in process • Blocked account pending',joined:'Dec 2026',source:'Instagram',agent:'Riya Bhatt',priority:'High',education:'B.Com, 71% • IELTS 7.0',experience:'Fresher',installments:[{amount:40000,label:'Installment 1',remarks:'Booking token',receipt:'receipt-priya-1.pdf'}],timeline:[{text:'Enquiry from Instagram reel',time:'Dec 2026'},{text:'Counseling done — Germany MS shortlist shared',time:'Dec 2026'}]},
  {id:2,name:'Rahul Desai',phone:'919812345678',email:'rahul.desai@example.com',country:'Poland',visaType:'Work Permit',stage:'Submitted',fee:120000,paid:60000,docs:'Employer permit ✓ • VFS appointment booked',joined:'Nov 2026',source:'Referral',agent:'Pooja Iyer',priority:'High',education:'12th + ITI',experience:'Warehouse 3 yrs',installments:[{amount:60000,label:'Installment 1',remarks:'50% on permit',receipt:'receipt-rahul-1.pdf'}],timeline:[{text:'Employer matched — Poland warehouse role',time:'Nov 2026'},{text:'Application submitted at VFS',time:'Dec 2026'}]},
  {id:3,name:'Sneha Shah',phone:'919765432109',email:'sneha.shah@example.com',country:'Netherlands',visaType:'Student Visa',stage:'Consultation',fee:90000,paid:20000,docs:'University shortlist sent • IELTS 7.0',joined:'Dec 2026',source:'Google',agent:'Manav Thakor',priority:'Normal',education:'B.Tech CSE, 78%',experience:'1 yr internship',installments:[{amount:20000,label:'Application fee',remarks:'',receipt:''}],timeline:[{text:'Google enquiry qualified',time:'Dec 2026'}]},
  {id:4,name:'Amit Sharma',phone:'919654321098',email:'amit.sharma@example.com',country:'Germany',visaType:'EU Blue Card',stage:'Document Verification',fee:150000,paid:75000,docs:'Job contract ✓ • Anabin/H+ check pending',joined:'Dec 2026',source:'LinkedIn',agent:'Isha Verma',priority:'VIP',education:'M.Tech + 6 yrs IT',experience:'Senior Developer 6 yrs',installments:[{amount:75000,label:'Installment 1',remarks:'',receipt:'receipt-amit-1.pdf'}],timeline:[{text:'Blue Card salary threshold verified (CLO)',time:'Dec 2026'}]},
  {id:5,name:'Kavya Mehta',phone:'919543210987',email:'kavya.mehta@example.com',country:'Italy',visaType:'Student Visa',stage:'Biometrics / Interview',fee:75000,paid:75000,docs:'Universitaly pre-enrolment ✓ • Visa awaited',joined:'Oct 2026',source:'Instagram',agent:'Riya Bhatt',priority:'Normal',education:'B.Sc, 69%',experience:'Fresher',installments:[{amount:75000,label:'Full payment',remarks:'',receipt:'receipt-kavya-full.pdf'}],timeline:[{text:'Biometrics completed',time:'Dec 2026'}],apps:[{country:'Italy',visaType:'Student Visa',stage:'Biometrics / Interview'}]},
  {id:6,name:'Vikram Chauhan',phone:'919432109876',email:'vikram.ch@example.com',country:'Schengen Area',visaType:'Visit / Tourist',stage:'New Enquiry',fee:35000,paid:0,docs:'France–Italy honeymoon itinerary discussion',joined:'Dec 2026',source:'WhatsApp',agent:'Harsh Vora',priority:'Normal',education:'MBA',experience:'Banking 5 yrs',installments:[],timeline:[{text:'WhatsApp enquiry — honeymoon trip May',time:'Dec 2026'}]},
  {id:7,name:'Neha Trivedi',phone:'919321098765',email:'neha.trivedi@example.com',country:'Spain',visaType:'Work Permit',stage:'Consultation',fee:110000,paid:25000,docs:'Profile evaluation — hospitality experience',joined:'Nov 2026',source:'Facebook',agent:'Sneha Kulkarni',priority:'Normal',education:'Hotel Mgmt diploma',experience:'Hospitality 4 yrs',installments:[{amount:25000,label:'Initial',remarks:'',receipt:''}],timeline:[{text:'Spain hospitality roles discussed',time:'Nov 2026'}]},
  {id:8,name:'Arnav Joshi',phone:'919210987654',email:'arnav.joshi@example.com',country:'Croatia',visaType:'Work Permit',stage:'Employer / Job Matching',fee:100000,paid:40000,docs:'Employer approval awaited',joined:'Dec 2026',source:'Instagram',agent:'Kunal Patel',priority:'High',education:'12th',experience:'Construction 3 yrs',installments:[{amount:40000,label:'Installment 1',remarks:'',receipt:'receipt-arnav-1.pdf'}],timeline:[{text:'CV sent to Croatian employer partner',time:'Dec 2026'}]},
  {id:9,name:'Meera Kulkarni',phone:'919109876543',email:'meera.k@example.com',country:'France',visaType:'Student Visa',stage:'Lead Qualification',fee:80000,paid:0,docs:'B2 French in progress • MS aspirant',joined:'Dec 2026',source:'Instagram',agent:'Isha Verma',priority:'Normal',education:'B.Tech, 72%',experience:'Fresher',installments:[],timeline:[{text:'Language pathway explained',time:'Dec 2026'}]},
  {id:10,name:'Kabir Rana',phone:'919009876543',email:'kabir.rana@example.com',country:'Portugal',visaType:'Work Permit',stage:'Submitted',fee:115000,paid:115000,docs:'Contract ✓ • NIF applied • Consulate submitted',joined:'Oct 2026',source:'Referral',agent:'Pooja Iyer',priority:'Normal',education:'B.A + warehouse exp.',experience:'Warehouse 5 yrs',installments:[{amount:50000,label:'Installment 1',remarks:'',receipt:'r1.pdf'},{amount:65000,label:'Installment 2',remarks:'On filing',receipt:'r2.pdf'}],timeline:[{text:'Submitted to consulate',time:'Dec 2026'}]},
];

const SEED_SUPPLIERS = [
  {id:1,name:'Partner Universities — Germany & Netherlands',type:'University Partner',contact:'Admissions Desk',phone:'',commission:'As per agreement',note:'Study admissions (demo)',country:'Germany / Netherlands',score:92,expiry:'2027-06-30'},
  {id:2,name:'VFS Global — India Centres (EU missions)',type:'Embassy / VFS',contact:'Appointment Desk',phone:'',commission:'Govt. charges apply',note:'Biometrics & submissions',country:'India (EU missions)',score:88,expiry:'2027-12-31'},
  {id:3,name:'Blocked Account Provider — Germany',type:'Forex Provider',contact:'Student Desk',phone:'',commission:'Preferred student rates',note:'Fintiba/Coracle-type providers (demo)',country:'Germany',score:90,expiry:'2027-03-31'},
  {id:4,name:'Employer Partners — Poland / Croatia / Romania',type:'Employer',contact:'HR Partners',phone:'',commission:'Placement terms per employer',note:'Verified employers only (demo)',country:'Poland / Croatia / Romania',score:84,expiry:'2027-01-31'},
  {id:5,name:'Apollo Diagnostics — Visa Medicals',type:'Medical / PCC',contact:'Visa Health Desk',phone:'',commission:'Preferred rates',note:'Medicals & PCC assistance',country:'India',score:86,expiry:'2027-09-30'},
  {id:6,name:'Goethe-Institut / Alliance Française Prep',type:'Exam Prep (IELTS/PTE)',contact:'Course Desk',phone:'',commission:'—',note:'German/French + IELTS/PTE coaching',country:'India',score:93,expiry:'2027-06-30'},
  {id:7,name:'Air India / Lufthansa / LOT Student Fares',type:'Airline',contact:'Group Bookings',phone:'',commission:'Student baggage fare',note:'Europe routes ex-BOM/DEL',country:'Europe routes',score:85,expiry:'2027-12-31'},
  {id:8,name:'Raj Travels — Sub-Agent, Ahmedabad',type:'Recruitment Partner',contact:'Rajesh Patel',phone:'919800000000',commission:'10% of collected fee',note:'Referral partner (demo)',country:'India',score:78,expiry:'2026-12-31'},
];

const SEED_VACANCIES = [
  {id:1,employer:'Employer Partners — Poland',country:'Poland',role:'Warehouse Picker / Packer',openings:12,salary:'€1,000–1,300/mo indicative',status:'Open'},
  {id:2,employer:'Employer Partners — Croatia',country:'Croatia',role:'Construction Helper',openings:6,salary:'€900–1,200/mo indicative',status:'Open'},
  {id:3,employer:'Partner Hotels — Spain',country:'Spain',role:'Hospitality / Kitchen Assistant',openings:4,salary:'€950–1,150/mo indicative',status:'Matching'},
  {id:4,employer:'German Ausbildung Partners',country:'Germany',role:'Ausbildung — Retail / IT Support',openings:8,salary:'Training stipend per contract',status:'Open'},
];

const SEED_TASKS = [
  {id:1,title:'Priya Patel — complete blocked account & APS docs',assignee:'Devang Shah',priority:'High',due:'Today',status:'todo',note:'Germany • Documentation'},
  {id:2,title:'Rahul Desai — confirm Poland VFS appointment',assignee:'Meera Nair',priority:'High',due:'Today',status:'doing',note:'Poland • Filed'},
  {id:3,title:'Post “Work in Europe” reel on Instagram',assignee:'Zara Khan',priority:'Medium',due:'Today',status:'todo',note:'Marketing • @eurocareer2016'},
  {id:4,title:'Amit Sharma — EU Blue Card salary threshold check',assignee:'Parth Rana',priority:'High',due:'Tomorrow',status:'doing',note:'Germany • Compliance'},
  {id:5,title:'Collect balance fee — Priya Patel ₹45,000',assignee:'Diya Shah',priority:'Medium',due:'Tomorrow',status:'review',note:'Finance'},
  {id:6,title:'Audit Kavya Mehta Italy file before decision',assignee:'Parth Rana',priority:'Medium',due:'This week',status:'done',note:'Compliance audit'},
  {id:7,title:'Vikram Chauhan — Schengen itinerary & insurance quote',assignee:'Isha Verma',priority:'Medium',due:'This week',status:'todo',note:'Schengen visit'},
  {id:8,title:'Send fee/job-update WhatsApps to pending clients',assignee:'Harsh Vora',priority:'High',due:'Today',status:'todo',note:'WhatsApp +48 729 450 193'},
];

const SEED_TRANSACTIONS = [
  {id:1,type:'Income',title:'Priya Patel — 1st installment (Germany)',amount:40000,category:'Consultancy Fees'},
  {id:2,type:'Income',title:'Kabir Rana — full fee (Portugal)',amount:115000,category:'Consultancy Fees'},
  {id:3,type:'Income',title:'Kavya Mehta — full fee (Italy)',amount:75000,category:'Consultancy Fees'},
  {id:4,type:'Expense',title:'Meta Ads — Europe work-permit campaign (Dec)',amount:15000,category:'Ad Spend'},
  {id:5,type:'Expense',title:'Office rent — December',amount:25000,category:'Rent & Utilities'},
  {id:6,type:'Income',title:'University commission — Winter intake',amount:62000,category:'University Commission'},
];

const SEED_WA = [
  {id:1,clientId:1,name:'Priya Patel',phone:'919876543210',preview:'Blocked account — how much?',unread:1,messages:[
    {dir:'out',text:'Hello Priya! 👋 Welcome to Eurocareer. Your Germany documentation is progressing well. Pending: blocked account + APS.',time:'10:02'},
    {dir:'in',text:'Hi, blocked account — how much amount and how many days?',time:'10:15'},
  ]},
  {id:2,clientId:2,name:'Rahul Desai',phone:'919812345678',preview:'VFS appointment confirmed ✓',unread:0,messages:[
    {dir:'out',text:'Rahul, your Poland visa appointment is confirmed. Please carry passport, photographs and appointment letter.',time:'09:30'},
    {dir:'in',text:'Done, thank you! Appointment confirmed ✓',time:'09:42'},
  ]},
  {id:3,clientId:6,name:'Vikram Chauhan',phone:'919432109876',preview:'Schengen tourist charges?',unread:1,messages:[
    {dir:'in',text:'Hello, what are the charges for Schengen tourist visa? We plan France + Italy honeymoon in May.',time:'Arnav'},
  ]},
  {id:4,clientId:10,name:'Kabir Rana',phone:'919009876543',preview:'Poland/EU work permit possible?',unread:1,messages:[
    {dir:'in',text:'Hi, I have 3 years warehouse experience. Is Poland work permit possible? What salary?',time:'11:05'},
  ]},
];

const SEED_INBOX = [
  {from:'German University — Admissions',subject:'Admission letter issued for Priya Patel',preview:'Winter intake. Please proceed with APS + blocked account.',tag:'University'},
  {from:'VFS Global',subject:'Appointment confirmed — Poland Work Visa',preview:'Rahul Desai • Submitted with employer documents',tag:'Appointment'},
  {from:'Client Enquiry — Website/Instagram',subject:'Interested in Poland work permit',preview:'Candidate with 3 yrs experience. Requesting full charges & process.',tag:'New Lead'},
  {from:'Blocked Account Provider',subject:'Student blocked account — activation steps',preview:'Fund transfer & confirmation timelines for Germany students.',tag:'Finance'},
];

const WA_TEMPLATES = [
  ['Welcome 👋','Hello {name}! 👋 Welcome to Eurocareer — Work in Europe. Live in Europe. Connect Now.\nI\'ll be your dedicated counselor. Please share your education/work experience, age and dream country (Germany? Poland? Italy?) — I\'ll prepare your options & fees today itself.'],
  ['Fee Reminder 💰','Hello {name}, gentle reminder from Eurocareer: your pending fee balance is ₹{pending}. You can pay via UPI/bank transfer — I\'ll share details. Your Europe file progress is on track!'],
  ['Documents 📄','Hello {name}, document update: please submit passport, education/experience proofs and funds documents. Once received, we\'ll file within 48 hours.'],
  ['Appointment 📅','Hello {name}, your VFS/embassy appointment is confirmed. Please reach 15 mins early with originals + passport. Reply CONFIRM to lock it, or tell me a better time.'],
  ['Visa Approved 🎉','Great news {name}! 🎉 Your visa is APPROVED! Next steps: passport collection, medical/PCC if pending, forex, tickets & pre-departure briefing. Congratulations! — Team Eurocareer'],
];

const REV_MONTHS = [
  {m:'Jul',v:210000},{m:'Aug',v:264000},{m:'Sep',v:238000},{m:'Oct',v:312000},{m:'Nov',v:289000},{m:'Dec',v:355000},
];

const CAMPAIGNS = [
  {icon:'🇵🇱',title:'Poland & Europe Work Desk',desc:'Instagram/Facebook reels on Poland, Croatia & Romania work permits → WhatsApp (+48 729 450 193) → free profile check → employer documentation.',stat:'Target: 25 work-permit files / quarter'},
  {icon:'🎓',title:'Germany Study + Ausbildung Funnel',desc:'APS, blocked account & German-language content series. Webinars with universities, student success stories.',stat:'Target: 30 Germany files / intake'},
  {icon:'✈️',title:'Schengen Visit & Family',desc:'France/Italy/Greece honeymoon & family-visit packages content — insurance, itinerary and interview prep done in-house.',stat:'Target: 40 Schengen files / quarter'},
  {icon:'⭐',title:'Reviews & Referrals — Google + Social',desc:'Approved clients review on Google and post stories on Instagram (@eurocareer2016). Happy families refer villages & friends. Zero ad cost.',stat:'Target: 30% leads from referrals'},
];
