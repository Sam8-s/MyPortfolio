import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDb } from '../../context/DbContext';
import { supabase, isSupabaseConfigured } from '../../services/supabase';
import { dbService } from '../../services/dbService';

// Import All Tab Managers
import Overview from './Overview';
import ProfileManager from './ProfileManager';
import ProjectsManager from './ProjectsManager';
import SkillsManager from './SkillsManager';
import TestimonialsManager from './TestimonialsManager';
import MomentsManager from './MomentsManager';
import CertificationsManager from './CertificationsManager';
import ResumeManager from './ResumeManager';
import Inbox from './Inbox';
import SettingsManager from './SettingsManager';

import {
  LayoutDashboard, User, FolderGit2, Dumbbell, MessageSquarePlus,
  Camera, Award, FileSpreadsheet, MailOpen, Settings, LogOut,
  Sparkles, Database, BarChart3
} from 'lucide-react';

export const DashboardLayout = () => {
  const navigate = useNavigate();
  const { isDemoMode, projects, skills, moments, loading } = useDb();

  const [authorized, setAuthorized] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [unreadCount, setUnreadCount] = useState(0);

  // Protected Route Auth check
  useEffect(() => {
    const checkAuth = async () => {
      if (!isSupabaseConfigured) {
        // Local Demo session verification
        const token = sessionStorage.getItem('admin_token');
        if (token === 'demo_authorized_session') {
          setAuthorized(true);
        } else {
          navigate('/admin');
        }
      } else {
        // Supabase production session verification
        const { data: { session } } = await supabase.auth.getSession();
        const adminEmail = import.meta.env.VITE_ADMIN_EMAIL || 'd.samyu2626@gmail.com';
        if (session && session.user && session.user.email === adminEmail) {
          setAuthorized(true);
        } else {
          // Fall back to login page
          navigate('/admin');
        }
      }
    };
    checkAuth();
  }, [navigate]);

  // Load message inbox count
  useEffect(() => {
    if (!authorized) return;
    const fetchUnread = async () => {
      try {
        const messages = await dbService.getContactMessages();
        setUnreadCount(messages.filter(m => !m.read).length);
      } catch (err) {
        console.warn("Could not load unread stats", err);
      }
    };
    fetchUnread();
  }, [authorized, activeTab]);

  const handleLogout = async () => {
    if (isDemoMode) {
      sessionStorage.clear();
      navigate('/admin');
    } else {
      await supabase.auth.signOut();
      navigate('/admin');
    }
  };

  if (loading || !authorized) {
    return (
      <div className="min-h-screen bg-space-black flex flex-col items-center justify-center text-white">
        <div className="w-12 h-12 rounded-full border-4 border-t-cyan-400 border-r-violet-400 border-b-transparent border-l-transparent animate-spin" />
        <p className="mt-4 font-display text-xs text-gray-500 tracking-widest uppercase">
          Verifying Security Clearances...
        </p>
      </div>
    );
  }

  // Sidebar Menu list
  const menuItems = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'profile', label: 'Profile Photo & Bio', icon: <User className="w-4 h-4" /> },
    { id: 'projects', label: 'Projects CRUD', icon: <FolderGit2 className="w-4 h-4" /> },
    { id: 'skills', label: 'Skills Manager', icon: <Dumbbell className="w-4 h-4" /> },
    { id: 'moments', label: 'Moments Gallery', icon: <Camera className="w-4 h-4" /> },
    { id: 'testimonials', label: 'Testimonials', icon: <MessageSquarePlus className="w-4 h-4" /> },
    { id: 'certifications', label: 'Certifications', icon: <Award className="w-4 h-4" /> },
    { id: 'resume', label: 'Resume PDF', icon: <FileSpreadsheet className="w-4 h-4" /> },
    { id: 'inbox', label: 'Contact Messages', icon: <MailOpen className="w-4 h-4" />, countKey: 'unread' },
    { id: 'settings', label: 'Site Settings', icon: <Settings className="w-4 h-4" /> }
  ];

  const renderActiveView = () => {
    switch (activeTab) {
      case 'overview': return <Overview setActiveTab={setActiveTab} />;
      case 'profile': return <ProfileManager />;
      case 'projects': return <ProjectsManager />;
      case 'skills': return <SkillsManager />;
      case 'testimonials': return <TestimonialsManager />;
      case 'moments': return <MomentsManager />;
      case 'certifications': return <CertificationsManager />;
      case 'resume': return <ResumeManager />;
      case 'inbox': return <Inbox activeTab={activeTab} />;
      case 'settings': return <SettingsManager />;
      default: return <Overview setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-space-black text-gray-300 flex flex-col md:flex-row">
      
      {/* 1. Sidebar Column Navigation */}
      <aside className="w-full md:w-64 bg-space-dark/80 backdrop-blur-md border-b md:border-b-0 md:border-r border-white/5 p-6 flex flex-col justify-between shrink-0">
        <div className="space-y-8">
          
          {/* Admin title header */}
          <div className="flex items-center gap-2 border-b border-white/5 pb-4">
            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 flex items-center justify-center font-heading font-black text-xs text-white shadow-md">
              SD
            </div>
            <div>
              <h1 className="font-display font-black text-xs text-white uppercase tracking-wider">
                ADMIN BOARD
              </h1>
              <span className="text-[9px] text-gray-500 font-sans tracking-wide">
                Welcome, Samyuktha
              </span>
            </div>
          </div>

          {/* Menu Items List */}
          <div className="space-y-1.5">
            {menuItems.map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`
                  w-full flex items-center justify-between py-2 px-3 rounded-lg text-xs font-display font-medium uppercase tracking-wider transition-all
                  ${activeTab === item.id
                    ? 'bg-cyan-500/10 text-cyan-400 border-l-2 border-cyan-400 pl-4'
                    : 'text-gray-400 hover:bg-white/5 hover:text-white'}
                `}
              >
                <div className="flex items-center gap-2.5">
                  {item.icon}
                  <span>{item.label}</span>
                </div>
                {item.countKey === 'unread' && unreadCount > 0 && (
                  <span className="bg-cyan-400 text-space-black font-black text-[9px] px-1.5 py-0.5 rounded-full shadow-[0_0_8px_rgba(6,182,212,0.6)]">
                    {unreadCount}
                  </span>
                )}
              </button>
            ))}
          </div>

        </div>

        {/* Sidebar Footer Logout trigger */}
        <div className="pt-6 border-t border-white/5 mt-6 md:mt-0">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 py-2 px-3 rounded-lg text-xs font-display font-medium uppercase tracking-wider text-red-400 hover:bg-red-500/10 hover:text-red-300 transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout Panel</span>
          </button>
        </div>
      </aside>

      {/* 2. Main content display panel */}
      <main className="flex-1 flex flex-col min-h-0 bg-[#06080e]/40">
        
        {/* Upper stats summary dashboard bar */}
        <section className="bg-space-dark/40 border-b border-white/5 py-4 px-6 md:px-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-cyan-400" />
            <h2 className="font-display font-bold text-xs uppercase tracking-widest text-white">
              QUICK STATISTICS BAR
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-[10px] uppercase font-display tracking-widest">
            {/* Database indicator */}
            <div className="flex items-center gap-1">
              {isDemoMode ? (
                <>
                  <Database className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="text-cyan-400 font-bold">DEMO (LOCAL STORAGE)</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-violet-400 animate-pulse" />
                  <span className="text-violet-400 font-bold">SUPABASE DB LIVE</span>
                </>
              )}
            </div>

            {/* Total items stats */}
            <div className="flex gap-4 border-l border-white/10 pl-6 text-gray-500 font-medium">
              <div>PROJECTS: <span className="text-white font-bold">{projects.length}</span></div>
              <div>SKILLS: <span className="text-white font-bold">{skills.length}</span></div>
              <div>MOMENTS: <span className="text-white font-bold">{moments.length}</span></div>
            </div>
          </div>
        </section>

        {/* Dynamic active view manager container */}
        <div className="flex-1 p-6 md:p-8 overflow-y-auto">
          {renderActiveView()}
        </div>
      </main>

    </div>
  );
};

export default DashboardLayout;
