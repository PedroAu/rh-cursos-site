import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Link } from "./link";

const meta = {
  title: "UI/Link",
  component: Link,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  args: { href: "/cursos", children: "Conhecer os cursos" },
} satisfies Meta<typeof Link>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primario: Story = {};
export const Destaque: Story = { args: { variant: "accent" } };
export const Discreto: Story = { args: { variant: "muted" } };
export const Externo: Story = {
  args: { href: "https://example.com", external: true, children: "Referência externa" },
};
