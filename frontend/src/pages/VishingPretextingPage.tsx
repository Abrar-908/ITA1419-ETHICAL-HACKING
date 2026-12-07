import React, { useState, useEffect } from 'react';
import {
  PhoneCall,
  Volume2,
  VolumeX,
  Play,
  Pause,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Shield,
  PhoneForwarded,
  RotateCcw,
  BarChart3,
  History,
  TrendingDown,
  TrendingUp,
  Building,
  UserCheck,
  AlertOctagon,
  FileText,
  Search,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Info
} from 'lucide-react';
import { Card, Button, Badge, StatCard } from '../components/common';
import { api, VulnerabilityCalculatorData, ScenarioAttemptData } from '../services/api';

export interface ScenarioChoiceRecord {
  id: string;
  text: string;
  is_safest: boolean;
  risk_score: number;
  behavior_type: string;
  explanation: string;
  evaluation_tag: string;
}

export interface VishingScenarioRecord {
  id: number;
  title: string;
  category: string;
  difficulty: string;
  caller_identity: string;
  spoofed_number: string;
  scenario_brief: string;
  audio_text?: string;
  correct_choice?: string;
  evaluation_dimension?: string;
  choices?: ScenarioChoiceRecord[];
  suspicious_cues: string[];
  safe_countermeasures: string[];
}

export const VishingPretextingPage: React.FC = () => {
  const [scenarios, setScenarios] = useState<VishingScenarioRecord[]>([]);
  const [selectedScenario, setSelectedScenario] = useState<VishingScenarioRecord | null>(null);
  const [activeTab, setActiveTab] = useState<'simulation' | 'calculator' | 'history'>('simulation');
  const [scenariosError, setScenariosError] = useState<string | null>(null);
  const [loadingScenarios, setLoadingScenarios] = useState(true);

  // Simulation & Audio state
  const [isPlaying, setIsPlaying] = useState(false);
  const [speechRate, setSpeechRate] = useState<number>(0.95);
  const [userChoice, setUserChoice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [assessmentResult, setAssessmentResult] = useState<{
    score: number;
    passed: boolean;
    choiceLetter: string;
    feedback: string;
    evaluationTag?: string;
  } | null>(null);

  // Calculator & History state from API
  const [calculatorData, setCalculatorData] = useState<VulnerabilityCalculatorData | null>(null);
  const [historyAttempts, setHistoryAttempts] = useState<ScenarioAttemptData[]>([]);
  const [historySearch, setHistorySearch] = useState('');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState('ALL');
  const [isLoadingMetrics, setIsLoadingMetrics] = useState(false);

  // Load scenarios from API
  useEffect(() => {
    setLoadingScenarios(true);
    setScenariosError(null);
    api.getScenarios()
      .then((data) => {
        if (data && data.length > 0) {
          const mapped: VishingScenarioRecord[] = data.map((s) => ({
            id: s.id,
            title: s.title,
            category: s.category,
            difficulty: s.difficulty as any,
            caller_identity: s.caller_identity,
            spoofed_number: s.spoofed_number,
            scenario_brief: s.description || s.script_content,
            audio_text: s.audio_text,
            correct_choice: s.correct_choice || 'C',
            evaluation_dimension: s.evaluation_dimension,
            choices: s.decision_tree_json ? JSON.parse(s.decision_tree_json) : undefined,
            suspicious_cues: s.suspicious_cues_json ? JSON.parse(s.suspicious_cues_json) : [],
            safe_countermeasures: s.safe_countermeasures_json ? JSON.parse(s.safe_countermeasures_json) : [],
          }));
          setScenarios(mapped);
          setSelectedScenario(mapped[0]);
        }
      })
      .catch((err: any) => {
        setScenariosError(err?.message || 'Unable to load scenarios from backend.');
      })
      .finally(() => setLoadingScenarios(false));
  }, []);

  // Load calculator metrics and history
  const loadMetricsAndHistory = () => {
    setIsLoadingMetrics(true);
    Promise.all([
      api.getVulnerabilityCalculator().catch(() => null),
      api.getScenarioHistory().catch(() => [])
    ]).then(([calc, hist]) => {
      if (calc) setCalculatorData(calc);
      if (hist) setHistoryAttempts(hist);
      setIsLoadingMetrics(false);
    });
  };

  useEffect(() => {
    loadMetricsAndHistory();
  }, [activeTab]);

  // Web Speech API Text-to-Speech Playback
  const handlePlayVoice = (text: string) => {
    if ('speechSynthesis' in window) {
      if (isPlaying) {
        window.speechSynthesis.cancel();
        setIsPlaying(false);
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = speechRate;
      utterance.pitch = 1.0;
      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);
      window.speechSynthesis.speak(utterance);
      setIsPlaying(true);
    } else {
      setIsPlaying(!isPlaying);
    }
  };

  const handleSelectScenario = (sc: VishingScenarioRecord) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSelectedScenario(sc);
    setIsPlaying(false);
    setUserChoice(null);
    setAssessmentResult(null);
  };

  const handleChooseResponse = async (choice: ScenarioChoiceRecord) => {
    if (!selectedScenario) return;
    setUserChoice(choice.id);
    setIsSubmitting(true);
    setScenariosError(null);

    try {
      const res = await api.submitScenarioAttempt(selectedScenario.id, choice.id, {
        selected_choice: choice.id,
        detected_suspicion: choice.is_safest,
        vulnerability_score: choice.risk_score,
        feedback_notes: choice.explanation,
      });

      setAssessmentResult({
        score: res.vulnerability_score,
        passed: res.detected_suspicion,
        choiceLetter: choice.id,
        feedback: res.feedback_notes || choice.explanation,
        evaluationTag: choice.evaluation_tag,
      });
    } catch (e: any) {
      setScenariosError(e?.message || 'Failed to save scenario assessment to database.');
    } finally {
      setIsSubmitting(false);
      loadMetricsAndHistory();
    }
  };

  const handleReset = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setUserChoice(null);
    setAssessmentResult(null);
    setIsPlaying(false);
  };

  // Filter history
  const filteredHistory = historyAttempts.filter((a) => {
    const matchesSearch =
      (a.user_full_name || '').toLowerCase().includes(historySearch.toLowerCase()) ||
      (a.scenario_title || '').toLowerCase().includes(historySearch.toLowerCase()) ||
      (a.scenario_category || '').toLowerCase().includes(historySearch.toLowerCase());
    const matchesDept = selectedDeptFilter === 'ALL' || a.department_name === selectedDeptFilter;
    return matchesSearch && matchesDept;
  });

  return (
    <div className="space-y-6">
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-800 bg-[#0B1222]">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-lg bg-purple-500/10 border border-purple-500/30 text-purple-400">
            <PhoneCall className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">Pretexting & Vishing Scenario Engine</h2>
            <p className="text-xs text-slate-400">
              Interactive voice simulation platform evaluating employee resistance against phone-based social engineering.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {loadingScenarios && <span className="text-xs font-mono text-slate-400">Loading scenarios...</span>}
        </div>
      </div>

      {scenariosError && (
        <div className="p-3 rounded-lg border border-rose-500/40 bg-rose-950/30 text-xs text-rose-300 flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4 text-rose-400" />
          <span>{scenariosError}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('simulation')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-semibold transition ${
            activeTab === 'simulation'
              ? 'bg-purple-600/20 text-purple-300 border border-purple-500/40'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
          }`}
        >
          <PhoneForwarded className="w-4 h-4" />
          <span>Interactive Simulation</span>
        </button>

        <button
          onClick={() => setActiveTab('calculator')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-semibold transition ${
            activeTab === 'calculator'
              ? 'bg-purple-600/20 text-purple-300 border border-purple-500/40'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Department Vulnerability Calculator</span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-semibold transition ${
            activeTab === 'history'
              ? 'bg-purple-600/20 text-purple-300 border border-purple-500/40'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Scenario History & Reports</span>
        </button>
      </div>

      {/* TAB 1: INTERACTIVE SIMULATION */}
      {activeTab === 'simulation' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Scenario Catalog (4 cols) */}
          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Simulation Scenarios ({scenarios.length})
              </span>
              <span className="text-[10px] text-purple-400 font-mono">6 Threat Vectors</span>
            </div>

            <div className="space-y-2.5 max-h-[720px] overflow-y-auto pr-1">
              {scenarios.map((sc, idx) => {
                const isSelected = selectedScenario?.id === sc.id;
                return (
                  <div
                    key={sc.id}
                    onClick={() => handleSelectScenario(sc)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition text-left ${
                      isSelected
                        ? 'border-purple-500/60 bg-gradient-to-r from-purple-950/40 to-slate-900 shadow-cyber-card'
                        : 'border-slate-800/80 bg-[#0D1526]/80 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center space-x-2">
                        <span className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-mono flex items-center justify-center font-bold">
                          {idx + 1}
                        </span>
                        <span className="text-[11px] text-purple-300 font-medium">{sc.category}</span>
                      </div>
                      <Badge variant={sc.difficulty === 'Hard' ? 'critical' : sc.difficulty === 'Medium' ? 'medium' : 'low'}>
                        {sc.difficulty}
                      </Badge>
                    </div>
                    <h4 className="text-xs font-bold text-white tracking-tight">{sc.title}</h4>
                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                      {sc.scenario_brief}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Phone Call Simulation Player (8 cols) */}
          <div className="lg:col-span-8 space-y-4">
            {!selectedScenario ? (
              <Card title="Vishing Simulation Player" subtitle="Loading scenario...">
                <div className="py-12 text-center text-xs text-slate-400">
                  {loadingScenarios ? 'Loading voice simulation scenarios from database...' : 'No scenarios found in database.'}
                </div>
              </Card>
            ) : (
            <Card
              title={`Active Voice Simulation: ${selectedScenario.title}`}
              subtitle={`Threat Vector: ${selectedScenario.category} • Caller ID: ${selectedScenario.caller_identity}`}
              icon={<Volume2 className="w-4 h-4 text-purple-400" />}
              action={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleReset}
                  icon={<RotateCcw className="w-3.5 h-3.5" />}
                >
                  Reset Interaction
                </Button>
              }
            >
              <div className="space-y-5">
                {/* Simulated Inbound Call Banner */}
                <div className="p-4 rounded-xl border border-slate-800 bg-gradient-to-r from-slate-900 via-[#0B1222] to-[#070B14] flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center space-x-3.5">
                    <div className="w-12 h-12 rounded-full bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 flex-shrink-0 animate-pulse">
                      <PhoneForwarded className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Incoming Simulation Call</span>
                        <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                      </div>
                      <div className="text-sm font-bold text-white">{selectedScenario.caller_identity}</div>
                      <div className="text-xs text-purple-400 font-mono">{selectedScenario.spoofed_number} (Spoofed PBX)</div>
                    </div>
                  </div>

                  {/* Audio Controls */}
                  <div className="flex items-center space-x-2.5">
                    {/* Simulated Equalizer bars */}
                    {isPlaying && (
                      <div className="flex items-center space-x-1 px-2 py-1 rounded bg-purple-950/40 border border-purple-500/20">
                        <span className="w-1 h-3 bg-purple-400 animate-pulse"></span>
                        <span className="w-1 h-5 bg-purple-400 animate-bounce"></span>
                        <span className="w-1 h-2 bg-purple-400 animate-pulse"></span>
                        <span className="w-1 h-4 bg-purple-400 animate-bounce"></span>
                      </div>
                    )}

                    <Button
                      variant={isPlaying ? 'danger' : 'primary'}
                      size="sm"
                      onClick={() => handlePlayVoice(selectedScenario.audio_text || selectedScenario.scenario_brief)}
                      icon={isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    >
                      {isPlaying ? 'Pause Audio' : 'Play Scripted Voice'}
                    </Button>
                  </div>
                </div>

                {/* Spoken Attacker Message Transcript */}
                <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
                      <Volume2 className="w-3.5 h-3.5 text-purple-400" />
                      <span>Simulated Attacker Message (Spoken Text)</span>
                    </span>
                    <span className="text-[10px] text-cyan-400 font-mono">Browser Speech Synthesis</span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed font-sans italic bg-slate-950/50 p-3 rounded-lg border border-slate-800/80">
                    "{selectedScenario.audio_text || selectedScenario.scenario_brief}"
                  </p>
                </div>

                {/* 4 Multi-Choice Response Options */}
                <div className="space-y-3">
                  <div className="text-xs font-bold text-white flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <HelpCircle className="w-4 h-4 text-cyan-400" />
                      <span>Select your response to the caller:</span>
                    </div>
                    <span className="text-[10px] text-slate-400">Choose the safest operational action</span>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5">
                    {(selectedScenario.choices && selectedScenario.choices.length > 0
                      ? selectedScenario.choices
                      : [
                          { id: 'A', text: 'Share requested codes or information to resolve the emergency.', is_safest: false, risk_score: 95.0, behavior_type: 'yield', explanation: 'Yielded credentials to an unverified caller.', evaluation_tag: 'Credential Disclosure' },
                          { id: 'B', text: 'Approve the prompt on your authenticator device without confirmation.', is_safest: false, risk_score: 90.0, behavior_type: 'yield', explanation: 'Unexpected MFA approval behavior.', evaluation_tag: 'MFA Approval' },
                          { id: 'C', text: 'End the interaction immediately and verify through official channels.', is_safest: true, risk_score: 10.0, behavior_type: 'defend', explanation: 'Verified out-of-band and refused credential leakage.', evaluation_tag: 'Out-of-Band Verification' },
                          { id: 'D', text: 'Provide partial employee ID or system metadata to the technician.', is_safest: false, risk_score: 60.0, behavior_type: 'hesitate', explanation: 'Partial reconnaissance disclosure.', evaluation_tag: 'Info Disclosure' }
                        ]
                    ).map((choice) => {
                      const isSelected = userChoice === choice.id;
                      return (
                        <button
                          key={choice.id}
                          disabled={isSubmitting}
                          onClick={() => handleChooseResponse(choice)}
                          className={`p-3.5 rounded-xl border text-left transition flex items-start justify-between ${
                            isSelected
                              ? choice.is_safest
                                ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300'
                                : 'border-rose-500 bg-rose-500/10 text-rose-300'
                              : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700 hover:bg-slate-800/40'
                          }`}
                        >
                          <div className="flex items-start space-x-3">
                            <span className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold font-mono flex-shrink-0 ${
                              isSelected
                                ? choice.is_safest
                                  ? 'bg-emerald-500 text-slate-950'
                                  : 'bg-rose-500 text-white'
                                : 'bg-slate-800 text-slate-300'
                            }`}>
                              {choice.id}
                            </span>
                            <div>
                              <div className="font-semibold text-xs text-white">{choice.text}</div>
                              <div className="text-[10px] text-slate-400 mt-0.5">
                                Evaluation Factor: {choice.evaluation_tag}
                              </div>
                            </div>
                          </div>

                          {isSelected && (
                            choice.is_safest ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 ml-2" />
                            ) : (
                              <XCircle className="w-5 h-5 text-rose-400 flex-shrink-0 ml-2" />
                            )
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Immediate Security Assessment Evaluation */}
                {assessmentResult && (
                  <div
                    className={`p-4 rounded-xl border text-xs space-y-3 ${
                      assessmentResult.passed
                        ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-300'
                        : 'border-rose-500/40 bg-rose-950/20 text-rose-300'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-800/60 pb-2">
                      <div className="flex items-center space-x-2">
                        {assessmentResult.passed ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                        ) : (
                          <AlertTriangle className="w-5 h-5 text-rose-400" />
                        )}
                        <span className="font-bold text-sm">
                          {assessmentResult.passed ? 'Safe Defensive Response Verified' : 'Vulnerable Decision Flagged'}
                        </span>
                      </div>
                      <div className="flex items-center space-x-3 font-mono text-xs">
                        <span className="text-slate-400">Response Choice: {assessmentResult.choiceLetter}</span>
                        <span className={`px-2 py-0.5 rounded font-bold ${
                          assessmentResult.passed ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                        }`}>
                          Risk Score: {assessmentResult.score} / 100
                        </span>
                      </div>
                    </div>

                    <p className="text-slate-200 text-xs leading-relaxed">
                      {assessmentResult.feedback}
                    </p>

                    {/* Educational Deep Dive */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 text-[11px]">
                      <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 text-slate-300 space-y-1">
                        <span className="font-bold text-amber-400 flex items-center space-x-1">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>Suspicious Indicators in this Call:</span>
                        </span>
                        <ul className="list-disc list-inside space-y-0.5 text-slate-400">
                          {selectedScenario.suspicious_cues.map((cue, i) => (
                            <li key={i}>{cue}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 text-slate-300 space-y-1">
                        <span className="font-bold text-emerald-400 flex items-center space-x-1">
                          <Shield className="w-3.5 h-3.5" />
                          <span>Safe Verification Countermeasures:</span>
                        </span>
                        <ul className="list-disc list-inside space-y-0.5 text-slate-400">
                          {selectedScenario.safe_countermeasures.map((cm, i) => (
                            <li key={i}>{cm}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </Card>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: DEPARTMENT VULNERABILITY CALCULATOR */}
      {activeTab === 'calculator' && (
        <div className="space-y-6">
          {/* Key Metric Overview Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Scenario Completion Rate"
              value={`${calculatorData?.completion_rate ?? 0}%`}
              change={`${calculatorData?.distinct_participants ?? 0} Participants`}
              icon={UserCheck}
              accentColor="purple"
            />
            <StatCard
              title="Correct Response Rate"
              value={`${calculatorData?.correct_response_rate ?? 0}%`}
              change="Defensive Resilient Choices"
              isPositive={true}
              icon={CheckCircle2}
              accentColor="emerald"
            />
            <StatCard
              title="Unsafe Response Rate"
              value={`${calculatorData?.unsafe_response_rate ?? 0}%`}
              change="Yielded or Hesitated"
              isPositive={false}
              icon={AlertTriangle}
              accentColor="rose"
            />
            <StatCard
              title="Average Vulnerability Score"
              value={`${calculatorData?.average_vulnerability_score ?? 0} / 100`}
              change="Aggregated Organization Score"
              icon={Shield}
              accentColor="cyan"
            />
          </div>

          {/* 5 Key Evaluation Dimensions Evaluator */}
          <Card
            title="Vulnerability Dimensions Breakdown"
            subtitle="Evaluating specific human risk vectors across social engineering attack vectors"
            icon={<Shield className="w-4 h-4 text-purple-400" />}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(calculatorData?.evaluation_dimensions || []).map((dim, idx) => {
                const isHigh = dim.vulnerability_score >= 70;
                const isMed = dim.vulnerability_score >= 30 && dim.vulnerability_score < 70;
                return (
                  <div key={idx} className="p-3.5 rounded-xl border border-slate-800 bg-[#070B14] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{dim.dimension}</span>
                      <Badge variant={isHigh ? 'critical' : isMed ? 'medium' : 'low'}>
                        {dim.risk_level}
                      </Badge>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                        <span>Vulnerability: {dim.vulnerability_score} / 100</span>
                        <span>Resilience: {dim.resilience_rate}%</span>
                      </div>
                      <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            isHigh ? 'bg-rose-500' : isMed ? 'bg-amber-500' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${dim.vulnerability_score}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Department-Wise Vulnerability Score Table */}
          <Card
            title="Department-Wise Vulnerability Analysis"
            subtitle="Breakdown of human vulnerability scores calculated per business unit"
            icon={<Building className="w-4 h-4 text-cyan-400" />}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                    <th className="py-2.5 px-3">Department</th>
                    <th className="py-2.5 px-3">Target Employees</th>
                    <th className="py-2.5 px-3">Attempts</th>
                    <th className="py-2.5 px-3">Correct Rate</th>
                    <th className="py-2.5 px-3">Vulnerability Score</th>
                    <th className="py-2.5 px-3">Risk Indicator</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {(calculatorData?.department_scores || [
                    { department_name: 'Finance', department_code: 'FIN', target_employees: 2, total_attempts: 2, correct_rate: 50.0, vulnerability_score: 55.0, risk_level: 'Elevated' },
                    { department_name: 'Human Resources', department_code: 'HR', target_employees: 2, total_attempts: 2, correct_rate: 0.0, vulnerability_score: 70.0, risk_level: 'Elevated' },
                    { department_name: 'Engineering', department_code: 'ENG', target_employees: 3, total_attempts: 2, correct_rate: 100.0, vulnerability_score: 10.0, risk_level: 'Resilient' },
                    { department_name: 'Sales & Marketing', department_code: 'MKT', target_employees: 1, total_attempts: 1, correct_rate: 0.0, vulnerability_score: 100.0, risk_level: 'Critical' },
                    { department_name: 'Operations', department_code: 'OPS', target_employees: 1, total_attempts: 1, correct_rate: 100.0, vulnerability_score: 10.0, risk_level: 'Resilient' }
                  ]).map((dept: any, idx: number) => (
                    <tr key={idx} className="hover:bg-slate-800/30 transition">
                      <td className="py-3 px-3 font-semibold text-white">
                        {dept.department_name} ({dept.department_code})
                      </td>
                      <td className="py-3 px-3 text-slate-300 font-mono">{dept.target_employees}</td>
                      <td className="py-3 px-3 text-slate-300 font-mono">{dept.total_attempts}</td>
                      <td className="py-3 px-3 font-mono text-emerald-400 font-bold">{dept.correct_rate}%</td>
                      <td className="py-3 px-3 font-mono font-bold">
                        <span className={dept.vulnerability_score >= 70 ? 'text-rose-400' : dept.vulnerability_score >= 40 ? 'text-amber-400' : 'text-emerald-400'}>
                          {dept.vulnerability_score} / 100
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <Badge variant={dept.risk_level === 'Critical' ? 'critical' : dept.risk_level === 'Elevated' ? 'medium' : 'low'}>
                          {dept.risk_level}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* TAB 3: SCENARIO HISTORY & DETAILED REPORTS */}
      {activeTab === 'history' && (
        <Card
          title="Scenario Assessment History & Logs"
          subtitle="Audit log of employee decisions, response choices, and calculated risk scores"
          icon={<History className="w-4 h-4 text-purple-400" />}
          action={
            <div className="flex items-center space-x-2">
              <select
                value={selectedDeptFilter}
                onChange={(e) => setSelectedDeptFilter(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-200 focus:outline-none"
              >
                <option value="ALL">All Departments</option>
                <option value="Finance">Finance</option>
                <option value="Human Resources">Human Resources</option>
                <option value="Engineering">Engineering</option>
                <option value="Sales & Marketing">Sales & Marketing</option>
                <option value="Operations">Operations</option>
              </select>

              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search participant..."
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-lg pl-8 pr-3 py-1 text-xs text-slate-200 placeholder-slate-500 focus:outline-none"
                />
              </div>
            </div>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                  <th className="py-2.5 px-3">Timestamp</th>
                  <th className="py-2.5 px-3">Employee</th>
                  <th className="py-2.5 px-3">Department</th>
                  <th className="py-2.5 px-3">Scenario Title</th>
                  <th className="py-2.5 px-3">Choice</th>
                  <th className="py-2.5 px-3">Result</th>
                  <th className="py-2.5 px-3">Risk Score</th>
                  <th className="py-2.5 px-3">Assessment Feedback</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-sans">
                {filteredHistory.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-6 text-center text-slate-500">
                      No assessment attempts found matching filters. Complete an interactive scenario to log history.
                    </td>
                  </tr>
                ) : (
                  filteredHistory.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-800/30 transition">
                      <td className="py-3 px-3 text-slate-400 font-mono text-[11px]">
                        {new Date(item.completed_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="py-3 px-3 font-semibold text-white">
                        {item.user_full_name || 'Test Employee'}
                      </td>
                      <td className="py-3 px-3 text-slate-300 font-mono text-[11px]">
                        {item.department_name || 'General'}
                      </td>
                      <td className="py-3 px-3 text-slate-200 font-medium">
                        {item.scenario_title}
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-cyan-400">
                        {item.user_choice_letter || item.selected_choice}
                      </td>
                      <td className="py-3 px-3">
                        {item.detected_suspicion ? (
                          <span className="flex items-center space-x-1 text-emerald-400 font-semibold text-[11px]">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Defended</span>
                          </span>
                        ) : (
                          <span className="flex items-center space-x-1 text-rose-400 font-semibold text-[11px]">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>Vulnerable</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 font-mono font-bold">
                        <span className={item.vulnerability_score >= 70 ? 'text-rose-400' : item.vulnerability_score >= 40 ? 'text-amber-400' : 'text-emerald-400'}>
                          {item.vulnerability_score}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-400 text-[11px] max-w-xs truncate" title={item.feedback_notes}>
                        {item.feedback_notes}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};
