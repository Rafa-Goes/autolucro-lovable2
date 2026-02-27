import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Shield, Zap, Users, AlertTriangle, Calendar } from "lucide-react";
import { Link } from "react-router-dom";

const benefits = [
  {
    icon: Shield,
    title: "Segurança",
    description: "Processo testado e com risco zero"
  },
  {
    icon: Zap,
    title: "Velocidade",
    description: "Implementação rápida da sua estrutura"
  },
  {
    icon: Users,
    title: "Expertise",
    description: "Especialistas em high-ticket"
  }
];

export function FinalCTASection() {
  return (
    <section className="section-padding bg-background relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[600px] bg-glow opacity-40" />
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_center,rgba(118,47,254,0.1),transparent_70%)]" />
      
      <div className="container-max relative z-10">
        {/* Glassmorphism Container */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="max-w-4xl mx-auto px-4 py-8 md:px-16 md:py-20 rounded-2xl"
          style={{
            background: 'rgba(118, 47, 254, 0.08)',
            backdropFilter: 'blur(15px)',
            WebkitBackdropFilter: 'blur(15px)',
            border: '1px solid rgba(118, 47, 254, 0.3)',
            boxShadow: '0 8px 32px rgba(118, 47, 254, 0.15)'
          }}
        >
          <div className="text-center">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="mb-6"
            >
              <span className="text-xs font-bold tracking-widest" style={{ color: '#762FFE' }}>
                Vagas Limitadas
              </span>
            </motion.div>

            {/* Main Heading */}
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-foreground mb-6 leading-tight"
            >
              ESTAMOS SELECIONANDO{" "}
              <span className="gradient-text">NOVOS CLIENTES</span>
            </motion.h2>

            {/* Subtitle */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg text-muted-foreground mb-6 max-w-3xl mx-auto space-y-4"
            >
              <p>
                Faça seu diagnóstico inicial e veja onde você está perdendo dinheiro.
              </p>
            </motion.div>

            {/* CTA Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mb-6"
            >
              <Button variant="hero" size="xl" className="group text-base md:text-lg px-6 md:px-12 py-4 md:py-6 h-auto animate-glow-pulse mobile-cta-btn home-btn" asChild>
                <Link to="/diagnostico-inicial" onClick={() => window.scrollTo(0, 0)}>
                  <span className="flex items-center justify-center flex-wrap gap-2">
                    Começar Diagnóstico
                    <ArrowRight className="w-5 h-5 md:w-6 md:h-6 group-hover:translate-x-1 transition-transform flex-shrink-0" />
                  </span>
                </Link>
              </Button>
            </motion.div>

            {/* Warning */}
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="flex items-center justify-center gap-2 text-muted-foreground mb-12"
            >
              <AlertTriangle className="w-4 h-4 text-warning" />
              <span className="text-sm">Você fará com um especialista, não com um robô.</span>
            </motion.div>

            {/* Benefits */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.5 }}
              className="grid md:grid-cols-3 gap-2 md:gap-6 pt-4 md:pt-8 border-t border-border/50"
            >
              {benefits.map((benefit, index) => (
                <motion.div
                  key={benefit.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.6 + index * 0.1 }}
                  className="flex flex-col items-center text-center p-3 md:p-6"
                >
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                    <benefit.icon className="w-7 h-7 text-primary" />
                  </div>
                  <h3 className="text-lg font-bold text-foreground mb-1">{benefit.title}</h3>
                  <p className="text-sm text-muted-foreground">{benefit.description}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Bottom gradient */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
    </section>
  );
}