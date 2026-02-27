import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { 
  ArrowRight, 
  AlertTriangle, 
  Clock, 
  Users, 
  TrendingDown, 
  TrendingUp,
  RefreshCw, 
  Check, 
  X,
  Shield,
  Zap,
  Award,
  Target,
  DollarSign,
  Sparkles,
  CheckCircle2,
  Loader2,
  Database
} from "lucide-react";
import { 
  faturamentoScoreMap, 
  velocidadeScoreMap, 
  organizacaoScoreMap, 
  persistenciaScoreMap, 
  reativacaoScoreMap 
} from "./DiagnosticoInicial";

interface DiagnosticData {
  faturamento: string;
  velocidade: string;
  organizacao: string;
  persistencia: string;
  reativacao: string;
  nome_completo: string;
}

interface Problem {
  icon: React.ElementType;
  title: string;
  description: string;
  impact: string;
  severity: "high";
}

interface ComparisonItem {
  current: string;
  improved: string;
}

// Get numeric scores from answers
const getScores = (data: DiagnosticData) => {
  return {
    faturamento: faturamentoScoreMap[data.faturamento] || 75000,
    velocidade: velocidadeScoreMap[data.velocidade] || 50,
    organizacao: organizacaoScoreMap[data.organizacao] || 50,
    persistencia: persistenciaScoreMap[data.persistencia] || 50,
    reativacao: reativacaoScoreMap[data.reativacao] || 50,
  };
};

// Problemas Críticos = SE(P2<50;1;0) + SE(P3<50;1;0) + SE(P4<50;1;0) + SE(P5<50;1;0)
const calculateCriticalProblems = (data: DiagnosticData): number => {
  const scores = getScores(data);
  let count = 0;
  if (scores.velocidade < 50) count++;
  if (scores.organizacao < 50) count++;
  if (scores.persistencia < 50) count++;
  if (scores.reativacao < 50) count++;
  return count;
};

// Potencial de Crescimento = ((100-((P2*0.3)+(P4*0.3)+(P3*0.2)+(P5*0.2)))/100)*0.8
const calculateGrowthPotential = (data: DiagnosticData): number => {
  const scores = getScores(data);
  const weightedScore = (scores.velocidade * 0.3) + 
                        (scores.persistencia * 0.3) + 
                        (scores.organizacao * 0.2) + 
                        (scores.reativacao * 0.2);
  return ((100 - weightedScore) / 100) * 0.8;
};

// Dinheiro Deixado na Mesa = Resposta P1 * Potencial de Crescimento
const calculateMoneyLost = (data: DiagnosticData): number => {
  const scores = getScores(data);
  const growthPotential = calculateGrowthPotential(data);
  return Math.round(scores.faturamento * growthPotential);
};

// Eficiência Comercial = P1 / (P1 + Dinheiro Deixado na Mesa)
const calculateEfficiencyScore = (data: DiagnosticData): number => {
  const scores = getScores(data);
  const moneyLost = calculateMoneyLost(data);
  if (scores.faturamento + moneyLost === 0) return 100;
  const efficiency = scores.faturamento / (scores.faturamento + moneyLost);
  return Math.round(efficiency * 100);
};

// Retorno Imediato = Dinheiro Deixado na Mesa * 0.3
const calculateImmediateReturn = (data: DiagnosticData): number => {
  return Math.round(calculateMoneyLost(data) * 0.3);
};

// Get problems only for scores < 50
const getProblems = (data: DiagnosticData): Problem[] => {
  const scores = getScores(data);
  const problems: Problem[] = [];
  
  // Velocidade - only if < 50
  if (scores.velocidade < 50) {
    problems.push({
      icon: Clock,
      title: "Resposta Lenta aos Leads",
      description: "Leads esfria em minutos. Responder no dia seguinte significa perder 78% das oportunidades para concorrentes mais rápidos.",
      impact: "30% do Score de Maturidade",
      severity: "high"
    });
  }
  
  // Organização - only if < 50
  if (scores.organizacao < 50) {
    problems.push({
      icon: Database,
      title: "Dados Desorganizados",
      description: "Sem registro centralizado, você perde 100% do histórico. Clientes que voltam são tratados como desconhecidos.",
      impact: "20% do Score de Maturidade",
      severity: "high"
    });
  }
  
  // Persistência - only if < 50
  if (scores.persistencia < 50) {
    problems.push({
      icon: Users,
      title: "Follow-up Insuficiente",
      description: "80% das vendas exigem 5-12 contatos. Você desiste antes mesmo de começar a trabalhar o lead.",
      impact: "30% do Score de Maturidade",
      severity: "high"
    });
  }
  
  // Reativação - only if < 50
  if (scores.reativacao < 50) {
    problems.push({
      icon: RefreshCw,
      title: "Base de Clientes Abandonada",
      description: "Adquirir cliente novo custa 5-7x mais que reativar. Você ignora seu ativo mais valioso.",
      impact: "20% do Score de Maturidade",
      severity: "high"
    });
  }
  
  return problems;
};

// Get comparison items only for scores < 50
const getComparisonItems = (data: DiagnosticData): ComparisonItem[] => {
  const scores = getScores(data);
  const items: ComparisonItem[] = [];
  
  if (scores.velocidade < 50) {
    items.push({
      current: "Resposta no dia seguinte (perde para concorrente)",
      improved: "Resposta em 5 segundos (IA)"
    });
  }
  
  if (scores.organizacao < 50) {
    items.push({
      current: "Dados desorganizados",
      improved: "CRM Centralizado com Pipeline"
    });
  }
  
  if (scores.persistencia < 50) {
    items.push({
      current: "Depende da memória humana",
      improved: "Perseguição Automática (7 toques)"
    });
  }
  
  if (scores.reativacao < 50) {
    items.push({
      current: "Base abandonada",
      improved: "Reativação Automática Inteligente"
    });
  }
  
  return items;
};

// Classification based on efficiency
const getScoreLevel = (score: number): { label: string; color: string } => {
  if (score >= 80) return { label: "EXCELENTE", color: "#00D084" };
  if (score >= 60) return { label: "BOM", color: "#762FFE" };
  if (score >= 40) return { label: "REGULAR", color: "#FFA500" };
  return { label: "CRÍTICO", color: "#FF6B6B" };
};

export default function DiagnosticoResultado() {
  const { submissionId } = useParams<{ submissionId: string }>();
  const navigate = useNavigate();
  const [animatedScore, setAnimatedScore] = useState(0);
  const [animatedMoney, setAnimatedMoney] = useState(0);
  const [data, setData] = useState<DiagnosticData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  
  // Fetch data from database by submission_id
  useEffect(() => {
    const fetchData = async () => {
      if (!submissionId) {
        navigate("/diagnostico-inicial");
        return;
      }

      try {
        // Fetch verified submission data via secure edge function
        const { data: response, error: fetchError } = await supabase.functions.invoke('get-submission', {
          body: { submission_id: submissionId }
        });

        if (fetchError || !response?.success) {
          console.error("Error fetching submission:", fetchError || response?.error);
          
          // If not verified, redirect back to form
          if (response?.error === 'Submission not verified') {
            navigate("/diagnostico-inicial");
            return;
          }
          
          setError(true);
          setLoading(false);
          return;
        }

        setData({
          faturamento: response.data.faturamento,
          velocidade: response.data.velocidade,
          organizacao: response.data.organizacao,
          persistencia: response.data.persistencia,
          reativacao: response.data.reativacao,
          nome_completo: response.data.nome_completo
        });
        setLoading(false);
      } catch {
        console.error("Error fetching data");
        setError(true);
        setLoading(false);
      }
    };

    fetchData();
  }, [submissionId, navigate]);
  
  const efficiencyScore = data ? calculateEfficiencyScore(data) : 0;
  const moneyLost = data ? calculateMoneyLost(data) : 0;
  const problems = data ? getProblems(data) : [];
  const comparisons = data ? getComparisonItems(data) : [];
  const scoreLevel = getScoreLevel(efficiencyScore);
  
  // Animate score
  useEffect(() => {
    if (!data) return;
    
    const duration = 2000;
    const steps = 60;
    const increment = efficiencyScore / steps;
    let current = 0;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= efficiencyScore) {
        setAnimatedScore(efficiencyScore);
        clearInterval(timer);
      } else {
        setAnimatedScore(Math.round(current));
      }
    }, duration / steps);
    
    return () => clearInterval(timer);
  }, [efficiencyScore, data]);
  
  // Animate money
  useEffect(() => {
    if (!data) return;
    
    const duration = 2500;
    const steps = 60;
    const increment = moneyLost / steps;
    let current = 0;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= moneyLost) {
        setAnimatedMoney(moneyLost);
        clearInterval(timer);
      } else {
        setAnimatedMoney(Math.round(current / 100) * 100);
      }
    }, duration / steps);
    
    return () => clearInterval(timer);
  }, [moneyLost, data]);
  
  const circumference = 2 * Math.PI * 80;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Carregando seu diagnóstico...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <AlertTriangle className="w-16 h-16 text-destructive mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-foreground mb-2">Diagnóstico não encontrado</h1>
          <p className="text-muted-foreground mb-6">
            O diagnóstico solicitado não existe ou ainda não foi verificado.
          </p>
          <Button variant="hero" onClick={() => navigate("/diagnostico-inicial")}>
            Fazer novo diagnóstico
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="text-center pt-12 pb-8 px-4">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl md:text-4xl font-extrabold text-foreground mb-2"
        >
          SEU DIAGNÓSTICO COMERCIAL
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-muted-foreground"
        >
          Análise completa da eficiência da sua operação de vendas
        </motion.p>
        {submissionId && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-xs text-muted-foreground/60 mt-2"
          >
            ID: {submissionId}
          </motion.p>
        )}
      </div>
      
      <div className="max-w-5xl mx-auto px-4 pb-16 space-y-8">
        {/* Score and Money Lost Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Efficiency Score */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="glass-card p-8 text-center"
          >
            <h2 className="text-xl font-bold text-foreground mb-6">Sua Eficiência Comercial</h2>
            
            <div className="relative inline-flex items-center justify-center">
              <svg className="w-48 h-48 transform -rotate-90">
                <circle
                  cx="96"
                  cy="96"
                  r="80"
                  stroke="hsl(var(--muted))"
                  strokeWidth="12"
                  fill="none"
                />
                <motion.circle
                  cx="96"
                  cy="96"
                  r="80"
                  stroke={scoreLevel.color}
                  strokeWidth="12"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset }}
                  transition={{ duration: 2, ease: "easeOut" }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-5xl font-extrabold text-foreground">{animatedScore}%</span>
                <span className="text-lg font-semibold" style={{ color: scoreLevel.color }}>
                  {scoreLevel.label}
                </span>
              </div>
            </div>
            
            <div className="mt-6 flex justify-center gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#00D084]" />
                <span className="text-xs text-muted-foreground">80-100%</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-primary" />
                <span className="text-xs text-muted-foreground">60-79%</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#FFA500]" />
                <span className="text-xs text-muted-foreground">40-59%</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#FF6B6B]" />
                <span className="text-xs text-muted-foreground">&lt;40%</span>
              </div>
            </div>
          </motion.div>
          
          {/* Money Lost / Success Message */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="glass-card p-8 text-center flex flex-col justify-center"
          >
            {efficiencyScore >= 80 ? (
              <>
                <div className="w-16 h-16 rounded-full bg-success/20 flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-8 h-8 text-success" />
                </div>
                <p className="text-lg font-semibold text-success mb-2">
                  Parabéns! Você está no caminho certo!
                </p>
                <p className="text-muted-foreground mb-4">
                  Sua operação comercial está bem estruturada. 
                  {efficiencyScore === 100 
                    ? " Você atingiu a excelência operacional!"
                    : " Continue assim para maximizar seus resultados."}
                </p>
                {moneyLost > 0 && (
                  <p className="text-sm text-muted-foreground">
                    Ainda há espaço para otimizar <span className="text-lg md:text-xl text-success font-bold">R$ {moneyLost.toLocaleString('pt-BR')}/mês</span>
                  </p>
                )}
              </>
            ) : (
              <>
                <p className="text-muted-foreground mb-2">
                  Baseado nas suas respostas, a sua desorganização está custando caro.
                </p>
                <p className="text-sm text-muted-foreground uppercase tracking-wider mb-4">
                  Dinheiro deixado na mesa estimado:
                </p>
                <div className="flex items-baseline justify-center gap-1">
                  <span className="text-4xl md:text-6xl font-extrabold text-destructive money-lost-value">
                    R$ {animatedMoney.toLocaleString('pt-BR')}
                  </span>
                  <span className="text-xl text-muted-foreground">/mês</span>
                </div>
                <p className="text-sm text-muted-foreground mt-4">
                  Isso representa <span className="text-destructive font-semibold">R$ {(moneyLost * 12).toLocaleString('pt-BR')}</span> por ano
                </p>
              </>
            )}
          </motion.div>
        </div>
        
        {/* Key Metrics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="grid grid-cols-3 gap-2 md:gap-4"
        >
          {efficiencyScore >= 80 ? (
            <>
              <div className="glass-card p-3 md:p-4 text-center">
                <CheckCircle2 className="w-6 h-6 md:w-8 md:h-8 text-success mx-auto mb-1 md:mb-2" />
                <p className="text-lg md:text-2xl font-bold text-foreground">{efficiencyScore}%</p>
                <p className="text-[10px] md:text-xs text-muted-foreground leading-tight">Eficiência Atual</p>
              </div>
              <div className="glass-card p-3 md:p-4 text-center">
                <TrendingUp className="w-6 h-6 md:w-8 md:h-8 text-primary mx-auto mb-1 md:mb-2" />
                <p className="text-lg md:text-2xl font-bold text-foreground">{100 - efficiencyScore}%</p>
                <p className="text-[10px] md:text-xs text-muted-foreground leading-tight">Margem de Melhoria</p>
              </div>
              <div className="glass-card p-3 md:p-4 text-center">
                <Sparkles className="w-6 h-6 md:w-8 md:h-8 text-success mx-auto mb-1 md:mb-2" />
                <p className="text-lg md:text-2xl font-bold text-foreground">{4 - problems.length}</p>
                <p className="text-[10px] md:text-xs text-muted-foreground leading-tight">Áreas Otimizadas</p>
              </div>
            </>
          ) : (
            <>
              <div className="glass-card p-3 md:p-4 text-center">
                <Target className="w-6 h-6 md:w-8 md:h-8 text-primary mx-auto mb-1 md:mb-2" />
                <p className="text-lg md:text-2xl font-bold text-foreground">{problems.length}</p>
                <p className="text-[10px] md:text-xs text-muted-foreground leading-tight">Problemas Críticos</p>
              </div>
              <div className="glass-card p-3 md:p-4 text-center">
                <DollarSign className="w-6 h-6 md:w-8 md:h-8 text-success mx-auto mb-1 md:mb-2" />
                <p className="text-lg md:text-2xl font-bold text-foreground">{Math.round(calculateGrowthPotential(data!) * 100)}%</p>
                <p className="text-[10px] md:text-xs text-muted-foreground leading-tight">Potencial de Crescimento</p>
              </div>
              <div className="glass-card p-3 md:p-4 text-center">
                <TrendingDown className="w-6 h-6 md:w-8 md:h-8 text-success mx-auto mb-1 md:mb-2" />
                <p className="text-lg md:text-2xl font-bold text-foreground">+{calculateImmediateReturn(data!).toLocaleString('pt-BR')}</p>
                <p className="text-[10px] md:text-xs text-muted-foreground leading-tight">Retorno Imediato</p>
              </div>
            </>
          )}
        </motion.div>
        
        {/* Problems Detected */}
        {problems.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-destructive" />
              Problemas Detectados
            </h2>
            <div className="space-y-4">
              {problems.map((problem, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + index * 0.1 }}
                  className="glass-card p-5 border-l-4 border-l-[#FF6B6B]"
                >
                  <div className="flex items-start gap-4">
                    <div 
                      className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: "rgba(255, 107, 107, 0.15)" }}
                    >
                      <problem.icon className="w-6 h-6 text-[#FF6B6B]" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-foreground mb-1">{problem.title}</h3>
                      <p className="text-sm text-muted-foreground mb-2">{problem.description}</p>
                      <span className="text-sm font-semibold text-[#FF6B6B]">
                        Impacto: {problem.impact}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
        
        {/* Comparison Table */}
        {comparisons.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <div className="grid md:grid-cols-2 gap-0 glass-card overflow-hidden">
              {/* Current Scenario */}
              <div className="p-6 border-b md:border-b-0 md:border-r border-border/50">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
                  Seu Cenário Atual
                </h3>
                <div className="space-y-4">
                  {comparisons.map((item, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <X className="w-5 h-5 text-destructive flex-shrink-0" />
                      <span className="text-sm text-muted-foreground">{item.current}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* AutoLucro Scenario */}
              <div className="p-6 bg-primary/5">
                <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4">
                  Cenário AutoLucro
                </h3>
                <div className="space-y-4">
                  {comparisons.map((item, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <Check className="w-5 h-5 text-success flex-shrink-0" />
                      <span className="text-sm text-foreground">{item.improved}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
        
        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="glass-card p-8 md:p-12 text-center relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10" />
          
          <div className="relative z-10">
            {efficiencyScore >= 80 ? (
              <>
                <span className="inline-block px-4 py-1.5 rounded-full bg-success/20 text-success text-xs font-bold uppercase tracking-wider mb-4">
                  Excelente Resultado
                </span>
                
                <h2 className="text-xl md:text-2xl font-bold text-foreground mb-4">
                  Sua operação está bem estruturada!
                </h2>
                
                <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
                  {efficiencyScore === 100 
                    ? "Você atingiu a excelência operacional. Se quiser ir ainda mais longe e escalar seus resultados, podemos ajudar a potencializar sua estrutura."
                    : "Você está no caminho certo! Se desejar alcançar a excelência máxima e otimizar ainda mais seus processos, conte conosco."}
                </p>
              </>
            ) : (
              <>
                <span className="inline-block px-4 py-1.5 rounded-full bg-primary/20 text-foreground text-xs font-bold uppercase tracking-wider mb-4">
                  Vagas Limitadas
                </span>
                
                <h2 className="text-xl md:text-2xl font-bold text-foreground mb-2">
                  Você não precisa trabalhar mais para recuperar esses
                </h2>
                <p className="text-3xl md:text-4xl font-extrabold text-primary mb-4">
                  R$ {moneyLost.toLocaleString('pt-BR')}
                </p>
                
                <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
                  Você só precisa <strong className="text-foreground">tapar os buracos do seu balde</strong>. 
                  Nossa implementação resolve esses problemas.
                </p>
              </>
            )}
            
            <Button
              variant="hero"
              size="lg"
              className="text-lg px-8 py-6 glow-button"
              onClick={() => window.open("https://api.leadconnectorhq.com/widget/booking/X2RmKWWasYm355mI9aeX", "_blank")}
            >
              {efficiencyScore >= 80 ? "FALAR COM ESPECIALISTA" : "AGENDAR MELHORIAS"}
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            
            <p className="text-sm text-muted-foreground mt-4 flex items-center justify-center gap-2">
              <Shield className="w-4 h-4" />
              Você falará com um especialista.
            </p>
          </div>
        </motion.div>
        
        {/* Trust Indicators */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1 }}
          className="grid grid-cols-3 gap-2 md:gap-4"
        >
          <div className="text-center p-2 md:p-4 flex flex-col items-center">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2 md:mb-3">
              <Shield className="w-5 h-5 md:w-6 md:h-6 text-primary" />
            </div>
            <h4 className="font-semibold text-foreground text-xs md:text-sm text-center">Segurança</h4>
            <p className="text-[10px] md:text-xs text-muted-foreground text-center leading-tight">Dados protegidos</p>
          </div>
          <div className="text-center p-2 md:p-4 flex flex-col items-center">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2 md:mb-3">
              <Zap className="w-5 h-5 md:w-6 md:h-6 text-primary" />
            </div>
            <h4 className="font-semibold text-foreground text-xs md:text-sm text-center">Velocidade</h4>
            <p className="text-[10px] md:text-xs text-muted-foreground text-center leading-tight">Implementação Rápida</p>
          </div>
          <div className="text-center p-2 md:p-4 flex flex-col items-center">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2 md:mb-3">
              <Award className="w-5 h-5 md:w-6 md:h-6 text-primary" />
            </div>
            <h4 className="font-semibold text-foreground text-xs md:text-sm text-center">Expertise</h4>
            <p className="text-[10px] md:text-xs text-muted-foreground text-center leading-tight">High-Ticket</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
