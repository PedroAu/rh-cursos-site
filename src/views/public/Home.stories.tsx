import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { withAppStore } from "@/components/storybook/decorators";
import { PublicLayout } from "@/features/public-shell/public-layout";
import { HomePage } from "./Home";

const meta = {
  title: "Public/Home",
  component: HomePage,
  decorators: [withAppStore],
  parameters: {
    layout: "fullscreen",
    nextjs: {
      appDirectory: true,
      navigation: { pathname: "/" }
    }
  },
  render: () => (
    <PublicLayout>
      <HomePage />
    </PublicLayout>
  )
} satisfies Meta<typeof HomePage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Dados desta story são fixtures tipadas e isoladas; não são conteúdo publicado. */
export const CatalogState: Story = {};
