import { motion } from "framer-motion";
import logoRafael2 from "@/assets/logo-rafael2.svg";

export function Footer() {
  return (
    <footer className="py-8 px-4 bg-card/30 border-t border-border/50">
      <div className="container-max">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center gap-4 md:flex-row md:justify-between"
        >
          {/* Logo */}
          <div className="flex items-center justify-center">
            <img src={logoRafael2} alt="Rafael Goes" className="h-12" />
          </div>

          {/* Copyright */}
          <p className="text-sm text-muted-foreground text-center">
            © {new Date().getFullYear()} AutoLucro. Todos os direitos reservados.
          </p>

          {/* Links */}
          <div className="flex items-center justify-center">
            <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Privacidade
            </a>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}
