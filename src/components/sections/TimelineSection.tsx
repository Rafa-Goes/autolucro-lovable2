import { motion } from "framer-motion";
import { Settings, Wand2, Cable, Rocket } from "lucide-react";

const phases = [
  {
    icon: Settings,
    title: "Diagnóstico & Setup",
    description: "Mapeamos seu processo comercial e configuramos o CRM personalizado para sua realidade.",
    details: ["Análise do funil atual", "Setup do CRM", "Definição de métricas"],
    color: "primary",
  },
  {
    icon: Wand2,
    title: "Engenharia de Iscas",
    description: "Criamos suas calculadoras de pré-orçamento e páginas de captura de alta conversão.",
    details: ["Landing pages", "Estruturas Interativas", "Copywriting persuasivo"],
    color: "accent",
  },
  {
    icon: Cable,
    title: "Conexão de Tráfego",
    description: "Subimos as campanhas no Google e Facebook e conectamos os 'tubos' de dados.",
    details: ["Campanhas Meta Ads", "Google Ads", "Tracking & UTMs"],
    color: "info",
  },
  {
    icon: Rocket,
    title: "Go Live",
    description: "Sua máquina começa a rodar, os leads caem no CRM e as automações começam a trabalhar.",
    details: ["Leads chegando", "Automações ativas", "Otimização contínua"],
    color: "success",
  },
];

const colorClasses = {
  primary: {
    bg: "bg-primary/10",
    border: "border-primary/30",
    text: "text-primary",
    iconBg: "bg-primary/20",
    dot: "bg-primary",
  },
  accent: {
    bg: "bg-accent/10",
    border: "border-accent/30",
    text: "text-accent",
    iconBg: "bg-accent/20",
    dot: "bg-accent",
  },
  info: {
    bg: "bg-info/10",
    border: "border-info/30",
    text: "text-info",
    iconBg: "bg-info/20",
    dot: "bg-info",
  },
  success: {
    bg: "bg-success/10",
    border: "border-success/30",
    text: "text-success",
    iconBg: "bg-success/20",
    dot: "bg-success",
  },
};

export function TimelineSection() {
  return (
    <section className="section-padding bg-background relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
      
      <div className="container-max relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-white text-sm subtitle-text mb-4">
            Implementação Rápida
          </span>
          <h2 className="text-h2 font-bold text-foreground mb-4">
            Trilha de <span className="gradient-text">Implementação</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Em pouco tempo, sua estrutura completa estará funcionando e gerando resultados.
          </p>
        </motion.div>

        {/* Timeline - Desktop */}
        <div className="hidden md:block relative">
          {/* Timeline Line */}
          <div className="absolute top-24 left-0 right-0 h-1 rounded-full" style={{ background: 'linear-gradient(90deg, #762FFE, #5530FF, #3B82F6, #00D084)' }} />
          
          <div className="grid grid-cols-4 gap-6">
            {phases.map((phase, index) => {
              const colors = colorClasses[phase.color as keyof typeof colorClasses];
              return (
                <motion.div
                  key={phase.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.15 }}
                  className="relative group"
                >

                  {/* Card */}
                  <div className={`glass-card p-6 h-full ${colors.border} group-hover:border-opacity-100 transition-all duration-300`}>

                    {/* Icon */}
                    <div className={`w-14 h-14 rounded-2xl ${colors.iconBg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                      <phase.icon className={`w-7 h-7 ${colors.text}`} />
                    </div>

                    {/* Content */}
                    <h3 className="text-lg font-bold text-foreground mb-2">{phase.title}</h3>
                    <p className="text-sm text-muted-foreground mb-4">{phase.description}</p>

                    {/* Details - Always visible */}
                    <div className="space-y-2">
                      {phase.details.map((detail) => (
                        <div key={detail} className="flex items-center gap-2 text-xs text-muted-foreground">
                          <div className={`w-1.5 h-1.5 rounded-full ${colors.dot}`} />
                          {detail}
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Timeline - Mobile */}
        <div className="md:hidden relative">
          {/* Vertical Line */}
          <div className="absolute left-6 top-0 bottom-0 w-1 rounded-full" style={{ background: 'linear-gradient(180deg, #762FFE, #5530FF, #3B82F6, #00D084)' }} />

          <div className="space-y-6">
            {phases.map((phase, index) => {
              const colors = colorClasses[phase.color as keyof typeof colorClasses];
              return (
                <motion.div
                  key={phase.title}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="relative pl-16"
                >
                  {/* Dot */}
                  <div className="absolute left-4 top-6 z-10">
                    <div className={`w-5 h-5 rounded-full ${colors.dot} border-4 border-background shadow-lg`} />
                  </div>

                  {/* Card */}
                  <div className={`glass-card p-5 ${colors.border}`}>

                    <div className="flex items-center gap-3 mb-3">
                      <div className={`w-10 h-10 rounded-xl ${colors.iconBg} flex items-center justify-center`}>
                        <phase.icon className={`w-5 h-5 ${colors.text}`} />
                      </div>
                      <h3 className="text-base font-bold text-foreground">{phase.title}</h3>
                    </div>

                    <p className="text-sm text-muted-foreground mb-3">{phase.description}</p>

                    {/* Details - Always visible */}
                    <div className="space-y-2">
                      {phase.details.map((detail) => (
                        <div key={detail} className="flex items-center gap-2 text-xs text-muted-foreground">
                          <div className={`w-1.5 h-1.5 rounded-full ${colors.dot}`} />
                          {detail}
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}