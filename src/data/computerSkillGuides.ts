import { ComputerSkillGuide } from '../types';

export const DEFAULT_COMPUTER_GUIDES: ComputerSkillGuide[] = [
  {
    id: 'comp-ccc-syllabus-2026',
    slug: 'nielit-ccc-complete-syllabus-exam-pattern-passing-marks',
    title: 'NIELIT CCC Complete Syllabus, Exam Pattern & Passing Marks (2026)',
    topicName: 'NIELIT CCC',
    examOrTarget: 'NIELIT CCC (80 Hours Course)',
    difficulty: 'Easy',
    estimatedReadMin: 6,
    updatedDate: '2026-03-15',
    summary:
      'Chapter-by-chapter NIELIT CCC revised syllabus (LibreOffice + Digital Financial Services), 100-question CBT pattern, zero negative marking rule, and grade table.',
    keywords: [
      'nielit ccc',
      'ccc syllabus',
      'ccc exam pattern',
      'ccc passing marks',
      'libreoffice',
      'computer concept course',
      'ccc grade',
    ],
    articleContent: `## NIELIT CCC Exam Pattern at a Glance
- Total Questions: 100 Objective Questions (MCQ + True/False)
- Exam Duration: 90 Minutes (Online CBT Mode)
- Negative Marking: None (0 marks deducted for wrong answers)
- Minimum Passing Score: 50% (50 out of 100 marks = Grade D)
- Certificate Validity: Lifetime valid across Central & State Govt recruitments (UPSSSC, State Clerk, Police & Patwari)

## Official 9-Chapter Revised Syllabus
1. Introduction to Computer — Hardware, Software, Memory hierarchy (RAM, ROM, Cache), IT Gadgets & Mobile Apps.
2. Introduction to Operating System — Windows & Ubuntu Linux desktop, File Management, Control Panel & System Settings.
3. Word Processing (LibreOffice Writer) — Formatting, Mail Merge, Header/Footer, Tables & Shortcut Keys.
4. Spreadsheet (LibreOffice Calc) — Cell referencing, Formulas (SUM, AVERAGE, COUNT, IF), Charts & Pivot Tables.
5. Presentation (LibreOffice Impress) — Slide Master, Transitions, Custom Animations & Presentation Views.
6. Introduction to Internet and WWW — LAN/MAN/WAN topologies, IP/MAC Address, TCP/IP, Browsers & Search Engines.
7. E-mail, Social Networking & e-Governance Services — SMTP/IMAP/POP3, UMANG App, DigiLocker, e-Hospital & IRCTC.
8. Digital Financial Tools and Applications — UPI, AEPS, USSD (*99#), NEFT, RTGS, IMPS, QR Code & PoS terminals.
9. Overview of Cyber Security & FutureSkills — IoT, Cloud Computing, Big Data, AI, Blockchain, Phishing & 2FA.

## NIELIT CCC Grading Scale
- Grade S: 85% and above (Distinction)
- Grade A: 75% to 84%
- Grade B: 65% to 74%
- Grade C: 55% to 64%
- Grade D: 50% to 54% (Minimum Pass)
- Grade F: Below 50% (Fail — Re-apply in next monthly cycle)

## Smart Preparation Strategy
- Focus heavily on LibreOffice Writer/Calc/Impress menu paths and shortcut keys (25–30 questions every shift).
- Revise Digital Financial Tools limits (UPI, IMPS, RTGS minimum ₹2 Lakh, NEFT 24×7) and full forms (NEFT, AEPS, MMID, IFSC).`,
  },
  {
    id: 'comp-ccc-libreoffice-shortcuts',
    slug: 'nielit-ccc-libreoffice-writer-calc-impress-shortcuts',
    title: 'LibreOffice Writer, Calc & Impress Shortcuts for NIELIT CCC Exam',
    topicName: 'NIELIT CCC',
    examOrTarget: 'NIELIT CCC CBT Shifts',
    difficulty: 'Medium',
    estimatedReadMin: 5,
    updatedDate: '2026-03-10',
    summary:
      'High-frequency LibreOffice Writer, Calc & Impress keyboard shortcuts, default file extensions (.odt, .ods, .odp), and zoom/row-column limits asked in CCC exams.',
    keywords: [
      'nielit ccc',
      'ccc libreoffice',
      'libreoffice writer',
      'libreoffice calc',
      'libreoffice impress',
      'ccc shortcut keys',
    ],
    articleContent: `## Must-Know Default File Extensions (Asked Every Shift)
- LibreOffice Writer: .odt (OpenDocument Text)
- LibreOffice Calc: .ods (OpenDocument Spreadsheet)
- LibreOffice Impress: .odp (OpenDocument Presentation)
- LibreOffice Base (Database): .odb

## LibreOffice Writer High-Yield Shortcuts
- Ctrl + N / Ctrl + O / Ctrl + S — New / Open / Save Document
- Ctrl + Shift + S — Save As
- Ctrl + Shift + O — Print Preview
- Ctrl + Shift + P — Superscript (Important: differs from MS Word!)
- Ctrl + Shift + B — Subscript
- Ctrl + Enter — Insert Page Break
- Ctrl + F12 — Insert Table
- F7 / Shift + F7 — Spell Check / Automatic Spellchecking
- Minimum & Maximum Zoom in Writer: 20% to 600%

## LibreOffice Calc Key Facts & Shortcuts
- Maximum Rows in Calc (7.x): 1,048,576 rows
- Maximum Columns in Calc: 1,024 (AMJ) or 16,384 (XFD in newer builds)
- Ctrl + ; — Insert Current Date
- Ctrl + Shift + ; — Insert Current Time
- F2 — Edit Active Cell Formula
- Ctrl + F2 — Open Function Wizard
- Formulas always begin with = (e.g., =SUM(A1:A10), =ROUND(175.67, -1) -> 180)

## LibreOffice Impress Key Facts
- F5 — Start Slide Show from First Slide
- Shift + F5 — Start Slide Show from Current Slide
- Ctrl + M — Insert New Slide
- Minimum & Maximum Zoom in Impress: 5% to 3000%`,
  },
  {
    id: 'comp-ccc-digital-finance',
    slug: 'nielit-ccc-digital-financial-tools-upi-aeps-egovernance',
    title: 'NIELIT CCC Digital Financial Tools, UPI, AEPS & e-Governance Revision',
    topicName: 'NIELIT CCC',
    examOrTarget: 'NIELIT CCC Chapters 7–9',
    difficulty: 'Easy',
    estimatedReadMin: 5,
    updatedDate: '2026-03-04',
    summary:
      'Quick-revision guide to NPCI payment systems (UPI, AEPS, USSD *99#, IMPS, NEFT, RTGS), DigiLocker, UMANG, and Cyber Security terms for CCC.',
    keywords: [
      'nielit ccc',
      'ccc digital finance',
      'upi',
      'aeps',
      'neft rtgs imps',
      'umang digilocker',
      'ccc exam notes',
    ],
    articleContent: `## Digital Payment Systems & Limits
- UPI (Unified Payments Interface): Developed by NPCI; works 24×7 using VPA (Virtual Payment Address). Standard P2P limit is ₹1,00,000 per day.
- AEPS (Aadhaar Enabled Payment System): Uses Aadhaar number + Biometric authentication via Micro-ATM for cash withdrawal, balance inquiry, and mini statement.
- USSD (*99#): Banking service for feature phones without internet; supports up to ₹5,000 per transaction.
- NEFT (National Electronic Funds Transfer): RBI operated, available 24×7 in half-hourly batches; NO minimum or maximum limit.
- RTGS (Real Time Gross Settlement): Instant real-time settlement for high-value transfers; Minimum limit is ₹2,00,000 (No upper cap).
- IMPS (Immediate Payment Service): NPCI instant transfer using IFSC + Account or MMID (7-digit Mobile Money Identifier).

## e-Governance Platforms (Chapter 7)
- UMANG (Unified Mobile Application for New-age Governance): Single app integrating Central & State services (EPFO, PAN, Gas, Passport).
- DigiLocker: Cloud wallet by MeitY providing 1 GB free space for authentic digital Aadhaar, Driving License, and CBSE Marksheets.
- e-Hospital / ORS: Online Registration System for OPD appointments in AIIMS and Govt hospitals.

## Cyber Security Essentials (Chapter 9)
- Phishing: Fraudulent emails/SMS pretending to be banks to steal OTP/passwords.
- Ransomware: Malware that encrypts user files and demands money to unlock them.
- OTP & 2FA: Two-Factor Authentication combining password + time-bound code.`,
  },
  {
    id: 'comp-ssc-typing-speed-rules',
    slug: 'ssc-cgl-chsl-ntpc-typing-speed-rules-wpm-key-depressions',
    title: 'SSC CGL, CHSL & NTPC Typing Speed Rules: WPM, Key Depressions & Error Limits',
    topicName: 'SSC & Govt Typing Test',
    examOrTarget: 'SSC CGL DEST, SSC CHSL LDC/JSA, RRB NTPC',
    difficulty: 'Easy',
    estimatedReadMin: 6,
    updatedDate: '2026-03-18',
    summary:
      'Official SSC CGL (DEST), SSC CHSL (LDC/JSA/DEO) and RRB NTPC English & Hindi typing speed requirements, key depressions per hour (KDPH), and category-wise error ceilings.',
    keywords: [
      'ssc typing speed',
      'ssc chsl typing',
      'ssc cgl dest',
      '35 wpm',
      '30 wpm hindi',
      'key depressions',
      'typing test rules',
      'rrb ntpc typing',
    ],
    articleContent: `## Official Typing Speed Requirements by Exam
- SSC CHSL (LDC / JSA) — English: 35 WPM (10,500 KDPH) | Hindi: 30 WPM (9,000 KDPH) | Duration: 10 Minutes (1,750 key depressions in English).
- SSC CHSL (DEO — Data Entry Operator) — 8,000 KDPH (or 15,000 KDPH for CAG/Ministry posts) in 15 Minutes (2,000 to 3,750 key depressions).
- SSC CGL (DEST — Module II of Tier-II) — 2,000 Key Depressions in 15 Minutes (~27 WPM effective speed). Mandatory qualifying module for all posts.
- RRB NTPC (Junior Clerk / Senior Clerk / Typist) — English: 30 WPM | Hindi: 25 WPM | Duration: 10 Minutes (Minimum 300 English words or 250 Hindi words).

## How WPM & Key Depressions Are Calculated
- Standard Rule: 1 Word = 5 Key Depressions (including spaces and punctuation).
- Formula: Gross Speed (WPM) = (Total Key Depressions ÷ 5) ÷ Time in Minutes.
- Example: Typing 1,750 key depressions in 10 minutes = (1750 ÷ 5) ÷ 10 = 35 WPM.

## Allowed Error Percentage (SSC Guidelines)
- General / Unreserved (UR): Up to 5% (DEO/CPT posts) or 7% (LDC/JSA/CGL standard posts) depending on post notification.
- OBC / EWS: Up to 7% to 10% (higher relaxation on non-CPT posts).
- SC / ST / PwBD / ESM: Up to 10% (10% error ceiling on standard LDC/JSA tests).

## Golden Rules on Exam Day
- Check every key (especially Spacebar, Shift, Backspace, Enter) during the 2-minute mock keyboard test before the timer starts.
- Never chase 50+ WPM at the cost of accuracy — a steady 38–40 WPM with 98% accuracy clears every SSC & Railway typing test comfortably.`,
  },
  {
    id: 'comp-ssc-typing-mistakes-formula',
    slug: 'ssc-railway-typing-full-mistakes-half-mistakes-error-formula',
    title: 'Full Mistakes vs Half Mistakes Formula in SSC & Railway Typing Tests',
    topicName: 'SSC & Govt Typing Test',
    examOrTarget: 'SSC CHSL, SSC CGL, RRB NTPC, High Court Clerk',
    difficulty: 'Medium',
    estimatedReadMin: 5,
    updatedDate: '2026-03-14',
    summary:
      'Exact SSC evaluation rules distinguishing Full Mistakes from Half Mistakes, Backspace policy, skipped-line penalty, and step-by-step error percentage formula.',
    keywords: [
      'ssc typing speed',
      'typing error calculation',
      'full mistake',
      'half mistake',
      'backspace rule',
      'ssc typing rules',
    ],
    articleContent: `## What Counts as a Full Mistake (1.0 Error)?
1. Omission of a word or figure from the given passage.
2. Substitution of a wrong word or figure in place of the original word.
3. Addition of an extra word or figure not present in the passage.
4. Repeating the same word twice consecutively (e.g., "the the").
5. Skipping an entire line counts every omitted word in that line as an individual full mistake — always track your line position carefully!

## What Counts as a Half Mistake (0.5 Error)?
1. Spacing Error — Missing a space between two words ("inthe") or adding an extra space inside a word ("in the" -> "i n the").
2. Wrong Capitalization — Typing lowercase instead of uppercase or vice versa (English typing only).
3. Punctuation Error — Missing or wrong comma, period, semicolon, or hyphen.
4. Transposition Error — Swapping two adjacent letters (e.g., typing "teh" instead of "the").
5. Paragraphic Error — Missing space/indent before a new paragraph where specified.

## Official SSC Error Percentage Formula
- Total Mistakes = Full Mistakes + (Half Mistakes ÷ 2)
- Error % = (Total Mistakes × 100) ÷ Total Words in Master Passage
- Note: In SSC CGL/CHSL, Backspace IS enabled, and there is no separate penalty for pressing Backspace, though excessive backspacing slows your speed.

## RRB NTPC Specific Rule
- RRB NTPC deducts 10× mistakes above the 5% ignored-error margin: Net Speed = (Gross Words − 10 × Excess Mistakes) ÷ 10 Minutes. Always aim for ≥96% accuracy in NTPC.`,
  },
  {
    id: 'comp-hindi-typing-layouts',
    slug: 'hindi-typing-kruti-dev-010-vs-mangal-inscript-govt-exams',
    title: 'Hindi Typing for Govt Exams: Kruti Dev 010 vs Mangal Inscript & Remington',
    topicName: 'SSC & Govt Typing Test',
    examOrTarget: 'SSC CHSL, UPSSSC, CPCT, Rajasthan & Bihar Clerk',
    difficulty: 'Medium',
    estimatedReadMin: 5,
    updatedDate: '2026-03-08',
    summary:
      'Compare Kruti Dev 010, Mangal Inscript, and Mangal Remington (GAIL/CBI) layouts, exam-wise acceptance across SSC & State Boards, and top Alt-codes to memorize.',
    keywords: [
      'ssc typing speed',
      'hindi typing',
      'kruti dev 010',
      'mangal inscript',
      'remington gail',
      'govt typing test',
    ],
    articleContent: `## Which Hindi Layout Do Major Exams Accept?
- SSC CHSL / SSC CGL: Mangal Font — Inscript Keyboard Layout (standard Unicode).
- RRB NTPC: Kruti Dev 010 AND Mangal (Inscript / Remington GAIL) — selectable on screen.
- UPSSSC Junior Assistant / Allahabad High Court: Mangal Inscript & Kruti Dev 010.
- MP CPCT / Bihar Beltron / Rajasthan LDC: Mangal Remington (GAIL) or Kruti Dev 010.

## Kruti Dev 010 vs Mangal Inscript
- Kruti Dev 010 (Legacy Non-Unicode): Based on traditional Remington typewriter layout; requires numeric Alt-codes (e.g., Alt+0170, Alt+0216) for half-letters and special matras.
- Mangal Inscript (Unicode Standard): Scientifically arranged by DoE — all vowels (Matras) sit on the left hand and consonants on the right hand. No Alt-codes needed!

## Essential Kruti Dev 010 Alt-Codes (If Choosing Kruti Dev)
- Alt + 0161 = ँ (Chandrabindu)
- Alt + 0170 = ्र (Rakar)
- Alt + 0182 = ट्ट
- Alt + 0204 = द्ध
- Alt + 0216 = क्र
- Alt + 0221 = फ

## Practice Target for 30 WPM Hindi
- Practice 25 minutes daily on 10-minute timed passages without looking at the keyboard. Keep accuracy above 95% first; speed naturally climbs from 22 WPM to 34 WPM in 4–6 weeks.`,
  },
  {
    id: 'comp-ms-office-shortcuts',
    slug: 'ms-word-excel-top-50-shortcuts-ssc-banking-cpt',
    title: 'MS Word & MS Excel Top Shortcuts for SSC, Banking & CPT Exams',
    topicName: 'MS Office Shortcuts',
    examOrTarget: 'SSC CGL Computer Module, IBPS RRB, Delhi Police',
    difficulty: 'Easy',
    estimatedReadMin: 5,
    updatedDate: '2026-03-12',
    summary:
      'High-scoring MS Word, MS Excel, and MS PowerPoint keyboard shortcuts frequently tested in SSC CGL Tier-II Computer Knowledge, Banking, and Delhi Police exams.',
    keywords: [
      'ms office shortcuts',
      'ms word shortcuts',
      'ms excel shortcuts',
      'powerpoint shortcuts',
      'computer proficiency test',
      'ssc computer knowledge',
    ],
    articleContent: `## MS Word High-Frequency Shortcuts
- Ctrl + Shift + > / < — Increase / Decrease Font Size
- Ctrl + ] / [ — Increase / Decrease Font Size by 1 pt
- Ctrl + E / L / R / J — Center / Left / Right / Justify Alignment
- Ctrl + 1 / 2 / 5 — Single / Double / 1.5 Line Spacing
- Ctrl + Shift + + — Superscript | Ctrl + = — Subscript
- Ctrl + K — Insert Hyperlink
- Ctrl + H — Find and Replace
- Shift + F3 — Change Text Case (UPPER / lower / Title)
- Alt + Ctrl + C / R / T — Insert © / ® / ™ symbols

## MS Excel High-Frequency Shortcuts
- Alt + = — AutoSum selected numeric range
- Ctrl + Shift + L — Toggle AutoFilter on table headers
- Ctrl + ; — Insert Current Date | Ctrl + Shift + ; — Insert Current Time
- Ctrl + Space — Select Entire Column | Shift + Space — Select Entire Row
- F4 — Toggle Absolute/Relative Cell Reference ($A$1)
- F11 — Create Instant Chart on a new sheet
- Alt + Enter — Start a new line inside the same Excel cell
- Ctrl + ~ (Tilde) — Show/Hide all formulas in the worksheet

## MS PowerPoint Quick Shortcuts
- F5 — Start Slide Show from Beginning | Shift + F5 — From Current Slide
- Ctrl + M — Insert New Slide | Ctrl + D — Duplicate Selected Slide
- B / W (during Slideshow) — Blank Black / White Screen`,
  },
  {
    id: 'comp-excel-formulas-cpt',
    slug: 'ms-excel-essential-formulas-vlookup-sumif-if-countif-cpt',
    title: 'MS Excel Essential Formulas (VLOOKUP, SUMIF, IF, COUNTIF) for Govt CPT',
    topicName: 'MS Office Shortcuts',
    examOrTarget: 'SSC CGL Computer Module, State CPT & Office Assistants',
    difficulty: 'Medium',
    estimatedReadMin: 5,
    updatedDate: '2026-03-06',
    summary:
      'Practical syntax and exam-style examples for VLOOKUP, IF, SUMIF, COUNTIF, CONCAT, and FLOOR/CEILING formulas commonly asked in SSC & Banking computer sections.',
    keywords: [
      'ms office shortcuts',
      'ms excel formulas',
      'vlookup',
      'sumif',
      'countif',
      'excel cpt',
      'ssc cgl computer',
    ],
    articleContent: `## Top Formulas Tested in SSC CGL & Banking Computer Sections
1. SUM & AVERAGE:
   - =SUM(A1:A10) adds all numeric values in A1 through A10.
   - =AVERAGE(B1:B5) computes the arithmetic mean, ignoring blank cells.
2. IF Logical Condition:
   - Syntax: =IF(condition, value_if_true, value_if_false)
   - Example: =IF(C2>=50, "Pass", "Fail")
3. SUMIF & COUNTIF:
   - =SUMIF(A2:A20, "Delhi", B2:B20) sums sales in column B where column A equals "Delhi".
   - =COUNTIF(C2:C50, ">=60") counts students scoring 60 or more.
4. VLOOKUP (Vertical Lookup):
   - Syntax: =VLOOKUP(lookup_value, table_array, col_index_num, FALSE)
   - Use FALSE (0) for exact match. Lookup column must always be the leftmost column of table_array.
5. FLOOR & CEILING (Very Popular in SSC/Delhi Police):
   - =FLOOR(17, 5) returns 15 (rounds down to nearest multiple of 5).
   - =CEILING(17, 5) returns 20 (rounds up to nearest multiple of 5).
6. LEN, LEFT, RIGHT & TRIM:
   - =LEN("StudyGrid") returns 9.
   - =TRIM("  SSC  CGL  ") removes extra spaces -> "SSC CGL".

## Common Excel Error Codes to Memorize
- #DIV/0! — Dividing a number by zero or an empty cell.
- #NAME? — Misspelled formula name (e.g., =SUMM(A1:A5)).
- #VALUE! — Wrong data type (e.g., adding text to a number).
- #REF! — Deleted row/column referenced by the formula.
- #N/A — VLOOKUP could not find the requested lookup value.`,
  },
  {
    id: 'comp-book-ccc-textbook-2026',
    slug: 'nielit-ccc-complete-textbook-handbook-libreoffice-digital-finance',
    title: 'NIELIT CCC Complete Textbook & Reference Book (Revised 9-Chapter Edition)',
    topicName: 'NIELIT CCC',
    resourceKind: 'Books',
    examOrTarget: 'NIELIT CCC (80 Hours Course)',
    difficulty: 'Easy',
    estimatedReadMin: 12,
    updatedDate: '2026-03-22',
    summary:
      'Complete chapter-wise CCC reference textbook covering Computer Fundamentals, Operating Systems, LibreOffice Writer/Calc/Impress, Internet, e-Governance, Digital Finance & Cyber Security.',
    keywords: [
      'nielit ccc book',
      'ccc textbook',
      'libreoffice book',
      'computer fundamentals book',
      'ccc complete book',
    ],
    articleContent: `## Chapter 1: Introduction to Computer & IT Gadgets
- Computer Architecture: Input Unit, CPU (ALU + CU + Registers), Primary Memory (RAM, ROM, Cache), and Secondary Storage (SSD, HDD, Optical).
- Generations of Computers: 1st (Vacuum Tubes), 2nd (Transistors), 3rd (Integrated Circuits), 4th (Microprocessors / VLSI), 5th (AI & ULSI).

## Chapter 2: Operating Systems (Windows & Ubuntu Linux)
- OS Kernel manages CPU scheduling, memory allocation, file systems, and device I/O.
- Common Linux commands tested in CCC: ls (list files), pwd (present working directory), mkdir (make directory), chmod (change permissions).

## Chapter 3–5: LibreOffice Suite Complete Reference
- Writer (.odt): Styles & Formatting, Mail Merge Wizard, Headers/Footers, Track Changes, PDF Export.
- Calc (.ods): Relative (A1), Absolute ($A$1), Mixed ($A1) cell references, SUM, AVERAGE, COUNT, IF, VLOOKUP, and Pivot Tables.
- Impress (.odp): Master Slide, Custom Animation, Slide Transition, and Handout Printing.

## Chapter 6–9: Networking, Digital Finance & FutureSkills
- OSI 7 Layers: Physical, Data Link, Network, Transport, Session, Presentation, Application.
- NPCI Tools: UPI (VPA, ₹1 Lakh/day), AEPS (Aadhaar + Biometric), USSD (*99#), NEFT (24x7), RTGS (min ₹2 Lakh), IMPS (MMID).
- FutureSkills: IoT, Cloud Computing (IaaS/PaaS/SaaS), Blockchain, Big Data, RPA, and 3D Printing.`,
  },
  {
    id: 'comp-book-fundamentals-ms-office',
    slug: 'computer-fundamentals-ms-office-complete-reference-book-ssc-banking',
    title: 'Computer Fundamentals & MS Office Complete Book (SSC CGL, Banking & Delhi Police)',
    topicName: 'MS Office & Shortcuts',
    resourceKind: 'Books',
    examOrTarget: 'SSC CGL Tier-II, IBPS PO/Clerk, Delhi Police',
    difficulty: 'Medium',
    estimatedReadMin: 11,
    updatedDate: '2026-03-20',
    summary:
      'Structured textbook covering CPU architecture, Memory units, MS Word, Excel 365 formulas, PowerPoint, Networking protocols, and Cyber Security for competitive exams.',
    keywords: [
      'computer book',
      'ms office book',
      'ssc computer book',
      'ibps computer awareness textbook',
      'excel formulas book',
    ],
    articleContent: `## Unit 1: Memory Hierarchy & Data Representation
- Fastest to Slowest: CPU Registers -> L1/L2/L3 Cache -> RAM (DRAM/SRAM) -> SSD -> HDD -> Magnetic Tape.
- Binary Units: 1 Nibble = 4 bits, 1 Byte = 8 bits, 1 KB = 1024 Bytes, 1 MB = 1024 KB, 1 GB = 1024 MB, 1 TB = 1024 GB.

## Unit 2: MS Word, Excel & PowerPoint Core Concepts
- MS Word (.docx): Mail Merge, Gutter Margin (extra binding space), Header/Footer, Macros (Alt+F8), Font size range (1 to 1638 pt).
- MS Excel (.xlsx): 1,048,576 rows × 16,384 columns (XFD). Must-know functions: SUM, AVERAGE, COUNTIF, VLOOKUP, FLOOR, CEILING, CONCAT.
- MS PowerPoint (.pptx): Slide Master, Rehearse Timings, Action Buttons, Presenter View.

## Unit 3: Networking & Internet Protocols
- TCP/IP Ports: HTTP (80), HTTPS (443), FTP (21), SMTP (25), POP3 (110), IMAP (143), DNS (53).
- Devices: Hub (Physical Layer), Switch & Bridge (Data Link Layer), Router (Network Layer), Gateway (Application Layer).`,
  },
  {
    id: 'comp-book-typing-handbook',
    slug: 'ssc-railway-english-hindi-typing-practice-handbook-book',
    title: 'Complete Govt Typing Test & Keyboard Mastery Book (English QWERTY & Hindi Mangal/Kruti Dev)',
    topicName: 'SSC & Govt Typing Test',
    resourceKind: 'Books',
    examOrTarget: 'SSC CHSL, SSC CGL DEST, RRB NTPC, High Court',
    difficulty: 'Easy',
    estimatedReadMin: 9,
    updatedDate: '2026-03-19',
    summary:
      'Step-by-step touch-typing manual with Home Row finger maps, 35 WPM speed drills, Kruti Dev Alt-code reference charts, and Mangal Inscript practice passages.',
    keywords: [
      'typing book',
      'ssc typing handbook',
      'kruti dev book',
      'mangal inscript book',
      'touch typing guide',
    ],
    articleContent: `## Lesson 1: Touch Typing Finger Placement (Home Row)
- Left Hand: Little finger (A), Ring (S), Middle (D), Index (F, G).
- Right Hand: Index (J, H), Middle (K), Ring (L), Little (;).
- Thumbs rest lightly on the Spacebar; keep eyes on the copy/screen, never on the keyboard.

## Lesson 2: 4-Week Speed Progression Plan (15 WPM -> 40+ WPM)
- Week 1: Master Home, Top, and Bottom rows with 98%+ accuracy (ignore speed).
- Week 2: Introduce Capital letters (opposite-hand Shift rule) and punctuation marks.
- Week 3: Practice 10-minute timed SSC passages targeting 1,750+ key depressions.
- Week 4: Exam simulation mode without looking at error highlights until submission.

## Lesson 3: Hindi Typing Key Standards
- Mangal (Inscript / Remington Gail): Unicode standard used by SSC, CPCT & RRB.
- Kruti Dev 010: Legacy font used in UPSSSC, Rajasthan & Bihar Clerk tests; practice key Alt-codes (Alt+0161, Alt+0170, Alt+0216).`,
  },
  {
    id: 'comp-sample-ccc-mock-2026',
    slug: 'nielit-ccc-model-sample-paper-100-questions-2026',
    title: 'NIELIT CCC Sample Paper & Mock Test Set (100 CBT Questions with Answers)',
    topicName: 'NIELIT CCC',
    resourceKind: 'Sample Papers',
    examOrTarget: 'NIELIT CCC Monthly Exam 2026',
    difficulty: 'Medium',
    estimatedReadMin: 8,
    updatedDate: '2026-03-21',
    summary:
      'Latest pattern 100-mark NIELIT CCC sample practice paper featuring high-frequency LibreOffice, UPI/AEPS, and Cyber Security objective questions.',
    keywords: ['ccc sample paper', 'ccc mock test', 'ccc model paper 2026', 'libreoffice mcq'],
    articleContent: `## High-Yield CCC Sample Questions (Solved)
1. What is the default file extension of LibreOffice Calc? -> Answer: .ods
2. Which key combination inserts a Page Break in LibreOffice Writer? -> Answer: Ctrl + Enter
3. Minimum transaction limit for RTGS fund transfer in India is: -> Answer: ₹2,00,000
4. Maximum zoom percentage allowed in LibreOffice Writer is: -> Answer: 600%
5. Which protocol is primarily used to send outgoing emails? -> Answer: SMTP (Simple Mail Transfer Protocol)
6. USSD banking service without internet uses which short code? -> Answer: *99#
7. In LibreOffice Impress, which key starts the slideshow from the current slide? -> Answer: Shift + F5
8. DigiLocker is an initiative under Digital India by which ministry? -> Answer: MeitY`,
  },
  {
    id: 'comp-pyq-ccc-ssc-2025',
    slug: 'nielit-ccc-ssc-computer-previous-year-questions-2025',
    title: 'NIELIT CCC & SSC CGL Tier-II Computer Previous Year Question Paper (2024–2025)',
    topicName: 'NIELIT CCC',
    resourceKind: 'Previous Year Question Paper',
    examOrTarget: 'NIELIT CCC & SSC CGL Computer Module',
    difficulty: 'Medium',
    estimatedReadMin: 8,
    updatedDate: '2026-03-17',
    summary:
      'Memory-based previous year computer questions asked across NIELIT CCC monthly shifts and SSC CGL Tier-II Computer Knowledge module with verified explanations.',
    keywords: ['ccc previous year question paper', 'ccc pyq', 'ssc cgl computer paper', 'computer questions'],
    articleContent: `## Verified Previous Year Questions (2024–2025)
1. [SSC CGL Paper] Which memory is placed between the CPU and Main Memory (RAM) to speed up execution? -> Answer: Cache Memory (SRAM).
2. [NIELIT CCC Paper] What is the shortcut for Superscript in LibreOffice Writer? -> Answer: Ctrl + Shift + P.
3. [SSC CGL Paper] In MS Excel, what does =FLOOR(23, 5) return? -> Answer: 20.
4. [NIELIT CCC Paper] How many digits are there in an MMID used for IMPS? -> Answer: 7 digits.
5. [SSC CGL Paper] Which keyboard shortcut opens the Hyperlink dialog box in MS Word? -> Answer: Ctrl + K.
6. [NIELIT CCC Paper] AEPS allows financial transactions using Aadhaar number and what authentication? -> Answer: Biometric (Fingerprint/Iris).`,
  },
];

export function resolveComputerGuideKind(
  guide: ComputerSkillGuide
): 'Syllabus' | 'Books' | 'Notes' | 'MCQs' | 'Sample Papers' | 'Previous Year Question Paper' {
  const rawKind = guide.resourceKind as string | undefined;
  if (rawKind === 'PYQs' || rawKind === 'Previous Year Question Paper') {
    return 'Previous Year Question Paper';
  }
  if (
    rawKind === 'Syllabus' ||
    rawKind === 'Books' ||
    rawKind === 'Notes' ||
    rawKind === 'MCQs' ||
    rawKind === 'Sample Papers'
  ) {
    return rawKind;
  }
  const hay = `${guide.title} ${guide.keywords.join(' ')}`.toLowerCase();
  if (/\b(syllabus|curriculum|blueprint)\b/.test(hay)) return 'Syllabus';
  if (/\b(book|textbook|handbook|manual)\b/.test(hay)) return 'Books';
  if (/\b(mcq|mcqs|objective|quiz)\b/.test(hay)) return 'MCQs';
  if (/\b(pyq|previous year|past paper)\b/.test(hay)) return 'Previous Year Question Paper';
  if (/\b(sample paper|mock test|model paper|practice set)\b/.test(hay)) return 'Sample Papers';
  return 'Notes';
}

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'from',
  'that',
  'this',
  'your',
  'how',
  'what',
  'guide',
  'guides',
  'notes',
  'complete',
  'exam',
  'exams',
  'test',
  'rules',
  'all',
  'top',
  'best',
  'govt',
  'government',
  'computer',
  'skill',
  'hub',
]);

export function tokenizeIntent(raw: string): string[] {
  return Array.from(
    new Set(
      raw
        .toLowerCase()
        .replace(/[^a-z0-9\s]+/g, ' ')
        .split(/\s+/)
        .map((t) => t.trim())
        .filter((t) => t.length >= 2 && !STOP_WORDS.has(t))
    )
  );
}

export interface ComputerTopicSummary {
  topicName: string;
  guides: ComputerSkillGuide[];
  count: number;
  subtitle: string;
  sampleKeywords: string[];
}

export function groupComputerGuidesByTopic(
  guides: ComputerSkillGuide[]
): ComputerTopicSummary[] {
  const map = new Map<string, ComputerSkillGuide[]>();
  for (const guide of guides) {
    const cleanTopic = guide.topicName.trim() || 'General Computer Skills';
    const key = cleanTopic.toLowerCase();
    const list = map.get(key) ?? [];
    list.push(guide);
    map.set(key, list);
  }

  return Array.from(map.values()).map((topicGuides) => {
    const sorted = [...topicGuides].sort((a, b) => b.updatedDate.localeCompare(a.updatedDate));
    const displayTopic = sorted[0].topicName.trim() || 'General Computer Skills';
    const sampleKeywords = Array.from(
      new Set(sorted.flatMap((g) => g.keywords).map((k) => k.trim()).filter(Boolean))
    ).slice(0, 4);
    const subtitle =
      sorted[0].examOrTarget?.trim() ||
      (sampleKeywords.length > 0 ? sampleKeywords.slice(0, 3).join(', ') : 'Structured skill guides');

    return {
      topicName: displayTopic,
      guides: sorted,
      count: sorted.length,
      subtitle,
      sampleKeywords,
    };
  });
}

/**
 * Scores and filters guides against a search query (e.g., "CCC", "SSC Typing Speed", "Excel").
 * Returns matching guides sorted by strongest search-intent relevance.
 */
export function matchComputerGuidesByQuery(
  guides: ComputerSkillGuide[],
  rawQuery: string
): ComputerSkillGuide[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return guides;

  const tokens = tokenizeIntent(q);

  const scored = guides
    .map((guide) => {
      const topicLower = guide.topicName.toLowerCase();
      const titleLower = guide.title.toLowerCase();
      const summaryLower = guide.summary.toLowerCase();
      const targetLower = (guide.examOrTarget || '').toLowerCase();
      const keywordsLower = guide.keywords.map((k) => k.toLowerCase());
      const haystack = `${topicLower} ${titleLower} ${keywordsLower.join(' ')} ${targetLower} ${summaryLower}`;

      let score = 0;
      if (topicLower.includes(q)) score += 12;
      if (keywordsLower.some((k) => k.includes(q) || q.includes(k))) score += 10;
      if (titleLower.includes(q)) score += 9;
      if (summaryLower.includes(q)) score += 4;

      if (tokens.length > 0) {
        let matchedTokenCount = 0;
        for (const tok of tokens) {
          let hit = false;
          if (topicLower.includes(tok)) {
            score += 6;
            hit = true;
          }
          if (keywordsLower.some((k) => k.includes(tok))) {
            score += 5;
            hit = true;
          }
          if (titleLower.includes(tok)) {
            score += 4;
            hit = true;
          }
          if (!hit && haystack.includes(tok)) {
            score += 2;
            hit = true;
          }
          if (hit) matchedTokenCount += 1;
        }
        if (matchedTokenCount === tokens.length) {
          score += 6;
        }
      }

      return { guide, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || b.guide.updatedDate.localeCompare(a.guide.updatedDate));

  return scored.map((item) => item.guide);
}

/**
 * Dynamic Search-Intent "More Related Guides" Resolver:
 * - When a search intent query is active (e.g. visitor searched "CCC" or "SSC Typing Speed"),
 *   returns ONLY guides matching that searched topic/keywords (excluding the currently open guide).
 * - Otherwise, returns ONLY guides sharing the open guide's topicName or overlapping keywords.
 */
export function getRelatedComputerGuides(
  allGuides: ComputerSkillGuide[],
  currentGuide: ComputerSkillGuide,
  activeSearchIntent?: string
): {
  guides: ComputerSkillGuide[];
  matchLabel: string;
} {
  const candidates = allGuides.filter((g) => g.id !== currentGuide.id);
  const cleanIntent = (activeSearchIntent || '').trim();

  if (cleanIntent.length >= 2) {
    const matched = matchComputerGuidesByQuery(candidates, cleanIntent);
    return {
      guides: matched,
      matchLabel: `Matched to search: "${cleanIntent}"`,
    };
  }

  const currentTopic = currentGuide.topicName.trim().toLowerCase();
  const currentKeywords = new Set(
    currentGuide.keywords.flatMap((k) => [k.trim().toLowerCase(), ...tokenizeIntent(k)])
  );

  const scored = candidates
    .map((candidate) => {
      let score = 0;
      if (candidate.topicName.trim().toLowerCase() === currentTopic) {
        score += 12;
      }
      const candKwTokens = candidate.keywords.flatMap((k) => [
        k.trim().toLowerCase(),
        ...tokenizeIntent(k),
      ]);
      for (const tok of candKwTokens) {
        if (currentKeywords.has(tok)) {
          score += 3;
        }
      }
      return { candidate, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || b.candidate.updatedDate.localeCompare(a.candidate.updatedDate));

  return {
    guides: scored.map((entry) => entry.candidate),
    matchLabel: `Related to topic: ${currentGuide.topicName}`,
  };
}
