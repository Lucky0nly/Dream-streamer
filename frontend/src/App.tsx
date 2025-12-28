import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Register } from './pages/Register';

import DreamList from './components/dreams/DreamList';
import CreateDream from './components/dreams/CreateDream';
import DreamDetail from './components/dreams/DreamDetail';
import MindMapPage from './pages/MindMapPage';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            {/* Public Routes */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected Routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <DreamList />
              </ProtectedRoute>
            } />
            <Route path="/dreams/new" element={
              <ProtectedRoute>
                <CreateDream />
              </ProtectedRoute>
            } />
            <Route path="/dreams/:id" element={
              <ProtectedRoute>
                {/* We need a DreamDetail component, but I haven't created it yet. 
                    For now, reusing DreamList or creating a placeholder?
                    Actually task says 'Dream List & Detail Components'.
                    I'll create a simple DreamDetail placeholder or component now.
                    Wait, I should create DreamDetail.tsx first.
                    I will pause on this route addition until I create DreamDetail.
                    For now, I'll just update the CreateDream route which I did above implicitly by importing it.
                    Wait, I replaced the PLACEHOLDER CreateDream with the IMPORTED CreateDream.
                    So the routes are fine.
                 */}
                <DreamDetail />
              </ProtectedRoute>
            } />
            <Route path="/mindmap" element={
              <ProtectedRoute>
                <MindMapPage />
              </ProtectedRoute>
            } />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
