import { useRef } from "react";
import { House, Moon } from "lucide-react";
import { Wordmark } from "./InkArtwork";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  Switch,
  useSidebar,
} from "@repo/core-ui";
import { routePath } from "./routes";
import type { ToolRoute } from "./routes";
import { siteBasePath } from "./site";
import { toolCatalog } from "./tools";
import { useTheme } from "./ThemeProvider";

export const ToolNavigation = ({
  route,
  locked,
  onNavigate,
}: {
  route: ToolRoute;
  locked: boolean;
  onNavigate: (route: ToolRoute) => void;
}) => {
  const { isMobile, setOpenMobile } = useSidebar();
  const { theme, setTheme, error } = useTheme();
  const pending = useRef<ToolRoute | null>(null);
  const entries = [
    { route: "home", label: toolCatalog.title("home"), icon: House } as const,
    ...toolCatalog.all(),
  ];
  return (
    <Sidebar
      aria-label="Workspace sidebar"
      mobileTitle="PDF tools"
      mobileDescription="Choose a document tool or change the color theme."
      onCloseAutoFocus={() => {
        if (pending.current !== null) {
          const next = pending.current;
          pending.current = null;
          onNavigate(next);
        }
      }}
    >
      <SidebarHeader className="h-16 justify-center border-b px-6">
        <Wordmark />
      </SidebarHeader>
      <SidebarContent>
        <nav aria-label="PDF tools">
          <SidebarMenu>
            {entries.map(({ route: value, label, icon: Icon }) => (
              <SidebarMenuItem key={value}>
                <SidebarMenuButton
                  asChild
                  isActive={route === value}
                  className="font-serif text-base data-[active=true]:bg-primary data-[active=true]:text-primary-foreground"
                >
                  <a
                    href={routePath(value, siteBasePath)}
                    aria-current={route === value ? "page" : undefined}
                    aria-disabled={locked}
                    onClick={(event) => {
                      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
                        return;
                      }
                      event.preventDefault();
                      if (isMobile) {
                        // Restore drawer focus before opening a discard confirmation.
                        pending.current = value;
                        setOpenMobile(false);
                      } else {
                        onNavigate(value);
                      }
                    }}
                  >
                    <Icon strokeWidth={1.75} aria-hidden="true" />
                    <span>{label}</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </nav>
      </SidebarContent>
      <SidebarFooter>
        <div className="flex min-h-11 items-center gap-3 px-2">
          <Moon className="size-4 text-muted-foreground" strokeWidth={1.75} aria-hidden="true" />
          <label htmlFor="dark-mode" className="flex-1 cursor-pointer py-3 text-sm">
            Dark mode
          </label>
          <Switch
            id="dark-mode"
            checked={theme === "dark"}
            onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
          />
        </div>
        {error && (
          <p role="alert" className="px-2 text-xs text-destructive">
            {error}
          </p>
        )}
      </SidebarFooter>
    </Sidebar>
  );
};
