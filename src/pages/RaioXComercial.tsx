import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Target,
  Zap,
  DollarSign,
  Settings,
  ArrowRight,
  ArrowLeft,
  Calculator,
  TrendingUp,
  Users,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface FormData {
  investimento_midia: number | null;
  leads_mes: number | null;
  tempo_resposta: number | null;
  tempo_resposta_nao_sei: boolean;
  tentativas_contato: number | null;
  taxa_reuniao: number | null;
  taxa_reuniao_nao_sei: boolean;
  taxa_venda: number | null;
  taxa_venda_nao_sei: boolean;
  ticket_medio: number | null;
  recorrencia: number | null;
  usa_crm: boolean | null;
}

interface DiagnosticData {
  faturamento: string;
  velocidade: string;
  organizacao: string;
  persistencia: string;
  reativacao: string;
}

const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

const parseFaturamento = (faturamento: string): number => {
  const ranges: Record<string, number> = {
    "Até R$ 50 mil": 50000,
    "R$ 50 mil - R$ 100 mil": 75000,
    "R$ 100 mil - R$ 300 mil": 200000,
    "R$ 300 mil - R$ 500 mil": 400000,
    "R$ 500 mil - R$ 1 milhão": 750000,
    "Acima de R$ 1 milhão": 1500000,
  };
  return ranges[faturamento] || 150000;
};

export default function RaioXComercial() {
  const { submissionId } = useParams<{ submissionId: string }>();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [diagnosticData, setDiagnosticData] = useState<DiagnosticData | null>(null);

  const [formData, setFormData] = useState<FormData>({
    investimento_midia: null,
    leads_mes: null,
    tempo_resposta: null,
    tempo_resposta_nao_sei: false,
    tentativas_contato: null,
    taxa_reuniao: null,
    taxa_reuniao_nao_sei: false,
    taxa_venda: null,
    taxa_venda_nao_sei: false,
    ticket_medio: null,
    recorrencia: null,
    usa_crm: null,
  });

  const faturamentoBase = useMemo(() => {
    return diagnosticData ? parseFaturamento(diagnosticData.faturamento) : 150000;
  }, [diagnosticData]);

  const cpl = useMemo(() => {
    if (formData.investimento_midia && formData.leads_mes && formData.leads_mes > 0) {
      return formData.investimento_midia / formData.leads_mes;
    }
    return 0;
  }, [formData.investimento_midia, formData.leads_mes]);

  const ltv = useMemo(() => {
    if (formData.ticket_medio && formData.recorrencia) {
      return formData.ticket_medio * formData.recorrencia;
    }
    return 0;
  }, [formData.ticket_medio, formData.recorrencia]);

  useEffect(() => {
    const fetchData = async () => {
      if (!submissionId) {
        toast.error("ID de submissão não encontrado");
        navigate("/diagnostico");
        return;
      }

      try {
        const { data, error } = await supabase.functions.invoke("get-raio-x-data", {
          body: { submission_id: submissionId },
        });

        if (error || !data?.success) {
          toast.error("Diagnóstico não encontrado");
          navigate("/diagnostico");
          return;
        }

        setDiagnosticData({
          faturamento: data.data.faturamento,
          velocidade: data.data.velocidade,
          organizacao: data.data.organizacao,
          persistencia: data.data.persistencia,
          reativacao: data.data.reativacao,
        });

        // If Raio-X already completed, redirect to results
        if (data.data.raio_x_completed) {
          navigate(`/raio-x-resultado/${submissionId}`);
          return;
        }
      } catch (error) {
        console.error("Error:", error);
        toast.error("Erro ao carregar dados");
        navigate("/diagnostico");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [submissionId, navigate]);

  const steps = [
    {
      icon: Target,
      title: "TRÁFEGO & AQUISIÇÃO",
      subtitle: "A Matéria-Prima",
      color: "text-purple-400",
    },
    {
      icon: Zap,
      title: "EFICIÊNCIA COMERCIAL",
      subtitle: "Onde a Mágica Acontece",
      color: "text-orange-400",
    },
    {
      icon: DollarSign,
      title: "FINANCEIRO",
      subtitle: "O Tamanho do Bolo",
      color: "text-emerald-400",
    },
    {
      icon: Settings,
      title: "TECNOLOGIA",
      subtitle: "O Abismo",
      color: "text-purple-400",
    },
  ];

  const handleInputChange = (field: keyof FormData, value: number | boolean | null) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const canProceed = (): boolean => {
    switch (currentStep) {
      case 0:
        return formData.investimento_midia !== null && formData.leads_mes !== null;
      case 1:
        return (
          (formData.tempo_resposta !== null || formData.tempo_resposta_nao_sei) &&
          formData.tentativas_contato !== null &&
          (formData.taxa_reuniao !== null || formData.taxa_reuniao_nao_sei) &&
          (formData.taxa_venda !== null || formData.taxa_venda_nao_sei)
        );
      case 2:
        return formData.ticket_medio !== null && formData.recorrencia !== null;
      case 3:
        return formData.usa_crm !== null;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);

    try {
      // Apply defaults for "não sei" options
      const finalData = {
        submission_id: submissionId,
        investimento_midia: formData.investimento_midia,
        leads_mes: formData.leads_mes,
        tempo_resposta: formData.tempo_resposta_nao_sei ? 120 : formData.tempo_resposta,
        tentativas_contato: formData.tentativas_contato,
        taxa_reuniao: formData.taxa_reuniao_nao_sei ? 10 : formData.taxa_reuniao,
        taxa_venda: formData.taxa_venda_nao_sei ? 20 : formData.taxa_venda,
        ticket_medio: formData.ticket_medio,
        recorrencia: formData.recorrencia,
        usa_crm: formData.usa_crm,
      };

      // Save to database
      const { error } = await supabase.functions.invoke("save-raio-x", {
        body: finalData,
      });

      if (error) {
        throw new Error("Failed to save data");
      }

      // Send to webhook - structured JSON
      try {
        const now = new Date();
        const webhookData = {
          diagnostico: "dois",
          submission_id: submissionId,
          investimento_midia: finalData.investimento_midia,
          leads_mes: finalData.leads_mes,
          tempo_resposta: finalData.tempo_resposta,
          tentativas_contato: finalData.tentativas_contato,
          taxa_reuniao: finalData.taxa_reuniao,
          taxa_venda: finalData.taxa_venda,
          ticket_medio: finalData.ticket_medio,
          recorrencia: finalData.recorrencia,
          usa_crm: finalData.usa_crm,
          faturamento_base: faturamentoBase,
          cpl: cpl,
          ltv: ltv,
          data_preenchimento: now.toISOString(),
          timestamp_unix: Math.floor(now.getTime() / 1000),
          origem: "raio_x_comercial",
          versao: "1.0",
        };

        await fetch("https://nwh.autolucro.com.br/webhook/52194858-f958-4ec3-a346-5856140036ba", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          mode: "no-cors",
          body: JSON.stringify({ data: webhookData }),
        });
      } catch (webhookError) {
        console.log("Webhook error (silent):", webhookError);
      }

      navigate(`/raio-x-resultado/${submissionId}`);
    } catch (error) {
      console.error("Error:", error);
      toast.error("Erro ao salvar dados. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/20 text-purple-400 text-sm font-medium mb-4">
            <Calculator className="w-4 h-4" />
            AUDITORIA FINANCEIRA DE VENDAS
          </span>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            PROTOCOLO DE{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-purple-600">RAIO-X</span>
          </h1>
          <h2 className="text-2xl md:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-600 mb-4">
            COMERCIAL
          </h2>
          <p className="text-muted-foreground mb-2">Calculadora de ROI em tempo real.</p>
          <p className="text-orange-400 font-medium">Cada dado que você não tem = Dinheiro Perdido na tela.</p>

          <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-card border border-border">
            <span className="text-muted-foreground">Faturamento referência:</span>
            <span className="text-primary font-bold">{formatCurrency(faturamentoBase)}</span>
          </div>
        </motion.div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-muted-foreground">Bloco {currentStep + 1} de 4</span>
            <span className={`text-sm font-medium ${steps[currentStep].color}`}>{steps[currentStep].title}</span>
          </div>
          <div className="h-2 bg-card rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-purple-500 to-purple-600"
              initial={{ width: 0 }}
              animate={{ width: `${((currentStep + 1) / 4) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Form Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="bg-card border border-border rounded-xl p-6 mb-6"
          >
            {/* Step Header */}
            <div className="flex items-center gap-3 mb-6">
              <div className={`p-2 rounded-lg bg-card border border-border ${steps[currentStep].color}`}>
                {(() => {
                  const Icon = steps[currentStep].icon;
                  return <Icon className="w-5 h-5" />;
                })()}
              </div>
              <div>
                <h3 className={`font-bold ${steps[currentStep].color}`}>{steps[currentStep].title}</h3>
                <p className="text-sm text-muted-foreground">{steps[currentStep].subtitle}</p>
              </div>
            </div>

            {/* Step Content */}
            {currentStep === 0 && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Quanto investe em mídia paga por mês? (R$)</label>
                  <input
                    type="number"
                    value={formData.investimento_midia || ""}
                    onChange={(e) =>
                      handleInputChange("investimento_midia", e.target.value ? Number(e.target.value) : null)
                    }
                    className="w-full bg-background border border-border rounded-lg px-4 py-3 text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="5000"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Some todos os canais: Google, Meta, etc.</p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Quantos leads chegam por mês?</label>
                  <input
                    type="number"
                    value={formData.leads_mes || ""}
                    onChange={(e) => handleInputChange("leads_mes", e.target.value ? Number(e.target.value) : null)}
                    className="w-full bg-background border border-border rounded-lg px-4 py-3 text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="200"
                  />
                </div>

                {cpl > 0 && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-background border border-border rounded-lg p-4"
                  >
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-primary" />
                      <div>
                        <p className="text-sm text-muted-foreground">CPL Atual (Custo por Lead)</p>
                        <p className="text-xl font-bold text-primary">{formatCurrency(cpl)}</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            )}

            {currentStep === 1 && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Tempo médio de primeira resposta ao lead (minutos)
                  </label>
                  <input
                    type="number"
                    value={formData.tempo_resposta || ""}
                    onChange={(e) => {
                      handleInputChange("tempo_resposta", e.target.value ? Number(e.target.value) : null);
                      handleInputChange("tempo_resposta_nao_sei", false);
                    }}
                    disabled={formData.tempo_resposta_nao_sei}
                    className="w-full bg-background border border-border rounded-lg px-4 py-3 text-foreground focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-50"
                    placeholder="30"
                  />
                  <label className="flex items-center gap-2 mt-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.tempo_resposta_nao_sei}
                      onChange={(e) => {
                        handleInputChange("tempo_resposta_nao_sei", e.target.checked);
                        if (e.target.checked) handleInputChange("tempo_resposta", null);
                      }}
                      className="rounded border-border"
                    />
                    <span className="text-sm text-orange-400">NÃO SEI (assume pior cenário: 120 min)</span>
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Quantas tentativas de contato antes de desistir?
                  </label>
                  <input
                    type="number"
                    value={formData.tentativas_contato || ""}
                    onChange={(e) =>
                      handleInputChange("tentativas_contato", e.target.value ? Number(e.target.value) : null)
                    }
                    className="w-full bg-background border border-border rounded-lg px-4 py-3 text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="2"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    80% das vendas acontecem entre o 5º e 12º contato.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">% de leads que viram reunião</label>
                  <div className="relative">
                    <input
                      type="number"
                      value={formData.taxa_reuniao || ""}
                      onChange={(e) => {
                        handleInputChange("taxa_reuniao", e.target.value ? Number(e.target.value) : null);
                        handleInputChange("taxa_reuniao_nao_sei", false);
                      }}
                      disabled={formData.taxa_reuniao_nao_sei}
                      className="w-full bg-background border border-border rounded-lg px-4 py-3 pr-8 text-foreground focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-50"
                      placeholder="30"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground">%</span>
                  </div>
                  <label className="flex items-center gap-2 mt-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.taxa_reuniao_nao_sei}
                      onChange={(e) => {
                        handleInputChange("taxa_reuniao_nao_sei", e.target.checked);
                        if (e.target.checked) handleInputChange("taxa_reuniao", null);
                      }}
                      className="rounded border-border"
                    />
                    <span className="text-sm text-orange-400">NÃO SEI (assume 10%)</span>
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">% de reuniões que viram venda</label>
                  <div className="relative">
                    <input
                      type="number"
                      value={formData.taxa_venda || ""}
                      onChange={(e) => {
                        handleInputChange("taxa_venda", e.target.value ? Number(e.target.value) : null);
                        handleInputChange("taxa_venda_nao_sei", false);
                      }}
                      disabled={formData.taxa_venda_nao_sei}
                      className="w-full bg-background border border-border rounded-lg px-4 py-3 pr-8 text-foreground focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-50"
                      placeholder="30"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground">%</span>
                  </div>
                  <label className="flex items-center gap-2 mt-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.taxa_venda_nao_sei}
                      onChange={(e) => {
                        handleInputChange("taxa_venda_nao_sei", e.target.checked);
                        if (e.target.checked) handleInputChange("taxa_venda", null);
                      }}
                      className="rounded border-border"
                    />
                    <span className="text-sm text-orange-400">NÃO SEI (assume 20%)</span>
                  </label>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Ticket Médio (valor médio do contrato) (R$)</label>
                  <input
                    type="number"
                    value={formData.ticket_medio || ""}
                    onChange={(e) => handleInputChange("ticket_medio", e.target.value ? Number(e.target.value) : null)}
                    className="w-full bg-background border border-border rounded-lg px-4 py-3 text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="5000"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Quantas vezes o cliente compra no ano? (Recorrência)
                  </label>
                  <input
                    type="number"
                    value={formData.recorrencia || ""}
                    onChange={(e) => handleInputChange("recorrencia", e.target.value ? Number(e.target.value) : null)}
                    className="w-full bg-background border border-border rounded-lg px-4 py-3 text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="3"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Se for serviço único = 1. Se for recorrente mensal = 12.
                  </p>
                </div>

                {ltv > 0 && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-background border border-border rounded-lg p-4"
                  >
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-5 h-5 text-emerald-400" />
                      <div>
                        <p className="text-sm text-muted-foreground">LTV Estimado (12 meses)</p>
                        <p className="text-xl font-bold text-emerald-400">{formatCurrency(ltv)}</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium mb-4">Usa CRM ativo para gerenciar os leads?</label>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      onClick={() => handleInputChange("usa_crm", true)}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        formData.usa_crm === true
                          ? "border-emerald-500 bg-emerald-500/10"
                          : "border-border hover:border-emerald-500/50"
                      }`}
                    >
                      <CheckCircle2
                        className={`w-6 h-6 mx-auto mb-2 ${formData.usa_crm === true ? "text-emerald-400" : "text-muted-foreground"}`}
                      />
                      <p className="font-bold text-emerald-400">SIM</p>
                      <p className="text-xs text-muted-foreground">CRM ativo e atualizado</p>
                    </button>
                    <button
                      onClick={() => handleInputChange("usa_crm", false)}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        formData.usa_crm === false
                          ? "border-red-500 bg-red-500/10"
                          : "border-border hover:border-red-500/50"
                      }`}
                    >
                      <XCircle
                        className={`w-6 h-6 mx-auto mb-2 ${formData.usa_crm === false ? "text-red-400" : "text-muted-foreground"}`}
                      />
                      <p className="font-bold text-foreground">NÃO</p>
                      <p className="text-xs text-muted-foreground">Excel, WhatsApp ou nada</p>
                    </button>
                  </div>
                </div>

                {/* Summary */}
                <div className="bg-background border border-border rounded-lg p-4">
                  <h4 className="font-medium mb-3 text-muted-foreground">RESUMO DOS INPUTS:</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Investimento/mês:</span>
                      <span className="font-medium">
                        {formData.investimento_midia ? formatCurrency(formData.investimento_midia) : "-"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Leads/mês:</span>
                      <span className="font-medium">{formData.leads_mes || "-"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Tempo resposta:</span>
                      <span className="font-medium">
                        {formData.tempo_resposta_nao_sei
                          ? "120 min"
                          : formData.tempo_resposta
                            ? `${formData.tempo_resposta} min`
                            : "-"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Follow-ups:</span>
                      <span className="font-medium">
                        {formData.tentativas_contato ? `${formData.tentativas_contato}x` : "-"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Ticket Médio:</span>
                      <span className="font-medium">
                        {formData.ticket_medio ? formatCurrency(formData.ticket_medio) : "-"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation Buttons */}
        <div className="flex gap-4">
          {currentStep > 0 && (
            <Button variant="outline" onClick={handleBack} className="flex-1">
              <ArrowLeft className="w-4 h-4 mr-2" />
              VOLTAR
            </Button>
          )}

          {currentStep < 3 ? (
            <Button onClick={handleNext} disabled={!canProceed()} className="flex-1 bg-primary hover:bg-primary/90">
              PRÓXIMO BLOCO
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={!canProceed() || submitting}
              className="flex-1 bg-primary hover:bg-primary/90"
            >
              {submitting ? (
                <span className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
                  Calculando...
                </span>
              ) : (
                <>
                  <Calculator className="w-4 h-4 mr-2" />
                  CALCULAR PREJUÍZO
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
