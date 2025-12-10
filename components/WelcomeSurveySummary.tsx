
import React, { useMemo } from 'react';
import { SAMPLE_SURVEY_CSV } from '../constants';
import { parseCSVRow } from '../utils';
import { Target, BarChart2, CheckCircle2, Info, Users, Briefcase, Clock, Battery, Heart, Scale, Zap, Shield, Sparkles } from 'lucide-react';

// --- Types ---

interface Distribution {
  [key: string]: number;
}

interface Metric {
  label: string;
  average: number;
  distribution: Distribution;
  insight: string;
}

interface Cluster {
  name: string;
  count: number;
  items: { label: string; count: number }[];
}

interface SurveyStats {
  totalResponses: number;
  demographics: {
    roles: Distribution;
    tenure: Distribution;
    experience: Distribution;
    priorCoaching: { yes: number; no: number };
  };
  wellbeing: {
    satisfaction: Metric;
    productivity: Metric;
    balance: Metric;
    motivation: Metric;
    inclusion: Metric;
  };
  strengthClusters: Cluster[];
  focusDomains: Cluster[];
  competencies: {
    category: string;
    average: number;
    stdDev: number;
    distribution: Record<string, number>;
    insight: string;
    totalForCategory: number;
  }[];
  summaryNarrative: string;
}

// --- Mappings & Constants ---

const RATING_ORDER = ['Learning', 'Growing', 'Applying', 'Excelling', 'Mastering'];
const RATING_WEIGHTS: Record<string, number> = {
  'Learning': 1, 'Growing': 2, 'Applying': 3, 'Excelling': 4, 'Mastering': 5,
};

const RATING_COLORS: Record<string, string> = {
  'Learning': 'bg-slate-300',
  'Growing': 'bg-blue-300',
  'Applying': 'bg-blue-400',
  'Excelling': 'bg-boon-blue',
  'Mastering': 'bg-boon-blueDark',
};

const STRENGTH_CLUSTERS: Record<string, string[]> = {
  'Character & Resilience': ['Integrity', 'Humility', 'Passion', 'Resilience', 'Self Assurance', 'Empathy'],
  'Problem Solving & Analysis': ['Analysis', 'Problem Solving', 'Creativity', 'Decisiveness', 'Focus'],
  'Relationships & Influence': ['Building Relationships', 'Communication', 'Inspiring Others', 'Emotional Intelligence'],
  'Adaptability': ['Adaptability'],
  'Leadership & Execution': ['Management', 'Driving Results', 'Accountablity', 'Strategic Thinking']
};

const COACHING_DOMAINS: Record<string, string[]> = {
  'Communication & Conflict': [
    'Conflict Resolution', 'Handling Difficult Feedback', 'Articulating Ideas Clearly', 
    'Active Listening', 'Nonverbal Communication', 'Digital Communication', 
    'Persuasion and Influence'
  ],
  'Delegation & Accountability': [
    'Developing Delegation Skills', 'Effective Delegation Techniques', 'Building Accountability', 
    'Handling Challenges in Delegation', 'Setting Clear Expectations', 'Monitoring and Providing Feedback',
    'Assessing Your Delegation Style', 'Feedback in Team Dynamics'
  ],
  'Strategy & Execution': [
    'Aligning Strategy with Execution', 'Strategic Decision-Making',
    'Developing a Strategic Mindset', 'Personal Strategic Leadership', 'Collaborative Strategic Thinking',
    'Effective Planning and Execution', 'Time Management & Productivity'
  ]
};

// --- Helper Functions ---

const calculateMetric = (values: number[], label: string): Metric => {
  if (values.length === 0) return { label, average: 0, distribution: {}, insight: "No data" };
  
  const sum = values.reduce((a, b) => a + b, 0);
  const avg = sum / values.length;
  
  // Simple distribution buckets
  const dist: Distribution = { 'Low (0-6)': 0, 'Mid (7-8)': 0, 'High (9-10)': 0 };
  values.forEach(v => {
    if (v <= 6) dist['Low (0-6)']++;
    else if (v <= 8) dist['Mid (7-8)']++;
    else dist['High (9-10)']++;
  });

  // Insight Logic
  let insight = "";
  if (avg >= 8.5) insight = `Exceptionally high ${label.toLowerCase()}, indicating a major strength.`;
  else if (avg >= 7.5) insight = `Strong ${label.toLowerCase()} with room for optimization.`;
  else if (avg >= 6.0) insight = `Moderate ${label.toLowerCase()}; potential risk area.`;
  else insight = `Low ${label.toLowerCase()} requires immediate attention.`;

  return { label, average: avg, distribution: dist, insight };
};

const getDominantKey = (dist: Distribution): string => {
  let maxKey = '';
  let maxVal = -1;
  Object.entries(dist).forEach(([k, v]) => {
    if (v > maxVal) { maxVal = v; maxKey = k; }
  });
  return maxKey;
};

// --- Components ---

const SnapshotCard = ({ label, value, subtext, icon: Icon }: { label: string, value: string, subtext?: string, icon: any }) => (
  <div className="bg-white p-5 rounded-2xl border border-boon-blueLight/30 shadow-sm flex items-start gap-4">
    <div className="p-3 bg-boon-neutral rounded-xl text-boon-blue">
      <Icon className="w-5 h-5" />
    </div>
    <div>
      <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</div>
      <div className="text-xl font-black text-boon-black mt-1">{value}</div>
      {subtext && <div className="text-xs font-medium text-slate-500 mt-0.5">{subtext}</div>}
    </div>
  </div>
);

const WellbeingCard = ({ metric, icon: Icon, colorClass }: { metric: Metric, icon: any, colorClass: string }) => (
  <div className="bg-white p-5 rounded-2xl border border-boon-blueLight/30 shadow-sm flex flex-col justify-between h-full hover:-translate-y-1 transition-transform duration-300">
    <div className="flex justify-between items-start mb-3">
       <div className={`p-2 rounded-lg ${colorClass} bg-opacity-10`}>
         <Icon className={`w-5 h-5 ${colorClass.replace('bg-', 'text-')}`} />
       </div>
       <div className="text-2xl font-black text-boon-black">{metric.average.toFixed(1)}</div>
    </div>
    <div>
      <h4 className="font-bold text-sm text-boon-black mb-1">{metric.label}</h4>
      <p className="text-[10px] text-slate-500 font-medium leading-relaxed">{metric.insight}</p>
    </div>
    {/* Mini Bar Chart */}
    <div className="flex gap-1 mt-3 h-1.5 w-full rounded-full overflow-hidden bg-slate-100">
       <div className="bg-boon-peachDark h-full" style={{ width: `${(metric.distribution['Low (0-6)'] / (Object.values(metric.distribution).reduce((a,b)=>a+b,0) || 1)) * 100}%` }}></div>
       <div className="bg-boon-yellow h-full" style={{ width: `${(metric.distribution['Mid (7-8)'] / (Object.values(metric.distribution).reduce((a,b)=>a+b,0) || 1)) * 100}%` }}></div>
       <div className="bg-boon-green h-full" style={{ width: `${(metric.distribution['High (9-10)'] / (Object.values(metric.distribution).reduce((a,b)=>a+b,0) || 1)) * 100}%` }}></div>
    </div>
  </div>
);

export const WelcomeSurveySummary: React.FC = () => {
  const stats: SurveyStats = useMemo(() => {
    const lines = SAMPLE_SURVEY_CSV.split(/\r?\n/).filter(line => line.trim().length > 0);
    if (lines.length < 2) return {} as SurveyStats;

    const headers = parseCSVRow(lines[0]);
    
    // --- Indices ---
    const roleIdx = headers.findIndex(h => h.includes('current role'));
    const tenureIdx = headers.findIndex(h => h.includes('long have you been with your current company'));
    const expIdx = headers.findIndex(h => h.includes('years of experience'));
    const coachIdx = headers.findIndex(h => h.includes('worked with a personal or professional coach'));
    
    // Wellbeing Indices
    const satIdx = headers.findIndex(h => h.includes('satisfied are you with your current role'));
    const prodIdx = headers.findIndex(h => h.includes('productive do you feel'));
    const balIdx = headers.findIndex(h => h.includes('balance personal and professional'));
    const motIdx = headers.findIndex(h => h.includes('motivated and energized'));
    const incIdx = headers.findIndex(h => h.includes('feeling of inclusion'));

    // Competency & Strength Config
    const ratingCategories = [
      "Effective Communication", "Persuasion and Influence", "Adaptability and Resilience", 
      "Strategic Thinking", "Emotional Intelligence", "Building Relationships at Work", 
      "Self Confidence & Imposter Syndrome", "Delegation and Accountability", 
      "Giving & Receiving Feedback", "Effective Planning and Execution", 
      "Change Management", "Time Management & Productivity"
    ];

    // --- Aggregators ---
    const demographics = { roles: {}, tenure: {}, experience: {}, priorCoaching: { yes: 0, no: 0 } } as any;
    const wbScores = { sat: [], prod: [], bal: [], mot: [], inc: [] } as any;
    const strengthCounts: Record<string, number> = {};
    const focusCounts: Record<string, number> = {};
    const ratingData: Record<string, { counts: Record<string, number>, sum: number, total: number }> = {};
    
    ratingCategories.forEach(cat => ratingData[cat] = { counts: {}, sum: 0, total: 0 });

    let count = 0;

    for (let i = 1; i < lines.length; i++) {
        const row = parseCSVRow(lines[i]);
        if (row.length < headers.length * 0.5) continue;
        count++;

        // Demographics
        if (roleIdx > -1) { const v = row[roleIdx]; if(v) demographics.roles[v] = (demographics.roles[v] || 0) + 1; }
        if (tenureIdx > -1) { const v = row[tenureIdx]; if(v) demographics.tenure[v] = (demographics.tenure[v] || 0) + 1; }
        if (expIdx > -1) { const v = row[expIdx]; if(v) demographics.experience[v] = (demographics.experience[v] || 0) + 1; }
        if (coachIdx > -1) { 
            const v = row[coachIdx].toLowerCase(); 
            // Handle both "Yes"/"No" text and "1"/"0" numeric values
            if(v.includes('yes') || v === '1') demographics.priorCoaching.yes++;
            else if(v.includes('no') || v === '0') demographics.priorCoaching.no++;
        }

        // Wellbeing
        const parseScore = (idx: number) => {
             if (idx === -1) return null;
             const val = parseInt(row[idx]);
             return isNaN(val) ? null : val;
        };
        const sSat = parseScore(satIdx); if (sSat !== null) wbScores.sat.push(sSat);
        const sProd = parseScore(prodIdx); if (sProd !== null) wbScores.prod.push(sProd);
        const sBal = parseScore(balIdx); if (sBal !== null) wbScores.bal.push(sBal);
        const sMot = parseScore(motIdx); if (sMot !== null) wbScores.mot.push(sMot);
        const sInc = parseScore(incIdx); if (sInc !== null) wbScores.inc.push(sInc);

        // Strengths & Focus (Iterate all columns to find matches in maps)
        row.forEach((cell, idx) => {
            const header = headers[idx];
            const val = cell ? cell.trim() : '';
            if (!val) return;
            
            // Check Strength (using header name)
            const allStrengthLabels = Object.values(STRENGTH_CLUSTERS).flat();
            if (allStrengthLabels.includes(header) || header === 'Accountablity') { // Fix typo in CSV
                 const label = header === 'Accountablity' ? 'Accountability' : header;
                 
                 // IMPORTANT: Ignore if value is a Rating keyword. 
                 // This prevents double-counting when a Rating column shares the same name as a Strength column (e.g. Strategic Thinking).
                 if (!RATING_ORDER.includes(val)) {
                    strengthCounts[label] = (strengthCounts[label] || 0) + 1;
                 }
            }

            // Check Focus Areas
            const allFocusTopics = Object.values(COACHING_DOMAINS).flat();
            if (allFocusTopics.includes(header)) {
                 // Double check to ensure we aren't picking up a rating column by accident
                 if (!RATING_ORDER.includes(val)) {
                    focusCounts[header] = (focusCounts[header] || 0) + 1;
                 }
            }
        });

        // Competency Ratings
        ratingCategories.forEach(cat => {
            let colIdx = headers.indexOf(cat);
            // Handle duplicate headers hack
             if (cat === 'Strategic Thinking' || cat === 'Emotional Intelligence') {
                 const indices = headers.map((h, idx) => h === cat ? idx : -1).filter(idx => idx !== -1);
                 // Usually 2nd occurrence is rating, 1st is Strength checkbox
                 colIdx = indices[1] || indices[0]; 
            }

            if (colIdx > -1) {
                const val = row[colIdx]?.trim();
                if (val && RATING_ORDER.includes(val)) {
                    ratingData[cat].counts[val] = (ratingData[cat].counts[val] || 0) + 1;
                    ratingData[cat].sum += RATING_WEIGHTS[val];
                    ratingData[cat].total += 1;
                }
            }
        });
    }

    // --- Processing Clusters ---

    // Strength Clusters
    const strengthClusters = Object.entries(STRENGTH_CLUSTERS).map(([clusterName, items]) => {
        const clusterItems = items.map(label => ({
            label: label === 'Accountablity' ? 'Accountability' : label,
            count: strengthCounts[label] || strengthCounts[label === 'Accountability' ? 'Accountablity' : label] || 0
        })).sort((a,b) => b.count - a.count);
        
        return {
            name: clusterName,
            count: clusterItems.reduce((acc, curr) => acc + curr.count, 0),
            items: clusterItems
        };
    }).sort((a,b) => b.count - a.count);

    // Focus Clusters
    const focusDomains = Object.entries(COACHING_DOMAINS).map(([domainName, topics]) => {
         const domainItems = topics.map(topic => ({
             label: topic,
             count: focusCounts[topic] || 0
         })).sort((a,b) => b.count - a.count);

         return {
             name: domainName,
             count: domainItems.reduce((acc, curr) => acc + curr.count, 0),
             items: domainItems.slice(0, 5) // Top 5 per domain
         };
    }).sort((a,b) => b.count - a.count);


    // Competencies Stats
    const sortedRatings = ratingCategories.map(cat => {
        const data = ratingData[cat];
        const mean = data.total > 0 ? data.sum / data.total : 0;
        let sumSqDiff = 0;
        Object.entries(data.counts).forEach(([rating, count]) => {
             sumSqDiff += count * Math.pow(RATING_WEIGHTS[rating] - mean, 2);
        });
        const stdDev = data.total > 0 ? Math.sqrt(sumSqDiff / data.total) : 0;
        
        // Insight Generation
        let insight = "";
        const highPct = ((data.counts['Excelling']||0) + (data.counts['Mastering']||0)) / (data.total||1);
        const lowPct = ((data.counts['Learning']||0) + (data.counts['Growing']||0)) / (data.total||1);

        if (mean >= 3.8) {
            if (stdDev < 0.75) insight = "Strong capability with minimal inconsistency across the team.";
            else if (lowPct > 0.1) insight = "Strong capability with a small group that needs targeted coaching.";
            else insight = "High proficiency, though individual mastery levels vary slightly.";
        } else if (mean >= 3.0) {
            if (stdDev < 0.8) insight = "Uniform proficiency; stable but not yet a differentiation strength.";
            else if (lowPct > 0.25 && highPct > 0.25) insight = "Polarized proficiency; skill levels vary drastically.";
            else insight = "Balanced overall proficiency but a wide skill gap between individuals.";
        } else {
            insight = "Consistently low proficiency; foundational skills need development.";
        }

        return {
            category: cat,
            average: mean,
            stdDev,
            distribution: data.counts,
            totalForCategory: data.total,
            insight
        };
    }).sort((a, b) => b.average - a.average);

    // Executive Summary Narrative
    const topRole = getDominantKey(demographics.roles) || 'Professional';
    const topExp = getDominantKey(demographics.experience) || 'Varied';
    const topStrength = strengthClusters[0]?.name || 'Diverse';
    const topFocus = focusDomains[0]?.name || 'General';
    const wbAvg = (calculateMetric(wbScores.mot, 'Motivation').average + calculateMetric(wbScores.sat, 'Satisfaction').average) / 2;
    const moraleDescriptor = wbAvg > 8 ? "highly motivated" : wbAvg > 6 ? "moderately engaged" : "seeking renewed energy";

    const narrative = `This cohort of primarily ${topRole}s is ${topExp.toLowerCase().includes('year') ? 'experienced (' + topExp + ')' : 'experienced'}, ${moraleDescriptor}, and deeply committed. Their profile is defined by strong ${topStrength.toLowerCase()} capabilities, while their biggest developmental needs center on ${topFocus.toLowerCase()}.`;

    return {
        totalResponses: count,
        demographics,
        wellbeing: {
            satisfaction: calculateMetric(wbScores.sat, 'Role Satisfaction'),
            productivity: calculateMetric(wbScores.prod, 'Productivity'),
            balance: calculateMetric(wbScores.bal, 'Work-Life Balance'),
            motivation: calculateMetric(wbScores.mot, 'Motivation & Energy'),
            inclusion: calculateMetric(wbScores.inc, 'Inclusion')
        },
        strengthClusters,
        focusDomains,
        competencies: sortedRatings,
        summaryNarrative: narrative
    };
  }, []);

  if (!stats.totalResponses) return <div className="p-10 text-center text-slate-400">Loading Survey Data...</div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-7xl mx-auto font-sans pb-20">
      
      {/* HEADER & NARRATIVE */}
      <div className="bg-gradient-to-br from-boon-black to-slate-900 rounded-3xl p-8 md:p-10 text-white shadow-xl relative overflow-hidden">
         {/* Abstract Shapes */}
         <div className="absolute top-0 right-0 w-64 h-64 bg-boon-blue opacity-10 rounded-full blur-3xl -mr-16 -mt-16"></div>
         <div className="absolute bottom-0 left-0 w-40 h-40 bg-boon-peachDark opacity-10 rounded-full blur-3xl -ml-10 -mb-10"></div>
         
         <div className="relative z-10 max-w-3xl">
            <div className="flex items-center gap-3 mb-4 opacity-80">
                <Sparkles className="w-4 h-4 text-boon-yellow" />
                <span className="text-xs font-bold uppercase tracking-widest text-boon-yellow">Executive Summary</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-serif font-medium leading-relaxed mb-6">
                "{stats.summaryNarrative}"
            </h1>
            <div className="flex items-center gap-6 text-sm font-medium opacity-60">
                <span>{stats.totalResponses} Participants</span>
                <span className="w-1 h-1 bg-white rounded-full"></span>
                <span>Anonymized Aggregate Data</span>
            </div>
         </div>
      </div>

      {/* SECTION A: COHORT SNAPSHOT */}
      <div>
         <h3 className="text-lg font-black text-boon-black uppercase tracking-tight mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-boon-blue" /> Cohort Snapshot
         </h3>
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <SnapshotCard 
                label="Primary Role" 
                value={getDominantKey(stats.demographics.roles)} 
                subtext={`${stats.demographics.roles[getDominantKey(stats.demographics.roles)]} participants`}
                icon={Briefcase}
            />
            <SnapshotCard 
                label="Experience" 
                value={getDominantKey(stats.demographics.experience)} 
                subtext="Years in profession"
                icon={Clock}
            />
            <SnapshotCard 
                label="Tenure" 
                value={getDominantKey(stats.demographics.tenure)} 
                subtext="At current company"
                icon={Target}
            />
            <SnapshotCard 
                label="Coaching History" 
                value={`${Math.round((stats.demographics.priorCoaching.yes / stats.totalResponses) * 100)}%`} 
                subtext="Have had a coach before"
                icon={CheckCircle2}
            />
         </div>
      </div>

      {/* SECTION B: WELLBEING */}
      <div>
         <h3 className="text-lg font-black text-boon-black uppercase tracking-tight mb-4 flex items-center gap-2">
            <Heart className="w-5 h-5 text-boon-peachDark" /> Wellbeing & Performance Baseline
         </h3>
         <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            <WellbeingCard metric={stats.wellbeing.satisfaction} icon={Target} colorClass="bg-boon-blue text-boon-blue" />
            <WellbeingCard metric={stats.wellbeing.productivity} icon={Zap} colorClass="bg-boon-yellow text-boon-yellow" />
            <WellbeingCard metric={stats.wellbeing.balance} icon={Scale} colorClass="bg-boon-green text-boon-green" />
            <WellbeingCard metric={stats.wellbeing.motivation} icon={Battery} colorClass="bg-boon-peachDark text-boon-peachDark" />
            <WellbeingCard metric={stats.wellbeing.inclusion} icon={Users} colorClass="bg-boon-purple text-boon-purple" />
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* SECTION D: STRENGTHS CLUSTERS */}
        <div className="bg-white p-8 rounded-3xl border border-boon-blueLight/30 shadow-sm">
             <div className="flex items-center gap-3 mb-6">
                <div className="p-2.5 bg-green-50 text-boon-green rounded-xl"><Shield className="w-5 h-5" /></div>
                <div>
                  <h3 className="text-sm font-black text-boon-black uppercase tracking-[0.1em]">Strength Profiles</h3>
                  <p className="text-xs text-slate-400 font-medium">Clustered by capability type</p>
                </div>
            </div>
            <div className="space-y-6">
                {stats.strengthClusters.slice(0, 4).map((cluster) => {
                    const pct = Math.round((cluster.count / (stats.totalResponses * 2)) * 100); // Normalize roughly
                    return (
                        <div key={cluster.name}>
                            <div className="flex justify-between items-end mb-2">
                                <span className="font-bold text-sm text-boon-black">{cluster.name}</span>
                                <span className="text-xs font-bold text-boon-green">{pct > 100 ? 100 : pct}% Density</span>
                            </div>
                            <div className="w-full bg-boon-neutral h-2 rounded-full mb-2 overflow-hidden">
                                <div className="bg-boon-green h-full rounded-full" style={{ width: `${pct}%` }}></div>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {cluster.items.slice(0, 3).map(i => (
                                    <span key={i.label} className="text-[10px] uppercase font-bold px-2 py-1 bg-green-50 text-green-700 rounded-lg">
                                        {i.label}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>

        {/* SECTION E: COACHING FOCUS DOMAINS */}
        <div className="bg-white p-8 rounded-3xl border border-boon-blueLight/30 shadow-sm">
             <div className="flex items-center gap-3 mb-6">
                <div className="p-2.5 bg-blue-50 text-boon-blue rounded-xl"><Target className="w-5 h-5" /></div>
                <div>
                  <h3 className="text-sm font-black text-boon-black uppercase tracking-[0.1em]">Coaching Focus Themes</h3>
                  <p className="text-xs text-slate-400 font-medium">Aggregated development requests</p>
                </div>
            </div>
            <div className="space-y-6">
                {stats.focusDomains.map((domain) => (
                    <div key={domain.name} className="p-4 bg-boon-neutral/50 rounded-2xl border border-slate-100">
                        <h4 className="font-bold text-sm text-boon-blueDark mb-3 uppercase tracking-wide">{domain.name}</h4>
                        <div className="space-y-2">
                            {domain.items.slice(0, 3).map((item, idx) => (
                                <div key={idx} className="flex justify-between text-xs items-center">
                                    <span className="text-slate-600 font-medium">{item.label}</span>
                                    <span className="font-bold text-slate-400">{item.count}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </div>

      {/* SECTION C: COMPETENCY ASSESSMENT (Redesigned Table) */}
      <div className="bg-white p-8 rounded-3xl border border-boon-blueLight/30 shadow-sm">
         <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-3">
                <div className="p-2.5 bg-purple-50 text-boon-purple rounded-xl">
                    <BarChart2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-boon-black uppercase tracking-[0.1em]">Competency Assessment</h3>
                  <p className="text-xs text-slate-400 font-medium mt-0.5">Self-reported proficiency (1-5 scale)</p>
                </div>
            </div>
            
             <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-wide text-slate-400">
               <span>Dist:</span>
               <div className="flex gap-1 items-center"><div className="w-2 h-2 rounded-full bg-slate-300"></div> <span>Low</span></div>
               <div className="flex gap-1 items-center"><div className="w-2 h-2 rounded-full bg-blue-400"></div> <span>Mid</span></div>
               <div className="flex gap-1 items-center"><div className="w-2 h-2 rounded-full bg-boon-blueDark"></div> <span>High</span></div>
             </div>
         </div>

         <div className="flex flex-col">
            <div className="hidden md:flex px-4 py-3 bg-boon-neutral/50 rounded-t-xl text-[10px] font-black uppercase tracking-widest text-slate-400">
                <div className="w-[30%]">Competency</div>
                <div className="w-[15%]">Avg Score</div>
                <div className="w-[35%]">Key Insight</div>
                <div className="w-[20%] text-right">Distribution</div>
            </div>

            <div className="divide-y divide-slate-100 border border-slate-100 md:border-t-0 rounded-b-xl overflow-hidden">
                {stats.competencies.map((item) => {
                    const scoreColor = item.average >= 4.0 ? 'text-boon-green' : item.average < 3.0 ? 'text-boon-peachDark' : 'text-boon-blue';
                    const scoreBg = item.average >= 4.0 ? 'bg-green-50' : item.average < 3.0 ? 'bg-red-50' : 'bg-blue-50';
                    
                    return (
                        <div key={item.category} className="flex flex-col md:flex-row md:items-center px-4 py-4 md:py-3 hover:bg-slate-50 transition-colors group">
                             <div className="w-full md:w-[30%] mb-2 md:mb-0 pr-4">
                                 <h4 className="text-sm font-bold text-boon-black">{item.category}</h4>
                             </div>
                             <div className="w-full md:w-[15%] mb-2 md:mb-0 flex items-center gap-3">
                                 <div className={`text-xl font-black ${scoreColor} w-10 text-center`}>{item.average.toFixed(1)}</div>
                                 <div className={`h-1.5 w-16 rounded-full bg-slate-100 overflow-hidden`}>
                                     <div className={`h-full rounded-full ${scoreBg.replace('bg-', 'bg-').replace('50', '500')}`} style={{ width: `${(item.average / 5) * 100}%` }}></div>
                                 </div>
                             </div>
                             <div className="w-full md:w-[35%] mb-3 md:mb-0 pr-6">
                                 <p className="text-xs font-medium text-slate-500 flex items-start gap-1.5">
                                     <Info className="w-3.5 h-3.5 mt-0.5 text-slate-300 flex-shrink-0" />
                                     {item.insight}
                                 </p>
                             </div>
                             <div className="w-full md:w-[20%] pl-2">
                                 <div className="h-2.5 w-full flex rounded-full overflow-hidden bg-slate-100 opacity-80 group-hover:opacity-100 transition-opacity">
                                    {RATING_ORDER.map(rating => {
                                       const count = item.distribution[rating] || 0;
                                       if (count === 0) return null;
                                       const percentage = (count / item.totalForCategory) * 100;
                                       return (
                                         <div key={rating} className={`${RATING_COLORS[rating]}`} style={{ width: `${percentage}%` }} title={`${rating}: ${count}`}></div>
                                       );
                                    })}
                                 </div>
                             </div>
                        </div>
                    );
                })}
            </div>
         </div>
      </div>

    </div>
  );
};
