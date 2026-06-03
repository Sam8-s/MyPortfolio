import { supabase } from './supabase';

// Helper to upload files to Supabase Storage
const uploadToBucket = async (bucketName, filePath, file) => {
  // If the file is already a URL, return it
  if (typeof file === 'string' && (file.startsWith('http') || file.startsWith('data:'))) {
    return file;
  }

  const tryCreateBucket = async () => {
    try {
      await supabase.storage.createBucket(bucketName, { public: true });
      return true;
    } catch (e) {
      console.warn("Auto-creation of bucket failed:", e);
      return false;
    }
  };

  try {
    // Perform upload
    let { error } = await supabase.storage
      .from(bucketName)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true
      });

    if (error) {
      const msg = error.message ? error.message.toLowerCase() : '';
      if (msg.includes('bucket not found') || msg.includes('does not exist')) {
        await tryCreateBucket();
        // Retry
        const { error: retryError } = await supabase.storage
          .from(bucketName)
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: true
          });
        if (!retryError) {
          const { data: { publicUrl } } = supabase.storage
            .from(bucketName)
            .getPublicUrl(filePath);
          return publicUrl;
        }
        error = retryError;
      }

      const finalMsg = error.message ? error.message.toLowerCase() : '';
      if (finalMsg.includes('bucket not found') || finalMsg.includes('does not exist')) {
        throw new Error(`Bucket "${bucketName}" not found. Please log in to your Supabase dashboard and create a public bucket named "${bucketName}".`);
      }
      if (finalMsg.includes('policy') || finalMsg.includes('permission') || finalMsg.includes('unauthorized') || finalMsg.includes('allowed')) {
        throw new Error(`Upload to "${bucketName}" was blocked by database Row-Level Security (RLS) policies. Please check your Supabase Storage policies for the "${bucketName}" bucket.`);
      }
      throw error;
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from(bucketName)
      .getPublicUrl(filePath);

    return publicUrl;
  } catch (err) {
    const msg = err.message ? err.message.toLowerCase() : '';
    if (msg.includes('bucket not found') || msg.includes('does not exist')) {
      await tryCreateBucket();
      try {
        const { error: retryError } = await supabase.storage
          .from(bucketName)
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: true
          });
        if (!retryError) {
          const { data: { publicUrl } } = supabase.storage
            .from(bucketName)
            .getPublicUrl(filePath);
          return publicUrl;
        }
      } catch (e) {
        console.warn("Retry after auto-create failed:", e);
      }
      throw new Error(`Bucket "${bucketName}" not found. Please log in to your Supabase dashboard and create a public bucket named "${bucketName}".`, { cause: err });
    }
    if (msg.includes('policy') || msg.includes('permission') || msg.includes('unauthorized') || msg.includes('allowed')) {
      throw new Error(`Upload to "${bucketName}" was blocked by database Row-Level Security (RLS) policies. Please check your Supabase Storage policies for the "${bucketName}" bucket.`, { cause: err });
    }
    throw err;
  }
};

// Converts Base64 dataURI to real Blob for Supabase uploads
const base64ToBlob = (base64String) => {
  const parts = base64String.split(';base64,');
  const contentType = parts[0].split(':')[1];
  const raw = window.atob(parts[1]);
  const rawLength = raw.length;
  const uInt8Array = new Uint8Array(rawLength);

  for (let i = 0; i < rawLength; ++i) {
    uInt8Array[i] = raw.charCodeAt(i);
  }

  return new Blob([uInt8Array], { type: contentType });
};

export const supabaseDriver = {
  initDb: async () => {
    // Check connection
    const { error } = await supabase.from('profile').select('count', { count: 'exact', head: true });
    if (error) {
      console.warn("Supabase tables might not be fully created yet:", error.message);
    }
    return true;
  },

  // 1. Profile Manager
  getProfile: async () => {
    const { data, error } = await supabase
      .from('profile')
      .select('*')
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  updateProfile: async (profileData) => {
    const { data, error } = await supabase
      .from('profile')
      .upsert({ ...profileData, updated_at: new Date().toISOString() })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  uploadProfilePhoto: async (imageFileOrBase64) => {
    let blob = imageFileOrBase64;
    let fileExt = 'png';

    if (typeof imageFileOrBase64 === 'string' && imageFileOrBase64.startsWith('data:image')) {
      blob = base64ToBlob(imageFileOrBase64);
      fileExt = imageFileOrBase64.split(';')[0].split('/')[1] || 'png';
    } else if (imageFileOrBase64.name) {
      fileExt = imageFileOrBase64.name.split('.').pop() || 'png';
    }

    const fileName = `profile-photo-${Date.now()}.${fileExt}`;
    const publicUrl = await uploadToBucket('profile-photos', fileName, blob);

    // Update the profile table directly
    const profile = await supabaseDriver.getProfile();
    if (profile) {
      await supabaseDriver.updateProfile({
        ...profile,
        photo_url: publicUrl
      });
    }

    return publicUrl;
  },

  // 2. Projects
  getProjects: async () => {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('order', { ascending: true });

    if (error) throw error;
    return data;
  },

  createProject: async (project) => {
    // If there is a thumbnail image to upload
    let thumbnailUrl = project.thumbnail_url;
    if (thumbnailUrl && thumbnailUrl.startsWith('data:')) {
      const blob = base64ToBlob(thumbnailUrl);
      const fileName = `project-${Date.now()}.png`;
      thumbnailUrl = await uploadToBucket('project-thumbnails', fileName, blob);
    }

    const { data, error } = await supabase
      .from('projects')
      .insert({ ...project, thumbnail_url: thumbnailUrl })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  updateProject: async (id, updatedFields) => {
    let thumbnailUrl = updatedFields.thumbnail_url;
    if (thumbnailUrl && thumbnailUrl.startsWith('data:')) {
      const blob = base64ToBlob(thumbnailUrl);
      const fileName = `project-${Date.now()}.png`;
      thumbnailUrl = await uploadToBucket('project-thumbnails', fileName, blob);
      updatedFields.thumbnail_url = thumbnailUrl;
    }

    const { data, error } = await supabase
      .from('projects')
      .update(updatedFields)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  deleteProject: async (id) => {
    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  },

  reorderProjects: async (orderedList) => {
    // Batch update order on Supabase in parallel
    await Promise.all(orderedList.map(item =>
      supabase.from('projects').update({ order: item.order }).eq('id', item.id)
    ));
    return orderedList;
  },

  // 3. Education Timeline
  getEducation: async () => {
    const { data, error } = await supabase
      .from('education')
      .select('*')
      .order('order', { ascending: true });

    if (error) throw error;
    return data;
  },

  updateEducation: async (list) => {
    try {
      // 1. Fetch current education rows from Supabase to track deletions
      const { data: existing } = await supabase.from('education').select('id');
      const existingIds = existing ? existing.map(e => e.id) : [];
      
      // 2. Identify and delete rows removed in the UI
      const newIds = list.map(item => item.id).filter(id => id && !id.startsWith('edu-'));
      const idsToDelete = existingIds.filter(id => !newIds.includes(id));
      
      if (idsToDelete.length > 0) {
        await supabase.from('education').delete().in('id', idsToDelete);
      }
      
      // 3. Upsert education entries
      for (const item of list) {
        const itemToSave = { ...item };
        
        // If it has a mock string ID (like 'edu-1' or 'edu-171...'), remove it 
        // so Supabase can automatically assign a valid database UUID
        if (itemToSave.id && itemToSave.id.startsWith('edu-')) {
          delete itemToSave.id;
        }
        
        const { error } = await supabase
          .from('education')
          .upsert(itemToSave);
          
        if (error) throw error;
      }
      return list;
    } catch (err) {
      console.error("Supabase updateEducation failed:", err);
      throw err;
    }
  },

  // 4. Skills Manager
  getSkills: async () => {
    const { data, error } = await supabase
      .from('skills')
      .select('*')
      .order('order', { ascending: true });

    if (error) throw error;
    return data;
  },

  createSkill: async (skill) => {
    const { data, error } = await supabase
      .from('skills')
      .insert(skill)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  updateSkill: async (id, updatedFields) => {
    const { data, error } = await supabase
      .from('skills')
      .update(updatedFields)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  deleteSkill: async (id) => {
    const { error } = await supabase
      .from('skills')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  },

  reorderSkills: async (orderedList) => {
    await Promise.all(orderedList.map(item =>
      supabase.from('skills').update({ order: item.order }).eq('id', item.id)
    ));
    return orderedList;
  },

  // 5. Testimonials
  getTestimonials: async () => {
    const { data, error } = await supabase
      .from('testimonials')
      .select('*')
      .order('order', { ascending: true });

    if (error) throw error;
    return data.map(item => ({
      id: item.id,
      name: item.name,
      role: item.position,
      company: item.organization,
      text: item.quote,
      photo_url: item.photo_url,
      visible: item.visible,
      order: item.order,
      created_at: item.created_at
    }));
  },

  createTestimonial: async (test) => {
    let photoUrl = test.photo_url;
    if (photoUrl && photoUrl.startsWith('data:')) {
      const blob = base64ToBlob(photoUrl);
      const fileName = `testimonial-${Date.now()}.png`;
      photoUrl = await uploadToBucket('testimonial-avatars', fileName, blob);
    }

    const payload = {
      name: test.name,
      position: test.role,
      organization: test.company,
      quote: test.text,
      photo_url: photoUrl,
      visible: test.visible !== undefined ? test.visible : true,
      order: test.order
    };

    const { data, error } = await supabase
      .from('testimonials')
      .insert(payload)
      .select()
      .single();

    if (error) throw error;
    return {
      id: data.id,
      name: data.name,
      role: data.position,
      company: data.organization,
      text: data.quote,
      photo_url: data.photo_url,
      visible: data.visible,
      order: data.order,
      created_at: data.created_at
    };
  },

  updateTestimonial: async (id, updatedFields) => {
    let photoUrl = updatedFields.photo_url;
    if (photoUrl && photoUrl.startsWith('data:')) {
      const blob = base64ToBlob(photoUrl);
      const fileName = `testimonial-${Date.now()}.png`;
      photoUrl = await uploadToBucket('testimonial-avatars', fileName, blob);
      updatedFields.photo_url = photoUrl;
    }

    const payload = {};
    if (updatedFields.name !== undefined) payload.name = updatedFields.name;
    if (updatedFields.role !== undefined) payload.position = updatedFields.role;
    if (updatedFields.company !== undefined) payload.organization = updatedFields.company;
    if (updatedFields.text !== undefined) payload.quote = updatedFields.text;
    if (updatedFields.photo_url !== undefined) payload.photo_url = updatedFields.photo_url;
    if (updatedFields.visible !== undefined) payload.visible = updatedFields.visible;
    if (updatedFields.order !== undefined) payload.order = updatedFields.order;

    const { data, error } = await supabase
      .from('testimonials')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return {
      id: data.id,
      name: data.name,
      role: data.position,
      company: data.organization,
      text: data.quote,
      photo_url: data.photo_url,
      visible: data.visible,
      order: data.order,
      created_at: data.created_at
    };
  },

  deleteTestimonial: async (id) => {
    const { error } = await supabase
      .from('testimonials')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  },

  reorderTestimonials: async (orderedList) => {
    await Promise.all(orderedList.map(item =>
      supabase.from('testimonials').update({ order: item.order }).eq('id', item.id)
    ));
    return orderedList;
  },

  // 6. Moments & Categories
  getMoments: async () => {
    const { data, error } = await supabase
      .from('moments')
      .select('*')
      .order('order', { ascending: true });

    if (error) throw error;
    return data.map(item => ({
      id: item.id,
      caption: item.title,
      category: item.category,
      photo_url: item.photo_url,
      visible: item.visible,
      order: item.order,
      created_at: item.created_at,
      date: item.created_at ? new Date(item.created_at).toLocaleDateString(undefined, { month: 'short', year: 'numeric' }) : 'Recent'
    }));
  },

  createMoment: async (moment) => {
    let photoUrl = moment.photo_url;
    if (photoUrl && photoUrl.startsWith('data:')) {
      const blob = base64ToBlob(photoUrl);
      const fileName = `moment-${Date.now()}.png`;
      photoUrl = await uploadToBucket('moments', fileName, blob);
    }

    const payload = {
      title: moment.caption,
      category: moment.category,
      photo_url: photoUrl,
      visible: moment.visible !== undefined ? moment.visible : true,
      order: moment.order
    };

    const { data, error } = await supabase
      .from('moments')
      .insert(payload)
      .select()
      .single();

    if (error) throw error;
    return {
      id: data.id,
      caption: data.title,
      category: data.category,
      photo_url: data.photo_url,
      visible: data.visible,
      order: data.order,
      created_at: data.created_at,
      date: data.created_at ? new Date(data.created_at).toLocaleDateString(undefined, { month: 'short', year: 'numeric' }) : 'Recent'
    };
  },

  updateMoment: async (id, updatedFields) => {
    let photoUrl = updatedFields.photo_url;
    if (photoUrl && photoUrl.startsWith('data:')) {
      const blob = base64ToBlob(photoUrl);
      const fileName = `moment-${Date.now()}.png`;
      photoUrl = await uploadToBucket('moments', fileName, blob);
      updatedFields.photo_url = photoUrl;
    }

    const payload = {};
    if (updatedFields.caption !== undefined) payload.title = updatedFields.caption;
    if (updatedFields.category !== undefined) payload.category = updatedFields.category;
    if (updatedFields.photo_url !== undefined) payload.photo_url = updatedFields.photo_url;
    if (updatedFields.visible !== undefined) payload.visible = updatedFields.visible;
    if (updatedFields.order !== undefined) payload.order = updatedFields.order;

    const { data, error } = await supabase
      .from('moments')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return {
      id: data.id,
      caption: data.title,
      category: data.category,
      photo_url: data.photo_url,
      visible: data.visible,
      order: data.order,
      created_at: data.created_at,
      date: data.created_at ? new Date(data.created_at).toLocaleDateString(undefined, { month: 'short', year: 'numeric' }) : 'Recent'
    };
  },

  deleteMoment: async (id) => {
    const { error } = await supabase
      .from('moments')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  },

  reorderMoments: async (orderedList) => {
    await Promise.all(orderedList.map(item =>
      supabase.from('moments').update({ order: item.order }).eq('id', item.id)
    ));
    return orderedList;
  },

  getMomentCategories: async () => {
    const { data, error } = await supabase
      .from('moment_categories')
      .select('*')
      .order('order', { ascending: true });

    if (error) throw error;
    return data;
  },

  createMomentCategory: async (category) => {
    const { data, error } = await supabase
      .from('moment_categories')
      .insert(category)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  updateMomentCategory: async (id, updatedFields) => {
    const { data, error } = await supabase
      .from('moment_categories')
      .update(updatedFields)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  deleteMomentCategory: async (id) => {
    const { error } = await supabase
      .from('moment_categories')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  },

  // 7. Certifications
  getCertifications: async () => {
    const { data, error } = await supabase
      .from('certifications')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  createCertification: async (cert) => {
    const { data, error } = await supabase
      .from('certifications')
      .insert(cert)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  deleteCertification: async (id) => {
    const { error } = await supabase
      .from('certifications')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  },

  // 8. Resume Manager
  getResumePdf: async () => {
    // Fetch directly from resume bucket path
    const { data, error } = await supabase.storage
      .from('resume')
      .list('', { limit: 1 });

    if (error || !data || data.length === 0) return "";

    const { data: { publicUrl } } = supabase.storage
      .from('resume')
      .getPublicUrl(data[0].name);

    return publicUrl;
  },

  updateResumePdf: async (base64PdfOrFile) => {
    let blob = base64PdfOrFile;
    if (typeof base64PdfOrFile === 'string' && base64PdfOrFile.startsWith('data:application/pdf')) {
      blob = base64ToBlob(base64PdfOrFile);
    }
    const publicUrl = await uploadToBucket('resume', 'samyuktha-d-resume.pdf', blob);
    return publicUrl;
  },

  // 9. Contact Submissions
  submitContactMessage: async (msg) => {
    const { data, error } = await supabase
      .from('contact_messages')
      .insert(msg)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  getContactMessages: async () => {
    const { data, error } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  toggleMessageRead: async (id) => {
    // First read
    const { data: current } = await supabase
      .from('contact_messages')
      .select('read')
      .eq('id', id)
      .single();

    const { data, error } = await supabase
      .from('contact_messages')
      .update({ read: !current?.read })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  deleteContactMessage: async (id) => {
    const { error } = await supabase
      .from('contact_messages')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  },

  // 10. Site Settings
  getSiteSettings: async () => {
    const { data, error } = await supabase
      .from('site_settings')
      .select('*');

    if (error) throw error;

    // Map list of key-value pairs back to settings object
    const settings = {};
    data.forEach(item => {
      settings[item.key] = item.value;
    });
    return settings;
  },

  updateSiteSettings: async (settings) => {
    for (const [key, value] of Object.entries(settings)) {
      await supabase
        .from('site_settings')
        .upsert({ key, value });
    }
    return settings;
  }
};
