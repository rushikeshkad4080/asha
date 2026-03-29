import React, { useState, useEffect, useRef } from 'react';
import { 
  Shield, Zap, Activity, Cpu, ArrowRight, Terminal, 
  BarChart3, RefreshCcw, Play, Send, LayoutDashboard, 
  History, AlertCircle, Check, Download, Trash2, Github,
  User, ClipboardList
} from 'lucide-react';

// Configuration for your FastAPI backend
const API_BASE = "http://localhost:8000";

const App = () => {
  const [view, setView] = useState('landing'); // 'landing' or 'app'
  const [text, setText] = useState("");
  const [tasks, setTasks] = useState([]);
  const [logs, setLogs] = useState([]);
  const [health, setHealth] = useState({ health_score: 0, risk: "No tasks" });
  const [loading, setLoading] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  
  const logEndRef = useRef(null);

  // Auto-scroll logs to bottom
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  // 🧠 TASK EXTRACTION (PROCESS)
  const processText = async () => {
    if (!text) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/process`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      const data = await res.json();
      if (data.error) {
        alert(data.error);
      } else {
        setTasks(data.tasks || []);
        // Fetch health status after processing
        fetchHealth();
      }
    } catch (err) {
      alert("Backend not running! Start FastAPI on port 8000.");
    } finally {
      setLoading(false);
    }
  };

  // ⚙️ EXECUTION WORKFLOW (RUN)
  const runWorkflow = async () => {
    if (tasks.length === 0) {
      alert("No tasks to run! Process some text first.");
      return;
    }
    setIsRunning(true);
    try {
      // 1. Run the workflow
      const res = await fetch(`${API_BASE}/run`);
      const data = await res.json();
      setTasks(data.tasks || []);

      // 2. Fetch the updated logs
      const logRes = await fetch(`${API_BASE}/logs`);
      const logData = await logRes.json();
      setLogs(logData || []); // Adapt to your FastAPI logs_db structure

      // 3. Fetch health status
      fetchHealth();
    } catch (err) {
      alert("Run failed! Check backend connection.");
    } finally {
      setIsRunning(false);
    }
  };

  const fetchHealth = async () => {
    try {
      const res = await fetch(`${API_BASE}/health`);
      const data = await res.json();
      setHealth(data);
    } catch (e) { 
      console.warn("Health metrics unavailable."); 
    }
  };

  const exportReport = () => {
    const reportData = {
      project: "A.S.H.A. - Autonomous Self-Healing Auditor",
      timestamp: new Date().toLocaleString(),
      summary: health,
      tasks: tasks,
      logs: logs
    };
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ASHA_Report_${Date.now()}.json`;
    link.click();
  };

  // --- VIEWS ---

  if (view === 'landing') {
    return (
      <div className="min-h-screen bg-[#0a0c10] text-slate-200 selection:bg-blue-500/30 font-sans">
        <nav className="flex justify-between items-center p-6 border-b border-slate-800 bg-[#0a0c10]/80 backdrop-blur-md sticky top-0 z-50">
          <div className="flex items-center space-x-2 cursor-pointer" onClick={() => setView('landing')}>
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Shield className="text-white" size={24} />
            </div>
            <span className="text-2xl font-black text-white tracking-tighter">ASHA<span className="text-blue-500">.ai</span></span>
          </div>
          <button 
            onClick={() => setView('app')}
            className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2.5 rounded-xl font-bold transition flex items-center space-x-2"
          >
            <span>Launch Dashboard</span>
            <ArrowRight size={18} />
          </button>
        </nav>
        
        <header className="max-w-6xl mx-auto py-32 px-6 text-center">
          <div className="inline-block px-4 py-1.5 mb-8 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-bold animate-fade-in">
            ET AI HACKATHON 2026 | TRACK 2: AUTONOMOUS WORKFLOWS
          </div>
          <h1 className="text-6xl md:text-8xl font-black mb-8 leading-[1.1] text-white tracking-tight">
            The Self-Healing <br/> <span className="bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">Agentic Workforce</span>
          </h1>
          <p className="text-xl text-slate-400 max-w-3xl mx-auto mb-12 leading-relaxed">
            A multi-agent system that takes ownership of complex enterprise processes. 
            Extract tasks, execute workflows, and monitor self-healing cycles in real-time.
          </p>
          <div className="flex justify-center">
            <button 
              onClick={() => setView('app')}
              className="bg-white text-black px-10 py-4 rounded-2xl font-black text-xl hover:bg-blue-50 transition-all flex items-center space-x-3 shadow-2xl active:scale-95"
            >
              <span>Go to Dashboard</span>
              <Zap size={24} fill="currentColor" />
            </button>
          </div>
        </header>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0d1117] text-slate-300 flex flex-col md:flex-row font-sans">
      {/* Sidebar */}
      <aside className="w-full md:w-80 bg-[#161b22] border-r border-slate-800 p-6 flex flex-col sticky top-0 h-screen">
        <div className="flex items-center space-x-2 mb-12 cursor-pointer" onClick={() => setView('landing')}>
          <Shield className="text-blue-500" size={28} />
          <span className="text-xl font-black text-white tracking-tighter">ASHA<span className="text-blue-500">.ai</span></span>
        </div>

        <div className="space-y-2 flex-grow">
          <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Navigation</div>
          <button className="w-full flex items-center space-x-3 p-3.5 rounded-2xl bg-blue-600 text-white font-bold shadow-lg shadow-blue-600/20">
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </button>
          <button onClick={exportReport} className="w-full flex items-center space-x-3 p-3.5 rounded-2xl hover:bg-slate-800 font-bold transition">
            <Download size={20} />
            <span>Export Report</span>
          </button>
        </div>

        {/* Health Card */}
        <div className="mt-auto pt-8 border-t border-slate-800">
          <div className="bg-[#0d1117] rounded-3xl p-5 border border-slate-800 shadow-inner">
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-black text-slate-400 uppercase tracking-widest">System Health</span>
              <span className={`text-sm font-black ${health.health_score > 70 ? 'text-emerald-400' : 'text-red-400'}`}>
                {health.health_score}%
              </span>
            </div>
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-500 ${health.health_score > 70 ? 'bg-emerald-500' : 'bg-red-500'}`}
                style={{ width: `${health.health_score}%` }}
              ></div>
            </div>
            <div className="mt-4 flex items-center justify-between text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              <span>Risk: {health.risk}</span>
              <Activity size={12} />
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow p-4 md:p-10 overflow-y-auto">
        <div className="max-w-6xl mx-auto space-y-8">
          
          {/* Input Area */}
          <div className="bg-[#161b22] border border-slate-800 rounded-[2rem] p-8 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <Cpu size={120} />
            </div>
            <h2 className="text-2xl font-black text-white flex items-center space-x-3 mb-6">
              <Zap size={24} className="text-blue-500" />
              <span>Agent Command Center</span>
            </h2>
            
            <div className="relative">
              <textarea 
                className="w-full bg-[#0d1117] border border-slate-800 rounded-2xl p-6 text-white text-lg placeholder:text-slate-600 focus:ring-2 focus:ring-blue-500/50 focus:outline-none transition-all min-h-[160px] resize-none"
                placeholder="Enter workflow description (e.g., 'Extract tasks for the marketing team launch next Friday...')"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              <div className="absolute bottom-6 right-6 flex items-center space-x-3">
                {text && <button onClick={() => setText("")} className="p-2 text-slate-500 hover:text-red-400"><Trash2 size={20} /></button>}
                <button 
                  onClick={processText}
                  disabled={loading}
                  className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-xl font-black text-lg flex items-center space-x-2 transition-all active:scale-95 shadow-xl shadow-blue-600/20"
                >
                  {loading ? <RefreshCcw className="animate-spin" size={20} /> : <Send size={20} />}
                  <span>Process</span>
                </button>
                <button 
                  onClick={runWorkflow}
                  disabled={isRunning || tasks.length === 0}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3 rounded-xl font-black text-lg flex items-center space-x-2 transition-all active:scale-95 shadow-xl shadow-emerald-600/20 disabled:opacity-50"
                >
                  {isRunning ? <RefreshCcw className="animate-spin" size={20} /> : <Play size={20} fill="currentColor" />}
                  <span>Run Workflow</span>
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Task Display */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xl font-black text-white flex items-center space-x-2">
                  <ClipboardList className="text-blue-500" size={20} />
                  <span>Task Manifest</span>
                </h3>
                <span className="text-[10px] font-mono text-slate-500">{tasks.length} Active Tasks</span>
              </div>
              
              <div className="grid grid-cols-1 gap-4">
                {tasks.length === 0 ? (
                  <div className="p-12 text-center bg-[#161b22] border border-dashed border-slate-800 rounded-3xl text-slate-600 italic">
                    Pipeline empty. Process some text to generate tasks.
                  </div>
                ) : (
                  tasks.map((t, i) => (
                    <div key={i} className="p-6 bg-[#161b22] border border-slate-800 rounded-[1.5rem] hover:border-blue-500/50 transition-all group">
                      <div className="flex justify-between items-start mb-4">
                        <h4 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors">{t.task}</h4>
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                          t.status === 'completed' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' :
                          t.status === 'failed' ? 'bg-red-500/10 text-red-500 border border-red-500/20' :
                          t.status === 'running' ? 'bg-blue-500/10 text-blue-400 animate-pulse' :
                          'bg-slate-800 text-slate-400 border border-slate-700'
                        }`}>
                          {t.status}
                        </span>
                      </div>
                      <div className="flex items-center space-x-6 text-sm text-slate-400">
                        <div className="flex items-center space-x-2">
                          <User size={14} className="text-slate-600" />
                          <span>{t.owner}</span>
                        </div>
                        <div className="flex items-center space-x-2 italic">
                          <Zap size={14} className="text-yellow-500" />
                          <span>{t.reason || "Awaiting assignment"}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Logs Display */}
            <div className="lg:col-span-1">
              <div className="bg-[#0d1117] border border-slate-800 rounded-[2rem] h-[600px] flex flex-col shadow-2xl overflow-hidden sticky top-10">
                <div className="bg-[#161b22] px-6 py-4 border-b border-slate-800 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Terminal size={18} className="text-blue-500" />
                    <span className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Audit Trail</span>
                  </div>
                  <div className="flex space-x-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500/30" />
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/30" />
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/30" />
                  </div>
                </div>
                
                <div className="p-6 font-mono text-[11px] overflow-y-auto space-y-3 flex-grow scrollbar-hide">
                  {logs.length === 0 && (
                    <div className="text-slate-700 border-l-2 border-slate-800 pl-4 py-2 italic">
                      No logs recorded for this session.
                    </div>
                  )}
                  {logs.map((l, i) => (
                    <div key={i} className="flex space-x-3 group border-l-2 border-slate-800 pl-4 hover:border-blue-500 transition-colors py-0.5">
                      <span className="text-slate-300">
                        {typeof l === 'object' ? (
                          <>
                            <span className="text-slate-600">[{new Date(l.time).toLocaleTimeString([], {hour12:false})}]</span>
                            <span className={`ml-2 ${l.event.includes('✅') || l.event.includes('Completed') ? 'text-emerald-400' : l.event.includes('❌') ? 'text-red-400' : 'text-blue-400'}`}>
                              {l.event}
                            </span>
                          </>
                        ) : l}
                      </span>
                    </div>
                  ))}
                  <div ref={logEndRef} />
                </div>
                <div className="bg-[#161b22] p-4 text-[9px] font-bold text-slate-600 text-center border-t border-slate-800 tracking-[0.3em]">
                   SECURE AGENT SESSION 
                </div>
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
};

export default App;