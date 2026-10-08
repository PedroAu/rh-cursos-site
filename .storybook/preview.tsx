import type { Decorator, Preview } from "@storybook/nextjs-vite";

import "../src/styles/globals.css";

import { MotionProvider } from "../src/components/providers/motion-provider";
import { RhUiScope } from "../src/components/providers/rh-ui-scope";

/**
 * Decorator global: todo componente do design system renderiza dentro do
 * mesmo provider de animação da aplicação (framer-motion), garantindo que
 * tokens de tema e animações reflitam o produto real. (Mantine foi removido
 * no Epic 14 — o design system agora usa Tailwind + tokens `--tk-*`.)
 */
const withProviders: Decorator = (Story, context) => {
  const content = (
    <MotionProvider>
      <div style={{ padding: "1.5rem" }}>
        <Story />
      </div>
    </MotionProvider>
  );

  return context.parameters.rhUi === false ? content : <RhUiScope>{content}</RhUiScope>;
};

const preview: Preview = {
  decorators: [withProviders],
  parameters: {
    a11y: {
      test: "error",
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    options: {
      storySort: {
        order: ["Guia de Uso", "UI", "Common", "Admin", "Domínio"],
      },
    },
  },
};

export default preview;
