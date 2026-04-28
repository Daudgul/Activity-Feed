import { User, FileText, Settings, MessageSquare, Clock } from 'lucide-react';

const typeIcons: Record<string, any> = {
  FILE_UPLOADED: FileText,
  COMMENT_ADDED: MessageSquare,
  SETTING_CHANGED: Settings,
  GENERAL_EVENT: User
};

export default function ActivityItem({ activity }: { activity: any }) {
  const Icon = typeIcons[activity.type] || User;

  return (
    <div className={`group relative p-4 rounded-xl border transition-all duration-300 ${
      activity.isOptimistic 
      ? 'bg-indigo-500/5 border-indigo-500/40 animate-pulse' 
      : 'bg-slate-900/40 border-slate-800 hover:border-slate-700 hover:bg-slate-800/40'
    }`}>
      <div className="flex items-start gap-4">
        <div className={`mt-1 h-10 w-10 rounded-full flex items-center justify-center border transition-colors ${
          activity.isOptimistic ? 'bg-indigo-500/20 border-indigo-500/40' : 'bg-slate-800 border-slate-700 group-hover:border-indigo-500/50'
        }`}>
          <Icon size={18} className={activity.isOptimistic ? 'text-indigo-400' : 'text-slate-400 group-hover:text-indigo-400'} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-bold text-slate-200 truncate capitalize">
              {activity.actorName}
            </p>
            <div className="flex items-center gap-1.5 text-slate-500 whitespace-nowrap">
              <Clock size={12} />
              <span className="text-[10px] font-medium uppercase tracking-tighter">
                {new Date(activity.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
          
          <p className="text-sm text-slate-400 mt-1 leading-relaxed">
            <span className="text-indigo-400 font-semibold">{activity.type.replace('_', ' ')}</span>
            {' on '}
            <span className="text-slate-300 italic">#{activity.entityId}</span>
          </p>

          {activity.metadata && Object.keys(activity.metadata).length > 0 && (
            <div className="mt-3 text-[12px] bg-black/30 rounded-md p-2 border border-slate-800 font-mono text-emerald-400/80">
              {JSON.stringify(activity.metadata)}
            </div>
          )}
        </div>
      </div>
      
      {activity.isOptimistic && (
        <span className="absolute top-2 right-2 text-[8px] bg-indigo-500 text-white px-1.5 py-0.5 rounded uppercase font-black">
          Syncing
        </span>
      )}
    </div>
  );
}