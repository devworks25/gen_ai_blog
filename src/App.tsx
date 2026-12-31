import { useState } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { ChatSignIn } from './components/ChatWindow/ChatSignIn';
import { ChatWindow } from './components/ChatWindow/ChatWindow';
import { NavigationBar } from './components/NavigationBar/NavigationBar';
import { useAuth } from './hooks/useAuth';
import { BlogPostDetailPage } from './pages/BlogPostDetailPage/BlogPostDetailPage';
import { BlogPostFormPage } from './pages/BlogPostFormPage/BlogPostFormPage';
import { CommentReviewPage } from './pages/CommentReviewPage/CommentReviewPage';
import { HomePage } from './pages/HomePage/HomePage';
import { ManagePostsPage } from './pages/ManagePostsPage/ManagePostsPage';
import { NotFoundPage } from './pages/NotFoundPage/NotFoundPage';
import { SignInCallbackPage } from './pages/SignInCallbackPage/SignInCallbackPage';
import { SignUpPage } from './pages/SignUpPage/SignUpPage';

export function App() {
  const { pathname, search } = useLocation();
  const { userSession } = useAuth();
  // Counts the agent's changes, so that the list of own posts loads again after each one.
  const [agentChanges, setAgentChanges] = useState(0);
  const listVersion = pathname === '/manage-posts' ? agentChanges : 0;

  return (
    <>
      <NavigationBar />
      {/* The key gives every address a fresh page, so no old text or messages stay behind. */}
      <main key={pathname + search + listVersion}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/posts/new" element={<BlogPostFormPage />} />
          <Route path="/posts/:postSlug" element={<BlogPostDetailPage />} />
          <Route path="/posts/:postId/edit" element={<BlogPostFormPage />} />
          <Route path="/posts/:postId/preview" element={<BlogPostDetailPage />} />
          <Route path="/manage-posts" element={<ManagePostsPage />} />
          <Route path="/comments" element={<CommentReviewPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/auth/user/callback" element={<SignInCallbackPage loginRole="user" />} />
          <Route path="/auth/agent/callback" element={<SignInCallbackPage loginRole="agent" />} />
          <Route path="/auth/admin/callback" element={<SignInCallbackPage loginRole="admin" />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      {/* The key starts a new chat after another sign-in, so nobody sees an old conversation. */}
      {userSession ? (
        <ChatWindow
          key={userSession.accessToken}
          accessToken={userSession.accessToken}
          onBlogChange={() => setAgentChanges((current) => current + 1)}
        />
      ) : (
        <ChatSignIn />
      )}
    </>
  );
}
