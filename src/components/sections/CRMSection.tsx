import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { Plus, MoreVertical, Calendar, DollarSign, Search, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import confetti from "canvas-confetti";

interface Lead {
  id: string;
  name: string;
  company: string;
  value: number;
  date: string;
  avatar: string;
}

interface Column {
  id: string;
  title: string;
  color: string;
  bgColor: string;
  leads: Lead[];
}

const initialColumns: Column[] = [
  {
    id: "new",
    title: "Novos Leads",
    color: "bg-info",
    bgColor: "bg-info/10",
    leads: [
      { id: "1", name: "Carlos Silva", company: "Tech Solutions", value: 25000, date: "12/01", avatar: "CS" },
      { id: "2", name: "Ana Martins", company: "Growth Labs", value: 18500, date: "11/01", avatar: "AM" },
      { id: "3", name: "Roberto Lima", company: "Digital Pro", value: 32000, date: "10/01", avatar: "RL" },
    ]
  },
  {
    id: "qualified",
    title: "Qualificados",
    color: "bg-primary",
    bgColor: "bg-primary/10",
    leads: [
      { id: "4", name: "Fernanda Costa", company: "Scale Up", value: 45000, date: "08/01", avatar: "FC" },
      { id: "5", name: "Pedro Santos", company: "Startup X", value: 28000, date: "07/01", avatar: "PS" },
    ]
  },
  {
    id: "negotiation",
    title: "Em Negociação",
    color: "bg-warning",
    bgColor: "bg-warning/10",
    leads: [
      { id: "6", name: "Juliana Alves", company: "Inova Corp", value: 65000, date: "05/01", avatar: "JA" },
      { id: "7", name: "Marcos Oliveira", company: "Fast Track", value: 38000, date: "04/01", avatar: "MO" },
    ]
  },
  {
    id: "won",
    title: "Venda Realizada",
    color: "bg-success",
    bgColor: "bg-success/10",
    leads: [
      { id: "8", name: "Lucia Ferreira", company: "Premium Co", value: 55000, date: "02/01", avatar: "LF" },
    ]
  }
];

export function CRMSection() {
  const [columns, setColumns] = useState<Column[]>(initialColumns);
  const [searchTerm, setSearchTerm] = useState("");

  const handleDragEnd = (result: DropResult) => {
    const { source, destination } = result;

    if (!destination) return;

    if (source.droppableId === destination.droppableId && source.index === destination.index) {
      return;
    }

    const sourceColIndex = columns.findIndex(col => col.id === source.droppableId);
    const destColIndex = columns.findIndex(col => col.id === destination.droppableId);

    const sourceCol = columns[sourceColIndex];
    const destCol = columns[destColIndex];

    const sourceLeads = [...sourceCol.leads];
    const destLeads = source.droppableId === destination.droppableId ? sourceLeads : [...destCol.leads];

    const [movedLead] = sourceLeads.splice(source.index, 1);

    if (source.droppableId === destination.droppableId) {
      sourceLeads.splice(destination.index, 0, movedLead);
    } else {
      destLeads.splice(destination.index, 0, movedLead);
    }

    const newColumns = [...columns];
    newColumns[sourceColIndex] = { ...sourceCol, leads: sourceLeads };
    
    if (source.droppableId !== destination.droppableId) {
      newColumns[destColIndex] = { ...destCol, leads: destLeads };
      
      // Confetti when moving to "won"
      if (destination.droppableId === "won") {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#762FFE', '#5530FF', '#00D084']
        });
      }
    }

    setColumns(newColumns);
  };

  const getTotalValue = (leads: Lead[]) => {
    return leads.reduce((sum, lead) => sum + lead.value, 0);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  return (
    <section className="section-padding bg-background relative overflow-hidden px-4 md:px-8">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-glow opacity-30" />
      
      <div className="container-max relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-white text-sm subtitle-text mb-4">
            CRM Integrado
          </span>
          <h2 className="text-h2 font-bold text-foreground mb-4">
            Pipeline em <span className="gradient-text">Tempo Real</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Visualize e gerencie todos os seus leads em um único lugar. 
            Arraste os cards entre as colunas para atualizar o status.
          </p>
        </motion.div>

        {/* Search and Filter Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="flex flex-col sm:flex-row gap-4 mb-8"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Buscar leads..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-card border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <Button variant="outline" className="gap-2">
            <Filter className="w-4 h-4" />
            Filtrar
          </Button>
        </motion.div>

        {/* Kanban Board */}
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="flex gap-4 overflow-x-auto pb-4 md:overflow-x-visible md:grid md:grid-cols-4 kanban-scroll">
            {columns.map((column, colIndex) => (
              <motion.div
                key={column.id}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: colIndex * 0.1 }}
                className="flex-shrink-0 w-72 md:w-full"
              >
                {/* Column Header */}
                <div className={`${column.bgColor} rounded-t-xl p-4 border border-b-0 border-border/50`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${column.color}`} />
                      <h3 className="font-semibold text-foreground">{column.title}</h3>
                    </div>
                    <span className="text-sm text-muted-foreground bg-background/50 px-2 py-0.5 rounded-full">
                      {column.leads.length}
                    </span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Total: {formatCurrency(getTotalValue(column.leads))}
                  </div>
                </div>

                {/* Droppable Area */}
                <Droppable droppableId={column.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`min-h-[400px] p-3 bg-card/30 border border-t-0 border-border/50 rounded-b-xl transition-colors ${
                        snapshot.isDraggingOver ? "bg-primary/5 border-primary/30" : ""
                      }`}
                    >
                      <AnimatePresence>
                        {column.leads.map((lead, index) => (
                          <Draggable key={lead.id} draggableId={lead.id} index={index}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`kanban-card mb-3 cursor-grab active:cursor-grabbing ${
                                  snapshot.isDragging ? "kanban-card-dragging" : ""
                                }`}
                              >
                                <div className="flex items-start justify-between mb-3">
                                  <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-full ${column.color} flex items-center justify-center text-sm font-bold text-foreground`}>
                                      {lead.avatar}
                                    </div>
                                    <div>
                                      <h4 className="font-medium text-foreground text-sm">{lead.name}</h4>
                                      <p className="text-xs text-muted-foreground">{lead.company}</p>
                                    </div>
                                  </div>
                                  <button className="p-1 hover:bg-muted rounded-md transition-colors">
                                    <MoreVertical className="w-4 h-4 text-muted-foreground" />
                                  </button>
                                </div>
                                
                                <div className="flex items-center justify-between text-sm">
                                  <div className="flex items-center gap-1 text-muted-foreground">
                                    <DollarSign className="w-3.5 h-3.5" />
                                    <span className="font-medium text-foreground">
                                      {formatCurrency(lead.value)}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1 text-muted-foreground">
                                    <Calendar className="w-3.5 h-3.5" />
                                    <span>{lead.date}</span>
                                  </div>
                                </div>
                              </div>
                            )}
                          </Draggable>
                        ))}
                      </AnimatePresence>
                      {provided.placeholder}

                      {/* Add Lead Button */}
                      <button className="w-full py-3 border-2 border-dashed border-border/50 rounded-lg text-muted-foreground hover:border-primary/50 hover:text-primary transition-colors flex items-center justify-center gap-2 mt-2">
                        <Plus className="w-4 h-4" />
                        <span className="text-sm">Novo Lead</span>
                      </button>
                    </div>
                  )}
                </Droppable>
              </motion.div>
            ))}
          </div>
        </DragDropContext>
      </div>
    </section>
  );
}