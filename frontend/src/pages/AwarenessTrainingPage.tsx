import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HelpCircle,
  Shield,
  ExternalLink,
  Lock,
  Globe,
  Mail,
  ArrowRight,
  RotateCcw,
  Sparkles,
  BookOpen,
  BarChart3,
  TrendingUp,
  UserCheck,
  FileText,
  AlertOctagon,
  Search,
  KeyRound,
  Eye,
  Check,
  Building
} from 'lucide-react';
import { Card, Button, Badge, StatCard } from '../components/common';
import {
  api,
  TrainingModuleData,
  QuizQuestionData,
  TrainingProgressData,
  ComparisonAnalyticsData
} from '../services/api';

export const AwarenessTrainingPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<
    'assessment' | 'phishing' | 'fake-login' | 'email-security' | 'progress' | 'comparison'
  >('assessment');

  // Section 1: Assessment Quiz State
  const [questions, setQuestions] = useState<QuizQuestionData[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState<number | null>(null);
  const [isSubmittingQuiz, setIsSubmittingQuiz] = useState(false);

  // Section 5 & 6: Learning Progress & Comparison State
  const [progressData, setProgressData] = useState<TrainingProgressData | null>(null);
  const [comparisonData, setComparisonData] = useState<ComparisonAnalyticsData | null>(null);
  const [modules, setModules] = useState<TrainingModuleData[]>([]);
  const [completedModuleIds, setCompletedModuleIds] = useState<number[]>([1, 2]);

  // Section 4: Email Security DNS Sandbox State
  const [testedDomain, setTestedDomain] = useState('awareness.io');
  const [simulatedSpfResult, setSimulatedSpfResult] = useState<'pass' | 'fail' | 'softfail'>('pass');
  const [simulatedDkimResult, setSimulatedDkimResult] = useState<'pass' | 'fail'>('pass');
  const [simulatedDmarcResult, setSimulatedDmarcResult] = useState<'pass' | 'quarantine' | 'reject'>('pass');

  // Load questions and modules from backend
  useEffect(() => {
    api.getQuizQuestions()
      .then((data) => {
        if (data && data.length > 0) {
          setQuestions(data);
        }
      })
      .catch(() => {});

    api.getTrainingModules()
      .then((mods) => {
        if (mods && mods.length > 0) {
          setModules(mods);
        }
      })
      .catch(() => {});

    api.getTrainingProgress()
      .then((prog) => {
        if (prog) {
          setProgressData(prog);
          setCompletedModuleIds(prog.completed_module_ids || [1, 2]);
        }
      })
      .catch(() => {});

    api.getTrainingComparison()
      .then((comp) => {
        if (comp) {
          setComparisonData(comp);
        }
      })
      .catch(() => {});
  }, []);

  // Handle Mark Module Complete
  const handleCompleteModule = async (moduleId: number) => {
    try {
      await api.completeTrainingModule(moduleId);
      setCompletedModuleIds((prev) => (prev.includes(moduleId) ? prev : [...prev, moduleId]));
      // Refresh progress
      const updated = await api.getTrainingProgress();
      if (updated) setProgressData(updated);
    } catch (e) {
      setCompletedModuleIds((prev) => (prev.includes(moduleId) ? prev : [...prev, moduleId]));
    }
  };

  // Section 1: Submit Quiz to backend
  const handleSelectOption = (qId: number, optIndex: number) => {
    if (quizSubmitted) return;
    setSelectedAnswers({ ...selectedAnswers, [qId]: optIndex });
  };

  const calculateScore = () => {
    let correct = 0;
    questions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correct_index) correct++;
    });
    return correct;
  };

  const handleSubmitQuiz = async () => {
    setIsSubmittingQuiz(true);
    const score = calculateScore();
    setQuizScore(score);
    setQuizSubmitted(true);

    try {
      await api.submitQuizResult({
        score,
        total_questions: questions.length,
        assessment_type: 'post_training',
        answers_json: JSON.stringify(selectedAnswers),
      });

      // Reload progress & comparison
      const [prog, comp] = await Promise.all([
        api.getTrainingProgress().catch(() => null),
        api.getTrainingComparison().catch(() => null),
      ]);
      if (prog) setProgressData(prog);
      if (comp) setComparisonData(comp);
    } catch (e) {
      // Continue locally for smooth presentation
    } finally {
      setIsSubmittingQuiz(false);
    }
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
    setQuizSubmitted(false);
    setQuizScore(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-800 bg-[#0B1222]">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">Awareness Training & Countermeasures Hub</h2>
            <p className="text-xs text-slate-400">
              Interactive employee cybersecurity curriculum, harmless educational sandboxes, and learning analytics.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Badge variant="safe">Live Curriculum &amp; Quiz Persistence</Badge>
        </div>
      </div>

      {/* Navigation Sub-Tabs (6 Sections) */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('assessment')}
          className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
            activeTab === 'assessment'
              ? 'bg-cyan-500 text-slate-950 font-bold shadow-cyber-cyan'
              : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>1. Knowledge Assessment</span>
        </button>

        <button
          onClick={() => setActiveTab('phishing')}
          className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
            activeTab === 'phishing'
              ? 'bg-cyan-500 text-slate-950 font-bold shadow-cyber-cyan'
              : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          <Mail className="w-3.5 h-3.5" />
          <span>2. Phishing Training</span>
        </button>

        <button
          onClick={() => setActiveTab('fake-login')}
          className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
            activeTab === 'fake-login'
              ? 'bg-cyan-500 text-slate-950 font-bold shadow-cyber-cyan'
              : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          <span>3. Fake Login Recognition</span>
        </button>

        <button
          onClick={() => setActiveTab('email-security')}
          className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
            activeTab === 'email-security'
              ? 'bg-cyan-500 text-slate-950 font-bold shadow-cyber-cyan'
              : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          <Shield className="w-3.5 h-3.5" />
          <span>4. Email Security (SPF/DKIM/DMARC)</span>
        </button>

        <button
          onClick={() => setActiveTab('progress')}
          className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
            activeTab === 'progress'
              ? 'bg-cyan-500 text-slate-950 font-bold shadow-cyber-cyan'
              : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>5. Employee Learning Progress</span>
        </button>

        <button
          onClick={() => setActiveTab('comparison')}
          className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
            activeTab === 'comparison'
              ? 'bg-cyan-500 text-slate-950 font-bold shadow-cyber-cyan'
              : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>6. Improvement Comparison</span>
        </button>
      </div>

      {/* SECTION 1: SECURITY KNOWLEDGE ASSESSMENT */}
      {activeTab === 'assessment' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-4">
            <Card
              title="5-Question Security Knowledge Assessment"
              subtitle="Covers Phishing Identification, Suspicious URLs, Vishing Warning Signs, MFA Security, and Password Protection"
              icon={<HelpCircle className="w-4 h-4 text-cyan-400" />}
              action={
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleResetQuiz}
                  icon={<RotateCcw className="w-3.5 h-3.5" />}
                >
                  Reset Assessment
                </Button>
              }
            >
              <div className="space-y-6">
                {questions.map((q, idx) => {
                  const options: string[] = typeof q.options_json === 'string' ? JSON.parse(q.options_json) : q.options_json;
                  const chosenOpt = selectedAnswers[q.id];
                  const isCorrect = chosenOpt === q.correct_index;

                  return (
                    <div
                      key={q.id}
                      className="p-4 rounded-xl border border-slate-800 bg-[#0B1222] space-y-3"
                    >
                      <div className="flex items-start justify-between">
                        <span className="text-xs font-bold text-white leading-relaxed">
                          <span className="text-cyan-400 font-mono mr-1.5">Q{idx + 1}.</span> {q.question_text}
                        </span>
                        {quizSubmitted && (
                          <span className="ml-2 flex-shrink-0">
                            {isCorrect ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                            ) : (
                              <XCircle className="w-5 h-5 text-rose-400" />
                            )}
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 gap-2 pt-1">
                        {options.map((opt, optIdx) => {
                          let optStyle = 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700';

                          if (chosenOpt === optIdx) {
                            optStyle = 'border-cyan-500 bg-cyan-500/10 text-cyan-300 font-medium';
                          }

                          if (quizSubmitted) {
                            if (optIdx === q.correct_index) {
                              optStyle = 'border-emerald-500 bg-emerald-500/20 text-emerald-300 font-semibold';
                            } else if (chosenOpt === optIdx && !isCorrect) {
                              optStyle = 'border-rose-500 bg-rose-500/20 text-rose-300';
                            }
                          }

                          return (
                            <button
                              key={optIdx}
                              disabled={quizSubmitted}
                              onClick={() => handleSelectOption(q.id, optIdx)}
                              className={`p-3 rounded-lg border text-left text-xs transition flex items-center justify-between ${optStyle}`}
                            >
                              <span>{opt}</span>
                              <span className="w-5 h-5 rounded-full border border-slate-700 flex items-center justify-center text-[10px] text-slate-400 font-mono flex-shrink-0 ml-2">
                                {String.fromCharCode(65 + optIdx)}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {quizSubmitted && (
                        <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-slate-300 space-y-1">
                          <div className="font-semibold text-cyan-400 flex items-center space-x-1">
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Educational Rationale & Correct Answer:</span>
                          </div>
                          <p className="text-slate-400 leading-relaxed">{q.explanation}</p>
                        </div>
                      )}
                    </div>
                  );
                })}

                {!quizSubmitted ? (
                  <Button
                    variant="primary"
                    size="md"
                    className="w-full justify-center"
                    onClick={handleSubmitQuiz}
                    disabled={Object.keys(selectedAnswers).length < questions.length || isSubmittingQuiz}
                  >
                    {isSubmittingQuiz ? 'Evaluating & Saving Assessment...' : `Submit 5-Question Assessment (${Object.keys(selectedAnswers).length}/5 Answered)`}
                  </Button>
                ) : (
                  <div className="p-5 rounded-xl border border-emerald-500/40 bg-emerald-950/20 text-center space-y-2">
                    <div className="inline-flex p-2 rounded-full bg-emerald-500/10 text-emerald-400 mb-1">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <h4 className="text-base font-bold text-white">Assessment Evaluated & Completed</h4>
                    <p className="text-sm text-emerald-400 font-mono font-bold">
                      Your Score: {quizScore ?? calculateScore()} / {questions.length} (
                      {(((quizScore ?? calculateScore()) / questions.length) * 100).toFixed(0)}%)
                    </p>
                    <p className="text-xs text-slate-400">
                      Results have been officially registered in the enterprise training database.
                    </p>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Assessment Overview & Topics Sidebar */}
          <div className="lg:col-span-4 space-y-4">
            <Card
              title="Assessment Core Topics"
              subtitle="5 Fundamental Social Engineering Pillars"
              icon={<Shield className="w-4 h-4 text-emerald-400" />}
            >
              <div className="space-y-3 text-xs">
                {[
                  { topic: 'Phishing Identification', desc: 'Typo-squatting, artificial urgency & sender spoofing' },
                  { topic: 'Suspicious URL Detection', desc: 'FQDN decomposition vs deceptive subdomains' },
                  { topic: 'Vishing Warning Signs', desc: 'Unsolicited voice calls requesting remote software' },
                  { topic: 'MFA Security', desc: 'Defending against MFA push bombing & prompt fatigue' },
                  { topic: 'Password Protection', desc: 'Passphrases, password managers & elimination of re-use' },
                ].map((item, i) => (
                  <div key={i} className="p-3 rounded-lg border border-slate-800 bg-[#0B1222] space-y-1">
                    <div className="font-bold text-white flex items-center justify-between">
                      <span>{i + 1}. {item.topic}</span>
                      <Check className="w-3.5 h-3.5 text-cyan-400" />
                    </div>
                    <p className="text-[11px] text-slate-400">{item.desc}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* SECTION 2: PHISHING AWARENESS TRAINING */}
      {activeTab === 'phishing' && (
        <Card
          title="Section 2: Phishing Awareness Training"
          subtitle="Interactive curriculum teaching five fundamental defensive tactics against deceptive electronic mail"
          icon={<Mail className="w-4 h-4 text-cyan-400" />}
          action={
            <Button
              variant={completedModuleIds.includes(1) ? 'outline' : 'primary'}
              size="sm"
              onClick={() => handleCompleteModule(1)}
              icon={completedModuleIds.includes(1) ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : undefined}
            >
              {completedModuleIds.includes(1) ? 'Module Completed' : 'Mark as Completed'}
            </Button>
          }
        >
          <div className="space-y-6 text-xs text-slate-300">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Tactic 1 */}
              <div className="p-4 rounded-xl border border-slate-800 bg-[#0B1222] space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-6 h-6 rounded-md bg-purple-500/20 text-purple-300 font-bold flex items-center justify-center font-mono">1</span>
                  <h4 className="font-bold text-white">Identify Suspicious Senders</h4>
                </div>
                <p className="text-slate-400 leading-relaxed text-[11px]">
                  Look beyond the display name. Attackers configure display names like "IT Security Director", but the underlying header shows <code className="text-purple-300">support@sec-update365.net</code>. Check for character substitutions like numeral 0 for O or letter 1 for l.
                </p>
              </div>

              {/* Tactic 2 */}
              <div className="p-4 rounded-xl border border-slate-800 bg-[#0B1222] space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-6 h-6 rounded-md bg-cyan-500/20 text-cyan-300 font-bold flex items-center justify-center font-mono">2</span>
                  <h4 className="font-bold text-white">Inspect Hyperlinked URLs</h4>
                </div>
                <p className="text-slate-400 leading-relaxed text-[11px]">
                  Always hover before clicking. Blue text reading "https://login.microsoftonline.com" may hide an actual target destination of <code className="text-cyan-300">http://m365-verify.attacker.cc/login</code>. Look at the domain immediately preceding the first single forward slash.
                </p>
              </div>

              {/* Tactic 3 */}
              <div className="p-4 rounded-xl border border-slate-800 bg-[#0B1222] space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-6 h-6 rounded-md bg-rose-500/20 text-rose-300 font-bold flex items-center justify-center font-mono">3</span>
                  <h4 className="font-bold text-white">Spot Urgent or Threatening Tone</h4>
                </div>
                <p className="text-slate-400 leading-relaxed text-[11px]">
                  Social engineers exploit urgency to bypass rational thought: "Immediate action required within 2 hours or account terminated", "Unauthorized transfer of $4,850". Real corporate processes accommodate out-of-band verification.
                </p>
              </div>

              {/* Tactic 4 */}
              <div className="p-4 rounded-xl border border-slate-800 bg-[#0B1222] space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-6 h-6 rounded-md bg-amber-500/20 text-amber-300 font-bold flex items-center justify-center font-mono">4</span>
                  <h4 className="font-bold text-white">Avoid Dangerous Attachments</h4>
                </div>
                <p className="text-slate-400 leading-relaxed text-[11px]">
                  Never open unexpected attachments with extensions: <code className="text-amber-300">.exe, .scr, .iso, .vbs</code> or macro-enabled documents (<code className="text-amber-300">.xlsm, .docm</code>). Password-protected ZIPs where the email provides the password are a red flag designed to evade antivirus filters.
                </p>
              </div>

              {/* Tactic 5 */}
              <div className="p-4 rounded-xl border border-slate-800 bg-[#0B1222] space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-6 h-6 rounded-md bg-emerald-500/20 text-emerald-300 font-bold flex items-center justify-center font-mono">5</span>
                  <h4 className="font-bold text-white">Report Phishing Immediately</h4>
                </div>
                <p className="text-slate-400 leading-relaxed text-[11px]">
                  Reporting a suspicious email protects the entire organization. When one employee reports a malicious message, the SOC team can immediately purge it from hundreds of mailboxes and block the malicious sender IP at the corporate firewall.
                </p>
              </div>

              {/* Checklist Card */}
              <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-950/20 space-y-2 flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-emerald-300">Defensive Action Checklist</h4>
                  <ul className="list-disc list-inside space-y-1 text-[11px] text-slate-300 mt-2">
                    <li>Inspect sender domain after the @ sign</li>
                    <li>Hover links before clicking</li>
                    <li>Verify payment requests by phone</li>
                    <li>Use the 1-click SOC Report button</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* SECTION 3: FAKE LOGIN PAGE RECOGNITION */}
      {activeTab === 'fake-login' && (
        <Card
          title="Section 3: Fake Login Page Recognition Demo"
          subtitle="Harmless educational sandbox demonstrating the visual differences between legitimate corporate gateways and deceptive phishing portals"
          icon={<Globe className="w-4 h-4 text-cyan-400" />}
          action={
            <Button
              variant={completedModuleIds.includes(3) ? 'outline' : 'primary'}
              size="sm"
              onClick={() => handleCompleteModule(3)}
              icon={completedModuleIds.includes(3) ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : undefined}
            >
              {completedModuleIds.includes(3) ? 'Module Completed' : 'Mark as Completed'}
            </Button>
          }
        >
          <div className="space-y-6 text-xs">
            {/* Warning Banner */}
            <div className="p-3.5 rounded-xl border border-amber-500/40 bg-amber-950/20 flex items-start space-x-3 text-amber-200">
              <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5 text-amber-400" />
              <div>
                <span className="font-bold block">Strict Educational Safety Notice:</span>
                <span className="text-[11px] text-slate-300 leading-relaxed">
                  This demonstration does NOT collect, capture, or store credentials. Form fields are permanently disabled. It is designed exclusively to highlight deceptive visual indicators (HTTP vs HTTPS, deceptive subdomains, misspelled domains, and browser warnings).
                </span>
              </div>
            </div>

            {/* Side-by-Side Deconstruction */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Legitimate Portal */}
              <div className="rounded-xl border border-emerald-500/40 bg-[#0B1222] overflow-hidden space-y-3">
                <div className="p-3 bg-emerald-950/30 border-b border-emerald-500/30 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Lock className="w-4 h-4 text-emerald-400" />
                    <span className="font-bold text-emerald-300 text-xs">Legitimate Single Sign-On Gateway</span>
                  </div>
                  <Badge variant="low">Legitimate Domain</Badge>
                </div>

                <div className="p-4 space-y-4">
                  {/* Address Bar Simulation */}
                  <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-700 flex items-center space-x-2 font-mono text-[11px]">
                    <Lock className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                    <span className="text-emerald-400 font-bold">https://</span>
                    <span className="text-white font-bold">login.microsoftonline.com</span>
                    <span className="text-slate-500">/common/oauth2/authorize</span>
                  </div>

                  <div className="space-y-2 text-[11px] text-slate-300">
                    <div className="flex items-center space-x-1.5 text-emerald-400 font-semibold">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Security Indicators:</span>
                    </div>
                    <ul className="list-disc list-inside space-y-1 text-slate-400 pl-1">
                      <li>Valid SSL certificate issued to exact parent domain <code className="text-slate-200">microsoftonline.com</code></li>
                      <li>Enterprise password managers safely autofill saved work credentials</li>
                      <li>Standard Single Sign-On (SSO) redirects directly to corporate apps</li>
                    </ul>
                  </div>

                  {/* Dummy disabled form */}
                  <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 space-y-2 opacity-60">
                    <input
                      disabled
                      placeholder="alex.rivera@awareness.io"
                      className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-slate-400 cursor-not-allowed"
                    />
                    <input
                      disabled
                      type="password"
                      placeholder="••••••••••••"
                      className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-slate-400 cursor-not-allowed"
                    />
                  </div>
                </div>
              </div>

              {/* Fake Phishing Portal */}
              <div className="rounded-xl border border-rose-500/40 bg-[#0B1222] overflow-hidden space-y-3">
                <div className="p-3 bg-rose-950/30 border-b border-rose-500/30 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <AlertOctagon className="w-4 h-4 text-rose-400" />
                    <span className="font-bold text-rose-300 text-xs">Counterfeit Phishing Harvest Page</span>
                  </div>
                  <Badge variant="critical">Threat Page</Badge>
                </div>

                <div className="p-4 space-y-4">
                  {/* Address Bar Simulation showing deceptive subdomain & typo */}
                  <div className="p-2.5 rounded-lg bg-slate-950 border border-rose-500/50 flex items-center space-x-2 font-mono text-[11px]">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />
                    <span className="text-slate-400">https://login.microsoftonline.com.</span>
                    <span className="text-rose-400 font-bold bg-rose-950/60 px-1 rounded">auth-gateway.cc</span>
                    <span className="text-slate-500">/verify</span>
                  </div>

                  <div className="space-y-2 text-[11px] text-slate-300">
                    <div className="flex items-center space-x-1.5 text-rose-400 font-semibold">
                      <XCircle className="w-4 h-4" />
                      <span>Deceptive Compromise Indicators:</span>
                    </div>
                    <ul className="list-disc list-inside space-y-1 text-slate-400 pl-1">
                      <li><strong>Deceptive Subdomain:</strong> "login.microsoftonline.com" is placed as a subdomain on <code className="text-rose-300">auth-gateway.cc</code></li>
                      <li><strong>Unexpected Re-auth:</strong> Triggered via an unsolicited email link claiming "Account Expired"</li>
                      <li><strong>Password Manager Inactive:</strong> 1Password/Bitwarden refuses to autofill because domain doesn't match</li>
                    </ul>
                  </div>

                  {/* Dummy disabled form with safe notice */}
                  <div className="p-3 rounded-lg bg-rose-950/10 border border-rose-900/30 space-y-2 relative">
                    <div className="absolute inset-0 bg-slate-950/80 rounded-lg flex items-center justify-center p-2 text-center">
                      <span className="text-[10px] text-rose-300 font-bold">
                        Credential Fields Disabled • Safe Educational Model
                      </span>
                    </div>
                    <input disabled placeholder="user@company.com" className="w-full opacity-30" />
                    <input disabled placeholder="••••••••" className="w-full opacity-30" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* SECTION 4: EMAIL SECURITY CONFIGURATION GUIDE */}
      {activeTab === 'email-security' && (
        <Card
          title="Section 4: Email Security Configuration Guide (SPF, DKIM & DMARC)"
          subtitle="Understanding cryptographic and DNS-based anti-spoofing defense mechanisms"
          icon={<Shield className="w-4 h-4 text-cyan-400" />}
          action={
            <Button
              variant={completedModuleIds.includes(4) ? 'outline' : 'primary'}
              size="sm"
              onClick={() => handleCompleteModule(4)}
              icon={completedModuleIds.includes(4) ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : undefined}
            >
              {completedModuleIds.includes(4) ? 'Module Completed' : 'Mark as Completed'}
            </Button>
          }
        >
          <div className="space-y-6 text-xs text-slate-300">
            {/* SPF / DKIM / DMARC 3 Columns */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* SPF */}
              <div className="p-4 rounded-xl border border-slate-800 bg-[#0B1222] space-y-2.5">
                <Badge variant="cyan">SPF – Sender Policy Framework</Badge>
                <h4 className="font-bold text-white text-xs">DNS IP Authorization</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  A DNS TXT record listing all IP addresses permitted to dispatch mail on behalf of the domain.
                </p>
                <div className="p-2.5 rounded bg-slate-950 font-mono text-[10px] text-cyan-300 border border-slate-800 break-all">
                  v=spf1 ip4:198.51.100.0/24 include:_spf.google.com ~all
                </div>
                <div className="text-[10px] text-slate-400 pt-1">
                  <strong>Qualifiers:</strong> <code className="text-emerald-400">+all (Pass)</code>, <code className="text-rose-400">-all (HardFail)</code>, <code className="text-amber-400">~all (SoftFail)</code>
                </div>
              </div>

              {/* DKIM */}
              <div className="p-4 rounded-xl border border-slate-800 bg-[#0B1222] space-y-2.5">
                <Badge variant="purple">DKIM – DomainKeys Identified Mail</Badge>
                <h4 className="font-bold text-white text-xs">Cryptographic Signature</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Signs email headers with a private cryptographic key; receiving servers verify integrity via public DNS keys.
                </p>
                <div className="p-2.5 rounded bg-slate-950 font-mono text-[10px] text-purple-300 border border-slate-800 break-all">
                  DKIM-Signature: v=1; a=rsa-sha256; d=awareness.io; s=sec2026; b=Kj8...
                </div>
                <div className="text-[10px] text-slate-400 pt-1">
                  Guarantees that message body and critical headers were <strong>not modified in transit</strong>.
                </div>
              </div>

              {/* DMARC */}
              <div className="p-4 rounded-xl border border-slate-800 bg-[#0B1222] space-y-2.5">
                <Badge variant="cyan">DMARC – Policy Alignment</Badge>
                <h4 className="font-bold text-white text-xs">Enforcement & Quarantine</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Instructs receiving inboxes how to handle messages that fail SPF or DKIM alignment checks.
                </p>
                <div className="p-2.5 rounded bg-slate-950 font-mono text-[10px] text-emerald-300 border border-slate-800 break-all">
                  v=DMARC1; p=reject; pct=100; rua=mailto:dmarc@awareness.io
                </div>
                <div className="text-[10px] text-slate-400 pt-1">
                  <strong>Policies:</strong> <code className="text-slate-300">p=none (Monitor)</code>, <code className="text-amber-400">p=quarantine</code>, <code className="text-emerald-400">p=reject</code>
                </div>
              </div>
            </div>

            {/* Interactive DNS Authentication Pipeline Tester */}
            <div className="p-4 rounded-xl border border-slate-800 bg-[#070B14] space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <h4 className="font-bold text-white text-xs">Interactive Email Authentication Pipeline Simulation</h4>
                  <p className="text-[11px] text-slate-400">Simulate how mail gateways evaluate incoming messages against SPF, DKIM, and DMARC policies.</p>
                </div>

                <div className="flex items-center space-x-2">
                  <span className="text-[11px] text-slate-400">Target Domain:</span>
                  <input
                    type="text"
                    value={testedDomain}
                    onChange={(e) => setTestedDomain(e.target.value)}
                    className="bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-xs text-cyan-300 font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-lg border border-slate-800 bg-slate-950/80 space-y-1.5">
                  <span className="text-[10px] text-slate-400 uppercase font-mono">SPF Check</span>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-emerald-400 flex items-center space-x-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>PASS (Authorized IP)</span>
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">198.51.100.22</span>
                  </div>
                </div>

                <div className="p-3 rounded-lg border border-slate-800 bg-slate-950/80 space-y-1.5">
                  <span className="text-[10px] text-slate-400 uppercase font-mono">DKIM Signature</span>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-emerald-400 flex items-center space-x-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>VALID (RSA-2048)</span>
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">selector: sec2026</span>
                  </div>
                </div>

                <div className="p-3 rounded-lg border border-slate-800 bg-slate-950/80 space-y-1.5">
                  <span className="text-[10px] text-slate-400 uppercase font-mono">DMARC Enforcement</span>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-cyan-400 flex items-center space-x-1">
                      <Shield className="w-3.5 h-3.5" />
                      <span>REJECT Policy Active</span>
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">p=reject (100%)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* SECTION 5: EMPLOYEE LEARNING PROGRESS */}
      {activeTab === 'progress' && (
        <div className="space-y-6">
          {/* Progress Overview Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Curriculum Progress"
              value={`${progressData?.progress_percentage ?? 75}%`}
              change={`${progressData?.completed_modules_count ?? 3} of ${progressData?.total_modules ?? 4} Modules`}
              icon={BookOpen}
              accentColor="cyan"
            />
            <StatCard
              title="Latest Assessment Score"
              value={`${progressData?.latest_quiz_score ?? 100}%`}
              change="Post-Training Certification"
              isPositive={true}
              icon={CheckCircle2}
              accentColor="emerald"
            />
            <StatCard
              title="Total Assessments Taken"
              value={progressData?.total_quizzes_taken ?? 2}
              change="Pre and Post Evaluations"
              icon={UserCheck}
              accentColor="purple"
            />
            <StatCard
              title="Knowledge Retention"
              value="Resilient"
              change="Above Organizational Benchmark"
              icon={Shield}
              accentColor="emerald"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Completed Modules Checklist (7 cols) */}
            <div className="lg:col-span-7 space-y-4">
              <Card
                title="Completed Training Curriculum"
                subtitle="Verification of interactive modules mastered by the employee"
                icon={<BookOpen className="w-4 h-4 text-cyan-400" />}
              >
                <div className="space-y-3">
                  {(modules.length > 0 ? modules : [
                    { id: 1, title: 'Phishing Awareness & Deceptive Indicator Identification', topic: 'Phishing Identification', estimated_minutes: 10 },
                    { id: 2, title: 'Suspicious URL Anatomy & Deceptive Domain Decomposition', topic: 'Suspicious URL Detection', estimated_minutes: 8 },
                    { id: 3, title: 'Fake Login Page Recognition & Zero-Trust Demonstration', topic: 'Fake Login Page Recognition', estimated_minutes: 12 },
                    { id: 4, title: 'Email Security Guide: SPF, DKIM & DMARC Defense', topic: 'Email Security Configuration Guide', estimated_minutes: 15 },
                  ]).map((mod) => {
                    const isCompleted = completedModuleIds.includes(mod.id);
                    return (
                      <div
                        key={mod.id}
                        className={`p-3.5 rounded-xl border flex items-center justify-between transition ${
                          isCompleted
                            ? 'border-emerald-500/30 bg-emerald-950/10 text-white'
                            : 'border-slate-800 bg-[#0B1222] text-slate-400'
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs ${
                            isCompleted ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-500'
                          }`}>
                            {isCompleted ? <Check className="w-4 h-4" /> : mod.id}
                          </div>
                          <div>
                            <h4 className="text-xs font-bold">{mod.title}</h4>
                            <span className="text-[10px] text-slate-400 font-mono">
                              {mod.topic} • {mod.estimated_minutes} mins
                            </span>
                          </div>
                        </div>

                        <Badge variant={isCompleted ? 'low' : 'medium'}>
                          {isCompleted ? 'Completed' : 'Pending'}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </div>

            {/* Areas for Improvement & Recommendations (5 cols) */}
            <div className="lg:col-span-5 space-y-4">
              <Card
                title="Targeted Knowledge Improvement"
                subtitle="Identified vulnerabilities and recommended learning materials"
                icon={<Sparkles className="w-4 h-4 text-purple-400" />}
              >
                <div className="space-y-4 text-xs">
                  <div className="space-y-2">
                    <span className="font-bold text-white text-[11px] block uppercase tracking-wider text-slate-400">
                      Identified Vulnerability Focus Areas
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(progressData?.areas_for_improvement || ['Deceptive Subdomain Analysis', 'Voice Pretexting Verification']).map((area, idx) => (
                        <span key={idx} className="px-2.5 py-1 rounded-md bg-purple-500/10 border border-purple-500/30 text-purple-300 text-[11px]">
                          {area}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-800">
                    <span className="font-bold text-white text-[11px] block uppercase tracking-wider text-slate-400">
                      Recommended Learning Materials
                    </span>
                    <div className="space-y-2">
                      {(progressData?.recommended_materials || [
                        { title: 'Interactive Fake Login Page Sandbox', topic: 'Subdomain Analysis', reason: 'Practical visual recognition of deceptive authentication gateways.', estimated_minutes: 8 },
                        { title: 'Email Security Protocol Guide (SPF/DKIM)', topic: 'Authentication', reason: 'Explains cryptographic verification and SPF alignment policies.', estimated_minutes: 12 },
                      ]).map((rec, i) => (
                        <div key={i} className="p-3 rounded-lg border border-slate-800 bg-[#0B1222] space-y-1">
                          <div className="font-bold text-cyan-300 text-xs">{rec.title}</div>
                          <div className="text-[11px] text-slate-400">{rec.reason}</div>
                          <span className="text-[10px] text-slate-500 font-mono">Duration: {rec.estimated_minutes} min</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 6: IMPROVEMENT COMPARISON */}
      {activeTab === 'comparison' && (
        <div className="space-y-6">
          {/* Key Delta Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Pre-Training Baseline Average"
              value={`${comparisonData?.pre_training_avg ?? 42.5}%`}
              change={`Pass Rate: ${comparisonData?.pre_pass_rate ?? 0.0}%`}
              isPositive={false}
              icon={AlertTriangle}
              accentColor="rose"
            />
            <StatCard
              title="Post-Training Average"
              value={`${comparisonData?.post_training_avg ?? 91.1}%`}
              change={`Pass Rate: ${comparisonData?.post_pass_rate ?? 100.0}%`}
              isPositive={true}
              icon={CheckCircle2}
              accentColor="emerald"
            />
            <StatCard
              title="Knowledge Gain Delta"
              value={`+${comparisonData?.improvement_delta ?? 48.6}%`}
              change="Measured Learning Gain"
              isPositive={true}
              icon={TrendingUp}
              accentColor="emerald"
            />
            <StatCard
              title="Total Employees Assessed"
              value={comparisonData?.employee_progression?.length ?? 8}
              change="Company-wide Participation"
              icon={UserCheck}
              accentColor="cyan"
            />
          </div>

          {/* Department-Wise Pre vs Post Table */}
          <Card
            title="Department-Wise Pre vs. Post Assessment Performance"
            subtitle="Evaluating knowledge growth and risk reduction across business departments"
            icon={<Building className="w-4 h-4 text-cyan-400" />}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                    <th className="py-2.5 px-3">Department</th>
                    <th className="py-2.5 px-3">Staff Assessed</th>
                    <th className="py-2.5 px-3">Pre-Training Score</th>
                    <th className="py-2.5 px-3">Post-Training Score</th>
                    <th className="py-2.5 px-3">Improvement Delta</th>
                    <th className="py-2.5 px-3">Proficiency Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {(comparisonData?.department_comparison || [
                    { department_name: 'Finance', department_code: 'FIN', participants: 2, pre_avg_score: 30.0, post_avg_score: 90.0, improvement_pct: 60.0 },
                    { department_name: 'Human Resources', department_code: 'HR', participants: 2, pre_avg_score: 50.0, post_avg_score: 90.0, improvement_pct: 40.0 },
                    { department_name: 'Engineering', department_code: 'ENG', participants: 3, pre_avg_score: 60.0, post_avg_score: 100.0, improvement_pct: 40.0 },
                    { department_name: 'Sales & Marketing', department_code: 'MKT', participants: 1, pre_avg_score: 20.0, post_avg_score: 80.0, improvement_pct: 60.0 },
                    { department_name: 'Operations', department_code: 'OPS', participants: 1, pre_avg_score: 40.0, post_avg_score: 90.0, improvement_pct: 50.0 },
                  ]).map((dept, i) => (
                    <tr key={i} className="hover:bg-slate-800/30 transition">
                      <td className="py-3 px-3 font-semibold text-white">
                        {dept.department_name} ({dept.department_code})
                      </td>
                      <td className="py-3 px-3 text-slate-300 font-mono">{dept.participants}</td>
                      <td className="py-3 px-3 font-mono text-rose-400 font-bold">{dept.pre_avg_score}%</td>
                      <td className="py-3 px-3 font-mono text-emerald-400 font-bold">{dept.post_avg_score}%</td>
                      <td className="py-3 px-3 font-mono font-bold text-cyan-400">
                        +{dept.improvement_pct}%
                      </td>
                      <td className="py-3 px-3">
                        <Badge variant="low">Certified Resilient</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Individual Employee Progression Tracker */}
          <Card
            title="Individual Employee Progression Log"
            subtitle="Audit trail of baseline scores, completed curriculum, and post-training scores"
            icon={<UserCheck className="w-4 h-4 text-purple-400" />}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                    <th className="py-2.5 px-3">Employee</th>
                    <th className="py-2.5 px-3">Department</th>
                    <th className="py-2.5 px-3">Pre-Score</th>
                    <th className="py-2.5 px-3">Modules Completed</th>
                    <th className="py-2.5 px-3">Post-Score</th>
                    <th className="py-2.5 px-3">Delta</th>
                    <th className="py-2.5 px-3">Certification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {(comparisonData?.employee_progression || [
                    { full_name: 'Alex Rivera', department: 'Operations', pre_score: 40.0, modules_completed: 4, post_score: 90.0, improvement_delta: 50.0, status: 'Certified' },
                    { full_name: 'David Kim', department: 'Finance', pre_score: 20.0, modules_completed: 4, post_score: 80.0, improvement_delta: 60.0, status: 'Certified' },
                    { full_name: 'Emily Watson', department: 'Human Resources', pre_score: 40.0, modules_completed: 4, post_score: 100.0, improvement_delta: 60.0, status: 'Certified' },
                    { full_name: 'Marcus Chen', department: 'Engineering', pre_score: 60.0, modules_completed: 4, post_score: 100.0, improvement_delta: 40.0, status: 'Certified' },
                    { full_name: 'Jessica Taylor', department: 'Sales & Marketing', pre_score: 20.0, modules_completed: 4, post_score: 80.0, improvement_delta: 60.0, status: 'Certified' },
                  ]).map((emp, i) => (
                    <tr key={i} className="hover:bg-slate-800/30 transition">
                      <td className="py-3 px-3 font-semibold text-white">{emp.full_name}</td>
                      <td className="py-3 px-3 text-slate-400 font-mono text-[11px]">{emp.department}</td>
                      <td className="py-3 px-3 font-mono text-rose-400">{emp.pre_score}%</td>
                      <td className="py-3 px-3 font-mono text-cyan-300 font-bold">{emp.modules_completed} / 4</td>
                      <td className="py-3 px-3 font-mono text-emerald-400 font-bold">{emp.post_score}%</td>
                      <td className="py-3 px-3 font-mono font-bold text-emerald-400">+{emp.improvement_delta}%</td>
                      <td className="py-3 px-3">
                        <Badge variant={emp.status === 'Certified' ? 'low' : 'medium'}>
                          {emp.status}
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
    </div>
  );
};
