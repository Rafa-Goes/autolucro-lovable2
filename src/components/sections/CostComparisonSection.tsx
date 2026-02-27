import { motion } from "framer-motion";
import { Check, X, AlertTriangle, Sparkles, TrendingDown, ArrowRight, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const traditionalCosts = [
  { item: "Gestor de Tráfego", value: 3000 },
  { item: "CRM Completo", value: 350 },
  { item: "Agente de IA SDR", value: 500 },
  { item: "Integração Whatsapp", value: 150 },
  { item: "Atendimento Multicanal (Instagram, email, tiktok etc)", value: 250 },
  { item: "Agendamento de Posts", value: 90 },
  { item: "Trackeamento de Dados", value: 1000 },
  { item: "Criação de Site", value: 2500 },
  { item: "Área de membros", value: 350 },
];

const integratedIncludes = [
  { item: "Gestor de Tráfego", value: 3000 },
  { item: "CRM Completo", value: 350 },
  { item: "Agente de IA SDR", value: 500 },
  { item: "Integração Whatsapp", value: 150 },
  { item: "Atendimento Multicanal (Instagram, email, tiktok etc)", value: 250 },
  { item: "Agendamento de Posts", value: 90 },
  { item: "Trackeamento de Dados", value: 1000 },
  { item: "Criação de Site", value: 2500 },
  { item: "Área de membros", value: 350 },
];

export function CostComparisonSection() {
  const totalTraditional = traditionalCosts.reduce((sum, item) => sum + item.value, 0);
  const integratedPrice = 3500;
  const savings = totalTraditional - integratedPrice;
  const savingsPercentage = Math.round((savings / totalTraditional) * 100);
  const annualSavings = savings * 12;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  return (
    <section className="section-padding bg-card/30 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />

      <div className="container-max relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-destructive/10 text-destructive text-sm subtitle-text mb-4">
            <TrendingDown className="w-4 h-4 inline mr-2" />
            Pare de Perder Dinheiro
          </span>
          <h2 className="text-h2 font-bold text-foreground mb-4">
            O Custo da <span className="text-destructive">Fragmentação</span> vs.{" "}
            <span className="gradient-text">Solução Integrada</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Compare os custos de montar sua própria estrutura versus ter tudo integrado em uma única solução.
          </p>
        </motion.div>

        {/* Comparison Cards */}
        <div className="grid lg:grid-cols-2 gap-8 max-w-5xl mx-auto mb-12">
          {/* Traditional Way */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="glass-card p-8 relative overflow-hidden"
          >
            {/* Danger stripe */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-destructive/50 to-destructive" />
            
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-destructive/10 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-destructive" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-foreground">Jeito Tradicional</h3>
                <p className="text-sm text-muted-foreground">Fragmentado e caro</p>
              </div>
            </div>

            <div className="space-y-4 mb-8">
              {traditionalCosts.map((cost, index) => (
                <motion.div
                  key={cost.item}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: 0.2 + index * 0.05 }}
                  className="flex items-center justify-between py-3 border-b border-border/50"
                >
                  <div className="flex items-center gap-3">
                    <X className="w-5 h-5 text-destructive/70" />
                    <span className="text-foreground">{cost.item}</span>
                  </div>
                  <span className="font-medium text-muted-foreground">
                    {formatCurrency(cost.value)}
                  </span>
                </motion.div>
              ))}
            </div>

            <div className="bg-destructive/10 rounded-xl p-4 border border-destructive/20">
              <div className="flex flex-col md:flex-row items-center justify-between gap-2">
                <span className="text-destructive font-semibold text-sm md:text-base">CUSTO MENSAL:</span>
                <span className="text-xl md:text-2xl font-bold text-destructive line-through">
                  {formatCurrency(totalTraditional)}
                </span>
              </div>
            </div>
          </motion.div>

          {/* Integrated Solution */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="glass-card p-8 relative overflow-hidden border-primary/30"
          >
            {/* Success stripe */}
            <div className="absolute top-0 left-0 right-0 h-1" style={{ background: 'linear-gradient(135deg, #762FFE 0%, #5530FF 100%)' }} />

            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-foreground">Solução Integrada</h3>
                <p className="text-sm text-muted-foreground">AutoLucro - Tudo em um</p>
              </div>
            </div>

            <div className="space-y-4 mb-8">
              {integratedIncludes.map((cost, index) => (
                <motion.div
                  key={cost.item}
                  initial={{ opacity: 0, x: 10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: 0.3 + index * 0.05 }}
                  className="flex items-center justify-between py-3 border-b border-border/50"
                >
                  <div className="flex items-center gap-3">
                    <Check className="w-5 h-5 flex-shrink-0" style={{ color: '#00D084' }} />
                    <span className="text-foreground">{cost.item}</span>
                  </div>
                  <span className="font-medium text-muted-foreground line-through">
                    {formatCurrency(cost.value)}
                  </span>
                </motion.div>
              ))}
            </div>

            {/* Price Card - Without savings */}
            <div className="bg-primary/10 rounded-xl p-4 md:p-6 border border-primary/20 mobile-investment-box">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-center gap-2">
                <span className="text-white font-semibold text-sm md:text-base text-center">
                  por apenas uma fração do valor
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Savings & ROI Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="max-w-4xl mx-auto mb-12"
        >
          {/* Title */}
          <p className="text-center text-muted-foreground mb-6">
            Veja quanto você pode escalar seu comercial
          </p>

          {/* Savings Card */}
          <div className="glass-card p-6 md:p-8 border-2" style={{ borderColor: 'rgba(0, 208, 132, 0.3)', background: 'rgba(0, 208, 132, 0.05)' }}>
            <div className="grid md:grid-cols-3 gap-6 md:gap-8 items-center">
              {/* Monthly Savings */}
              <div className="text-center">
                <span className="text-sm font-medium text-muted-foreground block mb-2">ECONOMIZE POR MÊS</span>
                <div className="flex items-center justify-center gap-2">
                  <span className="text-2xl md:text-3xl font-bold" style={{ color: '#00D084' }}>
                    {formatCurrency(savings)}
                  </span>
                  <span className="px-2 py-1 rounded-full text-sm font-bold" style={{ background: 'rgba(0, 208, 132, 0.2)', color: '#00D084' }}>
                    -{savingsPercentage}%
                  </span>
                </div>
              </div>

              {/* Annual Savings */}
              <div className="text-center border-y md:border-y-0 md:border-x border-border/30 py-6 md:py-0">
                <span className="text-sm font-medium text-muted-foreground block mb-2">ECONOMIA ANUAL</span>
                <div className="relative">
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    whileInView={{ scale: 1, opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.6 }}
                  >
                    <span className="text-3xl md:text-4xl font-extrabold" style={{ color: '#00D084' }}>
                      {formatCurrency(annualSavings)}
                    </span>
                  </motion.div>
                  {/* Animated glow effect */}
                  <div className="absolute inset-0 -z-10 blur-xl opacity-30" style={{ background: '#00D084' }} />
                </div>
              </div>

              {/* ROI Potential */}
              <div className="text-center">
                <span className="text-sm font-medium text-muted-foreground block mb-2">POTENCIAL DE ROI</span>
                <div className="flex items-center justify-center gap-2">
                  <TrendingUp className="w-6 h-6" style={{ color: '#00D084' }} />
                  <span className="text-2xl md:text-3xl font-bold" style={{ color: '#00D084' }}>
                    Até 10x
                  </span>
                </div>
                <span className="text-xs text-muted-foreground mt-1 block">de retorno sobre investimento</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* CTA Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="flex justify-center"
        >
          <Button variant="hero" size="lg" className="px-12 font-bold group home-btn" asChild>
            <Link to="/diagnostico-inicial" onClick={() => window.scrollTo(0, 0)}>
              COMEÇAR DIAGNÓSTICO
              <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </Link>
          </Button>
        </motion.div>
      </div>
    </section>
  );
}