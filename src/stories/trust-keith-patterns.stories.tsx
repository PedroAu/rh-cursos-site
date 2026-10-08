import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CheckCircle2 } from "lucide-react";

import { CourseCard, FeatureListItem, PaperCard, SectionHeading, StatBlock, Testimonial } from "@/components/patterns";

const meta = {
  title: "Trust Keith/Patterns",
  parameters: { layout: "padded" }
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllPatterns: Story = {
  render: () => (
    <div className="grid gap-8">
      <SectionHeading
        eyebrow="Cursos RH"
        title="Formação prática para rotinas críticas"
        subtitle="Padrões compostos com tokens Trust Keith RH."
      />
      <div className="grid gap-4 md:grid-cols-3">
        <CourseCard track="Tema" title="Título de exemplo" meta="Metadados fornecidos pela página" />
        <PaperCard>
          <h3 className="font-tk-display text-section-heading font-bold">Consultoria sob medida</h3>
          <p className="mt-3 text-sm leading-6 text-tk-ink-muted">Diagnóstico e plano de ação para equipes públicas e privadas.</p>
        </PaperCard>
        <StatBlock value="—" label="Indicador carregado pela superfície consumidora." />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <FeatureListItem icon={CheckCircle2} title="Aplicação imediata" description="Materiais e exemplos conectados à rotina das equipes." />
        <Testimonial quote="Texto de exemplo sujeito a aprovação editorial e comprovação de origem." name="Pessoa participante" role="Função informada" company="Organização autorizada" initials="PE" />
      </div>
    </div>
  )
};
