import React, { useState, useCallback, useEffect, lazy, Suspense } from 'react';
import { LogOut } from 'lucide-react';
import AppShell from './components/AppShell';
import { ConfirmDialog, Toast } from './components/Modal';
import LoginScreen from './screens/LoginScreen';
import AvatarSetupScreen from './screens/AvatarSetupScreen';
import ClassSelectionScreen from './screens/ClassSelectionScreen';
import HomeScreen from './screens/HomeScreen';
import ProfileMenuScreen from './screens/ProfileMenuScreen';
import MyCourseScreen from './screens/MyCourseScreen';
import TestScreen from './screens/TestScreen';
import PlaygroundScreen from './screens/PlaygroundScreen';
import ReportCardScreen from './screens/ReportCardScreen';
import RomaButton from './features/roma/RomaButton';
import { stopSpeaking } from './features/roma/speech';
import { INITIAL_STUDENTS } from './data/mockData';

// Lazy-load Roma panel so it doesn't bloat the initial app bundle
const RomaPanel = lazy(() => import('./features/roma/RomaPanel'));

const STORAGE_KEYS = {
  students: 'neon_universe_students_v1',
  activeStudentId: 'neon_universe_active_student_v1',
  signedIn: 'neon_universe_signed_in_v1',
};

function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota / privacy mode errors cleanly
  }
}

export default function App() {
  const [students, setStudents] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.students, null);
    return Array.isArray(saved) && saved.length > 0 ? saved : INITIAL_STUDENTS;
  });
  const [activeStudentId, setActiveStudentId] = useState(() => {
    const savedId = readStorage(STORAGE_KEYS.activeStudentId, INITIAL_STUDENTS[0].id);
    return savedId || INITIAL_STUDENTS[0].id;
  });
  const [screen, setScreen] = useState(() =>
    readStorage(STORAGE_KEYS.signedIn, false) ? 'home' : 'login'
  );
  const [isCreatingProfile, setIsCreatingProfile] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [romaOpen, setRomaOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Android / browser Back button closes the Roma panel cleanly
  useEffect(() => {
    const onPopState = () => {
      setRomaOpen((prev) => {
        if (prev) {
          stopSpeaking();
          return false;
        }
        return prev;
      });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const openRoma = useCallback(() => {
    setRomaOpen(true);
    try {
      if (!window.history.state?.romaOpen) {
        window.history.pushState({ romaOpen: true }, '');
      }
    } catch {
      // ignore history API quirks
    }
  }, []);

  const closeRoma = useCallback(() => {
    stopSpeaking();
    setRomaOpen(false);
    try {
      if (window.history.state?.romaOpen) {
        window.history.back();
      }
    } catch {
      // ignore
    }
  }, []);

  // Persist profiles & active session locally (survives Android app restarts)
  useEffect(() => {
    writeStorage(STORAGE_KEYS.students, students);
  }, [students]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.activeStudentId, activeStudentId);
  }, [activeStudentId]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.signedIn, screen !== 'login' && !(screen === 'avatar-setup' && isCreatingProfile));
  }, [screen, isCreatingProfile]);

  const activeStudent = students.find((s) => s.id === activeStudentId) || students[0];

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const navigate = (next) => {
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateActiveStudent = (updater) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === activeStudentId ? { ...s, ...(typeof updater === 'function' ? updater(s) : updater) } : s))
    );
  };

  const handleLoginSuccess = (studentId) => {
    setActiveStudentId(studentId);
    setIsCreatingProfile(false);
    navigate('home');
    const chosen = students.find((s) => s.id === studentId);
    showToast(`Welcome back, ${chosen?.name || 'Learner'}!`, 'success');
  };

  const handleStartFreshProfile = () => {
    setIsCreatingProfile(true);
    navigate('avatar-setup');
  };

  const handleAvatarSave = ({ name, avatarId, customPhoto }) => {
    if (isCreatingProfile) {
      const newId = `stu-${Date.now()}`;
      const newStudent = {
        id: newId,
        name,
        fullName: name,
        avatarId,
        customPhoto,
        enrolledClass: 3,
        exploringClass: 3,
        coins: 50,
        streakDays: 1,
        lessonsCompleted: 0,
        totalLessons: 24,
        testsCompleted: 0,
        totalTests: 6,
        hasActivity: false,
        parentName: 'Parent Account',
        phone: '+91 98765 43210',
        email: 'parent@example.com',
        planName: 'Free Explorer Plan',
        validUntil: 'Active',
      };
      setStudents((prev) => [...prev, newStudent]);
      setActiveStudentId(newId);
      setIsCreatingProfile(false);
      navigate('class-select');
      showToast(`Profile created for ${name}! +50 welcome coins.`, 'success');
    } else {
      updateActiveStudent({ name, fullName: name, avatarId, customPhoto });
      navigate('profile');
      showToast('Profile avatar & name updated!', 'success');
    }
  };

  const handleClassConfirm = ({ exploringClass, enrolledClass }) => {
    updateActiveStudent({ exploringClass, enrolledClass });
    navigate('home');
    showToast(`Ready for Class ${exploringClass}!`, 'success');
  };

  const handleChangeExploringClass = (classId) => {
    updateActiveStudent({ exploringClass: classId });
    showToast(
      classId === activeStudent.enrolledClass
        ? `Switched back to enrolled Class ${classId}.`
        : `Now exploring Class ${classId}.`,
      'info'
    );
  };

  const handleEarnCoins = (amount) => {
    updateActiveStudent((s) => ({ coins: s.coins + amount, hasActivity: true }));
  };

  const handleMarkLessonComplete = () => {
    updateActiveStudent((s) => ({
      lessonsCompleted: Math.min(s.totalLessons, s.lessonsCompleted + 1),
      hasActivity: true,
    }));
  };

  const handleCompleteQuiz = ({ coins }) => {
    updateActiveStudent((s) => ({
      coins: s.coins + coins,
      testsCompleted: Math.min(s.totalTests, s.testsCompleted + 1),
      streakDays: Math.max(1, s.streakDays),
      hasActivity: true,
    }));
  };

  const handleConfirmLogout = () => {
    setLogoutOpen(false);
    stopSpeaking();
    setRomaOpen(false);
    writeStorage(STORAGE_KEYS.signedIn, false);
    setScreen('login');
    window.scrollTo({ top: 0 });
    showToast('Signed out of demo session.', 'info');
  };

  const handleResetDemo = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEYS.students);
      window.localStorage.removeItem(STORAGE_KEYS.activeStudentId);
    } catch {
      // ignore
    }
    setStudents(INITIAL_STUDENTS);
    setActiveStudentId(INITIAL_STUDENTS[0].id);
    showToast('Demo data restored to defaults.', 'success');
  };

  // Dedicated standalone screens (no sidebar / bottom nav)
  let view = null;

  if (screen === 'login') {
    view = (
      <LoginScreen
        students={students}
        onLoginSuccess={handleLoginSuccess}
        onStartFreshProfile={handleStartFreshProfile}
      />
    );
  } else if (screen === 'avatar-setup' || screen === 'avatar-edit') {
    view = (
      <AvatarSetupScreen
        student={isCreatingProfile ? { name: '', avatarId: 'boy-aarav', customPhoto: null } : activeStudent}
        isEditing={!isCreatingProfile}
        onBack={() => navigate(isCreatingProfile ? 'login' : 'profile')}
        onSave={handleAvatarSave}
        showToast={showToast}
      />
    );
  } else if (screen === 'class-select') {
    view = (
      <ClassSelectionScreen
        student={activeStudent}
        onBack={() => navigate('home')}
        onConfirm={handleClassConfirm}
      />
    );
  } else {
    // Main app shell screens
    let screenContent = null;
    if (screen === 'home') {
      screenContent = (
        <HomeScreen
          student={activeStudent}
          onNavigate={navigate}
          onChangeExploringClass={handleChangeExploringClass}
          onEarnCoins={handleEarnCoins}
          onMarkLessonComplete={handleMarkLessonComplete}
          showToast={showToast}
        />
      );
    } else if (screen === 'profile') {
      screenContent = (
        <ProfileMenuScreen
          students={students}
          activeStudent={activeStudent}
          onSwitchStudent={(id) => {
            setActiveStudentId(id);
            const target = students.find((s) => s.id === id);
            showToast(`Switched to ${target?.name || 'student'}'s profile.`, 'success');
          }}
          onNavigate={navigate}
          onLogoutClick={() => setLogoutOpen(true)}
          onResetDemo={handleResetDemo}
          showToast={showToast}
        />
      );
    } else if (screen === 'course') {
      screenContent = (
        <MyCourseScreen
          student={activeStudent}
          onChangeExploringClass={handleChangeExploringClass}
          showToast={showToast}
        />
      );
    } else if (screen === 'test') {
      screenContent = (
        <TestScreen
          student={activeStudent}
          onChangeExploringClass={handleChangeExploringClass}
          onCompleteQuiz={handleCompleteQuiz}
          onNavigate={navigate}
          showToast={showToast}
        />
      );
    } else if (screen === 'playground') {
      screenContent = (
        <PlaygroundScreen
          student={activeStudent}
          onChangeExploringClass={handleChangeExploringClass}
          onEarnCoins={handleEarnCoins}
          showToast={showToast}
        />
      );
    } else if (screen === 'report') {
      screenContent = (
        <ReportCardScreen
          student={activeStudent}
          onNavigate={navigate}
          showToast={showToast}
        />
      );
    }

    view = (
      <AppShell
        activeScreen={screen}
        onNavigate={navigate}
        student={activeStudent}
        onLogoutClick={() => setLogoutOpen(true)}
        floatingAction={<RomaButton open={romaOpen} onClick={openRoma} />}
      >
        {screenContent}
      </AppShell>
    );
  }

  return (
    <>
      {view}

      {romaOpen && (
        <Suspense fallback={null}>
          <RomaPanel
            open={romaOpen}
            onClose={closeRoma}
            studentName={activeStudent.name}
            defaultClass={activeStudent.exploringClass}
          />
        </Suspense>
      )}

      <ConfirmDialog
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        onConfirm={handleConfirmLogout}
        title="Log out of NEON Universe?"
        message="You can sign right back into any demo profile anytime. Your local preview changes will reset only if you click Reset Demo Data."
        cancelLabel="Stay Signed In"
        confirmLabel="Log Out"
        variant="danger"
        icon={<LogOut size={26} />}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
