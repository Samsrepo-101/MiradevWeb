const BASE_URL = "http://localhost/miradeweb-api";

const safeJson = async (res) => {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch (e) {
    console.error("Server returned non-JSON:", text);
    throw new Error("Server error: invalid response.");
  }
};

export const apiClient = {
  auth: {
    login: async (email, password) => {
      try {
        const res = await fetch(`${BASE_URL}/auth.php?action=login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const data = await safeJson(res);
        if (!res.ok) throw data;
        return data;
      } catch (error) {
        console.error("Login API Error:", error);
        throw error;
      }
    },
    register: async (userData) => {
      try {
        const res = await fetch(`${BASE_URL}/auth.php?action=register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(userData)
        });
        const data = await safeJson(res);
        if (!res.ok) throw data;
        return data;
      } catch (error) {
        console.error("Register API Error:", error);
        throw error;
      }
    },
    me: async (student_id) => {
      try {
        const res = await fetch(`${BASE_URL}/auth.php?action=me&student_id=${student_id}`);
        if (!res.ok) return null;
        return res.json();
      } catch (error) {
        console.error("Auth Me Error:", error);
        return null;
      }
    },
    logout: () => {
      localStorage.removeItem('user');
      window.location.href = '/';
    }
  },
  enrollment: {
    create: async (data) => {
      const res = await fetch(`${BASE_URL}/enrollment.php?action=create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const result = await safeJson(res);
      if (!res.ok) throw result;
      return result;
    },
    list: async (student_id) => {
      const res = await fetch(`${BASE_URL}/enrollment.php?action=list&student_id=${student_id}`);
      return res.json();
    }
  },
  reports: {
    getAttendance: async (student_id) => {
      const res = await fetch(`${BASE_URL}/reports.php?action=attendance&student_id=${student_id}`);
      return res.json();
    },
    getCertificates: async (student_id) => {
      const res = await fetch(`${BASE_URL}/reports.php?action=certificates&student_id=${student_id}`);
      return res.json();
    },
    getCourses: async () => {
      const res = await fetch(`${BASE_URL}/reports.php?action=courses&student_id=all`);
      return res.json();
    }
  },
  settings: {
    getSchoolInfo: async () => {
      try {
        const res = await fetch(`${BASE_URL}/settings.php?action=school`);
        return res.json();
      } catch (error) {
        console.error("Settings API Error:", error);
        return {};
      }
    },
    getSystemImages: async () => {
      try {
        const res = await fetch(`${BASE_URL}/settings.php?action=system_images`);
        return res.json();
      } catch (error) {
        console.error("System Images API Error:", error);
        return {};
      }
    }
  },
  student: {
    getRequirements: async (student_id) => {
      const res = await fetch(`${BASE_URL}/student.php?action=requirements&student_id=${student_id}`);
      return res.json();
    },
    getNotifications: async (student_id) => {
      const res = await fetch(`${BASE_URL}/student.php?action=notifications&student_id=${student_id}`);
      return res.json();
    },
    uploadRequirement: async (student_id, document_type, file) => {
      const formData = new FormData();
      formData.append('student_id', student_id);
      formData.append('document_type', document_type);
      formData.append('file', file);
      
      const res = await fetch(`${BASE_URL}/upload_document.php?action=upload`, {
        method: 'POST',
        body: formData,
        // Don't set Content-Type header when sending FormData, browser will set it with the boundary
      });
      const result = await safeJson(res);
      if (!res.ok) throw result;
      return result;
    },
    requestCertificate: async (data) => {
      const res = await fetch(`${BASE_URL}/student.php?action=request_certificate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const result = await safeJson(res);
      if (!res.ok) throw result;
      return result;
    },
    getCertificateRequests: async (student_id) => {
      const res = await fetch(`${BASE_URL}/student.php?action=certificate_requests&student_id=${student_id}`);
      return res.json();
    },
    updateProfile: async (data) => {
      const res = await fetch(`${BASE_URL}/student.php?action=update_profile`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const result = await safeJson(res);
      if (!res.ok) throw result;
      return result;
    },
    courses: {
      getAll: async () => {
        const res = await fetch('http://localhost/miradeweb-api/courses.php?action=list');
        if (!res.ok) throw new Error('Failed to fetch courses');
        return res.json();
      },
    },
    updatePassword: async (data) => {
      const res = await fetch(`${BASE_URL}/student.php?action=update_password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const result = await safeJson(res);
      if (!res.ok) throw result;
      return result;
    }
  }
};

