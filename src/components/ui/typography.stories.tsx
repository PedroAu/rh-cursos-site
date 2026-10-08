import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Typography } from "./typography";

const meta = {
  title: "UI/Typography",
  component: Typography,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
} satisfies Meta<typeof Typography>;

export default meta;
type Story = StoryObj<typeof meta>;

export const EscalaOpenSans: Story = {
  render: () => (
    <div className="grid max-w-4xl gap-5">
      <Typography as="h1" variant="display-hero">Formação que transforma rotinas em segurança</Typography>
      <Typography as="h2" variant="display-large">Cursos e treinamento empresarial</Typography>
      <Typography as="h3" variant="section-heading">Próximas turmas</Typography>
      <Typography variant="body-large">Conteúdo aplicado para equipes públicas e privadas.</Typography>
      <Typography variant="body-small">Datas e disponibilidade dependem do catálogo operacional.</Typography>
      <Typography variant="caption">Atualização sujeita à confirmação da turma.</Typography>
    </div>
  ),
};

export const ConteudoExtremo: Story = {
  args: {
    variant: "section-heading",
    children: "Programa completo de atualização em departamento pessoal, eSocial, folha e conformidade trabalhista",
  },
};
