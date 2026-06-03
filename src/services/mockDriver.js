// Helper to simulate network latency for responsive visual skeleton effects
const delay = (ms = 400) => new Promise(resolve => setTimeout(resolve, ms));

const STORAGE_KEYS = {
  PROFILE: 'portfolio_profile',
  PROJECTS: 'portfolio_projects',
  SKILLS: 'portfolio_skills',
  TESTIMONIALS: 'portfolio_testimonials',
  CERTIFICATIONS: 'portfolio_certifications',
  EDUCATION: 'portfolio_education',
  MOMENTS: 'portfolio_moments',
  MOMENT_CATEGORIES: 'portfolio_moment_categories',
  CONTACT_MESSAGES: 'portfolio_contact_messages',
  SITE_SETTINGS: 'portfolio_site_settings',
  RESUME: 'portfolio_resume_pdf'
};

// Initial Seed Data
const initialProfile = {
  name: "Samyuktha Doddapineni",
  photo_url: "", // Empty defaults to initials "SD"
  bio: "B.Tech CSE (AI & ML) student at JNTU Hyderabad with a passion for software development and artificial intelligence. Active core team member of the Data Science Club, experienced in building scalable ML models and real-time platforms.",
  tagline: "Motivated B.Tech (AI-ML) student passionate about programming and real-world ML applications.",
  typewriter_roles: ["AI & ML Engineer", "Software Developer", "Data Science Enthusiast"],
  email: "d.samyu2626@gmail.com",
  phone: "6305107741",
  github: "https://github.com/Sam8-sh",
  linkedin: "https://www.linkedin.com/in/samyuktha-d-877625290",
  updated_at: new Date().toISOString()
};

const initialProjects = [
  {
    id: "proj-1",
    title: "Stock Price Direction Predictor",
    tech_stack: ["Python", "XGBoost", "Pandas-ta", "Streamlit"],
    description: "ML model predicting next-day stock price direction using technical indicators (SMA, EMA, RSI, MACD) with an interactive Streamlit dashboard.",
    github_url: "https://github.com/Sam8-s/stock-price-direction-predictor",
    live_url: "",
    thumbnail_url: "",
    featured: true,
    order: 0,
    created_at: new Date().toISOString()
  },
  {
    id: "proj-2",
    title: "SMA/EMA Crossover Detection Tool",
    tech_stack: ["Python", "Fyers API", "Pandas-ta"],
    description: "Modular tool to fetch NSE stock data and detect Golden Cross / Death Cross signals using OOP architecture.",
    github_url: "https://gitlab.com/shravank242/investments.git",
    live_url: "",
    thumbnail_url: "",
    featured: true,
    order: 1,
    created_at: new Date().toISOString()
  },
  {
    id: "proj-3",
    title: "SAFE SAKHI",
    tech_stack: ["React Native", "Node.js", "Python", "MongoDB", "Firebase", "Twilio"],
    description: "Smart women safety platform with live GPS tracking, safe route navigation, and SOS emergency alerts.",
    github_url: "https://github.com/Sam8-s/SAFE_SAKHI_F0.git",
    live_url: "",
    thumbnail_url: "",
    featured: true,
    order: 2,
    created_at: new Date().toISOString()
  },
  {
    id: "proj-4",
    title: "Financial Data Scraper",
    tech_stack: ["Python", "Selenium"],
    description: "Web scraper to extract financial metrics (Sales, OPM) from dynamic pages to streamline financial data collection.",
    github_url: "https://github.com/Sam8-s/Finance_0project",
    live_url: "",
    thumbnail_url: "",
    featured: true,
    order: 3,
    created_at: new Date().toISOString()
  }
];

const initialEducation = [
  {
    id: "edu-1",
    degree: "B.Tech CSE (AI & ML)",
    institution: "JNTU Hyderabad",
    score: "CGPA: 8.98",
    year: "2022 - 2026",
    order: 0
  },
  {
    id: "edu-2",
    degree: "Intermediate MPC",
    institution: "Narayana Junior College, Hyderabad",
    score: "97.4%",
    year: "2020 - 2022",
    order: 1
  },
  {
    id: "edu-3",
    degree: "Schooling (CBSE)",
    institution: "Atomic Energy Central School, Manuguru",
    score: "402 / 500",
    year: "2020",
    order: 2
  }
];

const initialSkills = [
  // Programming Languages
  { id: "sk-1", name: "Python", category: "Programming Languages", proficiency: 5, order: 0 },
  { id: "sk-2", name: "Java", category: "Programming Languages", proficiency: 4, order: 1 },
  { id: "sk-3", name: "C", category: "Programming Languages", proficiency: 4, order: 2 },

  // Web Development
  { id: "sk-4", name: "HTML", category: "Web Development", proficiency: 5, order: 0 },
  { id: "sk-5", name: "CSS", category: "Web Development", proficiency: 4, order: 1 },
  { id: "sk-6", name: "JavaScript", category: "Web Development", proficiency: 4, order: 2 },

  // Data & AI
  { id: "sk-7", name: "Machine Learning", category: "Data & AI", proficiency: 5, order: 0 },
  { id: "sk-8", name: "Data Analytics", category: "Data & AI", proficiency: 4, order: 1 },
  { id: "sk-9", name: "XGBoost", category: "Data & AI", proficiency: 4, order: 2 },
  { id: "sk-10", name: "Streamlit", category: "Data & AI", proficiency: 5, order: 3 },

  // Data Engineering
  { id: "sk-11", name: "Pandas", category: "Data Engineering", proficiency: 5, order: 0 },
  { id: "sk-12", name: "NumPy", category: "Data Engineering", proficiency: 5, order: 1 },
  { id: "sk-13", name: "SQL (Basics)", category: "Data Engineering", proficiency: 3, order: 2 },
  { id: "sk-14", name: "DBMS", category: "Data Engineering", proficiency: 4, order: 3 },

  // Tools & APIs
  { id: "sk-15", name: "Fyers API", category: "Tools & APIs", proficiency: 4, order: 0 },
  { id: "sk-16", name: "Selenium", category: "Tools & APIs", proficiency: 5, order: 1 },
  { id: "sk-17", name: "Firebase", category: "Tools & APIs", proficiency: 4, order: 2 },
  { id: "sk-18", name: "Twilio", category: "Tools & APIs", proficiency: 3, order: 3 },
  { id: "sk-19", name: "React Native", category: "Tools & APIs", proficiency: 4, order: 4 },

  // Soft Skills
  { id: "sk-20", name: "Communication", category: "Soft Skills", proficiency: 5, order: 0 },
  { id: "sk-21", name: "Teamwork", category: "Soft Skills", proficiency: 5, order: 1 },
  { id: "sk-22", name: "Adaptability", category: "Soft Skills", proficiency: 5, order: 2 },
  { id: "sk-23", name: "Problem Solving", category: "Soft Skills", proficiency: 5, order: 3 }
];

const initialCertifications = [
  { id: "cert-1", title: "Google Cloud — Introduction to Generative AI Badge", organization: "Google Cloud", date: "2024", url: "", created_at: new Date().toISOString() },
  { id: "cert-2", title: "Deloitte — Technology Job Simulation", organization: "Deloitte / Forage", date: "Oct 2025", url: "", created_at: new Date().toISOString() },
  { id: "cert-3", title: "GeeksforGeeks — Data Science Course", organization: "GeeksforGeeks", date: "In Progress", url: "", created_at: new Date().toISOString() },
  { id: "cert-4", title: "Dept. of CSE — Machine Learning Workshop", organization: "JNTUH CSE Dept", date: "Completed", url: "", created_at: new Date().toISOString() }
];

const initialCategories = [
  { id: "cat-1", name: "Hackathon", color_accent: "cyan", order: 0 },
  { id: "cat-2", name: "Workshop", color_accent: "violet", order: 1 },
  { id: "cat-3", name: "Club Activity", color_accent: "cyan", order: 2 },
  { id: "cat-4", name: "Conference", color_accent: "violet", order: 3 },
  { id: "cat-5", name: "Achievement", color_accent: "cyan", order: 4 }
];

const initialSiteSettings = {
  show_hero: "true",
  show_about: "true",
  show_projects: "true",
  show_skills: "true",
  show_certifications: "true",
  show_resume: "true",
  show_testimonials: "true",
  show_moments: "true",
  show_contact: "true",
  site_title: "Samyuktha Doddapineni | 3D AI-ML Engineer Portfolio",
  meta_description: "Interactive 3D developer portfolio of Samyuktha Doddapineni, a B.Tech CSE AI & ML Student from JNTU Hyderabad.",
  seo_keywords: "Samyuktha, Doddapineni, JNTUH, AI & ML, Software Developer, 3D Portfolio, Python, Machine Learning"
};

// Seeding Initial Values in localStorage
const getOrSeed = (key, defaultData) => {
  const item = localStorage.getItem(key);
  if (!item || item === '[]' || item === 'null') {
    // Only skip seeding if the defaultData itself is an empty array
    if (Array.isArray(defaultData) && defaultData.length === 0) {
      localStorage.setItem(key, JSON.stringify(defaultData));
      return defaultData;
    }
    localStorage.setItem(key, JSON.stringify(defaultData));
    return defaultData;
  }
  
  try {
    const parsed = JSON.parse(item);
    // If the cached array is empty but we have a non-empty seed array, re-seed it!
    if (Array.isArray(parsed) && parsed.length === 0 && Array.isArray(defaultData) && defaultData.length > 0) {
      localStorage.setItem(key, JSON.stringify(defaultData));
      return defaultData;
    }
    return parsed;
  } catch {
    localStorage.setItem(key, JSON.stringify(defaultData));
    return defaultData;
  }
};

// Pre-seeding logic execution
export const seedMockData = () => {
  getOrSeed(STORAGE_KEYS.PROFILE, initialProfile);
  getOrSeed(STORAGE_KEYS.PROJECTS, initialProjects);
  getOrSeed(STORAGE_KEYS.EDUCATION, initialEducation);
  getOrSeed(STORAGE_KEYS.SKILLS, initialSkills);
  getOrSeed(STORAGE_KEYS.CERTIFICATIONS, initialCertifications);
  getOrSeed(STORAGE_KEYS.MOMENT_CATEGORIES, initialCategories);
  getOrSeed(STORAGE_KEYS.MOMENTS, []);
  getOrSeed(STORAGE_KEYS.TESTIMONIALS, []);
  getOrSeed(STORAGE_KEYS.CONTACT_MESSAGES, []);
  getOrSeed(STORAGE_KEYS.SITE_SETTINGS, initialSiteSettings);
  getOrSeed(STORAGE_KEYS.RESUME, ""); // Base64 Resume PDF placeholder
};

// Execution Drivers
export const mockDriver = {
  initDb: async () => {
    seedMockData();
    return true;
  },

  // 1. Profile Photo & Bio
  getProfile: async () => {
    await delay(300);
    return getOrSeed(STORAGE_KEYS.PROFILE, initialProfile);
  },

  updateProfile: async (profileData) => {
    await delay(500);
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profileData));
    return profileData;
  },

  uploadProfilePhoto: async (base64Image) => {
    await delay(600);
    const profile = getOrSeed(STORAGE_KEYS.PROFILE, initialProfile);
    profile.photo_url = base64Image;
    profile.updated_at = new Date().toISOString();
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    return base64Image;
  },

  // 2. Projects
  getProjects: async () => {
    await delay(400);
    const projs = getOrSeed(STORAGE_KEYS.PROJECTS, initialProjects);
    return projs.sort((a, b) => a.order - b.order);
  },

  createProject: async (project) => {
    await delay(500);
    const projs = getOrSeed(STORAGE_KEYS.PROJECTS, initialProjects);
    const newProj = {
      ...project,
      id: `proj-${Date.now()}`,
      order: projs.length,
      created_at: new Date().toISOString()
    };
    projs.push(newProj);
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projs));
    return newProj;
  },

  updateProject: async (id, updatedFields) => {
    await delay(500);
    const projs = getOrSeed(STORAGE_KEYS.PROJECTS, initialProjects);
    const index = projs.findIndex(p => p.id === id);
    if (index !== -1) {
      projs[index] = { ...projs[index], ...updatedFields };
      localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projs));
      return projs[index];
    }
    throw new Error("Project not found");
  },

  deleteProject: async (id) => {
    await delay(400);
    let projs = getOrSeed(STORAGE_KEYS.PROJECTS, initialProjects);
    projs = projs.filter(p => p.id !== id);
    // Reindex order values
    projs.forEach((p, idx) => p.order = idx);
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projs));
    return true;
  },

  reorderProjects: async (orderedList) => {
    await delay(300);
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(orderedList));
    return orderedList;
  },

  // 3. Education Timeline
  getEducation: async () => {
    await delay(300);
    const edus = getOrSeed(STORAGE_KEYS.EDUCATION, initialEducation);
    return edus.sort((a, b) => a.order - b.order);
  },

  updateEducation: async (list) => {
    await delay(400);
    localStorage.setItem(STORAGE_KEYS.EDUCATION, JSON.stringify(list));
    return list;
  },

  // 4. Skills Manager
  getSkills: async () => {
    await delay(300);
    const sks = getOrSeed(STORAGE_KEYS.SKILLS, initialSkills);
    return sks.sort((a, b) => a.order - b.order);
  },

  createSkill: async (skill) => {
    await delay(400);
    const sks = getOrSeed(STORAGE_KEYS.SKILLS, initialSkills);
    const newSkill = {
      ...skill,
      id: `sk-${Date.now()}`,
      order: sks.filter(s => s.category === skill.category).length
    };
    sks.push(newSkill);
    localStorage.setItem(STORAGE_KEYS.SKILLS, JSON.stringify(sks));
    return newSkill;
  },

  updateSkill: async (id, updatedFields) => {
    await delay(400);
    const sks = getOrSeed(STORAGE_KEYS.SKILLS, initialSkills);
    const index = sks.findIndex(s => s.id === id);
    if (index !== -1) {
      sks[index] = { ...sks[index], ...updatedFields };
      localStorage.setItem(STORAGE_KEYS.SKILLS, JSON.stringify(sks));
      return sks[index];
    }
    throw new Error("Skill not found");
  },

  deleteSkill: async (id) => {
    await delay(300);
    let sks = getOrSeed(STORAGE_KEYS.SKILLS, initialSkills);
    sks = sks.filter(s => s.id !== id);
    localStorage.setItem(STORAGE_KEYS.SKILLS, JSON.stringify(sks));
    return true;
  },

  reorderSkills: async (orderedList) => {
    await delay(300);
    localStorage.setItem(STORAGE_KEYS.SKILLS, JSON.stringify(orderedList));
    return orderedList;
  },

  // 5. Testimonials
  getTestimonials: async () => {
    await delay(400);
    const tests = getOrSeed(STORAGE_KEYS.TESTIMONIALS, []);
    return tests.sort((a, b) => a.order - b.order);
  },

  createTestimonial: async (test) => {
    await delay(500);
    const tests = getOrSeed(STORAGE_KEYS.TESTIMONIALS, []);
    const newTest = {
      ...test,
      id: `test-${Date.now()}`,
      order: tests.length,
      visible: test.visible !== undefined ? test.visible : true,
      created_at: new Date().toISOString()
    };
    tests.push(newTest);
    localStorage.setItem(STORAGE_KEYS.TESTIMONIALS, JSON.stringify(tests));
    return newTest;
  },

  updateTestimonial: async (id, updatedFields) => {
    await delay(400);
    const tests = getOrSeed(STORAGE_KEYS.TESTIMONIALS, []);
    const index = tests.findIndex(t => t.id === id);
    if (index !== -1) {
      tests[index] = { ...tests[index], ...updatedFields };
      localStorage.setItem(STORAGE_KEYS.TESTIMONIALS, JSON.stringify(tests));
      return tests[index];
    }
    throw new Error("Testimonial not found");
  },

  deleteTestimonial: async (id) => {
    await delay(300);
    let tests = getOrSeed(STORAGE_KEYS.TESTIMONIALS, []);
    tests = tests.filter(t => t.id !== id);
    tests.forEach((t, idx) => t.order = idx);
    localStorage.setItem(STORAGE_KEYS.TESTIMONIALS, JSON.stringify(tests));
    return true;
  },

  reorderTestimonials: async (orderedList) => {
    await delay(300);
    localStorage.setItem(STORAGE_KEYS.TESTIMONIALS, JSON.stringify(orderedList));
    return orderedList;
  },

  // 6. Moments & Categories
  getMoments: async () => {
    await delay(400);
    const mom = getOrSeed(STORAGE_KEYS.MOMENTS, []);
    return mom.sort((a, b) => a.order - b.order);
  },

  createMoment: async (moment) => {
    await delay(600);
    const mom = getOrSeed(STORAGE_KEYS.MOMENTS, []);
    const newMom = {
      ...moment,
      id: `mom-${Date.now()}`,
      order: mom.length,
      visible: moment.visible !== undefined ? moment.visible : true,
      created_at: new Date().toISOString()
    };
    mom.push(newMom);
    localStorage.setItem(STORAGE_KEYS.MOMENTS, JSON.stringify(mom));
    return newMom;
  },

  updateMoment: async (id, updatedFields) => {
    await delay(500);
    const mom = getOrSeed(STORAGE_KEYS.MOMENTS, []);
    const index = mom.findIndex(m => m.id === id);
    if (index !== -1) {
      mom[index] = { ...mom[index], ...updatedFields };
      localStorage.setItem(STORAGE_KEYS.MOMENTS, JSON.stringify(mom));
      return mom[index];
    }
    throw new Error("Moment not found");
  },

  deleteMoment: async (id) => {
    await delay(400);
    let mom = getOrSeed(STORAGE_KEYS.MOMENTS, []);
    mom = mom.filter(m => m.id !== id);
    mom.forEach((m, idx) => m.order = idx);
    localStorage.setItem(STORAGE_KEYS.MOMENTS, JSON.stringify(mom));
    return true;
  },

  reorderMoments: async (orderedList) => {
    await delay(300);
    localStorage.setItem(STORAGE_KEYS.MOMENTS, JSON.stringify(orderedList));
    return orderedList;
  },

  getMomentCategories: async () => {
    await delay(300);
    return getOrSeed(STORAGE_KEYS.MOMENT_CATEGORIES, initialCategories);
  },

  createMomentCategory: async (category) => {
    await delay(400);
    const cats = getOrSeed(STORAGE_KEYS.MOMENT_CATEGORIES, initialCategories);
    const newCat = {
      ...category,
      id: `cat-${Date.now()}`,
      order: cats.length
    };
    cats.push(newCat);
    localStorage.setItem(STORAGE_KEYS.MOMENT_CATEGORIES, JSON.stringify(cats));
    return newCat;
  },

  updateMomentCategory: async (id, updatedFields) => {
    await delay(400);
    const cats = getOrSeed(STORAGE_KEYS.MOMENT_CATEGORIES, initialCategories);
    const index = cats.findIndex(c => c.id === id);
    if (index !== -1) {
      cats[index] = { ...cats[index], ...updatedFields };
      localStorage.setItem(STORAGE_KEYS.MOMENT_CATEGORIES, JSON.stringify(cats));
      return cats[index];
    }
    throw new Error("Category not found");
  },

  deleteMomentCategory: async (id) => {
    await delay(400);
    let cats = getOrSeed(STORAGE_KEYS.MOMENT_CATEGORIES, initialCategories);
    cats = cats.filter(c => c.id !== id);
    localStorage.setItem(STORAGE_KEYS.MOMENT_CATEGORIES, JSON.stringify(cats));

    // Fall back existing moments with this deleted category to "Uncategorized"
    let mom = getOrSeed(STORAGE_KEYS.MOMENTS, []);
    let affected = false;
    mom.forEach(m => {
      if (m.category === id) {
        m.category = "Uncategorized";
        affected = true;
      }
    });
    if (affected) {
      localStorage.setItem(STORAGE_KEYS.MOMENTS, JSON.stringify(mom));
    }
    return true;
  },

  // 7. Certifications
  getCertifications: async () => {
    await delay(300);
    const certs = getOrSeed(STORAGE_KEYS.CERTIFICATIONS, initialCertifications);
    return certs.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  createCertification: async (cert) => {
    await delay(400);
    const certs = getOrSeed(STORAGE_KEYS.CERTIFICATIONS, initialCertifications);
    const newCert = {
      ...cert,
      id: `cert-${Date.now()}`,
      created_at: new Date().toISOString()
    };
    certs.push(newCert);
    localStorage.setItem(STORAGE_KEYS.CERTIFICATIONS, JSON.stringify(certs));
    return newCert;
  },

  deleteCertification: async (id) => {
    await delay(300);
    let certs = getOrSeed(STORAGE_KEYS.CERTIFICATIONS, initialCertifications);
    certs = certs.filter(c => c.id !== id);
    localStorage.setItem(STORAGE_KEYS.CERTIFICATIONS, JSON.stringify(certs));
    return true;
  },

  // 8. Resume Manager
  getResumePdf: async () => {
    await delay(400);
    return localStorage.getItem(STORAGE_KEYS.RESUME) || "";
  },

  updateResumePdf: async (base64Pdf) => {
    await delay(500);
    localStorage.setItem(STORAGE_KEYS.RESUME, base64Pdf);
    return true;
  },

  // 9. Contact Submissions
  submitContactMessage: async (msg) => {
    await delay(500);
    const inbox = getOrSeed(STORAGE_KEYS.CONTACT_MESSAGES, []);
    const newMsg = {
      ...msg,
      id: `msg-${Date.now()}`,
      read: false,
      created_at: new Date().toISOString()
    };
    inbox.push(newMsg);
    localStorage.setItem(STORAGE_KEYS.CONTACT_MESSAGES, JSON.stringify(inbox));
    return newMsg;
  },

  getContactMessages: async () => {
    await delay(300);
    const inbox = getOrSeed(STORAGE_KEYS.CONTACT_MESSAGES, []);
    return inbox.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  toggleMessageRead: async (id) => {
    await delay(200);
    const inbox = getOrSeed(STORAGE_KEYS.CONTACT_MESSAGES, []);
    const index = inbox.findIndex(m => m.id === id);
    if (index !== -1) {
      inbox[index].read = !inbox[index].read;
      localStorage.setItem(STORAGE_KEYS.CONTACT_MESSAGES, JSON.stringify(inbox));
      return inbox[index];
    }
    throw new Error("Message not found");
  },

  deleteContactMessage: async (id) => {
    await delay(300);
    let inbox = getOrSeed(STORAGE_KEYS.CONTACT_MESSAGES, []);
    inbox = inbox.filter(m => m.id !== id);
    localStorage.setItem(STORAGE_KEYS.CONTACT_MESSAGES, JSON.stringify(inbox));
    return true;
  },

  // 10. Site Settings
  getSiteSettings: async () => {
    await delay(300);
    return getOrSeed(STORAGE_KEYS.SITE_SETTINGS, initialSiteSettings);
  },

  updateSiteSettings: async (settings) => {
    await delay(400);
    localStorage.setItem(STORAGE_KEYS.SITE_SETTINGS, JSON.stringify(settings));
    return settings;
  }
};
