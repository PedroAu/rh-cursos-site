export type AdminSettingsAvailability = {
  identity: "deployment";
  notifications: "unavailable";
  accessRoster: "unavailable";
};

/**
 * Contrato explícito da tela: ela informa onde cada dado é administrado e não
 * fabrica preferências ou usuários em localStorage.
 */
export const ADMIN_SETTINGS_AVAILABILITY: AdminSettingsAvailability = {
  identity: "deployment",
  notifications: "unavailable",
  accessRoster: "unavailable",
};
