import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Chip } from "./chip";

const meta = {
  title: "UI/Chip",
  component: Chip,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  args: { children: "Departamento pessoal" },
} satisfies Meta<typeof Chip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Informativo: Story = { args: { variant: "info" } };
export const Filtro: Story = { args: { variant: "filter", active: false } };
export const FiltroSelecionado: Story = { args: { variant: "filter", active: true } };
export const Desabilitado: Story = { args: { variant: "filter", disabled: true } };
export const ConteudoLongo: Story = {
  args: { children: "Legislação trabalhista, folha de pagamento e eventos periódicos do eSocial" },
};
