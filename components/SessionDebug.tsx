"use client"

import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';

export default function SessionDebug() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [sessionDetails, setSessionDetails] = useState<any>(null);

  useEffect(() => {
    async function checkSessionDetails() {
      const { data, error } = await supabase.auth.getSession();
      if (error) console.error("Session error:", error);
      setSessionDetails(data);
    }

    checkSessionDetails();
  }, [isAuthenticated]);

  if (isLoading) {
    return <p className="p-4 bg-gray-50 text-gray-500 rounded">Loading session info...</p>;
  }

  return (
    <div className="p-4 bg-gray-50 rounded border text-xs font-mono">
      <h3 className="font-bold mb-2">Debug Session Info:</h3>
      <p>Auth Status: {isAuthenticated ? '✅ Authenticated' : '❌ Not authenticated'}</p>
      <p>Loading: {isLoading ? 'True' : 'False'}</p>
      <p>User Email: {user?.email || 'None'}</p>
      {sessionDetails && sessionDetails.session && (
        <>
          <p className="mt-2">Session exists: ✅</p>
          <p>Expires at: {new Date(sessionDetails.session.expires_at * 1000).toLocaleString()}</p>
        </>
      )}
      {!sessionDetails?.session && <p className="text-red-500 mt-2">No session found</p>}

      <div className="mt-4">
        <button
          className="bg-gray-200 px-2 py-1 rounded text-xs"
          onClick={async () => {
            await checkSessionDetails();
          }}
        >
          Refresh Session Info
        </button>
      </div>
    </div>
  );

  async function checkSessionDetails() {
    const { data, error } = await supabase.auth.getSession();
    if (error) console.error("Session error:", error);
    setSessionDetails(data);
    console.log("Current session:", data);
  }
}
