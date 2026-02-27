import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Zap, Target, TrendingUp, ArrowRight, Check } from "lucide-react";
import { Link } from "react-router-dom";

const pillars = [
  {
    icon: Zap,
    titleMain: "A MATÉRIA-PRIMA",
    titleSub: "(LEADS)",
    description: "Não dependemos de sorte. Nossa equipe gera o combustível da sua operação através de campanhas de alta performance no Meta Ads e Google Ads."
  },
  {
    icon: Target,
    titleMain: "A QUALIFICAÇÃO",
    titleSub: "(ISCAS)",
    description: "Implementamos Diagnósticos Interativos que filtram o curioso. Entregamos para o seu time apenas quem já levantou a mão."
  },
  {
    icon: TrendingUp,
    titleMain: "MÁQUINA DE VENDAS",
    titleSub: "(SOFTWARE AUTOLUCRO)",
    description: "Você terá acesso exclusivo ao nosso software proprietário. Um CRM Kanban onde você visualiza toda a sua oportunidade de receita em tempo real."
  }
];

const heroFeatures = [
  "Implementação rápida",
  "Infraestrutura Completa",
  "Foco em ROI"
];

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-hero-gradient px-4 md:px-0">
      {/* Gradient Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-accent/20 rounded-full blur-3xl animate-float" style={{ animationDelay: "-3s" }} />
      
      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(118,47,254,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(118,47,254,0.03)_1px,transparent_1px)] bg-[size:64px_64px]" />

      <div className="container-max relative z-10 py-12 md:py-20">
        <div className="text-center max-w-5xl mx-auto">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary mb-8"
          >
            <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
            <span className="text-sm subtitle-text">Aceleradora de Vendas High-Ticket</span>
          </motion.div>

          {/* Main Title - New 2-line layout */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mb-6 px-2 md:px-0"
          >
            <h1 className="flex flex-col items-center gap-2">
              <span className="text-[18px] md:text-[32px] font-medium text-white leading-tight text-center">
                VOCÊ NÃO PRECISA DE MAIS LEADS
              </span>
              <span 
                className="text-[37px] md:text-[65px] font-extrabold leading-tight text-center"
                style={{
                  background: 'linear-gradient(135deg, #762FFE 0%, #5530FF 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text'
                }}
              >
                VOCÊ PRECISA PARAR DE JOGAR DINHEIRO FORA.
              </span>
            </h1>
          </motion.div>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-[1rem] md:text-lg max-w-3xl mx-auto mb-10 leading-6 md:leading-7 px-2 md:px-0"
            style={{ color: '#E0E0E0' }}
          >
            Transformamos a sua operação de vendas manual e "artesanal" em uma{" "}
            <strong className="font-bold text-white">Máquina de Crescimento Previsível</strong>. 
            Nós implementamos a infraestrutura, trazemos a matéria prima e entregamos o controle.
          </motion.p>

          {/* CTA Button - Single */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex justify-center"
          >
            <Button variant="hero" size="xl" className="group px-12 py-4 font-bold home-btn" asChild>
              <Link to="/diagnostico-inicial" onClick={() => window.scrollTo(0, 0)}>
                FAZER DIAGNÓSTICO GRATUITO
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
          </motion.div>

          {/* Hero Features */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35 }}
            className="flex flex-wrap justify-center gap-6 mt-8 mb-16"
          >
            {heroFeatures.map((feature, index) => (
              <div key={index} className="flex items-center gap-2">
                <Check className="w-5 h-5 text-primary" />
                <span className="text-sm font-medium" style={{ color: '#E0E0E0' }}>{feature}</span>
              </div>
            ))}
          </motion.div>

          {/* Three Pillars */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="grid md:grid-cols-3 gap-4 md:gap-6 px-[10px] md:px-0"
          >
            {pillars.map((pillar, index) => (
              <motion.div
                key={pillar.titleMain}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.5 + index * 0.1 }}
                className="glass-card p-4 md:p-6 hover:border-primary/30 transition-all duration-300 group text-center"
              >
                <div className="flex justify-center mb-4 md:mb-6">
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <pillar.icon className="w-5 h-5 md:w-6 md:h-6 text-primary" />
                  </div>
                </div>
                <div className="mb-4 md:mb-6">
                  <h3 className="text-lg md:text-2xl font-extrabold text-white mb-1 leading-tight">{pillar.titleMain}</h3>
                  <span 
                    className="text-xs md:text-sm font-semibold"
                    style={{
                      background: 'linear-gradient(135deg, #762FFE 0%, #5530FF 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text'
                    }}
                  >
                    {pillar.titleSub}
                  </span>
                </div>
                <p className="text-[0.85rem] md:text-sm text-muted-foreground px-1">{pillar.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Bottom Gradient Fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
}