import {
  UserProfile,
  RewardPerk,
  LectureNote,
  ComplaintTicket,
  Building,
  CVData,
  CareerRecommendation
} from '../types';

export const INITIAL_USER: UserProfile = {
  id: "std-001",
  name: "Alex Vance",
  studentId: "U22CS1045",
  regNumber: "U22CS1045",
  password: "password123",
  role: "student",
  major: "Computer Science & AI",
  year: "Year 3 (Junior)",
  avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80",
  points: 0,
  streakDays: 0,
  experience: 0,
  level: 1,
  quizzesCompleted: 0,
  quizAccuracy: 0,
  totalUploads: 0,
  complaintsFiled: 0,
  careerDocsGenerated: 0,
  navigatorSearches: 0,
  cgpaSessions: 0,
  cgpa: 0.0,
  targetCgpa: 4.0,
  completedCredits: 0,
  remainingCredits: 120,
  unlockedBadges: [],
  rank: "Beginner",
  createdAt: "2026-01-15T08:00:00.000Z",
  lastLogin: new Date().toISOString(),
  status: "active",
  notifications: ["Welcome to Campus Ecosystem!", "Your complaint ticket #TCK-102 was updated."]
};

export const REWARD_PERKS: RewardPerk[] = [
  {
    id: "r1",
    title: "Library 24/7 VIP Study Pod Pass",
    description: "Get 5 hours priority reservation for private silent study pods in the Main Library.",
    pointsCost: 350,
    category: "library",
    icon: "BookOpen",
    code: "LIB-POD-8832"
  },
  {
    id: "r2",
    title: "Campus Cafeteria Meal Pass ($10)",
    description: "Redeemable at Student Union Food Court or Artisan Coffee Bar.",
    pointsCost: 500,
    category: "food",
    icon: "Coffee",
    code: "FOOD-MEAL-1029"
  },
  {
    id: "r3",
    title: "100 Free Campus Printing Credits",
    description: "Free high-res color or B&W printing across all lab printers.",
    pointsCost: 200,
    category: "printing",
    icon: "Printer",
    code: "PRNT-CRED-5541"
  },
  {
    id: "r4",
    title: "Campus Gym VIP Personal Locker",
    description: "1-month reserved locker & towel service at the Sports Complex.",
    pointsCost: 600,
    category: "recreation",
    icon: "Dumbbell",
    code: "GYM-LCK-9901"
  }
];

export const INITIAL_NOTES: LectureNote[] = [
  {
    id: "note-1",
    title: "CS301: Distributed Systems & Consensus Algorithms",
    subject: "Computer Science",
    uploadedAt: "2026-07-20",
    fileSize: "1.4 MB",
    content: `Distributed systems rely on consensus protocols like Raft and Paxos to ensure consistency across independent nodes. Raft simplifies consensus by breaking it down into Leader Election, Log Replication, and Safety. A leader is elected via randomized heartbeat timeouts. If a node loses heartbeats from the current leader, it becomes a candidate and requests votes from peers.

Log compaction via snapshotting prevents infinite log growth. Byzantine Fault Tolerance (BFT) addresses malicious or arbitrary node failures, requiring at least 3f + 1 total nodes to tolerate f faulty nodes. Network partitioning triggers split-brain scenarios if quorum size (n/2 + 1) is not strictly enforced.`,
    summary: "Comprehensive guide to distributed consensus algorithms, Raft leader election, Paxos consistency, and Byzantine Fault Tolerance (BFT) bounds.",
    keyConcepts: [
      "Raft Consensus Protocol",
      "Leader Election & Heartbeats",
      "Log Replication & Snapshotting",
      "Byzantine Fault Tolerance (3f + 1)",
      "Quorum Enforcement"
    ],
    quizzes: [
      {
        id: "quiz-101",
        noteId: "note-1",
        title: "Distributed Systems & Raft Consensus Quiz",
        subject: "Computer Science",
        pointsValue: 100,
        createdAt: "2026-07-20",
        questions: [
          {
            id: "q1",
            question: "In Raft consensus, how does a candidate node become a Leader?",
            options: [
              "By winning a vote from the majority quorum (n/2 + 1)",
              "By having the largest database capacity",
              "By pinging the server 100 times per second",
              "By manual administrator assignment"
            ],
            correctAnswerIndex: 0,
            explanation: "Raft requires receiving votes from a strict majority quorum of cluster nodes to guarantee safety."
          },
          {
            id: "q2",
            question: "How many total nodes are required in a Byzantine Fault Tolerant system to tolerate f faulty nodes?",
            options: [
              "2f + 1 nodes",
              "3f + 1 nodes",
              "f + 2 nodes",
              "4f nodes"
            ],
            correctAnswerIndex: 1,
            explanation: "BFT systems require at least 3f + 1 nodes to withstand f malicious or failing nodes."
          },
          {
            id: "q3",
            question: "What mechanism in Raft prevents node log files from growing indefinitely?",
            options: [
              "Manual log deletion",
              "Snapshotting & Log Compaction",
              "Rebooting cluster nodes daily",
              "Ignoring duplicate logs"
            ],
            correctAnswerIndex: 1,
            explanation: "Snapshotting writes the current state to disk and discards older log entries."
          }
        ]
      }
    ]
  },
  {
    id: "note-2",
    title: "EE210: Digital Signal Processing & FFT",
    subject: "Engineering",
    uploadedAt: "2026-07-18",
    fileSize: "2.1 MB",
    content: `The Discrete Fourier Transform (DFT) converts time-domain signals into frequency-domain spectrums with O(N^2) complexity. The Fast Fourier Transform (FFT), pioneered by Cooley and Tukey, reduces this complexity to O(N log N) using a divide-and-conquer butterfly structure.

Nyquist-Shannon Sampling Theorem dictates that to reconstruct a bandlimited signal without aliasing, the sampling frequency must exceed twice the maximum frequency component (Fs > 2 * Fmax). Low-pass anti-aliasing filters are placed prior to ADC sampling to attenuate high-frequency noise.`,
    summary: "Mathematical overview of DFT vs FFT algorithms, Cooley-Tukey butterfly operations, and Nyquist-Shannon sampling limits.",
    keyConcepts: [
      "Discrete Fourier Transform (DFT)",
      "Cooley-Tukey FFT O(N log N)",
      "Nyquist-Shannon Sampling Theorem",
      "Aliasing & Anti-aliasing Filters",
      "Time to Frequency Domain Conversion"
    ],
    quizzes: [
      {
        id: "quiz-102",
        noteId: "note-2",
        title: "Digital Signal Processing & Sampling Quiz",
        subject: "Engineering",
        pointsValue: 100,
        createdAt: "2026-07-18",
        questions: [
          {
            id: "q1",
            question: "What is the computational complexity of the Fast Fourier Transform (FFT)?",
            options: [
              "O(N^2)",
              "O(N log N)",
              "O(N^3)",
              "O(1)"
            ],
            correctAnswerIndex: 1,
            explanation: "FFT reduces the DFT matrix calculation from O(N^2) to O(N log N)."
          },
          {
            id: "q2",
            question: "If a signal contains maximum frequency Fmax = 12 kHz, what is the minimum Nyquist sampling rate?",
            options: [
              "12 kHz",
              "24 kHz",
              "48 kHz",
              "6 kHz"
            ],
            correctAnswerIndex: 1,
            explanation: "Nyquist frequency requirement is Fs > 2 * Fmax = 24 kHz."
          }
        ]
      }
    ]
  }
];

export const INITIAL_COMPLAINTS: ComplaintTicket[] = [
  {
    id: "TKT-8021",
    title: "Main Water Pipe Leak in Hostel Block B Restroom",
    description: "High pressure leak under 2nd floor sink causing standing water near electrical sockets. Poses a slipping hazard and potential short circuit risk.",
    category: "Facilities",
    urgency: "High",
    location: "Hostel Block B, Floor 2, East Restroom",
    reportedBy: "Alex Vance",
    reportedAt: "2026-07-23 09:15",
    status: "Technician Dispatched",
    aiSuggestedDepartment: "Estates & Plumbing Maintenance",
    aiEstimatedTurnaround: "2 hours",
    aiActionPlan: "1. Turn off main riser valve B2.\n2. Replace damaged PVC joint sealant.\n3. Dry electrical conduit box.",
    adminNotes: "Technician Marcus assigned. Emergency isolation valve closed.",
    upvotes: 18,
    hasUpvoted: false
  },
  {
    id: "TKT-8018",
    title: "Overheating Ceiling Projector in Science Auditorium A",
    description: "Projector shuts down after 15 minutes of lecture due to clogged cooling fan error. Bulb flickering during morning physics class.",
    category: "IT & Tech",
    urgency: "Medium",
    location: "Faculty of Science, Auditorium A",
    reportedBy: "Prof. Sarah Jenkins",
    reportedAt: "2026-07-22 14:30",
    status: "Under Review",
    aiSuggestedDepartment: "Campus AV Support",
    aiEstimatedTurnaround: "24 hours",
    aiActionPlan: "1. Clean thermal dust filters.\n2. Test lamp lumen output.\n3. Replace thermal paste on projector GPU.",
    upvotes: 7,
    hasUpvoted: false
  },
  {
    id: "TKT-8012",
    title: "Wi-Fi Access Point Dropping Connections in Library Study Hall",
    description: "AP-LIB-04 disconnects students every 10 minutes when room occupancy exceeds 40 students.",
    category: "IT & Tech",
    urgency: "Medium",
    location: "Main Library, 3rd Floor Quiet Zone",
    reportedBy: "Elena Rostova",
    reportedAt: "2026-07-21 11:00",
    status: "Resolved",
    aiSuggestedDepartment: "Network Infrastructure Team",
    aiEstimatedTurnaround: "12 hours",
    aiActionPlan: "Load balance wireless radios to 5GHz band and update firmware on Cisco AP-LIB-04.",
    adminNotes: "Firmware v4.2 patched. Band steering activated.",
    upvotes: 24,
    hasUpvoted: true
  }
];

export const CAMPUS_BUILDINGS: Building[] = [
  {
    id: "bld-kil",
    name: "Kashim Ibrahim Library (KIL)",
    code: "KIL",
    category: "Library",
    coordinates: [11.1512, 7.6489],
    description: "ABU Zaria's main central academic library holding over 1 million print & digital research archives and silent study halls.",
    openingHours: "08:00 - 22:00 (Mon-Sat)",
    departments: ["University Library Services", "E-Learning Center", "Research Archives"],
    facilities: ["Digital Research Lab", "Bound Periodicals Wing", "Silent Study Pods", "Photocopy Hub"],
    occupancyStatus: "Busy",
    image: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "bld-cs",
    name: "Department of Computer Science",
    code: "DCS",
    category: "Lecture",
    coordinates: [11.1520, 7.6475],
    description: "Faculty of Physical Sciences, ABU Samaru main campus. Houses AI Research Unit, Software Labs, and Network Operation Center.",
    openingHours: "07:30 - 20:00 (Mon-Fri)",
    departments: ["Computer Science", "Cybersecurity", "Data Science"],
    facilities: ["AI & High-Performance Lab", "Software Engineering Studio", "Hardware Systems Workshop"],
    occupancyStatus: "Moderate",
    image: "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "bld-eng",
    name: "Faculty of Engineering Complex",
    code: "ENG",
    category: "Lecture",
    coordinates: [11.1535, 7.6460],
    description: "Premier engineering faculty housing Electrical, Mechanical, Chemical, Civil, and Agricultural Engineering departments and heavy machine labs.",
    openingHours: "08:00 - 19:00 (Mon-Fri)",
    departments: ["Electrical Eng", "Mechanical Eng", "Chemical Eng", "Civil Eng", "Water Resources"],
    facilities: ["CAD/CAM Computer Lab", "Thermodynamics Workshop", "High Voltage Testing Hall"],
    occupancyStatus: "Busy",
    image: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "bld-mph",
    name: "Multipurpose Hall (MPH) & Assembly Hall",
    code: "MPH",
    category: "Lecture",
    coordinates: [11.1505, 7.6500],
    description: "Major academic lecture and event hall venue for university matriculation, exams, inter-faculty lectures, and townhalls.",
    openingHours: "07:00 - 21:00 (Daily)",
    departments: ["University Examinations Board", "Student Affairs"],
    facilities: ["1500-Seat Auditorium", "PA Audio System", "Climate Control Fans", "Exhibition Foyer"],
    occupancyStatus: "Full",
    image: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "bld-etf",
    name: "ETF & Twin Lecture Theaters (TLT)",
    code: "TLT",
    category: "Lecture",
    coordinates: [11.1525, 7.6490],
    description: "Modern lecture theater complex funded by TETFUND for large faculty undergraduate lectures, tutorials, and seminars.",
    openingHours: "07:30 - 20:00 (Mon-Sat)",
    departments: ["General Studies (GENS)", "Faculty of Physical Sciences"],
    facilities: ["A/V Projector Screens", "Graded Tiered Seating", "Public Address System"],
    occupancyStatus: "Moderate",
    image: "https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "bld-suleiman",
    name: "Suleiman Hall (Female Hostel)",
    code: "SLM",
    category: "Hostel",
    coordinates: [11.1485, 7.6450],
    description: "Prominent female undergraduate residence hall located near Samaru Main Gate with active student quadrangle and dining stalls.",
    openingHours: "24/7 Student Resident Access",
    departments: ["Female Hostel Affairs Management"],
    facilities: ["Common Room", "Snack Kiosks", "Laundry Area", "Security Checkpoint", "Courtyard Garden"],
    occupancyStatus: "Busy",
    image: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "bld-amina",
    name: "Amina Hall (Female Hostel)",
    code: "AMN",
    category: "Hostel",
    coordinates: [11.1490, 7.6465],
    description: "Major female undergraduate residence hall near the Faculty of Science featuring landscaped inner courtyard gardens.",
    openingHours: "24/7 Student Resident Access",
    departments: ["Female Hostel Welfare Office"],
    facilities: ["Security Post", "Salons & Convenience Shop", "Reading Room", "Power Backup"],
    occupancyStatus: "Full",
    image: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "bld-alexander",
    name: "Alexander Hall (Main Campus Hostels)",
    code: "ALX",
    category: "Hostel",
    coordinates: [11.1470, 7.6440],
    description: "Historic student residence block with spacious quadrangle, sports courts, and study lounges.",
    openingHours: "24/7 Resident Access",
    departments: ["Student Housing"],
    facilities: ["Basketball Ring", "Common Lounge", "Study Hall", "Water Dispenser"],
    occupancyStatus: "Moderate",
    image: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "bld-ribadu",
    name: "Ribadu Hall (Postgraduate Hostel)",
    code: "RBD",
    category: "Hostel",
    coordinates: [11.1460, 7.6430],
    description: "Dedicated residential quarters for ABU master's and doctoral postgraduate research students.",
    openingHours: "24/7 Resident Access",
    departments: ["School of Postgraduate Studies"],
    facilities: ["Silent Study Lounges", "Fiber Optic Wi-Fi", "Dedicated Laundry", "Car Park"],
    occupancyStatus: "Low",
    image: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "bld-danfodio",
    name: "Danfodio Hall (Male Hostel)",
    code: "DFD",
    category: "Hostel",
    coordinates: [11.1480, 7.6420],
    description: "Undergraduate male student residence blocks near the sports complex.",
    openingHours: "24/7 Resident Access",
    departments: ["Hostel Affairs"],
    facilities: ["Outdoor Courtyard", "Common TV Room", "Snack Mart"],
    occupancyStatus: "Busy",
    image: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "bld-senate",
    name: "ABU Senate Building & Administration",
    code: "SEN",
    category: "Admin",
    coordinates: [11.1540, 7.6510],
    description: "High-rise central administration tower housing Vice Chancellor's Office, Academic Registrar, Bursary, and Admissions.",
    openingHours: "08:00 - 16:00 (Mon-Fri)",
    departments: ["Vice Chancellor Office", "Academic Office", "Bursary", "Student Affairs Division"],
    facilities: ["Senate Chamber", "Help Desk", "Transcript Office", "Cash Office"],
    occupancyStatus: "Low",
    image: "https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "bld-sickbay",
    name: "ABU University Health Services (Sick Bay)",
    code: "SBAY",
    category: "Admin",
    coordinates: [11.1500, 7.6440],
    description: "Comprehensive campus health medical clinic providing 24/7 emergency consultation, pharmacy, and diagnostic lab.",
    openingHours: "24/7 Emergency Medical Care",
    departments: ["University Health Services", "Pharmacy", "Laboratory Services"],
    facilities: ["Ambulance Service", "Pharmacy Bay", "Observation Wards", "In-patient Clinic"],
    occupancyStatus: "Moderate",
    image: "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "bld-sports",
    name: "ABU Sports Complex & Gymnasium",
    code: "SPRT",
    category: "Recreation",
    coordinates: [11.1450, 7.6480],
    description: "Olympic-standard football pitch, athletics track, indoor gymnasium, basketball, and tennis courts.",
    openingHours: "06:30 - 21:00 (Daily)",
    departments: ["ABU Sports Council"],
    facilities: ["Fitness Gym", "Tennis Courts", "Basketball Pavilion", "Olympic Track"],
    occupancyStatus: "Moderate",
    image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "bld-kongo",
    name: "Kongo Campus (Faculty of Law & Administration)",
    code: "KNG",
    category: "Lecture",
    coordinates: [11.1120, 7.7200],
    description: "ABU Kongo Campus in Zaria city housing Faculty of Law, Faculty of Administration, Public Admin, and Law Library.",
    openingHours: "08:00 - 20:00 (Mon-Sat)",
    departments: ["Law", "Public Administration", "Accounting", "Business Administration"],
    facilities: ["Law Library", "Moot Court", "Administration Lecture Halls", "Hostel Blocks"],
    occupancyStatus: "Busy",
    image: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=600&q=80"
  }
];

export const INITIAL_CV: CVData = {
  fullName: "Alex Vance",
  email: "alex.vance@university.edu",
  phone: "+1 (555) 019-2831",
  linkedin: "linkedin.com/in/alexvance-ai",
  github: "github.com/alexvance",
  education: [
    {
      institution: "State University of Technology",
      degree: "B.S. Computer Science & Artificial Intelligence",
      graduationYear: "2027",
      gpa: "3.42 / 4.0"
    }
  ],
  experience: [
    {
      title: "Undergraduate AI Research Assistant",
      company: "Campus AI & Machine Perception Lab",
      duration: "Jan 2026 - Present",
      bullets: [
        "Architected offline quantized model inference pipelines using Ollama & C++ backends.",
        "Engineered synthetic dataset augmentation increasing model precision by 14.2%.",
        "Co-authored research paper on localized edge computing for university campus IoT networks."
      ]
    },
    {
      title: "Software Engineering Intern",
      company: "Nexus Cloud Systems",
      duration: "Jun 2025 - Aug 2025",
      bullets: [
        "Developed responsive React micro-frontend components serving 45,000 active monthly users.",
        "Optimized client state caching reducing API latency by 35ms."
      ]
    }
  ],
  projects: [
    {
      title: "Campus Ecosystem Super App",
      techStack: "React, Vite, Tailwind CSS, IndexedDB, Ollama Gemma 4",
      description: "Built an offline-first university super app with AI lecture notes parsing, facility complaint auto-routing, and interactive campus map navigation."
    }
  ],
  skills: [
    "TypeScript",
    "React / Vite",
    "Tailwind CSS",
    "Python & PyTorch",
    "Node.js & Express",
    "Ollama / LLMs",
    "Docker",
    "Git & CI/CD"
  ],
  aiSuggestions: [
    "Add quantifiable impact metrics to your software intern experience bullet points.",
    "Highlight experience with IndexedDB or local storage performance optimization.",
    "Include relevant coursework in Distributed Systems or Machine Learning."
  ]
};

export const CAREER_RECOMMENDATIONS: CareerRecommendation[] = [
  {
    roleTitle: "AI Systems Engineer",
    matchScore: 94,
    industry: "Artificial Intelligence & Edge Computing",
    averageSalary: "$115,000 - $155,000 / yr",
    requiredSkills: ["PyTorch/TensorFlow", "C++ / Rust", "ONNX Runtime", "Model Quantization", "Docker"],
    description: "Designs and deploys high-performance neural networks on local edge devices, smartphones, and embedded hardware.",
    roadmap: [
      "Master C++ memory management and CUDA GPU execution",
      "Study INT8 & FP16 quantization techniques with Ollama and GGML",
      "Build an edge AI audio/vision prototype on Raspberry Pi or Jetson Nano"
    ]
  },
  {
    roleTitle: "Full Stack Cloud Architect",
    matchScore: 89,
    industry: "Enterprise Software & SaaS",
    averageSalary: "$110,000 - $145,000 / yr",
    requiredSkills: ["React / Next.js", "Node.js / Express", "PostgreSQL / DynamoDB", "Kubernetes", "AWS / GCP"],
    description: "Architects scalable full-stack applications with robust offline sync and real-time backend capabilities.",
    roadmap: [
      "Deep dive into microservices and event-driven architecture",
      "Earn AWS Certified Solutions Architect or GCP Associate Engineer credential",
      "Contribute to open-source developer toolkits"
    ]
  },
  {
    roleTitle: "Product Data Analyst & Strategist",
    matchScore: 82,
    industry: "Tech Product & Finance",
    averageSalary: "$90,000 - $125,000 / yr",
    requiredSkills: ["SQL Advanced", "Python (Pandas/Polars)", "A/B Testing", "Tableau / Recharts", "Product Analytics"],
    description: "Leverages quantitative data analysis and machine learning models to drive user retention and product strategy.",
    roadmap: [
      "Master complex SQL window functions and cohort analysis",
      "Conduct data-driven product tear-downs for top apps",
      "Build interactive dashboard portfolios using Recharts or Streamlit"
    ]
  }
];
