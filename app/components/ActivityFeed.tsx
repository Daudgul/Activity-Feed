'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Loader2, Plus, AlertCircle, RefreshCcw } from 'lucide-react';
import ActivityItem from './ActivityItem';

export default function ActivityFeed({ tenantId }: { tenantId: string }) {
  const [activities, setActivities] = useState<any[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isPosting, setIsPosting] = useState(false);
  const observerTarget = useRef<HTMLDivElement>(null);

  const fetchActivities = useCallback(async (isInitial = false) => {
    if (loading) return;
    setLoading(true);
    
    try {
      const currentCursor = isInitial ? '' : cursor;
      const url = `/api/activities?limit=10${currentCursor ? `&cursor=${encodeURIComponent(currentCursor)}` : ''}`;
      
      const res = await fetch(url, { 
        headers: { 'x-tenant-id': tenantId } 
      });

      if (!res.ok) throw new Error("Failed to fetch");
      
      const data = await res.json();
      setActivities(prev => isInitial ? data.activities : [...prev, ...data.activities]);
      setCursor(data.nextCursor);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [cursor, loading, tenantId]);

  useEffect(() => {
    fetchActivities(true);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && cursor && !loading) {
          fetchActivities();
        }
      },
      { threshold: 0.1 }
    );

    if (observerTarget.current) observer.observe(observerTarget.current);
    return () => observer.disconnect();
  }, [cursor, loading, fetchActivities]);

  const handleAddActivity = async () => {
    const tempId = `temp-${Date.now()}`;
    const newActivity = {
      actorId: "user_daud",
      actorName: "Daud Gul",
      type: "FILE_UPLOADED",
      entityId: "doc_882",
      metadata: { fileName: "Project_Specs.pdf" }
    };

    const optimisticItem = { 
      ...newActivity, 
      _id: tempId, 
      createdAt: new Date().toISOString(),
      isOptimistic: true 
    };
    setActivities(prev => [optimisticItem, ...prev]);

    try {
      setIsPosting(true);
      const res = await fetch('/api/activities', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-tenant-id': tenantId 
        },
        body: JSON.stringify(newActivity)
      });

      if (!res.ok) throw new Error("API Failed");
      
      const savedData = await res.json();
      setActivities(prev => prev.map(item => item._id === tempId ? savedData : item));
    } catch (err) {
      setActivities(prev => prev.filter(item => item._id !== tempId));
      alert("Failed to sync activity. UI rolled back.");
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center p-4 bg-slate-800/30 rounded-xl border border-slate-700/50 backdrop-blur-md">
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Live Stream</h3>
        <button 
          onClick={handleAddActivity}
          disabled={isPosting}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 text-white px-4 py-2 rounded-lg transition-all text-sm font-medium shadow-lg shadow-indigo-500/20"
        >
          {isPosting ? <RefreshCcw className="animate-spin" size={16} /> : <Plus size={16} />}
          Post Activity
        </button>
      </div>

      <div className="space-y-4">
        {activities.length === 0 && !loading && (
          <div className="text-center py-20 border-2 border-dashed border-slate-800 rounded-2xl">
            <AlertCircle className="mx-auto text-slate-600 mb-2" size={40} />
            <p className="text-slate-500">No activities found for this tenant.</p>
          </div>
        )}

        {activities.map((item) => (
          <ActivityItem key={item._id} activity={item} />
        ))}

        <div ref={observerTarget} className="h-16 flex items-center justify-center">
          {loading && (
            <div className="flex items-center gap-3 text-indigo-400">
              <Loader2 className="animate-spin" size={20} />
              <span className="text-sm font-medium">Loading more history...</span>
            </div>
          )}
          {!cursor && activities.length > 0 && (
            <span className="text-slate-600 text-xs font-mono uppercase tracking-widest">— End of Stream —</span>
          )}
        </div>
      </div>
    </div>
  );
}