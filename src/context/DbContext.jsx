/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect } from 'react';
import { dbService, isDemoMode } from '../services/dbService';

const DbContext = createContext(null);

export const DbProvider = ({ children }) => {
  const [profile, setProfile] = useState(null);
  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);
  const [education, setEducation] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [moments, setMoments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [siteSettings, setSiteSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [resumePdf, setResumePdf] = useState("");

  const refreshAllData = async () => {
    try {
      setLoading(true);
      
      // Initialize database (seeding if in mock mode)
      await dbService.initDb();

      // Parallel requests to speed up load time
      const [
        profileData,
        projectsList,
        skillsList,
        educationList,
        testimonialsList,
        certificationsList,
        momentsList,
        categoriesList,
        settings,
        resumePdfData
      ] = await Promise.all([
        dbService.getProfile(),
        dbService.getProjects(),
        dbService.getSkills(),
        dbService.getEducation(),
        dbService.getTestimonials(),
        dbService.getCertifications(),
        dbService.getMoments(),
        dbService.getMomentCategories(),
        dbService.getSiteSettings(),
        dbService.getResumePdf()
      ]);

      setProfile(profileData || {
        name: "Samyuktha Doddapineni",
        photo_url: "",
        bio: "B.Tech CSE (AI & ML) student from JNTU Hyderabad.",
        tagline: "Motivated B.Tech student passionate about programming.",
        typewriter_roles: ["AI & ML Engineer", "Software Developer"],
        email: "d.samyu2626@gmail.com",
        phone: "6305107741",
        github: "https://github.com/Sam8-sh",
        linkedin: "https://www.linkedin.com/in/samyuktha-d-877625290"
      });

      setProjects(projectsList || []);
      setSkills(skillsList || []);
      setEducation(educationList || []);
      setTestimonials(testimonialsList || []);
      setCertifications(certificationsList || []);
      setMoments(momentsList || []);
      setCategories(categoriesList || []);
      setSiteSettings(settings || {});
      setResumePdf(resumePdfData || "");
      
      setError(null);
    } catch (err) {
      console.error("Error refreshing database context:", err);
      setError(err.message || "Failed to load database values.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    Promise.resolve().then(() => {
      refreshAllData();
    });
  }, []);

  return (
    <DbContext.Provider
      value={{
        profile,
        setProfile,
        projects,
        setProjects,
        skills,
        setSkills,
        education,
        setEducation,
        testimonials,
        setTestimonials,
        certifications,
        setCertifications,
        moments,
        setMoments,
        categories,
        setCategories,
        siteSettings,
        setSiteSettings,
        loading,
        error,
        refreshAllData,
        isDemoMode,
        resumePdf,
        setResumePdf
      }}
    >
      {children}
    </DbContext.Provider>
  );
};

export const useDb = () => {
  const context = useContext(DbContext);
  if (!context) {
    throw new Error('useDb must be used within a DbProvider');
  }
  return context;
};
