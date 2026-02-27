import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, ArrowLeft, Building2, Clock, FolderOpen, Users, RefreshCw, User, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";

const symptoms = [
  {
    icon: "⚠",
    title: "1. VENDAS ARTESANAIS",
    description:
      'Você ou seus sócios ainda precisam "colocar a mão" para fechar contratos. Tudo depende do "talento" e não do processo.',
  },
  {
    icon: "↘",
    title: "2. O BURACO NEGRO DOS LEADS",
    description:
      "Você investe em tráfego, o lead chega, demora para ser atendido e esfria. Você paga caro para ser ignorado no WhatsApp.",
  },
  {
    icon: "🔍",
    title: "3. GESTÃO NO ESCURO",
    description:
      "Quantas propostas estão na rua hoje? Qual a previsão de fechamento para sexta-feira? Se você não sabe responder em 5 segundos, você está cego.",
  },
];

interface StepData {
  icon: React.ElementType;
  title: string;
  question: string;
  options: { label: string; sublabel?: string; value: number }[];
  gridCols?: number;
}

// Scoring maps for each question
const faturamentoScoreMap: Record<string, number> = {
  "Até R$ 30.000": 30000,
  "R$ 30.000 - R$ 50.000": 40000,
  "R$ 50.000 - R$ 100.000": 75000,
  "R$ 100.000 - R$ 200.000": 150000,
  "R$ 200.000 - R$ 500.000": 350000,
  "Acima de R$ 500.000": 500000,
};

const velocidadeScoreMap: Record<string, number> = {
  "Imediatamente": 100,
  "Em até 30 minutos": 80,
  "Algumas horas depois": 40,
  "Só no dia seguinte": 10,
};

const organizacaoScoreMap: Record<string, number> = {
  "CRM organizado com etapas": 100,
  "Planilha de Excel": 60,
  "No WhatsApp do vendedor": 30,
  "Agenda/Não ficam salvos": 10,
};

const persistenciaScoreMap: Record<string, number> = {
  "5 a 7 tentativas (cadência)": 100,
  "1 ou 2 vezes": 50,
  "Nenhuma vez": 10,
};

const reativacaoScoreMap: Record<string, number> = {
  "Sim, rotineiramente": 100,
  "Às vezes / Raramente": 50,
  "Nunca, só clientes novos": 10,
};

const steps: StepData[] = [
  {
    icon: Building2,
    title: "Sobre a Empresa",
    question: "Qual é a sua média de Faturamento Mensal hoje?",
    options: [
      { label: "Até R$ 30.000", value: 30000 },
      { label: "R$ 30.000 - R$ 50.000", value: 40000 },
      { label: "R$ 50.000 - R$ 100.000", value: 75000 },
      { label: "R$ 100.000 - R$ 200.000", value: 150000 },
      { label: "R$ 200.000 - R$ 500.000", value: 350000 },
      { label: "Acima de R$ 500.000", value: 500000 },
    ],
    gridCols: 2,
  },
  {
    icon: Clock,
    title: "Velocidade",
    question: "Quando um lead chama no WhatsApp ou preenche um formulário, em quanto tempo sua equipe responde?",
    options: [
      { label: "Imediatamente", sublabel: "IA responde na hora", value: 100 },
      { label: "Em até 30 minutos", sublabel: "Equipe responde rápido", value: 80 },
      { label: "Algumas horas depois", sublabel: "Demora um pouco mas responde", value: 40 },
      { label: "Só no dia seguinte", sublabel: "Quando dá tempo", value: 10 },
    ],
  },
  {
    icon: FolderOpen,
    title: "Organização",
    question: "Onde ficam salvos os dados das pessoas que pediram orçamento nos últimos 6 meses?",
    options: [
      { label: "CRM organizado com etapas", sublabel: "Tudo centralizado com processo", value: 100 },
      { label: "Planilha de Excel", sublabel: "Controle manual mas organizado", value: 60 },
      { label: "No WhatsApp do vendedor", sublabel: "Histórico de conversas", value: 30 },
      { label: "Agenda/Não ficam salvos", sublabel: "Memória ou papel", value: 10 },
    ],
  },
  {
    icon: Users,
    title: "Persistência",
    question: "Se o cliente visualiza o orçamento e não responde, quantas vezes vocês tentam contato novamente?",
    options: [
      { label: "5 a 7 tentativas (cadência)", sublabel: "Processo estruturado de follow-up", value: 100 },
      { label: "1 ou 2 vezes", sublabel: "Mandamos mensagem básica", value: 50 },
      { label: "Nenhuma vez", sublabel: "Esperamos o cliente voltar", value: 10 },
    ],
  },
  {
    icon: RefreshCw,
    title: "Reativação",
    question:
      "Você faz campanhas para ofertar novos serviços para quem já é cliente ou para quem não fechou há 3 meses?",
    options: [
      { label: "Sim, rotineiramente", sublabel: "Campanhas frequentes para base", value: 100 },
      { label: "Às vezes / Raramente", sublabel: "Quando lembramos", value: 50 },
      { label: "Nunca, só clientes novos", sublabel: "Foco total em aquisição", value: 10 },
    ],
  },
  {
    icon: User,
    title: "Seus Dados",
    question: "Preencha seus dados para ver o diagnóstico personalizado:",
    options: [],
  },
];

// Export score maps for use in results page
export { faturamentoScoreMap, velocidadeScoreMap, organizacaoScoreMap, persistenciaScoreMap, reativacaoScoreMap };

const formatPhone = (value: string) => {
  const numbers = value.replace(/\D/g, "");
  if (numbers.length <= 2) return `(${numbers}`;
  if (numbers.length <= 3) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
  if (numbers.length <= 7) return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 3)} ${numbers.slice(3)}`;
  return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 3)} ${numbers.slice(3, 7)}-${numbers.slice(7, 11)}`;
};

// Generate unique submission ID (8 characters)
const generateSubmissionId = () => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "";
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// Generate 5-digit verification code
const generateVerificationCode = () => {
  return Math.floor(10000 + Math.random() * 90000).toString();
};

interface FormData {
  faturamento: string;
  velocidade: string;
  organizacao: string;
  persistencia: string;
  reativacao: string;
  nome_completo: string;
  email: string;
  celular: string;
}

const formatarDadosFormulario = (formData: FormData, submissionId: string, verificationCode: string) => {
  const now = new Date();

  return {
    diagnostico: "um",
    submission_id: submissionId,
    verification_code: verificationCode,
    nome_completo: formData.nome_completo,
    email: formData.email,
    celular: formData.celular,
    faturamento_mensal: formData.faturamento,
    organizacao_crm: formData.organizacao,
    velocidade_implementacao_desejada: formData.velocidade,
    frequencia_reativacao_clientes: formData.reativacao,
    experiencia_objecao_persistencia: formData.persistencia,
    data_preenchimento: now.toISOString(),
    timestamp_unix: Math.floor(now.getTime() / 1000),
    origem: "formulario_diagnostico",
    versao: "1.0",
  };
};

const STORAGE_KEY = "diagnostico_progress";

interface SavedProgress {
  currentStep: number;
  answers: Record<number, string>;
  contactInfo: {
    nome_completo: string;
    email: string;
    celular: string;
  };
  showVerification: boolean;
  submissionId: string;
  verificationCode: string;
  timestamp: number;
}

export default function DiagnosticoInicial() {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [contactInfo, setContactInfo] = useState({
    nome_completo: "",
    email: "",
    celular: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [showVerification, setShowVerification] = useState(false);
  const [submissionId, setSubmissionId] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [enteredCode, setEnteredCode] = useState("");
  const [isResending, setIsResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const totalSteps = steps.length;
  const progress = showVerification ? 100 : ((currentStep + 1) / totalSteps) * 100;

  // Load saved progress on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data: SavedProgress = JSON.parse(saved);
        // Only restore if saved within last 24 hours
        const isValid = Date.now() - data.timestamp < 24 * 60 * 60 * 1000;
        if (isValid) {
          setCurrentStep(data.currentStep);
          setAnswers(data.answers);
          setContactInfo(data.contactInfo);
          setShowVerification(data.showVerification);
          setSubmissionId(data.submissionId);
          setVerificationCode(data.verificationCode);
        } else {
          localStorage.removeItem(STORAGE_KEY);
        }
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
    setIsLoaded(true);
  }, []);

  // Save progress whenever state changes
  useEffect(() => {
    if (!isLoaded) return;
    
    const progressData: SavedProgress = {
      currentStep,
      answers,
      contactInfo,
      showVerification,
      submissionId,
      verificationCode,
      timestamp: Date.now(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progressData));
  }, [currentStep, answers, contactInfo, showVerification, submissionId, verificationCode, isLoaded]);

  // Clear progress after successful verification
  const clearSavedProgress = () => {
    localStorage.removeItem(STORAGE_KEY);
  };

  // Cooldown timer for resend code
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const handleOptionSelect = (option: string) => {
    setAnswers((prev) => ({ ...prev, [currentStep]: option }));
  };

  const handleNext = () => {
    if (currentStep < totalSteps - 1) {
      if (currentStep < 5 && !answers[currentStep]) {
        toast({
          title: "Selecione uma opção",
          description: "Por favor, escolha uma das opções para continuar.",
          variant: "destructive",
        });
        return;
      }
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhone(e.target.value);
    if (formatted.length <= 16) {
      setContactInfo((prev) => ({ ...prev, celular: formatted }));
    }
  };

  const handleSubmit = async () => {
    // Validate required fields
    if (!contactInfo.nome_completo || !contactInfo.email || !contactInfo.celular) {
      toast({
        title: "Campos obrigatórios",
        description: "Por favor, preencha todos os campos.",
        variant: "destructive",
      });
      return;
    }

    // Validate name length (matches server constraint: 2-200 chars)
    if (contactInfo.nome_completo.trim().length < 2 || contactInfo.nome_completo.trim().length > 200) {
      toast({
        title: "Nome inválido",
        description: "O nome deve ter entre 2 e 200 caracteres.",
        variant: "destructive",
      });
      return;
    }

    // Email validation (matches server constraint)
    const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
    if (!emailRegex.test(contactInfo.email)) {
      toast({
        title: "E-mail inválido",
        description: "Por favor, insira um e-mail válido.",
        variant: "destructive",
      });
      return;
    }

    // Phone validation (matches server constraint: (00) 0 0000-0000)
    const phoneRegex = /^\([0-9]{2}\) [0-9] [0-9]{4}-[0-9]{4}$/;
    if (!phoneRegex.test(contactInfo.celular)) {
      toast({
        title: "Telefone inválido",
        description: "Use o formato: (00) 0 0000-0000",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    // Generate unique IDs
    const newSubmissionId = generateSubmissionId();
    const newVerificationCode = generateVerificationCode();
    setSubmissionId(newSubmissionId);
    setVerificationCode(newVerificationCode);

    const formData: FormData = {
      faturamento: answers[0] || "",
      velocidade: answers[1] || "",
      organizacao: answers[2] || "",
      persistencia: answers[3] || "",
      reativacao: answers[4] || "",
      nome_completo: contactInfo.nome_completo.trim(),
      email: contactInfo.email.trim().toLowerCase(),
      celular: contactInfo.celular,
    };

    try {
      // Calculate scores for each answer
      const faturamentoValor = faturamentoScoreMap[answers[0]] || 0;
      const velocidadeScore = velocidadeScoreMap[answers[1]] || 0;
      const organizacaoScore = organizacaoScoreMap[answers[2]] || 0;
      const persistenciaScore = persistenciaScoreMap[answers[3]] || 0;
      const reativacaoScore = reativacaoScoreMap[answers[4]] || 0;

      // Save to database with submission_id, verification_code and scores
      const { error: dbError } = await supabase.from("diagnostico_submissions").insert([
        {
          ...formData,
          submission_id: newSubmissionId,
          verification_code: newVerificationCode,
          verified: false,
          faturamento_valor: faturamentoValor,
          velocidade_score: velocidadeScore,
          organizacao_score: organizacaoScore,
          persistencia_score: persistenciaScore,
          reativacao_score: reativacaoScore,
        },
      ]);

      if (dbError) {
        // Handle specific constraint violations with user-friendly messages
        if (dbError.code === "23514") {
          toast({
            title: "Dados inválidos",
            description: "Verifique se todos os campos estão preenchidos corretamente.",
            variant: "destructive",
          });
        } else if (dbError.code === "P0001" && dbError.message?.includes("Rate limit")) {
          toast({
            title: "Muitas tentativas",
            description: "Aguarde alguns minutos antes de tentar novamente.",
            variant: "destructive",
          });
        } else {
          console.error("Database error:", dbError);
          toast({
            title: "Erro ao enviar",
            description: "Tente novamente em alguns instantes.",
            variant: "destructive",
          });
        }
        setIsSubmitting(false);
        return;
      }

      // Format data for webhook with submission_id and verification_code
      const webhookData = formatarDadosFormulario(formData, newSubmissionId, newVerificationCode);

      // Send to webhook (fire and forget, errors are silent in production)
      try {
        await fetch("https://nwh.autolucro.com.br/webhook/52194858-f958-4ec3-a346-5856140036ba", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          mode: "no-cors",
          body: JSON.stringify({ data: webhookData }),
        });
      } catch {
        // Silent fail - webhook errors don't block user flow
      }

      toast({
        title: "📱 Código enviado para seu WhatsApp!",
        description: `Enviamos um código de 5 dígitos para o número ${contactInfo.celular}. Verifique suas mensagens.`,
        duration: 8000,
      });

      // Show verification step
      setShowVerification(true);
    } catch {
      toast({
        title: "Erro",
        description: "Ocorreu um erro ao enviar. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendCode = async () => {
    if (resendCooldown > 0) return;

    setIsResending(true);
    const now = new Date();

    try {
      // Send webhook with reenvio_codigo flag - structured JSON
      const webhookData = {
        tipo: "reenvio_codigo",
        diagnostico: "um",
        submission_id: submissionId,
        verification_code: verificationCode,
        nome_completo: contactInfo.nome_completo,
        email: contactInfo.email,
        celular: contactInfo.celular,
        data_reenvio: now.toISOString(),
        timestamp_unix: Math.floor(now.getTime() / 1000),
        origem: "formulario_diagnostico",
        versao: "1.0",
      };

      await fetch("https://nwh.autolucro.com.br/webhook/52194858-f958-4ec3-a346-5856140036ba", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        mode: "no-cors",
        body: JSON.stringify({ data: webhookData }),
      });

      toast({
        title: "Código reenviado!",
        description: "Verifique seu celular novamente.",
      });

      // Start 2-minute cooldown (120 seconds)
      setResendCooldown(120);
    } catch {
      toast({
        title: "Erro ao reenviar",
        description: "Tente novamente em alguns instantes.",
        variant: "destructive",
      });
    } finally {
      setIsResending(false);
    }
  };

  const handleVerifyCode = async () => {
    if (enteredCode.length !== 5) {
      toast({
        title: "Código incompleto",
        description: "Digite o código de 5 dígitos.",
        variant: "destructive",
      });
      return;
    }

    setIsVerifying(true);

    // Verify code via secure edge function (server-side validation)
    try {
      const { data, error } = await supabase.functions.invoke("verify-submission", {
        body: { submission_id: submissionId, verification_code: enteredCode },
      });

      if (error || !data?.success) {
        toast({
          title: "Código inválido",
          description: "O código informado não está correto. Tente novamente.",
          variant: "destructive",
        });
        setIsVerifying(false);
        return;
      }

      toast({
        title: "Código verificado!",
        description: "Carregando seu resultado...",
      });

      // Clear saved progress after successful verification
      clearSavedProgress();

      // Redirect to results page with submission_id in URL
      setTimeout(() => {
        navigate(`/diagnostico-resultado/${submissionId}`);
        window.scrollTo(0, 0);
      }, 1000);
    } catch {
      toast({
        title: "Erro ao verificar",
        description: "Ocorreu um erro. Tente novamente.",
        variant: "destructive",
      });
      setIsVerifying(false);
    }
  };

  const currentStepData = steps[currentStep];
  const isLastStep = currentStep === totalSteps - 1;
  const isContactStep = currentStep === 5;

  // Show loading while restoring progress
  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground text-sm">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="text-center pt-12 pb-12 md:pb-16 px-4">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6"
        >
          <span className="text-lg">⚡</span>
          <span className="text-sm font-semibold text-white">DETECTOR DE DINHEIRO PERDIDO</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-[1.6rem] md:text-5xl font-extrabold text-foreground mb-4 md:leading-[1.3]"
        >
          DESCUBRA ONDE VOCÊ
          <br />
          <span className="gradient-text">ESTÁ ERRANDO</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-muted-foreground max-w-2xl mx-auto"
        >
          A maioria das empresas não quebra por falta de vendas, quebra por{" "}
          <strong className="text-foreground">falta de lucro</strong> e ineficiência operacional.
        </motion.p>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 pb-16">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 flex-col-reverse lg:flex-row">
          {/* Form - First on mobile */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="w-full max-w-full overflow-hidden order-1 lg:order-2"
          >
            {/* Form Header */}
            <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
              <span className="text-muted-foreground text-sm md:text-base">Diagnóstico Comercial</span>
              <span className="text-primary font-semibold text-sm md:text-base">
                {showVerification ? "Verificação" : `Etapa ${currentStep + 1}/${totalSteps}`}
              </span>
            </div>

            {/* Progress Bar */}
            <div className="h-1 bg-muted rounded-full mb-6 overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ background: "linear-gradient(135deg, #762FFE 0%, #5530FF 100%)" }}
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>

            {/* Form Card */}
            <div className="glass-card p-4 sm:p-6 md:p-8 w-full">
              <AnimatePresence mode="wait">
                {showVerification ? (
                  <motion.div
                    key="verification"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                    className="w-full"
                  >
                    {/* Verification Step */}
                    <div className="flex flex-col items-center gap-3 mb-6">
                      <div className="w-12 h-12 rounded-xl bg-success/20 flex items-center justify-center flex-shrink-0">
                        <ShieldCheck className="w-6 h-6 text-success" />
                      </div>
                      <h3 className="text-lg font-bold text-foreground">Verificação via WhatsApp</h3>
                    </div>

                    <div className="bg-success/10 border border-success/20 rounded-lg p-4 mb-6 text-center">
                      <p className="text-success font-medium text-sm mb-1">📱 Código enviado com sucesso!</p>
                      <p className="text-muted-foreground text-xs">
                        Verifique seu WhatsApp no número abaixo
                      </p>
                    </div>

                    <p className="text-foreground mb-2 text-center">
                      Digite o código de 5 dígitos:
                    </p>
                    <p className="text-sm text-primary font-semibold mb-6 text-center">{contactInfo.celular}</p>

                    <div className="flex justify-center mb-8">
                      <InputOTP maxLength={5} value={enteredCode} onChange={setEnteredCode}>
                        <InputOTPGroup>
                          <InputOTPSlot index={0} />
                          <InputOTPSlot index={1} />
                          <InputOTPSlot index={2} />
                          <InputOTPSlot index={3} />
                          <InputOTPSlot index={4} />
                        </InputOTPGroup>
                      </InputOTP>
                    </div>

                    <Button
                      variant="hero"
                      onClick={handleVerifyCode}
                      disabled={isVerifying || enteredCode.length !== 5}
                      className="w-full"
                    >
                      {isVerifying ? "VERIFICANDO..." : "VERIFICAR CÓDIGO"}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>

                    <div className="text-center mt-4">
                      <p className="text-xs text-muted-foreground mb-2">Não recebeu o código?</p>
                      <button
                        type="button"
                        onClick={handleResendCode}
                        disabled={isResending || resendCooldown > 0}
                        className="text-sm text-primary hover:text-primary/80 underline underline-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isResending
                          ? "Reenviando..."
                          : resendCooldown > 0
                            ? `Reenviar em ${Math.floor(resendCooldown / 60)}:${(resendCooldown % 60).toString().padStart(2, "0")}`
                            : "Reenviar código"}
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key={currentStep}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                    className="w-full"
                  >
                    {/* Step Icon & Title */}
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <currentStepData.icon className="w-5 h-5 text-primary" />
                      </div>
                      <h3 className="text-lg font-bold text-foreground">{currentStepData.title}</h3>
                    </div>

                    {/* Question */}
                    <p className="text-foreground mb-6">{currentStepData.question}</p>

                    {/* Options or Contact Form */}
                    {isContactStep ? (
                      <div className="space-y-4 w-full">
                        <div className="w-full">
                          <Input
                            placeholder="Nome Completo"
                            value={contactInfo.nome_completo}
                            onChange={(e) => setContactInfo((prev) => ({ ...prev, nome_completo: e.target.value }))}
                            className="bg-background/50 border-border/50 h-12 w-full"
                          />
                        </div>
                        <div className="w-full">
                          <Input
                            type="email"
                            placeholder="E-mail"
                            value={contactInfo.email}
                            onChange={(e) => setContactInfo((prev) => ({ ...prev, email: e.target.value }))}
                            className="bg-background/50 border-border/50 h-12 w-full"
                          />
                        </div>
                        <div className="w-full">
                          <Input
                            type="tel"
                            placeholder="(00) 0 0000-0000"
                            value={contactInfo.celular}
                            onChange={handlePhoneChange}
                            className="bg-background/50 border-border/50 h-12 w-full"
                          />
                        </div>
                      </div>
                    ) : (
                      <div
                        className={`grid gap-3 w-full ${currentStepData.gridCols === 2 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"}`}
                      >
                        {currentStepData.options.map((option, index) => (
                          <button
                            key={index}
                            onClick={() => handleOptionSelect(option.label)}
                            className={`p-4 rounded-xl text-left transition-all duration-200 border w-full ${
                              answers[currentStep] === option.label
                                ? "border-primary bg-primary/10"
                                : "border-border/50 bg-background/30 hover:border-primary/50 hover:bg-primary/5"
                            }`}
                          >
                            <span className="font-medium text-foreground block">{option.label}</span>
                            {option.sublabel && (
                              <span className="text-sm text-muted-foreground">{option.sublabel}</span>
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Navigation Buttons */}
              {!showVerification && (
                <div className="flex gap-3 mt-8">
                  {currentStep > 0 && !isLastStep && (
                    <Button variant="outline" onClick={handleBack} className="flex-1">
                      <ArrowLeft className="w-4 h-4 mr-2" />
                      VOLTAR
                    </Button>
                  )}

                  {isLastStep ? (
                    <Button variant="hero" onClick={handleSubmit} disabled={isSubmitting} className="flex-1">
                      {isSubmitting ? "ENVIANDO..." : "VER MEU DIAGNÓSTICO"}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  ) : (
                    <Button variant="hero" onClick={handleNext} className="flex-1">
                      PRÓXIMO
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  )}
                </div>
              )}
            </div>
          </motion.div>

          {/* Symptoms - Second on mobile */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="order-2 lg:order-1"
          >
            <h2 className="text-xl font-bold text-foreground mb-6 text-center md:text-left">SINTOMAS COMUNS:</h2>
            <div className="space-y-6">
              {symptoms.map((symptom, index) => (
                <div key={index} className="p-5 rounded-xl border-l-4 border-primary/50 bg-card/50">
                  <h3 className="font-bold text-primary mb-2">{symptom.title}</h3>
                  <p className="text-sm text-muted-foreground">{symptom.description}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
