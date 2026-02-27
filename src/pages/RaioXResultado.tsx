import { useState, useEffect, useMemo, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  Target, 
  Zap, 
  DollarSign, 
  Settings,
  TrendingDown,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  Users,
  ArrowRight,
  BarChart3,
  Calendar,
  FileDown,
  Edit,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import html2pdf from "html2pdf.js";

interface RaioXData {
  // Diagnostic 1
  faturamento: string;
  velocidade: string;
  organizacao: string;
  persistencia: string;
  reativacao: string;
  // Raio-X
  investimento_midia: number;
  leads_mes: number;
  tempo_resposta: number;
  tentativas_contato: number;
  taxa_reuniao: number;
  taxa_venda: number;
  ticket_medio: number;
  recorrencia: number;
  usa_crm: boolean;
}

interface PillarScore {
  name: string;
  icon: React.ElementType;
  score: number;
  status: 'ok' | 'alerta' | 'critico';
  description: string;
  color: string;
}

const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
};

const parseFaturamento = (faturamento: string): number => {
  const ranges: Record<string, number> = {
    'Até R$ 30.000': 30000,
    'R$ 30.000 - R$ 50.000': 40000,
    'R$ 50.000 - R$ 100.000': 75000,
    'R$ 100.000 - R$ 200.000': 150000,
    'R$ 200.000 - R$ 500.000': 350000,
    'Acima de R$ 500.000': 750000
  };
  return ranges[faturamento] || 150000;
};

export default function RaioXResultado() {
  const { submissionId } = useParams<{ submissionId: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<RaioXData | null>(null);
  const [animatedScore, setAnimatedScore] = useState(0);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [formData, setFormData] = useState<RaioXData | null>(null);
  const [saving, setSaving] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const faturamentoOptions = [
    'Até R$ 30.000',
    'R$ 30.000 - R$ 50.000',
    'R$ 50.000 - R$ 100.000',
    'R$ 100.000 - R$ 200.000',
    'R$ 200.000 - R$ 500.000',
    'Acima de R$ 500.000'
  ];

  const velocidadeOptions = [
    'Imediatamente',
    'Em até 30 minutos',
    'Algumas horas depois',
    'Só no dia seguinte'
  ];

  const organizacaoOptions = [
    'CRM organizado com etapas',
    'Planilha de Excel',
    'No WhatsApp do vendedor',
    'Agenda/Não ficam salvos'
  ];

  const persistenciaOptions = [
    'Nenhuma vez',
    '1 ou 2 vezes',
    '5 a 7 tentativas (cadência)'
  ];

  const reativacaoOptions = [
    'Sim, rotineiramente',
    'Às vezes / Raramente',
    'Nunca, só clientes novos'
  ];

  useEffect(() => {
    const fetchData = async () => {
      if (!submissionId) {
        navigate("/diagnostico");
        return;
      }

      try {
        const { data: response, error } = await supabase.functions.invoke('get-raio-x-data', {
          body: { submission_id: submissionId }
        });

        if (error || !response?.success) {
          toast.error("Dados não encontrados");
          navigate("/diagnostico");
          return;
        }

        if (!response.data.raio_x_completed) {
          navigate(`/raio-x-comercial/${submissionId}`);
          return;
        }

        setData(response.data);
        setFormData(response.data);
      } catch (error) {
        console.error('Error:', error);
        toast.error("Erro ao carregar dados");
        navigate("/diagnostico");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [submissionId, navigate]);

  const handleExportPDF = async () => {
    if (!contentRef.current || !submissionId) return;
    
    setExportingPdf(true);
    
    try {
      // Check if PDF already exists for this submission
      const { data: existingSubmission } = await supabase
        .from('diagnostico_submissions')
        .select('pdf_storage_path, pdf_generated_at')
        .eq('submission_id', submissionId)
        .maybeSingle();

      let pdfUrl: string;

      if (existingSubmission?.pdf_storage_path) {
        // PDF already exists, use the existing URL
        const { data: urlData } = supabase.storage
          .from('diagnostico-pdfs')
          .getPublicUrl(existingSubmission.pdf_storage_path);
        
        pdfUrl = urlData.publicUrl;
        console.log('Using existing PDF:', pdfUrl);
      } else {
        // Generate new PDF
        const element = contentRef.current;
        
        // Clone element and fix gradient text for PDF rendering
        const clonedElement = element.cloneNode(true) as HTMLElement;

        // Keep it in the viewport (html2canvas can return blank for off-screen nodes)
        const wrapper = document.createElement('div');
        wrapper.style.position = 'fixed';
        wrapper.style.left = '0';
        wrapper.style.top = '0';
        wrapper.style.width = `${element.offsetWidth}px`;
        wrapper.style.zIndex = '-1';
        wrapper.style.opacity = '0';
        wrapper.style.pointerEvents = 'none';
        wrapper.style.backgroundColor = '#0f0f0f';
        wrapper.appendChild(clonedElement);
        document.body.appendChild(wrapper);

        clonedElement.style.width = `${element.offsetWidth}px`;
        clonedElement.style.backgroundColor = '#0f0f0f';

        // Fix gradient text elements - replace with solid purple color
        const gradientElements = clonedElement.querySelectorAll('.bg-clip-text, [class*="bg-gradient"]');
        gradientElements.forEach((el) => {
          const htmlEl = el as HTMLElement;
          htmlEl.style.background = 'none';
          htmlEl.style.backgroundClip = 'unset';
          htmlEl.style.webkitBackgroundClip = 'unset';
          htmlEl.style.color = '#a855f7';
          htmlEl.style.webkitTextFillColor = '#a855f7';
        });

        // Hide buttons in clone
        const buttons = clonedElement.querySelectorAll('button, .no-print');
        buttons.forEach((btn) => {
          (btn as HTMLElement).style.display = 'none';
        });

        // Wait 2 frames to ensure styles/layout are applied
        await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));

        const renderWidth = clonedElement.scrollWidth || element.scrollWidth;
        const renderHeight = clonedElement.scrollHeight || element.scrollHeight;

        const opt = {
          margin: 0,
          filename: `raio-x-comercial-${submissionId}.pdf`,
          image: { type: 'jpeg' as const, quality: 0.98 },
          html2canvas: {
            scale: 2,
            useCORS: true,
            backgroundColor: '#0f0f0f',
            logging: false,
            width: renderWidth,
            height: renderHeight,
            windowWidth: renderWidth,
            windowHeight: renderHeight,
          },
          jsPDF: { unit: 'mm' as const, format: 'a4' as const, orientation: 'portrait' as const },
          pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
        };

        // Generate PDF blob from cloned element
        const pdfBlob: Blob = await new Promise((resolve, reject) => {
          html2pdf()
            .set(opt)
            .from(clonedElement)
            .outputPdf('blob')
            .then((blob: Blob) => {
              resolve(blob);
            })
            .catch((err: Error) => {
              reject(err);
            });
        });
        
        // Remove cloned element
        document.body.removeChild(wrapper);
        console.log('PDF blob size:', pdfBlob.size);
        
        // Upload to Supabase Storage
        const fileName = `${submissionId}/${Date.now()}.pdf`;
        
        const { error: uploadError } = await supabase.storage
          .from('diagnostico-pdfs')
          .upload(fileName, pdfBlob, {
            contentType: 'application/pdf',
            upsert: true
          });

        if (uploadError) {
          throw new Error(`Upload failed: ${uploadError.message}`);
        }

        // Get public URL
        const { data: urlData } = supabase.storage
          .from('diagnostico-pdfs')
          .getPublicUrl(fileName);
        
        pdfUrl = urlData.publicUrl;

        // Update submission with PDF path
        await supabase
          .from('diagnostico_submissions')
          .update({
            pdf_storage_path: fileName,
            pdf_generated_at: new Date().toISOString()
          })
          .eq('submission_id', submissionId);

        console.log('New PDF generated and uploaded:', pdfUrl);
      }

      // Send webhook - edge function will fetch personal data from database
      await supabase.functions.invoke('send-pdf-webhook', {
        body: {
          submission_id: submissionId,
          pdf_url: pdfUrl
        }
      });
      
      toast.success("Relatório enviado com sucesso!");
    } catch (error) {
      console.error('Error exporting PDF:', error);
      toast.error("Erro ao enviar relatório");
    } finally {
      setExportingPdf(false);
    }
  };

  const handleOpenEditModal = () => {
    if (data) {
      setFormData({ ...data });
      setEditModalOpen(true);
    }
  };

  const handleSaveEdit = async () => {
    if (!formData || !submissionId) return;
    
    setSaving(true);
    try {
      const { error } = await supabase
        .from('diagnostico_submissions')
        .update({
          faturamento: formData.faturamento,
          velocidade: formData.velocidade,
          organizacao: formData.organizacao,
          persistencia: formData.persistencia,
          reativacao: formData.reativacao,
          investimento_midia: formData.investimento_midia,
          leads_mes: formData.leads_mes,
          tempo_resposta: formData.tempo_resposta,
          tentativas_contato: formData.tentativas_contato,
          taxa_reuniao: formData.taxa_reuniao,
          taxa_venda: formData.taxa_venda,
          ticket_medio: formData.ticket_medio,
          recorrencia: formData.recorrencia,
          usa_crm: formData.usa_crm
        })
        .eq('submission_id', submissionId);

      if (error) throw error;

      setData(formData);
      setEditModalOpen(false);
      toast.success("Dados atualizados com sucesso!");
    } catch (error) {
      console.error('Error:', error);
      toast.error("Erro ao atualizar dados");
    } finally {
      setSaving(false);
    }
  };

  // Calculate metrics
  const metrics = useMemo(() => {
    if (!data) return null;

    const faturamentoBase = parseFaturamento(data.faturamento);
    const cpl = data.investimento_midia / data.leads_mes;
    const ltv = data.ticket_medio * data.recorrencia;

    // Acquisition Score (Tráfego)
    // CPL ideal é < 5% do ticket médio
    const cplIdeal = data.ticket_medio * 0.05;
    const cplScore = Math.min(100, Math.max(0, (1 - (cpl - cplIdeal) / cplIdeal) * 100));
    const acquisitionScore = Math.round(cplScore);

    // Process Score (Eficiência Comercial)
    // Tempo resposta ideal: < 5 min, Follow-ups ideal: >= 7
    const tempoScore = data.tempo_resposta <= 5 ? 100 : data.tempo_resposta <= 15 ? 80 : data.tempo_resposta <= 30 ? 60 : data.tempo_resposta <= 60 ? 40 : 20;
    const followUpScore = data.tentativas_contato >= 7 ? 100 : data.tentativas_contato >= 5 ? 80 : data.tentativas_contato >= 3 ? 50 : 20;
    const conversionScore = ((data.taxa_reuniao / 100) * (data.taxa_venda / 100)) * 1000; // Normalized
    const processScore = Math.round((tempoScore * 0.3 + followUpScore * 0.4 + Math.min(100, conversionScore) * 0.3));

    // Technology Score
    const techScore = data.usa_crm ? 70 : 30;
    // Add bonus from Diagnostic 1 data
    const orgBonus = data.organizacao === 'CRM organizado com etapas' ? 30 : data.organizacao === 'Planilha de Excel' ? 15 : 0;
    const technologyScore = Math.min(100, techScore + orgBonus);

    // Financial Visibility Score
    // Based on whether they know their numbers
    const knowsCPL = data.investimento_midia > 0 && data.leads_mes > 0;
    const knowsConversion = data.taxa_reuniao > 0 && data.taxa_venda > 0;
    const knowsLTV = data.ticket_medio > 0 && data.recorrencia > 0;
    const financialScore = Math.round((knowsCPL ? 33 : 0) + (knowsConversion ? 33 : 0) + (knowsLTV ? 34 : 0));

    // Overall Score (weighted average)
    const overallScore = Math.round(
      acquisitionScore * 0.2 +
      processScore * 0.35 +
      technologyScore * 0.25 +
      financialScore * 0.2
    );

    // Calculate money lost
    // Lead Frio Loss: based on slow response time
    const leadFrioLossRate = data.tempo_resposta > 30 ? 0.20 : data.tempo_resposta > 15 ? 0.10 : data.tempo_resposta > 5 ? 0.05 : 0;
    const leadFrioLoss = faturamentoBase * leadFrioLossRate;

    // Desistência Loss: based on low follow-up
    const desistenciaLossRate = data.tentativas_contato < 5 ? 0.70 : data.tentativas_contato < 7 ? 0.40 : 0.10;
    const desistenciaLoss = faturamentoBase * desistenciaLossRate * (1 - data.taxa_reuniao / 100);

    // No CRM Loss
    const crmLossRate = data.usa_crm ? 0 : 0.15;
    const crmLoss = faturamentoBase * crmLossRate;

    const totalLoss = leadFrioLoss + desistenciaLoss + crmLoss;

    // Recovery potential
    const speedRecovery = leadFrioLoss;
    const followUpRecovery = desistenciaLoss;
    const newFaturamento = faturamentoBase + totalLoss;

    // ROI calculation (assuming 10k implementation cost)
    const implementationCost = 10000;
    const monthlyRecovery = totalLoss;
    const roiDays = monthlyRecovery > 0 ? Math.ceil((implementationCost / monthlyRecovery) * 30) : 0;

    return {
      faturamentoBase,
      cpl,
      ltv,
      overallScore,
      acquisitionScore,
      processScore,
      technologyScore,
      financialScore,
      leadFrioLoss,
      leadFrioLossRate,
      desistenciaLoss,
      desistenciaLossRate,
      crmLoss,
      totalLoss,
      speedRecovery,
      followUpRecovery,
      newFaturamento,
      roiDays
    };
  }, [data]);

  // Animate score
  useEffect(() => {
    if (metrics) {
      const duration = 2000;
      const steps = 60;
      const increment = metrics.overallScore / steps;
      let current = 0;
      const timer = setInterval(() => {
        current += increment;
        if (current >= metrics.overallScore) {
          setAnimatedScore(metrics.overallScore);
          clearInterval(timer);
        } else {
          setAnimatedScore(Math.round(current));
        }
      }, duration / steps);
      return () => clearInterval(timer);
    }
  }, [metrics]);

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400';
    if (score >= 60) return 'text-yellow-400';
    if (score >= 40) return 'text-orange-400';
    return 'text-red-400';
  };

  const getScoreStatus = (score: number): 'ok' | 'alerta' | 'critico' => {
    if (score >= 70) return 'ok';
    if (score >= 40) return 'alerta';
    return 'critico';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return { label: 'EXCELENTE', color: 'text-emerald-400' };
    if (score >= 60) return { label: 'BOM', color: 'text-yellow-400' };
    if (score >= 40) return { label: 'ALERTA', color: 'text-orange-400' };
    return { label: 'CRÍTICO', color: 'text-red-400' };
  };

  if (loading || !data || !metrics) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  const pillars: PillarScore[] = [
    {
      name: 'Aquisição (Tráfego)',
      icon: Target,
      score: metrics.acquisitionScore,
      status: getScoreStatus(metrics.acquisitionScore),
      description: metrics.acquisitionScore >= 70 ? 'Tráfego saudável, CPL controlado.' : metrics.acquisitionScore >= 40 ? 'CPL pode ser otimizado.' : 'CPL muito alto. Revisar estratégia.',
      color: 'text-purple-400'
    },
    {
      name: 'Processo (Vendas)',
      icon: Users,
      score: metrics.processScore,
      status: getScoreStatus(metrics.processScore),
      description: metrics.processScore >= 70 ? 'Processo comercial eficiente.' : metrics.processScore >= 40 ? 'Dependência humana alta. Algumas falhas de follow-up.' : 'Processo comercial deficiente.',
      color: 'text-orange-400'
    },
    {
      name: 'Tecnologia',
      icon: Settings,
      score: metrics.technologyScore,
      status: getScoreStatus(metrics.technologyScore),
      description: metrics.technologyScore >= 70 ? 'Tecnologia adequada.' : metrics.technologyScore >= 40 ? 'Tecnologia básica. Oportunidade de automação.' : 'Sem tecnologia. Grande risco.',
      color: 'text-purple-400'
    },
    {
      name: 'Visibilidade Financeira',
      icon: BarChart3,
      score: metrics.financialScore,
      status: getScoreStatus(metrics.financialScore),
      description: metrics.financialScore >= 70 ? 'Visibilidade financeira adequada.' : metrics.financialScore >= 40 ? 'Alguns indicadores faltando.' : 'Sem visibilidade dos números.',
      color: 'text-emerald-400'
    }
  ];

  const scoreInfo = getScoreLabel(metrics.overallScore);

  return (
    <div className="min-h-screen bg-background">
      <div ref={contentRef} className="max-w-5xl mx-auto px-4 py-8 bg-[#0f0f0f]">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            RAIO-X DO <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-purple-600">PREJUÍZO COMERCIAL</span>
          </h1>
          <p className="text-muted-foreground mb-2">
            Diagnóstico completo com scores por pilar + cálculo financeiro de perdas
          </p>
          <p className="text-purple-400 mb-4">
            Faturamento base do diagnóstico inicial: {formatCurrency(metrics.faturamentoBase)}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center no-print">
            <Button 
              variant="outline" 
              onClick={handleExportPDF}
              disabled={exportingPdf}
              className="gap-2"
            >
              {exportingPdf ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FileDown className="w-4 h-4" />
              )}
              {exportingPdf ? 'Enviando...' : 'Exportar PDF'}
            </Button>
            <Button 
              variant="outline" 
              onClick={handleOpenEditModal}
              className="gap-2"
            >
              <Edit className="w-4 h-4" />
              Editar Dados
            </Button>
          </div>
        </motion.div>

        {/* Overall Score */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-card border border-border rounded-xl p-8 mb-8"
        >
          <p className="text-center text-muted-foreground mb-4">SCORE GERAL DE EFICIÊNCIA COMERCIAL</p>
          <div className="text-center mb-4">
            <span className={`text-7xl font-bold ${getScoreColor(animatedScore)}`}>
              {animatedScore}
            </span>
            <span className="text-3xl text-muted-foreground">/100</span>
          </div>
          <div className="flex items-center justify-center gap-2 flex-wrap text-center">
            <AlertTriangle className={`w-5 h-5 ${scoreInfo.color}`} />
            <span className={`font-medium ${scoreInfo.color}`}>
              {scoreInfo.label} - {metrics.overallScore < 70 ? 'Há vazamentos significativos no seu funil.' : 'Seu funil está saudável.'}
            </span>
          </div>

          {/* Key Metrics Cards */}
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-background border border-border rounded-lg p-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">CPL Atual</p>
              <p className="text-xl font-bold text-primary">{formatCurrency(metrics.cpl)}</p>
            </div>
            <div className="bg-background border border-border rounded-lg p-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">LTV Estimado</p>
              <p className="text-xl font-bold text-emerald-400">{formatCurrency(metrics.ltv)}</p>
            </div>
            <div className="bg-background border border-border rounded-lg p-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">Taxa Conversão</p>
              <p className="text-xl font-bold text-orange-400">{((data.taxa_reuniao / 100) * (data.taxa_venda / 100) * 100).toFixed(1)}%</p>
            </div>
            <div className="bg-background border border-border rounded-lg p-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">ROI Potencial</p>
              <p className="text-xl font-bold text-purple-400">{Math.round((metrics.totalLoss / 10000) * 100)}%</p>
            </div>
          </div>
        </motion.div>

        {/* Pillar Scores */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-card border border-border rounded-xl p-6 mb-8"
        >
          <h2 className="font-bold text-lg mb-6">DIAGNÓSTICO POR PILAR</h2>
          <div className="space-y-4">
            {pillars.map((pillar, index) => (
              <motion.div
                key={pillar.name}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + index * 0.1 }}
                className="flex flex-col md:flex-row md:items-center gap-4 p-4 bg-background rounded-lg border border-border"
              >
                <div className="flex items-center gap-3 md:w-48">
                  <div className={`p-2 rounded-lg bg-card border border-border ${pillar.color}`}>
                    <pillar.icon className="w-5 h-5" />
                  </div>
                  <span className={`font-medium ${pillar.color}`}>{pillar.name}</span>
                </div>
                <div className="flex items-center gap-4 md:w-32">
                  <span className={`text-3xl font-bold ${getScoreColor(pillar.score)}`}>{pillar.score}</span>
                  <span className="text-muted-foreground">/100</span>
                </div>
                <div className="flex items-center gap-2 md:w-32">
                  {pillar.status === 'ok' ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-400 font-medium">OK</span>
                    </>
                  ) : pillar.status === 'alerta' ? (
                    <>
                      <AlertTriangle className="w-4 h-4 text-orange-400" />
                      <span className="text-orange-400 font-medium">ALERTA</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-red-400" />
                      <span className="text-red-400 font-medium">CRÍTICO</span>
                    </>
                  )}
                </div>
                <p className="text-sm text-muted-foreground flex-1">{pillar.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Scenario Comparison */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Current Scenario */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-card border border-red-500/30 rounded-xl p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-red-500/20">
                <TrendingDown className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <h3 className="font-bold text-red-400">CENÁRIO ATUAL</h3>
                <p className="text-sm text-muted-foreground">Onde seu dinheiro está vazando</p>
              </div>
            </div>
            
            <div className="mb-4 p-3 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground">Faturamento Atual Projetado</p>
              <p className="text-2xl font-bold">{formatCurrency(metrics.faturamentoBase)}<span className="text-sm text-muted-foreground">/mês</span></p>
            </div>

            <p className="text-sm text-orange-400 font-medium mb-3">ONDE SEU DINHEIRO ESTÁ VAZANDO:</p>
            
            <div className="space-y-3">
              {metrics.leadFrioLoss > 0 && (
                <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-1">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Taxa de "Lead Frio"</p>
                      <p className="text-xs text-muted-foreground">Lentidão na resposta ({Math.round(metrics.leadFrioLossRate * 100)}%)</p>
                    </div>
                  </div>
                  <span className="text-red-400 font-bold md:ml-auto">- {formatCurrency(metrics.leadFrioLoss)}</span>
                </div>
              )}
              
              {metrics.desistenciaLoss > 0 && (
                <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-1">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Taxa de Desistência</p>
                      <p className="text-xs text-muted-foreground">Follow-up curto ({Math.round(metrics.desistenciaLossRate * 100)}%)</p>
                    </div>
                  </div>
                  <span className="text-red-400 font-bold md:ml-auto">- {formatCurrency(metrics.desistenciaLoss)}</span>
                </div>
              )}
              
              {metrics.crmLoss > 0 && (
                <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-1">
                  <div className="flex items-center gap-2">
                    <Settings className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Sem CRM</p>
                      <p className="text-xs text-muted-foreground">Leads perdidos no WhatsApp</p>
                    </div>
                  </div>
                  <span className="text-red-400 font-bold md:ml-auto">- {formatCurrency(metrics.crmLoss)}</span>
                </div>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-border">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-400" />
                <span className="text-sm font-medium">TOTAL DEIXADO NA MESA</span>
              </div>
              <p className="text-3xl font-bold text-red-400 mt-2">
                {formatCurrency(metrics.totalLoss)}<span className="text-sm text-muted-foreground">/mês</span>
              </p>
            </div>
          </motion.div>

          {/* AutoLucro Scenario */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-card border border-emerald-500/30 rounded-xl p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-emerald-500/20">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h3 className="font-bold text-emerald-400">CENÁRIO AUTOLUCRO</h3>
                <p className="text-sm text-muted-foreground">A Promessa Matemática</p>
              </div>
            </div>

            <p className="text-sm text-emerald-400 font-medium mb-3">POTENCIAL DE RECUPERAÇÃO:</p>

            <div className="space-y-3 mb-6">
              {metrics.speedRecovery > 0 && (
                <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-1 p-3 bg-background rounded-lg">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-emerald-400" />
                    <div>
                      <p className="text-sm font-medium">Recuperação de Speed</p>
                      <p className="text-xs text-muted-foreground">IA atende em 2 segundos</p>
                    </div>
                  </div>
                  <span className="text-emerald-400 font-bold md:ml-auto">+ {formatCurrency(metrics.speedRecovery)}</span>
                </div>
              )}
              
              {metrics.followUpRecovery > 0 && (
                <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-1 p-3 bg-background rounded-lg">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-emerald-400" />
                    <div>
                      <p className="text-sm font-medium">Recuperação de Follow-up</p>
                      <p className="text-xs text-muted-foreground">Cadência infinita automatizada</p>
                    </div>
                  </div>
                  <span className="text-emerald-400 font-bold md:ml-auto">+ {formatCurrency(metrics.followUpRecovery)}</span>
                </div>
              )}
            </div>

            <div className="p-4 bg-emerald-500/10 rounded-lg mb-4">
              <p className="text-sm text-muted-foreground">Novo Faturamento Estimado</p>
              <p className="text-3xl font-bold text-emerald-400">
                {formatCurrency(metrics.newFaturamento)}<span className="text-sm text-muted-foreground">/mês</span>
              </p>
            </div>

            {metrics.roiDays > 0 && (
              <div className="flex items-center gap-2 p-3 bg-background rounded-lg">
                <Calendar className="w-5 h-5 text-emerald-400" />
                <div>
                  <p className="text-sm text-muted-foreground">ROI da Implementação (R$ 10k)</p>
                  <p className="text-sm font-bold text-emerald-400">O sistema se paga em pouco tempo</p>
                </div>
              </div>
            )}
          </motion.div>
        </div>

        {/* Visual Comparison */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-card border border-border rounded-xl p-6 mb-8"
        >
          <h2 className="font-bold text-lg mb-6">COMPARATIVO VISUAL</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="font-medium text-red-400 mb-4">SEU CENÁRIO ATUAL</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-red-400" />
                  <span className="text-sm text-muted-foreground">Resposta lenta (perde para concorrente)</span>
                </div>
                <div className="flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-red-400" />
                  <span className="text-sm text-muted-foreground">Leads perdidos no WhatsApp</span>
                </div>
                <div className="flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-red-400" />
                  <span className="text-sm text-muted-foreground">Sem follow-up (cliente esquece)</span>
                </div>
                <div className="flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-red-400" />
                  <span className="text-sm text-muted-foreground">Depende da memória humana</span>
                </div>
              </div>
            </div>
            <div>
              <h3 className="font-medium text-emerald-400 mb-4">CENÁRIO AUTOLUCRO</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-sm text-muted-foreground">Resposta em 2 segundos (IA)</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-sm text-muted-foreground">CRM Centralizado</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-sm text-muted-foreground">Perseguição Automática</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-sm text-muted-foreground">Processo à prova de falhas</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-gradient-to-r from-purple-500/20 to-primary/20 rounded-xl p-8 text-center"
        >
          <div className="mb-4">
            <p className="text-lg md:text-xl">
              Sua nota é <span className={`font-bold ${getScoreColor(metrics.overallScore)}`}>{metrics.overallScore}/100</span>.
            </p>
            <p className="text-lg md:text-xl">
              Isso significa que você está perdendo <span className="text-red-400 font-bold">{formatCurrency(metrics.totalLoss)}</span> todo mês.
            </p>
          </div>
          <p className="text-muted-foreground">
            A <span className="text-white font-bold">Aceleradora AutoLucro</span> não vai te dar "dicas". 
            Nós vamos pegar esses pilares críticos e levar para 100 em <span className="text-orange-400 font-medium">pouco tempo</span>.
          </p>
        </motion.div>
      </div>

      {/* Edit Modal */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Editar Dados do Diagnóstico</DialogTitle>
          </DialogHeader>

          {formData && (
            <div className="space-y-6 pt-4">
              {/* Diagnóstico 1 */}
              <div>
                <h3 className="text-lg font-semibold text-purple-400 mb-4">Diagnóstico 1 - Informações Iniciais</h3>
                <div className="space-y-4">
                  <div>
                    <Label>Faturamento Mensal</Label>
                    <Select 
                      value={formData.faturamento} 
                      onValueChange={(value) => setFormData({...formData, faturamento: value})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {faturamentoOptions.map(opt => (
                          <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Velocidade</Label>
                      <Select 
                        value={formData.velocidade} 
                        onValueChange={(value) => setFormData({...formData, velocidade: value})}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {velocidadeOptions.map(opt => (
                            <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Organização</Label>
                      <Select 
                        value={formData.organizacao} 
                        onValueChange={(value) => setFormData({...formData, organizacao: value})}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {organizacaoOptions.map(opt => (
                            <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Persistência</Label>
                      <Select 
                        value={formData.persistencia} 
                        onValueChange={(value) => setFormData({...formData, persistencia: value})}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {persistenciaOptions.map(opt => (
                            <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Reativação</Label>
                      <Select 
                        value={formData.reativacao} 
                        onValueChange={(value) => setFormData({...formData, reativacao: value})}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {reativacaoOptions.map(opt => (
                            <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Diagnóstico 2 - Raio-X */}
              <div>
                <h3 className="text-lg font-semibold text-orange-400 mb-4">Diagnóstico 2 - Raio-X Comercial</h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Investimento em Mídia (R$)</Label>
                      <Input 
                        type="number" 
                        value={formData.investimento_midia} 
                        onChange={(e) => setFormData({...formData, investimento_midia: Number(e.target.value)})}
                      />
                    </div>
                    <div>
                      <Label>Leads por Mês</Label>
                      <Input 
                        type="number" 
                        value={formData.leads_mes} 
                        onChange={(e) => setFormData({...formData, leads_mes: Number(e.target.value)})}
                      />
                    </div>
                    <div>
                      <Label>Tempo de Resposta (min)</Label>
                      <Input 
                        type="number" 
                        value={formData.tempo_resposta} 
                        onChange={(e) => setFormData({...formData, tempo_resposta: Number(e.target.value)})}
                      />
                    </div>
                    <div>
                      <Label>Tentativas de Contato</Label>
                      <Input 
                        type="number" 
                        value={formData.tentativas_contato} 
                        onChange={(e) => setFormData({...formData, tentativas_contato: Number(e.target.value)})}
                      />
                    </div>
                    <div>
                      <Label>Taxa de Reunião (%)</Label>
                      <Input 
                        type="number" 
                        value={formData.taxa_reuniao} 
                        onChange={(e) => setFormData({...formData, taxa_reuniao: Number(e.target.value)})}
                      />
                    </div>
                    <div>
                      <Label>Taxa de Venda (%)</Label>
                      <Input 
                        type="number" 
                        value={formData.taxa_venda} 
                        onChange={(e) => setFormData({...formData, taxa_venda: Number(e.target.value)})}
                      />
                    </div>
                    <div>
                      <Label>Ticket Médio (R$)</Label>
                      <Input 
                        type="number" 
                        value={formData.ticket_medio} 
                        onChange={(e) => setFormData({...formData, ticket_medio: Number(e.target.value)})}
                      />
                    </div>
                    <div>
                      <Label>Recorrência (meses)</Label>
                      <Input 
                        type="number" 
                        value={formData.recorrencia} 
                        onChange={(e) => setFormData({...formData, recorrencia: Number(e.target.value)})}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                    <Switch 
                      checked={formData.usa_crm} 
                      onCheckedChange={(checked) => setFormData({...formData, usa_crm: checked})}
                    />
                    <Label className="cursor-pointer">Usa CRM</Label>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-border">
                <Button 
                  variant="outline" 
                  onClick={() => setEditModalOpen(false)}
                  className="flex-1"
                >
                  Cancelar
                </Button>
                <Button 
                  onClick={handleSaveEdit} 
                  disabled={saving}
                  className="flex-1"
                >
                  {saving ? 'Salvando...' : 'Salvar Alterações'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
