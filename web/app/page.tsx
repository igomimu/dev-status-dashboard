'use client';

import { useEffect, useState } from 'react';

type RepoStatus = {
  path: string;
  name: string;
  branch: string;
  is_clean: boolean;
  has_unpushed: boolean;
  status_summary: string;
};

type DeviceStatus = {
  device_name: string;
  repos: RepoStatus[];
  last_updated: string;
};

export default function Home() {
  const [statuses, setStatuses] = useState<Record<string, DeviceStatus>>({});
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/report');
      const data = await res.json();
      setStatuses(data);
    } catch (error) {
      console.error('Failed to fetch status:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000); // Poll every 5 seconds
    return () => clearInterval(interval);
  }, []);

  if (loading && Object.keys(statuses).length === 0) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="animate-pulse">Loading Mission Control...</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-950 text-gray-100 p-8 font-sans">
      <header className="mb-12 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
            Vibe Coding Status
          </h1>
          <p className="text-gray-400 text-sm mt-1">Multi-Device Development Overview</p>
        </div>
        <div className="flex gap-2">
          {/* Add indicators or controls here */}
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.values(statuses).map((device) => (
          <div key={device.device_name} className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden shadow-xl">
            <div className="bg-gray-800/50 p-4 border-b border-gray-800 flex justify-between items-center">
              <h2 className="font-semibold text-lg text-white">{device.device_name}</h2>
              <span className="text-xs text-gray-400 mono">{new Date(device.last_updated).toLocaleTimeString()}</span>
            </div>

            <div className="p-4 space-y-3">
              {device.repos.map((repo) => (
                <div key={repo.path} className="flex flex-col gap-2 p-3 rounded-lg bg-gray-950/50 hover:bg-gray-800/50 transition-colors">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-gray-200">{repo.name}</span>
                    <div className="flex gap-2 text-xs">
                      <span className={`px-2 py-0.5 rounded-full ${repo.is_clean ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400'}`}>
                        {repo.is_clean ? 'Clean' : 'Modified'}
                      </span>
                      {repo.has_unpushed && (
                        <span className="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400">
                          Unpushed
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-xs text-gray-500">
                    <span className="font-mono">branch: {repo.branch}</span>
                    {/* <span className="truncate max-w-[150px]">{repo.path}</span> */}
                  </div>

                  {!repo.is_clean && (
                    <pre className="text-[10px] text-gray-400 bg-black/30 p-2 rounded overflow-x-auto">
                      {repo.status_summary}
                    </pre>
                  )}
                </div>
              ))}

              {device.repos.length === 0 && (
                <div className="text-center text-gray-500 py-4 text-sm">No repositories monitored</div>
              )}
            </div>
          </div>
        ))}

        {Object.keys(statuses).length === 0 && (
          <div className="col-span-full text-center py-20 text-gray-500">
            Waiting for agents to report...
          </div>
        )}
      </div>
    </main>
  );
}
